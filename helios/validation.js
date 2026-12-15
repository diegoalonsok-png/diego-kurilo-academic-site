/* The same checks run in the browser and in tests/validation.cjs. */
((root) => {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const S = node ? require('./science-core.js') : root.HeliosScience;
  const G = node ? require('./stellar-core.js') : root.HeliosStellar;
  const A = node ? require('./vendor/astronomy.browser.min.js') : root.Astronomy;
  const release = '2026-12-15.1';
  const samples = {
    decades: {folder:'jpl-epochs', sha:'09747a1daa982981d7ecfffffa799d1588bd9b13ca6dc8982afe52e482465826',
      dates:['1950-01-01','1960-04-01','1970-07-01','1980-10-01','1990-01-01',
             '2000-04-01','2010-07-01','2020-10-01','2030-01-01','2040-04-01']},
    daily: {folder:'jpl-reference', sha:'b52543b91136d6712eb8ba6f230d0b10361b7d0acc1406d0c529f7fa0178794d',
      dates:Array.from({length:8},(_,i)=>'2026-12-'+(14+i))}
  };
  async function digest(text) {
    const bytes = new TextEncoder().encode(text);
    const raw = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(raw), v=>v.toString(16).padStart(2,'0')).join('');
  }
  function check(ok,what) { if(!ok) throw Error(what); }
  async function verified(get,path,sha) {
    const text = await get(path);
    check(await digest(text) === sha, 'SHA-256 · '+path);
    return text;
  }
  async function horizons(get,key) {
    const {folder,sha,dates} = samples[key], dir = 'data/'+folder+'/';
    const manifest = JSON.parse(await verified(get,dir+'manifest.json',sha));
    const ids = Object.keys(S.targets);
    check(manifest.schema===1 && manifest.entries.length===ids.length &&
      new Set(manifest.entries.map(e=>e.id)).size===ids.length,'Manifest');
    await verified(get,'vendor/astronomy.browser.min.js',manifest.engineSha256);
    const bodies = [];
    for (const entry of manifest.entries) {
      const {id,body,file,sha256,acquired} = entry;
      check(ids.includes(id) && body===S.targets[id] && file===id+'.json','Target · '+id);
      const snap = JSON.parse(await get(dir+file));
      check(await digest(snap.raw)===sha256 && snap.sha256===sha256 && snap.acquired===acquired,'SHA-256 · '+body);
      const query = new URL(snap.query);
      check(query.origin==='https://ssd.jpl.nasa.gov' && query.pathname==='/api/horizons.api' &&
        query.searchParams.get('COMMAND')==="'"+id+"'" && query.searchParams.get('CENTER')==="'500@399'",
        'Query · '+body);
      const p = S.parse(snap.raw);
      check(p.id===id && p.version===entry.apiVersion && p.rows.length===dates.length &&
        p.rows.every((r,i)=>r.jd===Date.parse(dates[i]+'T00:00:00Z')/86400000+2440587.5),'TDB · '+body);
      const rows = S.compare(A,p).map((r,i)=>({...r,date:dates[i]})), stats=S.stats(rows);
      // Compare unrounded reductions, allowing small cross-platform trig differences.
      check(stats.n===entry.stats.n && ['rms','max','rmsKm'].every(k=>
        Math.abs(stats[k]-entry.stats[k]) < (k==='rmsKm'?0.001:0.000001)), 'RMS · '+body);
      bodies.push({id,body,acquired,sha256,file:dir+file,query:snap.query,apiVersion:p.version,targetKernel:p.targetKernel,centerKernel:p.centerKernel,stats,rows});
    }
    return {release,sample:key,manifest:dir+'manifest.json',manifestSha256:sha,engine:manifest.engine,
      engineSha256:manifest.engineSha256,frame:manifest.frame,datesTDB:dates,
      units:{jd:'JD TDB',v:'Horizons, AU',local:'HELIOS, AU',arcsec:'angular separation, arcsec',
        km:'norm of difference, km',rangeKm:'HELIOS range minus Horizons range, km'},bodies};
  }
  function direction(ra,dec) {
    const a=ra*Math.PI/180,d=dec*Math.PI/180;
    return [Math.cos(a)*Math.cos(d),Math.sin(a)*Math.cos(d),Math.sin(d)];
  }
  async function stars(get) {
    const meta = JSON.parse(await verified(get,'data/erfa-2050.json','c97270c6c36a22c05ad4f5c0446a11e870aede1e313a5005cf167a4e039adccb'));
    const [input,reference] = await Promise.all([
      verified(get,'data/gaia-bright.csv',meta.source_sha256),verified(get,'data/erfa-2050.csv',meta.sha256)
    ]);
    const gaia = G.parse(input);
    const byID = new Map(reference.trim().split(/\r?\n/).slice(1).map(line=>{
      const [id,ra,dec] = line.split(',');
      return [id,{ra:Number(ra),dec:Number(dec)}];
    }));
    check(gaia.length===meta.input_rows && byID.size===meta.rows, 'Gaia / ERFA');
    const rows=[];
    for(const r of gaia) {
      const local=G.propagate(r,meta.epoch_jyear);
      if(local.method!=='space') continue;
      const ref=byID.get(r.id);
      check(!!ref,'Gaia DR3 · '+r.id);
      const mas=S.angular(direction(ref.ra,ref.dec),direction(local.ra,local.dec))*1000;
      check(Number.isFinite(mas),'ICRS · '+r.id);
      rows.push({id:r.id,ra:local.ra,dec:local.dec,erfaRA:ref.ra,erfaDec:ref.dec,mas});
    }
    check(rows.length===meta.rows,'ERFA sample');
    rows.sort((a,b)=>a.mas-b.mas);
    const quantile = p=>rows[Math.ceil(rows.length*p)-1].mas;
    const stats={n:rows.length,median:quantile(.5),p95:quantile(.95),max:quantile(1),
      rms:Math.sqrt(rows.reduce((sum,r)=>sum+r.mas*r.mas,0)/rows.length)};
    return {release,meta,stats,rows};
  }
  const api={release,samples,digest,horizons,stars};
  if(node) module.exports=api;
  else root.HeliosValidation=api;
})(globalThis);

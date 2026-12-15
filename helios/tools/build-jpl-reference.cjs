/* Sequential, bounded JPL acquisition. Existing responses are always replayed. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const S = require('../science-core.js'), A = require('../vendor/astronomy.browser.min.js');
const hash = text => crypto.createHash('sha256').update(text).digest('hex');
const engineSha256 = hash(fs.readFileSync(path.join(__dirname,'../vendor/astronomy.browser.min.js')));
const agent = 'HELIOS/2.3 (scientific reference snapshots; contact: https://github.com/diegoalonsok-png/diego-kurilo-academic-site/issues)';
const series = {
  daily: {folder:'jpl-reference', dates:Array.from({length:8}, (_,i)=>'2026-12-'+(14+i))},
  decades: {folder:'jpl-epochs', dates:Array.from({length:10}, (_,i)=>
    (1950+i*10)+'-'+['01','04','07','10'][i%4]+'-01')}
};
// Date.UTC arithmetic supplies only the Gregorian day number. Midnight here is TDB.
const jd = date => Date.parse(date+'T00:00:00Z') / 86400000 + 2440587.5;
function request(id,dates,discrete) {
  const url = new URL('https://ssd.jpl.nasa.gov/api/horizons.api');
  const times = discrete
    ? {TLIST_TYPE:'JD',TLIST:dates.map(date=>"'"+jd(date)+"'").join(' ')}
    : {START_TIME:dates[0],STOP_TIME:dates.at(-1),STEP_SIZE:"'1 d'"};
  const params = {format:'json',COMMAND:"'"+id+"'",EPHEM_TYPE:'VECTORS',CENTER:"'500@399'",
    REF_PLANE:'FRAME',REF_SYSTEM:'ICRF',OUT_UNITS:'AU-D',VEC_CORR:'NONE',VEC_TABLE:'1',
    CSV_FORMAT:'YES',TIME_TYPE:'TDB',...times};
  url.search = new URLSearchParams(params);
  return discrete ? url.href.replaceAll('+','%20') : url.href;
}
async function build(key) {
  const {folder, dates} = series[key], discrete = key === 'decades';
  const out = path.join(__dirname,'../data',folder), entries = [];
  fs.mkdirSync(out,{recursive:true});
  for(const [id,body] of Object.entries(S.targets)) {
    const file = path.join(out,id+'.json'), query = request(id,dates,discrete);
    const existing = fs.existsSync(file);
    let raw, acquired;
    if(existing) {
      const saved = JSON.parse(fs.readFileSync(file,'utf8'));
      if(saved.query !== query || saved.sha256 !== hash(saved.raw)) throw Error('Archive mismatch: '+id);
      ({raw,acquired} = saved);
    } else {
      if(process.argv.includes('--offline')) throw Error('Missing snapshot: '+file);
      const response = await fetch(query,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(30000)});
      if(!response.ok) throw Error('JPL HTTP '+response.status+' — stopping without an automatic retry');
      raw = await response.text();
      acquired = new Date().toISOString();
    }
    const parsed = S.parse(raw);
    if(parsed.id !== id || parsed.rows.length !== dates.length ||
       parsed.rows.some((r,i)=>Math.abs(r.jd-jd(dates[i]))>1e-7)) throw Error('Unexpected target or epoch: '+id);
    const stats = S.stats(S.compare(A,parsed));
    if(Object.values(stats).some(v=>!Number.isFinite(v))) throw Error('Non-finite residual');
    const sha256 = hash(raw);
    if(!existing) fs.writeFileSync(file,JSON.stringify({query,acquired,raw,sha256},null,2)+'\n',{flag:'wx'});
    entries.push({id,body,file:id+'.json',acquired,sha256,apiVersion:parsed.version,stats});
    console.log(key,body,stats);
    if(!existing) await new Promise(resolve=>setTimeout(resolve,1200));
  }
  const manifest = {schema:1,engine:'Astronomy Engine 2.1.19 (vendored)',engineSha256,
    startTDB:dates[0],stopTDB:dates.at(-1),...(discrete ? {datesTDB:dates} : {}),
    frame:'ICRF geometric Earth-centred AU-D; TT approximates TDB',entries};
  fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
}
if(require.main===module) build(process.argv.includes('--decades')?'decades':'daily')
  .catch(e=>{console.error(e);process.exitCode=1});
module.exports = {series, jd, request};

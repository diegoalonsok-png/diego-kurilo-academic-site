(() => {
  'use strict';
  const $ = id=>document.getElementById(id);
  const jumps=[...document.querySelectorAll('a[href^="#"]')];
  const V=window.HeliosValidation, S=window.HeliosScience;
  const url=new URL(location.href), es=url.searchParams.get('lang')==='es';
  const t=(en,spanish)=>es?spanish:en;
  document.documentElement.lang=t('en','es');
  if(es) {
    document.title='Comparación de efemérides y astrometría · HELIOS';
    for(const el of document.querySelectorAll('[data-es]')) el.textContent=el.dataset.es;
  } else {
    for(const el of document.querySelectorAll('[data-en]')) el.textContent=el.dataset.en;
  }
  document.querySelector('.helios-languages [hreflang="'+document.documentElement.lang+'"]').setAttribute('aria-current','true');
  const names={Sun:'Sol',Moon:'Luna',Mars:'Marte',Venus:'Venus',Jupiter:'Júpiter',Mercury:'Mercurio',
    Saturn:'Saturno',Uranus:'Urano',Neptune:'Neptuno',Pluto:'Plutón'};
  const name=x=>es?names[x]:x;
  const fixed=(x,n=3)=>x.toFixed(n).replace('.',es?',':'.');
  function tableRow(root,values) {
    const tr=document.createElement('tr');
    for(const value of values) {
      const cell=document.createElement('td');
      cell.append(value);
      tr.append(cell);
    }
    root.append(tr);
    return tr;
  }
  async function read(path) {
    const res=await fetch(path,{cache:'no-cache',signal:AbortSignal.timeout(20000)});
    if(!res.ok) throw Error('HTTP '+res.status+' · '+path);
    return res.text();
  }
  function save(file,data) {
    const json=file.endsWith('.json');
    const blob=new Blob([json?JSON.stringify(data,null,2):data.map(r=>r.join(',')).join('\r\n')+'\r\n'],
      {type:json?'application/json':'text/csv;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download='helios-'+file;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  const vectorCSV=bodies=>[
    ['naif_id','body','JDTDB','jpl_x_AU','jpl_y_AU','jpl_z_AU','helios_x_AU','helios_y_AU','helios_z_AU',
      'angular_arcsec','residual_km','range_difference_km'],
    ...bodies.flatMap(b=>b.rows.map(r=>[b.id,b.body,r.jd,...r.v,...r.local,r.arcsec,r.km,r.rangeKm]))
  ];
  let archive,stars,focus=url.searchParams.get('target')||'499';
  $('sample').value=url.searchParams.get('sample')==='daily'?'daily':'decades';
  function detail(b) {
    focus=b.id;
    for(const button of $('referenceRows').querySelectorAll('button')) {
      button.setAttribute('aria-pressed',String(button.value===b.id));
    }
    $('chosen').textContent=name(b.body)+' · '+b.id;
    $('kernel').textContent=b.targetKernel;
    $('rangeStats').textContent=t('3D RMS ','RMS 3D ')+fixed(b.stats.rmsKm)+' km · '+t('Earth','Tierra')+' / '+b.centerKernel;
    $('epochRows').replaceChildren();
    const worst=b.rows.reduce((a,r)=>a.arcsec>r.arcsec?a:r);
    for(const r of b.rows) {
      const row=tableRow($('epochRows'),[r.date,fixed(r.arcsec),fixed(r.km,2),fixed(r.rangeKm,2)]);
      if(r===worst) row.className='peak';
    }
    $('worst').textContent=t('Largest angular difference','Mayor diferencia angular')+' · '+worst.date+' · '+fixed(worst.arcsec,4)+'″';
    $('snapshot').href=b.file;
    $('official').href=b.query;
    const here=new URL(location.href);
    here.searchParams.set('sample',archive.sample);
    here.searchParams.set('target',b.id);
    history.replaceState(null,'',here);
    for(const link of jumps) {
      const anchor=new URL(here);
      anchor.hash=link.hash;
      link.href=anchor;
    }
    for(const a of document.querySelectorAll('.helios-languages a')) {
      const next=new URL(here);
      next.searchParams.set('lang',a.hreflang);
      a.href=next;
    }
  }
  async function compare() {
    const status=$('referenceStatus'), key=$('sample').value;
    $('sample').disabled=$('referenceRun').disabled=true;
    $('archiveResults').hidden=true;
    $('referenceRows').replaceChildren();
    status.textContent=t('Checking the engine and ten archived responses…','Comprobando el motor y diez respuestas archivadas…');
    archive=null;
    try {
      archive=await V.horizons(read,key);
      const count=archive.bodies.length*archive.datesTDB.length;
      const limit=Math.ceil(Math.max(...archive.bodies.map(b=>b.stats.max))/5)*5;
      $('scale').textContent='0 – '+limit+'″';
      for(const b of archive.bodies) {
        const button=document.createElement('button'), bar=document.createElement('div');
        button.type='button';
        button.textContent=name(b.body);
        button.value=b.id;
        button.setAttribute('aria-controls','epochRows');
        button.onclick=()=>detail(b);
        bar.className='range';
        bar.setAttribute('aria-hidden','true');
        bar.style.setProperty('--mean',100*b.stats.rms/limit+'%');
        bar.style.setProperty('--peak',100*b.stats.max/limit+'%');
        const tr=tableRow($('referenceRows'),[button,bar,fixed(b.stats.rms),fixed(b.stats.max)]);
        tr.onclick=e=>{if(e.target!==button) button.click()};
      }
      $('referenceManifest').href=archive.manifest;
      status.textContent=count+t(' vectors · 10 bodies · ',' vectores · 10 astros · ')+archive.datesTDB.length+
        t(' epochs · SHA-256 verified',' épocas · SHA-256 verificado');
      $('fileLabel').textContent=t('Entire sample','Muestra completa')+' · N = '+count;
      detail(archive.bodies.find(x=>x.id===focus)||archive.bodies[0]);
      $('archiveResults').hidden=false;
    } catch(error) {
      archive=null;
      status.textContent=t('Could not verify the archive. ','No se pudo verificar el archivo. ')+error.message;
    } finally { $('sample').disabled=$('referenceRun').disabled=false; }
  }
  $('referenceRun').onclick=$('sample').onchange=compare;
  $('archiveJSON').onclick=()=>save('jpl-'+archive.sample+'.json',archive);
  $('vectorsCSV').onclick=()=>save('jpl-'+archive.sample+'.csv',vectorCSV(archive.bodies));
  async function compareStars() {
    if($('stellarRun').disabled) return;
    $('stellarRun').disabled=true;
    $('stellarResults').hidden=true;
    $('stellarStatus').textContent=t('Verifying Gaia and ERFA files…','Verificando archivos de Gaia y ERFA…');
    stars=null;
    try {
      stars=await V.stars(read);
      const s=stars.stats;
      $('stellarStats').replaceChildren();
      for(const [key,value] of [[t('Median','Mediana'),s.median],['RMS',s.rms],['P95',s.p95],[t('Maximum','Máximo'),s.max]]) {
        const el=document.createElement('div'), n=document.createElement('strong');
        n.textContent=fixed(value,9);
        el.append(key+' · mas',n);
        $('stellarStats').append(el);
      }
      $('starRows').replaceChildren();
      for(const r of stars.rows.slice(-5).reverse()) {
        const a=document.createElement('a');
        a.href='stellar.html?source='+r.id+'&epoch=2050'+(es?'&lang=es':'');
        a.textContent=r.id;
        tableRow($('starRows'),[a,...[r.ra,r.dec,r.erfaRA,r.erfaDec].map(x=>fixed(x,10)),fixed(r.mas,7)]);
      }
      $('stellarStatus').textContent=s.n+t(' matched IDs · ICRS · SHA-256 verified',' identificadores cotejados · ICRS · SHA-256 verificado');
      $('stellarResults').hidden=false;
    } catch(error) {
      $('stellarStatus').textContent=t('Comparison unavailable. ','Comparación no disponible. ')+error.message;
    } finally { $('stellarRun').disabled=false; }
  }
  $('stellarRun').onclick=compareStars;
  $('starsCSV').onclick=()=>save('gaia-erfa-J2050.csv',[
    ['source_id','epoch_jyear','helios_ra_deg','helios_dec_deg','erfa_ra_deg','erfa_dec_deg','difference_mas'],
    ...stars.rows.map(r=>[r.id,2050,r.ra,r.dec,r.erfaRA,r.erfaDec,r.mas])
  ]);
  $('starsJSON').onclick=()=>save('gaia-erfa-J2050.json',stars);
  $('copyCitation').onclick=async()=>{
    try {
      await navigator.clipboard.writeText($('citation').textContent);
      $('copyStatus').textContent=t('Citation copied.','Cita copiada.');
    } catch {
      const range=document.createRange();
      range.selectNodeContents($('citation'));
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      $('copyStatus').textContent=t('Use ⌘C or Ctrl+C.','Usá ⌘C o Ctrl+C.');
    }
  };
  for(const [id,body] of Object.entries(S.targets)) $('body').append(new Option(name(body),id));
  $('body').value='499';
  $('date').value=new Date().toISOString().slice(0,10);
  function query() {
    const day=$('date');
    $('query').hidden=!day.value||!day.checkValidity();
    if($('query').hidden) return;
    const stop=new Date(day.valueAsNumber+Number($('days').value)*86400000);
    const params={format:'text',COMMAND:"'"+$('body').value+"'",EPHEM_TYPE:'VECTORS',CENTER:"'500@399'",
      REF_PLANE:'FRAME',REF_SYSTEM:'ICRF',OUT_UNITS:'AU-D',VEC_CORR:'NONE',VEC_TABLE:'1',CSV_FORMAT:'YES',
      TIME_TYPE:'TDB',START_TIME:day.value,STOP_TIME:stop.toISOString().slice(0,10),STEP_SIZE:"'1 d'"};
    $('query').href='https://ssd.jpl.nasa.gov/api/horizons.api?'+new URLSearchParams(params);
  }
  for(const id of ['body','date','days']) $(id).oninput=query;
  query();
  let imported,revision=0;
  function clear() {
    revision++;
    imported=null;
    $('rows').replaceChildren();
    $('summary').textContent=$('status').textContent='';
    $('export').disabled=true;
  }
  function run() {
    clear();
    try {
      const p=S.parse($('raw').value);
      const rows=S.compare(window.Astronomy,p), stats=S.stats(rows);
      if(!Object.values(stats).every(Number.isFinite)) throw Error('Invalid vector');
      $('status').textContent=name(p.body)+' · '+stats.n+t(' imported rows',' filas importadas');
      $('summary').textContent='RMS '+fixed(stats.rms,6)+'″ · max '+fixed(stats.max,6)+'″ · RMS '+fixed(stats.rmsKm)+' km';
      for(const r of rows) tableRow($('rows'),[fixed(r.jd,8),fixed(r.arcsec,6),fixed(r.km),fixed(r.rangeKm)]);
      imported={...p,rows};
      $('export').disabled=false;
    } catch(error) { $('status').textContent=t('Import rejected. ','Importación rechazada. ')+error.message; }
  }
  $('raw').oninput=clear;
  $('run').onclick=run;
  $('file').onchange=async()=>{
    clear();
    const f=$('file').files[0], token=revision;
    if(!f) return;
    $('raw').value='';
    try {
      if(f.size>30*1024*1024) throw Error('30 MB max');
      const text=await f.text();
      if(revision===token) { $('raw').value=text; run(); }
    } catch(error) { if(revision===token) $('status').textContent=error.message; }
  };
  $('export').onclick=()=>save('jpl-residuals.csv',vectorCSV([imported]));
  function handleAnchor() {
    if(location.hash==='#erfa' && !stars) compareStars();
  }
  window.addEventListener('hashchange',handleAnchor);
  compare().then(()=>{
    handleAnchor();
    if(['#erfa','#cite','#import'].includes(location.hash)) $(location.hash.slice(1)).scrollIntoView();
  });
})();

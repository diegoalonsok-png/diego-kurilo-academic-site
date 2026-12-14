/* One bounded, sequential reference acquisition; no browser API calls. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const S=require('../science-core.js'),A=require('../vendor/astronomy.browser.min.js');
const OUT=path.join(__dirname,'../data/jpl-reference'),START='2026-12-14',STOP='2026-12-21';
const agent='HELIOS/2.3 (scientific reference snapshots; contact: https://github.com/diegoalonsok-png/diego-kurilo-academic-site/issues)';
async function main(){
 if(typeof A.HelioVector!=='function')throw Error('Astronomy Engine export unavailable');
 fs.mkdirSync(OUT,{recursive:true});const entries=[];
 for(const [id,body] of Object.entries(S.targets)){
  const file=path.join(OUT,id+'.json'),u=new URL('https://ssd.jpl.nasa.gov/api/horizons.api');
  for(const [k,v] of Object.entries({format:'json',COMMAND:"'"+id+"'",EPHEM_TYPE:'VECTORS',CENTER:"'500@399'",REF_PLANE:'FRAME',REF_SYSTEM:'ICRF',OUT_UNITS:'AU-D',VEC_CORR:'NONE',VEC_TABLE:'1',CSV_FORMAT:'YES',TIME_TYPE:'TDB',START_TIME:START,STOP_TIME:STOP,STEP_SIZE:"'1 d'"}))u.searchParams.set(k,v);
  let raw,acquired;const existing=fs.existsSync(file);
  if(existing){const saved=JSON.parse(fs.readFileSync(file,'utf8'));if(saved.query!==u.href)throw Error('Existing snapshot query mismatch: '+id);raw=saved.raw;acquired=saved.acquired;}
  else {const r=await fetch(u,{headers:{'User-Agent':agent},signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('JPL HTTP '+r.status+' — stop, do not retry automatically');raw=await r.text();acquired=new Date().toISOString();}
  const parsed=S.parse(raw);if(parsed.id!==id||parsed.rows.length!==8||Math.abs(parsed.rows[0].jd-2461388.5)>1e-6||Math.abs(parsed.rows.at(-1).jd-2461395.5)>1e-6)throw Error('Unexpected target or reference epoch: '+id);
  const stats=S.stats(S.compare(A,parsed));if(Object.values(stats).some(v=>!Number.isFinite(v)))throw Error('Non-finite residual');
  const sha=crypto.createHash('sha256').update(raw).digest('hex');
  if(!existing)fs.writeFileSync(file,JSON.stringify({query:u.href,acquired,raw,sha256:sha},null,2)+'\n');
  entries.push({id,body,file:id+'.json',acquired,sha256:sha,apiVersion:parsed.version,stats});console.log(body,stats);
  if(!existing)await new Promise(r=>setTimeout(r,1200));
 }
 fs.writeFileSync(path.join(OUT,'manifest.json'),JSON.stringify({schema:1,engine:'Astronomy Engine 2.1.19 (vendored)',engineSha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname,'../vendor/astronomy.browser.min.js'))).digest('hex'),startTDB:START,stopTDB:STOP,frame:'ICRF geometric Earth-centred AU-D; TT approximates TDB',entries},null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1});

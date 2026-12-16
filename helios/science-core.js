/* HELIOS validation: compare geometric geocentric vectors, not apparent sky coordinates. */
(function(root){'use strict';
const AU=149597870.7,ARC=180/Math.PI*3600,JD0=2451545;
const targets={10:'Sun',199:'Mercury',299:'Venus',301:'Moon',499:'Mars',599:'Jupiter',699:'Saturn',799:'Uranus',899:'Neptune',999:'Pluto'};
function norm(v){if(!Array.isArray(v)||v.length!==3||!v.every(Number.isFinite))throw Error('Finite 3D vector required');const n=Math.hypot(...v);if(!Number.isFinite(n))throw Error('Vector norm overflow');return n}
function angular(a,b){const na=norm(a),nb=norm(b);if(!na||!nb)throw Error('Zero vector');const x=a.map(v=>v/na),y=b.map(v=>v/nb),cross=[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],dot=x.reduce((s,v,i)=>s+v*y[i],0);return Math.atan2(norm(cross),dot)*ARC}
function parse(raw){
 let text=raw.trim(),version=null;if(text.startsWith('{')){const j=JSON.parse(text);if(j.error)throw Error(j.error);version=j.signature?.version||null;text=j.result||''}
 const m=text.match(/\$\$SOE\s*([\s\S]*?)\$\$EOE/);if(!m)throw Error('Missing Horizons $$SOE / $$EOE');
 const h=text.slice(0,m.index),target=h.match(/Target body name\s*:[^\r\n]*?\((\d+)\)/i),center=h.match(/Center body name\s*:[^\r\n]*?\((\d+)\)/i);
 if(!target||!targets[target[1]])throw Error('Unsupported target (planet, Sun or Moon required)');
 if(!center||center[1]!=='399')throw Error('Earth center (399) required');
 if(!/Center-site name\s*:\s*BODY CENTER/i.test(h))throw Error('Geocentric body center required, not a surface site');
 if(!/Output units\s*:\s*AU-D/i.test(h)||!/Reference frame\s*:\s*ICRF/i.test(h)||!/Output type\s*:\s*GEOMETRIC/i.test(h))throw Error('Required: AU-D, ICRF, GEOMETRIC vectors');
 if(!/^\s*JDTDB\s*,\s*Calendar Date\s*\(TDB\)\s*,\s*X\s*,\s*Y\s*,\s*Z\s*(?:,|$)/im.test(h))throw Error('CSV header JDTDB, Calendar Date (TDB), X, Y, Z required');
 const rows=[];for(const line of m[1].trim().split(/\r?\n/)){if(!line.trim())continue;const a=line.split(',').map(x=>x.trim());if(a.length<5||a.slice(0,1).concat(a.slice(2,5)).some(x=>!x||!Number.isFinite(Number(x))))throw Error('Invalid CSV vector row');const jd=+a[0];if(jd<2305447.5||jd>=2634531.5)throw Error('Comparison restricted to modern epochs (1600–2500)');if(a.slice(2,5).every(x=>Number(x)===0))throw Error('Zero vector');rows.push({jd,label:a[1],v:a.slice(2,5).map(Number)})}
 if(!rows.length||rows.length>10000)throw Error('Invalid number of rows (1–10000)');return {body:targets[target[1]],id:target[1],version,rows,targetKernel:h.match(/Target body name[^\n]*\{source:\s*([^}]+)\}/i)?.[1],centerKernel:h.match(/Center body name[^\n]*\{source:\s*([^}]+)\}/i)?.[1]};
}
function localVector(A,body,jd){const t=A.AstroTime.FromTerrestrialTime(jd-JD0);if(body==='Moon'){const m=A.GeoMoon(t);return [m.x,m.y,m.z]}const e=A.HelioVector('Earth',t),p=A.HelioVector(body,t);return [p.x-e.x,p.y-e.y,p.z-e.z]}
function compare(A,parsed){return parsed.rows.map(r=>{const v=localVector(A,parsed.body,r.jd),delta=v.map((x,i)=>x-r.v[i]);return {...r,local:v,arcsec:angular(v,r.v),km:norm(delta)*AU,rangeKm:(norm(v)-norm(r.v))*AU}})}
function stats(rows){if(!Array.isArray(rows)||!rows.length||rows.some(r=>!Number.isFinite(r.arcsec)||r.arcsec<0||!Number.isFinite(r.km)||r.km<0))throw Error('Valid nonempty residual series required');return {n:rows.length,rms:Math.sqrt(rows.reduce((s,r)=>s+r.arcsec*r.arcsec,0)/rows.length),max:Math.max(...rows.map(r=>r.arcsec)),rmsKm:Math.sqrt(rows.reduce((s,r)=>s+r.km*r.km,0)/rows.length)}}
const api={targets,angular,parse,localVector,compare,stats};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosScience=api;
})(typeof window!=='undefined'?window:globalThis);
// Regenerates data/historical-eclipses.json, data/eclipse-metrics.json and the result cells of both eclipse pages from
// the sites and dates listed in the archive. --em reproduces the edition of 20 December 2026 (2006 ΔT) as a control.
// node tools/eclipse-archive.cjs [--write]. Nominal ΔT: helios-deltat.js; comparison: Espenak and Meeus (2006).
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(process.env.HROOT||path.join(__dirname,'..'));
const A=require(root+'/vendor/astronomy.browser.min.js'),D=require(root+'/helios-de441.js');
const OLD=process.argv.includes('--em');
if(!OLD)require(root+'/helios-deltat.js').install(A);
const X=require(root+'/helios-eclipse.js').make(A,D);
const {calendarFromJd}=require(root+'/helios-astrometry.js');
const nominal=A.DeltaT_Helios||A.DeltaT_EspenakMeeus,EM=A.DeltaT_EspenakMeeus,J=2451545;
const base=root+'/data/de441/',archive=JSON.parse(fs.readFileSync(root+'/data/historical-eclipses.json'));
const r1=v=>Math.round(v*10)/10;
const cal=jd=>{const c=calendarFromJd(jd);return{y:c.year,m:c.month,d:c.day,h:(jd+0.5-Math.floor(jd+0.5))*24}};
function engine(c,ut,offset){
 A.SetDeltaTFunction(u=>nominal(u)+offset);
 const t0=new A.AstroTime(ut-3),obs=new A.Observer(c.lat,c.lon_east,0);
 if(c.type==='lunar'){
  const e=A.SearchLunarEclipse(t0),t=e.peak,eq=A.Equator('Moon',t,obs,true,true);
  return{kind:e.kind,umbral:e.obscuration,sd_total:e.sd_total,sd_partial:e.sd_partial,alt:A.Horizon(t,obs,eq.ra,eq.dec,'normal').altitude,jd:t.ut+J,cal:cal(t.ut+J)};
 }
 const e=A.SearchLocalSolarEclipse(t0,obs),t=e.peak.time;
 return{kind:e.kind,obsc:e.obscuration,alt:e.peak.altitude,jd:t.ut+J,cal:cal(t.ut+J)};
}
const pick=(c,r)=>c.type==='lunar'?{kind:r.kind,umag:r.umag,pmag:r.pmag,alt:r.alt,ut:r.max,jd:r.max+J}:{kind:r.kind,mag:r.mag,obsc:r.obsc,alt:r.alt,ut:r.max,jd:r.max+J};
/** Diameter magnitude from Astronomy Engine's own vectors and radii, at its own peak; checks its published area. */
function engineMag(c,e){
 A.SetDeltaTFunction(nominal);
 const t=new A.AstroTime(e.jd-J),o=A.ObserverVector(t,new A.Observer(c.lat,c.lon_east,0),false),sun=A.GeoVector('Sun',t,true),moon=A.GeoMoon(t);
 const local=b=>new A.Vector(b.x-o.x,b.y-o.y,b.z-o.z,t),S=local(sun),M=local(moon),d=A.AngleBetween(S,M)*Math.PI/180;
 const a=Math.asin(695700/A.KM_PER_AU/S.Length()),b=Math.asin(1736/A.KM_PER_AU/M.Length()),u=(d*d+a*a-b*b)/(2*d),v=d-u;
 const seg=(r,x)=>r*r*Math.acos(x/r)-x*Math.sqrt(r*r-x*x);
 const area=d>=a+b?0:d<=Math.abs(a-b)?Math.min(1,b*b/(a*a)):(seg(a,u)+seg(b,v))/(Math.PI*a*a);
 assert(Math.abs(area-e.obsc)<1e-6,c.id+' area');return(a+b-d)/(2*a);
}
async function build(){
 await D.init({base,manifest:require(base+'manifest.json'),fetch:async f=>({arrayBuffer:async()=>Uint8Array.from(fs.readFileSync(f)).buffer})});
 const cases=[],rows=[];
 for(const c of archive.cases){
  const moon=c.type==='lunar',run=moon?X.lunarAt:X.solarAt,seed=Math.round(c.de441.nominal.ut*100)/100,o={...c};
  X.setOffset(0);let r=await run(seed,c.lat,c.lon_east);
  o.delta_t_s=r1(r.deltaT);
  o.engine=engine(c,seed,0);o.engine_minus_sigma=engine(c,seed,-c.sigma_s);o.engine_plus_sigma=engine(c,seed,c.sigma_s);
  o.de441={nominal:pick(c,r)};
  for(const [k,s] of [['minus',-1],['plus',1]]){X.setOffset(s*c.sigma_s);o.de441[k]=pick(c,await run(seed,c.lat,c.lon_east))}
  const u=o.de441.nominal.ut;X.setOffset(EM(u)-nominal(u));const q=await run(u,c.lat,c.lon_east);X.setOffset(0);
  rows.push({id:c.id,deltaT_s:o.delta_t_s,sigma_s:c.sigma_s,extrapolated:c.julian_date[0]<-720,engineMag:moon?null:engineMag(c,o.engine),engineObsc:moon?null:o.engine.obsc,
   de441Mag:moon?r.umag:r.mag,de441Obsc:moon?null:r.obsc,alternative:{deltaT_s:q.deltaT,kind:q.kind,mag:moon?q.umag:q.mag,obsc:moon?null:q.obsc,maximumUT_JD:q.max+J}});
  cases.push(o);
 }
 return{cases,rows};
}
const hm=jd=>{const m=((Math.round((jd-Math.floor(jd-0.5)-0.5)*1440)%1440)+1440)%1440;return[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':')};
function page(html,es,cases,rows){
 const f=(v,n)=>v.toFixed(n).replace('.',es?',':'.'),K=k=>es?{partial:'parcial',annular:'anular',total:'total'}[k]:k,ob=es?'oscur. ':'obsc. ';
 cases.forEach((c,i)=>{
  const re=new RegExp('<tr id="ecl-'+c.id+'">.*?</tr>'),cells=html.match(re)[0].split('<td>'),m=rows[i],n=c.de441.nominal,a=m.alternative,moon=c.type==='lunar';
  const lab=v=>K(v.kind)+(moon?(es?', mag. umbral ':', umbral mag. ')+f(v.umag,2):', mag. '+f(v.mag,3));
  cells[5]=K(c.engine.kind)+(moon?'':', '+ob+f(c.engine.obsc,3)+' · mag. '+f(m.engineMag,3))+' · '+hm(c.engine.jd)+' UT</td>';
  cells[6]=lab(n)+(moon?'':' · '+ob+f(n.obsc,3))+' · '+hm(n.jd)+' UT · '+(moon?(es?'Luna ':'Moon '):(es?'Sol ':'Sun '))+Math.round(n.alt)+'°</td>';
  cells[7]=lab(c.de441.minus)+' / '+lab(c.de441.plus)+'<br><small>ΔT = '+f(c.delta_t_s,1)+' ± '+f(c.sigma_s,1)+' s'+(m.extrapolated?(es?', extrapolado':', extrapolated'):'')+'</small></td>';
  cells[8]=f(a.deltaT_s,1)+' s<br>'+K(a.kind)+', mag. '+f(a.mag,3)+(moon?'':' · '+ob+f(a.obsc,3))+'</td>';
  html=html.replace(re,()=>cells.join('<td>'));
 });
 return html;
}
module.exports={build,page};
if(require.main===module)build().then(({cases,rows})=>{
 if(OLD){for(const [i,c] of cases.entries()){const p=archive.cases[i];const dif=(a,b,k='')=>{for(const q in b){if(typeof b[q]==='object'&&b[q])dif(a[q]||{},b[q],k+q+'.');else if(typeof b[q]==='number'?Math.abs(a[q]-b[q])>1e-3||a[q]==null:a[q]!==b[q])console.log(c.id,k+q,b[q],'→',a[q])}};dif(c,p)}return}
 const data={generated:'2026-12-22',method:'Astronomy Engine 2.1.19 and compact JPL DE441 (helios-de441.js); ΔT Morrison, Stephenson, Hohenkerk and Zawilski 2021, Table S15.2020 (helios-deltat.js), extrapolated before −720; σ = 0.8 t² s (t centuries from 1820)',
  notes:archive.notes,lunar_revision:archive.lunar_revision,cases};
 const metrics={source:'historical-eclipses.json',alternative:'Espenak and Meeus 2006 ΔT polynomials, all else equal',rows};
 for(const [f,v] of [['historical-eclipses',data],['eclipse-metrics',metrics]]){const p=root+'/data/'+f+'.json',s=JSON.stringify(v,null,1)+'\n';
  if(process.argv.includes('--write'))fs.writeFileSync(p,s);else assert(fs.readFileSync(p,'utf8')===s,f+' changed, inspect before --write')}
 ['','es/'].forEach((d,es)=>{const p=root+'/'+d+'historical-eclipses.html',h=fs.readFileSync(p,'utf8'),n=page(h,es,cases,rows);
  if(process.argv.includes('--write'))fs.writeFileSync(p,n);else assert(n===h,p+' changed, inspect before --write')});
 for(const [i,c] of cases.entries()){const n=c.de441,k=c.type==='lunar'?'umag':'mag';console.log(c.id,c.delta_t_s,'eng',c.engine.kind,(c.engine.obsc??0).toFixed(3),'|',n.nominal.kind,n.nominal[k].toFixed(4),n.nominal.alt.toFixed(1),'| −σ',n.minus.kind,n.minus[k].toFixed(3),'+σ',n.plus.kind,n.plus[k].toFixed(3),'| EM',rows[i].alternative.kind,rows[i].alternative.mag.toFixed(4))}
}).catch(e=>{console.error(e);process.exitCode=1});

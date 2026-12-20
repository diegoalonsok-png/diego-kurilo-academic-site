// Regenerate supplementary metrics from the archived peaks. Node, no external dependencies.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../vendor/astronomy.browser.min.js'),D=require('../helios-de441.js');
const X=require('../helios-eclipse.js').make(A,D);
const dataset=require('../data/historical-eclipses.json');
const base=path.join(__dirname,'../data/de441/');
function solar(c){
 // Reconstruct Astronomy Engine 2.1.19's solar obscuration geometry at its own peak.
 const t=new A.AstroTime(c.engine.jd-2451545),o=A.ObserverVector(t,new A.Observer(c.lat,c.lon_east,0),false);
 const sun=A.GeoVector('Sun',t,true),moon=A.GeoMoon(t);
 const local=b=>new A.Vector(b.x-o.x,b.y-o.y,b.z-o.z,t);
 const S=local(sun),M=local(moon),d=A.AngleBetween(S,M)*Math.PI/180;
 const a=Math.asin(695700/A.KM_PER_AU/S.Length()),b=Math.asin(1736/A.KM_PER_AU/M.Length());
 const u=(d*d+a*a-b*b)/(2*d),v=d-u;
 const segment=(r,x)=>r*r*Math.acos(x/r)-x*Math.sqrt(r*r-x*x);
 const area=d>=a+b?0:d<=Math.abs(a-b)?Math.min(1,b*b/(a*a)):(segment(a,u)+segment(b,v))/(Math.PI*a*a);
 assert(Math.abs(area-c.engine.obsc)<1e-6,c.id+' area '+area+' archive '+c.engine.obsc);
 return (a+b-d)/(2*a);
}
(async()=>{
 await D.init({base,manifest:require(base+'manifest.json'),fetch:async f=>({arrayBuffer:async()=>Uint8Array.from(fs.readFileSync(f)).buffer})});
 const rows=[];
 for(const c of dataset.cases){
  const s=c.type==='solar',v=c.de441.nominal;
  // Table S15, first segment, -720 to +400. No extrapolation.
  const t=(v.jd-1458085.5)/(1867156.5-1458085.5);
  let alternative=null;
  if(t>=0&&t<=1){
   const dt=20550.593+t*(-21268.478+t*(11863.418-4541.129*t));
   X.setOffset(dt-A.DeltaT_EspenakMeeus(v.ut));
   const r=await (s?X.solarAt:X.lunarAt)(v.ut,c.lat,c.lon_east);
   alternative={deltaT_s:dt,mag:r?(s?r.mag:r.umag):null,obsc:s&&r?r.obsc:null,maximumUT_JD:r?r.max+2451545:null};
  }
  X.setOffset(0);
  rows.push({id:c.id,deltaT_s:c.delta_t_s,sigma_s:c.sigma_s,engineMag:s?solar(c):null,engineObsc:s?c.engine.obsc:null,de441Mag:s?v.mag:v.umag,de441Obsc:s?v.obsc:null,alternative});
 }
 fs.writeFileSync(path.join(__dirname,'../data/eclipse-metrics.json'),JSON.stringify({source:'historical-eclipses.json',alternative:'Stephenson, Morrison & Hohenkerk 2016, Table S15, first interval only, evaluated at nominal JD(UT)',rows},null,1)+'\n');
})().catch(e=>{console.error(e);process.exitCode=1});

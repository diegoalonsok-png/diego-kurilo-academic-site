/* HELIOS observation planner: geometric constraints, UTC, Astronomy Engine 2.1.19.
   Not a weather forecast, visibility guarantee, telescope pointing solution or safety tool. */
(function (root) {
'use strict';
const VERSION='1.0.0', DEG=Math.PI/180, MIN=60000;
const BODIES=['Moon','Mercury','Venus','Mars','Jupiter','Saturn','Uranus','Neptune'];
const finite=(x,a,b)=>typeof x==='number'&&Number.isFinite(x)&&x>=a&&x<=b;
function time(value){
  const ms=typeof value==='number'?value:(typeof value==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d(?:\.\d{1,3})?)?Z$/.test(value)?Date.parse(value):NaN);
  if(!Number.isFinite(ms)||ms<Date.UTC(1900,0,1)||ms>=Date.UTC(2101,0,1))throw Error('UTC_TIME');
  if(typeof value==='string'&&new Date(ms).toISOString().slice(0,16)!==value.slice(0,16))throw Error('UTC_TIME');
  return ms;
}
function validate(o){
  const start=time(o.start), end=time(o.end), site=o.site, target=o.target, c=o.constraints;
  if(!site||!finite(site.lat,-90,90)||!finite(site.lon,-180,180)||!finite(site.height,-500,9000))throw Error('SITE');
  if(!target||!(target.kind==='body'&&BODIES.includes(target.body)||target.kind==='fixed'&&finite(target.ra,0,24)&&target.ra<24&&finite(target.dec,-90,90)))throw Error('TARGET');
  if(end<=start||end-start>48*60*MIN||!Number.isInteger(o.step)||!finite(o.step,2,30))throw Error('INTERVAL');
  if(!c||!finite(c.minAltitude,0,90)||!finite(c.maxAirmass,1,40)||![-18,-12,-6,90].includes(c.sunMax)||!finite(c.minMoonSep,0,180)||!finite(c.minSunSep,0,180))throw Error('CONSTRAINTS');
  return {...o,start,end,site:{lat:site.lat,lon:site.lon,height:site.height},target:target.kind==='fixed'?{kind:'fixed',ra:target.ra,dec:target.dec}:{kind:'body',body:target.body},constraints:{...c}};
}
function airmass(h){
  if(!finite(h,0,90))return null;
  // Kasten & Young (1989), standard atmosphere, relative optical air mass.
  return 1/(Math.sin(h*DEG)+0.50572*Math.pow(6.07995+h,-1.6364));
}
function fixedEquator(A,target,t){
  const ra=target.ra*15*DEG, dec=target.dec*DEG;
  const v=new A.Vector(Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec),A.MakeTime(t));
  // Fixed J2000 direction: precession/nutation, no proper motion, annual aberration or parallax.
  return A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(t),v));
}
function horizontal(A,t,obs,e,refraction){
  const h=A.Horizon(t,obs,e.ra,e.dec,refraction);
  return {altitude:h.altitude,azimuth:h.azimuth};
}
function sample(A,o,ms,obs){
  const t=new Date(ms), c=o.constraints;
  obs=obs||new A.Observer(o.site.lat,o.site.lon,o.site.height);
  const sun=A.Equator(A.Body.Sun,t,obs,true,true), moon=A.Equator(A.Body.Moon,t,obs,true,true);
  const lunar=o.target.kind==='body'&&o.target.body==='Moon';
  const target=o.target.kind==='fixed'?fixedEquator(A,o.target,t):lunar?moon:A.Equator(A.Body[o.target.body],t,obs,true,true);
  const geom=horizontal(A,t,obs,target,undefined), apparent=horizontal(A,t,obs,target,'normal');
  const sunAlt=horizontal(A,t,obs,sun,undefined).altitude, moonAlt=horizontal(A,t,obs,moon,undefined).altitude;
  const moonSep=lunar?null:A.AngleBetween(target.vec,moon.vec), sunSep=A.AngleBetween(target.vec,sun.vec);
  const X=geom.altitude>0?airmass(apparent.altitude):null;
  const phase=A.Illumination(A.Body.Moon,t).phase_fraction, reasons=[];
  if(geom.altitude<c.minAltitude||geom.altitude<=0)reasons.push('altitude');
  if(X===null||X>c.maxAirmass)reasons.push('airmass');
  if(sunAlt>c.sunMax)reasons.push('twilight');
  if(sunSep<c.minSunSep)reasons.push('sunSeparation');
  // Centre of Moon above geometric horizon; no lunar separation criterion for the Moon itself.
  if(!lunar&&moonAlt>0&&moonSep<c.minMoonSep)reasons.push('moonSeparation');
  return {ms,utc:t.toISOString(),altitude:geom.altitude,apparentAltitude:apparent.altitude,azimuth:geom.azimuth,airmass:X,sunAlt,moonAlt,moonSep,sunSep,moonIllumination:phase,eligible:!reasons.length,reasons};
}
function plan(A,input){
  const o=validate(input), obs=new A.Observer(o.site.lat,o.site.lon,o.site.height), rows=[];
  const read=ms=>sample(A,o,ms,obs);
  for(let ms=o.start;ms<o.end;ms+=o.step*MIN)rows.push(read(ms));
  rows.push(read(o.end));
  const windows=[];
  // Refine only observed predicate changes; sub-sample windows may be missed.
  const boundary=(a,b)=>{
    let lo=a.ms,hi=b.ms;
    while(hi-lo>1000){const mid=Math.floor((lo+hi)/2);if(read(mid).eligible===a.eligible)lo=mid;else hi=mid;}
    // Use the eligible side of the bracket; never count a known-failing endpoint.
    return a.eligible?lo:hi;
  };
  let begin=rows[0].eligible?rows[0].ms:null;
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i];
    if(a.eligible===b.eligible)continue;
    const edge=boundary(a,b);
    if(b.eligible)begin=edge;
    else if(begin!==null){if(edge>begin)windows.push({start:begin,end:edge});begin=null;}
  }
  if(begin!==null&&o.end>begin)windows.push({start:begin,end:o.end});
  const good=rows.filter(r=>r.eligible);
  const best=good.reduce((best,r)=>!best||r.altitude>best.altitude?r:best,null);
  return {schema:'helios-observation-plan/1',version:VERSION,engine:'Astronomy Engine 2.1.19',input:o,rows,windows:windows.map(w=>({...w,startUTC:new Date(w.start).toISOString(),endUTC:new Date(w.end).toISOString(),durationMinutes:(w.end-w.start)/MIN})),best,
    notes:['UTC civil time, engine Earth-rotation approximation; no local atmospheric observations','geometric Sun/target/Moon altitude; standard refraction only for relative optical air mass','fixed coordinates J2000 rotated to date, no proper motion/parallax/annual aberration','lunar separation applied when Moon centre is above geometric horizon, except Moon target','transition bracket refined to one second, not physical accuracy; intervals shorter than cadence can be missed','no terrain, weather, seeing, light pollution, sky brightness model, or mechanical telescope limits; solar separation is not a safety guarantee']};
}
function csv(result){
  const keys=['utc','altitude','apparentAltitude','azimuth','airmass','sunAlt','moonAlt','moonSep','sunSep','moonIllumination','eligible','reasons'];
  return keys.join(',')+'\n'+result.rows.map(r=>keys.map(k=>k==='reasons'?r.reasons.join('|'):r[k]===null?'':typeof r[k]==='number'?r[k].toFixed(6):r[k]).join(',')).join('\n')+'\n';
}
const api={VERSION,BODIES,time,validate,airmass,fixedEquator,sample,plan,csv};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosObservation=api;
})(typeof window!=='undefined'?window:globalThis);

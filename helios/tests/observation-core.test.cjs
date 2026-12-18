'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const A=require('../vendor/astronomy.browser.min.js'), C=require('../observation-core.js');
const JPL=require('./planner-horizons.json');
const site=JPL.site;
const base={site,target:{kind:'fixed',ra:5.588,dec:-5.391},start:'2026-12-19T00:00Z',end:'2026-12-20T00:00Z',step:5,constraints:{minAltitude:30,maxAirmass:2,sunMax:-18,minMoonSep:30,minSunSep:25}};
test('12 topocentric airless azimuth/elevation pairs against archived JPL Horizons',()=>{
 let n=0, maxAlt=0,maxAz=0;
 for(const [body,fixture] of Object.entries(JPL.targets)){
  const text=fixture.response.result;
  assert.match(text,/Center geodetic : 290\.7044, -31\.7986, 2\.552/);
  assert.match(text,/Atmos refraction: NO \(AIRLESS\)/);
  assert.match(text,/Azi_\(a-app\), Elev_\(a-app\)/);
  assert.match(text,new RegExp('Target body name: '+body+' '));
  const data=text.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n');
  for(const line of data){
   const [date,,,az,alt]=line.trim().split(',');
   const ms=Date.parse(date.replace('Dec','12').replace(' ','T')+'Z');
   const target=body==='Sun'?{kind:'body',body:'Mars'}:{kind:'body',body};
   const row=C.sample(A,{...base,target},ms);
   const elevation=body==='Sun'?row.sunAlt:row.altitude;
   const e=Math.abs(elevation-Number(alt));maxAlt=Math.max(maxAlt,e);
   // Sun azimuth is not a planner output: additionally check it through the same engine.
   let bearing=row.azimuth;
   if(body==='Sun'){const obs=new A.Observer(site.lat,site.lon,site.height),t=new Date(ms),eq=A.Equator(A.Body.Sun,t,obs,true,true);bearing=A.Horizon(t,obs,eq.ra,eq.dec).azimuth}
   const z=Math.abs((bearing-Number(az)+540)%360-180);maxAz=Math.max(maxAz,z);
   assert.ok(e<.005,body+' altitude '+e);
   assert.ok(z<.005,body+' azimuth '+z);n++;
  }
 }
 assert.equal(n,12); console.log('JPL max absolute deviations: elevation '+(maxAlt*3600).toFixed(3)+' arcsec; azimuth '+(maxAz*3600).toFixed(3)+' arcsec (sample only)');
});
test('altitude, solar twilight, lunar separation and relative air mass constraints define windows',()=>{
 const p=C.plan(A,base);assert.equal(p.rows.length,289);assert.equal(p.windows.length,1);
 assert(p.best.altitude>60&&p.best.eligible);assert(p.windows[0].durationMinutes>300);
 for(const r of p.rows.filter(r=>r.eligible)){
  assert(r.altitude>=30&&r.airmass<=2&&r.sunAlt<=-18&&r.sunSep>=25);
  assert(r.moonAlt<=0||r.moonSep>=30);
 }
 const w=p.windows[0];const before=C.sample(A,base,w.start-2000),inside=C.sample(A,base,w.start),after=C.sample(A,base,w.end+2000);
 assert(!before.eligible&&inside.eligible&&!after.eligible);
 assert.equal(C.plan(A,{...base,constraints:{...base.constraints,minAltitude:90}}).windows.length,0);
});
test('Moon itself does not fail its own separation criterion; Moon-below-horizon ignored',()=>{
 const p=C.plan(A,{...base,target:{kind:'body',body:'Moon'},constraints:{...base.constraints,minMoonSep:180}});
 assert(p.rows.every(r=>r.moonSep===null&&!r.reasons.includes('moonSeparation')));
 const q=C.plan(A,{...base,constraints:{...base.constraints,minMoonSep:180}});
 assert(q.rows.some(r=>r.moonAlt<0)&&q.rows.filter(r=>r.moonAlt<=0).every(r=>!r.reasons.includes('moonSeparation')));
});
test('Kasten-Young formula limits and units; fixed altitude independently checked',()=>{
 assert(Math.abs(C.airmass(90)-1)<.001);assert(Math.abs(C.airmass(30)-1.9943)<.0002);assert.equal(C.airmass(-1),null);
 const ms=Date.parse(base.start),o=base.site,t=new Date(ms),eq=C.fixedEquator(A,base.target,t);
 const H=(A.SiderealTime(t)*15+o.lon-eq.ra*15)*Math.PI/180,lat=o.lat*Math.PI/180,dec=eq.dec*Math.PI/180;
 const ref=Math.asin(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(H))*180/Math.PI;
 assert(Math.abs(C.sample(A,base,ms).altitude-ref)<.000001);
});
test('invalid inputs rejected; partial last sample and exports preserve exact UTC',()=>{
 for(const input of [{...base,start:'2026-02-30T00:00Z'},{...base,start:'2026-12-19T00:00'},{...base,end:'2026-12-22T00:00Z'},{...base,site:{...site,lon:200}},{...base,target:{kind:'fixed',ra:24,dec:0}},{...base,step:0},{...base,constraints:{...base.constraints,maxAirmass:0}}])assert.throws(()=>C.plan(A,input));
 const p=C.plan(A,{...base,end:'2026-12-19T00:12Z'});assert.equal(p.rows.length,4);assert.equal(p.rows.at(-1).utc,'2026-12-19T00:12:00.000Z');
 assert.equal(C.csv(p).trim().split('\n').length,5);assert.match(C.csv(p),/^utc,altitude,apparentAltitude/);
});

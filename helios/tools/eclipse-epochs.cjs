// From a checkout, run node helios/tools/eclipse-epochs.cjs [--write].
// Recalculate offline. The catalogue clocks and magnitudes are comparison data only.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const A = require('../vendor/astronomy.browser.min.js');
const D = require('../helios-de441.js');
require('../helios-deltat.js').install(A);
const E = require('../helios-eclipse.js').make(A,D);
const {jdFromCalendar,calendarFromJd} = require('../helios-astrometry.js');
const archive = require('../data/historical-eclipses.json');
const previous = require('../data/lunar-benchmark.json').cases;
const manifest = require('../data/de441/manifest.json');
const root = path.join(__dirname,'..');
const sha = buf => createHash('sha256').update(buf).digest('hex');
const file = name => fs.readFileSync(path.join(root,name));
const used = {};
async function loadChecked(url) {
  const entry = Object.values(manifest.files).find(e => e.file === path.basename(url));
  assert(entry, 'Unknown DE441 block');
  const buf = file(url);
  assert.equal(buf.length,entry.bytes);
  assert.equal(sha(buf),entry.sha256,entry.file);
  used[entry.file] = entry.sha256;
  return {arrayBuffer: () => buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.length)};
}
// NASA/GSFC Five Millennium Catalog of Lunar Eclipses. Date is TD (Julian,
// astronomical years). The Almagest references identify observing nights,
// which can start one day earlier than the catalogue date.
const extra = [
  ['03074',-719, 3, 9,'02:32:11',0.1100,'IV.6, IV.9'],
  ['03075',-719, 9, 1,'22:43:06',0.4886,'IV.6'],
  ['03325',-620, 4,22,'07:19:16',0.1492,'V.14'],
  ['03574',-522, 7,17,'01:23:12',0.5315,'V.14'],
  ['03629',-501,11,20,'01:41:38',0.1918,'IV.9'],
  ['03654',-490, 4,26,'00:21:38',0.0897,'IV.9'],
  ['03915',-382,12,23,'09:15:28',0.2064,'IV.11'],
  ['03916',-381, 6,18,'22:23:07',0.4839,'IV.11'],
  ['03917',-381,12,13,'00:15:56',1.4744,'IV.11']
];
const J=2451545, AU=149597870.7, sec=86400;
const bodies=['Sun','Moon','Mercury','Venus','Mars','Jupiter','Saturn'];
const pad=n=>String(n).padStart(2,'0');
const date=(y,m,d)=>(y<0?'-':'')+String(Math.abs(y)).padStart(4,'0')+'-'+pad(m)+'-'+pad(d);
function stamp(jd) {
  // Round the full day count before splitting. Preserve midnight carry.
  const ticks = Math.round((jd+0.5)*sec);
  const {year,month,day}=calendarFromJd(Math.floor(ticks/sec)-0.5);
  const clock=[Math.floor(ticks/3600)%24,Math.floor(ticks/60)%60,ticks%60].map(pad).join(':');
  return date(year,month,day)+'T'+clock;
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const vec=v=>[v.x,v.y,v.z];
const norm=v=>Math.hypot(...v);
const round=(x,n=2)=>Number(x.toFixed(n));
function compare(t) {
  const jd=t.tt+J, earth=vec(A.HelioVector('Earth',t)), origin=D.earth(jd);
  return Object.fromEntries(bodies.map(body=>{
    // Match geometric rays. In particular GeoMoon is not light-time corrected.
    const p=body==='Moon'?vec(A.GeoMoon(t)):sub(vec(A.HelioVector(body,t)),earth);
    const q=body==='Moon'?D.evalBody('moon',jd):sub(D.evalBody(body.toLowerCase(),jd),origin);
    const [x,y,z]=p, [u,v,w]=q;
    const angle=Math.atan2(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u),x*u+y*v+z*w);
    const separation=angle*180/Math.PI*3600;
    const dr=(norm(p)-norm(q))*AU;
    assert(Number.isFinite(separation)&&Number.isFinite(dr)&&norm(p)>0&&norm(q)>0,body);
    return [body,{arcsec:round(separation),delta_km:round(dr,1)}];
  }));
}
function catalogue(number,y,m,d,td,umag) {
  const first=Math.floor((y-1)/100)*100+1;
  const label=n=>'-'+String(-n).padStart(4,'0');
  const url='https://eclipse.gsfc.nasa.gov/LEcat5/LE'+label(first)+'-'+label(first+99)+'.html';
  return {number,url,td:date(y,m,d)+'T'+td,umag};
}
async function calculate() {
  await D.init({manifest,fetch:loadChecked});
  E.setOffset(0);
  const events=archive.cases.map(c=>({...c,nasa:previous.find(x=>x.id===c.id)?.nasa,
    source:c.id==='babylon-721'?'IV.6':undefined}));
  for (const [number,y,m,d,td,umag,source] of extra) {
    events.push({id:'babylon-'+number,type:'lunar',lat:32.54,lon_east:44.42,
      julian_date:[y,m,d],source,nasa:catalogue(number,y,m,d,td,umag)});
  }
  const cases=[];
  for(const c of events) {
    let t, comparison, local;
    if(c.type==='lunar'){
      const old=previous.find(x=>x.id===c.id);
      const nasa=old?{...old.nasa,td:old.julian_date+'T'+old.nasa.td}:c.nasa;
      const day=jdFromCalendar(...c.julian_date,'julian');
      const phase=A.SearchMoonPhase(180,new A.AstroTime(day-J-2),5);
      assert(phase,c.id+' full moon');
      const peak=await E.lunarAt(phase.ut,c.lat,c.lon_east);
      assert(peak && Math.abs(peak.max-phase.ut)<0.24,c.id+' peak outside search');
      t=new A.AstroTime(peak.max);
      const tt=stamp(t.tt+J);
      const [y,m,d]=nasa.td.slice(1,11).split('-').map(Number);
      const sod=nasa.td.split('T')[1].split(':').reduce((v,n)=>v*60+Number(n),0);
      const residual=Math.round((t.tt-(jdFromCalendar(-y,m,d,'julian')-J))*sec)-sod;
      assert(Math.abs(residual)<3600,c.id+' catalogue date mismatch');
      assert.equal(peak.kind,nasa.umag>=1?'total':'partial',c.id);
      if(old){
        assert.equal(residual,old.helios_minus_nasa_s);
        assert.equal(round(peak.umag,4),old.helios.umag);
        assert.equal(tt,old.julian_date+'T'+old.helios.tt);
      }
      comparison={nasa,umag:round(peak.umag,4),kind:peak.kind,delta_s:residual,
        delta_umag:round(round(peak.umag,4)-nasa.umag,4)};
      local={altitude_deg:round(peak.alt,1),delta_t_s:round(peak.deltaT,1),
        u1_ut:stamp(peak.u1+J),u4_ut:stamp(peak.u4+J),alt_u1_deg:round(peak.altStart,1),alt_u4_deg:round(peak.altEnd,1)};
      const sigma=0.8*((c.julian_date[0]-1820)/100)**2;
      local.sigma_s=round(sigma,1);
      local.u1_sensitivity_deg=[];
      try {
        for(const sign of [-1,1]){
          E.setOffset(sign*sigma);
          const scenario=await E.lunarAt(phase.ut,c.lat,c.lon_east);
          assert.equal(stamp(new A.AstroTime(scenario.max).tt+J),stamp(t.tt+J));
          local.u1_sensitivity_deg.push(round(scenario.altStart,1));
        }
      } finally { E.setOffset(0); }
    }else{
      // Local solar maxima are deliberately not compared with global NASA maxima.
      t=new A.AstroTime(c.de441.nominal.ut);
      await D.ensure(t.tt+J);
      local={altitude_deg:round(c.de441.nominal.alt,1),delta_t_s:round((t.tt-t.ut)*sec,1)};
    }
    cases.push({id:c.id,type:c.type,almagest:c.source,lat:c.lat,lon_east:c.lon_east,
      ut:stamp(t.ut+J),tt:stamp(t.tt+J),jd_tt:round(t.tt+J,7),...local,
      lunar:comparison,bodies:compare(t)});
  }
  cases.sort((a,b)=>a.jd_tt-b.jd_tt);
  assert.equal(new Set(cases.map(c=>c.id)).size,22);
  assert.equal(cases.filter(c=>c.almagest).length,10);
  const sources=['data/historical-eclipses.json','data/lunar-benchmark.json','data/de441/manifest.json',
    'helios-de441.js','helios-eclipse.js','helios-deltat.js','helios-astrometry.js','vendor/astronomy.browser.min.js'];
  return {
    edition:'2026-12-22',reference:'HELIOS compact JPL DE441, Park et al. 2021, doi:10.3847/1538-3881/abd414',
    records:'https://webspace.science.uu.nl/~gent0113/babylon/babybibl_sunmoon.htm',
    catalogue:'NASA/GSFC Five Millennium Catalog of Lunar Eclipses, Espenak & Meeus, read 2026-12-20',
    calendar:'Julian, astronomical years. TT used as TDB approximation. UT via Morrison and others 2021, Table S15.2020 (helios-deltat.js), extrapolated before -720. Topocentric altitudes use Astronomy Engine normal refraction. U1 sensitivity at minus and plus 0.8*((Julian astronomical year-1820)/100)^2 seconds relative to nominal delta T.',
    epochs:'Global lunar maxima computed from full phase and DE441 shadow. Solar epochs are archived nominal local maxima. Same eclipse at two sites counts as two epochs.',
    positions:'Geometric geocentric vectors in EQJ (Astronomy Engine 2.1.19) vs ICRF (compact DE441). No light time, aberration or frame bias correction. DE planetary system barycentres (1 to 6 except 3) may differ from planet centres.',
    residuals:'Unsigned separation in arcsec. Signed range in km = analytic minus DE441. Lunar time = nearest second HELIOS TT minus NASA TD. Umbral difference at four decimals. These are model comparisons, not errors of ancient observations.',
    sha256:Object.fromEntries([...sources.map(f=>[f,sha(file(f))]),...Object.entries(used).map(([f,h])=>['data/de441/'+f,h])]),
    cases
  };
}
function csv(cases) {
  const rows=[['id','type','almagest','lat_deg','lon_east_deg','ut_julian','tt_julian','jd_tt','delta_t_s','altitude_deg','u1_ut','u4_ut','alt_u1_deg','alt_u4_deg','sigma_s','u1_minus_sigma_deg','u1_plus_sigma_deg','nasa_no','nasa_td_julian','helios_minus_nasa_s','helios_u','nasa_u','delta_u','body','sep_arcsec','analytic_minus_de441_km','nasa_url']];
  for(const c of cases) for(const [body,v] of Object.entries(c.bodies)){
    const l=c.lunar;
    rows.push([c.id,c.type,c.almagest,c.lat,c.lon_east,c.ut,c.tt,c.jd_tt,c.delta_t_s,c.altitude_deg,
      c.u1_ut,c.u4_ut,c.alt_u1_deg,c.alt_u4_deg,c.sigma_s,c.u1_sensitivity_deg?.[0],c.u1_sensitivity_deg?.[1],
      l?.nasa.number,l?.nasa.td,l?.delta_s,l?.umag,l?.nasa.umag,l?.delta_umag,body,v.arcsec,v.delta_km,l?.nasa.url]);
  }
  return rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
}
function verify(name, data) {
  if(process.argv.includes('--write')) fs.writeFileSync(path.join(root,name),data);
  else assert(file(name).toString('utf8')===data,name+' changed, inspect before --write');
}
async function main() {
  const data=await calculate();
  verify('data/eclipse-epochs.json',JSON.stringify(data,null,2)+'\n');
  verify('data/eclipse-epochs.csv',csv(data.cases));
  const lunar=data.cases.filter(c=>c.lunar);
  console.table(lunar.map(c=>({id:c.id,ut:c.ut,tt:c.tt,U:c.lunar.umag,s:c.lunar.delta_s,dU:c.lunar.delta_umag,alt:c.altitude_deg})));
  console.log(data.cases.length+' epochs × '+bodies.length+' bodies, '+lunar.length+' external lunar comparisons');
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
module.exports={calculate,csv,stamp,verify};

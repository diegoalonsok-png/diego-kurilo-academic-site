'use strict';
// Recomputes the table of section 05 of temples.html.
const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path');
const A=require('../vendor/astronomy.browser.min.js');require('../helios-deltat.js').install(A);
const E=require('../helios-egyptcal.js'),T=require('../temples-core.js'),H=require('../helios-astrometry.js');
const S=T.TEMPLES.find(t=>t.id==='abu-simbel'),h=T.trueAltitude(S.h);
const dec=j=>{const t=A.MakeTime(new Date((j-2440588)*86400000+(6-S.lon/15)*3600000));return H.eqjToDate(t,A.GeoVector('Sun',t,true)).dec};
const az=j=>T.azimuth(dec(j),S.lat,h);
const civil=(y,m,d)=>{for(let j=E.jdnFromJulian(y,1,1);;j++){const c=E.civilFromJdn(j);if(c.month===m&&c.day===d)return j}};
const near=(j,g,d,a)=>{assert.deepEqual(E.gregorianFromJdn(j),g);assert(Math.abs(dec(j)-d)<.06,'dec '+dec(j));assert(Math.abs(az(j)-a)<.06,'az '+az(j))};
test('Abu Simbel: accession, season openings and traditional dates',()=>{
 const acc=civil(-1278,11,27);assert.deepEqual(E.julianFromJdn(acc),[-1278,5,31]);near(acc,[-1278,5,20],19.64,68.83);
 near(civil(-1260,5,1),[-1260,10,21],-11.12,102.17);near(civil(-1264,9,1),[-1264,2,20],-11.39,102.46);near(civil(-1249,5,1),[-1249,10,19],-10.13,101.09);
 near(E.jdnFromGregorian(1960,10,21),[1960,10,21],-10.68,101.68);near(E.jdnFromGregorian(1960,2,21),[1960,2,21],-10.93,101.96);
 assert(Math.abs(T.declination(S.az,S.lat,h)+9.6)<.05);
 for(let y=-1278;y<=-1212;y++)assert(Math.abs(az(civil(y,11,27))-S.az)>25);
});
test('both editions carry the same figures',()=>{const n=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8').split('id="abu-simbel-ramses"')[1].split('</table>')[0].replace(/(\d),(\d)/g,'$1.$2').match(/[+−]?\d+\.\d°/g).join();assert.equal(n('temples.html'),n('es/temples.html'))});
test('Karnak, Amarna and Abu Simbel: axis against winter solstice sunrise',()=>{
 const M=require('../amarna.js'),K=T.TEMPLES.find(t=>t.id==='karnak-e');
 for(const [y,lat,a,h0,ws,sep] of [[K.year,K.lat,K.az,K.h,116.4,.3],[-1345,M.LAT,M.GREAT,0,116.8,14.1],[S.year,S.lat,S.az,S.h,116.1,15.6]]){
  const w=T.azimuth(-T.obliquity(H,y),lat,T.trueAltitude(h0));assert(Math.abs(w-ws)<.06,'ws '+w);assert(Math.abs(Math.abs(w-a)-sep)<.06,'sep '+(w-a))}
});

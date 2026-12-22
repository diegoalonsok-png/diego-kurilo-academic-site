const assert=require('node:assert/strict'),fs=require('node:fs'),A=require('../vendor/astronomy.browser.min.js'),H=require('../helios-astrometry.js'),C=require('../helios-egyptcal.js'),T=require('../temples-core.js'),M=require('../amarna.js');
H.install(A);const near=(a,b,t,m)=>assert.ok(Math.abs(a-b)<=t,`${m}: ${a} vs ${b}`),h0=T.trueAltitude(0),az=(d,h=h0)=>T.azimuth(d,M.LAT,h,false);
// Published by L. Gabolde: IV Peret 13 of year 5 = 2 March (Julian) 1335 BCE
const j=M.foundation(C,-1334);assert.deepEqual(C.julianFromJdn(j).slice(0,3),[-1334,3,2]);near(M.sunDec(A,H,j),-11.76,.05,'declination 1335 BCE');
// Limits quoted in the text for the opening at declination -11°
const off=y=>Math.abs(M.sunDec(A,H,M.foundation(C,y))-M.NOTCH),bce=y=>1-y;for(const y of [1349,1338])assert.ok(off(bce(y))<=.505,y);for(const y of [1350,1337])assert.ok(off(bce(y))>.505,y);for(const y of [1355,1333])assert.ok(off(bce(y))<=1,y);for(const y of [1356,1332])assert.ok(off(bce(y))>1,y);
// Targets in the table (1346 BCE, flat horizon)
const t=Object.fromEntries(T.targets(H,-1345,M.LAT,0).slice(0,4).map(x=>[x.key,x]));near(t.ws.az,116.8,.06,'ws');near(t.eq.az,89.7,.06,'eq');near(t.ss.az,62.5,.06,'ss');near(t.sirius.az,109.9,.06,'sirius');near(t.sirius.az2,113,.06,'sirius 5');
// Sirius never rose at the temple axes; Thuban was circumpolar
let m=200;for(let y=-3500;y<=2000;y+=25)m=Math.min(m,az(T.siriusDec(H,y)));near(m,107.5,.05,'northernmost rising of Sirius');
near(90-M.starDec(H,M.THUBAN,-2559),1.34,.03,'Thuban 2560 BCE');const d=M.starDec(H,M.THUBAN,-1345);near(90-d,8.15,.03,'Thuban 1346 BCE');assert.equal(az(d),null);near(Math.asin(Math.cos(d*Math.PI/180)/Math.cos(M.LAT*Math.PI/180))*180/Math.PI,9.2,.05,'Thuban digression');
near(T.declination(M.GREAT,M.LAT,T.trueAltitude(1)),-11,.02,'axis with a horizon of 1 degree');
// Error budget and chance figures
const dd=(a,b,e)=>(T.declination(a,M.LAT,T.trueAltitude(b))-T.declination(a-e[0],M.LAT,T.trueAltitude(b-e[1])));near(dd(103.25,1,[1,0]),-.88,.005,'d dec / d az');near(dd(102.75,1.5,[0,1]),.54,.005,'d dec / d h');
const J=C.jdnFromJulian(-1345,1,1),D=[...Array(365)].map((_,i)=>Math.abs(M.sunDec(A,H,J+i)-M.NOTCH));assert.equal(D.filter(x=>x<=.5).length,5);assert.equal(D.filter(x=>x<=1).length,11);near(T.obliquity(H,-1345),23.853,.0005,'obliquity');
// Measure of the second proclamation, in cubits and km
near((6*20000+179)*.5236/1000,62.9,.05,'iteru of 20,000');near((6*4000+179)*.5236/1000,12.7,.05,'iteru of 4,000');
// Both editions: same texts, plates present
for(const f of ['akhetaten.html','es/akhetaten.html']){const s=fs.readFileSync(`${__dirname}/../${f}`,'utf8');assert.equal(s.match(/class="ak-t"/g).length,44,f);const v=[...s.matchAll(/<li value="(\d+)">/g)].map(x=>+x[1]);assert.deepEqual(v,[...Array(103)].map((_,i)=>i+1),f+' hymn verses');assert.equal(s.match(/class="ak-c"/g).length,13,f);assert.equal(s.match(/class="ak-h"/g).length,17,f);assert.ok(s.match(/<i style="width:/g).length>250,f);for(const i of s.matchAll(/assets\/amarna\/[a-z0-9-]+\.webp/g))assert.ok(fs.existsSync(`${__dirname}/../${i[0]}`),i[0])}
console.log('amarna: ok');

// 13.4° (Sparavigna 2012): hour angle of solstice sunrise, not its azimuth
{const as=require('node:assert/strict'),T=require('../temples-core.js'),H=require('../helios-astrometry.js'),R=Math.PI/180,e=T.obliquity(H,-1345),lat=27.645;
as(Math.abs(Math.asin(Math.tan(lat*R)*Math.tan(e*R))/R-13.4)<.05);as(Math.abs(T.azimuth(-e,lat,T.trueAltitude(0))-116.8)<.05);console.log('amarna: 13.4° is an hour angle')}
// Table of hypotheses: season openings, Orion's belt and the Plough
{const as=require('node:assert/strict'),A=require('../vendor/astronomy.browser.min.js');require('../helios-deltat.js').install(A);
const T=require('../temples-core.js'),H=require('../helios-astrometry.js'),E=require('../helios-egyptcal.js'),M=require('../amarna.js'),R=Math.PI/180,L=M.LAT;
const near=(a,b)=>as(Math.abs(a-b)<.06,a+' '+b),day=(y,m)=>{for(let j=E.jdnFromJulian(y,1,1);;j++){const c=E.civilFromJdn(j);if(c.month===m&&c.day===1)return j}};
const sun=(y,m)=>T.azimuth(M.sunDec(A,H,day(y,m)),L,T.trueAltitude(0));near(sun(-1345,1),64.2);near(sun(-1345,5),110.0);near(sun(-1345,9),94.3);as(Math.abs(sun(-1268,5)-103)<.5);as(Math.abs(sun(-1260,9)-103)<.5);
const belt=[[83.00166706,-.29909511,1991.25,.64,-.69,4.71,16],[85.18969443,-1.94257359,1991.25,3.19,2.03,4.43,18]].map(r=>M.starDec(H,r,-1345));
near(T.azimuth(belt[0],L,T.trueAltitude(0)),99.8);near(T.azimuth(belt[1],L,T.trueAltitude(0)),100.9);near(T.azimuth(belt[0],L,T.trueAltitude(5)),102.7);near(T.azimuth(belt[1],L,T.trueAltitude(5)),103.8);
const reach=r=>Math.asin(Math.cos(M.starDec(H,r,-1345)*R)/Math.cos(L*R))/R;near(reach([193.50728997,55.95982296,1991.25,111.91,-8.24,39.51,-9]),18.2);near(reach([206.88515734,49.31326506,1991.25,-121.17,-14.91,31.38,-11]),25.6);console.log('amarna: hypotheses table')}

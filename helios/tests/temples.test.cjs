const assert=require('node:assert/strict'),fs=require('node:fs'),A=require('../vendor/astronomy.browser.min.js'),H=require('../helios-astrometry.js'),C=require('../helios-egyptcal.js'),T=require('../temples-core.js');
H.install(A);const near=(a,b,t,m)=>assert.ok(Math.abs(a-b)<=t,`${m}: ${a} vs ${b}`),get=id=>T.TEMPLES.find(t=>t.id===id);
// Independent values from pyerfa 2.0 (ltpecl, ltpequ, ltpb, pmsafe): obliquity and declination of Sirius
for(const [y,e,s] of [[-3199,24.0367488,-23.2229367],[-1970,23.9204182,-19.3042672],[-1460,23.8659980,-18.0715534],[-50,23.7011264,-16.0014205]]){near(T.obliquity(H,y),e,1e-4,'obliquity '+y);near(T.siriusDec(H,y),s,1e-4,'Sirius '+y)}
// Declinations printed by Shaltout and Belmonte (2005, table 1) for the same azimuth, horizon and latitude
for(const [id,d] of [['karnak-w',25.4],['karnak-e',-24.2],['karnak-khonsu',-52.7],['hatshepsut',-23.1],['medinet-habu',-41.9],['dendera',59.1],['dendera-isis',-16.4],['abu-simbel',-9.6],['philae',-53.5],['medamud',12.7]]){const t=get(id);near(T.declination(t.az,t.lat,T.trueAltitude(t.h)),d,.2,id)}
// Heliopolis: civil day and sunrise azimuth published by Gabolde and Laisney (2024) for their two foundation dates
const h=get('heliopolis');for(const [y,day,az] of [[-1935,9,106.8475],[-1918,13,106.8913]]){const j=C.jdnFromJulian(y,2,26),c=C.civilFromJdn(j),t=A.MakeTime(new Date((j-2440588)*864e5+(6-h.lon/15)*36e5));assert.deepEqual([c.month,c.day],[3,day]);near(T.azimuth(H.eqjToDate(t,A.GeoVector('Sun',t,true)).dec,h.lat,-.08),az,.05,'sunrise '+y)}
// Results stated in the text of the page
const r=id=>{const a=T.assess(H,get(id));return a.level+' '+a.best.key};
assert.equal(r('karnak-e'),'match ws');assert.equal(r('karnak-w'),'near ss');assert.equal(r('dendera-isis'),'match sirius');assert.equal(r('satet'),'near ws');assert.equal(r('abu-simbel-re'),'match ws');assert.ok(r('heliopolis').startsWith('none'));assert.ok(r('abu-simbel').startsWith('none'));
near(T.azimuth(-20,25,-.5),360-T.azimuth(-20,25,-.5,true),1e-9,'rise and set');assert.equal(T.azimuth(80,30,0),null);
assert.equal(new Set(T.TEMPLES.map(t=>t.id)).size,T.TEMPLES.length);assert.equal(T.TEMPLES.length,36);
for(const m of fs.readFileSync(__dirname+'/../temples.js','utf8').matchAll(/\{f:'([a-z-]+)'/g))assert.ok(fs.existsSync(`${__dirname}/../assets/temples/${m[1]}.webp`),m[1]);
// Every temple has a complete bilingual record; the departure from the river's perpendicular follows from the published Δ
const TD=require('../temples-data.js');assert.deepEqual([...TD.ids].sort(),T.TEMPLES.map(t=>t.id).sort());
for(const id of TD.ids){const q=TD.get(id);for(const k of ['type','gods','built','later'])assert.ok(q[k].length===2&&q[k].every(x=>x.length>2),id+' '+k)}
near(TD.get('karnak-w').off,1.25,1e-9,'Karnak');near(TD.get('karnak-montu').off,89,1e-9,'Montu');near(TD.get('edfu').off,74.75,1e-9,'Edfu');
console.log('temples: ok');

const assert=require('node:assert/strict'),A=require('../vendor/astronomy.browser.min.js'),H=require('../helios-astrometry.js'),C=require('../helios-egyptcal.js'),D=require('../dendera.js');
H.install(A);const ms=(y,m,d)=>(C.jdnFromJulian(y,m,d)-2440588+.784)*86400000,P=k=>D.PLANETS.find(p=>p[0]===k),at=(k,...x)=>D.planet(A,H,P(k),ms(...x));
// Independent longitudes of date (Swiss Ephemeris, Moshier) for 15 July 50 BCE
for(const [k,l] of [['Mercury',132.61],['Venus',153.15],['Mars',292.84],['Jupiter',119.73],['Saturn',185.84]])assert.ok(Math.abs(at(k,-49,7,15).date-l)<.08,k+' '+at(k,-49,7,15).date);
// Last stations before the summer of 50 BCE lie where the relief shows each planet (Aubourg 1995)
for(const x of [['Mars',-49,6,18],['Saturn',-49,1,22],['Venus',-50,1,12],['Jupiter',-49,3,11],['Mercury',-53,7,20]])assert.ok(at(...x).match,x.join(' '));
assert.ok(Math.abs(at('Mars',-49,6,18).rate)<.03);
assert.equal(D.constellation(355),'Psc');assert.equal(D.constellation(5),'Psc');assert.equal(D.constellation(40),'Ari');
for(let l=0;l<360;l+=5){const p=D.place(l);assert.ok(Math.hypot(p[0]-600,p[1]-600)<566)}
console.log('dendera: ok');

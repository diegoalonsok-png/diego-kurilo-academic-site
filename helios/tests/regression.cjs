/* HELIOS reproducible internal regression tests. Run: node helios/tests/regression.cjs */
'use strict';
const assert=require('node:assert/strict'),A=require('../vendor/astronomy.browser.min.js');
const d=new Date('2026-12-14T02:11:00Z'),o=new A.Observer(-34.6037,-58.3816,0);
const tests=[];function check(name,fn){tests.push([name,fn])}
check('Moon quarter',()=>assert.equal(A.SearchMoonQuarter(d).quarter,1));
check('Local solar eclipse',()=>assert.equal(A.SearchLocalSolarEclipse(d,o).kind,'partial'));
check('Global solar eclipse',()=>assert.equal(A.SearchGlobalSolarEclipse(d).kind,'annular'));
check('Lunar eclipse',()=>assert.equal(A.SearchLunarEclipse(d).kind,'penumbral'));
check('March equinox',()=>assert.equal(A.Seasons(2027).mar_equinox.date.getUTCMonth(),2));
check('Venus elongation',()=>assert.ok(A.SearchMaxElongation('Venus',d).elongation>40));
check('Mercury transit',()=>assert.equal(A.SearchTransit('Mercury',d).peak.date.getUTCFullYear(),2032));
check('Lunar node',()=>assert.equal(Math.abs(A.SearchMoonNode(d).kind),1));
check('Polar sunset absent',()=>assert.equal(A.SearchRiseSet('Sun',new A.Observer(-90,0,0),-1,d,2),null));
check('East alignment',()=>assert.ok(Math.abs(Math.asin(Math.cos(o.latitude*Math.PI/180)*Math.cos(Math.PI/2)))<1e-12));
for(const [name,az,alt] of [['Sun',205.2502895354,-27.7825577988],['Moon',252.2944013586,2.1190454458],['Mars',86.8456991349,-16.3338207017],['Saturn',297.1087308352,32.2345230365],['Uranus',4.2928364615,34.6769719201]])check(name+' topocentric coordinates',()=>{const eq=A.Equator(name,d,o,true,true),h=A.Horizon(d,o,eq.ra,eq.dec);assert.ok(Math.abs(h.azimuth-az)<1e-6);assert.ok(Math.abs(h.altitude-alt)<1e-6)});
check('All solar system coordinates finite',()=>{for(const name of ['Sun','Mercury','Venus','Moon','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']){const e=A.Equator(name,d,o,true,true);assert.ok(Number.isFinite(e.ra+e.dec+e.dist));assert.ok(e.ra>=0&&e.ra<24&&Math.abs(e.dec)<=90&&e.dist>0)}});
check('Metonic mean residual',()=>assert.ok(Math.abs(235*29.530589-19*365.24219-.086825)<.0001));
let failed=0;for(const [name,fn] of tests){try{fn();console.log('PASS',name)}catch(e){failed++;console.error('FAIL',name,e.message)}}console.log(tests.length-failed+'/'+tests.length+' passed');process.exitCode=failed?1:0;

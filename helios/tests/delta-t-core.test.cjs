const {test}=require('node:test'),assert=require('node:assert/strict'),D=require('../delta-t-core.js');
test('NASA example fixed TT instant and baseline UT1',()=>{
 const a=D.sensitivity(1507899.5+(19*3600+28*60+50)/86400,18383.9, D.historicalSigma(-584));
 // NASA 14:22:26 UT; JD civil day begins at 1507899.5.
 const seconds=(a.scenarios[1].jd_ut1-1507899.5)*86400;
 assert.ok(Math.abs(seconds-(14*3600+22*60+26))<0.5);
 assert.ok(Math.abs(a.longitude_half_range_deg-1.93)<0.02);
 assert.ok(a.scenarios[2].jd_ut1<a.scenarios[0].jd_ut1);assert.ok(a.scenarios[2].longitude_shift_east_deg>0);
 assert.equal(a.local_visibility_calculated,false);
});
test('NASA historical uncertainty table reproduction (rounded seconds)',()=>{
 for(const [year,seconds] of [[-1000,636],[-500,431],[0,265],[1200,31]])assert.equal(Math.round(D.historicalSigma(year)),seconds);
 assert.throws(()=>D.historicalSigma(-1001));assert.throws(()=>D.historicalSigma(1201));
});
test('One hour UT1 produces Earth-rotation-angle variation, not solar-time 15 degrees',()=>{
 const a=D.sensitivity(2451545,0,3600);assert.ok(Math.abs(a.longitude_half_range_deg-15.04106717867)<1e-9);
 assert.ok(Math.abs((a.latest_ut1_jd-a.earliest_ut1_jd)*86400-7200)<0.001);
 assert.throws(()=>D.sensitivity(2451545,0,-1));assert.throws(()=>D.sensitivity(NaN,0,0));
});

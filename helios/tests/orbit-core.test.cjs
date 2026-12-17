'use strict';
const core=require('../orbit-core.js');
const result=(function runTests(core){
 const check=(cond,name)=>{if(!cond)throw Error(name)};
 function orbit(f,dt,duration){let s=core.initial(f),ref=core.invariants(s),maxE=0,maxH=0,steps=Math.round(duration/dt);for(let i=0;i<steps;i++){s=core.advance(s,dt);check(!!s,"Unexpected domain exit");const d=core.drift(s,ref);maxE=Math.max(maxE,d.energy);maxH=Math.max(maxH,d.momentum)}return {s,ref,maxE,maxH}}
 const c=core.invariants(core.initial());check(Math.abs(c.e)<1e-12,"Circular eccentricity");check(Math.abs(c.period-2*Math.PI/core.circular)<1e-12,"Circular period");
 const circular=orbit(1,.00025,c.period),coarse=orbit(.8,.001,1),fine=orbit(.8,.0005,1),ell=orbit(.8,.00025,3),hyper=core.invariants(core.initial(1.5));
 check(Math.hypot(circular.s.x-1,circular.s.y)<.001,"Circular closure");check(ell.maxE<1e-5,"Elliptical energy");check(ell.maxH<1e-10,"Angular momentum");check(coarse.maxE/fine.maxE>3.5,"Second-order convergence");check(hyper.E>0&&hyper.e>1,"Hyperbolic classification");check(core.advance({...core.initial(),x:.01},.001)===null,"Inner domain guard");check(core.advance({...core.initial(),x:13},.001)===null,"Outer domain guard");
 return {circularPeriodYears:c.period,circularClosureAU:Math.hypot(circular.s.x-1,circular.s.y),ellipticalEnergyNormalizedMax:ell.maxE,ellipticalAngularMomentumRelativeMax:ell.maxH,convergenceRatio:coarse.maxE/fine.maxE,hyperbolicEccentricity:hyper.e}
})(core);
console.log(JSON.stringify(result,null,2));

const assert=require('node:assert/strict');
const start=core.initial();
const rejected=core.adaptive(start,{dt:.02,rtol:1e-9});
assert.equal(rejected.status,'accepted');assert.ok(rejected.rejections>0);assert.ok(rejected.errorRatio<=1);assert.ok(rejected.dt<.02);
assert.equal(core.adaptive(start,{dt:.02,minDt:.02,rtol:1e-13,atol:1e-15}).status,'tolerance_limit');
assert.equal(core.adaptive({...start,x:.01},{dt:.001,minDt:.001}).status,'domain_limit');
assert.throws(()=>core.adaptive(start,{dt:0}));
let state=start,h=.001,steps=0;const period=core.invariants(start).period;
while(state.t<period-1e-12){const left=period-state.t;if(left<1e-7){state=core.advance(state,left);break;}const q=core.adaptive(state,{dt:Math.min(h,left),rtol:1e-8});assert.equal(q.status,'accepted');state=q.state;h=q.nextDt;assert.ok(++steps<100000);}
assert.ok(Math.hypot(state.x-1,state.y)<1e-4);
assert.ok(core.drift(state,core.invariants(start)).momentum<1e-10);
console.log('Adaptive Verlet local error and circular closure checks passed',steps);

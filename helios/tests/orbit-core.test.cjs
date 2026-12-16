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

'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),C=require('../cosmology-core.js');
const near=(a,b,e)=>assert.ok(Math.abs(a-b)<=e, a+' != '+b);
test('zero and low redshift',()=>{const r=C.calculate(0);for(const k of ['dc','da','dl','lookback'])assert.equal(r[k],0);assert.equal(r.mu,null);near(C.calculate(.000001).dc,C.c/70*.000001,1e-8);});
test('analytic matter-only and vacuum-only limits',()=>{const z=3,H=70;const r=C.calculate(z,H,1);near(r.dc,2*C.c/H*(1-1/Math.sqrt(1+z)),1e-6);near(C.calculate(z,H,0).dc,C.c/H*z,1e-8);near(C.calculate(z,H,0).lookback,3.0856775814913673e19/(H*365.25*86400*1e9)*Math.log1p(z),1e-8);});
test('flat model reference and distance duality',()=>{const r=C.calculate(1);near(r.dc,3303.8288059,.0001);near(r.dl,(1+r.z)**2*r.da,1e-8);near(r.lookback,7.71534,.0001);});
test('quadrature convergence and bounds',()=>{const a=C.calculate(10,70,.3,1024),b=C.calculate(10,70,.3,2048);near(a.dc,b.dc,.0001);near(a.lookback,b.lookback,.000001);for(const args of [[-1],[11],[1,0],[1,70,1.1],[NaN],[1,70,.3,3]])assert.throws(()=>C.calculate(...args));});

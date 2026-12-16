'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),B=require('../thermal-core.js');
const rel=(a,b,t)=>assert.ok(Math.abs(a/b-1)<t,`${a} vs ${b}`);
test('CODATA constants and solar-like peak',()=>{rel(B.sigma,5.670374419e-8,1e-9);rel(B.b,2.897771955e-3,1e-9);rel(B.peak(5772)*1e9,502.0395,1e-5);});
test('Wien maximum and Stefan fourth power',()=>{for(const T of [100,300,5772,100000]){const p=B.peak(T),y=B.radiance(p,T);assert.ok(y>B.radiance(.99*p,T)&&y>B.radiance(1.01*p,T));}rel(B.flux(6000)/B.flux(3000),16,1e-12);rel(B.peak(3000)/B.peak(6000),2,1e-12);});
test('Numerical integral pi B_lambda equals bolometric flux',()=>{for(const T of [300,5772,30000]){const p=B.peak(T);let sum=0,prev=p/100,y=B.radiance(prev,T);for(let i=1;i<=20000;i++){const x=p/100*100000**(i/20000),z=B.radiance(x,T);sum+=(z+y)*(x-prev)/2;prev=x;y=z;}rel(Math.PI*sum,B.flux(T),1e-5);}});
test('Sampling and invalid input',()=>{const s=B.spectrum(5772);assert.equal(s.length,401);rel(s[200].lambda,B.peak(5772),1e-12);assert.ok(s.every(p=>Number.isFinite(p.radiance)));for(const v of [0,-1,NaN,Infinity,100001])assert.throws(()=>B.peak(v));assert.throws(()=>B.radiance(0,300));});

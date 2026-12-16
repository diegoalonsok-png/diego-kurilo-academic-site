'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),S=require('../transit-core.js');
test('recover synthetic transit period and flux depth',()=>{const rows=Array.from({length:600},(_,i)=>{const t=i*.031+.003*Math.sin(i),p=t/2%1;return{t,y:p>=.2&&p<.28?.99:1,e:.001}});const r=S.scan(rows,{minPeriod:1,maxPeriod:4,steps:301,width:8});assert.ok(Math.abs(r.best.period-2)<1e-10);assert.ok(Math.abs(r.best.relativeDepth-.01)<1e-9);assert.ok(r.best.power>.999);assert.ok(r.best.sampledCycles>=8);});
test('reject constant and invalid data, insufficient baseline',()=>{const rows=Array.from({length:30},(_,i)=>({t:i*.1,y:1,e:1}));assert.throws(()=>S.scan(rows));assert.throws(()=>S.scan(rows,{maxPeriod:1,minPeriod:.5}));assert.throws(()=>S.scan(rows,{width:0}));});

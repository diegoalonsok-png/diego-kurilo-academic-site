'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {row,cycle}=require('../olympic-register'),C=require('../helios-egyptcal');
test('all 293 conventional summers and their projected Gregorian days round trip',()=>{
 const rows=Array.from({length:293},(_,i)=>row(i+1));
 assert.equal(rows.filter(r=>r.y>=-699).length,274);
 for(const {n,y} of rows){
  for(let i=0;i<4;i++)assert.deepEqual(cycle(y+i),{n,phase:i+1});
  const jd=C.jdnFromJulian(y,7,15);
  assert.equal(C.jdnFromGregorian(...C.gregorianFromJdn(jd)),jd);
 }
 assert.throws(()=>row(294),RangeError);
 assert.throws(()=>row(0),RangeError);
});
test('summer and Varronian era boundaries, no historical year zero',()=>{
 assert.equal(row(1).auc,null);
 assert.equal(row(6).auc,null);
 assert.equal(row(7).auc,2);
 assert.deepEqual(row(20),{n:20,y:-699,auc:54,postponedTo:null});
 assert.deepEqual(C.gregorianFromJdn(C.jdnFromJulian(-699,7,15)),[-699,7,8]);
 assert.equal(row(194).y,-3);
 assert.deepEqual(cycle(0),{n:194,phase:4});
 assert.equal(row(195).y,1);
 assert.equal(row(293).y,393);
});
test('Nero postponement does not shift later cycle numbers',()=>{
 assert.equal(row(211).y,65);
 assert.equal(row(211).postponedTo,67);
 assert.deepEqual(cycle(67),{n:211,phase:3});
 assert.equal(row(212).y,69);
});

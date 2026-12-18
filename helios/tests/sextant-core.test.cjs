const test=require('node:test'),assert=require('node:assert/strict');
const S=require('../sextant-core.js');
const near=(x,y,eps=1e-9)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);

test('Round trip from geometric altitude to sextant arc and back, including index and dip',()=>{
  for(const hc of [3.001,4,5,10,15,30,45,60,80,89.97,89.999]){
    for(const eye of [0,2,100])for(const ic of [-20,0,20]){
      const hs=S.simulated(hc,eye,ic);
      const q=S.reduce(hs,hc,120,eye,ic);
      near(q.ho,hc);near(q.intercept,0);
      near(q.dip,1.76*Math.sqrt(eye));near(q.refr,(q.apparent-q.ho)*60);
      const measured=S.reduce(+hs.toFixed(4),hc,120,eye,ic);
      near(measured.intercept,0,.004);
    }
  }
  near(S.refraction(90),0);
  assert.ok(S.refraction(5)>9 && S.refraction(5)<10);
  assert.ok(S.refraction(45)>.99 && S.refraction(45)<1.03);
  assert.ok(S.reduce(S.simulated(40,3,0)+1/60,40,180,3,0).intercept>0);
});

test('No correction outside the stated range, no artificial result at the horizon',()=>{
  for(const x of [NaN,0,2.99,3,90.001,Infinity])assert.ok(Number.isNaN(S.inverse(x)));
  for(const h of [-5,2.9,91,NaN])assert.ok(Number.isNaN(S.simulated(h,2,0)));
  assert.ok(Number.isNaN(S.reduce(0,40,90,1,0).intercept));
});

test('Exercise prefers distinct, high bodies with independent lines of position',()=>{
  const sky=[{id:'a',alt:45,az:140},{id:'b',alt:48,az:322},{id:'c',alt:30,az:230},{id:'d',alt:-1,az:50}];
  assert.equal(S.choose(sky).id,'a');
  assert.equal(S.choose(sky,{id:'a',zn:140}).id,'c');
  assert.equal(S.choose([sky[3]]),undefined);
});

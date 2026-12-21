'use strict';
const assert=require('node:assert/strict'), {test}=require('node:test');
const fs=require('node:fs'), path=require('node:path');
const {execFileSync}=require('node:child_process');
const {calculate,csv,stamp}=require('../tools/eclipse-epochs.cjs');
const {jdFromCalendar}=require('../helios-astrometry.js');
const root=path.join(__dirname,'..');
test('DE441, 13 NASA lunar maxima and 9 local solar epochs reproduce the published tables',async()=>{
  const data=await calculate();
  assert.equal(JSON.stringify(data,null,2)+'\n',fs.readFileSync(path.join(root,'data/eclipse-epochs.json'),'utf8'));
  assert.equal(csv(data.cases),fs.readFileSync(path.join(root,'data/eclipse-epochs.csv'),'utf8'));
  const lunar=data.cases.filter(c=>c.lunar);
  assert.equal(new Set(lunar.map(c=>c.lunar.nasa.number)).size,13);
  assert.equal(lunar.filter(c=>c.lunar.kind==='total').length,5);
  assert.equal(data.cases.filter(c=>!c.lunar&&c.type==='solar').length,9);
  assert.equal(data.cases.flatMap(c=>Object.values(c.bodies)).length,154);
  assert.deepEqual(lunar.map(c=>c.lunar.delta_s).sort((a,b)=>a-b),[45,49,51,52,57,64,72,75,76,81,87,101,101]);
  const disputed=lunar.find(c=>c.lunar.nasa.number==='03915');
  assert(disputed.altitude_deg<0&&disputed.alt_u1_deg<0);
  assert(disputed.u1_sensitivity_deg[0]<disputed.alt_u1_deg&&disputed.u1_sensitivity_deg[1]>disputed.alt_u1_deg);
  for(const r of lunar){
    assert.equal(r.tt.slice(0,11),r.lunar.nasa.td.slice(0,11));
    assert(r.lunar.nasa.url.endsWith('.html'));
    assert(Math.abs(r.lunar.delta_umag)<=0.001);
  }
  for(const tool of ['lunar-benchmark','eclipse-pages']){
    execFileSync(process.execPath,[path.join(root,'tools',tool+'.cjs')],{cwd:root});
  }
});
test('Rounding at midnight carries to the next Julian date, including BCE',()=>{
  const jd=jdFromCalendar(-719,3,9,'julian');
  assert.equal(stamp(jd-0.49/86400),'-0719-03-09T00:00:00');
  assert.equal(stamp(jd-0.51/86400),'-0719-03-08T23:59:59');
});

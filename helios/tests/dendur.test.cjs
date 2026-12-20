'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const D=require('../dendur'),A=require('../vendor/astronomy.browser.min.js'),H=require('../helios-astrometry');
test('Dendur exterior matches 68.154 envelope and cut volume retains footprint',()=>{
  for(const open of [true,false]){
    const faces=D.model(open),p=faces.flatMap(f=>f.p);
    for(const f of faces)assert.ok(Math.abs(Math.hypot(...f.n)-1)<1e-9);
    const extent=[0,1,2].map(i=>Math.max(...p.map(v=>v[i]))-Math.min(...p.map(v=>v[i])));
    assert.deepEqual(extent.slice(0,2),[12.5,6.4]);
    assert.ok(open?extent[2]<2:Math.abs(extent[2]-6.4)<1e-9);
  }
});
test('mean local time, geometric sun and cardinal axes',()=>{
  const j=H.jdFromCalendar(20,12,21,'julian')+.5;
  assert.ok(D.solar(A,j,0).altitude<0);
  assert.ok(Math.abs(D.solar(A,j,720).altitude-43)<1);
  const s=D.solar(A,j,510);assert.ok(s.azimuth>90&&s.azimuth<180&&s.altitude>0);
  assert.ok(D.frame(90,0)[2][0]>.9999);
  assert.ok(D.frame(180,90)[1][1]>.9999);
});

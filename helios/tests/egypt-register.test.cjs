'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const L=require('../egypt-kinglists'),P=require('../egypt-pharaohs');
const K=require('../egypt-register')(require('../egypt-kings'),L,P);
const kings=data=>K.query({kind:'king',...data});
test('every numbered dynasty and transmitted onomastic entry is accessible',()=>{
  for(let i=0;i<=31;i++)assert.ok(kings({dyn:String(i)}).length,'dynasty '+i);
  assert.equal(new Set(K.kings.map(K.reignKey)).size,K.kings.length);
  assert.ok(L.extra.every(e=>K.kings.some(k=>k.xe===e)));
  assert.ok(P.names.every(e=>K.kings.some(k=>k.onomastics===e)));
  for(const k of K.kings){
    const s=K.scenario(k);
    assert.ok(s&&s.year>=30&&s.year<=3000,k.name);
    assert.equal(s.scope==='reign',!!k.from);
    assert.ok(K.refs[k.ref]?.[1].startsWith('https://'));
    assert.ok(!k.from||k.from>=k.to&&k.to>0);
    assert.ok(K.periods.some((p,i)=>kings({period:String(i),reign:K.reignKey(k)}).length),k.name);
  }
});
test('name variants, split reigns, chronological overlap and rival attributions',()=>{
  assert.deepEqual(kings({q:'Hicsos'}).map(r=>r.xe.name),['Samuqenu','Aper-Anati','Sakir-Har','Khyan','Apepi','Khamudi']);
  for(const q of ['Narmer','Apepi','Khayan','Amenhotep IV','Ajenatón','Ramsés II','Tutankamón','Ptolomeo XV','Cesarión'])assert.equal(kings({q}).length,1,q);
  for(const q of ['Ptolomeo IX','Ptolomeo XII'])assert.equal(kings({q}).length,2);
  const king=K.kings.find(k=>k.name==='Mentuhotep II');
  for(const p of ['2','3'])assert.ok(kings({period:p}).includes(king));
  assert.ok(!kings({period:'2',bce:'2020'}).includes(king));
  assert.ok(!kings({period:'3',bce:'2040'}).includes(king));
});
test('documents linked to individual terms retain regnal date precision',()=>{
  for(const [ref,y,m,d] of [['rhind',33,0,0],['wine',9,0,0],['victory',5,11,3],['peace',21,5,21]]){
    const r=K.records.find(k=>k.ref===ref);
    assert.deepEqual([r.reg,r.month,r.day,r.bce],[y,m,d,0]);
  }
  for(const r of K.records.filter(k=>k.name&&k.d!=='cult'))
    assert.equal(kings({reign:K.reignKey(r)}).length,1,r.name);
  const terms=kings({q:'Ptolomeo XII'});
  assert.equal(K.query({kind:'birth',reign:K.reignKey(terms[1])}).length,0);
});

test('Amarna proclamations retain distinct regnal readings and evidence',()=>{
  const rows=K.records.filter(r=>r.name.startsWith('Ajenatón'));
  assert.deepEqual(rows.map(r=>[r.reg,r.month,r.day]),[[5,8,13],[6,8,13],[8,5,8],[12,6,8]]);
  assert.match(rows[0].note[0],/dañado/);
  assert.match(K.refs[rows[1].ref][1],/ucl.ac.uk/);
  assert.ok(rows.every(r=>!r.bce));
});

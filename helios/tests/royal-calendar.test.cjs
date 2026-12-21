'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const C=require('../royal-calendar.js'),E=require('../helios-egyptcal.js'),ev=require('../data/egyptian-events.json');
// The browser register extends the catalogue in place. Preserve the unextended
// module used by the ancient-calendar regression suite in this Node process.
const context={};
require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('../egypt-kings.js'),'utf8'),context);
const K=context.HeliosKings;
require('../egypt-register.js')(K,require('../egypt-kinglists.js'),require('../egypt-pharaohs.js'));
const ids=new Set(K.kings.map(C.key));
test('Royal index distinguishes distinct names within a group from reigns',()=>{
 const groups=C.groups(K.kings);
 assert.equal(groups.size,33);
 assert.equal(K.kings.length,344);
 assert.equal(ids.size,342);
 assert.equal(groups.get('pt').names.size,26);
 assert.equal(groups.get('pt').reigns,28);
 assert.equal(groups.get('18').names.size,15);
 assert.equal(groups.get('19').names.size,8);
 assert.equal(groups.get('27').names.size,5);
 assert.equal(groups.get('31').names.size,4);
 for(const k of [...ids])assert(!k.startsWith('rome|'));
});
test('Independent biographical dates with source URLs, precision and calendar round trips',()=>{
 assert.equal(Object.keys(C.lives).length,48);
 assert.equal(Object.values(C.lives).filter(x=>x.birth).length,28);
 assert.equal(C.lives['26|Psamtik III'].death.y,-523);
 assert.equal(C.lives['26|Psamtik III'].birth,null);
 assert(!C.lives['4|Khufu']);
 for(const [key,r] of Object.entries(C.lives)){
  assert(ids.has(key),key);
  assert(r.birth||r.death);
  assert.equal(new URL(r.url).protocol,'https:');
  assert.equal(new URL(r.deathURL).protocol,'https:');
  if(r.birth&&r.death)assert(C.jdn(E,r.birth)<C.jdn(E,r.death));
  for(const t of [r.birth,r.death].filter(Boolean)){
   const j=C.jdn(E,t),{civil,julian,gregorian}=E.describe(j);
   assert.equal(E.jdnFromCivil(civil.nabonassar,civil.month,civil.day),j);
   assert.equal(E.jdnFromGregorian(...gregorian),j);
   assert.equal(julian[0],t.y+1);
   assert(t.y<0);
   for(const lang of ['es','en'])assert(!C.pretty(t,lang).includes('undefined'));
   if(t.kind==='range')assert(t.es&&t.en&&t.d&&t.m&&C.simulated(t));
   if(!t.d)assert(C.simulated(t));
  }
 }
});
test('Camp date, illustrative invasions, Behistun and all 15 double dates',()=>{
 const e=ev.events.find(e=>e.id==='kadesh');
 assert.equal(e.day.jdn,E.jdnFromJulian(-1273,5,12));
 assert.equal(E.describe(e.day.jdn).civil.conventional,'III šmw 9');
 for(const item of C.extra)for(const id of item.keys)assert(ids.has(id),id);
 assert.equal(C.jdn(E,C.extra[0].t),E.jdnFromJulian(-524,5,15));
 assert(C.extra[0].illustration&&C.extra[2].illustration);
 assert.equal(C.jdn(E,C.extra[1].t),E.jdnFromJulian(-521,9,29));
 assert.equal(ev.double_dates.length,15);
 for(const r of ev.double_dates){
  assert(C.persian[C.aramaic.indexOf(r.babylonian[0])]);
  assert.equal(E.describe(r.jdn).civil.conventional,r.civil.conventional);
  assert.equal(r.jdn-E.jdnFromJulian(...r.horn_wood),r.difference_days);
 }
});
test('Roman Canon and inclusive reckoning including the Julian bissextile day',()=>{
 assert.deepEqual(C.rome.map(r=>r.king),E.REIGNS.filter(r=>r.realm==='Rome').map(r=>r.king));
 assert.equal(C.roman(-62,9,23),'a.d. IX Kal. Oct. · 691 AUC');
 assert.equal(C.roman(-43,3,15),'Id. Mart. · 710 AUC');
 assert.equal(C.roman(14,8,19),'a.d. XIV Kal. Sept. · 767 AUC');
 assert.throws(()=>C.roman(17,2,29));
 const feb=[23,24,25,26,27,28,29].map(d=>C.roman(16,2,d).split(' Kal.')[0]);
 assert.deepEqual(feb,['a.d. VII','a.d. bis VI','a.d. VI','a.d. V','a.d. IV','a.d. III','prid.']);
 for(const r of C.rome){
  assert(C.jdn(E,r.birth)<C.jdn(E,r.death));
  for(const t of [r.birth,r.death])assert(!C.roman(...E.julianFromJdn(C.jdn(E,t))).includes('undefined'));
 }
});

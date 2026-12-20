'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const K=require('../egypt-kings'),C=require('../ancient-calendars-core'),H=require('../helios-astrometry'),A=require('../vendor/astronomy.browser.min.js');
const jd=(y,m,d,mode='julian')=>H.jdFromCalendar(y,m,d,mode)+.5;
test('360 days, five epagomenals and the Alexandrian leap day round-trip',()=>{
  for(const leap of [false,true])for(let n=1;n<=(leap?366:365);n++){
    const r=C.egypt(n,leap);
    assert.equal(C.ordinal(r.season,r.month,r.day,leap),n);
    if(n>360)assert.equal(r.decade,null);
  }
  assert.throws(()=>C.egypt(366));assert.throws(()=>C.ordinal(0,4,31));
  assert.equal(K.gods.length,5);assert.equal(K.monthRows.length,12);
  K.monthRows.forEach(row=>assert.match(row[4],/^[\u{13000}-\u{1342F}]+$/u));
  assert.equal(K.query({month:'13',day:'5'})[0].title[0],'Nacimiento de Neftis');
});
test('civil dates anchored in Nabonassar year 1 and checked against Rosetta',()=>{
  for(const [y,m,d] of [[-746,2,26],[139,7,20]])assert.equal(C.yearWindow(jd(y,m,d),'civil').rise,1);
  assert.equal(C.yearWindow(jd(-195,3,27),'civil').rise,168);
  assert.equal(C.ordinal(1,2,18),168);
  for(const y of [-2999,-1,0,1,1582,1900,2100,2500])for(let m=1;m<=12;m++)
    assert.deepEqual(C.julianDate(jd(y,m,1)),{year:y,month:m,day:1});
});
test('Alexandrian and Coptic years including leap years and Gregorian century exceptions',()=>{
  assert.equal(C.yearWindow(jd(284,8,29),'alex').rise,1);
  for(let y=1583;y<2500;y++){
    const w=C.copticYear(y);
    assert.equal(w.start,jd(y,8,y%4===3?30:29));
    assert.equal(w.start+w.days,C.copticYear(y+1).start);
    assert.equal(C.yearWindow(w.start+w.days-1,'alex').rise,w.days);
  }
  for(const [y,d] of [[1901,11],[2023,12],[2026,11],[2099,12],[2100,12],[2103,13]])
    assert.equal(C.copticYear(y).start,jd(y,9,d,'gregorian'));
  assert.equal(C.copticYear(2026).days,366);
  assert.deepEqual(C.julianDate(C.copticYear(2025).start+89),{year:2025,month:11,day:26});
});
test('Sirius rising brackets the threshold on consecutive mornings',()=>{
  assert.equal(C.astroYear(1,'bce'),0);assert.throws(()=>C.astroYear(0,'bce'));
  assert.throws(()=>C.astroYear(301,'ce'));
  for(const site of Object.keys(C.sites))for(const y of [-2999,-1349,0,300])for(const alt of [2,3]){
    const r=C.rising(A,H,y,site,alt);
    for(const a of r){
      assert.ok(a.hour>0&&a.hour<10&&a.alt<=-a.depression&&a.previousAlt> -a.depression);
      assert.ok(a.az>90&&a.az<130);
    }
    if(y===-1349&&alt===2)assert.equal(r[1].day,{memphis:17,thebes:13,elephantine:11,illahun:16,heliopolis:17,alexandria:18}[site]);
  }
});
test('local noon phases and solar positions remain physical through a complete year',()=>{
  const w=C.yearWindow(jd(-1349,7,17),'sothic');
  for(let d=1;d<=365;d++){
    const p=C.daily(A,w,d,'memphis');
    assert.ok(p.phase>=0&&p.phase<360&&p.fraction>=0&&p.fraction<=1&&p.altitude>0&&p.altitude<=90);
  }
});
test('Abydos and transmitted dynasties are independent of documented dates',()=>{
  const kings=K.query({kind:'aby'});assert.equal(kings.length,76);
  kings.forEach((r,i)=>assert.equal(r.ab,i+1));
  assert.match(kings[72].name,/Amenhotep III/);assert.match(kings[73].name,/Horemheb/);
  for(let i=1;i<=31;i++)assert.ok(K.witness(i)[1].includes('#Fragment_'));
  assert.equal(K.query({kind:'aby',q:'Akhenaten'}).length,0);
  assert.equal(K.query({kind:'birth'}).length,4);
  assert.equal(K.query({kind:'birth',q:'Cleopatra VII',bce:'69'})[0].day,0);
  assert.equal(K.query({q:'Amarna',dyn:'18',reg:'5',month:'8',day:'13'}).length,1);
  assert.equal(K.query({kind:'rite',q:'Opet',month:'2'}).length,2);
  assert.equal(K.query({kind:'rite',month:'10'})[0].day,0);
  assert.ok(K.query({period:'5'}).every(r=>r.d!=='cult'));
});
test('Babylonian cycle has 235 lunations and one second Ululu',()=>{
  assert.equal(Array.from({length:19},(_,i)=>C.babylon(i+1).sequence.length).reduce((a,b)=>a+b),235);
  assert.equal(C.babylon(17).extra,6);assert.equal(C.babylon(19).extra,12);
  assert.equal(C.drift(1460).julian,365);assert.throws(()=>C.babylon(0));
});

test('reign keys distinguish separate terms and join documents to their ruler',()=>{
  assert.equal(new Set(K.kings.map(K.reignKey)).size,K.kings.length);
  assert.equal(K.query({dyn:'15',q:'hicsos'}).length,2);
  assert.equal(K.query({dyn:'15',q:'Apepi'})[0].ref,'apophis');
  assert.equal(K.query({dyn:'15',q:'Seweserenre'})[0].ref,'khyan');
  const terms=K.kings.filter(k=>k.name==='Ptolemy XII');
  assert.equal(terms.length,2);
  for(const k of terms){
    const rows=K.query({reign:K.reignKey(k)});
    assert.equal(rows.filter(r=>r.kind==='king').length,1);
    assert.ok(rows.every(r=>r.from===k.from));
  }
});
test('only anchored decrees receive Julian and proleptic Gregorian dates',()=>{
  const pairs=K.records.map(C.decreeDate).filter(Boolean);
  assert.equal(pairs.length,2);
  for(const [i,y,j,g] of [[0,-237,7,3],[1,-195,27,24]]){
    const r=pairs[i];
    assert.equal(r.jdn,jd(y,3,j));
    assert.equal(r.jdn,jd(y,3,g,'gregorian'));
    assert.deepEqual(r.julian,{year:y,month:3,day:j});
    assert.deepEqual(r.gregorian,{year:y,month:3,day:g});
  }
  assert.equal(C.decreeDate({...K.records.find(r=>r.ref==='ros'),day:17}),null);
});

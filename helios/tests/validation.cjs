/* Offline regression suite. Run with Node 22+ in a checkout, without network. */
'use strict';
require('./navigation.test.cjs');
require('./eclipse-epochs.test.cjs');
require('./royal-calendar.test.cjs');
require('./olympic-register.test.cjs');
require('./ancient-calendars.test.cjs');
require('./vitruvius-core.test.cjs');
require('./sextant-core.test.cjs');
const {test}=require('node:test'), assert=require('node:assert/strict');
const fs=require('node:fs/promises'),path=require('node:path');
const read=f=>fs.readFile(path.join(__dirname,'..',f),'utf8');
const V=require('../validation.js'),S=require('../science-core.js'),G=require('../stellar-core.js');
const B=require('../tools/build-jpl-reference.cjs');
const glob=require('../historical-check.js');
const A=require('../vendor/astronomy.browser.min.js');
for(const [key,sample] of Object.entries(V.samples)) {
  test('Full Horizons replay / '+key,async()=>{
    assert.deepEqual(B.series[key].dates,sample.dates);
    const r=await V.horizons(read,key);
    assert.equal(r.bodies.length,10);
    assert.equal(r.bodies.flatMap(b=>b.rows).length,key==='daily'?80:100);
    for(const b of r.bodies) {
      assert.equal(b.query,B.request(b.id,sample.dates,key==='decades'));
      assert.ok(b.centerKernel && b.targetKernel);
      assert.equal(b.rows.length,sample.dates.length);
      assert.ok(b.rows.every(x=>x.km+1e-5>=Math.abs(x.rangeKm)));
    }
    const worst=r.bodies.flatMap(b=>b.rows.map(row=>[b.id,row.date,row.arcsec])).sort((a,b)=>b[2]-a[2])[0];
    assert.deepEqual(worst.slice(0,2),key==='daily'?['899','2026-12-14']:['699','1950-01-01']);
    assert.ok(Math.abs(worst[2]-(key==='daily'?15.09882615:20.00214564))<1e-6);
  });
}
test('Tampered archive, ephemeris engine and Gaia reference are rejected',async()=>{
  for(const file of ['jpl-epochs/manifest.json','astronomy.browser.min.js','jpl-epochs/301.json']) {
    const get=async p=>{const s=await read(p);return !p.endsWith(file)?s:file.endsWith('301.json')?s.replace('Moon','moon'):s+' '};
    await assert.rejects(V.horizons(get,'decades'),/SHA-256/);
  }
  await assert.rejects(V.stars(async p=>(await read(p))+(p.endsWith('erfa-2050.csv')?' ':'')),/SHA-256/);
});
test('Validate axes, reference centre, frame, unit, correction and time scale',async()=>{
  const input=JSON.parse(JSON.parse(await read('data/jpl-epochs/499.json')).raw).result;
  assert.equal(S.parse(input).body,'Mars');
  for(const [pattern,replacement] of [[/JDTDB/,'JDUT'],[/,\s+X,/ ,', VX,'],[/Earth \(399\)/,'Sun (10)'],
    [/BODY CENTER/,'SITE'],[/Reference frame\s*:\s*ICRF/,'Reference frame: Ecliptic'],
    [/AU-D/,'KM-S'],[/GEOMETRIC/,'APPARENT']]) assert.throws(()=>S.parse(input.replace(pattern,replacement)));
  assert.equal(S.angular([1,0,0],[0,1,0]),324000);
  assert.throws(()=>S.angular([0,0,0],[0,1,0]));
});
test('Independent ERFA J2050.0 comparison on matched Gaia IDs',async()=>{
  const {stats,rows}=await V.stars(read);
  assert.equal(stats.n,7657);
  assert.equal(rows.at(-1).id,'4034171629042489088');
  assert.ok(Math.abs(stats.max-.014554136)<1e-6);
  assert.ok(Math.abs(stats.rms-.000322618)<1e-7);
  assert.ok(stats.median<stats.p95 && stats.p95<stats.max);
  const all=G.parse(await read('data/gaia-bright.csv'));
  assert.equal(all.filter(r=>G.propagate(r,2050).method==='tangent').length,2343);
  for(const r of all) {
    const x=G.propagate(r,r.ref_epoch);
    assert.ok(Math.abs(r.ra-x.ra)<1e-8 && Math.abs(r.dec-x.dec)<1e-8);
  }
});
test('Historical eclipse uses dynamical time and proleptic Gregorian date',()=>{
  const e=glob(A);
  assert.equal(e.kind,'total');
  assert.equal(e.gregorianTT.slice(0,22),'-000584-05-22T18:43:55');
  assert.equal(Math.round(e.differenceSeconds),-2695);
  assert.equal(Math.round(e.deltaT),18213);
  assert.equal(Math.floor(e.jdTT+.5),1507900);
});
test('Thales eclipse: DE441 global maximum against NASA 03379, with a modern control',async()=>{
  const D=require('../helios-de441.js'),manifest=require('../data/de441/manifest.json'),crypto=require('node:crypto');
  const bin=async u=>{const name=path.basename(u),entry=Object.values(manifest.files).find(e=>e.file===name),b=await fs.readFile(path.join(__dirname,'../data/de441',name));
    assert.equal(crypto.createHash('sha256').update(b).digest('hex'),entry.sha256);return {arrayBuffer:()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.length)}};
  await D.init({manifest,fetch:bin});
  const r=await glob.de441(D);
  assert.equal(r.clockTT,'19:29:57');
  assert.equal(Math.round(r.differenceSeconds),67);
  assert.ok(Math.abs(r.gamma-0.3201)<0.001);
  assert.equal(Math.floor(r.jdTT+.5),1507900);
  // Seeded from the Astronomy Engine maximum, the search converges on the same instant.
  assert.ok(Math.abs((await glob.de441(D,glob(A).jdTT)).jdTT-r.jdTT)*86400<1);
  // NASA 09561, 8 April 2024: greatest eclipse 18:18:29 TD, gamma 0.3431.
  const m=await glob.de441(D,2460409.2628);
  assert.ok(Math.abs((m.jdTT-2460408.5)*86400-(18*3600+18*60+29))<2);
  assert.ok(Math.abs(m.gamma-0.3431)<0.0005);
});
test('Published comparison tables agree with both manifests',async()=>{
  const series=await Promise.all(['jpl-epochs','jpl-reference'].map(async f=>JSON.parse(await read('data/'+f+'/manifest.json')).entries));
  for(const file of ['planetario.html','methodology.html']) {
    const table=(await read(file)).split('class="evidence-table"')[1].split('</table>')[0];
    for(let i=0;i<10;i++) {
      const tr=table.split('target='+series[0][i].id+'#reference')[1].split('</tr>')[0];
      const values=Array.from(tr.matchAll(/<td[^>]*>([\d.]+)<\/td>/g),m=>m[1]);
      assert.deepEqual(values,series.flatMap(a=>['rms','max','rmsKm'].map(k=>a[i].stats[k].toFixed(3))));
    }
  }
});

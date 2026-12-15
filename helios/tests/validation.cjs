/* Offline regression suite. Run with Node 22+ in a checkout, without network. */
'use strict';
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
  assert.equal(Math.round(e.deltaT),18468);
  assert.equal(Math.floor(e.jdTT+.5),1507900);
});
test('Published comparison tables agree with both manifests',async()=>{
  const series=await Promise.all(['jpl-epochs','jpl-reference'].map(async f=>JSON.parse(await read('data/'+f+'/manifest.json')).entries));
  for(const file of ['index.html','methodology.html']) {
    const table=(await read(file)).split('class="evidence-table"')[1].split('</table>')[0];
    for(let i=0;i<10;i++) {
      const tr=table.split('target='+series[0][i].id+'#reference')[1].split('</tr>')[0];
      const values=Array.from(tr.matchAll(/<td[^>]*>([\d.]+)<\/td>/g),m=>m[1]);
      assert.deepEqual(values,series.flatMap(a=>['rms','max','rmsKm'].map(k=>a[i].stats[k].toFixed(3))));
    }
  }
});

test('Technical note 01 reproduces the paired figure, CSV and sensitivity result',async()=>{
  const report=require('../sampling.js');
  const {table}=require('../tools/build-sampling.cjs');
  const {data,archives}=await report.reproduce(read);
  assert.equal(data.length,10);
  assert.deepEqual(data.filter(x=>x.decades.rms<=x.daily.rms).map(x=>x.name),['Neptune']);
  assert.ok(data.every(x=>x.decades.max>x.daily.max));
  const mars=data.find(x=>x.name==='Mars');
  assert.equal(mars.decades.date,'2020-10-01');
  assert.equal(mars.decades.share.toFixed(1),'81.8');
  assert.equal(mars.decades.reduced.toFixed(3),'1.872');
  const page=await read('sampling.html');
  assert.equal(page.split('<!-- begin paired data -->')[1].split('<!-- end paired data -->')[0].trim(),table(data));
  const csv=(await read('data/sampling-01.csv')).trim().split(/\r?\n/);
  const expected=report.csv(archives).trim().split(/\r?\n/);
  assert.equal(csv.length,181);
  assert.equal(csv[0],expected[0]);
  for(let i=1;i<csv.length;i++) {
    const a=csv[i].split(','), b=expected[i].split(',');
    assert.deepEqual(a.slice(0,8),b.slice(0,8));
    assert.deepEqual(a.slice(12),b.slice(12));
    for(let j=8;j<=11;j++) assert.ok(Math.abs(Number(a[j])-Number(b[j]))<(j===11?1e-6:1e-10));
  }
  const cover=await read('index.html');
  for(const entry of data.filter(x=>['Mars','Neptune'].includes(x.name))) {
    const row=cover.split('>'+entry.name+'</a></th>')[1].split('</tr>')[0];
    for(const sample of [entry.daily,entry.decades]) assert.ok(row.includes('>'+sample.rms.toFixed(3)+'″</td>'));
  }
});
test('Moon display distinguishes phase intervals from principal events',()=>{
  require('../lunar-core.js');
  const C=globalThis.HeliosLunar;
  assert.deepEqual([0,1,70,89,90,92,179,180,181,269,270,273,359,360].map(C.phaseIndex),
    [0,1,1,1,2,3,3,4,5,5,6,7,7,0]);
  const d=new Date('2026-12-15T18:00:00Z');
  assert.equal(C.phaseIndex(A.MoonPhase(d)),1);
  assert.equal(A.SearchMoonQuarter(d).time.date.toISOString().slice(0,16),'2026-12-17T05:43');
  const month=C.month(A,2026,12,0,51.4779,0,0);
  assert.equal(month.days[14].index,1);
  assert.equal(month.days[16].quarters[0].index,2);
});

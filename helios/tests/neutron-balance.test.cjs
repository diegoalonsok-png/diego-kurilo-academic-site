const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { counts, optimum, csv, difference } = require('../nucleogenesis/neutron-balance.js');
const read = name => fs.readFileSync(path.join(__dirname,'../nucleogenesis',name),'utf8');
const html = read('index.html');

test('each of the 118 reference elements and every offered isotope agrees in both pyramids', () => {
  const rows = read('nuclear_reference.csv').trim().split(/\r?\n/).slice(1);
  const options = kind => Array.from(html.matchAll(new RegExp('<select class="'+kind+'-isotope"[^>]*>(.*?)</select>','g')),
    match => [...match[1].matchAll(/<option value="(\d+)"/g)].map(m => +m[1]));
  const choices = options('pyramid');
  assert.equal(rows.length,118);
  assert.equal(choices.length,118);
  assert.deepEqual(choices,options('asym'));
  const references = rows.map((line,i) => {
    const [z,a,symbol] = line.split(',');
    assert.equal(+z, i+1);
    assert.equal(+a, choices[i][0]);
    for (const mass of choices[i]) for (const q of [-1,0,1]) {
      const atom = counts(+z,mass,q);
      assert.equal(atom.n + atom.z,mass);
      assert.equal(atom.z - atom.electrons,q);
      assert.equal(atom.excess,mass - 2 * z);
      assert.equal(atom.ratio,(mass-z)/z);
    }
    return { ...counts(+z,+a), symbol };
  });
  const lines = csv(references).trim().split(/\r?\n/);
  assert.equal(lines.length,119);
  assert.equal(lines.some(line => /NaN|Infinity|undefined/.test(line)),false);
  assert.equal(lines[1].split(',')[7],'0');
  assert.deepEqual(lines[118].split(',').slice(0,7),['118','Og','294','176','118','0','58']);
});

test('a change of charge does not change the nucleus and a change of isotope keeps Z', () => {
  assert.equal(counts(1,1,1).electrons,0);
  assert.equal(counts(6,12).ratio,1);
  assert.equal(counts(6,13).n,7);
  assert.equal(counts(6,13).electrons,6);
  assert.deepEqual(counts(118,294,1),{z:118,a:294,n:176,electrons:117,charge:1,ratio:176/118,excess:58});
  assert.equal(counts(118,294,-1).electrons,119);
  assert.ok(counts(92,238).n < counts(118,294).n);
  assert.ok(counts(92,238).ratio > counts(118,294).ratio);
  for (const args of [[0,1],[119,294],[6,5],[6,12.5],[6,12,2]]) assert.throws(() => counts(...args), RangeError);
});

test('stationarity at fixed A, not at fixed Z', () => {
  for (let a=1; a<=294; a++) {
    const m = optimum(a);
    assert.ok(Math.abs(m.z + m.n - a) < 1e-12);
    assert.ok(Math.abs(m.n / m.z - m.ratio) < 1e-12);
    const derivative = -2*0.711*m.z/Math.cbrt(a) + 4*23.7*(a-2*m.z)/a;
    assert.ok(Math.abs(derivative) < 1e-11);
  }
  assert.equal(optimum(294).z.toFixed(2),'110.39');
  assert.equal(optimum(294).n.toFixed(2),'183.61');
  assert.equal(optimum(294).ratio.toFixed(3),'1.663');
});

test('a pinned reference separates ionization, isotope change and neutron fraction', () => {
  const og = Object.freeze(counts(118,294));
  assert.deepEqual(difference(counts(118,294,1),og),{z:0,n:0,electrons:-1,charge:1,ratio:0});
  assert.deepEqual(difference(counts(118,294,-1),og),{z:0,n:0,electrons:1,charge:-1,ratio:0});
  const carbon = difference(counts(6,13),counts(6,12));
  assert.equal(carbon.n,1);
  assert.equal(carbon.z,0);
  assert.equal(carbon.electrons,0);
  assert.ok(Math.abs(carbon.ratio - 1/6) < 1e-15);
  const uranium = counts(92,238);
  const diff = difference(og,uranium);
  assert.equal(diff.n,30);
  assert.equal(diff.z,26);
  assert.equal(diff.ratio.toFixed(3),'-0.095');
  assert.equal(difference(uranium,og).ratio,-diff.ratio);
});

test('the static and interactive neutron pyramids use one scale for both counts and the model', () => {
  const max = Number(html.match(/asymMax=(\d+)/)[1]);
  const rows = [...html.matchAll(/<div class="asym-row" data-asym-z="(\d+)">(.*?)<span class="asym-count">/g)];
  assert.equal(rows.length,118);
  for (const [,number,body] of rows) {
    const z = Number(number);
    const masses = [...body.matchAll(/<option value="(\d+)"/g)].map(m=>Number(m[1]));
    for (const a of masses) {
      assert.ok(Math.max(z,a-z,optimum(a).n) < max, 'scale exceeded for Z='+z+' A='+a);
    }
    const [a] = masses;
    const percentages = [...body.matchAll(/(?:width|left):([\d.]+)%/g)].map(m=>Number(m[1]));
    assert.equal(percentages.length,3);
    [z,a-z,optimum(a).n].forEach((v,i) => assert.ok(Math.abs(v - max * percentages[i] / 100) < 1e-7));
  }
});

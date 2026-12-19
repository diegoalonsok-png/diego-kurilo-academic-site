// Cross-check of helios-egyptcal.js against vectors written by the Python reference (tools/egyptcal).
const assert=require('assert'),E=require('../helios-egyptcal.js'),V=require('./egyptcal-vectors.json');
let n=0;
for(const v of V){
  assert.deepStrictEqual(E.julianFromJdn(v.jdn),v.julian);assert.deepStrictEqual(E.gregorianFromJdn(v.jdn),v.gregorian);
  const c=E.civilFromJdn(v.jdn);assert.deepStrictEqual([c.nabonassar,c.month,c.day],v.civil);
  const t=E.civilText(c);assert.strictEqual(t.conventional,v.conventional);assert.strictEqual(t.translit,v.translit);assert.strictEqual(t.glyphs,v.glyphs);
  const k=E.canonYear(c.nabonassar);assert.deepStrictEqual(k?[k.king,k.year]:undefined,v.canon);
  if(v.alexandrian)assert.deepStrictEqual(E.alexandrianFromJdn(v.jdn),v.alexandrian);
  assert.strictEqual(E.jdnFromJulian(...v.julian),v.jdn);assert.strictEqual(E.jdnFromGregorian(...v.gregorian),v.jdn);assert.strictEqual(E.jdnFromCivil(...v.civil),v.jdn);
  n++}
assert.deepStrictEqual(E.julianFromJdn(E.jdnFromCivil(27,1,29)),[-720,3,19]);
assert.deepStrictEqual(E.julianFromJdn(E.jdnFromCivil(E.nabonassarOf('Ptolemaios Euergetes',9),5,17)),[-237,3,7]);
console.log('egyptcal: '+n+' vectors agree with the Python reference');
// Lunar part
const LV=require('./lunar-vectors.json');let m=0;
for(const v of LV){const [d,c]=E.lunarDay(v.jdn,v.lon);assert.strictEqual(d,v.day);assert.strictEqual(c.k,v.k);assert.ok(Math.abs(c.jdUT-v.jd_ut)<1e-6);
 assert.ok(Math.abs(E.deltaT(2000+(v.jdn-2451545)/365.25)-v.dt)<1e-6);m++}
assert.ok(Math.abs(E.newMoonJDE(-283)-2443192.65118)<2/1440);
console.log('egyptcal lunar: '+m+' vectors agree with the Python reference');

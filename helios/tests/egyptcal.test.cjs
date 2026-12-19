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

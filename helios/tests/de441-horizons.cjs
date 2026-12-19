/* End-to-end check of helios-de441.js against the archived JPL Horizons (DE441) vectors. */
'use strict';
const fs = require('node:fs'), path = require('node:path');
const D = require('../helios-de441.js');
const dir = path.join(__dirname, '../data'), ids = {10: 'Sun', 301: 'Moon', 199: 'Mercury', 299: 'Venus', 4: 'Mars', 5: 'Jupiter', 6: 'Saturn', 7: 'Uranus', 8: 'Neptune', 9: 'Pluto'};
const sep = (a, b) => { const na = Math.hypot(...a), nb = Math.hypot(...b); const x = [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]; return Math.atan2(Math.hypot(...x)/(na*nb), (a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/(na*nb)) * 206264.806; };
(async () => {
  await D.init({base: path.join(dir, 'de441') + '/', fetch: async f => ({ok: true, json: async () => JSON.parse(fs.readFileSync(f, 'utf8')), arrayBuffer: async () => { const b = fs.readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); }})});
  const out = {}; let worst = 0;
  for (const [id, name] of Object.entries(ids)) {
    if (!D.has(name)) { console.log('skip', name, '(not in this build)'); continue; }
    if (!fs.existsSync(path.join(dir, 'de441-ancient', id + '.json'))) { console.error('No Horizons reference for', name); process.exit(1); }
    const s = JSON.parse(fs.readFileSync(path.join(dir, 'de441-ancient', id + '.json'), 'utf8'));
    const r = JSON.parse(s.raw).result, rows = r.slice(r.indexOf('$$SOE') + 5, r.indexOf('$$EOE')).trim().split('\n').map(l => l.split(',').map(x => x.trim()));
    let m = 0;
    for (const c of rows) { const jd = +c[0]; await D.ensure(jd); const g = D.geo(name, jd), e = sep(g, [+c[2], +c[3], +c[4]]); m = Math.max(m, e); if (name === 'Moon' && process.env.DE441_DEBUG) console.log('Moon', jd, e.toFixed(3), JSON.stringify(g.map(x => +(x * 149597870.7).toFixed(3))), JSON.stringify([+c[2], +c[3], +c[4]].map(x => +(x * 149597870.7).toFixed(3)))); }
    out[name] = +m.toFixed(3); worst = Math.max(worst, m);
  }
  console.log(JSON.stringify(out));
  fs.writeFileSync(path.join(dir, 'de441', 'check-horizons.json'), JSON.stringify({checked: new Date().toISOString(), max_sep_arcsec: out}, null, 1));
  if (worst > 1) { console.error('DE441 evaluator differs from Horizons by more than 1″'); process.exit(1); }
})().catch(e => { console.error(e); process.exit(1); });

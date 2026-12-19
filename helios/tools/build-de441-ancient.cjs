/* HELIOS · long-term accuracy of the planetary engine against JPL DE441.
   JPL Horizons uses DE441 outside the DE440 interval, so astrometric (light-time corrected,
   no aberration) geocentric ICRF vectors from Horizons are the reference. They are compared
   with Astronomy Engine GeoVector(..., aberration=false) at the same TDB instant.
   Epochs: every 250 Julian years from −3000 to +3000 (JD TDB = J2000 + 365.25·(y−2000)),
   each with a second sample 7.4 days later to catch the Moon at another phase.
   Responses are archived with their query and SHA-256 and replayed on later runs. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const A = require('../vendor/astronomy.browser.min.js');
const hash = t => crypto.createHash('sha256').update(t).digest('hex');
const agent = 'HELIOS/3.1 (DE441 long-term validation; https://github.com/diegoalonsok-png/diego-kurilo-academic-site/issues)';
const OUT = path.join(__dirname, '../data/de441-ancient');
// Mars, Jupiter and Saturn: system barycentres (4, 5, 6). Horizons' planet-centre solutions depend on satellite
// ephemerides limited to recent centuries; the barycentre–centre offset is < 0.1″ as seen from the Earth.
// Uranus, Neptune and Pluto: system barycentres (7, 8, 9), for the same reason.
const BODIES = {10: 'Sun', 301: 'Moon', 199: 'Mercury', 299: 'Venus', 4: 'Mars', 5: 'Jupiter', 6: 'Saturn', 7: 'Uranus', 8: 'Neptune', 9: 'Pluto'};
const years = []; for (let y = -3000; y <= 3000; y += 250) years.push(y);
const jds = years.flatMap(y => { const j = 2451545 + 365.25 * (y - 2000); return [j, j + 7.4]; });
function query(id) {
  const u = new URL('https://ssd.jpl.nasa.gov/api/horizons.api');
  u.search = new URLSearchParams({format: 'json', COMMAND: `'${id}'`, EPHEM_TYPE: 'VECTORS', CENTER: "'500@399'",
    REF_PLANE: 'FRAME', REF_SYSTEM: 'ICRF', OUT_UNITS: 'AU-D', VEC_CORR: "'LT'", VEC_TABLE: '1', CSV_FORMAT: 'YES',
    TIME_TYPE: 'TDB', TLIST_TYPE: 'JD', TLIST: jds.map(j => `'${j.toFixed(5)}'`).join(' ')});
  return u.href.replaceAll('+', '%20');
}
function parse(raw) {
  const r = JSON.parse(raw).result, a = r.indexOf('$$SOE'), b = r.indexOf('$$EOE');
  if (a < 0 || b < 0) throw Error('No ephemeris block: ' + r.slice(0, 400));
  const eph = (r.match(/Target body name:[^\n]*|Ephemeris[^\n]*DE4\d\d[^\n]*/g) || []).join(' | ');
  return {rows: r.slice(a + 5, b).trim().split('\n').map(l => l.split(',').map(s => s.trim())).map(c => ({jd: +c[0], v: [+c[2], +c[3], +c[4]]})), eph};
}
function timeTT(jdTDB) { // AstroTime from TT (TDB−TT < 2 ms, negligible here)
  const tt = jdTDB - 2451545; let t = new A.AstroTime(tt);
  for (let i = 0; i < 4; i++) t = new A.AstroTime(t.ut + (tt - t.tt));
  return t;
}
const sep = (a, b) => { const na = Math.hypot(...a), nb = Math.hypot(...b); const c = (a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) / (na * nb); const x = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return Math.atan2(Math.hypot(...x) / (na * nb), c) * 206264.806; };
(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const result = {generated: new Date().toISOString(), reference: 'JPL Horizons, astrometric geocentric ICRF vectors (DE441 outside 1550–2650)', engine: 'Astronomy Engine GeoVector, aberration off', epochs_years: years, bodies: {}};
  for (const [id, name] of Object.entries(BODIES)) {
    const file = path.join(OUT, id + '.json'), q = query(id);
    let raw;
    if (fs.existsSync(file)) { const s = JSON.parse(fs.readFileSync(file, 'utf8')); if (s.query !== q || s.sha256 !== hash(s.raw)) throw Error('Archive mismatch ' + id); raw = s.raw; }
    else {
      const res = await fetch(q, {headers: {'User-Agent': agent}, signal: AbortSignal.timeout(60000)});
      if (!res.ok) throw Error('Horizons HTTP ' + res.status); raw = await res.text();
      fs.writeFileSync(file, JSON.stringify({query: q, acquired: new Date().toISOString(), sha256: hash(raw), raw}));
      await new Promise(r => setTimeout(r, 1500));
    }
    const {rows, eph} = parse(raw);
    const pts = rows.map(({jd, v}) => {
      const t = timeTT(jd), g = name === 'Moon' ? A.GeoMoon(t) : A.GeoVector(A.Body[name], t, false);
      // Astronomy Engine EQJ is the J2000 mean equator; the ICRS frame bias (≈ 0.02″) is ignored at this level.
      const e = [g.x, g.y, g.z];
      const year = 2000 + (jd - 2451545) / 365.25;
      return {year: +year.toFixed(3), sep_arcsec: +sep(e, v).toFixed(2), dist_ratio: +(Math.hypot(...e) / Math.hypot(...v) - 1).toExponential(3)};
    });
    result.bodies[name] = {horizons_id: +id, header: eph, points: pts, max_arcsec: Math.max(...pts.map(p => p.sep_arcsec))};
    console.log(name.padEnd(8), 'max', result.bodies[name].max_arcsec.toFixed(1) + '″', 'at', pts.reduce((a, b) => b.sep_arcsec > a.sep_arcsec ? b : a).year);
  }
  fs.writeFileSync(path.join(__dirname, '../data/de441-ancient.json'), JSON.stringify(result, null, 1));
})().catch(e => { console.error(e); process.exit(1); });

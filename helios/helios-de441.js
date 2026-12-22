/* HELIOS · JPL DE441 positions in the browser (−3000 to +3000).
   Evaluates the compact Chebyshev files built by tools/build_de441_cheb.py (one file per Julian
   century, loaded on demand) and returns astrometric geocentric ICRF vectors in AU, light-time
   corrected, as JPL Horizons does with VEC_CORR = LT.
   Pluto is the Pluto–Charon barycentre (offset < 0.1″ from the Earth).
   correct(A, body, time, vec) replaces the engine's geocentric position inside a topocentric
   J2000 vector returned by Astronomy Engine: vec + (DE441 − engine). This keeps the engine's
   topocentric parallax and aberration and substitutes the planetary theory only. */
(function (root) {
  'use strict';
  const AU = 149597870.7, C_AUD = 173.1446326846693, J2000 = 2451545.0, CENT = 36525.0;
  const NAMES0 = {Sun: 'sun', Moon: 'moon', Mercury: 'mercury', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturn: 'saturn', Uranus: 'uranus', Neptune: 'neptune', Pluto: 'pluto'};
  let NAMES = {}; // bodies present in the loaded manifest (older files carry no Uranus, Neptune or Pluto)
  let manifest = null, base = 'data/de441/', fetcher = null;
  const chunks = new Map(), pending = new Map();
  function offsets() {
    let o = 0; const r = {};
    for (const b of manifest.layout) { r[b.name] = {o, n: b.segments, c: b.coefficients}; o += b.segments * 3 * b.coefficients; }
    // float32 remainders of the leading coefficients follow the main block (absent in files built before 22 December 2026)
    total = o; low = manifest.low_order_remainders || 0;
    for (const b of manifest.layout) { r[b.name].lo = o; o += b.segments * 3 * low; }
    return r;
  }
  let lay = null, total = 0, low = 0;
  async function init(opts = {}) {
    base = opts.base || base; fetcher = opts.fetch || ((u) => fetch(u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r; }));
    manifest = opts.manifest || await (await fetcher(base + 'manifest.json')).json();
    lay = offsets();
    NAMES = Object.fromEntries(Object.entries(NAMES0).filter(([, n]) => n in lay));
    return manifest;
  }
  const centuryOf = jd => Math.floor((jd - J2000) / CENT);
  function covered(jd) { return manifest && String(centuryOf(jd)) in manifest.files; }
  async function load(k) {
    if (chunks.has(k)) return chunks.get(k);
    if (!pending.has(k)) pending.set(k, (async () => {
      const f = manifest.files[String(k)]; if (!f) throw Error('DE441: no data for century ' + k);
      const buf = await (await fetcher(base + f.file)).arrayBuffer();
      const a = new Float32Array(buf); chunks.set(k, a); return a;
    })());
    return pending.get(k);
  }
  /** Make sure the centuries needed for [jd − 1 d, jd + 1 d] are loaded (light time < 1.5 h). */
  async function ensure(jd) { const ks = new Set([centuryOf(jd - 1), centuryOf(jd + 1)]); await Promise.all([...ks].map(load)); }
  function ready(jd) { return chunks.has(centuryOf(jd - 1)) && chunks.has(centuryOf(jd + 1)); }
  /* ref (optional): evaluate in the century and segment that contain ref, extrapolating slightly if jd lies
     just outside it. Used for the Earth displacement during the lunar light time, so that both epochs share
     one polynomial and its fit error cancels instead of jumping at a segment or century boundary. */
  function evalBody(name, jd, ref) {
    const r = ref === undefined ? jd : ref;
    const k = centuryOf(r), a = chunks.get(k), nl = a && a.length > total ? low : 0; if (!a) throw Error('DE441 century ' + k + ' not loaded');
    const L = lay[name], len = CENT / L.n, t0 = J2000 + CENT * k;
    let s = Math.floor((r - t0) / len); if (s >= L.n) s = L.n - 1; if (s < 0) s = 0;
    const u = 2 * (jd - t0 - s * len) / len - 1, out = [0, 0, 0];
    for (let ax = 0; ax < 3; ax++) { // Clenshaw recurrence
      const o = L.o + (s * 3 + ax) * L.c, l = L.lo + (s * 3 + ax) * low, c = j => j < nl ? a[o + j] + a[l + j] : a[o + j]; let b1 = 0, b2 = 0;
      for (let j = L.c - 1; j >= 1; j--) { const b0 = 2 * u * b1 - b2 + c(j); b2 = b1; b1 = b0; }
      out[ax] = (u * b1 - b2 + c(0)) / AU;
    }
    return out;
  }
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1], p[2] - q[2]], norm = v => Math.hypot(v[0], v[1], v[2]);
  function earth(jd, ref) { const emb = evalBody('emb', jd, ref), m = evalBody('moon', jd, ref), f = 1 / (1 + manifest.emrat); return [emb[0] - f * m[0], emb[1] - f * m[1], emb[2] - f * m[2]]; }
  /** Astrometric geocentric vector (AU, ICRF) at JD(TDB), light-time corrected. */
  function geo(body, jd) {
    const name = NAMES[body] || body;
    if (name === 'moon') { // astrometric: Moon(t − τ) − Earth(t) = geo(t − τ) + Earth(t − τ) − Earth(t)
      let tau = norm(evalBody('moon', jd)) / C_AUD, g;
      for (let i = 0; i < 2; i++) { const E0 = earth(jd), E1 = earth(jd - tau, jd), m = evalBody('moon', jd - tau); g = [m[0] + E1[0] - E0[0], m[1] + E1[1] - E0[1], m[2] + E1[2] - E0[2]]; tau = norm(g) / C_AUD; }
      return g;
    }
    const E = earth(jd); let tau = 0, g;
    for (let i = 0; i < 3; i++) { g = sub(evalBody(name, jd - tau), E); tau = norm(g) / C_AUD; }
    return g;
  }
  /** Replace the planetary theory inside an Astronomy Engine J2000 vector (AU) for body at time t. */
  function correct(A, body, t, vec, precomputedGeo) {
    const jd = t.tt + J2000; if (!covered(jd) || !ready(jd)) return null;
    if (!(body in NAMES)) return null;
    // Astronomy Engine's GeoMoon is geometric (no light time); compare it with the geometric DE441 Moon, so that
    // the light-time and aberration handling of the caller's apparent vector is not counted twice.
    const e = body === 'Moon' ? A.GeoMoon(t) : (precomputedGeo || A.GeoVector(A.Body[body], t, false)), d = body === 'Moon' ? evalBody('moon', jd) : geo(body, jd);
    return {x: vec.x + d[0] - e.x, y: vec.y + d[1] - e.y, z: vec.z + d[2] - e.z, t: vec.t};
  }
  /** Same substitution for a vector in the mean equator and equinox of date (Astronomy Engine EQD), e.g. Equator(..., ofdate=true). */
  function correctOfDate(A, body, t, vec, precomputedGeo) {
    const jd = t.tt + J2000; if (!covered(jd) || !ready(jd) || !(body in NAMES)) return null;
    const e = body === 'Moon' ? A.GeoMoon(t) : (precomputedGeo || A.GeoVector(A.Body[body], t, false)), d = body === 'Moon' ? evalBody('moon', jd) : geo(body, jd);
    const r = A.RotateVector(A.Rotation_EQJ_EQD(t), new A.Vector(d[0] - e.x, d[1] - e.y, d[2] - e.z, t));
    return new A.Vector(vec.x + r.x, vec.y + r.y, vec.z + r.z, vec.t || t);
  }
  const ang = (p, q) => Math.atan2(norm([p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]), p[0] * q[0] + p[1] * q[1] + p[2] * q[2]);
  const EPS = 23.439291111 * Math.PI / 180, lon = v => Math.atan2(v[1] * Math.cos(EPS) + v[2] * Math.sin(EPS), v[0]);
  /** Refine a syzygy found by another theory, at JD(TT) jd0, within ±w days. kind: 'new' (conjunction in ecliptic
      longitude), 'solar' (minimum geocentric Sun–Moon separation), 'lunar' (minimum separation of the Moon from the
      antisolar point). Returns {jd, sep} with sep in degrees, or null if the centuries are not loaded. */
  function refineSyzygy(kind, jd0, w = 0.5) {
    if (!ready(jd0 - w) || !ready(jd0 + w)) return null;
    // apparent directions: astrometric vector plus first-order annual aberration (Earth's barycentric velocity / c)
    const app = (v, jd) => { const e1 = earth(jd + 0.005), e0 = earth(jd - 0.005), n = norm(v), k = n / C_AUD / 0.01;
      return [v[0] + (e1[0] - e0[0]) * k, v[1] + (e1[1] - e0[1]) * k, v[2] + (e1[2] - e0[2]) * k]; };
    const S = jd => app(geo('Sun', jd), jd), M = jd => app(geo('Moon', jd), jd);
    if (kind === 'new') {
      const f = jd => { let d = lon(M(jd)) - lon(S(jd)); d = (d + 3 * Math.PI) % (2 * Math.PI) - Math.PI; return d; };
      let a = jd0 - w, b = jd0 + w, fa = f(a), fb = f(b); if (fa * fb > 0) return null;
      for (let i = 0; i < 60; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) { b = m; fb = fm; } else { a = m; fa = fm; } }
      const jd = (a + b) / 2; return {jd, sep: ang(M(jd), S(jd)) * 180 / Math.PI};
    }
    const f = kind === 'lunar' ? jd => { const s = S(jd); return ang(M(jd), [-s[0], -s[1], -s[2]]); } : jd => ang(M(jd), S(jd));
    const g = (Math.sqrt(5) - 1) / 2; let a = jd0 - w, b = jd0 + w, c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
    for (let i = 0; i < 70; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } }
    const jd = (a + b) / 2; return {jd, sep: f(jd) * 180 / Math.PI};
  }
  /** Load the centuries needed for [jd − w, jd + w]. */
  async function ensureSpan(jd, w = 1) { await Promise.all([...new Set([centuryOf(jd - w - 1), centuryOf(jd), centuryOf(jd + w + 1)])].map(load)); }
  const has = body => body in NAMES;
  const api = {init, ensure, ensureSpan, ready, covered, has, geo, correctOfDate, refineSyzygy, earth, evalBody, correct, centuryOf, get manifest() { return manifest; }, get bodies() { return Object.keys(NAMES); }};
  if (typeof module === 'object' && module.exports) module.exports = api; else root.HeliosDE441 = api;
})(typeof window !== 'undefined' ? window : globalThis);

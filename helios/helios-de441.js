/* HELIOS · JPL DE441 positions in the browser (−3000 to +3000).
   Evaluates the compact Chebyshev files built by tools/build_de441_cheb.py (one file per Julian
   century, loaded on demand) and returns astrometric geocentric ICRF vectors in AU, light-time
   corrected, as JPL Horizons does with VEC_CORR = LT.
   correct(A, body, time, vec) replaces the engine's geocentric position inside a topocentric
   J2000 vector returned by Astronomy Engine: vec + (DE441 − engine). This keeps the engine's
   topocentric parallax and aberration and substitutes the planetary theory only. */
(function (root) {
  'use strict';
  const AU = 149597870.7, C_AUD = 173.1446326846693, J2000 = 2451545.0, CENT = 36525.0;
  const NAMES = {Sun: 'sun', Moon: 'moon', Mercury: 'mercury', Venus: 'venus', Mars: 'mars', Jupiter: 'jupiter', Saturn: 'saturn'};
  let manifest = null, base = 'data/de441/', fetcher = null;
  const chunks = new Map(), pending = new Map();
  function offsets() {
    let o = 0; const r = {};
    for (const b of manifest.layout) { r[b.name] = {o, n: b.segments, c: b.coefficients}; o += b.segments * 3 * b.coefficients; }
    return r;
  }
  let lay = null;
  async function init(opts = {}) {
    base = opts.base || base; fetcher = opts.fetch || ((u) => fetch(u).then(r => { if (!r.ok) throw Error(u + ' ' + r.status); return r; }));
    manifest = opts.manifest || await (await fetcher(base + 'manifest.json')).json();
    lay = offsets(); return manifest;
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
    const k = centuryOf(r), a = chunks.get(k); if (!a) throw Error('DE441 century ' + k + ' not loaded');
    const L = lay[name], len = CENT / L.n, t0 = J2000 + CENT * k;
    let s = Math.floor((r - t0) / len); if (s >= L.n) s = L.n - 1; if (s < 0) s = 0;
    const u = 2 * (jd - t0 - s * len) / len - 1, out = [0, 0, 0];
    for (let ax = 0; ax < 3; ax++) { // Clenshaw recurrence
      const o = L.o + (s * 3 + ax) * L.c; let b1 = 0, b2 = 0;
      for (let j = L.c - 1; j >= 1; j--) { const b0 = 2 * u * b1 - b2 + a[o + j]; b2 = b1; b1 = b0; }
      out[ax] = (u * b1 - b2 + a[o]) / AU;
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
  function correct(A, body, t, vec) {
    const jd = t.tt + J2000; if (!covered(jd) || !ready(jd)) return null;
    if (!(body in NAMES)) return null;
    // Astronomy Engine's GeoMoon is geometric (no light time); compare it with the geometric DE441 Moon, so that
    // the light-time and aberration handling of the caller's apparent vector is not counted twice.
    const e = body === 'Moon' ? A.GeoMoon(t) : A.GeoVector(A.Body[body], t, false), d = body === 'Moon' ? evalBody('moon', jd) : geo(body, jd);
    return {x: vec.x + d[0] - e.x, y: vec.y + d[1] - e.y, z: vec.z + d[2] - e.z, t: vec.t};
  }
  const api = {init, ensure, ready, covered, geo, earth, evalBody, correct, centuryOf, get manifest() { return manifest; }};
  if (typeof module === 'object' && module.exports) module.exports = api; else root.HeliosDE441 = api;
})(typeof window !== 'undefined' ? window : globalThis);

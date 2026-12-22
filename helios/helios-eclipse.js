/* HELIOS · local circumstances of solar and lunar eclipses with JPL DE441 (−3000 to +3000).
   Candidate syzygies come from Astronomy Engine's mean-phase search; each one is then evaluated with the DE441
   geocentric Sun and Moon (helios-de441.js): topocentric for solar eclipses, geocentric shadow for lunar eclipses.
   Universal Time follows from TT through ΔT: Morrison and others (2021) where helios-deltat.js is
   loaded (the pages), Espenak and Meeus (2006) otherwise (the archived comparisons with the NASA canons), optionally shifted by an offset in seconds,
   so that the effect of the uncertainty of Earth rotation can be shown separately.
   Solar: magnitude = fraction of the solar diameter covered, obscuration = fraction of the disc area; contacts C1–C4
   are the instants at which the topocentric limbs touch. Lunar: umbral and penumbral magnitudes with Danjon's
   enlargement of the shadow (1/85 of the Earth's radius, here a factor 1.01 on the parallax), contacts P1, U1–U4, P4. */
(function (root) {
  'use strict';
  const AU = 149597870.7, RE = 6378.137, RSUN = 696000, RM = 0.2725076 * 6378.137, MIN = 1 / 1440;
  const norm = v => Math.hypot(v[0], v[1], v[2]), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const ang = (a, b) => Math.atan2(norm([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]), a[0] * b[0] + a[1] * b[1] + a[2] * b[2]);
  function overlap(r1, r2, d) { // area common to two discs of angular radii r1, r2 at separation d
    if (d >= r1 + r2) return 0; if (d <= Math.abs(r1 - r2)) return Math.PI * Math.min(r1, r2) ** 2;
    return r1 * r1 * Math.acos((d * d + r1 * r1 - r2 * r2) / (2 * d * r1)) + r2 * r2 * Math.acos((d * d + r2 * r2 - r1 * r1) / (2 * d * r2))
      - 0.5 * Math.sqrt((-d + r1 + r2) * (d + r1 - r2) * (d - r1 + r2) * (d + r1 + r2));
  }
  function make(A, D) {
    const base = A.DeltaT_Helios || A.DeltaT_EspenakMeeus;
    let offset = 0;
    function setOffset(s) { offset = s; A.SetDeltaTFunction(u => base(u) + offset); }
    const time = ut => new A.AstroTime(ut);
    function altOf(t, obs, vec) {
      const v = A.RotateVector(A.Rotation_EQJ_EQD(t), new A.Vector(vec[0], vec[1], vec[2], t)), eq = A.EquatorFromVector(v);
      return A.Horizon(t, obs, eq.ra, eq.dec, 'normal').altitude;
    }
    function topo(ut, obs) {
      const t = time(ut), jd = t.tt + 2451545, o = A.ObserverVector(t, obs, false), ov = [o.x, o.y, o.z];
      const S = sub(D.geo('Sun', jd), ov), M = sub(D.geo('Moon', jd), ov);
      return {t, S, M, d: ang(S, M), rs: Math.asin(RSUN / (norm(S) * AU)), rm: Math.asin(RM / (norm(M) * AU))};
    }
    // apparent direction: astrometric vector plus first-order annual aberration (the Sun and the Moon are on opposite
    // sides of the sky in a lunar eclipse, so aberration does not cancel between them)
    const C_AUD = 173.1446326846693;
    function app(v, jd) { const e1 = D.earth(jd + 0.005), e0 = D.earth(jd - 0.005), k = norm(v) / C_AUD / 0.01;
      return [v[0] + (e1[0] - e0[0]) * k, v[1] + (e1[1] - e0[1]) * k, v[2] + (e1[2] - e0[2]) * k]; }
    function geoShadow(ut) {
      const t = time(ut), jd = t.tt + 2451545, S = app(D.geo('Sun', jd), jd), M = app(D.geo('Moon', jd), jd);
      const pm = Math.asin(RE / (norm(M) * AU)), ps = Math.asin(RE / (norm(S) * AU)), ss = Math.asin(RSUN / (norm(S) * AU)), sm = Math.asin(RM / (norm(M) * AU));
      return {t, S, M, d: ang([-S[0], -S[1], -S[2]], M), sm, umbra: 1.01 * pm - ss + ps, pen: 1.01 * pm + ss + ps};
    }
    function golden(f, a, b, n = 60) { const g = (Math.sqrt(5) - 1) / 2; let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
      for (let i = 0; i < n; i++) { if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); } } return (a + b) / 2; }
    function root(f, a, b) { let fa = f(a); for (let i = 0; i < 50; i++) { const m = (a + b) / 2, fm = f(m); if ((fa < 0) === (fm < 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; }
    function contacts(g, tmax, limit, span) { // instants before and after tmax where g(u) = limit (g decreasing then increasing)
      const h = u => g(u) - limit; if (h(tmax) >= 0) return null;
      let a = tmax, b = tmax; while (h(a) < 0 && tmax - a < span) a -= 10 * MIN; while (h(b) < 0 && b - tmax < span) b += 10 * MIN;
      if (h(a) < 0 || h(b) < 0) return null; return [root(h, tmax, a), root(h, tmax, b)];
    }
    async function ready(ut) { const jd = time(ut).tt + 2451545; await D.ensureSpan(jd, 1); }
    /** Local solar eclipse at the syzygy nearest ut0 (days since J2000, UT). Returns null if the eclipse is not seen. */
    async function solarAt(ut0, lat, lon, h = 0) {
      await ready(ut0); const obs = new A.Observer(lat, lon, h);
      const sepRel = u => { const s = topo(u, obs); return s.d - s.rs - s.rm; };
      // scan ±6 h for the deepest phase that occurs with the Sun above the apparent horizon
      let best = null, bv = Infinity;
      for (let u = ut0 - 0.25; u <= ut0 + 0.25; u += 2 * MIN) { const s = topo(u, obs); if (s.d - s.rs - s.rm >= 0) continue;
        if (altOf(s.t, obs, s.S) < -0.833) continue; if (s.d < bv) { bv = s.d; best = u; } }
      if (best === null) return null;
      let u = golden(v => topo(v, obs).d, best - 3 * MIN, best + 3 * MIN), s = topo(u, obs);
      let horizon = false; if (altOf(s.t, obs, s.S) < -0.833) { u = best; s = topo(u, obs); horizon = true; } else if (Math.abs(u - best) > 2.5 * MIN) horizon = true;
      const mag = (s.rs + s.rm - s.d) / (2 * s.rs), obsc = overlap(s.rs, s.rm, s.d) / (Math.PI * s.rs * s.rs);
      const kind = s.d <= Math.abs(s.rm - s.rs) ? (s.rm > s.rs ? 'total' : 'annular') : 'partial';
      const c14 = contacts(v => sepRel(v), u, 0, 0.25);
      const c23 = kind === 'partial' ? null : contacts(v => { const x = topo(v, obs); return x.d - Math.abs(x.rm - x.rs); }, u, 0, 0.05);
      const alt = v => altOf(time(v), obs, topo(v, obs).S);
      return {type: 'solar', kind, mag, obsc, max: u, alt: altOf(s.t, obs, s.S), horizon, ratio: s.rm / s.rs,
        c1: c14 && c14[0], c4: c14 && c14[1], c2: c23 && c23[0], c3: c23 && c23[1],
        altC1: c14 ? alt(c14[0]) : null, altC4: c14 ? alt(c14[1]) : null, deltaT: (s.t.tt - s.t.ut) * 86400};
    }
    /** Lunar eclipse at the full moon nearest ut0, with the Moon's altitude at the site. Null if no penumbral contact. */
    async function lunarAt(ut0, lat, lon, h = 0) {
      await ready(ut0); const obs = new A.Observer(lat, lon, h);
      let best = ut0, bv = Infinity; for (let u = ut0 - 0.25; u <= ut0 + 0.25; u += 5 * MIN) { const v = geoShadow(u).d; if (v < bv) { bv = v; best = u; } }
      const u = golden(v => geoShadow(v).d, best - 6 * MIN, best + 6 * MIN), s = geoShadow(u);
      const umag = (s.umbra + s.sm - s.d) / (2 * s.sm), pmag = (s.pen + s.sm - s.d) / (2 * s.sm);
      if (pmag <= 0) return null;
      const kind = umag >= 1 ? 'total' : umag > 0 ? 'partial' : 'penumbral';
      const g = v => geoShadow(v), c = lim => contacts(v => { const x = g(v); return x.d - lim(x); }, u, 0, 0.25);
      const P = c(x => x.pen + x.sm), U = umag > 0 ? c(x => x.umbra + x.sm) : null, T = umag >= 1 ? c(x => x.umbra - x.sm) : null;
      const moonAlt = v => { const t = time(v), jd = t.tt + 2451545, o = A.ObserverVector(t, obs, false); return altOf(t, obs, sub(D.geo('Moon', jd), [o.x, o.y, o.z])); };
      return {type: 'lunar', kind, umag, pmag, max: u, alt: moonAlt(u), p1: P && P[0], p4: P && P[1], u1: U && U[0], u4: U && U[1], u2: T && T[0], u3: T && T[1],
        altStart: moonAlt(U ? U[0] : P[0]), altEnd: moonAlt(U ? U[1] : P[1]), deltaT: (s.t.tt - s.t.ut) * 86400};
    }
    /** Up to n eclipses of the given type seen from (lat, lon), starting at ut (days since J2000, UT). */
    async function search(type, ut, lat, lon, n = 5, opts = {}) {
      const out = [], maxLunations = opts.maxLunations || 400, onProgress = opts.onProgress || (() => {});
      let t = time(ut);
      for (let k = 0; k < maxLunations && out.length < n; k++) {
        const ph = A.SearchMoonPhase(type === 'solar' ? 0 : 180, t, 40); if (!ph) break;
        const jd = ph.tt + 2451545; if (!D.covered(jd - 1) || !D.covered(jd + 1)) break;
        await ready(ph.ut);
        // DE441 instant of the syzygy (the engine's phase can be off by an hour or more in antiquity)
        const r = D.refineSyzygy(type === 'solar' ? 'solar' : 'lunar', jd, 0.5), u0 = r ? ph.ut + (r.jd - jd) : ph.ut;
        // quick geocentric rejection: eclipses need the Moon within about 1.6° of the node line
        if (r && r.sep > (type === 'solar' ? 1.7 : 1.8)) { t = time(ph.ut + 20); onProgress(k); continue; }
        const e = type === 'solar' ? await solarAt(u0, lat, lon, opts.height || 0) : await lunarAt(u0, lat, lon, opts.height || 0);
        if (e && (type === 'solar' || opts.allLunar || e.altStart > 0 || e.altEnd > 0 || e.alt > 0)) out.push(e);
        t = time(ph.ut + 20); onProgress(k);
      }
      return out;
    }
    return {solarAt, lunarAt, search, setOffset, get offset() { return offset; }};
  }
  const api = {make};
  if (typeof module === 'object' && module.exports) module.exports = api; else root.HeliosEclipse = api;
})(typeof window !== 'undefined' ? window : globalThis);

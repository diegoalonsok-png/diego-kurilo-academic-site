"""HELIOS · compact Chebyshev representation of JPL DE441, −3000 to +3000.

Reads the official DE441 SPK files (JPL SSD), evaluates barycentric positions (ICRF, km, TDB)
and refits each body with Chebyshev polynomials over equal sub-intervals of one Julian century
(36 525 d). One binary file per century: helios/data/de441/c<k>.bin, k = −51 … 10, where century
k covers JD(TDB) 2451545 + 36525·k … +36525. Coefficients are little-endian float32, ordered
body → segment → axis (x, y, z) → coefficient. A float32 rounds a coordinate of 1 AU by up to
9 km, so the rounding remainders of the first LOW coefficients of every axis follow at the end of
the file, in the same order, as a second float32 (double-single). The manifest lists the layout and the fit error
measured against DE441 at points between the fitting nodes.

Bodies: SSB-centred Sun (10), Earth–Moon barycentre (3), Mercury (1), Venus (2), Mars (4),
Jupiter (5), Saturn (6), Uranus (7), Neptune (8) and Pluto (9) system barycentres; geocentric Moon (301 − 399).
"""
import json, math, os, sys, urllib.request, hashlib
import numpy as np
from numpy.polynomial import chebyshev as C
from jplephem.spk import SPK

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'data', 'de441')
CACHE = os.environ.get('DE441_CACHE', '/tmp/de441')
URL = 'https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/'
FILES = ['de441.bsp']
J2000, CENT = 2451545.0, 36525.0
EMRAT = 81.30056907419062  # Earth/Moon mass ratio of DE440/DE441 (Park et al. 2021)
# name, (center, target) pairs, segments per century, coefficients per axis
LOW = 3  # leading coefficients per axis stored with a second float32
BODIES = [
    ('sun',     [(0, 10)],          285, 9),
    ('emb',     [(0, 3)],           571, 13),
    ('mercury', [(0, 1)],          1141, 15),
    ('venus',   [(0, 2)],           285, 12),
    ('mars',    [(0, 4)],           285, 11),
    ('jupiter', [(0, 5)],            71, 9),
    ('saturn',  [(0, 6)],            36, 9),
    ('moon',    [(3, 301), (-3, 399)], 2283, 16),
    # appended after the Moon so that the layout of the earlier bodies is unchanged
    ('uranus',  [(0, 7)],            18, 9),
    ('neptune', [(0, 8)],            12, 9),
    ('pluto',   [(0, 9)],            12, 9),
]

def fetch():
    os.makedirs(CACHE, exist_ok=True)
    kernels = []
    for f in FILES:
        p = os.path.join(CACHE, f)
        if not os.path.exists(p):
            print('downloading', f, flush=True)
            urllib.request.urlretrieve(URL + f, p)
        kernels.append(SPK.open(p))
    return kernels

def pos(kernels, pairs, jd):
    """Position (km) for an array of JD(TDB); picks the kernel whose segment covers each epoch."""
    out = np.zeros((3, jd.size))
    done = np.zeros(jd.size, bool)
    for k in kernels:
        for center, target in pairs:
            sign = -1.0 if center < 0 else 1.0
            seg = [s for s in k.segments if s.center == abs(center) and s.target == target]
            for s in seg:
                m = (jd >= s.start_jd) & (jd <= s.end_jd) & ~done
                if m.any():
                    out[:, m] += sign * s.compute(jd[m])
        # mark epochs covered by this kernel (all pairs share the same coverage)
        s0 = [s for s in k.segments if s.center == abs(pairs[0][0]) and s.target == pairs[0][1]]
        for s in s0:
            done |= (jd >= s.start_jd) & (jd <= s.end_jd)
    if not done.all():
        raise SystemExit('DE441 does not cover all requested epochs')
    return out

def fit_century(kernels, k):
    t0 = J2000 + CENT * k
    blobs, lows, errs = [], [], {}
    for name, pairs, nseg, ncoef in BODIES:
        L = CENT / nseg
        # Chebyshev–Gauss nodes on [-1, 1], 2·ncoef samples per segment
        m = 2 * ncoef
        u = np.cos(np.pi * (np.arange(m) + 0.5) / m)
        starts = t0 + L * np.arange(nseg)
        jd = (starts[:, None] + (u[None, :] + 1) * L / 2).ravel()
        P = pos(kernels, pairs, jd).reshape(3, nseg, m)
        V = C.chebvander(u, ncoef - 1)                     # m × ncoef
        pinv = np.linalg.pinv(V)                            # ncoef × m
        coef = np.einsum('cm,anm->nac', pinv, P)            # nseg × 3 × ncoef
        hi = coef.astype('<f4')
        lo = (coef[:, :, :LOW] - hi[:, :, :LOW].astype(float)).astype('<f4')
        blobs.append(hi.ravel()); lows.append(lo.ravel())
        stored = hi.astype(float); stored[:, :, :LOW] += lo
        # independent check at midpoints between nodes, in kilometres and in arcseconds at 1 AU
        uc = np.cos(np.pi * np.arange(1, m) / m)
        jdc = (starts[:, None] + (uc[None, :] + 1) * L / 2).ravel()
        Pc = pos(kernels, pairs, jdc).reshape(3, nseg, m - 1)
        Vc = C.chebvander(uc, ncoef - 1)
        Pf = np.einsum('mc,nac->anm', Vc, stored)
        errs[name] = float(np.abs(Pf - Pc).max())
    data = np.concatenate(blobs + lows).tobytes()
    return data, errs

def main():
    os.makedirs(OUT, exist_ok=True)
    kernels = fetch()
    manifest = {
        'source': 'JPL DE441 (Park, Folkner, Williams & Boggs 2021, AJ 161, 105), files ' + ', '.join(FILES),
        'frame': 'ICRF, barycentric (Moon geocentric), km', 'time': 'TDB, JD',
        'century_origin_jd': J2000, 'century_days': CENT, 'emrat': EMRAT, 'low_order_remainders': LOW,
        'layout': [{'name': n, 'segments': s, 'coefficients': c} for n, _, s, c in BODIES],
        'files': {}, 'max_fit_error_km': {}}
    for k in range(-51, 11):
        data, errs = fit_century(kernels, k)
        fn = f'c{k}.bin'
        with open(os.path.join(OUT, fn), 'wb') as f:
            f.write(data)
        manifest['files'][str(k)] = {'file': fn, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()}
        for n, e in errs.items():
            manifest['max_fit_error_km'][n] = max(manifest['max_fit_error_km'].get(n, 0.0), e)
        print(k, {n: round(e, 3) for n, e in errs.items()}, flush=True)
    with open(os.path.join(OUT, 'manifest.json'), 'w') as f:
        json.dump(manifest, f, indent=1)

if __name__ == '__main__':
    main()

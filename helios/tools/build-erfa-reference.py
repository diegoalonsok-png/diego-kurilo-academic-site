"""Recreate the independent direction table with Python 3 + liberfa v2.0.1.

Use a shared build of https://github.com/liberfa/erfa at 9915ba38c9365f8b0738269b8c2ac1fdd5f8dee3.
Run python3 helios/tools/build-erfa-reference.py /path/to/liberfa.so
No HELIOS astrometry code is imported. The Gaia subset is the only shared input.
"""
import csv
import ctypes as ct
import hashlib
import io
import json
import math
from pathlib import Path
import sys

DATA = Path(__file__).resolve().parents[1] / 'data'
D = ct.c_double
starpm = ct.CDLL(sys.argv[1]).eraStarpm
starpm.argtypes = [D] * 10 + [ct.POINTER(D)] * 6
starpm.restype = ct.c_int
RAD = math.pi / 180
MAS = RAD / 3600000

def position(ra, dec, pmr, pmd, parallax, velocity, epoch1, epoch2):
    result = [D() for _ in range(6)]
    status = starpm(ra, dec, pmr, pmd, parallax, velocity, 2451545., epoch1,
                    2451545., epoch2, *(ct.byref(x) for x in result))
    if status != 0 or not all(math.isfinite(x.value) for x in result):
        raise ValueError(f'Unexpected ERFA status or nonfinite output ({status})')
    return result[0].value, result[1].value

# Upstream regression values, t_starpm in src/t_erfa_c.c, to check the FFI and units.
test = position(.01686756, -1.093989828, -1.78323516e-5, 2.336024047e-6,
                .74723, -21.6, 50083.-51544.5, 53736.-51544.5)
if max(abs(a-b) for a,b in zip(test,(.01668919069414256,-1.093966454217128))) > 1e-13:
    raise ValueError('ERFA reference check failed')

gaia = (DATA/'gaia-bright.csv').read_bytes()
meta = json.loads((DATA/'gaia-bright.manifest.json').read_text())
if hashlib.sha256(gaia).hexdigest() != meta['sha256']:
    raise ValueError('Unexpected Gaia input')
rows = list(csv.DictReader(io.StringIO(gaia.decode('utf8'))))
if len(rows) != meta['rows']:
    raise ValueError('Incomplete Gaia input')
out = io.StringIO()
writer = csv.writer(out, lineterminator='\n')
writer.writerow(['source_id','erfa_ra_deg_J2050','erfa_dec_deg_J2050'])
n = 0
for r in rows:
    if not all(r[k] for k in ['pmra','pmdec','parallax','parallax_error','radial_velocity']):
        continue
    parallax, error = float(r['parallax']), float(r['parallax_error'])
    if error <= 0 or parallax/error < 5:
        continue
    dec = float(r['dec'])*RAD
    # Gaia mu_alpha* includes cos(delta). ERFA requires the coordinate rate.
    # Equal numeric Julian-year intervals. No TCB to TDB rescaling of Gaia quantities.
    a,d = position(float(r['ra'])*RAD, dec, float(r['pmra'])*MAS/math.cos(dec),
                   float(r['pmdec'])*MAS, parallax/1000, float(r['radial_velocity']),
                   (float(r['ref_epoch'])-2000)*365.25, 50*365.25)
    writer.writerow([r['source_id'],format(a/RAD,'.13f'),format(d/RAD,'.13f')])
    n += 1
if not n:
    raise ValueError('Empty selection')
content = out.getvalue().encode('utf8')
manifest = dict(engine='ERFA v2.0.1 / eraStarpm',
                source='https://github.com/liberfa/erfa/blob/9915ba38c9365f8b0738269b8c2ac1fdd5f8dee3/src/starpm.c',
                source_sha256=meta['sha256'], rows=n, input_rows=len(rows), epoch_jyear=2050.0,
                frame='ICRS, barycentric directions in degrees',
                selection='both proper motions, radial velocity, positive parallax error, parallax/error >= 5',
                assumption='same numerical Julian years for Gaia TCB and ERFA TDB, no time-scale rescaling',
                sha256=hashlib.sha256(content).hexdigest())
(DATA/'erfa-2050.csv').write_bytes(content)
(DATA/'erfa-2050.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(json.dumps(manifest,indent=2))

#!/usr/bin/env python3
"""Build helios/data/star-astrometry.json for the HELIOS atlas stars.

For every Hipparcos (HIP) identifier in helios/data/stars.6.json the script
selects one five-parameter astrometric solution:

  * Gaia DR3 (Gaia Collaboration, Vallenari et al. 2023; Lindegren et al. 2021)
    through gaiadr3.hipparcos2_best_neighbour, when the solution is
    5- or 6-parameter, RUWE < 1.4, G >= 4.0 and parallax/error >= 5;
  * otherwise the new reduction of Hipparcos (van Leeuwen 2007, VizieR I/311).

Radial velocities: Gaia DR3 when present, else XHIP (Anderson & Francis 2012,
VizieR V/137D) when the table can be reached, else none (flagged).

Network sources: ESA Gaia TAP and CDS TAPVizieR.  Raw responses are hashed in
the manifest so the selection can be audited.  Runs in GitHub Actions.
"""
import csv, hashlib, io, json, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAIA = 'https://gea.esac.esa.int/tap-server/tap/sync'
VIZ = 'https://tapvizier.cds.unistra.fr/TAPVizieR/tap/sync'
raw_hashes = {}


def tap(endpoint, query, label, tries=2):
    body = urllib.parse.urlencode({'REQUEST': 'doQuery', 'LANG': 'ADQL', 'FORMAT': 'csv',
                                   'MAXREC': '200000', 'QUERY': query}).encode()
    for k in range(tries):
        try:
            req = urllib.request.Request(endpoint, data=body, headers={'User-Agent': 'HELIOS-astrometry/1.0'})
            with urllib.request.urlopen(req, timeout=240) as r:
                raw = r.read()
            raw_hashes[label] = {'endpoint': endpoint, 'query': query, 'bytes': len(raw),
                                 'sha256': hashlib.sha256(raw).hexdigest()}
            return list(csv.DictReader(io.StringIO(raw.decode('utf-8'))))
        except Exception as e:  # noqa: BLE001
            print(f'{label}: attempt {k + 1} failed: {e}', file=sys.stderr)
            time.sleep(10 * (k + 1))
    raise RuntimeError(label + ' unavailable')


def fetch(url, label, tries=3):
    for k in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'HELIOS-astrometry/1.0'})
            with urllib.request.urlopen(req, timeout=300) as r:
                raw = r.read()
            raw_hashes[label] = {'url': url, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()}
            return raw
        except Exception as e:  # noqa: BLE001
            print(f'{label}: attempt {k + 1} failed: {e}', file=sys.stderr)
            time.sleep(10 * (k + 1))
    raise RuntimeError(label + ' unavailable')


def hipparcos2007(hips):
    """Hipparcos new reduction (van Leeuwen 2007) as served by the ESA Gaia Archive
    (table public.hipparcos_newreduction; positions in degrees at J1991.25)."""
    rows = tap(GAIA, 'SELECT * FROM public.hipparcos_newreduction', 'hipparcos2007_esa')
    if not rows:
        raise RuntimeError('Hipparcos 2007: empty response')
    cols = {k.lower(): k for k in rows[0].keys()}
    print('hipparcos_newreduction columns:', sorted(cols))
    pick = lambda *names: next(cols[n] for n in names if n in cols)
    kh, kra, kde = pick('hip'), pick('ra', 'radeg', 'rarad'), pick('dec', 'dedeg', 'derad', 'de')
    kpl, kpa, kpd = pick('plx', 'parallax'), pick('pm_ra', 'pmra'), pick('pm_de', 'pmde', 'pmdec')
    rad = kra.lower() == 'rarad' and max(abs(float(r[kra])) for r in rows[:50]) < 7
    out = {}
    for r in rows:
        try:
            h = int(float(r[kh]))
        except (TypeError, ValueError):
            continue
        if h not in hips:
            continue
        ra, de = float(r[kra]), float(r[kde])
        if rad:
            import math
            ra, de = math.degrees(ra), math.degrees(de)
        out[h] = {'RArad': ra, 'DErad': de, 'Plx': r[kpl], 'pmRA': r[kpa], 'pmDE': r[kpd]}
    return out


def num(x):
    try:
        v = float(x)
        return v if v == v else None
    except (TypeError, ValueError):
        return None


def main():
    atlas = json.loads((ROOT / 'data/stars.6.json').read_text())
    hips = {int(f['id']) for f in atlas['features'] if isinstance(f.get('id'), int) and f['id'] > 0}
    print('atlas HIP ids', len(hips))

    hipd = hipparcos2007(hips)
    sirius = hipd.get(32349)
    if not sirius or abs(num(sirius['RArad']) - 101.2885) > 0.01 or abs(num(sirius['pmRA']) + 546.0) > 5:
        raise RuntimeError('Hipparcos sanity check (Sirius) failed: %r' % sirius)

    gaia = tap(GAIA, 'SELECT n.original_ext_source_id AS hip, g.source_id, g.ra, g.dec, g.pmra, g.pmdec, '
                     'g.parallax, g.parallax_error, g.radial_velocity, g.ruwe, g.phot_g_mean_mag, '
                     'g.astrometric_params_solved FROM gaiadr3.hipparcos2_best_neighbour AS n '
                     'JOIN gaiadr3.gaia_source AS g ON g.source_id = n.source_id '
                     'WHERE g.phot_g_mean_mag < 7.6', 'gaiadr3_hip2_best_neighbour')
    gd = {}
    for r in gaia:
        h = int(float(r['hip']))
        if h in hips:
            gd[h] = r

    xrv = {}
    try:
        for r in tap(VIZ, 'SELECT HIP, RV FROM "V/137D/XHIP" WHERE RV IS NOT NULL', 'xhip_rv', tries=1):  # may time out from runners
            if r.get('HIP') and num(r.get('RV')) is not None:
                xrv[int(r['HIP'])] = num(r['RV'])
    except RuntimeError as e:
        print('XHIP not available:', e, file=sys.stderr)

    srv = {}
    need = [h for h in sorted(hips) if not (gd.get(h) and num(gd[h]['radial_velocity']) is not None) and h not in xrv]
    for i in range(0, len(need), 300):
        chunk = need[i:i + 300]
        q = ('SELECT i.id, b.rvz_radvel, b.rvz_type FROM ident AS i JOIN basic AS b ON i.oidref = b.oid '
             'WHERE i.id IN (%s) AND b.rvz_radvel IS NOT NULL' % ','.join("'HIP %d'" % h for h in chunk))
        for host in ('https://simbad.cds.unistra.fr', 'https://simbad.u-strasbg.fr'):
            url = host + '/simbad/sim-tap/sync?' + urllib.parse.urlencode({'request': 'doQuery', 'lang': 'adql', 'format': 'csv', 'query': q})
            try:
                raw = fetch(url, 'simbad_rv_%d' % i, tries=1).decode('utf-8')
            except RuntimeError as e:
                print('SIMBAD', host, e, file=sys.stderr)
                continue
            for r in csv.DictReader(io.StringIO(raw)):
                try:
                    h = int(r['id'].replace('HIP', '').strip())
                except (KeyError, ValueError):
                    continue
                if (r.get('rvz_type') or 'v').strip().lower() in ('v', ''):
                    srv[h] = num(r['rvz_radvel'])
            break
    print('SIMBAD radial velocities:', len(srv))
    MANUAL_RV = {71683: -21.4, 71681: -18.6, 32349: -5.5, 37279: -3.2, 69673: -5.2, 97649: -26.1, 16537: 16.4, 19849: -42.3}  # SIMBAD, transcribed

    out, counts = {}, {'gaia': 0, 'hip': 0, 'none': 0, 'rv_gaia': 0, 'rv_xhip': 0, 'rv_none': 0}
    for h in sorted(hips):
        g, hp = gd.get(h), hipd.get(h)
        use_g = False
        if g:
            plx, ep = num(g['parallax']), num(g['parallax_error'])
            use_g = (num(g['pmra']) is not None and int(float(g['astrometric_params_solved'] or 0)) in (31, 95)
                     and (num(g['ruwe']) or 9) < 1.4 and (num(g['phot_g_mean_mag']) or 0) >= 4.0
                     and plx is not None and ep and plx / ep >= 5)
        if use_g:
            rec = [round(num(g['ra']), 8), round(num(g['dec']), 8), 2016.0, round(num(g['pmra']), 4),
                   round(num(g['pmdec']), 4), round(num(g['parallax']), 4)]
            src = 'G'
            counts['gaia'] += 1
        elif hp and num(hp['pmRA']) is not None:
            rec = [round(num(hp['RArad']), 8), round(num(hp['DErad']), 8), 1991.25, round(num(hp['pmRA']), 3),
                   round(num(hp['pmDE']), 3), round(num(hp['Plx']), 3)]
            src = 'H'
            counts['hip'] += 1
        else:
            counts['none'] += 1
            continue
        rv = num(g['radial_velocity']) if g else None
        if rv is not None:
            counts['rv_gaia'] += 1
            rvs = 'G'
        elif h in xrv:
            rv, rvs = xrv[h], 'X'
            counts['rv_xhip'] += 1
        elif h in MANUAL_RV and h not in srv:
            rv, rvs = MANUAL_RV[h], 'L'
            counts['rv_literature'] = counts.get('rv_literature', 0) + 1
        elif srv.get(h) is not None:
            rv, rvs = srv[h], 'S'
            counts['rv_simbad'] = counts.get('rv_simbad', 0) + 1
        else:
            rv, rvs = None, '-'
            counts['rv_none'] += 1
        out[str(h)] = rec + [None if rv is None else round(rv, 2), src + rvs]

    data = {
        'format': 'hip: [ra_deg, dec_deg, epoch_jyear, pmra_cosdec_mas_yr, pmdec_mas_yr, parallax_mas, rv_km_s|null, astrometry_source+rv_source]',
        'frame': 'ICRS (Gaia-CRF3 / Hipparcos ICRS), barycentric, at the stated catalogue epoch',
        'selection': 'Gaia DR3 if 5/6-parameter, RUWE<1.4, G>=4, parallax/error>=5; else Hipparcos 2007 (I/311)',
        'sources': {'G': 'Gaia DR3 (ESA/Gaia/DPAC)', 'H': 'Hipparcos new reduction, van Leeuwen 2007 (VizieR I/311)',
                    'X': 'XHIP radial velocity, Anderson & Francis 2012 (VizieR V/137D)', 'S': 'SIMBAD compiled radial velocity (CDS, Wenger et al. 2000)', '-': 'no radial velocity'},
        'acquired': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'counts': counts, 'raw': raw_hashes, 'stars': out}
    text = json.dumps(data, separators=(',', ':'), ensure_ascii=False)
    (ROOT / 'data/star-astrometry.json').write_text(text + '\n')
    print(json.dumps(counts))


if __name__ == '__main__':
    main()

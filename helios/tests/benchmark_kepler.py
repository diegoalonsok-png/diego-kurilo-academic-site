#!/usr/bin/env python3
"""Reproduce a known transit on Kepler Q1 measurements. No synthetic fallback."""
import csv, hashlib, io, json, subprocess, urllib.request, sys
from pathlib import Path
import numpy as np
import astropy
from astropy.io import fits
from astropy.timeseries import BoxLeastSquares

PRODUCT = "kplr011446443-2009166043257_llc.fits"
URL = "https://archive.stsci.edu/missions/kepler/lightcurves/0114/011446443/" + PRODUCT
MAST = "https://mast.stsci.edu/api/v0.1/Download/file?uri=mast:KEPLER/url/missions/kepler/lightcurves/0114/011446443/" + PRODUCT
REFERENCE = 2.470613377
PARAMS = dict(minPeriod=1, maxPeriod=4, steps=1201, width=3)
OUT = Path(sys.argv[1] if len(sys.argv)>1 else "kepler-benchmark")
OUT.mkdir(parents=True, exist_ok=True)
def download():
    errors = []
    for url in (URL, MAST):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent":"HELIOS-reproducibility/1.0"}), timeout=90) as res:
                data = res.read(20_000_001)
            if len(data)>20_000_000 or not data.startswith(b"SIMPLE  ="):
                raise ValueError("Not a bounded FITS product")
            return data, url
        except Exception as exc:
            errors.append(str(exc))
    raise RuntimeError("MAST retrieval failed: " + "; ".join(errors))
raw, retrieved_from = download()
with fits.open(io.BytesIO(raw), checksum=False) as hdus:
    integrity = []
    for i, hdu in enumerate(hdus):
        checksum = int(hdu.verify_checksum())
        datasum = int(hdu.verify_datasum())
        integrity.append(dict(hdu=i, name=hdu.name, checksum=checksum, datasum=datasum))
    # Astropy status: 0 invalid, 1 valid, 2 keyword absent. Absence is not verification.
    integrity_failed = any(item["checksum"] == 0 or item["datasum"] == 0 for item in integrity)
    integrity_complete = all(item["checksum"] == 1 and item["datasum"] == 1 for item in integrity)
    print("FITS integrity:", json.dumps(integrity))
    h, header = hdus[0].header, hdus[1].header
    if int(h["KEPLERID"]) != 11446443 or int(h["QUARTER"]) != 1:
        raise ValueError("Unexpected target or quarter")
    if header.get("TIMESYS",h.get("TIMESYS","")).strip().upper() != "TDB":
        raise ValueError("Unexpected time scale")
    d = hdus[1].data
    t, y, e = [np.asarray(d[k],dtype=float) for k in ("TIME","PDCSAP_FLUX","PDCSAP_FLUX_ERR")]
    mask = np.isfinite(t)&np.isfinite(y)&np.isfinite(e)&(e>0)&(d["SAP_QUALITY"]==0)
    n_raw = len(t)
    t, y, e = t[mask],y[mask],e[mask]
    reference_bjd = float(header["BJDREFI"])+float(header["BJDREFF"])
    release = str(h.get("DATA_REL","unknown"))
if not 20<=len(t)<=5000 or np.ptp(t)<8:
    raise ValueError("Insufficient or excessive retained measurements")
order=np.argsort(t); t,y,e=t[order],y[order],e[order]
norm=float(np.median(y))
if not np.isfinite(norm) or norm<=0: raise ValueError("Invalid median flux")
y,e=y/norm,e/norm
# Retain original BKJD time stamps; no clipping, interpolation or extra detrending.
rows=[dict(t=float(a),y=float(b),e=float(c)) for a,b,c in zip(t,y,e)]
csv_path=OUT/"tres2-q1.csv"
with csv_path.open("w",newline="") as f:
    w=csv.writer(f,lineterminator="\n"); w.writerow(["time","value","error"]); w.writerows((r["t"],r["y"],r["e"]) for r in rows)
# Use the exact same browser algorithm (CommonJS export), not a Python imitation.
js="const S=require('./helios/transit-core.js');let q=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(JSON.stringify(S.scan(q.rows,q.params).best))"
best=json.loads(subprocess.check_output(["node","-e",js],input=json.dumps(dict(rows=rows,params=PARAMS)),text=True))
periods=1/np.linspace(1/PARAMS["maxPeriod"],1/PARAMS["minPeriod"],PARAMS["steps"])
bls=BoxLeastSquares(t-t.min(),y,dy=e)
r=bls.power(periods,np.array([.06,.075,.09,.105]),objective="likelihood")
i=int(np.nanargmax(r.power))
ap=float(r.period[i]); ad=float(r.depth[i])
# Grid-scale acceptance thresholds, not precision or discovery claims.
passed=(abs(best["period"]-REFERENCE)<.015 and abs(ap-REFERENCE)<.015
        and abs(best["period"]-ap)<.015 and abs(best["relativeDepth"]-ad)<.003
        and best["sampledCycles"]>=3 and 0<ad<.05)
report=dict(schema=1,target="TrES-2 b",kepler_id=11446443,quarter=1,
    product=PRODUCT,source=URL,retrieved_from=retrieved_from,release=release,
    fits_sha256=hashlib.sha256(raw).hexdigest(),csv_sha256=hashlib.sha256(csv_path.read_bytes()).hexdigest(),
    fits_integrity=dict(hdus=integrity, failed=integrity_failed, all_verified=integrity_complete, status="failed" if integrity_failed else "verified" if integrity_complete else "incomplete"),
    time_scale="TDB",time_reference_bjd=reference_bjd,time_column="TIME (days relative to BJDREF)",
    flux_column="PDCSAP_FLUX / median retained PDCSAP_FLUX",median_flux=norm,
    quality_selection="SAP_QUALITY == 0; finite TIME, PDCSAP_FLUX, PDCSAP_FLUX_ERR; error > 0",
    raw_rows=n_raw,retained_rows=len(t),baseline_days=float(np.ptp(t)),
    helios_parameters=PARAMS,helios=best,astropy_version=astropy.__version__,
    numpy_version=np.__version__,astropy=dict(period_days=ap,depth_normalized_flux=ad,duration_days=float(r.duration[i]),grid_durations_days=[.06,.075,.09,.105],objective="likelihood"),
    literature_period_days=REFERENCE,literature_source="https://exoplanetarchive.ipac.caltech.edu/overview/TrES-2",
    acceptance=dict(period_tolerance_days=.015,depth_tolerance=.003,minimum_sampled_cycles=3,passed=bool(passed),scientific_validation=bool(passed and integrity_complete)),
    scope="Known target; single quarter; coarse grid comparison, not blind discovery, uncertainty or significance estimate. Depths use slightly different normalizations and trial durations.",
    credit="NASA Kepler mission; MAST/STScI; PDCSAP pipeline product.")
(OUT/"tres2-q1-report.json").write_text(json.dumps(report,indent=2,allow_nan=False)+"\n")
print(json.dumps(report,indent=2,allow_nan=False))
if not passed: raise SystemExit("Benchmark acceptance criteria not met; do not publish as validated.")
if not integrity_complete: print("PROVISIONAL ONLY: numerical comparison passed, but FITS integrity is incomplete or failed; not a verified observational benchmark.")

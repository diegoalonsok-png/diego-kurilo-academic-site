"""Independent synthetic TAN WCS validation against Astropy/wcslib (no real calibration asserted)."""
import json
import pathlib
import subprocess
import tempfile
import numpy as np
from astropy.io import fits
from astropy.wcs import WCS

root = pathlib.Path(__file__).resolve().parents[1]
node = """
const fs=require('fs'), F=require(process.argv[1]);
const buffer=fs.readFileSync(process.argv[2]),m=F.parse(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength));
if(m.wcs.status!=='available')throw Error(JSON.stringify(m.wcs));
console.log(JSON.stringify(JSON.parse(process.argv[3]).map(([x,y])=>F.pixelToSky(m.wcs,x,y))));
"""
points = [[1, 1], [25, 25], [34.5, 49.2], [64, 64], [10, 62]]
worst = 0
with tempfile.TemporaryDirectory() as tmp:
    for ra, dec in [(359.9, 20), (0.1, -75), (180, 80), (100, 0)]:
        for matrix in ['CD', 'PC']:
            h = fits.Header()
            for k, v in dict(CTYPE1='RA---TAN', CTYPE2='DEC--TAN', RADESYS='ICRS',
                             CRPIX1=25., CRPIX2=25., CRVAL1=ra, CRVAL2=dec,
                             CUNIT1='deg', CUNIT2='deg').items():
                h[k] = v
            if matrix=='CD':
                for k,v in {'CD1_1':-.015,'CD1_2':.004,'CD2_1':.005,'CD2_2':.016}.items(): h[k]=v
            else:
                for k,v in {'CDELT1':-.015,'CDELT2':.016,'PC1_1':.96,'PC1_2':-.28,'PC2_1':.28,'PC2_2':.96}.items(): h[k]=v
            path = pathlib.Path(tmp)/'fixture.fits'
            fits.PrimaryHDU(np.zeros((64,64), dtype=np.int16), header=h).writeto(path, overwrite=True)
            with fits.open(path) as hdus:
                ref = WCS(hdus[0].header).all_pix2world(points, 1)
            got = json.loads(subprocess.check_output(['node','-e',node,str(root/'fits-core.js'),str(path),json.dumps(points)]))
            for (refra, refdec), g in zip(ref,got):
                residual = max(abs((g['ra_deg']-refra+180)%360-180), abs(g['dec_deg']-refdec))*3600
                worst = max(worst, residual)
                assert residual < 1e-5, (matrix,ra,dec,refra,refdec,g,residual)
print(f'40 synthetic ICRS TAN comparisons; max coordinate component residual {worst:.9g} arcsec')

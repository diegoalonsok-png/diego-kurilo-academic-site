"""Independent center-mask aperture/annulus comparison against Photutils, synthetic images."""
import pathlib, subprocess, json
import numpy as np
from photutils.aperture import CircularAperture, CircularAnnulus
root=pathlib.Path(__file__).resolve().parents[1]
node="""const fs=require('node:fs'),P=require(process.argv[1]),data=JSON.parse(fs.readFileSync(0,'utf8'));const m={w:data.w,h:data.h,pixels:Float64Array.from(data.pixels,v=>v===null?NaN:v)};console.log(JSON.stringify(data.configs.map(c=>P.aperture(m,c))));"""
y,x=np.mgrid[0:64,0:64]
image=70+0.12*x-0.08*y+np.sin(x*0.9+y*0.4)+300*np.exp(-((x-25.4)**2+(y-27.3)**2)/5)
configs=[dict(x=26.4,y=28.3,r=r,inner=r+2.1,outer=r+4.7) for r in [1.4,2.3,3.1,4.8,5.2,6.7]]
configs += [dict(x=38.25,y=40.75,r=r,inner=r+1.8,outer=r+5.1) for r in [1.6,2.8,4.4,6.2]]
data=dict(w=64,h=64,pixels=image.ravel().tolist(),configs=configs)
got=json.loads(subprocess.check_output(['node','-e',node,str(root/'fits-photometry.js')],input=json.dumps(data).encode()))
worst=0
for cfg,g in zip(configs,got):
    pos=(cfg['x']-1,cfg['y']-1)
    src=CircularAperture(pos,r=cfg['r']).to_mask(method='center').to_image(image.shape).astype(bool)
    sky=CircularAnnulus(pos,r_in=cfg['inner'],r_out=cfg['outer']).to_mask(method='center').to_image(image.shape).astype(bool)
    assert g['source_pixels']==src.sum() and g['sky_pixels']==sky.sum()
    ref=image[src].sum()-src.sum()*image[sky].mean()
    err=abs(g['background_subtracted_sum']-ref)
    assert err<1e-9
    worst=max(worst,err)
    noise=image[sky].std(ddof=1)*np.sqrt(src.sum()+src.sum()**2/sky.sum())
    assert abs(noise-g['sky_only_noise_estimate'])<1e-10
print(f'{len(configs)} synthetic aperture/annulus comparisons; max background-subtracted sum residual {worst:.9g} input units')

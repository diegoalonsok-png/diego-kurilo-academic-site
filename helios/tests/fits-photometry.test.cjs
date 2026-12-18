const {test}=require('node:test'),assert=require('node:assert/strict'),P=require('../fits-photometry.js');
function fixture(){const w=64,h=64,pixels=new Float64Array(w*h).fill(10);
 pixels[(15-1)*w+15-1]+=100;pixels[(45-1)*w+45-1]+=50;return {w,h,pixels}}
const cfg={x:15,y:15,r:2.2,inner:4.2,outer:6.1};
test('Known counts and cancellation of a constant local sky',()=>{
 const m=P.aperture(fixture(),cfg);assert.equal(m.background_subtracted_sum,100);assert.equal(m.sky_mean_per_pixel,10);assert.equal(m.sky_only_noise_estimate,0);assert.equal(m.source_shot_noise_included,false);assert.equal(m.calibrated,false)
});
test('Differential magnitude on same image with equal non-overlapping apertures',()=>{
 const image=fixture(),m=P.aperture(image,cfg),r=P.aperture(image,{...cfg,x:45,y:45});
 assert.equal(P.differential(m,r).target_over_reference,2);assert.ok(Math.abs(P.differential(m,r).instrumental_delta_mag+2.5*Math.log10(2))<1e-12);
 assert.throws(()=>P.differential(m,m));assert.throws(()=>P.differential(m,{...r,background_subtracted_sum:0}));assert.throws(()=>P.differential(m,{...r,aperture_radius_px:9}));
});
test('Fail closed for clipped or masked source and insufficient sky; masked sky counted',()=>{
 const image=fixture();assert.throws(()=>P.aperture(image,{...cfg,x:2}));assert.throws(()=>P.aperture(image,{...cfg,outer:4.1}));assert.throws(()=>P.aperture(image,{...cfg,x:NaN}));
 image.pixels[(15-1)*64+15-1]=NaN;assert.throws(()=>P.aperture(image,cfg));
 image.pixels[(15-1)*64+15-1]=110;image.pixels[(15-1)*64+20-1]=NaN;assert.equal(P.aperture(image,cfg).sky_masked,1);
});
test('Sky-only noise matches independently calculated uniform-variance model',()=>{
 const image=fixture();for(let i=0;i<image.pixels.length;i++)image.pixels[i]+=(i%5)-2;
 const m=P.aperture(image,cfg),n=m.source_pixels,k=m.sky_pixels;
 assert.ok(Math.abs(m.sky_only_noise_estimate-m.sky_sample_std_per_pixel*Math.sqrt(n+n*n/k))<1e-12);
});

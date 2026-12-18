/* Circular aperture, pixel-center masks, local mean sky. No calibration assumed. */
(function(root){'use strict';
function aperture(image,{x,y,r,inner,outer}){
 const {w,h,pixels}=image;
 if(!Number.isInteger(w)||!Number.isInteger(h)||pixels.length!==w*h||![x,y,r,inner,outer].every(Number.isFinite)||r<1||inner<=r||outer<=inner||outer>256)throw Error('Require finite center and 1 ≤ aperture < inner sky radius < outer sky radius ≤ 256 pixels.');
 if(x-outer<0.5||y-outer<0.5||x+outer>w+0.5||y+outer>h+0.5)throw Error('Sky annulus crosses image boundary; move center or reduce radii.');
 let n=0,masked=0,skyN=0,skyMasked=0,sum=0,mean=0,m2=0;
 for(let j=Math.max(1,Math.ceil(y-outer));j<=Math.min(h,Math.floor(y+outer));j++){
  for(let i=Math.max(1,Math.ceil(x-outer));i<=Math.min(w,Math.floor(x+outer));i++){
   const d2=(i-x)**2+(j-y)**2,p=pixels[(j-1)*w+i-1];
   if(d2<r*r){if(!Number.isFinite(p)){masked++;continue}n++;sum+=p}
   else if(d2>=inner*inner&&d2<outer*outer){
    if(!Number.isFinite(p)){skyMasked++;continue}
    skyN++;const delta=p-mean;mean+=delta/skyN;m2+=delta*(p-mean);
   }
  }
 }
 if(masked)throw Error('Source aperture contains invalid pixels; flux is not recoverable without a model.');
 if(!n||skyN<10)throw Error('At least one source pixel and ten finite sky pixels are required.');
 const variance=Math.max(0,m2/(skyN-1)),flux=sum-n*mean,noise=Math.sqrt(variance*(n+n*n/skyN));
 if(![sum,mean,variance,flux,noise].every(Number.isFinite))throw Error('Photometry arithmetic overflow.');
 return {method:'pixel_center_circular_mean_annulus',x_fits:x,y_fits:y,aperture_radius_px:r,sky_inner_px:inner,sky_outer_px:outer,source_pixels:n,source_masked:masked,sky_pixels:skyN,sky_masked:skyMasked,aperture_sum:sum,sky_mean_per_pixel:mean,sky_sample_std_per_pixel:Math.sqrt(variance),background_subtracted_sum:flux,sky_only_noise_estimate:noise,source_shot_noise_included:false,calibrated:false};
}
function differential(target,reference){
 const t=target.background_subtracted_sum,r=reference.background_subtracted_sum;
 if(!Number.isFinite(t)||!Number.isFinite(r)||t<=0||r<=0)throw Error('Both background-subtracted sums must be positive.');
 if(target.aperture_radius_px!==reference.aperture_radius_px||target.sky_inner_px!==reference.sky_inner_px||target.sky_outer_px!==reference.sky_outer_px)throw Error('Use the same aperture and annulus radii for target and reference.');
 if(Math.hypot(target.x_fits-reference.x_fits,target.y_fits-reference.y_fits)<target.sky_outer_px+reference.sky_outer_px)throw Error('Target and reference outer annuli must not overlap.');
 const ratio=t/r,delta=-2.5*(Math.log10(t)-Math.log10(r));if(!Number.isFinite(ratio)||ratio===0||!Number.isFinite(delta))throw Error('Flux ratio outside numeric range.');
 return {target_over_reference:ratio,instrumental_delta_mag:delta,calibrated:false};
}
const api={aperture,differential};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosPhotometry=api;
})(typeof window!=='undefined'?window:globalThis);

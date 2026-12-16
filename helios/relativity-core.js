/* Schwarzschild vacuum geometry and leading-order relativistic approximations.
 SI constants; nominal solar GM, not independently rounded G and solar mass. */
(function(root){'use strict';
const C=299792458,GM=1.3271244e20,AU=149597870700,PC=AU*648000/Math.PI,ARC=648000/Math.PI;
function check(v,lo,hi){if(!Number.isFinite(v)||v<lo||v>hi)throw RangeError('Parameter outside model range');return v;}
function schwarzschild(mass){const rg=GM*check(mass,1e-6,1e12)/(C*C);return {rg,rs:2*rg,photonSphere:3*rg,isco:6*rg,criticalImpact:Math.sqrt(27)*rg};}
function orbit(mass,aAU,e){const {rg}=schwarzschild(mass),a=check(aAU,1e-8,1e8)*AU;check(e,0,.999);const p=a*(1-e*e),peri=a*(1-e);if(peri<100*rg)throw RangeError('Outside weak-field periapsis limit (100 GM/c²)');const advance=6*Math.PI*rg/p,period=2*Math.PI*Math.sqrt(a**3/(GM*mass));return {advance,arcsecPerOrbit:advance*ARC,arcsecPerCentury:advance*ARC*(36525*86400)/period,periodDays:period/86400,periapsisRg:peri/rg};}
function lens(mass,dlMpc,dsMpc,betaArcsec){const {rg}=schwarzschild(mass);const dl=check(dlMpc,1e-6,1e5)*1e6*PC,ds=check(dsMpc,1e-6,1e5)*1e6*PC;check(betaArcsec,-100,100);if(ds<=dl)throw RangeError('Source must be behind lens');const dls=ds-dl,theta=Math.sqrt(4*rg*dls/(dl*ds)),beta=betaArcsec/ARC,root=Math.hypot(beta,2*theta),u=Math.abs(beta)/theta;return {einsteinArcsec:theta*ARC,imagePlusArcsec:(beta+root)*ARC/2,imageMinusArcsec:(beta-root)*ARC/2,totalMagnification:u===0?null:(u*u+2)/(u*Math.hypot(u,2)),aligned:u===0};}
const api={C,GM,AU,PC,schwarzschild,orbit,lens};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosRelativity=api;
})(typeof window!=='undefined'?window:globalThis);

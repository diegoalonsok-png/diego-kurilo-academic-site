/* Idealized spherical components; G in kpc (km/s)^2 / solar mass.
   Plummer luminous component and NFW halo parametrized by scale mass 4*pi*rho_s*r_s^3. */
(function(root){'use strict';const G=4.30091727003628e-6;
function bounds(v,min,max){if(!Number.isFinite(v)||v<min||v>max)throw RangeError('Outside model range');return v;}
function massNFW(r,rs,ms){const x=r/rs;const f=x<1e-3?x*x*(.5-2*x/3+3*x*x/4-4*x**3/5):Math.log1p(x)-x/(1+x);return ms*f;}
function curve({luminousMass=6e10,luminousScale=3,haloMassScale=5e11,haloScale=20,maxRadius=50}={}){bounds(luminousMass,0,1e13);bounds(luminousScale,.05,100);bounds(haloMassScale,0,1e15);bounds(haloScale,.1,1000);bounds(maxRadius,.1,500);if(luminousMass+haloMassScale<=0)throw Error('Positive mass required');return Array.from({length:301},(_,i)=>{const r=maxRadius*(i+1)/301,ml=luminousMass*r**3/(r*r+luminousScale**2)**1.5,mh=massNFW(r,haloScale,haloMassScale),vl=Math.sqrt(G*ml/r),vh=Math.sqrt(G*mh/r);return {r,ml,mh,vl,vh,v:Math.hypot(vl,vh),enclosed:ml+mh};});}
function dynamicalMass(r,v){bounds(r,1e-6,10000);bounds(v,0,10000);return r*v*v/G;}
const api={G,curve,dynamicalMass,massNFW};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosGalaxyDynamics=api;
})(typeof window!=='undefined'?window:globalThis);

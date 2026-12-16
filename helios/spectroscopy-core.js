/* Hydrogen reduced-mass Bohr model (vacuum wavelengths), longitudinal SR Doppler, circular aperture Rayleigh criterion. */
(function(root){'use strict';
const c=299792.458,R=10973731.568157/(1+1/1836.152673426),arc=648000/Math.PI;
function bounds(x,min,max){if(!Number.isFinite(x)||x<min||x>max)throw RangeError('Parameter outside model range');return x;}
function balmer(n){if(!Number.isInteger(n)||n<3||n>12)throw RangeError('Upper quantum number 3–12');return 1e9/(R*(1/4-1/(n*n)));}
function doppler(lambda,v){bounds(lambda,1,1e6);bounds(v,-.99*c,.99*c);const beta=v/c;return lambda*Math.sqrt((1+beta)/(1-beta));}
function velocity(rest,observed){bounds(rest,1,1e6);bounds(observed,1,1e6);const q=(observed/rest)**2;return c*(q-1)/(q+1);}
function optics(lambda,D,f,pixel){bounds(lambda,100,2000);bounds(D,.01,100);bounds(f,.01,1000);bounds(pixel,.1,100);const theta=1.22*lambda*1e-9/D;return {theta,arcsec:theta*arc,airyDiameterUm:2*theta*f*1e6,pixelScaleArcsec:pixel*1e-6/f*arc,pixelsAcrossAiry:2*theta*f*1e6/pixel,fNumber:f/D};}
const api={c,R,balmer,doppler,velocity,optics};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosSpectroscopy=api;
})(typeof window!=='undefined'?window:globalThis);

/* Flat matter + cosmological constant FLRW model; radiation neglected. Hogg (1999), astro-ph/9905116. */
(function(root){'use strict';
const c=299792.458,mpcKm=3.0856775814913673e19,gyrSeconds=365.25*86400*1e9;
function check(z,H0,om){if(![z,H0,om].every(Number.isFinite)||z<0||z>10||H0<30||H0>100||om<0||om>1)throw RangeError('z: 0–10; H0: 30–100; matter fraction: 0–1');}
function integrate(f,z,n){if(!Number.isInteger(n)||n<2||n>32768||n%2)throw RangeError('Even Simpson interval count (2–32768)');const h=z/n;let s=f(0)+f(z);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(i*h);return s*h/3;}
function calculate(z,H0=70,om=.3,n=1024){check(z,H0,om);const E=x=>Math.sqrt(om*(1+x)**3+1-om),dc=c/H0*integrate(x=>1/E(x),z,n),da=dc/(1+z),dl=dc*(1+z),lookback=mpcKm/(H0*gyrSeconds)*integrate(x=>1/((1+x)*E(x)),z,n);return {z,H0,om,ol:1-om,H:H0*E(z),dc,da,dl,lookback,mu:dl>0?5*Math.log10(dl)+25:null};}
const api={calculate,integrate,c};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosCosmology=api;
})(typeof window!=='undefined'?window:globalThis);

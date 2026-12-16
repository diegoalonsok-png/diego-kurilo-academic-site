/* Ideal blackbody spectral radiance per wavelength. SI constants, NIST CODATA 2022. */
(function(root){'use strict';
const h=6.62607015e-34,c=299792458,k=1.380649e-23;
const sigma=2*Math.PI**5*k**4/(15*h**3*c**2),b=h*c/(k*4.965114231744276);
function temperature(T){if(!Number.isFinite(T)||T<100||T>100000)throw RangeError('Temperature: 100–100000 K');}
function radiance(lambda,T){temperature(T);if(!Number.isFinite(lambda)||lambda<=0)throw RangeError('Positive wavelength in metres required');const x=h*c/(lambda*k*T);if(x>700)return 0;const result=2*h*c*c/(lambda**5*Math.expm1(x));if(!Number.isFinite(result))throw RangeError('Wavelength outside numerical range');return result;}
function peak(T){temperature(T);return b/T;}
function flux(T){temperature(T);return sigma*T**4;}
function spectrum(T,n=401){temperature(T);if(!Number.isInteger(n)||n<3||n>10001)throw RangeError('Sample count');const p=peak(T),lo=p/10,hi=p*10;return Array.from({length:n},(_,i)=>{const lambda=lo*(hi/lo)**(i/(n-1));return {lambda,radiance:radiance(lambda,T)};});}
const api={h,c,k,sigma,b,radiance,peak,flux,spectrum};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosThermal=api;
})(typeof window!=='undefined'?window:globalThis);

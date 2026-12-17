/* Flat matter + cosmological constant FLRW model; radiation neglected. Hogg (1999), astro-ph/9905116. */
(function(root){'use strict';
const c=299792.458,mpcKm=3.0856775814913673e19,gyrSeconds=365.25*86400*1e9;
function check(z,H0,om){if(![z,H0,om].every(Number.isFinite)||z<0||z>10||H0<30||H0>100||om<0||om>1)throw RangeError('z: 0–10; H0: 30–100; matter fraction: 0–1');}
function integrate(f,z,n){if(!Number.isInteger(n)||n<2||n>32768||n%2)throw RangeError('Even Simpson interval count (2–32768)');const h=z/n;let s=f(0)+f(z);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(i*h);return s*h/3;}
function calculate(z,H0=70,om=.3,n=1024){check(z,H0,om);const E=x=>Math.sqrt(om*(1+x)**3+1-om),dc=c/H0*integrate(x=>1/E(x),z,n),da=dc/(1+z),dl=dc*(1+z),lookback=mpcKm/(H0*gyrSeconds)*integrate(x=>1/((1+x)*E(x)),z,n);return {z,H0,om,ol:1-om,H:H0*E(z),dc,da,dl,lookback,mu:dl>0?5*Math.log10(dl)+25:null};}
/* Composite Simpson step doubling. Error is an asymptotic estimate, not a rigorous bound. */
function convergence(z,H0=70,om=.3,{rtol=1e-9,nStart=32,nMax=32768}={}){
 check(z,H0,om);
 if(!Number.isFinite(rtol)||rtol<1e-13||rtol>1e-2||!Number.isInteger(nStart)||nStart<2||nStart%2||!Number.isInteger(nMax)||nMax>32768||nMax<2*nStart)throw RangeError('Invalid convergence settings');
 let n=nStart,coarse=calculate(z,H0,om,n),fine,errors,converged=false;
 while(n*2<=nMax){n*=2;fine=calculate(z,H0,om,n);errors={dc:Math.abs(fine.dc-coarse.dc)/15,lookback:Math.abs(fine.lookback-coarse.lookback)/15};converged=['dc','lookback'].every(k=>errors[k]<=rtol*Math.abs(fine[k]));if(converged)break;coarse=fine;}
 return {value:fine,intervals:n,estimatedAbsoluteError:{...errors,da:errors.dc/(1+z),dl:errors.dc*(1+z)},relativeTolerance:rtol,converged,method:'composite_simpson_step_doubling'};
}
const api={calculate,integrate,convergence,c};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosCosmology=api;
})(typeof window!=='undefined'?window:globalThis);

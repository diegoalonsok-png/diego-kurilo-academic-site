/* HELIOS Newtonian two-body teaching model. AU: IAU 2012; GM: JPL DE440; year: 365.25 d. https://ssd.jpl.nasa.gov/astro_par.html */
(function(root){'use strict';const api=(function makeCore(){
 const AU=149597870700, YEAR=365.25*86400,GM=1.32712440041279419e20,MU=GM*YEAR**2/AU**3,MIN=.035,MAX=12;
 const circular=Math.sqrt(MU);
 function invariants(s){const r=Math.hypot(s.x,s.y),v2=s.vx*s.vx+s.vy*s.vy,h=s.x*s.vy-s.y*s.vx,E=v2/2-MU/r,ex=(s.vy*h/MU)-s.x/r,ey=(-s.vx*h/MU)-s.y/r,e=Math.hypot(ex,ey),a=E<0?-MU/(2*E):null;return {r,E,h,e,a,period:a===null?null:2*Math.PI*Math.sqrt(a**3/MU)}}
 function initial(f=1){if(!Number.isFinite(f)||f<=0)throw Error("Positive velocity fraction required");return {x:1,y:0,vx:0,vy:circular*f,t:0}}
 function advance(s,dt=.00025){if(!Number.isFinite(dt)||dt<=0)throw Error("Positive time step required");const r=Math.hypot(s.x,s.y);if(!(r>MIN&&r<MAX))return null;const k=-MU/r**3,ux=s.vx+.5*dt*k*s.x,uy=s.vy+.5*dt*k*s.y,x=s.x+dt*ux,y=s.y+dt*uy,R=Math.hypot(x,y);if(!(R>MIN&&R<MAX))return null;const K=-MU/R**3;return {x,y,vx:ux+.5*dt*K*x,vy:uy+.5*dt*K*y,t:s.t+dt}}
 function drift(s,ref){const q=invariants(s);return {energy:Math.abs(q.E-ref.E)/MU,momentum:Math.abs(q.h-ref.h)/Math.max(Math.abs(ref.h),Number.EPSILON)}}
 // Local step-doubling control for the existing second-order Verlet model.
// Position is in AU, velocity in AU/year. Variable steps are not globally symplectic.
 function adaptive(s,{dt=.001,atol=1e-10,rtol=1e-7,minDt=1e-7,maxDt=.02}={}){
 if(!s||![s.x,s.y,s.vx,s.vy,s.t,dt,atol,rtol,minDt,maxDt].every(Number.isFinite)||minDt<=0||maxDt<minDt||dt<minDt||dt>maxDt||atol<=0||rtol<=0)throw RangeError('Invalid adaptive step settings');
 let h=dt;
 for(let i=0;i<40;i++){
 const coarse=advance(s,h),half=advance(s,h/2),fine=half&&advance(half,h/2);
 if(coarse&&fine){
 const error=Math.max(...['x','y','vx','vy'].map(k=>Math.abs(fine[k]-coarse[k])/(3*(atol+rtol*Math.max(Math.abs(s[k]),Math.abs(fine[k]))))));
 const factor=Math.min(2,Math.max(.2,.9*Math.pow(Math.max(error,1e-16),-1/3)));
 const nextDt=Math.min(maxDt,Math.max(minDt,h*factor));
 if(error<=1)return {state:fine,dt:h,nextDt,errorRatio:error,rejections:i,status:'accepted'};
 if(h<=minDt)return {state:null,dt:h,nextDt:minDt,errorRatio:error,rejections:i+1,status:'tolerance_limit'};
 h=Math.max(minDt,Math.min(h*.9,nextDt));
 }else{if(h<=minDt)return {state:null,dt:h,nextDt:minDt,errorRatio:null,rejections:i+1,status:'domain_limit'};h=Math.max(minDt,h/2);}
 }
 return {state:null,dt:h,nextDt:h,errorRatio:null,rejections:40,status:'iteration_limit'};
 }
 return {AU,YEAR,GM,MU,MIN,MAX,circular,invariants,initial,advance,drift,adaptive}
})();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosOrbit=api;})(typeof window!=='undefined'?window:globalThis);

/* HELIOS Newtonian two-body teaching model. AU: IAU 2012; GM: JPL DE440; year: 365.25 d. https://ssd.jpl.nasa.gov/astro_par.html */
(function(root){'use strict';const api=(function makeCore(){
 const AU=149597870700, YEAR=365.25*86400,GM=1.32712440041279419e20,MU=GM*YEAR**2/AU**3,MIN=.035,MAX=12;
 const circular=Math.sqrt(MU);
 function invariants(s){const r=Math.hypot(s.x,s.y),v2=s.vx*s.vx+s.vy*s.vy,h=s.x*s.vy-s.y*s.vx,E=v2/2-MU/r,ex=(s.vy*h/MU)-s.x/r,ey=(-s.vx*h/MU)-s.y/r,e=Math.hypot(ex,ey),a=E<0?-MU/(2*E):null;return {r,E,h,e,a,period:a===null?null:2*Math.PI*Math.sqrt(a**3/MU)}}
 function initial(f=1){if(!Number.isFinite(f)||f<=0)throw Error("Positive velocity fraction required");return {x:1,y:0,vx:0,vy:circular*f,t:0}}
 function advance(s,dt=.00025){if(!Number.isFinite(dt)||dt<=0)throw Error("Positive time step required");const r=Math.hypot(s.x,s.y);if(!(r>MIN&&r<MAX))return null;const k=-MU/r**3,ux=s.vx+.5*dt*k*s.x,uy=s.vy+.5*dt*k*s.y,x=s.x+dt*ux,y=s.y+dt*uy,R=Math.hypot(x,y);if(!(R>MIN&&R<MAX))return null;const K=-MU/R**3;return {x,y,vx:ux+.5*dt*K*x,vy:uy+.5*dt*K*y,t:s.t+dt}}
 function drift(s,ref){const q=invariants(s);return {energy:Math.abs(q.E-ref.E)/MU,momentum:Math.abs(q.h-ref.h)/Math.max(Math.abs(ref.h),Number.EPSILON)}}
 return {AU,YEAR,GM,MU,MIN,MAX,circular,invariants,initial,advance,drift}
})();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosOrbit=api;})(typeof window!=='undefined'?window:globalThis);

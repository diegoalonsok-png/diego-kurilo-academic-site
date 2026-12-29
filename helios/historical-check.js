/* Compare only the global event, in dynamical time, never a local circumstance.
   NASA/GSFC 03379 (28 May 585 BCE Julian): greatest eclipse 19:28:50 TD, gamma 0.3201.
   de441(D): global maximum with the compact JPL DE441 Chebyshev files (helios-de441.js). Greatest eclipse is
   taken as the instant at which the shadow axis passes closest to the centre of the Earth (minimum gamma), with
   light-time corrected geocentric Sun and Moon and first-order annual aberration. TDB is approximated by TT.
   calculate(A): the same search with Astronomy Engine alone (VSOP87 and Brown's lunar theory). It is kept only to
   show why the analytic engine is unsuitable at this date; its maximum falls about 45 minutes early. */
((root)=>{
  'use strict';
  const NASA_JD0=1507899.5, NASA_SECONDS=19*3600+28*60+50, NASA_GAMMA=0.3201;
  function calculate(A) {
    const event=A.SearchGlobalSolarEclipse(new Date('-000584-05-01T00:00:00Z'));
    const jdTT=2451545+event.peak.tt;
    const gregorianTT=new Date(Math.round((jdTT-2440587.5)*86400000)).toISOString();
    return {kind:event.kind,gregorianTT,jdTT,deltaT:(event.peak.tt-event.peak.ut)*86400,
      differenceSeconds:(jdTT-NASA_JD0)*86400-NASA_SECONDS};
  }
  const C_AUD=173.1446326846693, RE_AU=6378.137/149597870.7;
  const norm=v=>Math.hypot(v[0],v[1],v[2]);
  /** D: an initialised HeliosDE441. jdSeed: JD(TT) near the syzygy (default: the NASA instant). */
  async function de441(D,jdSeed) {
    const seed=jdSeed||NASA_JD0+NASA_SECONDS/86400;
    await D.ensureSpan(seed,1);
    const app=(v,jd)=>{const e1=D.earth(jd+0.005),e0=D.earth(jd-0.005),k=norm(v)/C_AUD/0.01;
      return [v[0]+(e1[0]-e0[0])*k,v[1]+(e1[1]-e0[1])*k,v[2]+(e1[2]-e0[2])*k];};
    function gamma(jd) { // distance of the Earth's centre from the axis through the Moon parallel to Moon→Sun, in Earth radii
      const s=app(D.geo('Sun',jd),jd),m=app(D.geo('Moon',jd),jd),d=[s[0]-m[0],s[1]-m[1],s[2]-m[2]],n=norm(d),u=d.map(x=>x/n);
      const p=m[0]*u[0]+m[1]*u[1]+m[2]*u[2];
      return norm([m[0]-p*u[0],m[1]-p*u[1],m[2]-p*u[2]])/RE_AU;
    }
    const g=(Math.sqrt(5)-1)/2; let a=seed-0.25,b=seed+0.25,c=b-g*(b-a),d=a+g*(b-a),fc=gamma(c),fd=gamma(d);
    for(let i=0;i<80;i++){if(fc<fd){b=d;d=c;fd=fc;c=b-g*(b-a);fc=gamma(c)}else{a=c;c=d;fc=fd;d=a+g*(b-a);fd=gamma(d)}}
    const jdTT=(a+b)/2, s=Math.round((jdTT-NASA_JD0)*86400);
    const pad=n=>String(n).padStart(2,'0');
    return {jdTT,gamma:gamma(jdTT),nasaGamma:NASA_GAMMA,
      clockTT:[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(pad).join(':'),
      differenceSeconds:(jdTT-NASA_JD0)*86400-NASA_SECONDS};
  }
  calculate.de441=de441;
  if(typeof module!=='undefined'&&module.exports){module.exports=calculate;return}
  const button=document.getElementById('thalesRun'),output=document.getElementById('thalesOutput');
  if(!button||!output) return;
  const spanish=document.documentElement.lang==='es';
  const num=(x,n)=>spanish?x.toFixed(n).replace('.',','):x.toFixed(n);
  const signed=x=>(x>0?'+':x<0?'−':'')+Math.abs(x);
  button.onclick=async()=>{
    output.textContent=spanish?'Cargando DE441…':'Loading DE441…';
    try {
      const e=calculate(root.Astronomy);
      if(e.kind!=='total'||!e.gregorianTT.startsWith('-000584-05-22')) throw Error('Unexpected event');
      const D=root.HeliosDE441; if(!D) throw Error('DE441 not loaded');
      if(!D.manifest) await D.init({base:'data/de441/'});
      const r=await de441(D);
      output.textContent=(spanish?'Máximo global con DE441 · ':'Global maximum with DE441 · ')+r.clockTT+' TT · JD '+r.jdTT.toFixed(6)+
        ' TT · γ = '+num(r.gamma,4)+' · HELIOS − NASA = '+signed(Math.round(r.differenceSeconds))+' s · '+
        (spanish?'Astronomy Engine (ilustración): ':'Astronomy Engine (illustration): ')+e.gregorianTT.slice(14,22)+' TT, '+signed(Math.round(e.differenceSeconds))+' s';
    } catch {
      output.textContent=spanish?'No se pudo identificar el eclipse.':'The eclipse could not be identified.';
    }
  };
})(globalThis);

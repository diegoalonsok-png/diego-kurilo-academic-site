/* Compare only the global event, in dynamical time, never a local circumstance. */
((root)=>{
  'use strict';
  function calculate(A) {
    const event=A.SearchGlobalSolarEclipse(new Date('-000584-05-01T00:00:00Z'));
    const jdTT=2451545+event.peak.tt;
    const gregorianTT=new Date(Math.round((jdTT-2440587.5)*86400000)).toISOString();
    const archiveSeconds=19*3600+28*60+50;
    return {kind:event.kind,gregorianTT,jdTT,deltaT:(event.peak.tt-event.peak.ut)*86400,
      differenceSeconds:(jdTT-1507899.5)*86400-archiveSeconds};
  }
  if(typeof module!=='undefined'&&module.exports){module.exports=calculate;return}
  const button=document.getElementById('thalesRun'),output=document.getElementById('thalesOutput');
  if(!button||!output) return;
  const spanish=document.documentElement.lang==='es';
  button.onclick=()=>{
    try {
      const e=calculate(root.Astronomy);
      if(e.kind!=='total'||!e.gregorianTT.startsWith('-000584-05-22')) throw Error('Unexpected event');
      const delta=Math.round(e.differenceSeconds);
      output.textContent=(spanish?'Máximo global · ':'Global maximum · ')+
        e.gregorianTT.slice(14,22)+' TT · JD '+e.jdTT.toFixed(6)+' TT · ΔT ≈ '+Math.round(e.deltaT)+' s · HELIOS − NASA = '+delta+' s';
    } catch {
      output.textContent=spanish?'No se pudo identificar el eclipse.':'The eclipse could not be identified.';
    }
  };
})(globalThis);

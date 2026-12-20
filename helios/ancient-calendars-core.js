/* Calendar arithmetic and Sirius at dawn. Dates use astronomical years internally.
   No universal civil epoch is assumed for Egypt or Mesopotamia. */
(function (root) {
  'use strict';
  const SYNODIC = 29.530589, TROPICAL = 365.24219;
  const sites = {
    heliopolis: [30.1294, 31.3075], memphis: [29.85, 31.25], thebes: [25.72, 32.61], elephantine: [24.09, 32.89],
    illahun: [29.24, 30.97], alexandria: [31.20, 29.92]
  };
  // HIP 32349, in the native units of data/star-astrometry.json. Pin this one
  // record so that the page also works offline without the entire atlas.
  const sirius = [101.28854105,-16.71314306,1991.25,-546.01,-1223.07,379.21,-5.5,'HL'];
  const months = ['Nīsannu','Ayyāru','Sīmannu','Duʾūzu','Ābu','Ulūlū','Tašrītu',
                  'Araḫsamna','Kisilīmu','Ṭebētu','Šabāṭu','Addāru'];
  function integer(n,lo,hi) {
    if (!Number.isInteger(n) || n<lo || n>hi) throw RangeError('Calendar range');
    return n;
  }
  function egypt(ordinal,leap=false) {
    if (typeof leap !== 'boolean') throw TypeError('Year type');
    const i=integer(ordinal,1,leap?366:365)-1;
    return {ordinal,season:Math.floor(i/120),month:i<360?1+Math.floor(i/30)%4:null,
      day:i<360?1+i%30:1+i-360,decade:i<360?1+Math.floor(i%30/10):null};
  }
  function ordinal(season,month,day,leap=false) {
    integer(season,0,3);
    if (typeof leap !== 'boolean') throw TypeError('Year type');
    if (season===3) {
      if (month!==null) throw RangeError('Outside regular months');
      return 360+integer(day,1,leap?6:5);
    }
    return 120*season+30*(integer(month,1,4)-1)+integer(day,1,30);
  }
  // Conventional cycle position reckoned from year 1 of Nabonassar, as in
  // R. H. van Gent's table. The pattern is not retrojected onto earlier years.
  function babylon(year) {
    integer(year,1,19);
    const sequence=months.slice(),extra=year===17?6:[3,6,8,11,14,19].includes(year)?12:0;
    if (extra) sequence.splice(extra,0,months[extra-1]+' II');
    return {year,extra,sequence,meanDays:sequence.length*SYNODIC};
  }
  function drift(years) {
    integer(years,0,1460);
    return {julian:years*.25,tropical:years*(TROPICAL-365)};
  }
  function astroYear(year,era) {
    if (era==='bce') return 1-integer(year,1,3000);
    if (era==='ce') return integer(year,1,300);
    throw RangeError('Era');
  }
  // Rising branch of the daily track. Find the time at which the apparent
  // stellar altitude reaches h, then evaluate the geometric solar centre.
  function rising(A,H,year,site,h=2) {
    integer(year,-2999,300); integer(h,2,3);
    if (!Object.hasOwn(sites,site)) throw RangeError('Site');
    const [lat,lon]=sites[site],obs=new A.Observer(lat,lon,0);
    const jd0=H.jdFromCalendar(year,6,1,'julian'), cache=new Map();
    function morning(index) {
      if (cache.has(index)) return cache.get(index);
      const local=jd0+index,ut0=local-lon/360-2451545;
      function star(hours) {
        const time=A.MakeTime(ut0+hours/24),p=H.starOfDate(A,sirius,time);
        return A.Horizon(time,obs,p.ra,p.dec,'normal');
      }
      let lo=0, hi=10;
      if (!(star(lo).altitude<h && star(hi).altitude>h)) throw Error('Rising outside bracket');
      for(let i=0;i<18;i++) {
        const mid=(lo+hi)/2;
        if(star(mid).altitude<h) lo=mid; else hi=mid;
      }
      const hour=(lo+hi)/2, t=A.MakeTime(ut0+hour/24);
      const sun=H.eqjToDate(t,A.Equator('Sun',t,obs,false,true).vec);
      const alt=A.Horizon(t,obs,sun.ra,sun.dec).altitude;
      const c=H.calendarFromJd(local), az=star(hour).azimuth;
      if(!Number.isFinite(alt+az)) throw Error('Ephemeris unavailable');
      const row={year,site,lat,lon,h,month:c.month,day:c.day,hour,az,alt,
        jdUT:t.ut+2451545,jdTT:t.tt+2451545,deltaT:(t.tt-t.ut)*86400};
      cache.set(index,row);
      return row;
    }
    // In the supported Nile valley and date range the Sun is progressively
    // lower at Sirius rise from June to August. Check adjacent days explicitly.
    return [6,7,8,9].map(depression=>{
      let left=0,right=91;
      if (morning(left).alt<=-depression || morning(right).alt> -depression)
        throw Error('No seasonal crossing');
      while(right-left>1) {
        const mid=Math.floor((left+right)/2);
        if(morning(mid).alt<=-depression)right=mid;else left=mid;
      }
      return {...morning(right),depression,previousAlt:morning(left).alt};
    });
  }
  // Integral Julian day numbers label the dates at noon. Return the year
  // containing the chosen heliacal rising, including before either epoch.
  function yearWindow(jdn,model) {
    integer(jdn,600000,2700000);
    let start=jdn,days=365;
    if(model==='civil') start=1448638+365*Math.floor((jdn-1448638)/365);
    else if(model==='alex'){
      const newYear=n=>1825030+365*n+Math.floor((n+1)/4);
      let n=Math.floor((jdn-1825030)/365.25);
      if(newYear(n)>jdn)n--;
      if(newYear(n+1)<=jdn)n++;
      start=newYear(n);
      days=newYear(n+1)-start;
    } else if(model!=='sothic') throw RangeError('Year model');
    return {start,days,rise:jdn-start+1};
  }
  function daily(A,win,day,site) {
    integer(day,1,win.days);
    if(!Object.hasOwn(sites,site)) throw RangeError('Site');
    const [lat,lon]=sites[site],obs=new A.Observer(lat,lon,0);
    const jdn=win.start+day-1,jdUT=jdn-lon/360;
    const t=A.MakeTime(jdUT-2451545),sun=A.Equator('Sun',t,obs,true,true);
    const altitude=A.Horizon(t,obs,sun.ra,sun.dec).altitude;
    return {jdn,jdUT,altitude,phase:A.MoonPhase(t),fraction:A.Illumination('Moon',t).phase_fraction};
  }
  // Inverse Julian calendar valid independently of the 1582 cutover.
  function julianDate(jdn){
    const c=integer(jdn,600000,2700000)+32082;
    const d=Math.floor((4*c+3)/1461),e=c-Math.floor(1461*d/4),m=Math.floor((5*e+2)/153);
    return {year:d-4800+Math.floor(m/10),month:m+3-12*Math.floor(m/10),
      day:e-Math.floor((153*m+2)/5)+1};
  }
  function copticYear(year){
    const n=integer(year,1583,2500)-284;
    return yearWindow(1825030+365*n+Math.floor((n+1)/4),'alex');
  }
  // 1 Thoth, Nabonassar 1 = JDN 1448638. Explicit year synchronisms
  // only. A BCE year by itself does not identify an Egyptian civil year.
  function decreeDate(r){
    if(r.kind!=='event'||r.d!=='pt'||r.reg!==9)return null;
    const n=r.ref==='can'&&r.bce===238&&r.month===5&&r.day===17?510:
      r.ref==='ros'&&r.bce===196&&r.month===6&&r.day===18?552:null;
    if(!n)return null;
    const jdn=1448638+365*(n-1)+30*(r.month-1)+r.day-1;
    const g=new Date((jdn-2440588)*86400000);
    return {jdn,n,julian:julianDate(jdn),gregorian:{year:g.getUTCFullYear(),month:g.getUTCMonth()+1,day:g.getUTCDate()}};
  }
  const api={decreeDate,julianDate,copticYear,yearWindow,daily,SYNODIC,TROPICAL,sites,sirius,egypt,ordinal,babylon,drift,astroYear,rising};
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.HeliosAncient=api;
})(globalThis);

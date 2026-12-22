/* HELIOS astrometry core · v1.0 (2026-12-16)
   ICRS → apparent place of date for the atlas stars and planets.
   - Stellar space motion: rigorous linear motion of the barycentric position vector
     (proper motion, parallax, radial velocity), as in SOFA/ERFA iauStarpm without light-time terms.
   - Annual parallax and annual aberration (first-order Lorentz form, as in iauAb without deflection).
   - Precession: Vondrák, Capitaine & Wallace (2011, 2012) long-term model, with IERS 2010 frame bias
     (port of iauLtpb; valid ±200 000 yr, a few arcseconds over the historical period).
   - Nutation: IAU 2000B, all 77 luni-solar terms + fixed planetary offsets
     (McCarthy & Luzum 2003; port of iauNut00b).
   - Time: UTC→UT1 from IERS finals2000A (1973 → end of predictions); outside that span
     the input is UT and TT−UT follows Morrison and others (2021) through helios-deltat.js; σ(ΔT) after Morrison & Stephenson (2004).
   Validated against pyerfa 2.0.1.5 (see helios/tests/astrometry-erfa.json). */
(function(root){'use strict';
const AS=Math.PI/648000,D2R=Math.PI/180,TURNAS=1296000,DJ00=2451545,DJC=36525,AU_KM=149597870.7,C_AU_D=173.1446326846693;
const KM_S_AU_YR=86400*365.25/AU_KM;
const NUT=[[0,0,0,0,1,-172064161,-174666,33386,92052331,9086,15377],[0,0,2,-2,2,-13170906,-1675,-13696,5730336,-3015,-4587],[0,0,2,0,2,-2276413,-234,2796,978459,-485,1374],[0,0,0,0,2,2074554,207,-698,-897492,470,-291],[0,1,0,0,0,1475877,-3633,11817,73871,-184,-1924],[0,1,2,-2,2,-516821,1226,-524,224386,-677,-174],[1,0,0,0,0,711159,73,-872,-6750,0,358],[0,0,2,0,1,-387298,-367,380,200728,18,318],[1,0,2,0,2,-301461,-36,816,129025,-63,367],[0,-1,2,-2,2,215829,-494,111,-95929,299,132],[0,0,2,-2,1,128227,137,181,-68982,-9,39],[-1,0,2,0,2,123457,11,19,-53311,32,-4],[-1,0,0,2,0,156994,10,-168,-1235,0,82],[1,0,0,0,1,63110,63,27,-33228,0,-9],[-1,0,0,0,1,-57976,-63,-189,31429,0,-75],[-1,0,2,2,2,-59641,-11,149,25543,-11,66],[1,0,2,0,1,-51613,-42,129,26366,0,78],[-2,0,2,0,1,45893,50,31,-24236,-10,20],[0,0,0,2,0,63384,11,-150,-1220,0,29],[0,0,2,2,2,-38571,-1,158,16452,-11,68],[0,-2,2,-2,2,32481,0,0,-13870,0,0],[-2,0,0,2,0,-47722,0,-18,477,0,-25],[2,0,2,0,2,-31046,-1,131,13238,-11,59],[1,0,2,-2,2,28593,0,-1,-12338,10,-3],[-1,0,2,0,1,20441,21,10,-10758,0,-3],[2,0,0,0,0,29243,0,-74,-609,0,13],[0,0,2,0,0,25887,0,-66,-550,0,11],[0,1,0,0,1,-14053,-25,79,8551,-2,-45],[-1,0,0,2,1,15164,10,11,-8001,0,-1],[0,2,2,-2,2,-15794,72,-16,6850,-42,-5],[0,0,-2,2,0,21783,0,13,-167,0,13],[1,0,0,-2,1,-12873,-10,-37,6953,0,-14],[0,-1,0,0,1,-12654,11,63,6415,0,26],[-1,0,2,2,1,-10204,0,25,5222,0,15],[0,2,0,0,0,16707,-85,-10,168,-1,10],[1,0,2,2,2,-7691,0,44,3268,0,19],[-2,0,2,0,0,-11024,0,-14,104,0,2],[0,1,2,0,2,7566,-21,-11,-3250,0,-5],[0,0,2,2,1,-6637,-11,25,3353,0,14],[0,-1,2,0,2,-7141,21,8,3070,0,4],[0,0,0,2,1,-6302,-11,2,3272,0,4],[1,0,2,-2,1,5800,10,2,-3045,0,-1],[2,0,2,-2,2,6443,0,-7,-2768,0,-4],[-2,0,0,2,1,-5774,-11,-15,3041,0,-5],[2,0,2,0,1,-5350,0,21,2695,0,12],[0,-1,2,-2,1,-4752,-11,-3,2719,0,-3],[0,0,0,-2,1,-4940,-11,-21,2720,0,-9],[-1,-1,0,2,0,7350,0,-8,-51,0,4],[2,0,0,-2,1,4065,0,6,-2206,0,1],[1,0,0,2,0,6579,0,-24,-199,0,2],[0,1,2,-2,1,3579,0,5,-1900,0,1],[1,-1,0,0,0,4725,0,-6,-41,0,3],[-2,0,2,0,2,-3075,0,-2,1313,0,-1],[3,0,2,0,2,-2904,0,15,1233,0,7],[0,-1,0,2,0,4348,0,-10,-81,0,2],[1,-1,2,0,2,-2878,0,8,1232,0,4],[0,0,0,1,0,-4230,0,5,-20,0,-2],[-1,-1,2,2,2,-2819,0,7,1207,0,3],[-1,0,2,0,0,-4056,0,5,40,0,-2],[0,-1,2,2,2,-2647,0,11,1129,0,5],[-2,0,0,0,1,-2294,0,-10,1266,0,-4],[1,1,2,0,2,2481,0,-7,-1062,0,-3],[2,0,0,0,1,2179,0,-2,-1129,0,-2],[-1,1,0,1,0,3276,0,1,-9,0,0],[1,1,0,0,0,-3389,0,5,35,0,-2],[1,0,2,0,0,3339,0,-13,-107,0,1],[-1,0,2,-2,1,-1987,0,-6,1073,0,-2],[1,0,0,0,2,-1981,0,0,854,0,0],[-1,0,0,1,0,4026,0,-353,-553,0,-139],[0,0,2,1,2,1660,0,-5,-710,0,-2],[-1,0,2,4,2,-1521,0,9,647,0,4],[-1,1,0,1,1,1314,0,0,-700,0,0],[0,-2,2,-2,1,-1283,0,0,672,0,0],[1,0,2,2,1,-1331,0,8,663,0,4],[-2,0,2,2,2,1383,0,-2,-594,0,-2],[-1,0,0,0,2,1405,0,4,-610,0,2],[1,1,2,-2,2,1290,0,0,-556,0,0]];
const ECL_POL=[[5851.607687,-0.1189000,-0.00028913,0.000000101],[-1600.886300,1.1689818,-0.00000020,-0.000000437]];
const ECL_PER=[[708.15,-5486.751211,-684.661560,667.666730,-5523.863691],[2309.00,-17.127623,2446.283880,-2354.886252,-549.747450],[1620.00,-617.517403,399.671049,-428.152441,-310.998056],[492.20,413.442940,-356.652376,376.202861,421.535876],[1183.00,78.614193,-186.387003,184.778874,-36.776172],[622.00,-180.732815,-316.800070,335.321713,-145.278396],[882.00,-87.676083,198.296701,-185.138669,-34.744450],[547.00,46.140315,101.135679,-120.972830,22.885731]];
const EQU_POL=[[5453.282155,0.4252841,-0.00037173,-0.000000152],[-73750.930350,-0.7675452,-0.00018725,0.000000231]];
const EQU_PER=[[256.75,-819.940624,75004.344875,81491.287984,1558.515853],[708.15,-8444.676815,624.033993,787.163481,7774.939698],[274.20,2600.009459,1251.136893,1251.296102,-2219.534038],[241.45,2755.175630,-1102.212834,-1257.950837,-2523.969396],[2309.00,-167.659835,-2660.664980,-2966.799730,247.850422],[492.20,871.855056,699.291817,639.744522,-846.485643],[396.10,44.769698,153.167220,131.600209,-1393.124055],[288.90,-512.313065,-950.865637,-445.040117,368.526116],[231.10,-819.415595,499.754645,584.522874,749.045012],[1610.00,-538.071099,-145.188210,-89.756563,444.704518],[620.00,-189.793622,558.116553,524.429630,235.934465],[157.87,-402.922932,-23.923029,-13.549067,374.049623],[220.30,179.516345,-165.405086,-210.157124,-171.330180],[1200.00,-9.814756,9.344131,-44.919798,-22.899655]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>Math.hypot(a[0],a[1],a[2]),unit=a=>{const n=norm(a);return [a[0]/n,a[1]/n,a[2]/n]};
const mxv=(m,v)=>[dot(m[0],v),dot(m[1],v),dot(m[2],v)],mxm=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
const rx=p=>{const c=Math.cos(p),s=Math.sin(p);return [[1,0,0],[0,c,s],[0,-s,c]]},rz=p=>{const c=Math.cos(p),s=Math.sin(p);return [[c,s,0],[-s,c,0],[0,0,1]]};
function ltpecl(epj){const t=(epj-2000)/100,w=2*Math.PI*t;let p=0,q=0;for(const r of ECL_PER){const a=w/r[0],s=Math.sin(a),c=Math.cos(a);p+=c*r[1]+s*r[3];q+=c*r[2]+s*r[4]}let k=1;for(let i=0;i<4;i++){p+=ECL_POL[0][i]*k;q+=ECL_POL[1][i]*k;k*=t}p*=AS;q*=AS;const ww=Math.sqrt(Math.max(0,1-p*p-q*q)),e0=84381.406*AS,s=Math.sin(e0),c=Math.cos(e0);return [p,-q*c-ww*s,-q*s+ww*c]}
function ltpequ(epj){const t=(epj-2000)/100,w=2*Math.PI*t;let x=0,y=0;for(const r of EQU_PER){const a=w/r[0],s=Math.sin(a),c=Math.cos(a);x+=c*r[1]+s*r[3];y+=c*r[2]+s*r[4]}let k=1;for(let i=0;i<4;i++){x+=EQU_POL[0][i]*k;y+=EQU_POL[1][i]*k;k*=t}x*=AS;y*=AS;return [x,y,Math.sqrt(Math.max(0,1-x*x-y*y))]}
function ltp(epj){const pe=ltpequ(epj),pc=ltpecl(epj),eqx=unit(cross(pe,pc)),v=cross(pe,eqx);return [eqx,v,pe]}
function ltpb(epj){const dx=-0.016617*AS,de=-0.0068192*AS,dr=-0.0146*AS,rp=ltp(epj);return rp.map(r=>[r[0]-r[1]*dr+r[2]*dx,r[0]*dr+r[1]+r[2]*de,-r[0]*dx-r[1]*de+r[2]])}
function obliquity(epj){return Math.acos(Math.max(-1,Math.min(1,dot(ltpequ(epj),ltpecl(epj)))))}
function nut00b(jdtt){const t=(jdtt-DJ00)/DJC,f=(a,b)=>((a+b*t)%TURNAS)*AS,el=f(485868.249036,1717915923.2178),elp=f(1287104.79305,129596581.0481),F=f(335779.526232,1739527262.8478),D=f(1072260.70369,1602961601.2090),om=f(450160.398036,-6962890.5431);let dp=0,de=0;for(let i=NUT.length-1;i>=0;i--){const x=NUT[i],arg=(x[0]*el+x[1]*elp+x[2]*F+x[3]*D+x[4]*om)%(2*Math.PI),s=Math.sin(arg),c=Math.cos(arg);dp+=(x[5]+x[6]*t)*s+x[7]*c;de+=(x[8]+x[9]*t)*c+x[10]*s}const U=AS/1e7;return {dpsi:dp*U-0.135e-3*AS,deps:de*U+0.388e-3*AS}}
function nutationMatrix(epsa,dpsi,deps){return mxm(rx(-(epsa+deps)),mxm(rz(-dpsi),rx(epsa)))}
function julianEpoch(jdtt){return 2000+(jdtt-DJ00)/365.25}
/* Bias-precession-nutation matrix ICRS → true equator and equinox of date. */
function bpn(jdtt){const epj=julianEpoch(jdtt),n=nut00b(jdtt);return mxm(nutationMatrix(obliquity(epj),n.dpsi,n.deps),ltpb(epj))}
/* Barycentric position (AU) of a star at epoch epj from a catalogue record. */
function starVector(rec,epj){const [ra,dec,ep0,pmra,pmdec,plx,rv]=rec,a=ra*D2R,d=dec*D2R,ca=Math.cos(a),sa=Math.sin(a),cd=Math.cos(d),sd=Math.sin(d),u=[cd*ca,cd*sa,sd],east=[-sa,ca,0],north=[-sd*ca,-sd*sa,cd],par=plx>0.1?plx:0.1,dist=648000/Math.PI*1000/par,mas=AS/1000,dt=epj-ep0,vr=(rv||0)*KM_S_AU_YR;return u.map((x,i)=>x*dist+dt*(dist*mas*(pmra*east[i]+pmdec*north[i])+vr*x))}
/* Apparent geocentric direction (ICRS axes): space motion, annual parallax, aberration. earth={pos,vel} barycentric AU, AU/day. */
function apparentICRS(rec,epj,earth){const p=starVector(rec,epj),q=earth?[p[0]-earth.pos[0],p[1]-earth.pos[1],p[2]-earth.pos[2]]:p,u=unit(q);return earth?aberrate(u,earth.vel):u}
function aberrate(u,vel){const v=vel.map(x=>x/C_AU_D),v2=dot(v,v),bm1=Math.sqrt(1-v2),pdv=dot(u,v),w1=1+pdv/(1+bm1),w2=1+pdv;return unit(u.map((x,i)=>(bm1*x+w1*v[i])/w2))}
/* ---- Time scales ---- */
let iers=null;
function setIERS(d){iers=d&&Array.isArray(d.ut1_tai)?d:null}
function mjdFromMs(ms){return ms/86400000+40587}
function taiUtc(mjd){if(!iers)return null;let v=null;for(const [m,s] of iers.leapSeconds)if(m<=mjd)v=s;return v}
function ut1Tai(mjd){if(!iers)return null;const k=(mjd-iers.mjd0)/iers.step;if(k<0||k>iers.ut1_tai.length-1)return null;const i=Math.floor(k),f=k-i,a=iers.ut1_tai[i],b=iers.ut1_tai[Math.min(i+1,iers.ut1_tai.length-1)];return a+(b-a)*f}
/* UT1 − UTC in seconds for a civil UTC instant, or null when outside the IERS table. */
function dut1(ms){const m=mjdFromMs(ms),a=ut1Tai(m),l=taiUtc(m);return a==null||l==null?null:a+l}
/* Delta T = TT − UT1 (s) for engine "ut" (days since J2000 UT1). */
function deltaT(ut,fallback){const mjd=ut+51544.5,a=ut1Tai(mjd);if(a!=null)return 32.184-a;const fb=fallback(ut);if(iers&&mjd>iers.endMJD){const end=32.184-iers.ut1_tai[iers.ut1_tai.length-1],w=Math.min(1,(mjd-iers.endMJD)/730);return end*(1-w)+fb*w}return fb}
function deltaTSigma(year){if(year>=1973)return 0.0002;if(year>=1900)return 0.1;if(year>=1800)return 1;if(year>=1700)return 5;if(year>=1600)return 20;const t=(year-1820)/100;return Math.max(20,0.8*t*t)}
/* Install the IERS-based Delta T into Astronomy Engine and return a UTC→AstroTime helper. */
function install(A){if(!A||!A.SetDeltaTFunction)return null;const fb=A.DeltaT_Helios||A.DeltaT_EspenakMeeus;A.SetDeltaTFunction(ut=>deltaT(ut,fb));return {time:date=>{const ms=+date,d=dut1(ms);return {time:A.MakeTime(new Date(ms+(d||0)*1000)),dut1:d,scale:d==null?'UT':'UTC+IERS'}}}}
/* Full apparent place of date for a catalogue star: returns {ra (h), dec (deg)} of date. */
function starOfDate(A,rec,time){const jdtt=time.tt+DJ00,epj=julianEpoch(jdtt),st=A.BaryState(A.Body.Earth,time),earth={pos:[st.x,st.y,st.z],vel:[st.vx,st.vy,st.vz]},u=mxv(bpn(jdtt),apparentICRS(rec,epj,earth));return toRaDec(u)}
function toRaDec(u){return {ra:((Math.atan2(u[1],u[0])/D2R+360)%360)/15,dec:Math.asin(Math.max(-1,Math.min(1,u[2]/norm(u))))/D2R}}
/* Engine J2000 (EQJ) vector → equator of date with HELIOS long-term BPN. */
function eqjToDate(time,vec){const u=mxv(bpn(time.tt+DJ00),[vec.x,vec.y,vec.z]);return toRaDec(u)}
/* ---- Calendars (astronomical year numbering: 0 = 1 BCE, −1 = 2 BCE) ----
   Julian calendar before 1582-10-15, Gregorian from then on (convention of JPL Horizons and the
   Explanatory Supplement). Algorithms: Meeus (1998), ch. 7. */
function jdFromCalendar(y,m,d,cal){let Y=y,M=m;if(M<=2){Y-=1;M+=12}const greg=cal?cal==='gregorian':(y>1582||y===1582&&(m>10||m===10&&d>=15));const A=Math.floor(Y/100),B=greg?2-A+Math.floor(A/4):0;return Math.floor(365.25*(Y+4716))+Math.floor(30.6001*(M+1))+d+B-1524.5}
function calendarFromJd(jd){const Z=Math.floor(jd+0.5),F=jd+0.5-Z;let A=Z;if(Z>=2299161){const al=Math.floor((Z-1867216.25)/36524.25);A=Z+1+al-Math.floor(al/4)}const B=A+1524,C=Math.floor((B-122.1)/365.25),D=Math.floor(365.25*C),E=Math.floor((B-D)/30.6001),day=B-D-Math.floor(30.6001*E)+F,month=E<14?E-1:E-13,year=month>2?C-4716:C-4715;return {year,month,day:Math.floor(day),fraction:day-Math.floor(day),calendar:Z>=2299161?'gregorian':'julian'}}
function msFromJd(jd){return (jd-2440587.5)*86400000}
function jdFromMs(ms){return ms/86400000+2440587.5}
function yearLabel(y){return y<=0?(1-y)+' a. C.':y+' d. C.'}
/* For pages that pass civil UTC directly to Astronomy Engine as "UT": makes TT exact (TT − UTC from
   leap seconds) inside the IERS span; Earth rotation then carries the |UT1 − UTC| ≤ 0.9 s offset, reported by dut1(). */
function installUTC(A){if(!A||!A.SetDeltaTFunction)return false;const fb=A.DeltaT_Helios||A.DeltaT_EspenakMeeus;A.SetDeltaTFunction(ut=>{const ms=(ut+10957.5)*86400000,l=taiUtc(mjdFromMs(ms)),a=ut1Tai(mjdFromMs(ms));return a!=null&&l!=null?32.184+l:deltaT(ut,fb)});return true}
/* Propagate atlas records to a Julian epoch: barycentric ICRS direction {ra (deg), dec (deg)} (no annual parallax/aberration). */
function catalogPlace(rec,epj){const v=starVector(rec,epj),n=norm(v);return {ra:(Math.atan2(v[1],v[0])/D2R+360)%360,dec:Math.asin(v[2]/n)/D2R}}
const api={installUTC,catalogPlace,jdFromCalendar,calendarFromJd,msFromJd,jdFromMs,yearLabel,ltp,ltpb,ltpecl,ltpequ,obliquity,nut00b,nutationMatrix,bpn,julianEpoch,starVector,apparentICRS,aberrate,setIERS,dut1,deltaT,deltaTSigma,install,starOfDate,eqjToDate,toRaDec,mxv,version:'1.0.0'};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosAstrometry=api;
})(typeof window!=='undefined'?window:globalThis);

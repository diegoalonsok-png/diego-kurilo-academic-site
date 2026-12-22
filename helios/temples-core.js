/* HELIOS · orientation of Egyptian temples: horizon geometry for the Sun and Sirius at the epoch of construction.
   Declinations come from the HELIOS long-term precession and obliquity (Vondrák et al. 2011); refraction from Bennett (1982).
   Azimuths are measured from inside the temple looking out, from true north through east. */
'use strict';
(function(root){
const R=Math.PI/180,norm=x=>((x%360)+360)%360,diff=(a,b)=>((a-b+540)%360)-180;
// Hipparcos 2007 records: ra, dec (deg, ICRS), epoch, pmRA*, pmDec (mas/yr), parallax (mas), radial velocity (km/s)
const SIRIUS=[101.28854105,-16.71314306,1991.25,-546.01,-1223.07,379.21,-5.5];
// Mean altitude of a level horizon point after refraction (Bennett 1982), in degrees
const refraction=h=>1/Math.tan((h+7.31/(h+4.4))*R)/60;
const trueAltitude=h=>h-refraction(h);
function azimuth(dec,lat,hTrue,setting){const c=(Math.sin(dec*R)-Math.sin(lat*R)*Math.sin(hTrue*R))/(Math.cos(lat*R)*Math.cos(hTrue*R));if(Math.abs(c)>1)return null;const a=Math.acos(c)/R;return setting?360-a:a}
function declination(az,lat,hTrue){return Math.asin(Math.sin(lat*R)*Math.sin(hTrue*R)+Math.cos(lat*R)*Math.cos(hTrue*R)*Math.cos(az*R))/R}
const jd=y=>2451545+(y-2000)*365.25;
function obliquity(H,y){return H.obliquity(H.julianEpoch(jd(y)))/R}
function siriusDec(H,y){const p=H.catalogPlace(SIRIUS,y),u=[Math.cos(p.dec*R)*Math.cos(p.ra*R),Math.cos(p.dec*R)*Math.sin(p.ra*R),Math.sin(p.dec*R)];return Math.asin(H.mxv(H.ltpb(y),u)[2])/R}
const SUN_LIMB={first:-16/60,center:0,full:16/60}; // altitude of the solar centre relative to the horizon point: first gleam, half disc, full disc
const VIS=5; // apparent altitude (deg) by which Sirius is easily seen at heliacal rising (4–5° in Shaltout and Belmonte 2005)
function targets(H,y,lat,h,limb='center'){const e=obliquity(H,y),s=siriusDec(H,y),ht=trueAltitude(h),hs=ht+SUN_LIMB[limb],hv=trueAltitude(Math.max(h,VIS)),out=[];
 for(const set of [false,true]){
  out.push({key:'ws',set,dec:-e,az:azimuth(-e,lat,hs,set)},{key:'eq',set,dec:0,az:azimuth(0,lat,hs,set)},{key:'ss',set,dec:e,az:azimuth(e,lat,hs,set)});
  const a=azimuth(s,lat,ht,set),b=azimuth(s,lat,hv,set);out.push({key:'sirius',set,dec:s,az:a,az2:b})}
 return out}
// Angular distance from the axis to a target; Sirius counts as a band between the horizon and VIS.
function separation(az,t){if(t.az==null)return null;if(t.az2==null)return diff(az,t.az);const lo=Math.min(t.az,t.az2),hi=Math.max(t.az,t.az2);return az<lo?az-lo:az>hi?az-hi:0}
function assess(H,T,opt={}){const y=opt.year??T.year,list=targets(H,y,T.lat,T.h,opt.limb).map(t=>({...t,sep:separation(T.az,t)})).filter(t=>t.sep!=null).sort((a,b)=>Math.abs(a.sep)-Math.abs(b.sep));
 const best=list[0],d=Math.abs(best.sep),sig=T.sig||.5;return {list,best,level:d<=2*sig?'match':d<=4*sig?'near':'none',decl:declination(T.az,T.lat,trueAltitude(T.h))}}
// Share of all directions lying within the tolerance of any of the eight targets.
function chance(H,T,tol){const n=3600,l=targets(H,T.year,T.lat,T.h);let k=0;for(let i=0;i<n;i++)if(l.some(t=>{const s=separation(i/10,t);return s!=null&&Math.abs(s)<=tol}))k++;return k/n}
/* Days on which the centre of the Sun crosses the horizon on the axis. sunDec(jdn) must return the declination of date (deg) at local sunrise/sunset. */
function sunDays(sunDec,jdn0,target,n=366){const out=[];let a=sunDec(jdn0)-target;for(let j=jdn0+1;j<=jdn0+n;j++){const b=sunDec(j)-target;if(a*b<=0&&a!==b)out.push(Math.abs(a)<Math.abs(b)?j-1:j);a=b}return out}
/* Azimuths measured at Heliopolis (Gabolde and Laisney 2024): axis, method. */
const HELIOPOLIS=[['Obelisco de Senusret I, eje','Obelisk of Senusret I, axis',107.639,'s'],['Base moderna del obelisco','Modern base of the obelisk',106.989,'s'],['Eje del templo al norte del obelisco, corregido (Horner)','Temple axis north of the obelisk, corrected (Horner)',107.004,'g'],['Eje del templo al sur del obelisco (Hekekyan)','Temple axis south of the obelisk (Hekekyan)',109.591,'g'],['Muro de caliza al oeste del obelisco','Limestone wall west of the obelisk',105.205,'p'],['Tramo hallado en 2017, área 211','Segment found in 2017, Area 211',106.50,'s'],['Muro sur del Reino Nuevo','New Kingdom south wall',107.003,'s'],['Muro sur de Época Baja','Late Period south wall',106.518,'s'],['Muro norte, sector oriental','Northern wall, eastern part',108.726,'g']];
/* Survey: a = azimuth, h = apparent horizon altitude, as published. year = astronomical year adopted for the main building phase. */
const S1='SB05',GL='GL24';
const TEMPLES=[
['karnak-w',['Karnak, Amón-Ra (puerta oeste)','Karnak, Amun-Re (west gate)'],['Dinastías XII–XIX','Dynasties XII–XIX'],-1964,25.72,32.66,296.75,3.5,S1],
['karnak-e',['Karnak, Amón-Ra (eje hacia el este)','Karnak, Amun-Re (axis to the east)'],['Dinastías XII–XVIII','Dynasties XII–XVIII'],-1964,25.72,32.66,116.75,0,S1],
['karnak-re',['Karnak, templo oriental de Ra-Horajty','Karnak, eastern temple of Re-Horakhty'],['Dinastía XIX','Dynasty XIX'],-1250,25.72,32.66,116.75,0,S1],
['karnak-khonsu',['Karnak, Jonsu','Karnak, Khonsu'],['Dinastías XX–XXI','Dynasties XX–XXI'],-1150,25.72,32.66,208.5,0,S1],
['karnak-ptah',['Karnak, Ptah','Karnak, Ptah'],['Dinastía XVIII','Dynasty XVIII'],-1450,25.72,32.66,304.5,3,S1],
['karnak-montu',['Karnak, Montu','Karnak, Montu'],['Dinastía XVIII','Dynasty XVIII'],-1370,25.72,32.66,27,0,S1],
['karnak-mut',['Karnak, Mut','Karnak, Mut'],['Dinastía XVIII','Dynasty XVIII'],-1370,25.71,32.66,18,2,S1],
['heliopolis',['Heliópolis, Ra-Atum','Heliopolis, Re-Atum'],['Dinastía XII, Senusret I','Dynasty XII, Senusret I'],-1935,30.129,31.308,107,.19,GL,.67],
['luxor',['Luxor, columnata','Luxor, colonnade'],['Dinastía XVIII','Dynasty XVIII'],-1370,25.70,32.64,35.5,3.5,S1],
['luxor-r2',['Luxor, patio de Ramsés II','Luxor, court of Ramesses II'],['Dinastía XIX','Dynasty XIX'],-1260,25.70,32.64,42.5,0,S1],
['thoth-hill-a',['Colina de Thot, santuario arcaico','Thoth Hill, archaic shrine'],['Época arcaica','Early Dynastic'],-3000,25.76,32.62,119.5,-.5,S1],
['thoth-hill',['Colina de Thot, Horus','Thoth Hill, Horus'],['Dinastía XI','Dynasty XI'],-2000,25.76,32.62,117,-.5,S1],
['mentuhotep',['Deir el-Bahari, Mentuhotep II','Deir el-Bahari, Mentuhotep II'],['Dinastía XI','Dynasty XI'],-2030,25.73,32.60,118.25,0,S1],
['hatshepsut',['Deir el-Bahari, Hatshepsut','Deir el-Bahari, Hatshepsut'],['Dinastía XVIII','Dynasty XVIII'],-1469,25.73,32.60,115.5,0,S1],
['memnon',['Kom el-Hettan, Amenhotep III','Kom el-Hettan, Amenhotep III'],['Dinastía XVIII','Dynasty XVIII'],-1370,25.72,32.61,117,0,S1],
['ramesseum',['Rameseo','Ramesseum'],['Dinastía XIX','Dynasty XIX'],-1265,25.73,32.63,131.5,0,S1],
['medinet-habu',['Medinet Habu, Ramsés III','Medinet Habu, Ramesses III'],['Dinastía XX','Dynasty XX'],-1170,25.72,32.60,137.5,0,S1],
['medinet-amun',['Medinet Habu, templo pequeño de Amón','Medinet Habu, small temple of Amun'],['Dinastía XVIII','Dynasty XVIII'],-1460,25.72,32.60,143,0,S1],
['medamud',['Medamud, Montu','Medamud, Montu'],['Ptolemaico','Ptolemaic'],-150,25.75,32.70,283,2.5,S1],
['abydos',['Abidos, Seti I','Abydos, Seti I'],['Dinastía XIX','Dynasty XIX'],-1285,26.18,31.92,36,0,S1],
['dendera',['Dendera, Hathor','Dendera, Hathor'],['Ptolemaico, 54 a. C.','Ptolemaic, 54 BCE'],-53,26.14,32.68,18,1,S1],
['dendera-isis',['Dendera, Isis (eje nuevo)','Dendera, Isis (new axis)'],['Ptolemaico y romano','Ptolemaic and Roman'],-53,26.14,32.68,108,0,S1],
['dendera-isis-old',['Dendera, Isis (eje antiguo)','Dendera, Isis (old axis)'],['Dinastía XXX','Dynasty XXX'],-370,26.14,32.68,112,3,S1],
['edfu',['Edfu, Horus','Edfu, Horus'],['Ptolemaico','Ptolemaic'],-236,24.98,32.87,181.75,0,S1],
['edfu-old',['Edfu, pilono ramésida','Edfu, Ramesside pylon'],['Dinastía XIX','Dynasty XIX'],-1200,24.98,32.87,92,1.5,S1],
['esna',['Esna, Jnum','Esna, Khnum'],['Ptolemaico y romano','Ptolemaic and Roman'],-150,25.31,32.57,56,0,S1],
['kom-ombo',['Kom Ombo, Sobek y Haroeris','Kom Ombo, Sobek and Haroeris'],['Ptolemaico','Ptolemaic'],-150,24.45,32.93,223,0,S1],
['satet',['Elefantina, Satet','Elephantine, Satet'],['Dinastía XVIII','Dynasty XVIII'],-1460,24.10,32.89,118.25,2,S1],
['satet-pt',['Elefantina, Satet','Elephantine, Satet'],['Ptolemaico','Ptolemaic'],-150,24.10,32.89,114.5,2,S1],
['philae',['Filé, Isis','Philae, Isis'],['Ptolemaico','Ptolemaic'],-270,24.02,32.88,201.5,6,S1],
['kalabsha',['Kalabsha, Mandulis','Kalabsha, Mandulis'],['Romano','Roman'],-20,23.56,32.86,104.5,0,S1],
['abu-simbel',['Abu Simbel, templo mayor','Abu Simbel, Great Temple'],['Dinastía XIX','Dynasty XIX'],-1255,22.34,31.62,100.5,.75,S1],
['abu-simbel-re',['Abu Simbel, capilla de Ra-Horajty','Abu Simbel, chapel of Re-Horakhty'],['Dinastía XIX','Dynasty XIX'],-1255,22.34,31.62,116.5,.75,S1],
['abu-simbel-n',['Abu Simbel, Nefertari','Abu Simbel, Nefertari'],['Dinastía XIX','Dynasty XIX'],-1255,22.34,31.62,142.5,.75,S1],
['amarna-great',['Amarna, Gran Templo de Atón (hacia el este)','Amarna, Great Temple of the Aten (to the east)'],['Dinastía XVIII','Dynasty XVIII'],-1345,27.65,30.90,102.75,0,'SBF07'],
['amarna-small',['Amarna, Pequeño Templo de Atón (hacia el este)','Amarna, Small Temple of the Aten (to the east)'],['Dinastía XVIII','Dynasty XVIII'],-1345,27.645,30.896,103.25,0,'SBF07']
].map(r=>({id:r[0],name:r[1],period:r[2],year:r[3],lat:r[4],lon:r[5],az:r[6],h:r[7],src:r[8],sig:r[9]||.5}));
const api={HELIOPOLIS,SIRIUS,VIS,SUN_LIMB,TEMPLES,norm,diff,refraction,trueAltitude,azimuth,declination,obliquity,siriusDec,targets,separation,assess,chance,sunDays,jd};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosTemples=api;
})(typeof self!=='undefined'?self:this);

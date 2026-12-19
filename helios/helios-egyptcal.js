/* HELIOS · egyptcal (JavaScript port of tools/egyptcal/calendars.py and canon.py).
   Julian Day Numbers of the civil day; astronomical years (1 BCE = 0). Egyptian civil calendar in the
   era of Nabonassar (1 Thoth year 1 = JDN 1448638, 26 Feb 747 BCE Julian); Alexandrian calendar in the
   era of Diocletian (1 Thoth year 1 = JDN 1825030, 29 Aug 284 CE), valid from 1 Thoth = 29 Aug 25 BCE;
   Ptolemy's Royal Canon. tests/egyptcal.test.cjs checks this file against the Python reference. */
(function(root){'use strict';
const NAB=1448638,DIO=1825030,ALEX=1712533;
const SEAS=['ꜣḫt','prt','šmw'],MONTHS=['Thoth','Phaophi','Athyr','Choiak','Tybi','Mechir','Phamenoth','Pharmouthi','Pachon','Payni','Epiphi','Mesore'];
const YR='\u{131B3}\u{133CF}\u{133E4}',MOON='\u{131F9}',SUN='\u{131F3}',SG=['\u{131B7}','\u{13250}\u{1308B}\u{133CF}','\u{13219}\u{13171}'];
const U=['','\u{133FA}','\u{133FB}','\u{133FC}','\u{133FD}','\u{133FE}','\u{133FF}','\u{13400}','\u{13401}','\u{13402}'],MS=['','\u{13404}','\u{13405}','\u{13406}','\u{13407}'],TEN='\u{13386}',HUN='\u{1336B}';
const fd=(a,b)=>Math.floor(a/b);
const int=(...x)=>{for(const v of x)if(!Number.isInteger(v))throw TypeError('integer expected')};
function julianFromJdn(j){int(j);const c=j+32082,d=fd(4*c+3,1461),e=c-fd(1461*d,4),m=fd(5*e+2,153);return [d-4800+fd(m,10),m+3-12*fd(m,10),e-fd(153*m+2,5)+1]}
function jdnFromJulian(y,m,d){int(y,m,d);if(m<1||m>12||d<1||d>31)throw RangeError('date out of range');const a=fd(14-m,12),Y=y+4800-a,M=m+12*a-3,j=d+fd(153*M+2,5)+365*Y+fd(Y,4)-32083;const r=julianFromJdn(j);if(r[0]!==y||r[1]!==m||r[2]!==d)throw RangeError('no such Julian date');return j}
function gregorianFromJdn(j){int(j);const a=j+32044,b=fd(4*a+3,146097),c=a-fd(146097*b,4),d=fd(4*c+3,1461),e=c-fd(1461*d,4),m=fd(5*e+2,153);return [100*b+d-4800+fd(m,10),m+3-12*fd(m,10),e-fd(153*m+2,5)+1]}
function jdnFromGregorian(y,m,d){int(y,m,d);if(m<1||m>12||d<1||d>31)throw RangeError('date out of range');const a=fd(14-m,12),Y=y+4800-a,M=m+12*a-3,j=d+fd(153*M+2,5)+365*Y+fd(Y,4)-fd(Y,100)+fd(Y,400)-32045;const r=gregorianFromJdn(j);if(r[0]!==y||r[1]!==m||r[2]!==d)throw RangeError('no such Gregorian date');return j}
function civilFromJdn(j){int(j);const k=j-NAB,y=fd(k,365),doy=k-365*y;return {nabonassar:y+1,month:fd(doy,30)+1,day:doy%30+1}}
function jdnFromCivil(n,m,d){int(n,m,d);if(m<1||m>13||d<1||d>(m===13?5:30))throw RangeError('civil date out of range');return NAB+365*(n-1)+30*(m-1)+d-1}
function jdnFromAlexandrian(y,m,d){int(y,m,d);const lim=m===13?((((y%4)+4)%4)===3?6:5):30;if(m<1||m>13||d<1||d>lim)throw RangeError('Alexandrian date out of range');return DIO-1+365*(y-1)+fd(y,4)+30*(m-1)+d}
function alexandrianFromJdn(j){int(j);const y=fd(4*(j-DIO)+1463,1461),doy=j-jdnFromAlexandrian(y,1,1);return [y,fd(doy,30)+1,doy%30+1]}
function numeral(n){int(n);if(n<1||n>999)throw RangeError('numeral out of range');return HUN.repeat(fd(n,100))+TEN.repeat(fd(n,10)%10)+U[n%10]}
function civilText(c,reg){if(c.month===13)return {conventional:'epag. '+c.day,translit:(reg?'ḥsbt '+reg+' ':'')+'ḥryw-rnpt '+c.day,glyphs:reg?YR+numeral(reg):''};
 const s=fd(c.month-1,4),mi=(c.month-1)%4+1;return {season:s,inSeason:mi,conventional:['I','II','III','IV'][mi-1]+' '+SEAS[s]+' '+c.day,translit:(reg?'ḥsbt '+reg+' ':'')+'ꜣbd '+mi+' '+SEAS[s]+' sw '+c.day,glyphs:(reg?YR+numeral(reg)+' ':'')+MOON+MS[mi]+SG[s]+' '+SUN+numeral(c.day),monthName:MONTHS[c.month-1]}}
const CANON=[['Nabonassaros','Babylon',14],['Nadios','Babylon',2],['Chinzer and Poros','Babylon',5],['Iloulaios','Babylon',5],['Mardokempados','Babylon',12],['Arkeanos','Babylon',5],['First interregnum','Babylon',2],['Bilibos','Babylon',3],['Aparanadios','Babylon',6],['Rhegebelos','Babylon',1],['Mesesimordakos','Babylon',4],['Second interregnum','Babylon',8],['Asaradinos','Assyria/Babylon',13],['Saosdouchinos','Babylon',20],['Kineladanos','Babylon',22],['Nabopolassaros','Babylon',21],['Nabokolassaros','Babylon',43],['Illoaroudamos','Babylon',2],['Nerigasolassaros','Babylon',4],['Nabonadios','Babylon',17],['Kyros','Persia',9],['Kambyses','Persia',8],['Dareios I','Persia',36],['Xerxes','Persia',21],['Artaxerxes I','Persia',41],['Dareios II','Persia',19],['Artaxerxes II','Persia',46],['Ochos','Persia',21],['Arogos','Persia',2],['Dareios III','Persia',4],['Alexandros','Macedon',8],['Philippos','Macedon',7],['Alexandros II','Macedon',12],['Ptolemaios Lagou','Ptolemaic',20],['Ptolemaios Philadelphos','Ptolemaic',38],['Ptolemaios Euergetes','Ptolemaic',25],['Ptolemaios Philopator','Ptolemaic',17],['Ptolemaios Epiphanes','Ptolemaic',24],['Ptolemaios Philometor','Ptolemaic',35],['Ptolemaios Euergetes II','Ptolemaic',29],['Ptolemaios Soter','Ptolemaic',36],['Ptolemaios Neos Dionysos','Ptolemaic',29],['Kleopatra','Ptolemaic',22],['Augustus','Rome',43],['Tiberius','Rome',22],['Gaius','Rome',4],['Claudius','Rome',14],['Nero','Rome',14],['Vespasianus','Rome',10],['Titus','Rome',3],['Domitianus','Rome',15],['Nerva','Rome',1],['Traianus','Rome',19],['Hadrianus','Rome',21],['Antoninus','Rome',23]];
const REIGNS=[];{let n=1;for(const [k,r,y] of CANON){REIGNS.push({king:k,realm:r,first:n,last:n+y-1});n+=y}}
function canonYear(n){const r=REIGNS.find(x=>n>=x.first&&n<=x.last);return r?{...r,year:n-r.first+1}:null}
function nabonassarOf(king,year){const r=REIGNS.find(x=>x.king===king);if(!r)throw RangeError('king');if(year<1||year>r.last-r.first+1)throw RangeError('year outside the reign in the Canon');return r.first+year-1}
function describe(j){const c=civilFromJdn(j),o={jdn:j,julian:julianFromJdn(j),gregorian:gregorianFromJdn(j),civil:{...c,...civilText(c)}};const k=canonYear(c.nabonassar);if(k)o.canon=k;if(j>=ALEX)o.alexandrian=alexandrianFromJdn(j);return o}

// Lunar part (port of tools/egyptcal/lunar.py): true new moons after Meeus ch. 49 with the cubic correction
// fitted to JPL DE441 (rms 1.8 min), ΔT after Espenak and Meeus (2006), local civil days by longitude.
const SYN=29.530588861,CYC_D=9125,CYC_M=309,R=Math.PI/180;
function deltaT(y){let u,t;if(y<-500){u=(y-1820)/100;return -20+32*u*u}
 if(y<500){u=y/100;return 10583.6-1014.41*u+33.78311*u**2-5.952053*u**3-0.1798452*u**4+0.022174192*u**5+0.0090316521*u**6}
 if(y<1600){u=(y-1000)/100;return 1574.2-556.01*u+71.23472*u**2+0.319781*u**3-0.8503463*u**4-0.005050998*u**5+0.0083572073*u**6}
 if(y<1700){t=y-1600;return 120-0.9808*t-0.01532*t**2+t**3/7129}
 if(y<1800){t=y-1700;return 8.83+0.1603*t-0.0059285*t**2+0.00013336*t**3-t**4/1174000}
 if(y<1860){t=y-1800;return 13.72-0.332447*t+0.0068612*t**2+0.0041116*t**3-0.00037436*t**4+0.0000121272*t**5-0.0000001699*t**6+0.000000000875*t**7}
 if(y<1900){t=y-1860;return 7.62+0.5737*t-0.251754*t**2+0.01680668*t**3-0.0004473624*t**4+t**5/233174}
 if(y<1920){t=y-1900;return -2.79+1.494119*t-0.0598939*t**2+0.0061966*t**3-0.000197*t**4}
 if(y<1941){t=y-1920;return 21.20+0.84493*t-0.076100*t**2+0.0020936*t**3}
 if(y<1961){t=y-1950;return 29.07+0.407*t-t**2/233+t**3/2547}
 if(y<1986){t=y-1975;return 45.45+1.067*t-t**2/260-t**3/718}
 if(y<2005){t=y-2000;return 63.86+0.3345*t-0.060374*t**2+0.0017275*t**3+0.000651814*t**4+0.00002373599*t**5}
 if(y<2050){t=y-2000;return 62.92+0.32217*t+0.005589*t**2}
 u=(y-1820)/100;return y<2150?-20+32*u*u-0.5628*(2150-y):-20+32*u*u}
const deltaTSigma=y=>{const t=(y-1820)/100;return 0.8*t*t};
const AA=[[299.77,0.107408,0.000325],[251.88,0.016321,0.000165],[251.83,26.651886,0.000164],[349.42,36.412478,0.000126],[84.66,18.206239,0.000110],[141.74,53.303771,0.000062],[207.14,2.453732,0.000060],[154.84,7.306860,0.000056],[34.52,27.261239,0.000047],[207.19,0.121824,0.000042],[291.34,1.844379,0.000040],[161.72,24.198154,0.000037],[239.56,25.513099,0.000035],[331.55,3.592518,0.000023]];
const FIT=[-0.00013136,0.00063518,-0.00634046,0.02100237];
function newMoonJDE(k){const T=k/1236.85,s=Math.sin;let jde=2451550.09766+SYN*k+0.00015437*T**2-0.000000150*T**3+0.00000000073*T**4;
 const E=1-0.002516*T-0.0000074*T**2,M=R*(2.5534+29.10535670*k-0.0000014*T**2-0.00000011*T**3),Mp=R*(201.5643+385.81693528*k+0.0107582*T**2+0.00001238*T**3-0.000000058*T**4),
 F=R*(160.7108+390.67050284*k-0.0016118*T**2-0.00000227*T**3+0.000000011*T**4),Om=R*(124.7746-1.56375588*k+0.0020672*T**2+0.00000215*T**3);
 const c=-0.40720*s(Mp)+0.17241*E*s(M)+0.01608*s(2*Mp)+0.01039*s(2*F)+0.00739*E*s(Mp-M)-0.00514*E*s(Mp+M)+0.00208*E*E*s(2*M)-0.00111*s(Mp-2*F)-0.00057*s(Mp+2*F)+0.00056*E*s(2*Mp+M)-0.00042*s(3*Mp)+0.00042*E*s(M+2*F)+0.00038*E*s(M-2*F)-0.00024*E*s(2*Mp-M)-0.00017*s(Om)-0.00007*s(Mp+2*M)+0.00004*s(2*Mp-2*F)+0.00004*s(3*M)+0.00003*s(Mp+M-2*F)+0.00003*s(2*Mp+2*F)-0.00003*s(Mp+M+2*F)+0.00003*s(Mp-M+2*F)-0.00002*s(Mp-M-2*F)-0.00002*s(3*Mp+M)+0.00002*s(4*Mp);
 let a=0;AA.forEach(([a0,a1,w],i)=>{a+=w*s(R*(a0+a1*k-(i===0?0.009173*T*T:0)))});
 const corr=(((FIT[0]*T+FIT[1])*T+FIT[2])*T+FIT[3])/1440;return jde+c+a+corr}
const yearOf=jd=>2000+(jd-2451545)/365.25;
const newMoonUT=k=>{const j=newMoonJDE(k);return j-deltaT(yearOf(j))/86400};
const lunationNear=jd=>Math.round((jd-2451550.09766)/SYN);
function localDay(ut,lon){const t=ut+0.5+lon/360,d=Math.floor(t);return [d,(t-d)*24]}
function conjunctionBefore(jdn,lon=31.25){const k0=lunationNear(jdn);for(let k=k0+2;k>=k0-2;k--){const ut=newMoonUT(k),[d,h]=localDay(ut,lon);if(d<=jdn)return {k,jdUT:ut,day:d,hour:h,sigmaHours:deltaTSigma(yearOf(ut))/3600}}throw Error('no conjunction')}
function lunarDay(jdn,lon=31.25){const c=conjunctionBefore(jdn,lon);return [jdn-c.day+1,c]}
const cycleShift=k=>newMoonUT(k+CYC_M)-newMoonUT(k)-CYC_D;
const api={NAB,DIO,ALEX,MONTHS,SEAS,REIGNS,julianFromJdn,jdnFromJulian,gregorianFromJdn,jdnFromGregorian,civilFromJdn,jdnFromCivil,alexandrianFromJdn,jdnFromAlexandrian,numeral,civilText,canonYear,nabonassarOf,describe,deltaT,deltaTSigma,newMoonJDE,newMoonUT,lunationNear,localDay,conjunctionBefore,lunarDay,cycleShift,CYCLE:{days:CYC_D,months:CYC_M,synodic:SYN}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosEgyptCal=api;
})(globalThis);

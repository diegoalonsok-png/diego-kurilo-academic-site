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
const api={NAB,DIO,ALEX,MONTHS,SEAS,REIGNS,julianFromJdn,jdnFromJulian,gregorianFromJdn,jdnFromGregorian,civilFromJdn,jdnFromCivil,alexandrianFromJdn,jdnFromAlexandrian,numeral,civilText,canonYear,nabonassarOf,describe};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.HeliosEgyptCal=api;
})(globalThis);

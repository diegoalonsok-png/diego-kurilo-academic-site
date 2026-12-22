'use strict';
/* HELIOS · one table of dates for every entry: modern (proleptic Gregorian), Julian, Egyptian civil seen from Heliopolis and,
   for the Achaemenid kings, Babylonian with the Old Persian month name. A reign known only by its years is anchored to
   1 Thoth of those years. That day is the civil New Year, never presented as the day of accession or death. */
window.HeliosRoyalDates=function({K,EC,P,L,es,esc,skyA,yrsE}){

 const C=window.HeliosRoyalCalendar,HEL=[30.13,31.31];
 const ES='ene feb mar abr may jun jul ago sep oct nov dic'.split(' '),EN='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 const full=([y,m,d])=>d+' '+(es?ES:EN)[m-1]+' '+yrsE(y);
 const MES=['Thot','Faofi','Athyr','Joiak','Tybi','Mejir','Famenot','Farmuti','Pajón','Payni','Epifi','Mesore'];
 const bce=v=>v+L(' a. C.',' BCE');
 // Occurrence of a civil month and day inside a Julian year.
 const within=(b,m,d)=>{const first=EC.jdnFromJulian(1-b,1,1),n=EC.civilFromJdn(first).nabonassar,j=EC.jdnFromCivil(n,m,d);return j>=first?j:EC.jdnFromCivil(n+1,m,d)};
 const thoth=b=>within(b,1,1);
 const dynasty=d=>P.dynasties.find(x=>x.d===d);
 const RYH={'14':[1805,1650],'16':[1649,1582],'abydos':[1650,1600]};
 function bounds(k){
  if(k.from)return {a:k.from,b:k.to,kind:'reign'};
  if(k.est)return {a:k.est[0],b:k.est[1],kind:'estimate'};
  const D=dynasty(k.d);
  if(RYH[k.d])return {a:RYH[k.d][0],b:RYH[k.d][1],kind:'ryholt'};
  if(k.d==='17')return {a:1580,b:1540,kind:'dynasty'};
  if(D&&D.from)return {a:D.from,b:D.to,kind:'dynasty'};
  if(k.d==='0')return {a:3000,b:0,kind:'before'};
  return k.d==='pt'?{a:145,b:144,kind:'met'}:null;
 }
 const civil=j=>{const c=EC.describe(j).civil;return '<i>'+esc(c.conventional)+'</i><br><small>'+c.day+' '+esc((es?MES[c.month-1]:c.monthName)||L('epagómeno','epagomenal'))+'</small>'};
 const T=es?['Año','Moderno (gregoriano)','Egipcio · Heliópolis','Juliano','Cielo']:['Year','Modern (Gregorian)','Egyptian · Heliopolis','Julian','Sky'];
 const row=(k,what,modern,j,note='',scenario='custom')=>{
  const o=EC.describe(j);
  return '<tr><th scope="row">'+what+'</th><td data-l="'+T[0]+'"><span><b>'+modern+'</b></span></td><td data-l="'+T[1]+'">'+full(o.gregorian)+'</td><td data-l="'+T[2]+'">'+'<span>'+civil(j)+'</span></td><td data-l="'+T[3]+'">'+full(o.julian)+'</td><td data-l="'+T[4]+'">'+
   skyA(j,21,...HEL,L('Ver','View'),scenario,true,k)+'</td></tr>'+(note?'<tr class="rd-n"><td colspan="6">'+note+'</td></tr>':'');
 };
 function table(k){
  if(!C)return '';
  const t=bounds(k),key=C.key(k);if(!t)return '';
  const group=t.kind==='dynasty'||t.kind==='ryholt',rows=[];
  const [first,last]=group?[L('Desde','From'),L('Hasta','To')]:[L('Inicio','Start'),L('Fin','End')];
  if(t.a)rows.push(row(k,first,'c. '+bce(t.a),thoth(t.a),'',t.kind==='reign'?'reign':'period'));
  if(t.b&&t.b!==t.a)rows.push(row(k,last,'c. '+bce(t.b),thoth(t.b),'',t.kind==='reign'?'reign':'period'));
  const acc=C.accessions[key];
  if(acc){const j=within(k.from,...acc);rows.push(row(k,L('Ascenso','Accession'),L('día egipcio','Egyptian day'),j,
   L('El mes y el día egipcios proceden de los documentos (cf. Hornung, Krauss y Warburton 2006). El año es el de la cronología de esta ficha.','The Egyptian month and day come from the documents (cf. Hornung, Krauss and Warburton 2006). The year is that of the chronology in this entry.')))}
  const y1=C.persianYearOne[key];
  if(y1){const j=C.nisan(EC,y1);rows.push(row(k,L('Año 1 persa','Persian year 1'),'1 Nisannu<br><small>'+C.persian[0]+' · '+bce(y1)+'</small>',j,
   L('Cómputo babilónico que usó la administración persa, con el nombre persa antiguo del mes. Fecha calculada por el primer creciente en Babilonia, con un margen de un día.','Babylonian reckoning used by the Persian administration, with the Old Persian name of the month. Date calculated from the first crescent at Babylon, within one day.')+
   (key==='27|Cambyses'?' '+L('En Egipto reina desde 525 a. C.','He reigned in Egypt from 525 BCE.'):key==='31|Artaxerxes III Ochus'?' '+L('En Egipto reina desde 343 o 342 a. C.','He reigned in Egypt from 343 or 342 BCE.'):'')))}
  const src={reign:L('Años del reinado según la fuente de la ficha.','Reign years after the source of this entry.'),
   estimate:L('Años estimados. ','Estimated years. ')+'<a href="'+K.refs.est[1]+'">'+esc(K.refs.est[0])+'</a>.',
   dynasty:L('Este rey no tiene años propios en las fuentes reunidas. Se da el intervalo de su dinastía (Hornung, Krauss y Warburton 2006).','No individual years survive for this king in the sources collected. The range is that of the dynasty (Hornung, Krauss and Warburton 2006).'),
   ryholt:L('Este rey no tiene años propios en las fuentes reunidas. Se da el intervalo de su grupo según Ryholt (1997).','No individual years survive for this king in the sources collected. The range is that of the group after Ryholt (1997).'),
   before:L('Anterior a la dinastía I. El año 3000 a. C. es solo una referencia para comparar calendarios.','Earlier than Dynasty I. The year 3000 BCE is only a reference for comparing calendars.'),
   met:L('Años que recoge el Met; su reinado propio se discute.','Years listed by the Met; an independent reign is disputed.')}[t.kind];
  return '<div class="rd"><table><thead><tr><th></th>'+T.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
   rows.join('')+'</tbody></table><p>'+src+' '+L('El 1 de Thot es el Año Nuevo civil de cada año, no el día exacto en que empezó o terminó el reinado.','1 Thoth is the civil New Year of each year, not the exact day on which the reign began or ended.')+'</p></div>';
 }
 // One line for the short list and the CSV.
 function line(k){const t=bounds(k);if(!t||!(t.a||t.b))return ['','',''];const j=thoth(t.a||t.b),o=EC.describe(j);return [full(o.gregorian),o.civil.conventional,C?.persianYearOne[C.key(k)]?full(EC.gregorianFromJdn(C.nisan(EC,C.persianYearOne[C.key(k)]))):'']}
 return {table,line,bounds};
};

/* Historical years in this file: negative BCE, positive CE, no year zero.
 * Only convert to astronomical years at the Julian calendar boundary.
 * A life date is never inferred from the catalogue's regnal interval. */
(function (root, factory) {
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.HeliosRoyalCalendar=api;
})(typeof window==='undefined'?globalThis:window,function(){
 'use strict';
 const liv='https://www.livius.org/articles/person/';
 const iran='https://www.iranicaonline.org/articles/';
 const museum='https://egyptianmuseum.org/explore/new-kingdom-';
 const pelusium=iran+'cambyses-opers/cambyses-ii-cambyses-ii/';
 const db='https://www.livius.org/sources/content/behistun-persian-text/behistun-t-07';
 const regnal=iran+'egypt-i/';
 const sources={pelusium,db,regnal};
 const key=k=>k.d+'|'+k.name;
 function groups(rows){
  const out=new Map();
  for(const k of rows){
   if(!out.has(k.d))out.set(k.d,{names:new Set(),reigns:0});
   const g=out.get(k.d);g.reigns++;g.names.add(k.name);
  }
  return out;
 }
 function date(y,m=0,d=0,kind='year',es='',en=''){return {y,m,d,kind,es,en}}
 const bc=(y,m,d)=>date(-y,m,d,d?'day':m?'month':'year');
 const approx=y=>date(-y,0,0,'approx');
 const range=(y,m,d,es,en)=>date(-y,m,d,'range',es,en);
 const hypothesis=(y,m,d)=>date(-y,m,d,'proposed');
 const lives=Object.create(null);
 function add(id,birth,death,ref,deathRef){
  const source=x=>x.startsWith('https:')?x:liv+x+'/';
  lives[id]={birth,death,url:source(ref),deathURL:source(deathRef||ref)};
 }
 add('18|Thutmose III',approx(1482),bc(1425),museum+'ruler-thutmose-iii');
 add('18|Hatshepsut',approx(1507),bc(1458),museum+'ruler-hatshepsut');
 add('18|Amenhotep III',null,approx(1352),museum+'rulers-amenhotep-iii');
 add('18|Ajenatón / Akhenaten',null,approx(1336),museum+'ruler-amenhotep-iv');
 add('18|Tutankhamun',approx(1341),approx(1323),'https://www.slam.org/collection/constituents/32743/');
 add('19|Ramesses II',approx(1303),approx(1213),'https://www.nationalgeographic.com/culture/article/ramses-ii');
 add('20|Ramesses III',null,approx(1155),'https://doi.org/10.1136/bmj.e8268');
 add('25|Taharqo',null,bc(664),'necho-i');
 add('26|Necho I',null,bc(664),'necho-i');
 add('26|Psamtik I',null,bc(610),'psammetichus-i');
 add('26|Necho II',null,bc(595),'necho-ii');
 add('26|Psamtik II',null,bc(589),'psammetichus-ii');
 add('26|Apries',null,bc(567),'apries');
 add('26|Amasis',null,bc(526,12),'amasis');
 add('26|Psamtik III',null,approx(523),'psammetichus-iii');
 add('27|Cambyses',null,bc(522),regnal);
 add('27|Darius I',bc(550),bc(486,10),iran+'darius-iii/');
 add('27|Xerxes I',null,range(465,8,6,'4–8 ago 465','4–8 Aug 465'),'xerxes-i');
 add('27|Artaxerxes I',null,range(424,12,31,'tras el 24 dic 424 y antes del 7 ene 423','after 24 Dec 424 and before 7 Jan 423'),'artaxerxes-i-makrocheir');
 add('27|Darius II',null,range(404,4,2,'1–3 abr 404','1–3 Apr 404'),'darius-ii-nothus');
 add('31|Artaxerxes III Ochus',null,range(338,9,10,'26 ago–25 sep 338','26 Aug–25 Sep 338'),'artaxerxes-iii-ochus');
 add('31|Arses',null,range(336,7,15,'verano boreal de 336','northern summer 336'),'darius-iii-codomannus');
 add('31|Darius III Codoman',null,bc(330,7),'darius-iii-codomannus');
 add('mac|Alexander the Great',bc(356),hypothesis(323,6,11),'alexander-the-great','https://www.livius.org/sources/content/arrian/anabasis/the-death-of-alexander?level=1');
 add('mac|Philip Arrhidaeus',null,hypothesis(317,12,25),'https://www.livius.org/sources/content/diodorus/the-death-of-philip-arridaeus');
 add('mac|Alexander IV',bc(323),bc(310),'alexander-iv');
 const pt=(name,...args)=>add('pt|'+name,...args);
 pt('Ptolemy I Soter I',bc(367),bc(282),'ptolemy-i-soter');
 pt('Ptolemy II Philadelphos',bc(308),bc(246,1,28),'ptolemy-ii-philadelphus');
 pt('Arsinoe II',approx(316),bc(268),'arsinoe-ii');
 pt('Ptolemy III Euergetes I',bc(284),bc(222,2,5),'ptolemy-iii-euergetes');
 pt('Berenike II',range(269,7,1,'después de 270','after 270'),bc(221),'berenice-ii');
 pt('Ptolemy IV Philopator',range(245,7,1,'245 o 244','245 or 244'),range(204,8,1,'jul o ago 204','Jul or Aug 204'),'ptolemy-iv-philopator');
 pt('Ptolemy V Epiphanes',bc(210,10,9),bc(180),'ptolemy-v-epiphanes');
 pt('Cleopatra I',bc(204),range(176,4,15,'primavera boreal de 176','northern spring 176'),'cleopatra-i-syra');
 pt('Ptolemy VI Philometor',bc(186),bc(145,7),'ptolemy-vi-philometor');
 pt('Cleopatra II',approx(189),approx(115),'cleopatra-ii');
 pt('Ptolemy VIII Euergetes II',range(182,7,1,'182 o 181','182 or 181'),bc(116,6,28),'ptolemy-viii-physcon');
 pt('Cleopatra III',bc(160),bc(101,10,26),'cleopatra-iii');
 pt('Ptolemy IX Soter II',range(140,7,1,'140 o 139','140 or 139'),bc(81,12),'ptolemy-ix-soter');
 pt('Ptolemy X Alexander',null,range(88,12,15,'posiblemente dic 88','possibly Dec 88'),'ptolemy-x-alexander');
 pt('Cleopatra Berenice III',approx(120),bc(80),'berenice-iii');
 pt('Ptolemy XI Alexander',approx(105),bc(80),'ptolemy-xi-alexander');
 pt('Ptolemy XII',range(114,7,1,'después de 115','after 115'),range(51,3,1,'feb o mar 51','Feb or Mar 51'),'ptolemy-xii-auletes');
 pt('Berenice IV',approx(76),bc(55,7),'berenice-iv');
 pt('Cleopatra VII',range(69,1,1,'dic 70 o ene 69','Dec 70 or Jan 69'),hypothesis(30,8,12),'cleopatra-vii');
 pt('Ptolemy XIII',bc(61),bc(47,1,14),'ptolemy-xiii');
 pt('Ptolemy XIV',approx(59),range(44,8,1,'después del 26 jul 44','after 26 Jul 44'),'ptolemy-xiv');
 pt('Ptolemy XV Caesarion',hypothesis(47,6,23),bc(30),'ptolemy-xv-caesarion');
 // The text dates an Egyptian day. The absolute year used for projection
 // has its own source. These paired references must travel with each sky.
 add('12|Amenemhat I',null,approx(1952),'https://www.metmuseum.org/es/toah/hd/phar/hd_phar.htm');
 function nativeDay(id,reg,month,lo,hi,source,es,en){
  const t=lives[id].death;
  t.kind='egypt';
  t.civil={reg,month,lo,hi,source,es,en};
 }
 nativeDay('12|Amenemhat I',30,3,7,7,
  'https://sites.cs.st-andrews.ac.uk/people/mn31/egyptian/texts/corpus/pdf/Sinuhe.pdf#page=4',
  'El relato de Sinuhé sitúa la muerte en esta fecha. Es un testimonio literario. Solo para observar el cielo se adopta el último año de la cronología del Met.',
  'The Tale of Sinuhe places the death on this date. This is literary evidence. The final year in the Met chronology is adopted only to illustrate the sky.');
 nativeDay('18|Thutmose III',54,7,30,30,
  'https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Egypt-Libya/EgyptianRecords2-Breasted1906.pdf#page=263',
  'Inscripción de Amenemheb, edición de Breasted II, §592. El último día del tercer mes de Peret es el día 30. El año absoluto depende de la cronología elegida.',
  'Amenemheb inscription, Breasted II, §592. The final day of the third month of Peret is day 30. The absolute year depends on the chosen chronology.');
 nativeDay('19|Ramesses II',67,2,3,13,
  'https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Egypt-Libya/EgyptianChronology2-Tetley2014.pdf#page=260',
  'Intervalo propuesto por A. J. Peden para el ascenso de Merneptah (GM 140, 1994, p. 69), citado por Tetley. Se explora la sucesión con el año aproximado de la otra fuente. El día de la muerte sigue incierto.',
  'A. J. Peden’s proposed interval for Merneptah’s accession (GM 140, 1994, p. 69), cited by Tetley. We explore the succession using the approximate year from the other source. The death day remains uncertain.');
 nativeDay('20|Ramesses III',32,11,15,15,
  'https://www.cambridge.org/core/books/abs/cambridge-ancient-history/egypt-from-the-death-of-ramesses-iii-to-the-end-of-the-twentyfirst-dynasty/6F448BD8E6C53F2ECACBE46E38FB726C',
  'Cambridge Ancient History, cap. XXXV, indica el año 32, tercer mes de Shemu, día 15. El año de referencia sigue a Hawass y colaboradores (BMJ, 2012).',
  'Cambridge Ancient History, chapter XXXV, gives year 32, third month of Shemu, day 15. The year used here follows Hawass et al. (BMJ, 2012).');
 const rome=[
  ['Augustus','Augusto','Augustus',[-63,9,23],[14,8,19]],
  ['Tiberius','Tiberio','Tiberius',[-42,11,16],[37,3,16]],
  ['Gaius','Calígula','Caligula',[12,8,31],[41,1,24]],
  ['Claudius','Claudio','Claudius',[-10,8,1],[54,10,13]],
  ['Nero','Nerón','Nero',[37,12,15],[68,6,9]],
  ['Vespasianus','Vespasiano','Vespasian',[9,11,17],[79,6,23]],
  ['Titus','Tito','Titus',[39,12,30],[81,9,13]],
  ['Domitianus','Domiciano','Domitian',[51,10,24],[96,9,18]],
  ['Nerva','Nerva','Nerva',[30,11,30],[98,1,27]],
  ['Traianus','Trajano','Trajan',[53,9,18],[117,8,7]],
  ['Hadrianus','Adriano','Hadrian',[76,1,24],[138,7,10]],
  ['Antoninus','Antonino Pío','Antoninus Pius',[86,9,19],[161,3,7]]
 ].map(([king,es,en,b,d],i)=>({king,es,en,birth:date(...b,b[0]<0?'nominal':'day'),death:date(...d,i===8?'proposed':'day'),
  url:'https://www.livius.org/articles/misc/list-of-roman-emperors/'+(i<10?'':'list-of-roman-emperors-2/')}));
 // Reigns counted in Egypt. The first twelve belong to the Canon; the others carried a pharaonic titulary.
 const list='https://en.wikipedia.org/wiki/List_of_Roman_emperors';
 const spans=[[[-30,8,1],[14,8,19]],[[14,9,17],[37,3,16]],[[37,3,18],[41,1,24]],[[41,1,24],[54,10,13]],[[54,10,13],[68,6,9]],[[69,7,1],[79,6,23]],
  [[79,6,24],[81,9,13]],[[81,9,14],[96,9,18]],[[96,9,18],[98,1,27]],[[98,1,28],[117,8,7]],[[117,8,11],[138,7,10]],[[138,7,10],[161,3,7]]];
 const stamp=a=>!a?null:typeof a==='number'?date(a,0,0,'approx'):a[2]?date(...a,'day'):date(a[0],a[1],0,'month');
 rome.forEach((r,i)=>{r.accession=stamp(spans[i][0]);r.end=stamp(spans[i][1]);r.reignURL=list});
 const later=[
  ['Galba','Galba','Galba',[-3,12,24],[69,1,15],[68,6,8],[69,1,15]],
  ['Otho','Otón','Otho',[32,4,28],[69,4,16],[69,1,15],[69,4,16]],
  ['Lucius Verus','Lucio Vero','Lucius Verus',[130,12,15],[169,1],[161,3,7],[169,1]],
  ['Marcus Aurelius','Marco Aurelio','Marcus Aurelius',[121,4,26],[180,3,17],[161,3,7],[180,3,17]],
  ['Commodus','Cómodo','Commodus',[161,8,31],[192,12,31],[180,3,17],[192,12,31]],
  ['Septimius Severus','Septimio Severo','Septimius Severus',[145,4,11],[211,2,4],[193,4,9],[211,2,4]],
  ['Caracalla','Caracalla','Caracalla',[188,4,4],[217,4,8],[211,2,4],[217,4,8]],
  ['Geta','Geta','Geta',[189,3,7],[211,12,26],[211,2,4],[211,12,26]],
  ['Macrinus','Macrino','Macrinus',165,[218,6],[217,4,11],[218,6,8]],
  ['Diadumenianus','Diadumeniano','Diadumenian',[208,9,14],[218,6],[218,5],[218,6]],
  ['Philippus','Filipo el Árabe','Philip the Arab',204,[249,9],[244,2],[249,9]],
  ['Decius','Decio','Decius',195,[251,6],[249,9],[251,6]],
  ['Valerianus','Valeriano','Valerian',200,null,[253,9],[260,6]],
  ['Probus','Probo','Probus',[232,8,19],[282,9],[276,6],[282,9]],
  ['Diocletianus','Diocleciano','Diocletian',243,311,[284,11,20],[305,5,1]],
  ['Maximianus','Maximiano','Maximian',250,[310,7],[286,4,1],[305,5,1]],
  ['Galerius','Galerio','Galerius',258,[311,5],[305,5,1],[311,5]],
  ['Maximinus Daza','Maximino Daya','Maximinus Daza',270,[313,7],310,[313,7]]
 ].map(([king,es,en,b,d,a,e])=>({king,es,en,birth:stamp(b),death:stamp(d),accession:stamp(a),end:stamp(e),url:list,reignURL:list,later:true}));
 later[0].birth.kind='nominal';
 const emperors=[...rome,...later].sort((a,b)=>a.accession.y-b.accession.y||a.accession.m-b.accession.m||a.accession.d-b.accession.d);
 // Accession days that survive in the documents. Month counts from Thoth (1) to Mesore (12).
 const accessions={'18|Thutmose III':[9,4],'18|Amenhotep II':[4,1],'19|Ramesses II':[11,27],'20|Ramesses III':[9,26],'20|Ramesses IV':[11,15]};
 // First full year of the Achaemenid kings in the Babylonian reckoning (BCE).
 const persianYearOne={'27|Cambyses':529,'27|Darius I':521,'27|Xerxes I':485,'27|Artaxerxes I':464,'27|Darius II':423,
  '31|Artaxerxes III Ochus':358,'31|Arses':337,'31|Darius III Codoman':335};
 /* 1 Nisannu: day after the first evening on which the crescent can be seen at Babylon, taken as the second civil day
    after conjunction. Tested against the fifteen Elephantine papyri; it may differ from the ancient month by a day. */
 function nisan(EC,bce){
  const lo=EC.jdnFromJulian(1-bce,3,26);
  for(let k=EC.lunationNear(lo)-1;;k++){
   const [d,h]=EC.localDay(EC.newMoonUT(k),44.42),j=d+(h<1?1:2);
   if(j>=lo)return j;
  }
 }
 const persian='Adukanaiša Thûravâhara Thâigaciš Garmapada Turnabaziš Karbašiyaš Bâgayâdiš Markâsanaš Âçiyâdiya Anâmaka Samiyamaš Viyaxana'.split(' ');
 const aramaic='Nisan Iyyar Sivan Tammuz Ab Elul Tishri Marcheshvan Kislev Tebeth Shebat Adar'.split(' ');
 const astronomical=y=>y<0?y+1:y;
 function jdn(EC,t,chosenDay){
  const y=astronomical(t.y);
  if(!t.civil)return EC.jdnFromJulian(y,t.m||7,t.d||(t.m?15:1));
  const {month,lo,hi}=t.civil,d=chosenDay??Math.floor((hi+lo)/2);
  if(!Number.isInteger(d)||d<lo||d>hi)throw RangeError('Outside documented interval');
  const first=EC.jdnFromJulian(y,1,1);
  const n=EC.civilFromJdn(first).nabonassar;
  let j=EC.jdnFromCivil(n,month,d);
  if(j<first)j=EC.jdnFromCivil(n+1,month,d);
  if(EC.julianFromJdn(j)[0]!==y)throw RangeError('Unmatched civil day');
  return j;
 }
 function matches(EC,t,j){
  if(!t.civil)return jdn(EC,t)===j;
  const c=EC.civilFromJdn(j);
  return c.month===t.civil.month&&c.day>=t.civil.lo&&c.day<=t.civil.hi&&jdn(EC,t,c.day)===j;
 }
 const simulated=t=>!['day','proposed'].includes(t.kind);
 function pretty(t,lang){
  const es=lang==='es';
  if(!t)return es?'sin fecha en las fuentes reunidas':'undated in the sources collected';
  const era=t.y<0?(es?' a. C.':' BCE'):(es?' d. C.':' CE');
  if(t.civil){
   const {reg,month,lo,hi}=t.civil;
   const season=['ꜣḫt','prt','šmw'][Math.floor((month-1)/4)];
   const ordinal=['I','II','III','IV'][(month-1)%4];
   return (es?'año ':'year ')+reg+' · '+ordinal+' '+season+' '+lo+(hi>lo?'–'+hi+' ?':'')+
    (es?' · cielo hacia ':' · sky around ')+Math.abs(t.y)+era;
  }
  if(t.kind==='range')return t[lang]+era;
  const months=(es?'ene feb mar abr may jun jul ago sep oct nov dic':'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
  return (t.kind==='approx'?'c. ':'')+(t.d?t.d+' ':'')+(t.m?months[t.m-1]+' ':'')+Math.abs(t.y)+era+
   (t.kind==='proposed'?(es?' (propuesta)':' (proposed)'):t.kind==='nominal'?(es?' (nominal)':' (nominal)'):'');
 }
 // Inclusive Roman count. February 24 is the inserted bis sextum in this convention.
 function roman(y,m,d){
  const mon='Ian. Feb. Mart. Apr. Mai. Iun. Iul. Aug. Sept. Oct. Nov. Dec.'.split(' ');
  const nums='– I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX'.split(' ');
  const ides=[3,5,7,10].includes(m)?15:13,nones=ides-8;
  const leap=m===2&&y%4===0,days=[31,28,31,30,31,30,31,31,30,31,30,31][m-1];
  if(!Number.isInteger(d)||d<1||!days||d>days+(leap?1:0))throw RangeError('Roman day');
  const target=d===1?'Kal.':d<=nones?'Non.':d<=ides?'Id.':'Kal.';
  const count=d===1?1:d<=nones?nones-d+1:d<=ides?ides-d+1:days-d+2+(leap&&d>=25?1:0);
  return (count===1?'':count===2?'prid. ':'a.d. '+(leap&&d===24?'bis ':'')+nums[count]+' ')+target+' '+mon[d>ides?m%12:m-1]+' · '+(y+753)+' AUC';
 }
 const extra=[
  {id:'pelusium',keys:['26|Psamtik III','27|Cambyses'],source:pelusium,
   title:{es:'Invasión persa · batalla de Pelusio',en:'Persian invasion · Battle of Pelusium'},
   attested:{es:'Primavera boreal de 525 a. C. Cambises II derrota a Psamético III en el delta oriental.',en:'Northern spring 525 BCE. Cambyses II defeats Psamtik III in the eastern Delta.'},
   certainty_label:{es:'Día ilustrativo. Se eligió el 15 de mayo para explorar la estación. Se desconoce el día de la batalla.',en:'Illustrative day. May 15 samples the season. The day of the battle is unknown.'},
   sky:{place:'pelusium',lat:31.04,lon:32.54,lmt_hour:21},t:bc(525,5,15),illustration:true},
  {id:'behistun',keys:['27|Darius I'],source:db,
   title:{es:'Darío I y Gaumata · inscripción de Behistún',en:'Darius I and Gaumata · Behistun inscription'},
   attested:{es:'10 de Bâgayâdiš, 522 a. C. Darío relata la muerte de Gaumata en Media (DB I, §13).',en:'10 Bâgayâdiš, 522 BCE. Darius reports the killing of Gaumata in Media (DB I, §13).'},
   certainty_label:{es:'Correlación juliana de la edición de Livius. Vista simultánea desde Heliópolis, en Egipto.',en:'Julian correlation from Livius. Simultaneous view from Heliopolis, Egypt.'},
   sky:{place:'heliopolis',lat:30.13,lon:31.31,lmt_hour:21},t:bc(522,9,29)},
  {id:'reconquest',keys:['31|Artaxerxes III Ochus','30|Nectanebo II'],source:regnal,
   title:{es:'Segunda dominación persa · Artajerjes III',en:'Second Persian rule · Artaxerxes III'},
   attested:{es:'Reconquista del valle del Nilo en 342 a. C. según Encyclopaedia Iranica.',en:'Reconquest of the Nile valley in 342 BCE according to Encyclopaedia Iranica.'},
   certainty_label:{es:'Se ilustra el 1 de julio desde Menfis. La cronología del índice puede diferir en un año.',en:'July 1 is illustrative, viewed from Memphis. The catalogue chronology may differ by one year.'},
   sky:{place:'memphis',lat:29.85,lon:31.25,lmt_hour:21},t:bc(342,7,1),illustration:true}
 ];
 return {key,groups,lives,rome,later,emperors,accessions,persianYearOne,nisan,persian,aramaic,astronomical,jdn,matches,pretty,simulated,roman,extra,sources};
});

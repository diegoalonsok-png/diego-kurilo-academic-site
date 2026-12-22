/* Shared prosopography. Load after the three catalogues. Entries include
   ancient readings and contested rulers, so their count is not a headcount. */
(function(root){
'use strict';
function register(K,KL,P){
  if(K.registered)return K;
  const ucl='https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/';
  Object.assign(K.refs,KL.refs,{
    b3:['J. Lendering · Berenice III','https://www.livius.org/articles/person/berenice-iii'],
    rhind:['N. Wernick · Liverpool, 2014','https://livrepository.liverpool.ac.uk/18573/1/WernickNic_May2014_18573.pdf#page=105'],
    wine:['H. Carter · The Tomb of Tut·ankh·Amen III','https://tutankhamun.griffith.ox.ac.uk/sites/default/files/2026-03/Carter_The_Tomb_of_Tut.ankh_.amen_Volume_III.pdf#page=86'],
    peace:['Liège · Ramses 1102','https://ramses.ulg.ac.be/text/legacy/1102'],
    victory:['C. Manassa · KRI IV 13.7','https://www.ancientportsantiques.com/wp-content/uploads/Documents/PLACES/Egypt-Libya/PerireBattle-Manassa2003.pdf#page=58'],
    early:['UCL · Dynasties 0–II',ucl+'archaic.egypt.kings.html'],
    local:['Penn · Abydos','https://research.upenn.edu/wp-content/uploads/2024/02/RAP-2015.pdf#page=25'],
    lag:['J. Lendering · Ptolemies','https://www.livius.org/articles/dynasty/ptolemies/ptolemaic-kings-and-queens'],
    xv:['J. Lendering · Caesarion','https://www.livius.org/articles/person/ptolemy-xv-caesarion']
  });
  K.periods.push(['Predinástico tardío','Late Predynastic',0,0]);
  const disputed=['Posición o identificación discutida.','Position or identification disputed.'];
  const candidates=['Candidato de la llamada dinastía 0. Las adscripciones varían.','Candidate of the so-called Dynasty 0. Assignments vary.'];
  const local=['Atribución propuesta al grupo local de Abidos.','Proposed attribution to the local Abydos group.'];
  function add(d,name,ref,from=null,to=null,aka='',note=[]){
    const r={d,name,ref,from,to,aka,note,ab:0,kind:'king',cart:'',reg:0,month:0,day:0,bce:0,title:[]};
    K.kings.push(r);return r;
  }
  for(const [name,aka] of [['Crocodile','Cocodrilo'],['Iry-Hor','Iri Hor'],['Ka','Sekhen'],['Scorpion','Escorpión II'],['Narmer','Nármer']])
    add('0',name,'early',null,null,aka,candidates);
  add('1','Merytneit','early',null,null,'Merneith Meretneith',['Reina. Se discute el carácter de su autoridad.','Queen. The nature of her authority is debated.']);
  for(const [name,aka] of [['Sekhemib','Sejemib'],['Peribsen','Seth Peribsen'],['Weneg','Uneg'],['Khasekhem','Jasejem'],['Sneferka',''],['Ba','']])
    add('2',name,'early',null,null,aka,disputed);
  // A retrospective cartouche and a proposed identification share one entry.
  for(const r of K.kings){
    if(r.name==='Kakau')r.aka+=' Raneb';
    if(r.name==='Qebeh')r.aka+=' Qaa';
    if(r.name==='Djadjay')r.aka+=' Jasejemuy';
    if(r.name==='Senedj')r.aka+=' Sened';
    if(r.name==='Ajenatón / Akhenaten')r.aka=r.aka.replace('Nefertiti','Amenhotep IV');
    if(r.d==='12'&&r.name.startsWith('Senusret'))r.aka+=' '+r.name.replace('Senusret','Senwosret');
    if(r.name==='Ptolemy IX Soter II'){
      r.to=107;r.ref='lag';
    }
    if(r.name==='Hatshepsut')r.note=['Regencia previa hacia 1479–1473 a. C. El intervalo mostrado corresponde a su realeza.','Earlier regency ca. 1479–1473 BCE. The displayed range is for kingship.'];
    if(r.name==='Mentuhotep II')r.note=['Su reinado cruza el límite convencional de ca. 2030 a. C. del Met.','His reign crosses the Met’s conventional boundary at ca. 2030 BCE.'];
    if(r.ab&&+r.d<=2)r.note=['Lectura de la lista retrospectiva de Abidos. Las equivalencias con nombres contemporáneos son propuestas.','Reading from the retrospective Abydos list. Correspondences to contemporary names are proposals.'];
  }
  const hyksos={Khyan:'khyan',Apepi:'apophis'};
  KL.extra.forEach((e,i)=>{
    const prior=e.d==='15'&&K.kings.find(r=>r.ref===hyksos[e.name]);
    const r=prior||add(e.d,e.name,e.src);
    r.xe=e;r.rank=i;
    r.aka=[r.aka,e.aka].filter(Boolean).join(' ');
    if(e.unc)r.note=disputed;
    if(e.d==='15'){
      r.aka=r.aka.trim();
      const note=['Una de seis atribuciones según Ryholt (1997, pp. 336–405, 408–410), síntesis de UCL. La secuencia es una propuesta.',
        'One of six assignments following Ryholt (1997, pp. 336–405, 408–410), UCL summary. Sequence provisional.'];
      r.note=note.map((t,i)=>[r.note[i],t].filter(Boolean).join(' '));
    }
    if(e.name==='Seqenenre')r.aka+=' Tao II Taa';
    if(e.name==='Senakhtenre')r.aka+=' Senakhtenra';
  });
  for(const name of ['Nuya','Sheneh','Shenshek','Wazad','Yaqub-Har'])add('14',name,'ryh',null,null,'',disputed);
  for(const name of ['Wepwawemsaf','Pantjeny','Snaaib','Senebkay'])add('abydos',name,name==='Senebkay'?'local':'ryh',null,null,'',local);
  // Supplementary names in the Met's 2002 list, including local claimants.
  for(const [d,name,a,b] of [
    [4,'Nebka II',2494,2490],[4,'Thamphthis',2467,2465],[11,'Qakare Intef',1985],
    [11,'Sekhentibre',1985],[11,'Menekhkare',1985],[22,'Sheshonq II',890],[22,'Harsiese',865],
    [23,'Iuput I',800],[23,'Namlot',740],[23,'Thutemhat',720],[28,'Pedubaste III',522,520],
    [28,'Psamtik IV',470],[28,'Inaros',460],[28,'Amyrtaios I',460],[28,'Thannyros',445],
    [28,'Pausiris',445],[28,'Psamtik V',445],[28,'Psamtik VI',400],[29,'Psammuthis',393],
    [29,'Nepherites II',380],[31,'Khabebesh',343,332],['pt','Harwennefer',205,199],
    ['pt','Ankhwennefer',199,186],['pt','Harsiese',130]
  ])add(String(d),name,'met',a,b||a,name==='Khabebesh'?'Khababash':'',[
    'Según la clasificación del Met (2002), que incluye poderes locales y rivales. Una fecha aislada es una referencia aproximada.',
    'Following the Met (2002), including local and rival rulers. A single date is an approximate reference.']);
  add('pt','Ptolemy VII Neos Philopator','met',null,null,'Ptolomeo VII Tolomeo VII',[
    'El Met recoge 145–144 a. C. Lendering rechaza un reinado propio.','The Met lists 145–144 BCE. Lendering rejects an independent reign.']);
  for(const [name,a,b,aka] of [['Cleopatra III',116,101,''],['Ptolemy X Alexander',107,88,'Ptolomeo X Tolomeo X'],
    ['Ptolemy IX Soter II',88,81,'Ptolomeo IX Tolomeo IX'],['Ptolemy XI Alexander',80,80,'Ptolomeo XI Tolomeo XI'],
    ['Berenice IV',58,55,'Berenike IV'],['Ptolemy XIII',51,47,'Ptolomeo XIII Tolomeo XIII'],
    ['Ptolemy XIV',47,44,'Ptolomeo XIV Tolomeo XIV'],['Ptolemy XV Caesarion',44,30,'Ptolomeo XV Tolomeo XV Cesarión']])
    add('pt',name,a===44?'xv':'lag',a,b,aka);
  add('pt','Cleopatra Berenice III','b3',81,80,'Berenike III',['Gobierno tras la muerte de Ptolomeo IX.','Rule following the death of Ptolemy IX.']);
  function record(d,name,ref,reg,month,day,title,note){
    const k=K.kings.find(k=>k.d===d&&k.name===name);
    if(!k)throw Error('Missing ruler '+name);
    K.records.push({...k,ref,reg,month,day,title,note,kind:'event'});
  }
  record('15','Apofis / Apophis','rhind',33,0,0,['Papiro matemático Rhind · copia','Rhind Mathematical Papyrus · copy'],
    ['Año 33 de Apofis. La entrada conserva solo el año. Los avisos históricos del reverso son textos distintos.',
    'Regnal year 33 of Apophis. Only the year is indexed here. The historical notices on the verso are separate texts.']);
  record('18','Tutankhamun','wine',9,0,0,['KV62 · etiqueta de vino','KV62 · wine docket'],
    ['La etiqueta consigna el año 9 de la cosecha. No proporciona la fecha de la muerte del rey.',
     'The docket dates the vintage to year 9. It does not date the death of the king.']);
  record('19','Ramesses II','peace',21,5,21,['Karnak · tratado con Ḫattušili III','Karnak · treaty with Ḫattušili III'],
    ['Fecha del encabezamiento de la versión egipcia. La batalla de Qadesh pertenece al año 5.',
     'Heading of the Egyptian version. The battle of Kadesh belongs to year 5.']);
  record('19','Merneptah','victory',5,11,3,['Estela de la Victoria · año 5','Victory Stela · year 5'],
    ['Fecha de la estela. No data individualmente cada campaña mencionada.',
     'Date of the stela. It does not date each campaign mentioned individually.']);
  const rank=r=>r.d==='abydos'?16.5:r.d==='mac'?32:r.d==='pt'?33:parseInt(r.d,10);
  K.kings.sort((a,b)=>rank(a)-rank(b)||(a.d==='15'?a.rank-b.rank:
    a.d==='17'?(a.rank??999)-(b.rank??999):(b.from||0)-(a.from||0)));
  for(const r of K.kings){
    const x=P.names.find(v=>v.d===r.d&&v.name===r.name);
    if(x)r.onomastics=x;
  }
  // Individual estimates where the Met gives none. pharaoh.se, consulted 22 Dec 2026: Dynasties I–II agree with
  // Hornung, Krauss and Warburton (2006); XIII–XVII with Ryholt (1997). 0 means that this end is not dated.
  const est={'0|Narmer':[2900,0],'1|Teti':[0,2870],'1|Ateti':[2870,2823],'1|Ita':[2822,2815],'1|Sepati':[2814,2772],'1|Meribiap':[2771,2764],
    '1|Semsu':[2763,2756],'1|Qebeh':[2755,2732],'2|Bedjau':[2730,0],'2|Kakau':[0,2700],'2|Banetjer':[2700,2660],'2|Senedj':[0,2610],
    '2|Peribsen':[2660,2650],'2|Sekhemib':[2650,0],'2|Djadjay':[2610,2593],'9-10|Khety II':[2160,2130],'9-10|Merykare':[2075,2040],
    '13|Sobekhotep I':[1803,1800],'13|Sonbef':[1800,1796],'13|Nerikare':[1796,1796],'13|Amenemhat V':[1796,1793],'13|Qemaw':[1793,1791],
    '13|Siharnedjheritef':[1791,1788],'13|Iufni':[1788,1788],'13|Amenemhat VI':[1788,1785],'13|Nebnun':[1785,1783],'13|Sehotepibre':[1783,1781],
    '13|Sewadjkare':[1781,1781],'13|Nedjemibre':[1780,1780],'13|Sobekhotep II':[1780,1777],'13|Ranisonb':[1777,1777],'13|Hor':[1777,1775],
    '13|Sekhemrekhutawy':[1775,1772],'13|Amenemhat VII':[1769,1766],'13|Wegaf':[1766,1764],'13|Khendjer':[1764,1759],'13|Imyremeshaw':[1759,1759],
    '13|Seth':[1749,1749],'13|Sobekhotep III':[1749,1742],'13|Neferhotep I':[1742,1731],'13|Sihathor':[1733,1733],'13|Sobekhotep IV':[1732,1720],
    '13|Sobekhotep V':[1720,1717],'13|Sobekhotep VI':[1717,1712],'13|Ibiaw':[1712,1701],'13|Aya':[1701,1677],'13|Ini':[1677,1675],
    '13|Sewadjtew':[1675,1672],'13|Ined':[1672,1669],'13|Hori':[1669,1664],'13|Sobekhotep VII':[1664,1662],
    '14|Yakbim':[1805,1780],'14|Yaammu':[1780,1770],'14|Qareh':[1770,1760],'14|Ammu':[1760,1745],'14|Sheshi':[1745,1705],'14|Nehsy':[1705,1705],
    '14|Nebefawre':[1704,1704],'14|Merdjefare':[1694,1694],'15|Khyan · Seweserenre':[1621,1581],'15|Apofis / Apophis':[1581,1541],'15|Khamudi':[1541,1540],
    '16|Djehuty':[1649,1648],'16|Sobekhotep VIII':[1645,1629],'16|Neferhotep III':[1629,1629],'16|Mentuhotepi':[1628,1627],'16|Nebiryraw I':[1627,1601],
    '16|Nebiryraw II':[1601,1601],'16|Semenre':[1601,1600],'16|Bebiankh':[1600,1588],'16|Sekhemreshedwaset':[1588,1588],
    '17|Rahotep':[1580,1576],'17|Senakhtenre':[1559,1558],'17|Seqenenre':[1558,1554]};
  K.refs.est=['P. Lundström · pharaoh.se','https://pharaoh.se/ancient-egypt/pharaohs/'];
  for(const [key,v] of Object.entries(est)){
    const r=K.kings.find(k=>k.d+'|'+k.name===key);
    if(!r)throw Error('Missing ruler '+key);
    if(!r.from)r.est=v;
  }
  // Scenario years are explicit editorial examples, never assigned to a reign.
  // For Dynasty 0 use a comparison at 3000 BCE within the supported sky range.
  const examples={'0':3000,'1':2850,'2':2700,'3':2600,'7-8':2130,'9-10':2050,
    '13':1700,'14':1600,'15':1600,'16':1600,'17':1570,abydos:1600,pt:145};
  K.scenario=(k,year)=>{
    if(year&&k.from&&year<=k.from&&year>=k.to)return {year,scope:'year'};
    if(k.from)return {year:k.from,scope:'reign'};
    const value=k.est?k.est[0]||k.est[1]:examples[k.d];
    if(!value)return null;
    return {year:value,scope:k.d==='0'||k.d==='pt'?'comparison':'period'};
  };
  K.registered=true;return K;
}
if(typeof module==='object'&&module.exports)module.exports=register;
else register(root.HeliosKings,root.HeliosKingLists,root.HeliosPharaohs);
})(globalThis);

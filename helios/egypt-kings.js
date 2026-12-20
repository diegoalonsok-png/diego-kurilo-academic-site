/* HELIOS · chronological index. Approximate years BCE, inclusive at year resolution.
   Museum dating and the two ancient witnesses are deliberately separate.
   Cartouche readings adapted and normalised from Peter Lundström, pharaoh.se
   (CC BY 4.0). Sequence positions are not lengths of reign. */
(function(root){
'use strict';
const cartouches=["Meni","Teti","Ateti","Ita","Sepati","Meribiap","Semsu","Qebeh","Bedjau","Kakau","Banetjer","Wadjnes","Senedj","Djadjay","Nebka","Djosersa","Teti","Sedjes","NeferkaRa","Sneferu","Khufu","DjedefRa","KhafRa","MenkauRa","Shepseskaf","Userkaf","SahuRa","Kakai","NeferefRa","NiuserRa","MenkauHor","DjedkaRa","Unas","Teti","UserkaRa","MeryRa","MerenRa","NeferkaRa","MerenRaemsaf","NetjerkaRa","MenkaRa","NeferkaRa","NeferkaRaNeby","DjedkaRaShemay","NeferkaRaKhendu","MerenHor","Sneferka","NikaRa","NeferkaRaTereru","NeferkaHor","NeferkaRaPepisenbu","NeferkaMinAnu","QakaRa","NeferkauRa","NeferkauHor","NeferirkaRa","NebhapetRa","SankhkaRa","SehotepibRa","KheperkaRa","NebukauRa","KhakheperRa","KhakauRa","NiMaatRa","MaakheruRa","NebpehtyRa","DjoserkaRa","AakheperkaRa","AakheperenRa","MenkheperRa","AakheperuRa","MenkheperuRa","NebMaatRa","DjoserkheperuRasetepenRa","MenpehtyRa","MenMaatRa"];
// Dynasty, reference name, from/to BCE, Abydos position or 0, aliases, dating source.
const reigns=[
  ["1","Meni",null,null,1,"Menes Meni","aby"],
  ["1","Teti",null,null,2,"Hor Aha","aby"],
  ["1","Ateti",null,null,3,"Djer","aby"],
  ["1","Ita",null,null,4,"Djet","aby"],
  ["1","Sepati",null,null,5,"Den","aby"],
  ["1","Meribiap",null,null,6,"Anedjib","aby"],
  ["1","Semsu",null,null,7,"Semerkhet","aby"],
  ["1","Qebeh",null,null,8,"Qa’a","aby"],
  ["2","Bedjau",null,null,9,"Hotepsekhemwy","aby"],
  ["2","Kakau",null,null,10,"Nebra","aby"],
  ["2","Banetjer",null,null,11,"Ninetjer","aby"],
  ["2","Wadjnes",null,null,12,"Wadjenes","aby"],
  ["2","Senedj",null,null,13,"Senedj","aby"],
  ["2","Djadjay",null,null,14,"Khasekhemwy","aby"],
  ["3","Zanakht",2649,2630,0,"","met"],
  ["3","Djoser",2630,2611,16,"Zoser","met"],
  ["3","Sekhemkhet",2611,2605,17,"Sekhemkhet","met"],
  ["3","Khaba",2605,2599,0,"","met"],
  ["3","Huni",2599,2575,0,"","met"],
  ["3","Nebka",null,null,15,"Nebka","aby"],
  ["3","Sedjes",null,null,18,"Hudjefa II","aby"],
  ["3","NeferkaRa",null,null,19,"Neferkara","aby"],
  ["4","Snefru",2575,2551,20,"Snefru Seneferu","met"],
  ["4","Khufu",2551,2528,21,"Keops Quéops Cheops Jufu Khufu Suphis","met"],
  ["4","Djedefre",2528,2520,22,"Radjedef","met"],
  ["4","Khafre",2520,2494,23,"Kefrén Khafra Jafra","met"],
  ["4","Menkaure",2490,2472,24,"Micerino Menkaura Menkaure","met"],
  ["4","Shepseskaf",2472,2467,25,"Shepseskaf","met"],
  ["5","Userkaf",2465,2458,26,"","met"],
  ["5","Sahure",2458,2446,27,"","met"],
  ["5","Neferirkare",2446,2438,28,"Kakai","met"],
  ["5","Shepseskare",2438,2431,0,"","met"],
  ["5","Neferefre",2431,2420,29,"","met"],
  ["5","Niuserre",2420,2389,30,"Niuserra","met"],
  ["5","Menkauhor",2389,2381,31,"","met"],
  ["5","Isesi",2381,2353,32,"Djedkara","met"],
  ["5","Unis",2353,2323,33,"Unas","met"],
  ["6","Teti",2323,2291,34,"","met"],
  ["6","Userkare",2291,2289,35,"","met"],
  ["6","Pepi I",2289,2255,36,"","met"],
  ["6","Merenre I",2255,2246,37,"Nemtiemsaf I","met"],
  ["6","Pepi II",2246,2152,38,"","met"],
  ["6","Merenre II",2152,2152,39,"Nemtiemsaf II","met"],
  ["6","Netjerkare Siptah",2152,2150,40,"","met"],
  ["7-8","MenkaRa",null,null,41,"","aby"],
  ["7-8","NeferkaRa",null,null,42,"","aby"],
  ["7-8","NeferkaRaNeby",null,null,43,"","aby"],
  ["7-8","DjedkaRaShemay",null,null,44,"","aby"],
  ["7-8","NeferkaRaKhendu",null,null,45,"","aby"],
  ["7-8","MerenHor",null,null,46,"","aby"],
  ["7-8","Sneferka",null,null,47,"","aby"],
  ["7-8","NikaRa",null,null,48,"","aby"],
  ["7-8","NeferkaRaTereru",null,null,49,"","aby"],
  ["7-8","NeferkaHor",null,null,50,"","aby"],
  ["7-8","NeferkaRaPepisenbu",null,null,51,"","aby"],
  ["7-8","NeferkaMinAnu",null,null,52,"","aby"],
  ["7-8","QakaRa",null,null,53,"Ibi","aby"],
  ["7-8","NeferkauRa",null,null,54,"","aby"],
  ["7-8","NeferkauHor",null,null,55,"","aby"],
  ["7-8","NeferirkaRa",null,null,56,"","aby"],
  ["11","Mentuhotep I",2124,2120,0,"","met"],
  ["11","Intef I",2120,2108,0,"","met"],
  ["11","Intef II",2108,2059,0,"","met"],
  ["11","Intef III",2059,2051,0,"","met"],
  ["11","Mentuhotep II",2051,2000,57,"Nebhepetra","met"],
  ["11","Mentuhotep III",2000,1988,58,"","met"],
  ["11","Mentuhotep IV",1988,1981,0,"","met"],
  ["12","Amenemhat I",1981,1952,59,"","met"],
  ["12","Senusret I",1961,1917,60,"Sesostris I Senusret I","met"],
  ["12","Amenemhat II",1919,1885,61,"","met"],
  ["12","Senusret II",1887,1878,62,"Sesostris II Senusret II","met"],
  ["12","Senusret III",1878,1840,63,"Sesostris III Senusret III","met"],
  ["12","Amenemhat III",1859,1813,64,"","met"],
  ["12","Amenemhat IV",1814,1805,65,"","met"],
  ["12","Nefrusobek",1805,1802,0,"Sobekneferu","met"],
  ["15","Khyan · Seweserenre",null,null,0,"Khayan Hicsos Hyksos Jyan Seuserenre","khyan"],
  ["15","Apofis / Apophis",null,null,0,"Apepi Apopi Hicsos Hyksos","apophis"],
  ["17","Kamose",1552,1550,0,"","met"],
  ["18","Ahmose",1550,1525,66,"Ahmose I Amosis I","met"],
  ["18","Amenhotep I",1525,1504,67,"Amenofis I Amenophis I","met"],
  ["18","Thutmose I",1504,1492,68,"Tutmosis I Thutmosis I","met"],
  ["18","Thutmose II",1492,1479,69,"Tutmosis II Thutmosis II","met"],
  ["18","Thutmose III",1479,1425,70,"Tutmosis III Thutmosis III","met"],
  ["18","Hatshepsut",1473,1458,0,"Hatshepsut Hatshepsut Maatkare","met"],
  ["18","Amenhotep II",1427,1400,71,"Amenofis II Amenophis II","met"],
  ["18","Thutmose IV",1400,1390,72,"Tutmosis IV Thutmosis IV","met"],
  ["18","Amenhotep III",1390,1352,73,"Amenofis III Amenophis III","met"],
  ["18","Ajenatón / Akhenaten",1353,1336,0,"Akhenaten Akhenaton Akenatón Ajenatón Amenofis IV Amenophis IV Amarna Ajetatón Atón Nefertiti","met"],
  ["18","Neferneferuaton",1338,1336,0,"Amarna Neferneferuaten","met"],
  ["18","Smenkhkare",1336,1336,0,"Amarna Semenejkara","met"],
  ["18","Tutankhamun",1336,1327,0,"Tutankamón Tutankhaton Tutankhatón Amarna","met"],
  ["18","Ay",1327,1323,0,"Ay Amarna","met"],
  ["18","Horemheb",1323,1295,74,"Horemheb Horemhab","met"],
  ["19","Ramesses I",1295,1294,75,"Ramsés I","met"],
  ["19","Seti I",1294,1279,76,"Seti I Sethy I Menmaatre","met"],
  ["19","Ramesses II",1279,1213,0,"Ramsés II","met"],
  ["19","Merneptah",1213,1203,0,"","met"],
  ["19","Amenmesse",1203,1200,0,"","met"],
  ["19","Seti II",1200,1194,0,"Sethy II","met"],
  ["19","Siptah",1194,1188,0,"","met"],
  ["19","Tawosret",1188,1186,0,"Tausert","met"],
  ["20","Sethnakht",1186,1184,0,"","met"],
  ["20","Ramesses III",1184,1153,0,"Ramsés III","met"],
  ["20","Ramesses IV",1153,1147,0,"Ramsés IV","met"],
  ["20","Ramesses V",1147,1143,0,"Ramsés V","met"],
  ["20","Ramesses VI",1143,1136,0,"Ramsés VI","met"],
  ["20","Ramesses VII",1136,1129,0,"Ramsés VII","met"],
  ["20","Ramesses VIII",1129,1126,0,"Ramsés VIII","met"],
  ["20","Ramesses IX",1126,1108,0,"Ramsés IX","met"],
  ["20","Ramesses X",1108,1099,0,"Ramsés X","met"],
  ["20","Ramesses XI",1099,1070,0,"Ramsés XI","met"],
  ["21","Smendes",1070,1044,0,"","met"],
  ["21","Amenemnisu",1044,1040,0,"","met"],
  ["21","Psusennes I",1040,992,0,"","met"],
  ["21","Amenemope",993,984,0,"","met"],
  ["21","Osochor",984,978,0,"","met"],
  ["21","Siamun",978,959,0,"","met"],
  ["21","Psusennes II",959,945,0,"","met"],
  ["22","Sheshonq I",945,924,0,"","met"],
  ["22","Osorkon I",924,889,0,"","met"],
  ["22","Takelot I",889,874,0,"","met"],
  ["22","Osorkon II",874,850,0,"","met"],
  ["22","Takelot II",850,825,0,"","met"],
  ["22","Sheshonq III",825,773,0,"","met"],
  ["22","Pami",773,767,0,"","met"],
  ["22","Sheshonq V",767,730,0,"","met"],
  ["22","Osorkon IV",730,712,0,"","met"],
  ["23","Pedubaste I",818,793,0,"","met"],
  ["23","Sheshonq IV",793,787,0,"","met"],
  ["23","Osorkon III",787,759,0,"","met"],
  ["23","Takelot III",764,757,0,"","met"],
  ["23","Rudamun",757,754,0,"","met"],
  ["23","Iuput II",754,712,0,"","met"],
  ["23","Peftjaubast",740,725,0,"","met"],
  ["24","Tefnakht",724,717,0,"","met"],
  ["24","Bakenrenef",717,712,0,"","met"],
  ["25","Piye",743,712,0,"","met"],
  ["25","Shabaqo",712,698,0,"","met"],
  ["25","Shebitqo",698,690,0,"","met"],
  ["25","Taharqo",690,664,0,"","met"],
  ["25","Tanutamani",664,653,0,"","met"],
  ["26","Nikauba",688,672,0,"","met"],
  ["26","Necho I",672,664,0,"","met"],
  ["26","Psamtik I",664,610,0,"","met"],
  ["26","Necho II",610,595,0,"","met"],
  ["26","Psamtik II",595,589,0,"","met"],
  ["26","Apries",589,570,0,"","met"],
  ["26","Amasis",570,526,0,"","met"],
  ["26","Psamtik III",526,525,0,"","met"],
  ["27","Cambyses",525,522,0,"Cambises II","met"],
  ["27","Darius I",521,486,0,"Darío I","met"],
  ["27","Xerxes I",486,466,0,"Jerjes I","met"],
  ["27","Artaxerxes I",465,424,0,"","met"],
  ["27","Darius II",424,404,0,"Darío II","met"],
  ["28","Amyrtaios II",404,399,0,"","met"],
  ["29","Nepherites I",399,393,0,"","met"],
  ["29","Achoris",393,380,0,"","met"],
  ["30","Nectanebo I",380,362,0,"","met"],
  ["30","Teos",365,360,0,"","met"],
  ["30","Nectanebo II",360,343,0,"Nectánebo II","met"],
  ["31","Artaxerxes III Ochus",343,338,0,"","met"],
  ["31","Arses",338,336,0,"","met"],
  ["31","Darius III Codoman",335,332,0,"","met"],
  ["mac","Alexander the Great",332,323,0,"Alejandro Magno","met"],
  ["mac","Philip Arrhidaeus",323,316,0,"","met"],
  ["mac","Alexander IV",316,304,0,"","met"],
  ["pt","Ptolemy I Soter I",304,284,0,"Ptolomeo I Tolomeo I","met"],
  ["pt","Ptolemy II Philadelphos",285,246,0,"Ptolomeo II Tolomeo II","met"],
  ["pt","Arsinoe II",278,270,0,"","met"],
  ["pt","Ptolemy III Euergetes I",246,221,0,"Ptolomeo III Tolomeo III","met"],
  ["pt","Berenike II",246,221,0,"","met"],
  ["pt","Ptolemy IV Philopator",222,205,0,"Ptolomeo IV Tolomeo IV","met"],
  ["pt","Ptolemy V Epiphanes",205,180,0,"Ptolomeo V Tolomeo V","met"],
  ["pt","Cleopatra I",194,176,0,"","met"],
  ["pt","Ptolemy VI Philometor",180,145,0,"Ptolomeo VI Tolomeo VI","met"],
  ["pt","Cleopatra II",175,115,0,"","met"],
  ["pt","Ptolemy VIII Euergetes II",170,116,0,"Ptolomeo VIII Tolomeo VIII","met"],
  ["pt","Ptolemy IX Soter II",116,80,0,"Ptolomeo IX Tolomeo IX","met"],
  ["pt","Ptolemy XII",80,58,0,"Ptolomeo XII Auletes Tolomeo XII","pxii"],
  ["pt","Ptolemy XII",55,51,0,"Ptolomeo XII Auletes Tolomeo XII","pxii"],
  ["pt","Cleopatra VII",51,30,0,"Cleopatra VII Filopátor Cleopatra VII Philopator","cleo"]
];
// Each citation is linked at the individual record. Civil month 13 = epagomenal days.
const refs={
 khyan:['Heraklion · Λ263','https://ca.heraklionmuseum.gr/ca/pawtucket/index.php/Detail/objects/45'],
 apophis:['The Met · 21.2.78','https://www.metmuseum.org/art/collection/search/544429'],
 gods:['UCL · Digital Egypt','https://www.ucl.ac.uk/museums-static/digitalegypt/ideology/festivaldates.html'],
 met:['The Met','https://www.metmuseum.org/es/toah/hd/phar/hd_phar.htm'],
 aby:['Abidos · P. Lundström','https://pharaoh.se/kinglists/abydos/'],
 arce:['ARCE','https://arce.org/abydos-king-list/'],
 uclam:['UCL · Boundary Stelae','https://www.ucl.ac.uk/museums-static/digitalegypt/amarna/boundary.html'],
 arm:['Amarna Project','https://www.amarnaproject.com/amarna-the-place/boundary-stelae/'],
 pro:['Chicago · SAOC 39, p. 165','https://oi-idb-static.uchicago.edu/multimedia/925/saoc39.pdf#page=183'],
 sot:['R. Gautschy','https://www.gautschy.ch/~rita/archast/sirius/siriuseng.htm'],
 qda:['Qadesh · Bulletin','https://pharaoh.se/library/battle-of-kadesh/'],
 can:['Canopus · OGIS 56','https://www.attalus.org/docs/ogis/s56.html'],
 ros:['Rosetta · OGIS 90','https://www.attalus.org/egypt/rosettastone.html'],
 tan:['Montsuef & Tanuat','https://www.attalus.org/egypt/tanuat.html'],
 cleo:['World History Encyclopedia','https://www.worldhistory.org/Cleopatra_VII/'],
 pxii:['World History Encyclopedia','https://www.worldhistory.org/timeline/Ptolemy_XII/'],
 cae:['E. R. Bevan · XIII','https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Africa/Egypt/_Texts/BEVHOP/13*.html'],
 man:['Manetho · Waddell','https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Manetho/home.html']
};
const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI','XXII','XXIII','XXIV','XXV','XXVI','XXVII','XXVIII','XXIX','XXX','XXXI'];
const fragments=['','6.Africanus','8','11','14','18','20','23','25','27','29','31','34','38','41a','43','45','47','52','55','57','58','60','62','64','66','68','70','72a','73a','74a','75a'];
function witness(d) {
  const n=Number(d);
  if(!Number.isInteger(n)||n<1||n>31) return null;
  const book=n<12?1:n<20?2:3;
  return ['Manetón '+roman[book]+' · fr. '+fragments[n].split('.')[0],
    'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Manetho/History_of_Egypt/'+book+'*.html#Fragment_'+fragments[n]];
}
// Records are separate from the approximate span of the reign. A zero in a
// numerical date field means that this catalogue makes no assignment.
const events=[
 ['12','Senusret III','event',7,8,16,0,'sot','El Lahun · anuncio de la salida de Sotis','El Lahun · announcement of the rising of Sothis','La fecha anunciada en el diario del templo difiere de la fecha de recepción de la carta.','The date predicted in the temple diary differs from the date the letter was received.'],
 ['12','Senusret III','event',7,8,17,0,'sot','El Lahun · ofrendas para la fiesta de Sotis','El Lahun · offerings for the Sothis festival','El fragmento registra la llegada de ofrendas.','The fragment records the arrival of offerings.'],
 ['18','Amenhotep I','event',9,11,9,0,'sot','Papiro Ebers · calendario doble','Ebers Papyrus · double calendar','Se discute si esta mención de Sirio registra un orto observado.','Whether the reference to Sirius records an observed rising is debated.'],
 ['18','Thutmose III','event',0,11,28,0,'sot','Elefantina · fiesta de Sirio','Elephantine · festival of Sirius','Lista de fiestas de Jnum. Falta el año de reinado.','Festival list of Khnum. The regnal year is missing.'],
 ['18','Ajenatón / Akhenaten','event',5,8,13,0,'arm','Amarna · primera proclamación de Ajetatón','Amarna · first proclamation at Akhetaten','K, M y X. El Amarna Project adopta el año 5. UCL advierte que el comienzo está dañado y propone con reservas el año 6. El año del filtro sigue la primera lectura.','K, M and X. The Amarna Project adopts year 5. UCL notes damage at the beginning and tentatively suggests year 6. The filter follows the first reading.'],
 ['18','Ajenatón / Akhenaten','event',6,8,13,0,'uclam','Amarna · segunda proclamación','Amarna · second proclamation','Segunda serie de estelas, entre ellas S. La fecha de apertura se normaliza según la edición de UCL.','Second series of stelae, including S. Opening date normalized following the UCL edition.'],
 ['18','Ajenatón / Akhenaten','event',8,5,8,0,'uclam','Amarna · renovación del juramento','Amarna · renewal of the oath','La fecha corresponde a la reiteración del juramento.','The date refers to the repetition of the oath.'],
 ['18','Ajenatón / Akhenaten','event',12,6,8,0,'pro','Amarna · recepción de tributos extranjeros','Amarna · reception of foreign tribute','La interpretación política del acto sigue en discusión.','The political interpretation of the event remains open.'],
 ['19','Ramesses II','event',5,11,9,0,'qda','Qadesh · campamento al sur de la ciudad','Kadesh · camp south of the city','El Boletín sitúa al rey en su tienda durante la campaña de Qadesh.','The Bulletin places the king in his tent during the Kadesh campaign.'],
 ['pt','Ptolemy III Euergetes I','event',9,5,17,238,'can','Decreto de Canopo · reforma calendárica','Canopus Decree · calendar reform','El decreto propone agregar un sexto día cada cuatro años. El texto también da el 7 de Apelaios.','The decree proposes adding a sixth day every four years. The text also gives 7 Apellaios.'],
 ['pt','Ptolemy III Euergetes I','festival',0,0,0,0,'can','Aniversario real · 5 de Dios','Royal birthday festival · 5 Dios','El decreto usa aquí el calendario macedonio. No se ha supuesto un mes egipcio equivalente.','The decree uses the Macedonian calendar here. An Egyptian month has not been assumed.'],
 ['pt','Ptolemy V Epiphanes','event',9,6,18,196,'ros','Piedra de Rosetta · decreto de Menfis','Rosetta Stone · Memphis decree','18 de Mequir según el calendario egipcio. El texto griego también da el 4 de Xandikos.','18 Mekhir by Egyptian reckoning. The Greek text also gives 4 Xandikos.'],
 ['pt','Ptolemy V Epiphanes','festival',0,12,30,0,'ros','Piedra de Rosetta · cumpleaños oficial','Rosetta Stone · official birthday','La celebración del 30 de Mesore está atestiguada. La fecha biológica queda abierta.','The festival on 30 Mesore is attested. The actual birth date remains open.'],
 ['pt','Ptolemy V Epiphanes','event',0,2,17,0,'ros','Piedra de Rosetta · sucesión','Rosetta Stone · succession','El decreto conmemora el acceso al trono el 17 de Paofi.','The decree commemorates accession on 17 Paophi.'],
 ['pt','Ptolemy XII','birth',13,3,27,69,'tan','Nacimiento de Hemsuf (Montsuef)','Birth of Hemsuf (Montsuef)','27 de Hathyr. La equivalencia a diciembre de 69 a. C. procede de la edición.','27 Hathyr. The edition places this in December 69 BCE.'],
 ['pt','Ptolemy XII','birth',19,9,26,62,'tan','Nacimiento de Tanuat','Birth of Tanuat','26 de Pachons. La edición lo sitúa en mayo de 62 a. C.','26 Pakhons. The edition places this in May 62 BCE.'],
 ['pt','Ptolemy XII','birth',0,0,0,69,'cleo','Nacimiento de Cleopatra VII','Birth of Cleopatra VII','Se conserva aquí solo el año. Su reinado comienza en 51 a. C.','Only the year is indexed here. Her reign begins in 51 BCE.'],
 ['pt','Cleopatra VII','birth',0,10,23,47,'cae','Nacimiento de Cesarión · fecha propuesta','Birth of Caesarion · proposed date','Bevan propone el 23 de Payni. La identificación de la fecha es discutida.','Bevan gives 23 Payni. The identification of the date is disputed.']
];
const periods=[
 ['Dinástico temprano','Early Dynastic',1,2],['Reino Antiguo','Old Kingdom',3,6],
 ['Primer Período Intermedio','First Intermediate Period',7,11],['Reino Medio','Middle Kingdom',11,13],
 ['Segundo Período Intermedio','Second Intermediate Period',14,17],['Reino Nuevo','New Kingdom',18,20],
 ['Tercer Período Intermedio','Third Intermediate Period',21,24],['Época tardía','Late Period',25,31],
 ['Época macedónica','Macedonian period',32,32],['Época ptolemaica','Ptolemaic period',33,33]
];
const dynNo=d=>d==='abydos'?16.5:d==='pt'?33:d==='mac'?32:parseInt(d,10);
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[ꜣꜥ]/g,'a').replace(/[^a-z0-9]+/g,' ').trim();
function king(d,name,from,to,ab,aka,ref) {
  return {d,name,from,to,ab,aka,ref,kind:'king',cart:ab?cartouches[ab-1]:'',reg:0,month:0,day:0,
    bce:0,title:[],note:[]};
}
const kings=reigns.map(r=>king(...r));
kings.find(k=>k.ref==='khyan').note=[
 'Hicsos. La tapa de vaso de Cnosos conserva el nombre de trono Seweserenre y el nombre de hijo de Ra, Khyan. Lectura según el museo de Heraclión.',
 'Hyksos. The Knossos vessel lid preserves the throne name Seweserenre and the son of Re name Khyan, following the Heraklion museum reading.'];
kings.find(k=>k.ref==='apophis').note=[
 'Hicsos. El Met atribuye el escarabeo de esteatita del Delta oriental a Apofis y lo fecha hacia 1581–1541 a. C. El intervalo corresponde a la datación museográfica de la pieza.',
 'Hyksos. The Met attributes this eastern Delta steatite scarab to Apophis and dates the object to ca. 1581–1541 BCE.'];
const records=events.map(([d,name,kind,reg,month,day,bce,ref,es,en,esNote,enNote])=>{
  const k=kings.find(r=>r.name===name&&r.d===d&&(!bce||r.from>=bce&&r.to<=bce));
  if(!k) throw Error('Missing reign for '+name);
  return {...k,kind,reg,month,day,bce,ref,title:[es,en],note:[esNote,enNote]};
});
const gods=[['Osiris','Osiris'],['Horus el Mayor','Horus the Elder'],['Seth','Seth'],['Isis','Isis'],['Neftis','Nephthys']];
gods.forEach(([es,en],i)=>records.push({...king('cult','',null,null,0,'epagómenos epagomenal '+(i===1?'Haroeris':i===2?'Typhon Tifón':''),'gods'),
  kind:'god',month:13,day:i+1,title:['Nacimiento de '+es,'Birth of '+en],
  note:['Fiesta anual del calendario civil.','Annual civil calendar festival.']}));
const months=['Thoth','Paophi','Hathyr','Choiak','Tybi','Mechir','Phamenoth','Pharmouthi','Pachons','Payni','Epiphi','Mesore'];
// Conventional readings alongside normalised linear educational spellings.
const monthRows=[
  ["Dyehuty", "Ḏḥwty", "Tot", "Thout", "𓏏𓅝𓏭𓅆𓎱𓇳"],
  ["Pa-en-Ipat", "pꜣ-n-ipt", "Paofi", "Paope", "𓊪𓈖𓇋𓊪𓏏𓉐"],
  ["Hut-Hor", "Ḥwt-Ḥr", "Athyr", "Hathor", "𓉗𓏏𓉐𓁷𓂋𓆗"],
  ["Ka-Hor-Ka", "kꜣ-ḥr-kꜣ", "Choiak", "Koiahk", "𓂓𓁷𓏤𓂓"],
  ["Ta-Aabet", "tꜣ-ꜥꜣbt", "Tybi", "Tobe", "𓏏𓄿𓂝𓃀𓏏𓏯𓎱𓇳"],
  ["Pa-en-Mejer", "(pꜣ-n-)mḫr", "Mechir", "Mshir", "𓊪𓈖𓅯𓄿𓅓𓂝𓐍𓏭𓃭𓏤𓉐"],
  ["Pa-en-Amon-Hetep", "pꜣ-n-Imn-ḥtp", "Famenot", "Paremhotep", "𓊪𓈖𓇋𓏠𓈖𓅆𓊵𓏏𓊪𓅆"],
  ["Pa-en-Renenutet", "(pꜣ-n-)Rnnwtt", "Farmuti", "Parmoute", "𓊪𓈖𓂋𓈖𓏌𓏲𓏏𓆇𓆗"],
  ["Pa-en-Jonsu", "(pꜣ-n-)Ḫnsw", "Pajon", "Pashons", "𓊪𓈖𓐍𓈖𓇓𓏲𓅆"],
  ["Pa-en-Enet", "pꜣ-n-int", "Payni", "Paone", "𓊪𓈖𓇋𓆛𓈖𓏏𓈉"],
  ["Apep", "ipip", "Epifi", "Epep", "𓇋𓊪𓇋𓊪𓎱𓇳"],
  ["Mesut-Ra", "mswt-Rꜥ", "Mesore", "Mesore", "𓄟𓋴𓏲𓏏𓅆𓏪𓂋𓂝𓇳𓅆"]
];
// Month names, eponymous festivals and local dates must be kept distinct.
// UCL, Digital Egypt, "Festivals in the ancient Egyptian calendar", by season.
const rites=[
 ['Tot, patrono de los escribas y del cómputo del tiempo. La tradición de Tekh conserva la fiesta de la embriaguez el día 20.',
  'Thoth presided over writing and reckoning time. The earlier name Tekh recalls the feast of drunkenness on day 20.'],
 ['En la fiesta de Opet, las barcas de Amón, Mut y Jonsu recorrían Tebas de Karnak a Luxor. Las listas de Tutmosis III y Ramsés III dan distintos comienzos y duraciones.',
  'During Opet, the barques of Amun, Mut and Khonsu travelled through Thebes from Karnak to Luxor. The records of Thutmose III and Ramesses III differ in starting day and duration.'],
 ['El mes lleva el nombre de Hathor, diosa de la música y del cielo. La lista de Elefantina también menciona a Amón y Anuqet.',
  'This month bears the name of Hathor, goddess of music and the sky. The Elephantine list also mentions Amun and Anuket.'],
 ['En los misterios de Osiris, la imagen hecha con tierra y grano evocaba la regeneración. La secuencia incluía la labranza, la fiesta de Sokar y el alzamiento del pilar dyed.',
  'In the Osiris mysteries, figures of earth and grain evoked regeneration. The rites included ploughing, the feast of Sokar and the raising of the djed pillar.'],
 ['El nombre evoca la ofrenda. El primer día de Peret se celebraba a Nehebkau. Una inscripción de Seti I en Nauri lo relaciona con el comienzo de la eternidad.',
  'The name evokes an offering. Nehebkau was celebrated on the first day of Peret. A Seti I inscription at Nauri connects it with the beginning of eternity.'],
 ['Rekehwer es una denominación anterior. El día 1 se registra la navegación de Anubis y al final del mes, en algunas fuentes, la entrega de ramas del árbol ished.',
  'Rekehwer is an earlier designation. Anubis sailed on day one. Some records describe the bringing of branches of the ished tree at the end of the month.'],
 ['En Deir el-Medina los artesanos veneraban a Amenhotep I y a su madre Ahmose-Nefertari. El día 21 se registra una fiesta del rey en el valle.',
  'At Deir el-Medina artisans venerated Amenhotep I and his mother Ahmose-Nefertari. A festival of the king in the valley is recorded on day 21.'],
 ['La diosa cobra Renenutet protegía la cosecha. La tumba tebana TT38 documenta una ofrenda de la siega el día 25.',
  'The cobra goddess Renenutet protected the harvest. Theban tomb TT38 documents a harvest offering on day 25.'],
 ['Jonsu, dios lunar, integra la tríada de Tebas con Amón y Mut. El primer día de Shemu también se celebraba a Renenutet y a Nepri, personificación del grano.',
  'Khonsu, the lunar god, belongs to the Theban triad with Amun and Mut. On the first of Shemu, Renenutet and Nepri, the personification of grain, were also celebrated.'],
 ['Durante la Bella Fiesta del Valle, ligada a la luna nueva, la imagen de Amón cruzaba el Nilo hacia los templos funerarios. Las familias compartían ofrendas y flores con sus difuntos.',
  'At the Beautiful Festival of the Valley, associated with the new moon, Amun’s image crossed the Nile to the mortuary temples. Families shared offerings and flowers with their dead.'],
 ['Ipet-hemet e Ipip son nombres transmitidos para este mes. La semejanza de Apep con Apofis no prueba una relación. El día 15 se hacían ofrendas a Hapy y Amón por la crecida.',
  'Ipet-hemet and Ipip are attested names. Similarity to the name Apophis does not establish a connection. Offerings were made to Hapy and Amun on day 15 for the flood.'],
 ['Mesut-Ra significa «nacimiento de Ra». Tras el día 30 vienen los cinco nacimientos divinos que cierran el año civil.',
  'Mesut-Ra means “birth of Ra”. The five divine births that close the civil year follow day 30.']
];
// A zero denotes an unspecified or movable day. A dynasty, where present,
// identifies the source of the festival date, not the beginning of its cult.
const feasts=[
  [1,1,'Apertura del año · Ra-Horajti','Opening of the year · Ra-Horakhty'],
  [1,15,'Hapy y Amón · Gebel el-Silsila','Hapy and Amun · Gebel el-Silsila','19'],
  [1,18,'Fiesta Wag','Wag festival'],[1,19,'Wag y Tot · Medinet Habu','Wag and Thoth · Medinet Habu','20'],
  [1,20,'Tekh · fiesta de la embriaguez','Tekh · festival of drunkenness'],
  [2,15,'Opet · once días según Tutmosis III','Opet · eleven days under Thutmose III','18'],
  [2,19,'Opet · veintisiete días según Ramsés III','Opet · twenty-seven days under Ramesses III','20'],
  [3,9,'Amón en Elefantina','Amun at Elephantine','18'],[3,30,'Anuqet en Elefantina','Anuket at Elephantine','18'],
  [4,18,'Comienzo de los ritos de Osiris','Beginning of the Osiris rites'],
  [4,22,'Labranza ritual','Ritual ploughing'],[4,26,'Fiesta de Sokar','Sokar festival'],[4,30,'Alzamiento del pilar dyed','Raising the djed pillar'],
  [5,1,'Nehebkau · Nauri','Nehebkau · Nauri','19'],[6,1,'Navegación de Anubis','Sailing of Anubis'],
  [6,30,'Ramas del árbol ished','Branches of the ished tree'],
  [7,21,'Amenhotep I en el valle','Amenhotep I in the valley'],
  [8,25,'Ofrenda a Renenutet · TT38','Offering to Renenutet · TT38'],
  [9,1,'Renenutet y nacimiento de Nepri','Renenutet and the birth of Nepri'],
  [10,0,'Bella Fiesta del Valle · fecha lunar móvil','Beautiful Festival of the Valley · movable lunar date'],
  [11,15,'Ofrendas a Hapy y Amón','Offerings to Hapy and Amun','19'],
  [12,2,'Fiesta de Ipip','Ipip festival'],[12,30,'Víspera de la apertura del año','Eve of the opening of the year']
];
feasts.forEach(([month,day,es,en,d='cult'])=>{
  records.push({...king(d,'',null,null,0,'', 'gods'),kind:'rite',month,day,
    title:[es,en],note:rites[month-1]});
});
const season=['Akhet','Peret','Shemu'];
function dateLabel(month,day,lang=0) {
  if(!month) return '';
  if(!day)return roman[(month-1)%4+1]+" "+season[Math.floor((month-1)/4)];
  if(month===13)return (lang?'Epagomenal day ':'Epágomeno ')+day;
  return roman[(month-1)%4+1]+' '+season[Math.floor((month-1)/4)]+' '+day;
}
const reignKey=r=>[r.d,r.name,r.from||r.ab||''].join('|');
function query({reign='',q='',kind='',period='',dyn='',bce='',reg='',month='',day=''}={}) {
  const needle=norm(q),result=[];
  for(const r of [...records,...kings]){
    if(reign && reignKey(r)!==reign)continue;
    const n=dynNo(r.d);
    if(period!==''){
      const p=periods[Number(period)];
      if(!p||!Number.isFinite(n)||n<p[2]||n>p[3]||n===11&&((+period===2&&r.from<2030)||(+period===3&&r.to>2030)))continue;
    }
    if(n===11&&period!==''&&bce!==''&&((+period===2&&+bce<2030)||(+period===3&&+bce>2030)))continue;
    if(dyn && !(r.d===dyn||r.d==='7-8'&&(dyn==='7'||dyn==='8')||r.d==='9-10'&&(dyn==='9'||dyn==='10')))continue;
    if(kind==='aby'?(!r.ab||r.kind!=='king'):kind&&r.kind!==kind)continue;
    if(bce!=='' && !(r.kind==='king' ? r.from&&r.from>=+bce&&r.to<=+bce : r.bce&&r.bce===+bce))continue;
    if(reg!==''&&r.reg!==+reg||month!==''&&r.month!==+month||day!==''&&r.day!==+day)continue;
    const hay=norm([r.name,r.aka,r.xe?.tag,r.xe?.es,r.onomastics?.es,r.onomastics?.pre,r.onomastics?.nom,r.cart,r.ab?'Abidos '+r.ab+' Abydos '+r.ab:'',r.month?months[r.month-1]:'',...(monthRows[r.month-1]||[]),
      dateLabel(r.month,r.day),...r.title,...(r.kind==='king'?[]:r.note),refs[r.ref][0],r.kind==='festival'?'cumpleaños nacimiento aniversario birthday':''].join(' '));
    if(needle && !needle.split(' ').every(w=>hay.split(' ').some(t=>/^[ivxlcdm]+$|^\d+$/.test(w)?t===w:t.startsWith(w))))continue;
    result.push(r);
  }
  return kind==='aby'?result.sort((a,b)=>a.ab-b.ab):result;
}
const api={reignKey,rites,monthRows,gods,cartouches,refs,roman,months,season,periods,kings,records,query,dateLabel,witness};
if(typeof module!=='undefined'&&module.exports) module.exports=api;
else root.HeliosKings=api;
})(globalThis);

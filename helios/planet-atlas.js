// Shared by the English and Spanish planetary atlases.
(()=>{
'use strict';
// Approximate mean radii (km), mass (kg), sidereal orbital period (days), mean distance to parent (km), rotation (hours; negative retrograde), gravity (m/s²). Null = not supplied. Distances for planets are heliocentric semimajor axes.
const rows=[
['Sun','Sol','star','',695700,1.9885e30,null,null,609.12,274,'#f8b54d','sun'],
['Mercury','Mercurio','planet','Sun',2439.7,3.301e23,87.97,57909050,1407.6,3.7,'#a39b90','rock'],
['Venus','Venus','planet','Sun',6051.8,4.867e24,224.70,108208000,-5832.5,8.87,'#d6ab72','gas'],
['Earth','Tierra','planet','Sun',6371,5.972e24,365.256,149598023,23.934,9.81,'#3984c6','earth'],
['Moon','Luna','moon','Earth',1737.4,7.342e22,27.322,384400,655.7,1.62,'#b7b5b0','rock'],
['Mars','Marte','planet','Sun',3389.5,6.417e23,686.98,227939200,24.623,3.71,'#b96b48','rock'],
['Phobos','Fobos','moon','Mars',11.1,1.066e16,.319,9376,7.65,null,'#94897a','rock'],
['Deimos','Deimos','moon','Mars',6.2,1.476e15,1.263,23463,30.3,null,'#a69b88','rock'],
['Jupiter','Júpiter','planet','Sun',69911,1.898e27,4332.59,778570000,9.925,24.79,'#c9a47d','gas'],
['Io','Ío','moon','Jupiter',1821.6,8.932e22,1.769,421700,42.46,1.80,'#d9c05d','rock'],
['Europa','Europa','moon','Jupiter',1560.8,4.80e22,3.551,671100,85.22,1.31,'#d2c9ad','ice'],
['Ganymede','Ganímedes','moon','Jupiter',2634.1,1.482e23,7.155,1070400,171.7,1.43,'#928375','rock'],
['Callisto','Calisto','moon','Jupiter',2410.3,1.076e23,16.689,1882700,400.5,1.24,'#746f69','rock'],
['Saturn','Saturno','planet','Sun',58232,5.683e26,10759.22,1433530000,10.7,10.44,'#e1c995','gas'],
['Mimas','Mimas','moon','Saturn',198.2,3.75e19,.942,185539,22.62,null,'#b6b8bd','rock'],
['Enceladus','Encélado','moon','Saturn',252.1,1.08e20,1.370,238042,32.88,.113,'#e7e9e5','ice'],
['Tethys','Tetis','moon','Saturn',531.1,6.17e20,1.888,294672,45.31,null,'#c3c6cb','ice'],
['Dione','Dione','moon','Saturn',561.4,1.095e21,2.737,377415,65.69,null,'#c9c9ce','ice'],
['Rhea','Rea','moon','Saturn',763.8,2.307e21,4.518,527068,108.4,null,'#b9b8bc','ice'],
['Titan','Titán','moon','Saturn',2574.7,1.345e23,15.945,1221870,382.7,1.35,'#c2a15b','gas'],
['Iapetus','Jápeto','moon','Saturn',734.5,1.806e21,79.32,3560850,1903.7,null,'#a39782','rock'],
['Uranus','Urano','planet','Sun',25362,8.681e25,30685.4,2872460000,-17.24,8.69,'#82c9d3','gas'],
['Miranda','Miranda','moon','Uranus',235.8,6.59e19,1.413,129390,33.91,null,'#a4a7ae','rock'],
['Ariel','Ariel','moon','Uranus',578.9,1.251e21,2.520,191020,60.48,null,'#c3c6cf','ice'],
['Umbriel','Umbriel','moon','Uranus',584.7,1.172e21,4.144,266300,99.46,null,'#777984','rock'],
['Titania','Titania','moon','Uranus',788.9,3.527e21,8.706,435910,208.9,null,'#a6a8ae','ice'],
['Oberon','Oberón','moon','Uranus',761.4,3.014e21,13.463,583520,323.1,null,'#96938e','rock'],
['Neptune','Neptuno','planet','Sun',24622,1.024e26,60189,4495060000,16.11,11.15,'#426bb5','gas'],
['Triton','Tritón','moon','Neptune',1353.4,2.14e22,5.877,354759,141.05,.779,'#c4c2b9','ice'],
['Nereid','Nereida','moon','Neptune',170, null,360.14,5513400,null,null,'#a4a6ae','rock'],
['Pluto','Plutón','dwarf','Sun',1188.3,1.303e22,90560,5906380000,-153.3,.62,'#b7a491','rock'],
['Charon','Caronte','moon','Pluto',606,1.586e21,6.387,19596,153.3,.288,'#a8a6a4','rock'],
['Ceres','Ceres','dwarf','Sun',469.7,9.38416e20,4.61*365.25,null,9.07417,.27,'#9d9992','rock'],
['Eris','Eris','dwarf','Sun',1200,1.66e22,557.56*365.25,null,25.896,.77,'#d0d0c8','ice'],
['Haumea','Haumea','dwarf','Sun',715,4.006e21,284.81*365.25,null,3.9144,.35,'#c4c3c2','ice'],
['Makemake','Makemake','dwarf','Sun',714,3.10e21,307.54*365.25,null,22.488,.40,'#be997f','ice']
];
const worlds=rows.map(([id,es,kind,parent,radius,mass,period,distance,rotation,gravity,color,texture])=>({id,es,kind,parent,radius,mass,period,distance,rotation,gravity,color,texture})),byId=new Map(worlds.map(w=>[w.id,w]));
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search),es=params.get('lang')==='es',L=(a,b)=>es?b:a, label=w=>es?w.es:w.id, kind=w=>({star:L('Star','Estrella'),planet:L('Planet','Planeta'),moon:L('Moon','Luna'),dwarf:L('Dwarf planet','Planeta enano')})[w.kind],num=(v,max=2)=>v==null?'—':new Intl.NumberFormat(es?'es-AR':'en',{maximumFractionDigits:max}).format(v);
document.documentElement.lang=es?'es':'en';let current=byId.get(params.get('body'))||byId.get('Earth'),filter='all',yaw=0,pitch=0,spinning=false,raf=0,drag=null,zoom=1,ctxAudio=null,oscillators=[],gain=null;
const compact=matchMedia('(max-width:850px)');
const pick=$('pick-world');
function setPicker(open,focus=false){
  pick.setAttribute('aria-expanded',String(open));
  if(focus)(open?$('search'):pick).focus();
}
pick.onclick=()=>setPicker(pick.getAttribute('aria-expanded')!=='true',true);
$('atlas-picker').addEventListener('keydown',e=>{
  if(e.key==='Escape'&&compact.matches){setPicker(false,true);e.preventDefault()}
});
compact.addEventListener('change',()=>setPicker(false));
const cn=$('globe'),g=cn.getContext('2d'),W=cn.width,H=cn.height,R=200;const N=2*R,layer=document.createElement('canvas');layer.width=layer.height=N;const lg=layer.getContext('2d'),pixels=lg.createImageData(N,N);
function words(){const strings={title:L('Planetary and lunar atlas','Atlas planetario y lunar'),intro:L('Explore physical parameters, planetary families and 3D spherical illustrations. The catalogue includes 36 bodies: the Sun, eight planets, five dwarf planets and 22 selected moons.','Explora parámetros físicos, familias planetarias e ilustraciones esféricas 3D. El catálogo incluye 36 astros: el Sol, ocho planetas, cinco planetas enanos y 22 lunas seleccionadas.'),home:L('Planetarium','Planetario'),lunar:L('Lunar calendar','Calendario lunar'),orbits:L('3D orbits','Órbitas 3D'),lang:es?'EN':'ES',spin:L('Auto rotate','Giro automático'),reset:L('Reset view','Restablecer vista'),full:L('Full screen','Pantalla completa'),graphicnote:L('Drag or use arrow keys. Procedural surface, not an actual photographic map; lighting and sizes are illustrative. Irregular moons are approximated as spheres.','Arrastra o usa las flechas. Superficie procedural, no mapa fotográfico real; iluminación y tamaños ilustrativos. Las lunas irregulares se aproximan a esferas.'),familytitle:L('Planetary family','Familia planetaria'),audiotitle:L('Listen','Escuchar'),play:L('Play educational tone','Reproducir tono didáctico'),stop:L('Stop','Detener'),realAudio:L('NASA scientific audio and sonifications ↗','Audios y sonificaciones científicas de NASA ↗'),sources:L('Sources and limitations','Fuentes y límites'),method:L('Rounded reference values, not a complete current satellite census. A dash means a value is not provided. The rotation model uses elapsed time and a reference sidereal period; initial longitude, camera and lighting are illustrative, not an ephemeris. Axial tilt is relative to the orbital normal; for the Sun it is relative to the ecliptic. Mean radii and approximate orbital periods are used; gas giant rotation and gravity are convention-dependent. No sound travels through a vacuum; the generated tones are educational parameter mappings, not spacecraft recordings.','Valores de referencia redondeados; no es un censo actualizado completo de satélites. Un guion indica dato no incluido. La rotación usa el tiempo transcurrido y un período sideral de referencia; longitud inicial, cámara e iluminación son ilustrativas, no una efeméride. La inclinación axial se mide respecto de la normal orbital; para el Sol, respecto de la eclíptica. Se usan radios medios y períodos orbitales aproximados; en gigantes gaseosos la rotación y gravedad dependen de la convención. En el vacío no se propaga sonido; los tonos generados son una traducción didáctica de parámetros, no grabaciones de sondas.')};$('volumeLabel').textContent=L('Volume (next playback)','Volumen (próxima reproducción)');for(const [id,v] of Object.entries(strings))$(id).textContent=v;$('search').placeholder=L('Search a world','Buscar un astro');$('search').setAttribute('aria-label',$('search').placeholder);cn.setAttribute('aria-label',L('Interactive rotating schematic globe','Globo planetario giratorio interactivo'));for(const id of ['home','lunar','orbits']){const u=new URL($(id).href,location.href);if(es)u.searchParams.set('lang','es');$(id).href=u.href}}
function renderList(){const q=$('search').value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),items=worlds.filter(w=>(filter==='all'||(filter==='planet'&&['planet','star','dwarf'].includes(w.kind))||w.kind===filter)&&[w.id,w.es,w.parent,byId.get(w.parent)?.es||''].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q));$('objects').replaceChildren();for(const w of items){const b=document.createElement('button');b.type='button';b.setAttribute('aria-pressed',String(w===current));b.textContent=label(w);const sm=document.createElement('small');sm.textContent=w.kind==='moon'?label(byId.get(w.parent)):kind(w);b.append(sm);b.onclick=()=>{
  choose(w);
  if(compact.matches){
    setPicker(false);
    $('name').focus({preventScroll:true});
    pick.scrollIntoView({block:'nearest'});
  }else{
    $('objects').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
};$('objects').append(b)}$('count').textContent=items.length+' / '+worlds.length}
function renderFilters(){for(const [id,name] of [['all',L('All','Todos')],['planet',L('Planets & Sun','Planetas y Sol')],['moon',L('Moons','Lunas')]]){const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.filter=id;b.setAttribute('aria-pressed',String(filter===id));b.onclick=()=>{filter=id;for(const x of $('filters').children)x.setAttribute('aria-pressed',String(x.dataset.filter===filter));renderList()};$('filters').append(b)}}
function metric(k,v){const d=document.createElement('div'),a=document.createElement('small'),b=document.createElement('strong');a.textContent=k;b.textContent=v;d.append(a,b);$('metrics').append(d)}

// NASA planetary fact sheet / NASA science temperatures; days, Celsius, bar, km/s, degrees.
// Day/night extrema are examples, not global daily averages. No solid surface for giants.
const phys={
Mercury:[167,430,-180,0,4222.6,47.4,.206,.034,"Exosfera / Exosphere","Dipolo débil (~1% terrestre) / Weak dipole (~1% Earth)"],
Venus:[464,464,464,92,2802,35,.007,177.4,"CO₂, N₂","Inducido; sin dipolo interno / Induced; no intrinsic dipole"],
Earth:[15,null,null,1,24,29.8,.017,23.4,"N₂, O₂","Dipolo variable, ~25–65 µT en superficie / Variable surface dipole"],
Mars:[-65,20,-153,.01,24.7,24.1,.094,25.2,"CO₂, N₂, Ar","Campos corticales; sin dipolo global / Crustal fields; no global dipole"],
Jupiter:[-110,null,null,null,9.9,13.1,.049,3.1,"H₂, He","Magnetosfera intensa / Strong magnetosphere"],
Saturn:[-140,null,null,null,10.7,9.7,.052,26.7,"H₂, He","Dipolo casi axial / Nearly axial dipole"],
Uranus:[-195,null,null,null,17.2,6.8,.047,97.8,"H₂, He, CH₄","Campo muy inclinado y descentrado / Tilted, offset field"],
Neptune:[-200,null,null,null,16.1,5.4,.010,28.3,"H₂, He, CH₄","Campo inclinado y descentrado / Tilted, offset field"],
Moon:[-20,127,-173,0,708.7,1,.055,6.7,"Exosfera / Exosphere","Remanencia cortical / Crustal remanence"],
Pluto:[-225,null,null,.00001,153.3,4.7,.244,119.5,"N₂, CH₄, CO","No establecido / Not established"],
Titan:[-179,null,null,1.5,null,null,null,null,"N₂, CH₄","Sin dipolo intrínseco confirmado / No confirmed intrinsic dipole"],
Ganymede:[null,null,null,null,null,null,null,null,"Exosfera de O₂ / O₂ exosphere","Dipolo intrínseco / Intrinsic dipole"]
};

 // NASA NSSDC reference obliquity relative to the orbital normal, degrees.
 // Negative periods specify retrograde rotation about the conventionally north-facing axis.
 const tilt={Mercury:.034,Venus:177.4,Earth:23.4,Moon:6.7,Mars:25.2,Jupiter:3.1,Saturn:26.7,Uranus:97.8,Neptune:28.3,Pluto:119.5,Sun:7.25};
 const equatorial={Mercury:2440.53,Venus:6051.8,Earth:6378.1366,Mars:3396.19,Jupiter:71492,Saturn:60268,Uranus:25559,Neptune:24764};
 const orbitalIncl={Mercury:7.0,Venus:3.4,Earth:0,Mars:1.8,Jupiter:1.3,Saturn:2.5,Uranus:.8,Neptune:1.8,Pluto:17.2,Moon:5.1};
 const planetMaps={Sun:'sun',Mercury:'mercury',Venus:'venus_atmosphere',Earth:'earth_daymap',Moon:'moon',Mars:'mars',Jupiter:'jupiter',Saturn:'saturn',Uranus:'uranus',Neptune:'neptune',Io:'io',Europa:'europa',Ganymede:'ganymede',Callisto:'callisto',Titan:'titan',Triton:'triton'};
 const usgsMaps=new Set(['Io','Europa','Ganymede','Callisto','Titan','Triton']);
 const mapBase='https://www.solarsystemscope.com/textures/download/2k_',textureCache=new Map();
 const descriptions={
 Mercury:['Rocky world with a large metallic core, cratered terrain and a tenuous exosphere. Its 3:2 spin-orbit resonance means three rotations for two orbits.','Planeta rocoso con gran núcleo metálico, terreno craterizado y tenue exosfera. Su resonancia 3:2 implica tres rotaciones por cada dos órbitas.'],
 Venus:['Rocky planet with dense carbon dioxide clouds and slow retrograde rotation. The visible globe represents its cloud deck, not its surface.','Planeta rocoso con atmósfera densa de CO₂ y lenta rotación retrógrada. El globo visible representa sus nubes, no su superficie.'],
 Earth:['Rocky planet with liquid-water oceans, an active atmosphere and a magnetic field. The 23.4° axial tilt drives the seasons.','Planeta rocoso con océanos de agua líquida, atmósfera activa y campo magnético. La inclinación de 23,4° origina las estaciones.'],
 Mars:['Rocky planet with a thin CO₂ atmosphere, polar caps and large volcanic and canyon systems.','Planeta rocoso de atmósfera tenue de CO₂, casquetes polares y grandes sistemas volcánicos y de cañones.'],
 Jupiter:['Hydrogen-helium gas giant with differential atmospheric rotation, the Great Red Spot, a faint ring system and a strong magnetosphere. The reference rotation is System III; cloud features drift relative to it.','Gigante gaseoso de hidrógeno y helio, con rotación atmosférica diferencial, Gran Mancha Roja, anillos tenues y magnetosfera intensa. Se usa la rotación de referencia del Sistema III; las nubes derivan respecto de ella.'],
 Saturn:['Hydrogen-helium giant with a prominent icy ring system. Its internal rotation is estimated; atmospheric bands rotate differentially.','Gigante de hidrógeno y helio con un destacado sistema de anillos de hielo. Su rotación interna es estimada; las bandas atmosféricas presentan rotación diferencial.'],
 Uranus:['Ice giant with a highly tilted rotation axis and retrograde spin, resulting in extreme seasons. Its atmosphere contains methane.','Gigante helado con eje muy inclinado y rotación retrógrada, que produce estaciones extremas. Su atmósfera contiene metano.'],
 Neptune:['Ice giant with methane in its atmosphere, strong winds and a dynamic cloud system.','Gigante helado con metano en su atmósfera, vientos intensos y un sistema de nubes dinámico.'],
 Moon:['Earth’s natural satellite, in synchronous rotation; its average orbital and spin periods are approximately equal.','Satélite natural de la Tierra en rotación síncrona; sus períodos orbital y de rotación medios son aproximadamente iguales.'],
 Sun:['Our star; its plasma rotates differentially. The displayed period is a representative value, not a uniform photospheric rotation.','Nuestra estrella; su plasma presenta rotación diferencial. El período mostrado es representativo, no una rotación fotosférica uniforme.'],
 Pluto:['Dwarf planet in the Kuiper belt with a nitrogen-rich seasonal atmosphere; its rotation is synchronous with Charon.','Planeta enano del cinturón de Kuiper con atmósfera estacional rica en nitrógeno; su rotación es síncrona con Caronte.']
 };
 let phase=0,elapsed=0,lastFrame=null,lastPaint=0,showAxis=true,timeScale=1;
 function axisAngle(w){const a=tilt[w.id];return a==null?0:(a>90?a-180:a)*Math.PI/180}
 function textureKey(w){return w.id==='Jupiter'&&spectralMode==='ir'?'Jupiter:MT3':w.id} function currentTexture(){return textureCache.get(textureKey(current))}
 const cassiniMap='https://photojournal.jpl.nasa.gov/jpeg/PIA07782.jpg',cassiniPage='https://science.nasa.gov/resource/cassinis-best-maps-of-jupiter-cylindrical-map/',irPage='https://doi.org/10.17189/rkkb-6y30',irMap='https://atmos.nmsu.edu/PDS/data/PDS4/co_iss_global-maps/browse/Browse_Cassini_ISS_MT3_Jupiter_global_map_1.png';
 let spectralMode='visible',showRings=true,enhanceRings=false;
 const ringData={
 Jupiter:[['Halo',100000,122800,'#b5a797',.035],['Main',122800,129200,'#c8b9a8',.13],['Gossamer',129200,214200,'#afa395',.018]],
 Saturn:[['D',67000,74490,'#a69782',.10],['C',74490,91980,'#a99b87',.37],['B',91980,117500,'#e0ceb0',.91],['Cassini Division',117500,122050,'#635a50',.045],['A',122050,133407.5,'#c6b9a2',.76],['Encke Gap',133407.5,133732.5,'#26221d',.02],['A',133732.5,136487.5,'#c3b49d',.70],['Keeler Gap',136487.5,136522.5,'#302a25',.02],['A',136522.5,136770,'#c5b79c',.68],['F',139974,140474,'#dfceb2',.45],['G',166000,174000,'#b5b9bd',.06],['E',180000,480000,'#9db5cf',.018]]};
 const ringNames={Halo:L('Halo','Halo'),Main:L('Main ring','Anillo principal'),Gossamer:L('Gossamer rings','Anillos de gasa'),'Cassini Division':L('Cassini Division','División de Cassini'),'Encke Gap':L('Encke Gap','División de Encke'),'Keeler Gap':L('Keeler Gap','División de Keeler')};
 function spectralView(mode){spectralMode=current.id==='Jupiter'?mode:'visible';const active=spectralMode==='ir';$('spectralModes').hidden=current.id!=='Jupiter';$('visibleMode').textContent=L('Approx. visible colour · 3D','Color visible aprox. · 3D');$('irMode').textContent=L('Near infrared · 3D','Infrarrojo cercano · 3D');$('visibleMode').setAttribute('aria-pressed',String(!active));$('irMode').setAttribute('aria-pressed',String(active));cn.hidden=false;$('spectralPhoto').hidden=true;loadMap(current);draw()}
 function textureStatus(){if(irregularAxes[current.id]){$('mapCredit').hidden=true;$('graphicnote').textContent=L('Irregular triaxial schematic based on measured semiaxes; see scientific shape reference.','Modelo triaxial irregular esquemático basado en semiejes medidos; consultar ficha morfológica.');return}const e=currentTexture(),credit=$('mapCredit');credit.hidden=!e||e.state!=='ready';credit.href=spectralMode==='ir'?irPage:e?.cassini?cassiniPage:e?.usgs?'https://astrogeology.usgs.gov/':'https://www.solarsystemscope.com/textures/';credit.textContent=spectralMode==='ir'?'Li et al. (2023) · NASA PDS · Cassini ISS MT3':e?.cassini?'NASA/JPL/Space Science Institute · Cassini PIA07782':e?.usgs?'NASA / USGS Astrogeology · mission imagery':'Solar System Scope · CC BY 4.0';$('graphicnote').textContent=e?.state==='ready'?(spectralMode==='ir'?L('Cassini ISS MT3, 889 nm, 6 Dec 2000. Relative reflected intensity, not temperature. Dark grey polar strips: no data. Historical map, not live.','Cassini ISS MT3, 889 nm, 6 dic 2000. Intensidad reflejada relativa, no temperatura. Franjas polares gris oscuro: sin datos. Mapa histórico, no en vivo.'):(e.cassini?L('Cassini 11–12 Dec 2000; approximate visible colour reconstructed from 451 and 750 nm. Historical map; lighting and longitude illustrative.','Cassini 11–12 dic 2000; color visible aproximado reconstruido a partir de 451 y 750 nm. Mapa histórico; iluminación y longitud ilustrativas.'):(e.surface?L('Venus surface map beneath the clouds; illustrative colour, not visible-light cloud imagery.','Mapa de la superficie de Venus bajo las nubes; color ilustrativo, no imagen visible de las nubes.'):L('Observation-based texture projected onto a rotating globe. Lighting and initial longitude are illustrative; not a live image.','Textura basada en observaciones proyectada sobre un globo giratorio. Iluminación y longitud inicial ilustrativas; no es una imagen en vivo.')))):e?.state==='loading'?L('Loading planetary map · showing schematic globe temporarily.','Cargando mapa planetario · globo esquemático provisional.'):L('Schematic 3D globe (reference colour only); no validated global map available. Scientific data remain accessible.','Globo 3D esquemático (solo color de referencia); no hay mapa global validado. Los datos científicos siguen disponibles.')}

// Cap retained pixel buffers. The canvas, compressed images and browser caches are separate.
const smallMaps=compact.matches||navigator.connection?.saveData;
const mapW=smallMaps?1024:2048, mapH=mapW/2, cacheLimit=smallMaps?2:4;
let cancelLoading=null;
function loadMap(w){
 const key=textureKey(w),ir=key==='Jupiter:MT3';
 if(cancelLoading&&cancelLoading.key!==key)cancelLoading();
 const known=textureCache.get(key);
 if(known){
   textureCache.delete(key);textureCache.set(key,known);
   textureStatus();return;
 }
 if(!planetMaps[w.id]){textureStatus();return}
 if(textureCache.size>=cacheLimit)textureCache.delete(textureCache.keys().next().value);

 const entry={state:'loading'};textureCache.set(key,entry);textureStatus();
 const local='assets/planet-maps/'+planetMaps[w.id]+'.jpg',remote=mapBase+planetMaps[w.id]+'.jpg',urls=ir?[{url:'assets/planet-maps/jupiter-mt3-browse.png',crop:true},{url:irMap,crop:true}]:w.id==='Jupiter'?[{url:'assets/planet-maps/jupiter-cassini.jpg',cassini:true},{url:cassiniMap,cassini:true},{url:local},{url:remote}]:w.id==='Venus'?[{url:local},{url:'assets/planet-maps/venus_surface.jpg',surface:true},{url:remote}]:usgsMaps.has(w.id)?[{url:local,usgs:true}]:[{url:local},{url:remote}];
 function redraw(){if(current===w&&textureKey(w)===key){textureStatus();draw()}}
 function next(){
   const item=urls.shift();
   if(!item){entry.state='fallback';redraw();return}
   const im=new Image();
   im.decoding='async';
   let done=false;
   function detach(){
     done=true;
     clearTimeout(timer);
     im.onload=im.onerror=null;
     cancelLoading=null;
   }
   function fail(){
     if(done)return;
     detach();im.removeAttribute('src');next();
   }
   const timer=setTimeout(fail,6500);
   cancelLoading=()=>{
     if(done)return;
     detach();im.removeAttribute('src');textureCache.delete(key);
   };
   cancelLoading.key=key;
   if(/^https?:/.test(item.url))im.crossOrigin='anonymous';
   im.onload=()=>{
     if(done)return;
     const c=document.createElement('canvas');
     c.width=mapW;c.height=mapH;
     try{
       const x=c.getContext('2d',{willReadFrequently:true});
       if(item.crop){
         if(im.naturalWidth!==1000||im.naturalHeight!==750)throw Error('unexpected PDS browse layout');
         x.drawImage(im,151,151,799,373,0,0,mapW,mapH);
       }else{
         const ratio=im.naturalWidth/im.naturalHeight;
         if(ratio<1.8||ratio>2.2)throw Error('not a global map');
         x.drawImage(im,0,0,mapW,mapH);
       }
       entry.data=x.getImageData(0,0,mapW,mapH).data;
       entry.cassini=!!item.cassini;entry.usgs=!!item.usgs;entry.surface=!!item.surface;
       entry.state='ready';
     }catch{fail();return}
     finally{c.width=c.height=0}
     detach();redraw();
   };
   im.onerror=fail;im.src=item.url;
 }
 next()
 }
 function ringInfo(w){const data=ringData[w.id],panel=$('ringScience');panel.hidden=!data;$('ringToggle').hidden=!data;$('ringContrast').hidden=w.id!=='Jupiter';if(!data)return;$('ringHeading').textContent=L('Ring system · radial dimensions','Sistema de anillos · dimensiones radiales');$('ringNotes').textContent=L('IAU/USGS radii measured from planet centre. Equatorial plane; ring opening follows the camera latitude. Opacity and colour are illustrative, not calibrated photometry. Jupiter halo thickness is not resolved; diffuse rings may extend outside the frame.','Radios IAU/USGS medidos desde el centro del planeta. Plano ecuatorial; la apertura depende de la latitud de cámara. Opacidad y color ilustrativos, no fotometría calibrada. No se resuelve el espesor del halo de Júpiter; los anillos difusos pueden quedar fuera de cuadro.');$('ringRows').replaceChildren();const items=w.id==='Saturn'? [['D',67000,74490],['C',74490,91980],['B',91980,117500],['Cassini Division',117500,122050],['A',122050,136770],['Encke Gap',133407.5,133732.5],['Keeler Gap',136487.5,136522.5],['F',139974,140474],['G',166000,174000],['E',180000,480000]]:data;for(const [name,inner,outer] of items){const tr=document.createElement('tr');for(const v of [ringNames[name]||name,num(inner,1)+' km',num(outer,1)+' km',num(outer-inner,1)+' km']){const td=document.createElement('td');td.textContent=v;tr.append(td)}$('ringRows').append(tr)}}
 function drawRings(front){const data=ringData[current.id];if(!showRings||!data)return;const opening=Math.abs(Math.sin(pitch)),scale=R/equatorial[current.id];if(opening<.003)return;const start=(pitch>=0)===front?Math.PI:0;g.save();g.translate(W/2,H/2);for(const [name,inner,outer,color,alpha] of data){const ri=inner*scale,ro=outer*scale;g.beginPath();g.ellipse(0,0,ro,ro*opening,0,start,start+Math.PI);g.ellipse(0,0,ri,ri*opening,0,start+Math.PI,start,true);g.closePath();g.fillStyle=color;g.globalAlpha=Math.min(1,alpha*(enhanceRings&&current.id==='Jupiter'?5:1));g.fill();if(current.id==='Saturn'&&['A','B','C'].includes(name)){g.strokeStyle='#302a22';g.lineWidth=.35;g.globalAlpha=.13;for(let n=1;n<17;n++){const r=ri+(ro-ri)*n/17;g.beginPath();g.ellipse(0,0,r,r*opening,0,start,start+Math.PI);g.stroke()}}}g.restore()}
 function fitFactor(){return showRings&&ringData[current.id]?(current.id==='Jupiter' ? .45 : .53):1}
 function rotationRead(){const w=current,a=tilt[w.id],period=w.rotation,dir=period==null?L('unknown','desconocido'):period<0?L('retrograde','retrógrada'):L('prograde','directa');
 $('rotationRead').textContent=L('Axial tilt: ','Inclinación axial: ')+(a==null?'—':num(a,3)+'°')+' · '+L('Sidereal rotation: ','Rotación sideral: ')+(period==null?'—':num(Math.abs(period),3)+' h')+' · '+dir+' · '+L('Time scale: ','Escala temporal: ')+num(timeScale,0)+'× · '+L('Simulated elapsed: ','Tiempo simulado: ')+num(elapsed/3600,3)+' h';
 }
 function science(w){$('scienceHeading').textContent=L('Scientific context','Contexto científico');const d=descriptions[w.id];$('scienceDescription').textContent=d?d[es?1:0]:w.kind==='dwarf'?L('Dwarf planet; available physical values are reference estimates, especially for distant trans-Neptunian objects.','Planeta enano; los valores físicos disponibles son estimaciones de referencia, especialmente para objetos transneptunianos distantes.'):L('Selected natural satellite. Its listed physical parameters are approximate; shape, axial orientation and surface details may be schematic.','Satélite natural seleccionado. Sus parámetros físicos son aproximados; forma, orientación axial y superficie pueden ser esquemáticas.');const link=$('scienceSource');link.href=w.kind==='moon'?'https://ssd.jpl.nasa.gov/sats/phys_par/':'https://ssd.jpl.nasa.gov/planets/phys_par.html';link.textContent=L('JPL physical parameters','Parámetros físicos JPL');
 if(equatorial[w.id]){metric(L('Equatorial diameter','Diámetro ecuatorial'),num(2*equatorial[w.id],2)+' km');if(w.rotation)metric(L('Equatorial rotation speed (reference)','Velocidad ecuatorial de rotación (referencia)'),num(2*Math.PI*equatorial[w.id]/Math.abs(w.rotation),1)+' km/h')}
 if(orbitalIncl[w.id]!=null)metric(L('Orbital inclination','Inclinación orbital'),num(orbitalIncl[w.id],2)+'°');
 if(w.rotation)metric(L('Angular rotation rate','Velocidad angular de rotación'),num(360/Math.abs(w.rotation),4)+' °/h');
 if(w.parent==='Sun'&&w.distance&&phys[w.id]?.[6]!=null){const e=phys[w.id][6];metric(L('Perihelion (approx.)','Perihelio (aprox.)'),num(w.distance*(1-e),0)+' km');metric(L('Aphelion (approx.)','Afelio (aprox.)'),num(w.distance*(1+e),0)+' km')}
 }
 function drawAxis(){if(!showAxis||tilt[current.id]==null)return;const a=axisAngle(current),cx=W/2,cy=H/2,len=Math.min(R*1.18*zoom*fitFactor(),H/2-30),dx=Math.sin(a)*len,dy=-Math.cos(a)*len,sign=current.rotation<0?-1:1;
 g.save();g.strokeStyle='#a7d9ecba';g.lineWidth=1.5;g.setLineDash([5,5]);g.beginPath();g.moveTo(cx,cy-len);g.lineTo(cx,cy+len);g.stroke();g.setLineDash([]);g.strokeStyle='#f2cd80';g.beginPath();g.moveTo(cx-dx,cy-dy);g.lineTo(cx+dx,cy+dy);g.stroke();g.fillStyle='#f2cd80';g.beginPath();g.arc(cx+sign*dx,cy+sign*dy,4,0,2*Math.PI);g.fill();g.font='12px system-ui';g.textAlign='center';g.fillText(L('Spin axis','Eje de giro')+' · '+num(tilt[current.id],3)+'°',cx,22);g.restore()}


 // JPL SSD physical parameters, reference table: equatorial and mean radius (km), mass (kg),
 // sidereal rotation (days), geometric albedo, absolute reference V(1,0), gravity (m/s²), escape speed (km/s).
 const refPhys={Mercury:[2440.53,2439.4,3.30103e23,58.6462,.106,-.60,3.70,4.25],Venus:[6051.8,6051.8,4.86731e24,-243.018,.65,-4.47,8.87,10.36],Earth:[6378.1366,6371.0084,5.97217e24,.99726968,.367,-3.86,9.80,11.19],Mars:[3396.19,3389.50,6.41691e23,1.02595676,.150,-1.52,3.71,5.03],Jupiter:[71492,69911,1.898125e27,.41354,.52,-9.40,24.79,60.20],Saturn:[60268,58232,5.68317e26,.44401,.47,-8.88,10.44,36.09],Uranus:[25559,25362,8.68099e25,-.71833,.51,-7.19,8.87,21.38],Neptune:[24764,24622,1.024092e26,.67125,.41,-6.87,11.15,23.56],Ceres:[482.1,469.7,9.38416e20,.37809042,.090,3.34,.27,.51],Pluto:[1188.3,1188.3,1.30246e22,-6.3872,.3,-1,.62,1.21],Eris:[1200,1200,1.66e22,1.079,.84,-1.1,.77,1.36],Makemake:[717,714,3.10e21,.937,.81,-.2,.40,.76],Haumea:[870,715,4.006e21,.1631,.72,.2,.35,.78]};
 for(const w of worlds){const r=refPhys[w.id];if(r){w.radius=r[1];w.mass=r[2];w.rotation=r[3]*24;w.gravity=r[6];equatorial[w.id]=r[0]}}
 tilt.Jupiter=3.13;tilt.Earth=23.44;orbitalIncl.Jupiter=1.304;
 const polar={Mercury:2438.26,Venus:6051.8,Earth:6356.752,Mars:3376.2,Jupiter:66854,Saturn:54364,Uranus:24973,Neptune:24341};
 const rings=new Set(['Jupiter','Saturn','Uranus','Neptune','Haumea']);
 const naif={Sun:10,Mercury:199,Venus:299,Earth:399,Moon:301,Mars:499,Jupiter:599,Saturn:699,Uranus:799,Neptune:899,Pluto:999,Io:501,Europa:502,Ganymede:503,Callisto:504,Phobos:401,Deimos:402,Mimas:601,Enceladus:602,Tethys:603,Dione:604,Rhea:605,Titan:606,Iapetus:608,Miranda:705,Ariel:701,Umbriel:702,Titania:703,Oberon:704,Triton:801,Nereid:802,Charon:901};
 const exploration={Mercury:'Mariner 10 · MESSENGER · BepiColombo',Venus:'Venera · Magellan · Venus Express · Akatsuki',Earth:'Landsat · Sentinel · Terra · Aqua',Moon:'Luna · Apollo · Lunar Reconnaissance Orbiter · Chandrayaan',Mars:'Viking · Mars Express · Curiosity · Perseverance · MAVEN',Jupiter:'Pioneer 10/11 · Voyager 1/2 · Galileo · Juno · JUICE · Europa Clipper',Saturn:'Pioneer 11 · Voyager 1/2 · Cassini–Huygens',Uranus:'Voyager 2',Neptune:'Voyager 2',Pluto:'New Horizons',Ceres:'Dawn',Sun:'SOHO · SDO · Parker Solar Probe · Solar Orbiter',Titan:'Cassini–Huygens',Europa:'Galileo · Europa Clipper · JUICE',Ganymede:'Galileo · JUICE',Io:'Galileo · Juno',Callisto:'Galileo · JUICE',Enceladus:'Cassini',Triton:'Voyager 2',Phobos:'Mars Express',Deimos:'Mars Reconnaissance Orbiter',Charon:'New Horizons'};
 const factNames=new Set(['Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto']);
 function academic(w){
 const r=refPhys[w.id],earth=byId.get('Earth'),vol=4/3*Math.PI*w.radius**3;
 metric(L('Equivalent spherical volume','Volumen esférico equivalente'),num(vol,0)+' km³');
 metric(L('Equivalent spherical area','Área esférica equivalente'),num(4*Math.PI*w.radius**2,0)+' km²');
 metric(L('Mean radius / Earth','Radio medio / Tierra'),num(w.radius/earth.radius,4)+' ×');
 if(w.mass){metric(L('Mass / Earth','Masa / Tierra'),num(w.mass/earth.mass,8)+' ×');metric(L('Gravitational parameter GM (derived)','Parámetro gravitacional GM (derivado)'),num(6.67430e-20*w.mass,5)+' km³/s²')}
 if(r){metric(L('Geometric albedo (JPL)','Albedo geométrico (JPL)'),num(r[4],3));metric(L('Reference visual magnitude V(1,0)','Magnitud visual de referencia V(1,0)'),num(r[5],2));metric(L('Equatorial gravity (JPL, non-rotating)','Gravedad ecuatorial (JPL, sin rotación)'),num(r[6],2)+' m/s²');metric(L('Escape velocity (JPL)','Velocidad de escape (JPL)'),num(r[7],2)+' km/s')}
 if(polar[w.id]){metric(L('Polar radius','Radio polar'),num(polar[w.id],3)+' km');metric(L('Flattening','Achatamiento'),num((equatorial[w.id]-polar[w.id])/equatorial[w.id]*100,3)+' %')}
 if(w.distance){metric(L('Semimajor axis (approx.)','Semieje mayor (aprox.)'),num(w.distance/149597870.7,6)+' AU');metric(L('Light travel time over semimajor axis','Tiempo de viaje de luz sobre semieje mayor'),num(w.distance/299792.458/60,4)+' min')}
 if(w.period){metric(L('Orbital period in Julian years','Período orbital en años julianos'),num(w.period/365.25,5));if(w.distance)metric(L('Mean orbital speed, circular approximation','Velocidad orbital media, aproximación circular'),num(2*Math.PI*w.distance/(w.period*86400),3)+' km/s')}
 if(w.kind==='planet'||w.kind==='dwarf'){metric(L('Ring system','Sistema de anillos'),rings.has(w.id)?L('Yes','Sí'):L('None known','Ninguno conocido'));metric(L('Moons in this atlas (not a census)','Lunas en este atlas (no es un censo)'),String(worlds.filter(x=>x.parent===w.id).length))}
 if(naif[w.id])metric('NAIF / SPICE ID',String(naif[w.id]));
 if(exploration[w.id])metric(L('Selected exploration missions / programmes','Misiones y programas de exploración seleccionados'),exploration[w.id]);
 if(w.id==='Jupiter'){metric(L('Atmosphere by volume (approx.)','Atmósfera por volumen (aprox.)'),'H₂ 89.8% · He 10.2%');metric(L('Temperature at 1 bar','Temperatura a 1 bar'),'165 K / −108 °C');metric(L('Temperature at 0.1 bar','Temperatura a 0,1 bar'),'112 K / −161 °C');metric(L('Atmospheric scale height','Altura de escala atmosférica'),'27 km');metric(L('Reference wind speed, low latitudes','Viento de referencia, latitudes bajas'),'≤150 m/s');metric(L('Bond albedo (NSSDC)','Albedo de Bond (NSSDC)'),'0.343');metric(L('Magnetic field at reference radius (model)','Campo magnético al radio de referencia (modelo)'),'4–13 G');metric(L('Magnetic dipole tilt (model)','Inclinación del dipolo magnético (modelo)'),'9.4°');metric(L('Synodic period','Período sinódico'),'398.88 d');metric(L('J2000 ascending node','Nodo ascendente J2000'),'100.55615°')}
 const link=$('scienceSource');if(factNames.has(w.id)){link.href='https://nssdc.gsfc.nasa.gov/planetary/factsheet/'+w.id.toLowerCase()+'fact.html';link.textContent=L('NASA detailed fact sheet','Ficha detallada NASA')}
 }

const sciAudio={Mars:["Micrófono Perseverance · viento","Perseverance microphone · wind","https://science.nasa.gov/resource/perseverance-rovers-supercam-records-wind-on-mars/"],Saturn:["Cassini · ondas de plasma y radio","Cassini · plasma and radio waves","https://science.nasa.gov/resource/sound-of-saturn-radio-emissions-of-the-planet-and-enceladus/"],Enceladus:["Cassini · interacción con Saturno","Cassini · Saturn interaction","https://science.nasa.gov/resource/sound-of-saturn-radio-emissions-of-the-planet-and-enceladus/"],Jupiter:["Chandra · sonificación de datos","Chandra · data sonification","https://www.nasa.gov/missions/chandra/listen-to-this-months-planetary-parade-with-nasas-chandra/"],Uranus:["Chandra · sonificación de datos","Chandra · data sonification","https://www.nasa.gov/missions/chandra/listen-to-this-months-planetary-parade-with-nasas-chandra/"],Neptune:["Voyager 2 · ondas de plasma","Voyager 2 · plasma waves","https://space.physics.uiowa.edu/plasma-wave/space-audio/"],Earth:["Van Allen Probes · ondas electromagnéticas","Van Allen Probes · electromagnetic waves","https://space.physics.uiowa.edu/plasma-wave/space-audio/"]};
function physics(w){const p=phys[w.id],g0=w.gravity??(w.mass?6.67430e-11*w.mass/(w.radius*1000)**2:null);metric(L('Gravity relative to Earth','Gravedad relativa a la Tierra'),g0==null?'—':num(g0/9.80665,3)+' g');if(!p){metric(L('Thermal / magnetic data','Datos térmicos y magnéticos'),L('Not catalogued','No incorporados'));return}const [t,d,n,pr,day,v,e,ax,atm,mag]=p,giant=['Jupiter','Saturn','Uranus','Neptune'].includes(w.id),temp=x=>x==null?'—':num(x)+' °C / '+num(x+273.15,1)+' K';metric(giant?L('Atmospheric temperature (≈ 1 bar, NASA, rounded)','Temperatura atmosférica (≈ 1 bar, NASA, redondeada)'):L('Approximate mean surface temperature','Temperatura superficial media aproximada'),temp(t));metric(L('Day / hot example','Día / ejemplo cálido'),temp(d));metric(L('Night / cold example','Noche / ejemplo frío'),temp(n));metric(L('Pressure','Presión'),pr==null?'—':pr===0?L('Trace / negligible','Trazas / despreciable'):num(pr,5)+' bar');metric(L('Solar day','Día solar'),day==null?'—':num(day)+' h');metric(L('Orbital velocity','Velocidad orbital'),v==null?'—':num(v)+' km/s');metric(L('Eccentricity','Excentricidad'),num(e,3));metric(L('Axial tilt','Inclinación axial'),ax==null?'—':num(ax,3)+'°');metric(L('Atmosphere','Atmósfera'),atm.split(' / ')[es?0:1]||atm);metric(L('Magnetic field','Campo magnético'),mag.split(' / ')[es?0:1]||mag);if(w.parent==='Sun'&&w.distance)metric(L('Mean solar irradiance (estimate)','Irradiancia solar media (estimación)'),num(1361/(w.distance/149597870.7)**2,1)+' W/m²');if(giant)metric(L('Day/night temperature','Temperatura día/noche'),L('No solid surface; depends on pressure, latitude and weather.','Sin superficie sólida; depende de presión, latitud y meteorología.'));else if(w.id==='Earth')metric(L('Day/night temperature','Temperatura día/noche'),L('Varies by location and season; no single global pair.','Varía por lugar y estación; no hay un par global único.'))}
function scientificAudio(w){const a=sciAudio[w.id],link=$('realAudio');if(a){link.href=a[2];link.textContent=(es?a[0]:a[1])+' ↗'}else{link.href='https://www.nasa.gov/historical-sounds/';link.textContent=L('NASA archive — specific recording not catalogued','Archivo NASA — grabación específica no incorporada')+' ↗'}$('audioScienceNote').textContent=L('Scientific archive: microphone audio, plasma/radio signals or data sonification as labelled. The internal player is synthetic, not a recording.','Archivo científico: audio de micrófono, señales de plasma/radio o sonificación de datos según etiqueta. El reproductor interno es sintético, no una grabación.')}
const refP={"Mercury":["2440.53","0.04","2439.4","0.1","0.330103","0.000021","5.4289","0.0007","58.6462","0.2408467","0.106","3.70","4.25"],"Venus":["6051.8","1.0","6051.8","1.0","4.86731","0.00023","5.243","0.003","-243.018","0.61519726","0.65","8.87","10.36"],"Earth":["6378.1366","0.0001","6371.0084","0.0001","5.97217","0.00028","5.5134","0.0003","0.99726968","1.0000174","0.367","9.80","11.19"],"Mars":["3396.19","0.1","3389.50","0.2","0.641691","0.000030","3.9340","0.0007","1.02595676","1.8808476","0.150","3.71","5.03"],"Jupiter":["71492","4","69911","6","1898.125","0.088","1.3262","0.0003","0.41354","11.862615","0.52","24.79","60.20"],"Saturn":["60268","4","58232","6","568.317","0.026","0.6871","0.0002","0.44401","29.447498","0.47","10.44","36.09"],"Uranus":["25559","4","25362","7","86.8099","0.0040","1.270","0.001","-0.71833","84.016846","0.51","8.87","21.38"],"Neptune":["24764","15","24622","19","102.4092","0.0048","1.638","0.004","0.67125","164.79132","0.41","11.15","23.56"],"Ceres":["482.1",null,"469.7",null,"938.416","0.013","2.162","0.008","0.37809042","4.61","0.090","0.27","0.51"],"Pluto":["1188.3","1.6","1188.3","1.6","13024.6","6.0","1.853","0.004","-6.3872","247.92065","0.3","0.62","1.21"],"Eris":["1200","50","1200","50","16600","200","2.3","0.3","1.079","557.56","0.84","0.77","1.36"],"Makemake":["717","7","714","7","3100",null,"2.1",null,"0.937","307.54","0.81","0.40","0.76"],"Haumea":["870",null,"715",null,"4006","40","2.6",null,"0.1631","284.81","0.72","0.35","0.78"]},refM={"Moon":["4902.800","0.001","1737.4","0.1","3.344","0.001","DE440"],"Phobos":["0.0007087","0.0000006","11.08","0.04","1.872","0.076","MAR097"],"Deimos":["0.0000962","0.0000028","6.2","0.24","1.471","0.166","MAR097"],"Io":["5959.91547","0.00135","1821.49","0.50","3.5276","0.0029","JUP365"],"Europa":["3202.71210","0.00181","1560.80","0.30","3.0130","0.0017","JUP365"],"Ganymede":["9887.83275","0.00247","2631.20","1.70","1.9416","0.0038","JUP365"],"Callisto":["7179.28340","0.00324","2410.30","1.50","1.8340","0.0034","JUP365"],"Mimas":["2.50349","0.00014","198.20","0.40","1.1501","0.0070","SAT441"],"Enceladus":["7.21037","0.00009","252.10","0.20","1.6097","0.0038","SAT441"],"Tethys":["41.21353","0.00031","531.10","0.60","0.9840","0.0033","SAT441"],"Dione":["73.11607","0.00005","561.40","0.40","1.4781","0.0032","SAT441"],"Rhea":["153.94175","0.00041","763.50","0.60","1.2372","0.0029","SAT441"],"Titan":["8978.13710","0.00025","2574.76","0.02","1.8814","0.0001","SAT441"],"Iapetus":["120.51511","0.00242","734.30","2.80","1.0887","0.0125","SAT441"],"Ariel":["83.5","1.4","578.9","0.6","1.539","0.026","URA111"],"Umbriel":["85.1","1.9","584.7","2.8","1.523","0.041","URA111"],"Titania":["226.9","4.1","788.9","1.8","1.653","0.032","URA111"],"Oberon":["205.3","5.8","761.4","2.6","1.664","0.050","URA111"],"Miranda":["4.3","0.2","235.8","0.7","1.178","0.053","URA111"],"Triton":["1428.49546","0.61603","1352.60","2.40","2.0649","0.0110","NEP097"],"Nereid":[null,null,"170.00","25.00",null,null,"NEP101"],"Charon":["106.1","0.3","606.0","0.5","1.853","0.004","PLU060"]};
let researchRecord=null;
function compareRadii(){
 const list=$('radii');list.replaceChildren();
 const pair=['bodyA','bodyB'].map(k=>$(k).value);
 const sizes=pair.map(k=>k==='Sun'?695700:Number(refP[k]?.[2]??refM[k]?.[2]));
 const max=Math.max(...sizes);
 pair.forEach((id,i)=>{
   const text=document.createElement('p'),bar=document.createElement('div');
   text.textContent=label(byId.get(id))+' · '+sizes[i].toLocaleString(es?'es-AR':'en-US',{maximumFractionDigits:5})+' km';
   bar.style.cssText='height:10px;background:'+(i?'#d9b676':'#96d7f6')+';width:'+100*sizes[i]/max+'%';
   list.append(text,bar);
 });
}
for(const k of ['bodyA','bodyB']){
 const sel=$(k);
 for(const w of worlds)sel.add(new Option(label(w),w.id));
 sel.value=k==='bodyA'?'Earth':'Moon';sel.onchange=compareRadii;
}
compareRadii();
function researchReference(w){
 const links=$('atlas-links');links.replaceChildren();
 function link(text,href){const a=document.createElement('a');a.textContent=text;a.href=href;links.append(a)}
 const base=es?'es/':'',p=['Sun','Mercury','Venus','Earth','Moon','Mars','Jupiter','Saturn','Uranus','Neptune','Pluto'].includes(w.id)?w.id:['Io','Europa','Ganymede','Callisto'].includes(w.id)?'moon-'+w.id.toLowerCase():null;
 if(p)link(L('Open in planetarium','Abrir en el planetario'),base+'planetario.html?mode=solar&body='+encodeURIComponent(p));
 if(p&&p!=='Earth'&&!p.startsWith('moon-'))link(L('Check Horizons sample','Ver muestra de Horizons'),base+'science.html#reference');
 link(L('Reference table','Tabla de referencia'),base+'planets.html#ref-'+w.id);
 links.lastChild.onclick=e=>{e.preventDefault();const r=$('ref-'+w.id);r.open=true;r.scrollIntoView({block:'center'})};
 const a=refP[w.id],b=refM[w.id],entries=[],add=(key,en,sp,value,sigma,unit)=>entries.push({key,quantity:L(en,sp),value:value??null,published_uncertainty:sigma??null,unit});
 const source=a?'https://ssd.jpl.nasa.gov/planets/phys_par.html':b?'https://ssd.jpl.nasa.gov/sats/phys_par/':'https://doi.org/10.3847/0004-6256/152/2/41';
 if(a){const mu=w.kind==='dwarf'?'10^18 kg':'10^24 kg';add('equatorial_radius','Equatorial radius','Radio ecuatorial',a[0],a[1],'km');add('mean_radius','Volume-equivalent radius','Radio volumétrico equivalente',a[2],a[3],'km');add('mass','Mass','Masa',a[4],a[5],mu);add('density','Bulk density (derived)','Densidad global (derivada)',a[6],a[7],'g/cm³');add('rotation','Signed sidereal rotation','Rotación sideral con signo',a[8],null,'d');add('orbit','Sidereal orbital period','Período orbital sideral',a[9],null,'y');add('albedo','Geometric albedo','Albedo geométrico',a[10],({Ceres:'0.003',Makemake:'0.02'})[w.id], '1');add('gravity','Equatorial gravity','Gravedad ecuatorial',a[11],null,'m/s²');add('escape','Escape velocity','Velocidad de escape',a[12],null,'km/s')}
 if(b){add('GM','Gravitational parameter GM','Parámetro gravitacional GM',b[0],b[1],'km³/s²');add('mean_radius','Volume-equivalent radius','Radio volumétrico equivalente',b[2],b[3],'km');add('density','Bulk density (derived from GM and radius)','Densidad global (derivada de GM y radio)',b[4],b[5],'g/cm³')}
 if(w.id==='Sun'){add('nominal_radius','Nominal solar radius','Radio solar nominal','6.957e8',null,'m');add('nominal_GM','Nominal solar mass parameter','Parámetro de masa solar nominal','1.3271244e20',null,'m³/s²');add('nominal_luminosity','Nominal solar luminosity','Luminosidad solar nominal','3.828e26',null,'W');add('nominal_temperature','Nominal effective temperature','Temperatura efectiva nominal','5772',null,'K');add('nominal_irradiance','Nominal total solar irradiance at 1 au','Irradiancia solar total nominal a 1 ua','1361',null,'W/m²')}
 $('researchReference').hidden=!entries.length;$('approxTitle').textContent=L('Additional approximate values and models','Valores y modelos adicionales aproximados');$('approxNote').textContent=L('Not individually validated: approximate values, illustrative models, and calculated quantities. Do not use as a primary research dataset.','No validados individualmente: valores aproximados, modelos ilustrativos y magnitudes calculadas. No utilizar como conjunto primario de investigación.');
 $('refTitle').textContent=L('Reference physical parameters','Parámetros físicos de referencia');$('refMeta').textContent=(w.id==='Sun'?'IAU 2015 B3 · nominal constants':'NASA/JPL SSD · '+(b?'GM: '+b[6]:'Planetary Physical Parameters'))+' · '+(w.id==='Ariel'?'2026-12-20':'2026-12-15');
 for(const [id,en,sp] of [['refQuantity','Quantity','Magnitud'],['refValue','Value','Valor'],['refSigma','Published uncertainty','Incertidumbre publicada'],['refUnit','Unit','Unidad']])$(id).textContent=L(en,sp);
 $('refRows').replaceChildren();for(const e of entries){const tr=$('refRows').insertRow();for(const x of [e.quantity,e.value??'—',e.published_uncertainty==null?'—':'±'+e.published_uncertainty,e.unit]){const td=tr.insertCell();td.textContent=x;td.style.padding='6px';td.style.borderBottom='1px solid var(--line)'}}
 $('refNote').textContent=L('Dash = not supplied in this selection, not zero uncertainty. For giant planets, radii refer to the conventional pressure level. Nominal solar constants are defined conversion factors, not measurements. See original references and definitions before scientific use.','Guion = no informado en esta selección, no incertidumbre cero. En planetas gigantes los radios corresponden al nivel de presión convencional. Las constantes solares nominales son factores de conversión definidos, no mediciones. Consultar las referencias y definiciones originales antes del uso científico.');
 $('refSource').href=source;$('refSource').textContent=L('Original source ↗','Fuente original ↗');researchRecord={body:w.id,source,retrieved:w.id==='Ariel'?'2026-12-20':'2026-12-15',GM_reference:b?.[6]??null,entries};
}
function exportResearch(format){if(!researchRecord)return;const q=x=>'"'+String(x??'').replaceAll('"','""')+'"';const data=format==='json'?JSON.stringify(researchRecord,null,2):[['body','key','quantity','value','published_uncertainty','unit','source','retrieved','GM_reference'],...researchRecord.entries.map(e=>[researchRecord.body,e.key,e.quantity,e.value,e.published_uncertainty,e.unit,researchRecord.source,researchRecord.retrieved,researchRecord.GM_reference])].map(r=>r.map(q).join(',')).join('\n');const u=URL.createObjectURL(new Blob([data],{type:format==='json'?'application/json':'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='HELIOS-'+researchRecord.body+'-reference.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$('refCsv').onclick=()=>exportResearch('csv');$('refJson').onclick=()=>exportResearch('json');
function refreshDistances(w){
  $('ephem').textContent='';try{if(window.Astronomy&&w.kind!=='moon'&&w.id!=='Sun'){const v=Astronomy.HelioVector(w.id,new Date());$('ephem').textContent=L('Computed distance to the Sun now: ','Distancia calculada al Sol ahora: ')+num(Math.hypot(v.x,v.y,v.z),4)+' AU · '+new Date().toISOString().slice(0,16)+' UTC'}else if(window.Astronomy&&w.id==='Moon'){const v=Astronomy.GeoMoon(new Date());$('ephem').textContent=L('Computed distance to Earth now: ','Distancia calculada a la Tierra ahora: ')+num(Math.hypot(v.x,v.y,v.z)*149597870.7,0)+' km'}}catch{}if(window.Astronomy&&w.kind==='planet'&&w.id!=='Earth'){try{const t=new Date(),v=Astronomy.GeoVector(w.id,t,true),d=Math.hypot(v.x,v.y,v.z);metric(L('Calculated distance to Earth now','Distancia calculada a la Tierra ahora'),num(d,5)+' AU / '+num(d*149597870.7,0)+' km');metric(L('One-way light time (calculated)','Tiempo de luz de ida (calculado)'),num(d*499.0048/60,2)+' min');const il=Astronomy.Illumination(w.id,t);if(Number.isFinite(il.mag))metric(L('Calculated apparent magnitude','Magnitud aparente calculada'),num(il.mag,2));if(Number.isFinite(il.phase_angle))metric(L('Calculated phase angle','Ángulo de fase calculado'),num(il.phase_angle,2)+'°')}catch{}}
}
// Do not block first paint or download ephemerides for readers who never reach them.
function loadDistances(){
  if(window.Astronomy)return;
  const script=document.createElement('script');
  script.src='vendor/astronomy.browser.min.js';
  script.onload=()=>refreshDistances(current);
  script.onerror=()=>{$('ephem').textContent=L('Live distances unavailable.','Distancias actuales no disponibles.')};
  document.head.append(script);
}
if('IntersectionObserver' in window){
  const distances=new IntersectionObserver(entries=>{
    if(!entries.some(e=>e.isIntersecting))return;
    distances.disconnect();
    loadDistances();
  },{rootMargin:'400px'});
  distances.observe($('ephem'));
}else loadDistances();

function choose(w,update=true){stopSound();current=w;const shape=irregularAxes[w.id];$('shapeReference').hidden=!shape;if(shape){$('shapeTitle').textContent=L('Measured shape parameters','Parámetros morfológicos medidos');$('shapeFacts').textContent=(w.id==='Deimos'?'a = 8.04 ± 0.08 km; b = 5.89 ± 0.06 km; c = 5.11 ± 0.05 km; R = 6.27 ± 0.07 km':'a = 12.95 ± 0.04 km; b = 11.30 ± 0.04 km; c = 9.16 ± 0.03 km; R = 11.08 ± 0.04 km');$('shapeNote').textContent=L('Best-fit ellipsoid semiaxes and mean radius from stereophotoclinometry (Ernst et al., 2023). This viewer uses an approximate irregular mesh, not the measured SPC surface. No crater positions or elevation values are implied.','Semiejes del elipsoide ajustado y radio medio por estereofotoclinometría (Ernst et al., 2023). Este visor utiliza una malla irregular aproximada, no la superficie SPC medida. No representa posiciones reales de cráteres ni cotas topográficas.');}$('name').textContent=label(w);
pick.textContent=L('Choose a world','Elegir un astro')+' · '+label(w);
$('kind').textContent=kind(w)+(w.parent?' · '+label(byId.get(w.parent)):'');$('metrics').replaceChildren();metric(L('Mean radius','Radio medio'),num(w.radius)+' km');metric(L('Mean diameter','Diámetro medio'),num(w.radius*2)+' km');metric(L('Mass','Masa'),w.mass==null?'—':w.mass.toExponential(3)+' kg');metric(L('Mean density','Densidad media'),w.mass==null?'—':num(w.mass/(4/3*Math.PI*(w.radius*1000)**3),0)+' kg/m³');metric(L('Orbital period','Período orbital'),w.period==null?'—':num(w.period,3)+' '+L('days','días'));metric(L('Mean orbital distance','Distancia orbital media'),w.distance==null?'—':num(w.distance,0)+' km');metric(L('Sidereal rotation','Rotación sideral'),w.rotation==null?'—':num(Math.abs(w.rotation),2)+' h'+(w.rotation<0?' ↶':''));metric(L('Reference gravity (see sources)','Gravedad de referencia (ver fuentes)'),w.gravity==null?'—':num(w.gravity,3)+' m/s²');metric(L('Escape speed (approx.)','Velocidad de escape (aprox.)'),w.mass==null?'—':num(Math.sqrt(2*6.67430e-11*w.mass/(w.radius*1000))/1000,3)+' km/s');physics(w);science(w);academic(w);researchReference(w);const family=worlds.filter(x=>x.parent===w.id||x.id===w.parent||(w.kind==='moon'&&x.parent===w.parent&&x!==w));$('family').replaceChildren();for(const x of family){const b=document.createElement('button');b.type='button';b.textContent=label(x);b.onclick=()=>choose(x);$('family').append(b)}refreshDistances(w);$('audioinfo').textContent=L('Synthesized tone: orbital period mapped logarithmically to audible frequency; no real recording.','Tono sintetizado: período orbital transformado logarítmicamente en frecuencia audible; no es una grabación real.');$('realAudio').href=w.id==='Sun'?'https://www.nasa.gov/solar-system/sounds-of-the-sun/':['Jupiter','Saturn','Uranus'].includes(w.id)?'https://www.nasa.gov/missions/chandra/listen-to-this-months-planetary-parade-with-nasas-chandra/':w.id==='Mars'?'https://svs.gsfc.nasa.gov/14983/':'https://www.nasa.gov/data-sonifications/';scientificAudio(w);yaw=0;pitch=ringData[w.id] ? .45 : 0;zoom=1;phase=0;elapsed=0;lastFrame=null;ringInfo(w);spectralView('visible');rotationRead();$('zoomLevel').value=1;$('zoomRead').textContent='1.00×';renderList();if(update){const u=new URL(location.href);u.searchParams.set('body',w.id);history.replaceState(null,'',u)}}
// Ernst et al. (2023), doi:10.1186/s40623-023-01814-7. Approximate display meshes,
 // not the published SPC topography. Axes in km; schematic irregularity has no geographic meaning.
const irregularAxes={Deimos:[8.04,5.89,5.11],Phobos:[12.95,11.30,9.16]};
function drawIrregular(w){
 const axes=irregularAxes[w.id],a=axes[0],b=axes[1],c=axes[2],co=Math.cos(yaw+phase),si=Math.sin(yaw+phase),cp=Math.cos(pitch),sp=Math.sin(pitch),verts=[],faces=[],n=32,m=56;
 for(let j=0;j<=n;j++){const t=Math.PI*j/n,st=Math.sin(t),ct=Math.cos(t);for(let i=0;i<m;i++){const p=2*Math.PI*i/m,u=st*Math.cos(p),v=ct,q=st*Math.sin(p);const shape=1+.045*Math.sin(3*p+1.1)*st*st+.035*Math.cos(5*p-2*t)*st+.025*Math.sin(4*t+p)*st;const x=a*u*shape/a,y=c*v*shape/a,z=b*q*shape/a,rx=x*co-z*si,rz=x*si+z*co;verts.push([rx,y*cp-rz*sp,y*sp+rz*cp])}}
 function face(i,j,k){const A=verts[i],B=verts[j],C=verts[k],u=B.map((x,i)=>x-A[i]),v=C.map((x,i)=>x-A[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],len=Math.hypot(...normal);if(len<1e-9)return;const center=A.map((x,i)=>(x+B[i]+C[i])/3);if(normal.reduce((sum,x,i)=>sum+x*center[i],0)<0)for(let i=0;i<3;i++)normal[i]*=-1;if(normal[2]<=0)return;const light=.19+.81*Math.max(0,(-.48*normal[0]-.34*normal[1]+.81*normal[2])/len);faces.push({p:[A,B,C],z:center[2],light})}
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){const x=j*m+i,y=j*m+(i+1)%m,z=x+m,k=y+m;face(x,y,z);face(y,k,z)}
 faces.sort((a,b)=>a.z-b.z);const hex=w.color,base=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));g.save();g.translate(W/2,H/2);g.scale(zoom*fitFactor(),zoom*fitFactor());g.rotate(axisAngle(w));for(const f of faces){const col='rgb('+base.map(v=>Math.round(v*f.light)).join(',')+')';g.beginPath();f.p.forEach((v,i)=>i?g.lineTo(v[0]*R,v[1]*R):g.moveTo(v[0]*R,v[1]*R));g.closePath();g.fillStyle=col;g.strokeStyle=col;g.lineWidth=.7;g.fill();g.stroke()}g.restore();drawAxis();g.save();g.font='12px system-ui';g.textAlign='center';g.fillStyle='#b8c6d5';g.fillText(L('TRIAXIAL SCHEMATIC · not measured topography','MODELO TRIAXIAL ESQUEMÁTICO · no topografía medida'),W/2,H-18);g.restore()
}
function draw(){g.fillStyle='#08090c';g.fillRect(0,0,W,H);for(let i=0;i<120;i++){g.fillStyle=i%7?'#65717c':'#c3cbd5';g.fillRect((i*.61803398875%1)*W,(i*.41421356237%1)*H,i%7?1:2,i%7?1:2)}if(irregularAxes[current.id]){drawIrregular(current);return}g.save();g.translate(W/2,H/2);g.scale(zoom*fitFactor(),zoom*fitFactor());g.rotate(axisAngle(current));g.translate(-W/2,-H/2);const w=current;if(spectralMode==='ir'&&!currentTexture()?.data){g.restore();g.fillStyle='#b2b8c1';g.textAlign='center';g.font='16px system-ui';g.fillText(L('Infrared map unavailable · select visible colour','Mapa infrarrojo no disponible · selecciona color visible'),W/2,H/2);return}const hex=w.color,r=parseInt(hex.slice(1,3),16),gr=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),co=Math.cos(yaw+phase),si=Math.sin(yaw+phase),cp=Math.cos(pitch),sp=Math.sin(pitch);drawRings(false);const out=pixels.data,tex=currentTexture()?.data;for(let j=0;j<N;j++){const y=(j+0.5-R)/R;for(let i=0;i<N;i++){const x=(i+.5-R)/R,k=(j*N+i)*4,d=x*x+y*y;if(d>=1){out[k+3]=0;continue}const z=Math.sqrt(1-d),v=y*cp+z*sp,t=z*cp-y*sp,u=x*co+t*si,q=t*co-x*si,lon=Math.atan2(u,q),lat=Math.asin(Math.max(-1,Math.min(1,v)));let rr=r,gg=gr,bb=b,f=1;if(tex){const tx=((Math.floor((lon/(2*Math.PI)+.5)*mapW)%mapW)+mapW)%mapW,ty=Math.min(mapH-1,Math.max(0,Math.floor((lat/Math.PI+.5)*mapH))),idx=(ty*mapW+tx)*4;rr=tex[idx];gg=tex[idx+1];bb=tex[idx+2]}if(spectralMode==='ir'&&(lat< -87*Math.PI/180||lat>79*Math.PI/180)){rr=gg=bb=48}const light=spectralMode==='ir'?1:w.texture==='sun'?.9+.16*z:Math.max(.15,.23+.77*Math.max(0,-x*.48-y*.34+z*.81));out[k]=rr*f*light;out[k+1]=gg*f*light;out[k+2]=bb*f*light;out[k+3]=255}}lg.putImageData(pixels,0,0);const obl=polar[w.id]&&equatorial[w.id]?Math.sqrt(Math.sin(pitch)**2+(polar[w.id]/equatorial[w.id])**2*Math.cos(pitch)**2):1;g.drawImage(layer,W/2-R,H/2-R*obl,2*R,2*R*obl);drawRings(true);g.restore();drawAxis();if(!tex){g.save();g.font='12px system-ui';g.textAlign='center';g.fillStyle='#b8c6d5';g.fillText(currentTexture()?.state==='loading'?L('Loading map · schematic globe','Cargando mapa · globo esquemático'):L('SCHEMATIC MODEL · no global map','MODELO ESQUEMÁTICO · sin mapa global'),W/2,H-18);g.restore()}}
let visible=true, redrawFrame=0;
function step(dx,dy){
  yaw+=dx;pitch=Math.max(-1.45,Math.min(1.45,pitch+dy));
  if(!redrawFrame)redrawFrame=requestAnimationFrame(()=>{redrawFrame=0;draw()});
}
function syncRotation(){
  lastFrame=null;
  if(raf)cancelAnimationFrame(raf);
  raf=spinning&&visible&&!document.hidden?requestAnimationFrame(animate):0;
}
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{
    visible=entries.at(-1).isIntersecting;
    syncRotation();
  }).observe(cn);
}
function animate(t){if(!spinning||!visible||document.hidden){raf=0;lastFrame=null;return}if(lastFrame!==null){const dt=Math.max(0,(t-lastFrame)/1000)*timeScale;elapsed+=dt;if(current.rotation)phase=(phase-2*Math.PI*dt/(current.rotation*3600))%(2*Math.PI)}lastFrame=t;if(t-lastPaint>=33){draw();rotationRead();lastPaint=t}raf=requestAnimationFrame(animate)}
function stopSound(){for(const o of oscillators){try{o.stop();o.disconnect()}catch{}}oscillators=[];if(gain){try{gain.disconnect()}catch{}gain=null}}
async function playSound(){stopSound();const AC=window.AudioContext||window.webkitAudioContext;if(!AC){$('audioinfo').textContent=L('Audio unavailable in this browser.','Audio no disponible en este navegador.');return}try{ctxAudio=ctxAudio||new AC();await ctxAudio.resume();const f=440/(1+Math.log10(1+(current.period||25))*0.65),t=ctxAudio.currentTime;gain=ctxAudio.createGain();gain.gain.setValueAtTime(0,t);const volume=Number($('volume').value)/100*.1;gain.gain.linearRampToValueAtTime(volume,t+.25);gain.gain.setValueAtTime(volume,t+3.8);gain.gain.linearRampToValueAtTime(0,t+4.5);gain.connect(ctxAudio.destination);for(const ratio of [1,1.5,2.01]){const o=ctxAudio.createOscillator();o.type='sine';o.frequency.value=f*ratio;o.connect(gain);o.start(t);o.stop(t+4.5);oscillators.push(o)}$('audioinfo').textContent=L('Educational tone · ','Tono didáctico · ')+num(f,1)+' Hz · '+L('4.5 seconds, not a recording.','4,5 segundos, no es una grabación.')}catch(e){$('audioinfo').textContent=L('Could not start audio.','No se pudo iniciar el audio.')}}
$('lang').onclick=()=>{const u=new URL(location.href);if(es)u.searchParams.delete('lang');else u.searchParams.set('lang','es');location.href=u.href};$('search').oninput=renderList;$('spin').onclick=()=>{spinning=!spinning;lastFrame=null;$('spin').setAttribute('aria-pressed',String(spinning));syncRotation()};function setZoom(v){zoom=Math.max(.75,Math.min(3,v));$('zoomLevel').value=zoom;$('zoomRead').textContent=zoom.toFixed(2)+'×';draw()}$('zoomIn').onclick=()=>setZoom(zoom+.2);$('zoomOut').onclick=()=>setZoom(zoom-.2);$('zoomLevel').oninput=()=>setZoom(+$('zoomLevel').value);$('reset').onclick=()=>{yaw=0;pitch=ringData[current.id] ? .45 : 0;phase=0;elapsed=0;lastFrame=null;rotationRead();setZoom(1)};const viewer=$('globeViewer');function fullLabel(){const active=document.fullscreenElement===viewer||viewer.classList.contains('expanded');$('full').textContent=active?L('Close full screen','Cerrar pantalla completa'):L('Full screen','Pantalla completa')} $('full').onclick=async()=>{if(viewer.classList.contains('expanded'))viewer.classList.remove('expanded');else if(document.fullscreenElement===viewer)await document.exitFullscreen();else{try{if(!viewer.requestFullscreen)throw Error();await viewer.requestFullscreen()}catch{viewer.classList.add('expanded')}}fullLabel()};document.addEventListener('fullscreenchange',fullLabel);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&viewer.classList.contains('expanded')){viewer.classList.remove('expanded');fullLabel()}});cn.addEventListener('wheel',e=>{if(compact.matches&&!document.fullscreenElement&&!viewer.classList.contains('expanded'))return;e.preventDefault();setZoom(zoom*Math.exp(-e.deltaY*.001))},{passive:false});$('left').onclick=()=>step(-.18,0);$('right').onclick=()=>step(.18,0);$('up').onclick=()=>step(0,.15);$('down').onclick=()=>step(0,-.15);$('play').onclick=playSound;$('stop').onclick=stopSound;cn.onpointerdown=e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};cn.setPointerCapture(e.pointerId)};cn.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;step((e.clientX-drag.x)*.012,(e.clientY-drag.y)*.012);drag.x=e.clientX;drag.y=e.clientY};cn.onpointerup=cn.onpointercancel=()=>{drag=null};cn.onkeydown=e=>{if(e.key==='+'||e.key==='-'){e.preventDefault();setZoom(zoom+(e.key==='+'?.2:-.2));return}const delta={ArrowLeft:[-.18,0],ArrowRight:[.18,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];if(delta){e.preventDefault();step(...delta)}};document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSound();syncRotation()});words();$('ringToggle').textContent=L('Rings','Anillos');$('ringContrast').textContent=L('Enhance faint rings','Realzar anillos tenues');$('ringToggle').onclick=()=>{showRings=!showRings;$('ringToggle').setAttribute('aria-pressed',String(showRings));draw()};$('ringContrast').onclick=()=>{enhanceRings=!enhanceRings;$('ringContrast').setAttribute('aria-pressed',String(enhanceRings));draw()};$('visibleMode').onclick=()=>spectralView('visible');$('irMode').onclick=()=>spectralView('ir');$('spin').textContent=L('Play / pause rotation','Girar / pausar');$('speedLabel').textContent=L('Time scale (1× real)','Escala temporal (1× real)');$('axisToggle').textContent=L('Spin axis','Eje de giro');$('axisToggle').onclick=()=>{showAxis=!showAxis;$('axisToggle').setAttribute('aria-pressed',String(showAxis));draw()};$('timeScale').onchange=()=>{timeScale=Number($('timeScale').value);lastFrame=null;rotationRead()};renderFilters();choose(current,false);if(!smallMaps&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&current.rotation)$('spin').click();
})();

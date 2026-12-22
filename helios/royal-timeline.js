'use strict';
// Shared royal index and date explorer. All sky links go through the main page's LMT encoder.
window.royalTimeline=function({$,K,EC,kings,L,es,esc,dlabel,skyA,fdj,yrsE,events,name,label}){
 const C=window.HeliosRoyalCalendar,lang=es?'es':'en',groups=C.groups(kings);
 const prefix=es?'es/':'',ep=prefix+'egyptian-events.html',source=L('Fuente','Source');
 const holder=$('royal-lab'),live=C.lives;
 const entries=[...new Map(kings.filter(k=>live[C.key(k)]).map(k=>[C.key(k),k])).values()];
 const byKey=new Map(kings.map(k=>[C.key(k),k]));
 const total=[...groups.values()].reduce((sum,g)=>sum+g.names.size,0);
 const places={heliopolis:L('Heliópolis','Heliopolis'),memphis:L('Menfis','Memphis'),alexandria:L('Alejandría','Alexandria'),
  thebes:L('Tebas','Thebes'),kadesh:'Kadesh',megiddo:L('Megido','Megiddo'),pelusium:L('Pelusio','Pelusium'),sardis:L('Sardes','Sardis'),
  babylon:L('Babilonia','Babylon'),syracuse:L('Siracusa','Syracuse'),canopus:L('Canopo','Canopus'),actium:L('Accio','Actium')};
 const helio=[30.13,31.31,places.heliopolis],alex=[31.2,29.92,places.alexandria];
 const fmt=t=>C.pretty(t,lang),dateName=p=>({birth:L('Nacimiento','Birth'),death:L('Muerte','Death'),accession:L('Inicio del reinado','Accession'),end:L('Fin del reinado','End of reign')})[p];
 const route=(u,t)=>'<a href="'+esc(u)+'">'+esc(t)+'</a>';
 const btn=(id,t)=>'<button type="button" data-rt="'+id+'">'+esc(t)+'</button>';
 const option=(v,t)=>'<option value="'+esc(String(v))+'">'+esc(t)+'</option>';
 const dropdown=(id,t,options)=>'<label>'+t+'<select id="rt-'+id+'">'+options+'</select></label>';
 const sourceAt=url=>route(url,source+' · '+new URL(url).hostname.replace(/^www\./,''));
 const groupCount=d=>groups.get(d)?.names.size||0;
 const civil=j=>{
  const {civil:c,gregorian:[y,m,d]}=EC.describe(j);
  return '<div class="rt-civil">'+route(ep+'?jdn='+j+'#convert',c.conventional+' · '+(c.monthName||L('Epagómenos','Epagomenal days')))+
   ' <span>'+L('civil egipcio proyectado','projected Egyptian civil')+'</span></div><div>'+fdj(j)+L(' jul.',' Jul.')+' · '+d+'/'+m+'/'+yrsE(y)+L(' greg. proléptico',' proleptic Greg.')+'</div>';
 };
 const linkSky=(j,h,site,k,id='')=>skyA(j,h,site[0],site[1],L('Ver cielo','View sky')+' · '+site[2]+' · '+String(Math.floor(h)).padStart(2,'0')+(h%1?':30':':00'),id?'event':'custom',false,k,id);
 const keyLife=k=>live[C.key(k)];
 const basics=k=>{
  const a=keyLife(k);
  return ['birth','death'].map(p=>'<small>'+dateName(p)+' · '+esc(fmt(a?.[p]))+'</small>').join('');
 };
 const toCSV=k=>{const a=keyLife(k);return [groupCount(k.d),fmt(a?.birth),fmt(a?.death),a?.birth?a.url:'',a?.death?a.deathURL:'',a?.death?.civil?.source||'']};
 const nav=[
  ['dynasties',L('Por dinastía','By dynasty')],['lives',L('Nacimientos y muertes','Births and deaths')],
  ['events',L('Acontecimientos','Events')],['heliopolis',places.heliopolis],['persia',L('Persia','Persia')],['rome',L('Egipto romano','Roman Egypt')]
 ];
 const groupNotes={
  '28':L('1 rey y 8 poderes locales o rivales','1 king and 8 local or rival rulers'),
  '31':L('3 persas y Khabebesh','3 Persians and Khabebesh')
 };
 const single=[...groups].map(([d,g])=>'<button type="button" data-dyn="'+d+'"><span>'+esc(label(d))+'</span><b>'+g.names.size+'</b>'+
   (groupNotes[d]?'<small>'+groupNotes[d]+'</small>':g.reigns!==g.names.size?'<small>'+g.reigns+L(' fichas',' entries')+'</small>':'')+'</button>').join('');
 const labName=L('Dinastías, calendarios y cielo','Dynasties, calendars and sky');
 holder.innerHTML='<h2>'+labName+'</h2><p class="rt-summary"><b>'+total+'</b>'+L(' nombres en ',' names in ')+'<b>'+groups.size+'</b>'+L(' grupos · ',' groups · ')+'<b>'+kings.length+'</b>'+L(' fichas de reinado',' reign records')+'</p>'+
  '<div class="rt-nav" role="group" aria-label="'+labName+'">'+nav.map(([id,t])=>btn(id,t)).join('')+'</div>'+
  '<div class="rt-short">'+L('Ir a','Go to')+' '+btn('kadesh',L('Batalla de Kadesh','Battle of Kadesh'))+btn('pelusium',L('Invasión persa','Persian invasion'))+btn('ramesses',L('Ramsés II','Ramesses II'))+'</div>'+
  '<div id="rt-pane"></div><p class="rt-foot">'+L('Los cielos usan hora media local simulada. Cada enlace indica el lugar de observación y su hora. ΔT expresa la diferencia entre el tiempo terrestre y la rotación de la Tierra.','Skies use simulated local mean time. Each link gives the viewing location and hour. ΔT relates Terrestrial Time to Earth rotation.')+'</p>';
 const pane=$('rt-pane');
 function counts(){
  pane.innerHTML='<h3>'+L('Faraones por dinastía','Pharaohs by dynasty')+'</h3><p>'+L(
   'Seleccione un grupo para ver todas sus fichas. Cada cifra cuenta nombres distintos dentro del grupo. Incluye corregentes y atribuciones discutidas.',
   'Choose a group to see its entries. Each figure counts distinct names in that group, including co-rulers and disputed attributions.')+'</p>'+
   '<div class="rt-counts">'+single+'<button type="button" data-rt="rome"><span>'+L('Egipto romano','Roman Egypt')+'</span><b>'+C.emperors.length+'</b><small>'+L('emperadores, aparte del recuento','emperors, counted apart')+'</small></button></div><details><summary>'+L('Cómo se cuentan los soberanos y los rivales','How rulers and rivals are counted')+'</summary><p>'+
   L('La serie 0 incluye atribuciones predinásticas. VII–VIII y IX–X se conservan agrupadas. La XXVIII reúne a Amirteo II y ocho poderes locales o rivales. La XXXI reúne tres reyes persas y a Khabebesh. El grupo ptolemaico incluye gobernantes locales y dos reinados separados tanto para Ptolomeo IX como para Ptolomeo XII. El recuento describe el índice y está sujeto a revisión.',
     'Group 0 includes predynastic attributions. VII–VIII and IX–X remain grouped. XXVIII includes Amyrtaios II and eight local or rival rulers. XXXI includes three Persian kings and Khabebesh. The Ptolemaic group includes local rulers and two separate entries each for Ptolemy IX and XII. Counts describe the current register and are subject to revision.')+' '+route(K.refs.met[1],'The Met')+'</p></details>';
 }
 function lifeCards(k,site,h,imperial=false){
  const a=imperial?k:keyLife(k);
  return '<div class="rt-cards">'+(imperial?['accession','end','birth','death']:['birth','death']).map(p=>{
   const t=a?.[p],url=p==='death'?a?.deathURL||a?.url:p==='birth'?a?.url:a?.reignURL;
   const head='<article><h4>'+dateName(p)+'</h4><strong>'+esc(fmt(t))+'</strong>';
   if(!t)return head+'</article>';
   const j=C.jdn(EC,t),o=EC.describe(j);
   const [gy,gm,gd]=o.gregorian,pad=n=>String(n).padStart(2,'0');
   const gregorian=(gy<0?'-':'')+String(Math.abs(gy)).padStart(4,'0')+'-'+pad(gm)+'-'+pad(gd);
   const rc=imperial?'<div class="rt-roman">'+route(prefix+'roman-calendar.html?date='+gregorian+'#form',C.roman(...o.julian))+'</div>'+
    (o.alexandrian?'<div>'+L('Alejandrino','Alexandrian')+' · '+o.alexandrian[2]+' '+(EC.MONTHS[o.alexandrian[1]-1]||L('epagómenos','epagomenal'))+'</div>':''):'';
   const doc=t.civil;
   const witness=doc?'<p class="rt-caution">'+esc(doc[lang])+' '+route(doc.source,L('Testimonio y datación','Dating evidence'))+'</p>':'';
   const range=doc&&doc.hi>doc.lo?'<details><summary>'+L('Ver los 11 cielos del intervalo','View all 11 skies in this interval')+'</summary>'+
    Array.from({length:doc.hi-doc.lo+1},(_,i)=>{
     const day=doc.lo+i,n=C.jdn(EC,t,day);
     return '<div class="rt-sky">'+skyA(n,h,site[0],site[1],EC.describe(n).civil.conventional+' · '+fdj(n),'event',true,k,'life-death')+'</div>';
    }).join('')+'</details>':'';
   return head+'<p>'+sourceAt(url)+'</p>'+witness+
    '<div class="rt-line">'+(C.simulated(t)?L('Ejemplo para el cielo','Illustrative sky date'):L('Fecha de la fuente','Source date'))+'</div>'+
    rc+civil(j)+'<div class="rt-sky">'+linkSky(j,h,site,imperial?{imperialId:'rome|'+k.king}:k,'life-'+p)+'</div>'+range+'</article>';
  }).join('')+'</div>';
 }
 const help=L('La cronología de cada fuente puede diferir de la del reinado. Si solo se conoce el año se ilustra el 1 de julio y, si se conoce el mes, el día 15. En un intervalo se muestra un ejemplo dentro de él. El lugar es un punto de observación elegido.',
  'Source chronologies can differ from the reign chronology. For years alone we illustrate July 1, for months the 15th. An interval is illustrated by a sample day within it. The site is a selected viewpoint.');
 function bio(roman){
  const items=roman?C.emperors:entries;
  pane.innerHTML='<h3>'+(roman?L('Egipto bajo Roma','Egypt under Rome'):L('Fechas biográficas','Biographical dates'))+'</h3><p>'+
   (roman?L('Treinta emperadores, de Augusto a Maximino Daya. Doce proceden del Canon de Ptolomeo, que termina aquí con Antonino Pío y omite reinados breves; los otros dieciocho recibieron titulatura faraónica. El inicio de Augusto es la toma de Alejandría, el 1 de agosto de 30 a. C.',
     'Thirty emperors, from Augustus to Maximinus Daza. Twelve come from Ptolemy’s Canon, which ends here with Antoninus Pius and skips short reigns; the other eighteen received a pharaonic titulary. Augustus begins with the capture of Alexandria on 1 August 30 BCE.'):
    items.length+L(' nombres con al menos una fecha biográfica y una fuente. Las fichas restantes indican qué datos faltan.',
    ' names with at least one sourced life date. The remaining entries identify missing dates.'))+'</p>'+
   '<div class="rt-fields">'+dropdown('person',roman?L('Emperador','Emperor'):L('Dinastía y nombre','Dynasty and name'),items.map((k,i)=>option(i,roman?k[lang]+' · '+fmt(k.accession).replace(/^\d+ \S+ /,''):dlabel(k.d)+' · '+name(k))).join(''))+
   dropdown('view',L('Observar desde','View from'),[helio,alex,[25.7,32.65,places.thebes],[27.65,30.90,'Amarna'],[41.9,12.5,L('Roma','Rome')],[32.54,44.42,places.babylon]].map((s,i)=>option(i,s[2])).join(''))+'</div><div id="rt-bio" aria-live="polite"></div>'+
   '<p>'+(roman?L('Cómputo romano inclusivo desde las calendas, nonas o idus. AUC usa la era varroniana. Para los nacimientos anteriores a nuestra era se proyecta la fecha nominal sobre el juliano regular por las reformas y las primeras intercalaciones irregulares.',
    'Inclusive Roman counting to the Kalends, Nones or Ides. AUC uses the Varronian era. BCE birthdays are nominal dates projected onto a regular Julian calendar because of calendar reform and irregular early intercalation.')+' '+route(prefix+'roman-calendar.html',L('Calendario romano','Roman calendar'))+' · '+route('https://penelope.uchicago.edu/encyclopaedia_romana/calendar/romancalendar.html','Encyclopaedia Romana'):help)+'</p>';
  const person=$('rt-person'),view=$('rt-view');
  const request=location.hash==='#royal-ramesses'?null:new URLSearchParams(location.search).get('life');
  const selected=items.findIndex(k=>roman?k.king===request:C.key(k)===request);
  person.value=selected>=0?String(selected):roman?'0':String(entries.findIndex(k=>C.key(k)==='19|Ramesses II'));
  if(roman)view.value='1';
  function refresh(){
   const k=items[+person.value],site=[helio,alex,[25.7,32.65,places.thebes],[27.65,30.90,'Amarna'],[41.9,12.5,L('Roma','Rome')],[32.54,44.42,places.babylon]][+view.value];
   $('rt-bio').innerHTML=(roman?'':'<p>'+route(prefix+'pharaohs.html?dyn='+k.d+'&q='+encodeURIComponent(name(k))+'#search',L('Ver reinado y testimonios','Reign and witnesses'))+'</p>')+lifeCards(k,site,21,roman);
  }
  person.onchange=()=>{
   const u=new URL(location.href),k=items[+person.value];
   u.searchParams.set('life',roman?k.king:C.key(k));u.hash=roman?'royal-rome':'royal-lives';
   history.replaceState(null,'',u.href);refresh();
  };
  view.onchange=refresh;refresh();
 }
 function heliopolis(){
  pane.innerHTML='<h3>'+L('Calendario solar egipcio · Heliópolis','Egyptian solar calendar · Heliopolis')+'</h3><p>'+
   L('El año civil consta de doce meses de 30 días y cinco días adicionales. Sus tres estaciones son Ajet, Peret y Shemu. Sin bisiestos, el comienzo del año se desplaza sobre el año solar. Heliópolis es el lugar elegido para observar esa deriva.',
   'The civil year has twelve 30-day months and five additional days. Its three seasons are Akhet, Peret and Shemu. Without leap days New Year drifts through the solar year. Heliopolis is the selected viewpoint for this comparison.')+'</p>'+
   '<div class="rt-fields"><label>'+L('Año juliano del 1 de Thot (a. C.)','Julian year of 1 Thoth (BCE)')+'<input type="number" id="rt-year" min="1" max="3000" value="1274"></label>'+
   dropdown('month',L('Mes civil','Civil month'),[...EC.MONTHS,L('Epagómenos','Epagomenal days')].map((x,i)=>option(i+1,(i+1)+' · '+x)).join(''))+
   dropdown('day',L('Día','Day'),'')+'</div><div id="rt-helioday" aria-live="polite"></div><p>'+
   route(prefix+'ancient-calendars.html#legacy',L('Del Nilo a los calendarios juliano, gregoriano y copto','From the Nile to Julian, Gregorian and Coptic calendars'))+' · '+
   route('https://www.ucl.ac.uk/museums-static/digitalegypt/chronology/calendar.html','UCL')+' · '+
   route('https://beta.perseus.tufts.edu/urn%3Acts%3AgreekLit%3Atlg0099.tlg001.perseus-eng4/section%3A17.1.29/',L('Estrabón XVII 1.29','Strabo XVII 1.29'))+'</p>';
  const y=$('rt-year'),m=$('rt-month'),d=$('rt-day'),out=$('rt-helioday');
  function update(){
   const max=+m.value===13?5:30,old=+d.value||1;
   if(d.length!==max){d.innerHTML=Array.from({length:max},(_,i)=>option(i+1,i+1)).join('');d.value=String(Math.min(old,max))}
   if(!y.value||!y.validity.valid){out.textContent=L('Escriba un año de 1 a 3000 a. C.','Enter a year between 1 and 3000 BCE.');return}
   const jan=EC.jdnFromJulian(1-y.value,1,1),n=EC.civilFromJdn(jan).nabonassar;
   const first=n+(EC.jdnFromCivil(n,1,1)<jan?1:0);
   out.innerHTML='<div class="rt-cards">'+[0,40].map(offset=>{
    const j=EC.jdnFromCivil(first+offset,+m.value,+d.value);
    return '<article><h4>'+(offset?L('40 años civiles después','40 civil years later'):L('Fecha elegida','Selected day'))+'</h4>'+civil(j)+'<div class="rt-sky">'+linkSky(j,21,helio)+'</div></article>';
   }).join('')+'</div>';
  }
  y.oninput=m.onchange=d.onchange=update;update();
 }
 const extras=C.extra.map(e=>({...e,day:{jdn:C.jdn(EC,e.t)},king:e.keys[0]}));
 function eventBody(e,k){
  const sk=e.sky,site=[sk.lat,sk.lon,places[sk.place]||sk.place],isExtra=!!e.keys;
  const days=e.day?[e.day]:e.candidates.map(c=>c.day);
  return '<h4>'+esc(e.title[lang])+'</h4><p>'+esc(e.attested[lang])+'</p><p class="rt-caution">'+esc(e.certainty_label[lang])+
   (e.note?' · '+esc(e.note[lang]):'')+'</p>'+
   '<div class="rt-cards">'+days.map((o,i)=>'<article>'+(days.length>1?'<b>'+L('Candidato ','Candidate ')+(i+1)+'</b>':'')+
   civil(o.jdn)+'<div class="rt-sky">'+linkSky(o.jdn,sk.lmt_hour,site,k,e.id)+'</div></article>').join('')+'</div><p>'+
   (isExtra?sourceAt(e.source):route(ep+'#ev-'+e.id,L('Fuentes y supuestos','Sources and assumptions')))+
   (e.id==='pelusium'?' · '+route('https://imperium.ahlfeldt.se/places/21695.html',L('Lugar aproximado','Approximate location')):'')+'</p>';
 }
 let lastEvent='kadesh',lastPapyrus=0;
 function eventList(){
  const ev=events(),list=[...(ev?.events||[]),...extras];
  if(!ev&&lastEvent==='kadesh'){pane.innerHTML='<p>'+L('Cargando testimonios…','Loading witnesses…')+'</p>'+route(ep+'#ev-kadesh',L('Abrir archivo egipcio','Open Egyptian archive'));return}
  pane.innerHTML=dropdown('event',L('Seleccione un acontecimiento','Select an event'),list.map(e=>option(e.id,(e.id==='kadesh'?'Kadesh · ':'')+e.title[lang])).join(''))+'<div id="rt-event-day" aria-live="polite"></div>';
  const sel=$('rt-event');sel.value=lastEvent;
  const change=()=>{
   lastEvent=sel.value;
   const e=list.find(x=>x.id===lastEvent);
   $('rt-event-day').innerHTML=eventBody(e,byKey.get(e.king));
  };
  sel.onchange=change;change();
 }
 function persia(){
  const rows=events()?.double_dates;
  pane.innerHTML='<h3>'+L('Calendario persa aqueménida','Achaemenid Persian calendar')+'</h3><p>'+
   L('La administración persa empleó en Egipto el calendario lunisolar babilónico junto al civil egipcio. En estos papiros arameos de Elefantina, el nombre persa antiguo se ofrece por orden de mes. No se atribuye al papiro una fecha escrita en persa. Las intercalaciones impiden extrapolar una regla fija.',
   'The Persian administration used Babylonian lunisolar dating alongside the Egyptian civil calendar. These Aramaic papyri from Elephantine are compared with Old Persian months by ordinal position. The Persian names are supplied for comparison. Intercalations preclude a fixed conversion.')+'</p>'+
   btn('behistun',L('Fecha en persa antiguo · 10 de Bâgayâdiš','Old Persian date · 10 Bâgayâdiš'))+
   (rows?dropdown('doc',L('Papiro con doble fecha','Double-dated papyrus'),rows.map((r,i)=>option(i,r.id+' · '+r.king+' · '+fdj(r.jdn))).join(''))+'<div id="rt-paper" aria-live="polite"></div>':'')+
   '<details><summary>'+L('Los doce meses ordinarios','The twelve regular months')+'</summary><ol>'+C.persian.map((m,i)=>'<li>'+C.aramaic[i]+' → '+m+'</li>').join('')+'</ol></details><p>'+
   route(ep+'#double-dates',L('Documentos y edición','Documents and edition'))+' · '+
   route('https://www.iranicaonline.org/articles/calendars/calendars-i-pre-islamic-calendars/','Encyclopaedia Iranica')+' · '+
   route('https://www.livius.org/articles/concept/calendar-babylonian/','Livius')+'</p>';
  if(!rows)return;
  const sel=$('rt-doc');sel.value=String(lastPapyrus);
  const change=()=>{
   lastPapyrus=+sel.value;
   const r=rows[lastPapyrus],[m,d]=r.babylonian,idx=C.aramaic.indexOf(m);
   const flags={restored:L('restitución','restoration'),uncertain:L('lectura incierta','uncertain reading'),emended:L('enmienda','emendation')};
   $('rt-paper').innerHTML='<h4>'+esc(r.id)+' · '+esc(r.king)+L(' · año ',' · year ')+r.year+'</h4>'+
    '<p>'+L('Babilónico','Babylonian')+' · '+d+' '+esc(m)+'<br>'+L('Persa antiguo por orden','Old Persian by order')+' · '+(idx+1)+' · <b>'+C.persian[idx]+'</b></p>'+
    civil(r.jdn)+'<p>'+L('Diferencia frente a Horn y Wood','Difference from Horn and Wood')+' · '+r.difference_days+' d</p>'+
    (r.flag||r.note?.[lang]?'<p class="rt-caution">'+[flags[r.flag],r.note?.[lang]].filter(Boolean).map(esc).join(' · ')+'</p>':'')+
    '<div class="rt-sky">'+linkSky(r.jdn,21,[24.09,32.89,L('Elefantina','Elephantine')],byKey.get(r.king_key),'papyrus-'+r.id)+'</div>';
  };
  sel.onchange=change;change();
 }
 let current='dynasties';
 function show(id,hash=false){
  if(['kadesh','pelusium','behistun','reconquest'].includes(id)){lastEvent=id;id='events'}
  if(id==='ramesses')id='lives';
  if(!nav.some(n=>n[0]===id))return;
  current=id;
  holder.querySelectorAll('.rt-nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rt===id)));
  if(id==='dynasties')counts();
  if(id==='lives'||id==='rome')bio(id==='rome');
  if(id==='heliopolis')heliopolis();
  if(id==='events')eventList();
  if(id==='persia')persia();
  if(hash)holder.scrollIntoView({block:'start'});
 }
 function actions(e){
  const target=e.target.closest('button[data-dyn],button[data-rt]');if(!target)return;
  if($('royal-day').open)$('royal-day').close();
  const d=target.dataset.dyn;
  if(d){
   for(const x of ['pq','py','pp','ps'])$(x).value='';
   $('pd').value=d;$('pd').dispatchEvent(new Event('input',{bubbles:true}));
   $('search').scrollIntoView({block:'start'});$('pd').focus({preventScroll:true});return;
  }
  if(target.dataset.paper)lastPapyrus=+target.dataset.paper;
  const to=target.dataset.rt;
  history.replaceState(null,'',location.pathname+location.search+'#royal-'+to);
  show(to,true);
 }
 holder.onclick=actions;
 $('rs-life').onclick=actions;
 function dialog(k,site,h){
  const id=C.key(k),persian=['27','31'].includes(k.d),papers=events()?.double_dates||[];
  const first=papers.findIndex(r=>r.king_key===id);
  $('rs-life').innerHTML=(keyLife(k)?lifeCards(k,site,h)+'<p>'+help+'</p>':'<p>'+basics(k)+'</p>')+
   (persian?'<p>'+L('Administración aqueménida · cómputo lunisolar babilónico','Achaemenid administration · Babylonian lunisolar calendar')+'</p>'+
    '<button type="button" data-rt="persia" data-paper="'+Math.max(0,first)+'">'+(first>=0?L('Ver papiros de este rey','View this king’s papyri'):L('Comparar los meses persas','Compare Persian months'))+'</button>':'')+
   extras.filter(e=>e.keys.includes(id)).map(e=>eventBody(e,k)).join('');
 }
 function initial(){
  const hash=location.hash;
  if(hash.startsWith('#royal-')&&!hash.startsWith('#royal-detail-'))show(hash.slice(7),true);
 }
 show('dynasties');initial();window.addEventListener('hashchange',initial);
 return {groupCount,basics,toCSV,dialog,unavailable(){
  const note=document.createElement('p');note.className='rt-caution';
  note.textContent=L('No se pudo cargar el archivo de acontecimientos y papiros. Vuelva a cargar la página para reintentar.','The event and papyrus archive could not load. Reload the page to retry.');
  holder.prepend(note);
  if(current==='events'&&lastEvent==='kadesh'){lastEvent='pelusium';show('events')}
 },loaded(){if(current==='events'||current==='persia')show(current)}};
};

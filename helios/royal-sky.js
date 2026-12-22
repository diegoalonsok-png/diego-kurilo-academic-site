// Shared ES/EN directory. The register owns chronology, the calendar owns conversions.
window.royalSkyDirectory=function({$,K,EC,kings,L,es,esc,dlabel,seatOf,SEATC,ALEXC,skyA,fdj,thothIn,yrsE,events,G,RD}){
 const name=k=>(es?k.x.es:k.x.en)||k.name.replace('Ajenatón / ','');
 const dates=k=>k.from?'c. '+k.from+(k.to===k.from?'':'–'+k.to)+L(' a. C.',' BCE'):L('Reinado sin fechas individuales','Individual reign undated');
 const greg=j=>{const [y,m,d]=EC.gregorianFromJdn(j);return d+'/'+m+'/'+yrsE(y)};
 const start=y=>EC.jdnFromCivil(thothIn(1-y),1,1);
 const places=[...SEATC.map(c=>c.slice(1)),ALEXC,[27.65,30.90,'Amarna','Amarna'],[30.13,31.31,'Heliópolis','Heliopolis']];
 const lang=es?'es':'en',dir=$('royal-directory'),dlg=$('royal-day');
 const other=k=>[k.x.hor,k.x.pre,k.x.nom].filter(Boolean).join(' · ')||
  (k.cart?L('Abidos · ','Abydos · ')+k.cart:name(k)!==k.name?k.name:'');
 const label=d=>['abydos','mac','pt'].includes(d)?dlabel(d):L('Dinastía ','Dynasty ')+dlabel(d);
 const timeline=window.HeliosRoyalCalendar&&window.royalTimeline?.({$,K,EC,kings,L,es,esc,dlabel,skyA,fdj,yrsE,events,name,label});
 let current=[],year,sites,chosen;
 const option=(s,v,t)=>s.add(new Option(t,v));
 function render(rows,y){
  current=rows;year=y;
  $('rs-jump').innerHTML='<option value="">'+L('Elegir…','Choose…')+'</option>'+rows.map((k,i)=>'<option value="'+i+'">'+esc(dlabel(k.d)+' · '+name(k)+(k.from?' · '+dates(k):''))+'</option>').join('');
  const matched=window.HeliosRoyalCalendar?.groups(rows);let group='';
  dir.innerHTML=rows.map((k,i)=>{
   const s=K.scenario(k,y),j=start(s.year),[lat,lon,a,b]=seatOf(k);
   const first=group!==k.d;group=k.d;
   const ref=K.refs[k.ref];
   const extra=other(k);
   return (first?'<h3>'+esc(label(group))+(timeline?'<small> · '+matched.get(group).names.size+L(' de ',' of ')+timeline.groupCount(group)+L(' nombres',' names')+'</small>':'')+'</h3>':'')+
   '<div class="royal-row"><div><strong>'+esc(name(k))+'</strong><div class="royal-hg">'+G.names(k.x)+'</div>'+(extra?'<small>'+esc(extra)+'</small>':'')+
   '<small><a href="'+esc(ref[1])+'">'+esc(ref[0])+'</a> · <a href="'+esc(location.pathname+location.search)+'#royal-detail-'+i+'" data-detail="'+i+'">'+L('Ficha','Entry')+'</a></small></div>'+
   '<div>'+L('Reinado · ','Reign · ')+dates(k)+(timeline?.basics(k)||'')+'<small>'+L(k.from?'Simulación':'Ejemplo de época',k.from?'Simulation':'Period example')+' · '+esc(L(a,b))+' · 21:00</small></div>'+
   '<div>'+skyA(j,21,lat,lon,L('Abrir cielo','Open sky'),s.scope,true,k)+'<small>1 Thot'+(es?'':'h')+' · '+fdj(j)+L(' jul.',' Jul.')+' · '+greg(j)+L(' greg.',' Greg.')+'</small></div>'+
   '<button type="button" data-day="'+i+'">'+L('Elegir día y lugar','Choose day and place')+'</button>'+(RD?'<details class="royal-dates" data-dates="'+i+'"><summary>'+L('Fechas en cada calendario','Dates in each calendar')+'</summary></details>':'')+'</div>';
  }).join('');
  G.lazy(dir);
  $('royal-csv').disabled=!rows.length;
 }
 dir.addEventListener('toggle',e=>{const d=e.target;if(d.open&&d.dataset.dates&&!d.dataset.done){d.dataset.done='1';d.insertAdjacentHTML('beforeend',RD.table(current[+d.dataset.dates]))}},true);
 $('rs-jump').onchange=e=>{
  if(e.target.value==='')return;
  dir.querySelector('[data-day="'+e.target.value+'"]').click();
  e.target.value='';
 };
 $('royal-csv').onclick=()=>{
  const lines=[L(['Dinastía','Nombre','Referencia nominal','Trono','Nacimiento (nombre)','Desde a. C.','Hasta a. C.','Fuente','Tipo','Lugar','Juliano','Gregoriano proléptico','Cielo 1 Thot 21 h'],
   ['Dynasty','Name','Index name','Throne name','Birth name','From BCE','To BCE','Source','Type','Place','Julian','Proleptic Gregorian','Sky 1 Thoth 21 h'])];
  if(timeline)lines[0].push(...L(['Nombres en el grupo','Fecha de nacimiento','Fecha de muerte','Fuente de nacimiento','Fuente de muerte','Fuente de la fecha civil egipcia','Nombre de Horus','1 de Thot del inicio (gregoriano)','Fecha egipcia','Año 1 persa, 1 Nisannu (gregoriano)','Signos del trono (Gardiner)','Signos del nacimiento (Gardiner)'],['Names in group','Birth date','Death date','Birth source','Death source','Egyptian civil date source','Horus name','1 Thoth of the first year (Gregorian)','Egyptian date','Persian year 1, 1 Nisannu (Gregorian)','Throne name signs (Gardiner)','Birth name signs (Gardiner)']));
  const links=dir.querySelectorAll('.royal-row div:nth-child(3) a');
  current.forEach((k,i)=>{
   const j=start(K.scenario(k,year).year),[, ,a,b]=seatOf(k);
   lines.push([label(k.d),name(k),k.name,k.x.pre,k.x.nom,k.from,k.to,K.refs[k.ref][1],L(k.from?'Simulación':'Ejemplo de época',k.from?'Simulation':'Period example'),L(a,b),fdj(j),greg(j),links[i].href,...(timeline?.toCSV(k)||Array(6).fill('')),k.x.hor,...(RD?RD.line(k):['','','']),k.x.qp,k.x.qn]);
  });
  const csv=lines.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='HELIOS-'+lang+'-pharaohs.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 };
 const yy=$('rs-y'),mm=$('rs-m'),dd=$('rs-d'),place=$('rs-p'),hour=$('rs-h'),mode=$('rs-mode');
 function refresh(){
  const civil=mode.value==='egypt',y=+yy.value,m=+mm.value;
  const max=civil?(m===13?5:30):[31,(1-y)%4===0?29:28,31,30,31,30,31,31,30,31,30,31][m-1];
  const d=Math.min(+dd.value||1,max);
  if(dd.length!==max){dd.replaceChildren();for(let n=1;n<=max;n++)option(dd,n,n)}
  dd.value=d;
  const j=civil?EC.jdnFromCivil(thothIn(1-y),m,d):EC.jdnFromJulian(1-y,m,d);
  const [lat,lon]=sites[+place.value];
  timeline?.dialog(chosen,[lat,lon,place.selectedOptions[0].text],+hour.value);
  const actual=1-EC.julianFromJdn(j)[0];
  const outside=chosen.from&&(actual<chosen.to||actual>chosen.from);
  $('rs-year').textContent=civil?L('Año juliano del 1 de Thot (a. C.)','Julian year of 1 Thoth (BCE)'):L('Año juliano (a. C.)','Julian year (BCE)');
  $('rs-result').innerHTML=esc(EC.describe(j).civil.conventional)+' · '+fdj(j)+L(' (juliano) · ',' (Julian) · ')+greg(j)+L(' (gregoriano proléptico)',' (proleptic Gregorian)')+
   (outside?'<p>'+L('La fecha cae fuera del intervalo estimado.','This date falls outside the estimated interval.')+'</p>':'')+
   '<div>'+skyA(j,+hour.value,lat,lon,L('Abrir cielo de este día','Open sky for this day'),'custom',false,chosen)+'</div>';
 }
 function months(){
  mm.replaceChildren();
  const names=mode.value==='egypt'?[...EC.MONTHS,L('Epagómenos','Epagomenal days')]:L('Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ');
  names.forEach((n,i)=>option(mm,i+1,n));refresh();
 }
 mode.onchange=months;
 for(const s of [yy,mm,dd,place,hour])s.onchange=refresh;
 for(let h=0;h<24;h++)option(hour,h,String(h).padStart(2,'0')+':00');
 function witnesses(){
  const ev=events();if(!ev||!chosen)return;
  if(dlg.open)refresh();
  $('rs-events').innerHTML=ev.events.filter(e=>e.king===chosen.d+'|'+chosen.name&&e.sky).map(e=>{
   const sk=e.sky;
   const site=({memphis:L('Menfis','Memphis'),thebes:L('Tebas','Thebes'),kadesh:L('Qadesh','Kadesh'),megiddo:L('Megido','Megiddo'),sardis:L('Sardes','Sardis'),syracuse:L('Siracusa','Syracuse'),canopus:L('Canopo','Canopus'),actium:L('Accio','Actium'),alexandria:L('Alejandría','Alexandria')})[sk.place]||sk.place;
   return '<h4>'+esc(e.title[lang])+'</h4><p>'+esc(e.attested[lang])+' · '+esc(e.certainty_label[lang])+' · <a href="'+(es?'es/':'')+'egyptian-events.html#ev-'+esc(e.id)+'">'+L('Fuentes y supuestos','Sources and assumptions')+'</a></p>'+
   (e.day?[e.day]:e.candidates.map(c=>c.day)).map(o=>'<div>'+skyA(o.jdn,sk.lmt_hour,sk.lat,sk.lon,fdj(o.jdn)+' · '+site+' · '+String(Math.floor(sk.lmt_hour)).padStart(2,'0')+(sk.lmt_hour%1?':30':':00'),'event',false,chosen,e.id)+'</div>').join('');
  }).join('');
 }
 dir.onclick=e=>{
  const b=e.target.closest('[data-day],[data-detail]');if(!b)return;
  if(b.dataset.detail!=null){
   e.preventDefault();const row=$('pr').rows[+b.dataset.detail];row.tabIndex=-1;row.focus({preventScroll:true});row.scrollIntoView({block:'center',inline:'start'});return;
  }
  const k=chosen=current[+b.dataset.day],s=K.scenario(k,year);
  $('rs-title').textContent=label(k.d)+' · '+name(k);
  $('rs-note').textContent=dates(k)+' · '+L(k.from?'Día simulado dentro de una cronología aproximada.':'Ejemplo de época sin atribución individual.',k.from?'Simulated day in an approximate chronology.':'Period example without individual attribution.')+' '+L('El año civil egipcio se proyecta con 365 días. La hora es media local.','The Egyptian civil year is projected using 365 days. Times are local mean time.');
  yy.replaceChildren();for(let n=k.from||s.year;n>=(k.to||s.year);n--)option(yy,n,n);
  yy.value=s.year;mode.value='egypt';hour.value=21;dd.replaceChildren();
  const home=seatOf(k);sites=[home,...places.filter(a=>a[0]!==home[0]||a[1]!==home[1])];
  place.replaceChildren();sites.forEach((a,i)=>option(place,i,L(a[2],a[3])));
  months();witnesses();dlg.showModal();dlg.scrollTop=0;
 };
 return {render,witnesses,groupCount:timeline?.groupCount,loaded:timeline?.loaded,unavailable:timeline?.unavailable};
};

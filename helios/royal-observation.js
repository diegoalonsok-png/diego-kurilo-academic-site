'use strict';
// Load only on a link from the royal catalogue. Never use URL text as documentary evidence.
window.setupRoyalObservation=async function({q,L,en,HA,initial,read}){
 const lang=en?'en':'es',el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n};
 const url=path=>new URL(path,document.baseURI).href;
 const page=name=>url((en?'':'es/')+name+(location.hostname.endsWith('helios-sky.org')?'':'.html'));
 const link=(href,text)=>{const a=el('a',text);a.href=href;return a};
 const panel=el('details');panel.id='royal-observation';panel.className='sub';panel.hidden=true;
 document.getElementById('visible').after(panel);
 const load=src=>new Promise((ok,fail)=>{const s=el('script');s.src=url(src);s.onload=ok;s.onerror=fail;document.head.append(s)});
 let events=null,papers=[];
 const wid=q.get('witness')||'',bio=/^life-(birth|death|accession|end)$/.test(wid),extra=['pelusium','behistun','reconquest'].includes(wid);
 const imperial=q.get('royal')?.startsWith('rome|');
 try{
  await Promise.all([load('egypt-kings.js?v=4'),load('egypt-pharaohs.js?v=3'),load('egypt-kinglists.js?v=5'),load('helios-egyptcal.js?v=3'),
   bio||extra||imperial?load('royal-calendar.js?v=3'):null,
   wid&&!bio&&!extra?fetch(url('data/egyptian-events.json')).then(r=>r.json()).then(x=>{events=x.events;papers=x.double_dates}).catch(()=>{}):null]);
  await load('egypt-register.js?v=2');
 }catch{return}
 const K=window.HeliosKings,C=window.HeliosEgyptCal;
 const R=window.HeliosRoyalCalendar;
 const caesar=imperial&&R?.emperors.find(r=>'rome|'+r.king===q.get('royal'));
 const k=caesar?{name:caesar[lang],d:'rome'}:K?.kings.find(x=>K.reignKey(x)===q.get('royal'));
 if(!k||!C)return;
 const name=(en?k.onomastics?.en:k.onomastics?.es||k.xe?.es)||k.name.replace('Ajenatón / ','');
 const dyn=({rome:L('Egipto romano','Roman Egypt'),pt:L('Ptolemaica','Ptolemaic'),mac:L('Macedónica','Macedonian'),abydos:L('Abidos','Abydos')})[k.d]||L('Dinastía ','Dynasty ')+k.d.split('-').map(d=>K.roman[+d]||d).join('–');
 const title=dyn+' · '+name;
 const royalURL=new URL(page('pharaohs'));royalURL.searchParams.set('dyn',k.d);royalURL.searchParams.set('q',name);
 if(caesar){royalURL.search='';royalURL.searchParams.set('life',caesar.king);royalURL.hash='royal-rome'}
 const [edition,source]=caesar?['Livius',caesar.url]:K.refs[k.ref];
 const owner=k.d+'|'+k.name;
 const life=caesar||R?.lives[owner];
 const part=bio?wid.slice(5):null,stamp=life?.[part];
 const custom=R?.extra.find(e=>e.id===wid&&e.keys.includes(owner));
 const paper=papers.find(row=>row.king_key===owner&&'papyrus-'+row.id===wid);
 const sites=[[26.18,31.92,'Abidos','Abydos'],[29.85,31.25,'Menfis','Memphis'],[24.09,32.89,'Elefantina','Elephantine'],[29.09,30.93,'Heracleópolis','Herakleopolis'],[25.7,32.65,'Tebas','Thebes'],[29.57,31.23,'Itjtawy'],[31.09,30.95,'Xois'],[30.79,31.82,'Avaris'],[30.98,31.88,'Tanis'],[30.57,31.51,'Bubastis'],[18.53,31.83,'Napata'],[30.97,30.77,'Sais'],[30.96,31.52,'Mendes'],[30.97,31.25,'Sebenitos','Sebennytos'],[31.2,29.92,'Alejandría','Alexandria'],[27.65,30.9,'Amarna'],[30.13,31.31,'Heliópolis','Heliopolis']];
 sites.push([31.04,32.54,'Pelusio','Pelusium'],[41.9,12.5,'Roma','Rome'],[32.54,44.42,'Babilonia','Babylon']);
 const ruler={id:caesar?'rome|'+caesar.king:K.reignKey(k),name,dynasty:k.d,throne_name:k.onomastics?.pre||null,personal_name:k.onomastics?.nom||null,from_bce:k.from||null,to_bce:k.to||null,reference:source,catalogue:royalURL.href};
 if(bio||extra||paper)panel.open=true;
 const summary=el('summary');summary.style.cssText='cursor:pointer;padding:10px 0;color:#e6c88e';
 const date=el('p'),status=el('p'),sources=el('p'),save=el('button',L('Descargar cielo y fuentes (JSON)','Download sky and sources (JSON)'));
 save.type='button';save.style.cssText='padding:10px;min-height:44px;color:#e8f5ff;background:#153449;border:1px solid #7099b0;border-radius:5px;cursor:pointer';
 panel.append(summary,date,status,sources,save);
 const numberDate=([y,m,d])=>d+'/'+m+'/'+(y<=0?(1-y)+L(' a. C.',' BCE'):y+L(' d. C.',' CE'));
 const record=()=>{
  const state=read();if(!state)return null;
  const {clock,observer,computed,lastTime}=state;
  const lat=observer.latitude,lon=observer.longitude,local=+clock+Math.round(lon*240000);
  const j=Math.floor(local/86400000)+2440588,c=C.describe(j),time=new Date(local).toISOString().split('T')[1].slice(0,8);
  const place=sites.find(([a,b])=>a===lat&&b===lon);
  const locationEvent=events?.find(e=>e.id===q.get('witness')&&e.king===k.d+'|'+k.name&&e.sky?.lat===lat&&e.sky.lon===lon);
  let witness=locationEvent&&(locationEvent.day?.jdn===j||locationEvent.candidates?.some(v=>v.day.jdn===j))?locationEvent:null;
  if(custom&&custom.sky.lat===lat&&custom.sky.lon===lon&&R.jdn(C,custom.t)===j){
   witness={...custom,day:{jdn:j},sources:[custom.source],details:custom.source,category:custom.illustration?'event_illustration':'event_correlation'};
  }else if(stamp&&R.matches(C,stamp,j)){
   const ref=part==='death'?life.deathURL||life.url:part==='birth'?life.url:life.reignURL;
   const term={birth:L('Nacimiento','Birth'),death:L('Muerte','Death'),accession:L('Inicio del reinado','Accession'),end:L('Fin del reinado','End of reign')}[part];
   const info=stamp.civil?stamp.civil[lang]:R.simulated(stamp)?L('Ejemplo para ilustrar la época. El día no está acreditado.','Illustrative date. The day is not established.'):
    L('Día de la cronología citada. El lugar de observación es elegido.','Day in the cited chronology. The viewpoint is selected.');
   witness={id:wid,category:R.simulated(stamp)?'life_illustration':'life_date',title:{[lang]:term},attested:{[lang]:R.pretty(stamp,lang)},
    certainty_label:{[lang]:info},sources:stamp.civil?[ref,stamp.civil.source]:[ref],details:stamp.civil?.source||ref};
  }else if(paper&&paper.jdn===j&&lat===24.09&&lon===32.89){
   witness={id:wid,category:'papyrus',title:{[lang]:paper.id},attested:{[lang]:paper.babylonian.join(' ')},
    certainty_label:{[lang]:paper.note?.[lang]||L('Doble fecha de Elefantina','Elephantine double date')},sources:[paper.id],details:page('egyptian-events')+'#double-dates'};
  }
  const site=place?(en?place[3]||place[2]:place[2]):({kadesh:L('Qadesh','Kadesh'),actium:L('Accio','Actium'),syracuse:L('Siracusa','Syracuse'),megiddo:L('Megido','Megiddo'),sardis:L('Sardes','Sardis'),canopus:L('Canopo','Canopus')})[locationEvent?.sky.place]||locationEvent?.sky.place||null;
  const amended=initial.ms!==+clock||initial.lat!==lat||initial.lon!==lon;
  const outside=k.from&&(1-c.julian[0]>k.from||1-c.julian[0]<k.to);
  const classification=witness?witness.category||(witness.day?'event_correlation':'candidate'):!k.from?'period_example':outside?'outside_interval':'illustration';
  const interpretation=witness?witness.title[lang]+' · '+witness.attested[lang]+' · '+witness.certainty_label[lang]:
   (caesar?L('Simulación sin coincidencia biográfica.','Simulation without a matching life date.'):!k.from?L('Ejemplo de época sin fecha individual de reinado.','Period example without individual reign dates.'):
    outside?L('Fuera del intervalo estimado del reinado.','Outside the estimated reign interval.'):
    L('Simulación dentro del intervalo aproximado. La fecha no acredita un hecho biográfico.','Simulation within the approximate interval. This date does not establish a biographical event.'));
  const t=lastTime.time;
  const replay=new URL(page('historical'));
  const [y,m,d]=c.julian,pad=n=>String(n).padStart(2,'0');
  replay.search=new URLSearchParams({royal:ruler.id,cal:'julian',date:(y<0?'-':'')+String(Math.abs(y)).padStart(4,'0')+'-'+pad(m)+'-'+pad(d),
   hour:time.slice(0,5),lat:String(lat),lon:String(lon),scenario:witness?'event':'custom',...(witness?{witness:witness.id}:{})});
  return {ruler,classification,interpretation,modified_since_open:amended,
   replay_url:local%60000===0&&y>=-3000&&y<1582?replay.href:null,
   event:witness?{id:witness.id,sources:witness.sources,details:witness.details||page('egyptian-events')+'#ev-'+witness.id}:null,
   observer:{site,latitude_deg:lat,longitude_east_deg:lon,height_m:observer.height},
   date:{jdn_local:j,year_numbering:'astronomical',julian:c.julian,proleptic_gregorian:c.gregorian,egyptian_civil_projection:c.civil.conventional,local_mean_time:time,
    jd_ut:t.ut+2451545,jd_tt:t.tt+2451545,delta_t_s:(t.tt-t.ut)*86400,delta_t_sigma_s:HA?.deltaTSigma(clock.getUTCFullYear())??null},
   directions:computed.map(o=>({body:o.key,azimuth_deg:o.az,altitude_deg:o.alt,engine:'Astronomy Engine',geocentric_replacement:o.corrected?'JPL DE441 (HELIOS Chebyshev)':null})),
   methods:page('historical')+'#fuentes',captured_utc:new Date().toISOString()};
 };
 window.refreshRoyalRecord=()=>{
  const r=record();panel.hidden=!r;if(!r)return;
  const o=r.observer,d=r.date;
  summary.textContent=title+' · '+(o.site||o.latitude_deg+'°, '+o.longitude_east_deg+'°')+' · '+L('Fecha y fuentes','Date and sources');
  date.textContent=d.egyptian_civil_projection+L(' (proyección) · ',' (projection) · ')+numberDate(d.julian)+L(' juliano · ',' Julian · ')+numberDate(d.proleptic_gregorian)+L(' gregoriano proléptico · ',' proleptic Gregorian · ')+d.local_mean_time+L(' hora media local',' local mean time');
  status.textContent=(r.modified_since_open?L('Escenario modificado. ','Modified scenario. '):'')+r.interpretation+' '+L('La hora es simulada.','The hour is simulated.');
  const origin=document.getElementById('epochOrigin');
  if(origin&&r.event&&!r.modified_since_open){
   origin.textContent=title+' · '+(o.site||o.latitude_deg+'°, '+o.longitude_east_deg+'°')+' · '+numberDate(d.julian)+
    L(' juliano · ',' Julian · ')+d.local_mean_time.slice(0,5)+L(' hora media local simulada. ',' simulated local mean time. ')+r.interpretation;
  }
  sources.replaceChildren(link(royalURL.href,L('Volver al reinado','Return to reign')),' · ',link(source,edition));
  if(r.replay_url)sources.append(' · ',link(r.replay_url,L('Enlace a este cielo','Link to this sky')));
  if(stamp?.civil&&r.event)sources.append(' · ',link(r.event.sources[0],L('Año de referencia','Reference year')));
  if(r.event)sources.append(' · ',link(r.event.details,L('Fuente de la fecha','Date source')));
 };
 save.onclick=()=>{
  const r=record();if(!r)return;
  const href=URL.createObjectURL(new Blob([JSON.stringify(r,null,2)],{type:'application/json'}));
  const a=link(href);a.download='helios-'+k.d+'-'+r.date.jdn_local+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);
 };
 window.refreshRoyalRecord();
};

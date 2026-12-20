/* HELIOS · calendars of Egypt and Mesopotamia */
(() => {
'use strict';
const $=id=>document.getElementById(id), lang=document.documentElement.lang==='es'?0:1;
const L=(es,en)=>lang?en:es, num=(n,p=1)=>n.toFixed(p).replace('.',L(',','.'));
const A=window.Astronomy,H=window.HeliosAstrometry,C=window.HeliosAncient,K=window.HeliosKings;
const pad=n=>String(n).padStart(2,'0'), join=a=>a.filter(Boolean).join(' · ');
const era=y=>(y<=0?(1-y)+L(' a. C.',' BCE'):y+L(' d. C.',' CE'));
const jul=['',...L('ene feb mar abr may jun jul ago sep oct nov dic','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ')];
const date=r=>r.day+' '+jul[r.month]+' '+era(r.year);
const clock=h=>pad(Math.floor(Math.round(h*60)/60))+':'+pad(Math.round(h*60)%60);
const siteNames={memphis:L('Menfis','Memphis'),thebes:L('Tebas','Thebes'),elephantine:L('Elefantina','Elephantine'),illahun:'El Lahun',heliopolis:L('Heliópolis · Iunu','Heliopolis · Iunu'),alexandria:L('Alejandría','Alexandria')};
function tag(name,text,cls=''){
  const el=document.createElement(name);
  if(text!==undefined) el.textContent=text;
  if(cls)el.className=cls;
  return el;
}
function link([name,url]){
  const a=tag('a',lang?name.replace('Manetón','Manetho').replace('Abidos','Abydos'):name);
  a.href=url;
  return a;
}
function button(text,cb,on){
  const b=tag('button',text);b.type='button';b.onclick=cb;
  if(on!==undefined)b.setAttribute('aria-pressed',String(on));
  return b;
}
function go(id){
  const url=new URL(location.href);url.hash=id;
  history.replaceState(null,'',url);
  $(id).scrollIntoView({block:'start'});
}
function save(name,rows){
  const csv=rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=tag('a');
  a.href=URL.createObjectURL(new Blob(['\ufeff'+csv+'\r\n'],{type:'text/csv;charset=utf-8'}));
  a.download='HELIOS-'+name+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
function skyLink(r,hour){
  const url=new URL(location.hostname.endsWith('helios-sky.org')?'historical':'historical.html',location.href);
  const y=(r.year<0?'-':'')+String(Math.abs(r.year)).padStart(4,'0');
  url.search=new URLSearchParams({cal:r.year<1582?'julian':'gregorian',date:y+'-'+pad(r.month)+'-'+pad(r.day),hour,lat:r.lat,lon:r.lon});
  return url.href;
}
const filters=['q','period','dyn','reign','kind','bce','reg','month','day'];
const controls=['cyear','site','syear','era','height','dip','year-type','ruler','drift','ba','fragment'];
const params=new URL(location.href).searchParams;
function state(ids){return Object.fromEntries(ids.map(k=>[k,$(k).value.trim()]));}
function reignLabel(r){
  return r.name+(r.from?' · c. '+(r.from===r.to?'':r.from+'–')+era(1-r.to):r.ab?' · '+L('Abidos ','Abydos ')+r.ab:'');
}
function refreshReigns(value){
  const sel=$('reign');
  sel.length=1;
  for(const r of K.query({...state(['period','dyn']),kind:'king'}))
    sel.add(new Option(reignLabel(r),K.reignKey(r)));
  sel.value=value;
  if(sel.selectedIndex<0)sel.selectedIndex=0;
}
function setFields(data){
  if(['7','8'].includes(data.dyn))data.dyn='7-8';
  if(['9','10'].includes(data.dyn))data.dyn='9-10';
  for(const [id,v] of Object.entries(data)){
    const el=$(id),s=String(v);
    if(id==='reign')refreshReigns(s);
    if(el.tagName==='SELECT'&&![...el.options].some(o=>o.value===s))continue;
    if((el.type==='number'||el.type==='range')&&s!==''&&(!/^\d+$/.test(s)||+s<+el.min||+s>+el.max))continue;
    el.value=s.slice(0,90);
  }
}
function sync(){
  const url=new URL(location.href);
  Object.entries(state([...controls,...filters])).forEach(([k,v])=>v?url.searchParams.set(k,v):url.searchParams.delete(k));
  history.replaceState(null,'',url);
  url.hash='archive';$('link-find').href=url;
}
const epag=L('Epagómenos','Epagomenal days');
function monthName(m){
  return m===13?epag:K.months[m-1]+' · '+K.dateLabel(m,1,lang).slice(0,-2);
}
function deity(n){return n===366?L('Día bisiesto','Leap day'):K.gods[n-361]?.[lang]||'';}
function dayName(n){
  return n>360?K.dateLabel(13,n-360,lang):K.dateLabel(1+Math.floor((n-1)/30),1+(n-1)%30,lang);
}
function dynasty(d){
  if(d==='0')return L('Dinastía 0 · propuesta','Dynasty 0 · proposed');
  if(d==='abydos')return L('Grupo de Abidos','Abydos group');
  if(d==='9-10')return L('Dinastías IX–X','Dynasties IX–X');
  return d==='cult'?epag:d==='mac'?K.periods[8][lang]:d==='pt'?K.periods[9][lang]:
    L('Dinastía ','Dynasty ')+(d==='7-8'?'VII–VIII':K.roman[+d]);
}
for(const [id,title] of Object.entries(siteNames))$('site').add(new Option(title,id));
K.periods.forEach((p,i)=>$('period').add(new Option(p[lang],i)));
$('dyn').add(new Option(dynasty('0'),'0'));
for(let n=1;n<=31;n++){
  if(n!==8&&n!==10){
    const id=n===7?'7-8':n===9?'9-10':String(n);
    $('dyn').add(new Option(dynasty(id),id));
  }
  if(n===16)$('dyn').add(new Option(dynasty('abydos'),'abydos'));
  $('fragment').add(new Option(dynasty(String(n)),n));
}
for(const id of ['mac','pt'])$('dyn').add(new Option(dynasty(id),id));
for(let i=1;i<=13;i++)for(const field of ['month','civil-month']) $(field).add(new Option(monthName(i),i));
$('fragment').value='18';$('ruler').max=366;$('ruler').value=1;
setFields(Object.fromEntries([...controls,...filters].filter(k=>params.has(k)).map(k=>[k,params.get(k)])));
refreshReigns($('reign').value);
const svgNS='http://www.w3.org/2000/svg',gold='#f5d394',colors=['#84c9e5','#89ceb4','#e6bb78','#f3a388'];
function svg(parent,type,attrs,text){
  const v=document.createElementNS(svgNS,type);
  for(const [key,val] of Object.entries(attrs))v.setAttribute(key,val);
  if(text!==undefined)v.textContent=text;
  parent.append(v);return v;
}
const xy=(degrees,r)=>[r*Math.sin(degrees*Math.PI/180),-r*Math.cos(degrees*Math.PI/180)];
let win,rows=[],current,ordinal=1,drawn='',prevKey='',phaseCache=new Map(),group;
const angle=n=>360*n/win.days;
function arc(root,start,end,r,width,color){
  svg(root,'path',{d:'M'+xy(angle(start),r)+' A'+r+' '+r+' 0 0 1 '+xy(angle(end),r),
      stroke:color,'stroke-width':width,fill:'none'});
}
function dial(){
  const d=$('dial'),key=win.days+'-'+win.rise;
  if(key===drawn)return;
  drawn=key;d.replaceChildren();
  svg(d,'circle',{r:213,fill:'#0d1927',stroke:'#37465a'});
  for(let i=0;i<=3;i++){
    const end=i===3?win.days:120*(i+1);
    arc(d,i*120+.35,end-.35,198,6,colors[i]);
    if(i===3)continue;
    const a=angle(60+120*i);
    svg(d,'text',{transform:'rotate('+a+') translate(0 -101) rotate('+(a>90&&a<270?180:0)+')',
      fill:colors[i],'font-size':13,'letter-spacing':2},K.season[i].toUpperCase());
  }
  for(let i=0;i<win.days;i++){
    const isMonth=i%30===0,isTen=i%10===0, s=Math.floor(i/120), r=isMonth?129:isTen?171:181;
    svg(d,'path',{d:'M'+xy(angle(i),r)+'L'+xy(angle(i),191),stroke:colors[s],
      'stroke-width':isMonth?1.3:.95,opacity:isMonth||isTen||s===3?.95:.53});
    if(isMonth&&s<3){
      const a=angle(i+15);
      svg(d,'text',{transform:'rotate('+a+') translate(0 -151) rotate('+(a>90&&a<270?180:0)+')',
        'font-size':12.8,fill:'#e6ecf2'},K.months[i/30]);
    }
  }
  for(const r of [81,123,193])svg(d,'circle',{r,stroke:'#35445a',fill:'none'});
  const [x,y]=xy(angle(win.rise-.5),213);
  svg(d,'path',{transform:'translate('+x+' '+y+')',d:'M0 -11 2 -2 9 0 2 2 0 11 -2 2 -9 0 -2 -2Z',fill:gold});
  group=svg(d,'g',{});
}
const phaseNames=lang?['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent']:
  ['Luna nueva','Creciente','Cuarto creciente','Gibosa creciente','Luna llena','Gibosa menguante','Cuarto menguante','Menguante'];
function phaseName(a){return phaseNames[Math.round(a/45)%8];}
function moonShape(root,p,r){
  svg(root,'circle',{r,fill:'#23344b',stroke:'#658298','stroke-width':.65});
  // Project a sunlit hemisphere. Mirror for waning phases, with lunar north up.
  const rx=Math.abs(1-2*p.fraction)*r;
  svg(root,'path',{d:'M0 '+(-r)+' A'+r+' '+r+' 0 0 1 0 '+r+' A'+rx+' '+r+' 0 0 '+(p.fraction>.5?1:0)+' 0 '+(-r)+'Z',
    fill:'#f3dfb6',transform:p.phase>=180?'scale(-1 1)':'scale(1 1)'});
}
function data(n){
  if(!phaseCache.has(n))phaseCache.set(n,C.daily(A,win,n,current.site));
  return phaseCache.get(n);
}
function updateDay(day){
  if(!current)return;
  ordinal=Math.min(win.days,Math.max(1,day));
  const n=ordinal, p=data(n),j=H.calendarFromJd(p.jdn-.5), e=C.egypt(n,win.days===366),m=1+Math.floor((n-1)/30);
  const pct=num(p.fraction*100)+' %',phase=phaseName(p.phase);
  $('ruler').value=n;$('ordinal').textContent=n+' / '+win.days;
  $('civil-month').value=m;
  const numDays=m===13?win.days-360:30;
  if($('civil-day').length!==numDays){
    $('civil-day').replaceChildren();
    for(let i=1;i<=numDays;i++)$('civil-day').add(new Option(i,i));
  }
  $('civil-day').value=e.day;
  $('civil-name').replaceChildren(tag('strong',join([dayName(n),m===13?deity(n):K.months[m-1],date(j)+L(' jul.',' Julian')])),
    tag('div',join([phase,pct,L('Sol a mediodía medio ','Sun at mean noon ')+num(p.altitude)+'°'])),
    tag('small',join([e.decade?L('Década ','Ten-day period ')+e.decade:'', n===win.rise?L('Orto de Sirio','Sirius rising'):'', 'JDN '+p.jdn])));
  $('day-sky').href=skyLink({...j,lat:current.lat,lon:current.lon},'12:00');
  $('prev-day').disabled=n===1;$('next-day').disabled=n===win.days;
  dial();group.replaceChildren();
  arc(group,30*(m-1)+.25,30*(m-1)+numDays-.25,149,43,'#ffffff12');
  const a=angle(n-.5),[cx,cy]=xy(a,198);
  svg(group,'path',{d:'M'+xy(a,169)+'L'+xy(a,204),stroke:gold,'stroke-width':2});
  svg(group,'circle',{cx,cy,r:5.5,fill:gold,stroke:'#342b1a','stroke-width':1.2});
  moonShape(svg(group,'g',{transform:'translate(0 -24)'}),p,31);
  svg(group,'text',{y:29,fill:gold,'font-size':19},deity(n)||dayName(n));
  svg(group,'text',{y:49,fill:'#ccd9eb','font-size':12},pct);
  $('month-title').textContent=monthName(m);
  if($('chosen-signs').dataset.month!==String(m)){
    const box=$('chosen-signs');box.dataset.month=m;box.replaceChildren();
    if(m<=12){
      const [name,reading,greek,copt,signs]=K.monthRows[m-1];
      const heading=tag('div',undefined,'actions between'),g=tag('span',signs,'glyph');
      g.lang='egy-Egyp';
      heading.append(g,tag('strong',join([name,reading,greek,copt])));
      box.append(heading,tag('p',K.rites[m-1][lang]),
        button(L('Ver fiestas del mes','See festivals for this month'),()=>find({kind:'rite',month:m})));
    }
  }
  const key=m+'-'+win.start+'-'+current.site+'-'+win.days+'-'+win.rise;
  if(key!==prevKey){
    $('grid').replaceChildren();prevKey=key;
    for(let i=1;i<=numDays;i++){
      const k=30*(m-1)+i,b=button(i,()=>updateDay(k));
      const mini=svg(b,'svg',{width:20,height:20,viewBox:'-11 -11 22 22','aria-hidden':'true'});
      const phase=data(k);moonShape(mini,phase,9);
      b.title=join([dayName(k),date(H.calendarFromJd(phase.jdn-.5)),phaseName(phase.phase),num(phase.fraction*100)+' %',k===win.rise?L('Sotis','Sothis'):'']);
      b.setAttribute('aria-label',b.title);b.dataset.day=k;
      if(k===win.rise)b.className='sirius';
      $('grid').append(b);
    }
  }
  document.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.day===n)));
  sync();
}
$('dial').onclick=event=>{
  if(!current)return;
  const pt=new DOMPoint(event.clientX,event.clientY).matrixTransform($('dial').getScreenCTM().inverse());
  if(Math.hypot(pt.x,pt.y)<82||Math.hypot(pt.x,pt.y)>220)return;
  updateDay(1+Math.floor((Math.atan2(pt.x,-pt.y)/(2*Math.PI)+1)%1*win.days));
};
$('civil-month').onchange=()=>updateDay(30*(+$('civil-month').value-1)+Math.min(+$('civil-day').value,+$('civil-month').value===13?win.days-360:30));
$('civil-day').onchange=$('civil-month').onchange;
$('ruler').oninput=()=>updateDay(+$('ruler').value);
$('prev-day').onclick=()=>updateDay(ordinal-1);$('next-day').onclick=()=>updateDay(ordinal+1);
$('epag').onclick=()=>{if(current)updateDay(win.rise);};
K.gods.forEach((names,i)=>{
  const b=button(names[lang],()=>{updateDay(361+i);$('civil-name').scrollIntoView({block:'center'});});
  b.prepend(tag('small',String(i+361)));b.dataset.day=i+361;$('holy').append(b);
});
function table(id,headers,body){
  const t=tag('table'),head=t.createTHead().insertRow();
  headers.forEach(label=>{const th=tag('th',label);th.scope='col';head.append(th);});
  const tbody=t.createTBody();
  body.forEach(row=>{
    const tr=tbody.insertRow();
    row.forEach((item,i)=>{
      const td=tr.insertCell();td.dataset.label=headers[i];td.append(item);
    });
  });
  $(id).replaceChildren(t);
}
const skyCols=['site','year','month','day','lat','lon','h','depression','hour','az','alt','previousAlt','jdUT','jdTT','deltaT','solsticeJDUT','daysFromSolstice'];
let lastSky='';
function calculate(reset){
  const form=$('skyform');
  $('syear').max=$('era').value==='ce'?300:3000;
  try{
    if(!form.checkValidity())throw RangeError();
    const year=C.astroYear(+$('syear').value,$('era').value),height=+$('height').value,dip=+$('dip').value;
    const key=[year,height,dip].join('.');
    if(lastSky!==key){
      const sol=A.SearchSunLongitude(90,H.jdFromCalendar(year,5,15,'julian')-2451545,90);
      const solsticeJDUT=sol.ut+2451545;
      rows=Object.keys(siteNames).map(site=>{
        const r=C.rising(A,H,year,site,height)[dip-6];
        return {...r,solsticeJDUT,daysFromSolstice:r.jdUT-solsticeJDUT};
      });
      lastSky=key;
    }
    current=rows.find(r=>r.site===$('site').value);
    const r=current,jdn=H.jdFromCalendar(r.year,r.month,r.day,'julian')+.5;
    win=C.yearWindow(jdn,$('year-type').value);
    phaseCache.clear();
    $('ruler').max=win.days;
    const caption=join([siteNames[r.site],L('Orto estimado ','Estimated rising ')+date(r),clock(r.hour),dayName(win.rise)]);
    $('sky-message').textContent=caption;
    $('model').textContent=({
      sothic:L('Ensayo de 365 días desde el orto. Los comienzos civiles históricos podían diferir.','Illustrative 365 days from the rising. Historical civil New Year could differ.'),
      civil:L('Año móvil que contiene el orto. Proyección desde la era de Nabonasar.','Wandering year containing the rising. Projection from the Nabonassar epoch.'),
      alex:L('Regla alejandrina proyectada. La era copta comienza en 284 d. C.','Projected Alexandrian rule. The Coptic era starts in 284 CE.')
    })[$('year-type').value]+' '+L('Inicio ','Start ')+date(H.calendarFromJd(win.start-.5))+L(' jul.',' Julian');
    $('sky-status').textContent=join([era(year),L('Sirio ','Sirius ')+height+'°',L('Sol ','Sun ')+'≤ −'+dip+'°']);
    $('solstice').textContent=L('Solsticio boreal de verano, ','Northern summer solstice, ')+date(H.calendarFromJd(r.solsticeJDUT+r.lon/360))+
      L(' juliano en ',' Julian at ')+siteNames[r.site]+L('. La última columna mide días desde el solsticio. Un signo negativo indica que Sirio apareció antes.','. The last column counts days from the solstice. Negative values indicate an earlier rising.');
    table('sky-results',[L('Cielo local','Local sky'),L('Fecha juliana','Julian date'),L('Hora media','Mean time'),L('Azimut','Azimuth'),L('Sol','Sun'),L('Desde solsticio','From solstice')],
      rows.map(a=>[link([siteNames[a.site],skyLink(a,clock(a.hour))]),a.day+' '+jul[a.month],clock(a.hour),num(a.az)+'°',num(a.alt,2)+'°',(a.daysFromSolstice>0?'+':'')+num(a.daysFromSolstice)+' d']));
    $('csv-sky').disabled=false;$('csv-year').disabled=false;$('day-sky').hidden=false;
    $('egypt').classList.remove('invalid');
    updateDay(reset?win.rise:+$('ruler').value);
  }catch(error){
    current=null;
    const msg=form.checkValidity()?L('Cálculo no disponible. Revisa los parámetros.','Calculation unavailable. Check settings.'):L('Usa un año entero de 1 a ','Enter a whole year from 1 to ')+$('syear').max+'.';
    $('sky-message').textContent=$('sky-status').textContent=msg;
    $('sky-results').replaceChildren();$('solstice').replaceChildren();
    $('csv-sky').disabled=true;$('csv-year').disabled=true;$('day-sky').hidden=true;$('egypt').classList.add('invalid');
    if(form.checkValidity())console.error(error);
  }
}
$('skyform').onsubmit=e=>{e.preventDefault();calculate(true);};
for(const id of ['era','site','height','dip','year-type','syear'])$(id).onchange=()=>calculate(true);
$('syear').oninput=()=>{if(!$('syear').checkValidity())calculate(true);};
$('adjust').onclick=()=>go('egypt');
$('csv-sky').onclick=()=>save('Sothis',[skyCols,...rows.map(r=>skyCols.map(k=>r[k]))]);
$('csv-year').onclick=()=>{
  if(!current)return;
  const records=[['site','lat','lon','model','ordinal','civil','Egyptian','glyphs','god','Sothis','JDN','Julian_astro_year','month','day','JD_UT_mean_noon','lunar_angle_deg','illuminated_pct','solar_altitude_deg','Sirius_deg','Sun_limit_deg']];
  for(let i=1;i<=win.days;i++){
    const p=data(i),d=H.calendarFromJd(p.jdn-.5),m=K.monthRows[Math.floor((i-1)/30)]||[];
    records.push([current.site,current.lat,current.lon,$('year-type').value,i,dayName(i),m[0],m[4],deity(i),i===win.rise?1:0,p.jdn,d.year,d.month,d.day,p.jdUT,p.phase,p.fraction*100,p.altitude,current.h,-current.depression]);
  }
  save('Sothis-'+current.year+'-'+current.site,records);
};
const findExamples={amarna:{dyn:'18',reg:'5',q:'Amarna'},birth:{kind:'birth'},aby:{kind:'aby'},rite:{kind:'rite'},rosetta:{q:'Rosetta'},canopus:{q:'Canopus'},new:{period:'5'}};
let found=[],page=0;
function find(data){
  setFields(Object.fromEntries(filters.map(k=>[k,data[k]||''])));
  search();go('archive');
}
function inspect(m,d){
  if(!current){go('egypt');return;}
  updateDay(30*(m-1)+(d||1));
  $('model').textContent=L('Se señala el día en el año elegido para la simulación. La ficha histórica conserva su propia datación.','The day is highlighted in the current simulation year. The historical record keeps its own dating.');
  $('civil-name').scrollIntoView({block:'center'});
}
$('see-date').onclick=()=>{if(current)find({month:$('civil-month').value,day:$('civil-day').value});};
document.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>find(findExamples[b.dataset.find]));
const groups=new Map();
for(const r of K.kings){
  if(!groups.has(r.d)){
    const block=tag('section'),list=tag('div',undefined,'actions');
    block.append(tag('h3',dynasty(r.d)),list);
    $('succession').append(block);groups.set(r.d,list);
  }
  groups.get(r.d).append(button(reignLabel(r),()=>{
    $('succession').parentElement.open=false;
    find({dyn:r.d,reign:K.reignKey(r)});
  }));
}
function displayRecord(r){
  const article=tag('article'),desc=r.title[lang]||r.name;
  const when=join([r.d==='cult'?(r.kind==='god'?epag:L('Rito','Rite')):dynasty(r.d),
    r.reg?L('Año de reinado ','Regnal year ')+r.reg:'',
    r.bce?era(1-r.bce):r.kind==='king'&&r.from?'c. '+(r.from===r.to?'':r.from+'–')+era(1-r.to):'']);
  article.append(tag('small',when),tag('h3',desc));
  const label=join([r.kind!=='king'?r.name:'',r.ab?L('Abidos ','Abydos ')+r.ab+' · '+r.cart:'']);
  if(label)article.append(tag('div',label));
  if(r.onomastics){
    const x=r.onomastics;
    const names=join([!lang&&x.es!==r.name?x.es:'',x.pre,x.nom]);
    if(names)article.append(tag('p',names));
  }
  if(r.kind==='king'&&r.d==='15'&&r.xe&&r.xe.name!==r.name)article.append(tag('p',r.xe.name));
  if(r.xe?.aka)article.append(tag('p',r.xe.aka));
  if(r.note[lang])article.append(tag('p',r.note[lang]));
  if(r.kind==='king'&&!r.from)article.append(tag('p',L('Sin fechas absolutas en este índice.','No absolute dates in this index.')));
  const actions=tag('div',undefined,'actions');
  const eq=C.decreeDate(r);
  if(eq){
    article.append(tag('p',join([K.dateLabel(r.month,r.day,lang),L('Juliano ','Julian ')+date(eq.julian),
      L('Gregoriano proléptico ','Proleptic Gregorian ')+date(eq.gregorian),'JDN '+eq.jdn])));
    const site=$('site').value,[lat,lon]=C.sites[site];
    actions.append(link([L('Cielo simulado','Simulated sky')+' · '+siteNames[site]+' · 20:00',skyLink({...eq.julian,lat,lon},'20:00')]));
  }
  if(r.month){
    const txt=join([K.dateLabel(r.month,r.day,lang),K.months[r.month-1]]);
    actions.append(r.day?button(txt+' ↗',()=>inspect(r.month,r.day)):tag('strong',txt));
  }
  if(r.kind==='king'){
    const s=K.scenario(r,+$('bce').value);
    const anchor=H.jdFromCalendar(1-s.year,1,1,'julian')+.5;
    const start=1448638+365*Math.ceil((anchor-1448638)/365);
    const j=C.julianDate(start),site=$('site').value,[lat,lon]=C.sites[site];
    const level=r.from?L('Referencia del intervalo','Reign reference'):L('Ejemplo de época sin atribución individual','Period example without individual attribution');
    article.append(tag('p',level+L(' · 1 de Thot proyectado al ',' · 1 Thoth projected to ')+date(j)+L(' juliano. No representa la coronación ni el nacimiento.',' Julian. This does not date the coronation or birth.')));
    const url=new URL(skyLink({...j,lat,lon},'21:00'));
    url.searchParams.set('scenario',s.scope);
    actions.append(link([L('Abrir cielo','Open sky')+' · '+siteNames[site]+' · 21:00',url.href]));
  }
  actions.append(link(K.refs[r.ref]));
  if(r.xe&&r.ref!==r.xe.src)actions.append(link(K.refs[r.xe.src]));
  if(r.ab&&r.ref!=='aby')actions.append(link(K.refs.aby));
  const w=K.witness(r.d);if(w)actions.append(link(w));
  if(r.kind==='king'&&found.length>1&&K.records.some(v=>K.reignKey(v)===K.reignKey(r)))actions.append(button(L('Ver documentos','See records'),()=>find({reign:K.reignKey(r),dyn:r.d})));
  article.append(actions);return article;
}
function render(){
  const total=Math.ceil(found.length/8);
  $('count').textContent=found.length+L(' resultados',' results');
  $('position').textContent=(total?page+1:0)+' / '+total;
  $('back').disabled=!page;$('next').disabled=page+1>=total;
  $('csv-find').disabled=!total;
  $('hits').replaceChildren(...found.slice(page*8,page*8+8).map(displayRecord));
  if(!total)$('hits').append(tag('p',L('Sin coincidencias en esta selección. Prueba con menos filtros o con otra variante del nombre.','No matches in this selection. Try fewer filters or a different spelling.')));
}
function search(){
  refreshReigns($('reign').value);
  const form=$('lookup');
  page=0;found=form.checkValidity()?K.query(state(filters)):[];
  render();sync();
}
$('lookup').onsubmit=e=>{e.preventDefault();search();$('count').scrollIntoView({block:'center'});};
$('lookup').oninput=e=>{if(['dyn','period'].includes(e.target.id))$('reign').value='';search();};
const skySite=$('archive-site');
for(const [id,title] of Object.entries(siteNames))skySite.add(new Option(title,id));
skySite.value=$('site').value;
skySite.onchange=()=>{$('site').value=skySite.value;$('site').dispatchEvent(new Event('change'))};
$('site').addEventListener('change',()=>{skySite.value=$('site').value;render()});$('lookup').onreset=()=>setTimeout(search);
$('back').onclick=()=>{page--;render();go('count');};$('next').onclick=()=>{page++;render();go('count');};
function civilColumns(r){
  const eq=C.decreeDate(r);
  return eq?[eq.jdn,date(eq.julian),date(eq.gregorian)]:['','',''];
}
$('csv-find').onclick=()=>save('Abydos',[['type','dynasty','reign','record','BCE_start','BCE_end','Abydos','cartouche','BCE_event','regnal_year','Egypt_month','day','date','note','source','Manetho_dynasty','JDN','Julian','Gregorian_proleptic'],
  ...found.map(r=>[r.kind,r.d,r.name,r.title[lang],r.from,r.to,r.ab||'',r.cart,r.bce||'',r.reg||'',r.month||'',r.day||'',K.dateLabel(r.month,r.day,lang),r.note[lang],K.refs[r.ref][1],K.witness(r.d)?.[1],...civilColumns(r)])]);
K.cartouches.forEach((name,i)=>{
  const b=button(i+1,()=>find({q:'Abidos '+(i+1),kind:'aby'}));
  b.title=name;b.setAttribute('aria-label',(i+1)+' '+name);$('cart-list').append(b);
});
function fragment(){
  const [title,url]=K.witness($('fragment').value);
  $('reader').href=url;$('reader').textContent=lang?title.replace('Manetón','Manetho'):title;sync();
}
$('fragment').onchange=fragment;$('use-frag').onclick=()=>find({dyn:$('fragment').value});
function drift(){
  const n=+$('drift').value,d=C.drift(n);
  $('nyears').textContent=n;
  $('advance').textContent=L('Adelanto frente al año juliano ','Advance against the Julian year ')+num(d.julian,2)+' d'+
    L(' · Frente al trópico medio ',' · Against the mean tropical year ')+num(d.tropical,2)+' d'+
    (n===1460?L(' · Una vuelta civil completa respecto al juliano.',' · One full civil turn against the Julian year.'):'');
  sync();
}
$('drift').oninput=drift;
document.querySelectorAll('[data-years]').forEach(b=>b.onclick=()=>{$('drift').value=b.dataset.years;drift();});
$('lunar').textContent='25 × 365 = 9 125 d · 309 × '+num(C.SYNODIC,6)+' ≈ '+num(C.SYNODIC*309,3)+' d · Δ ≈ '+num(Math.abs(C.SYNODIC*309-9125)*24,2)+' h';
function babylon(){
  const b=C.babylon(+$('ba').value);
  $('banum').textContent=b.year+' / 19';
  $('sequence').replaceChildren(...b.sequence.map((s,i)=>tag('span',(i+1)+' · '+s,s.endsWith(' II')?'inter':'')));
  $('bastats').textContent=join([b.sequence.length+L(' meses',' months'),b.extra?b.sequence[b.extra]+' '+L('intercalar','intercalary'):'','≈ '+num(b.meanDays,2)+' d']);
  sync();
}
$('ba').oninput=babylon;
$('baerror').textContent='19 × 12 + 7 = 235. '+L('Con valores medios modernos, 235 lunaciones superan 19 años trópicos en unas ','With modern mean values, 235 lunations exceed 19 tropical years by about ')+num((235*C.SYNODIC-19*C.TROPICAL)*24,2)+' h.';
const shortDate=r=>r.day+' '+jul[r.month];
const iso=r=>r.year+'-'+pad(r.month)+'-'+pad(r.day);
const greg=jdn=>H.calendarFromJd(jdn-.5);
function ranges(){
  if(!$('cyear').checkValidity()){
    $('range-status').textContent=L('Usa un año entre 1583 y 2500.','Choose a year from 1583 to 2500.');
    $('month-table').replaceChildren();$('csv-months').disabled=true;return;
  }
  $('csv-months').disabled=false;
  const year=+$('cyear').value,w=C.copticYear(year);
  const headers=[L('Estación','Season'),L('Mes egipcio','Egyptian name'),L('Jeroglíficos','Hieroglyphs'),L('Griego / copto','Greek / Coptic'),L('Juliano','Julian'),L('Gregoriano','Gregorian')];
  const csv=[[...headers.slice(0,3),'translit','Greek','Coptic','Julian_start','Julian_end','Gregorian_start','Gregorian_end','days']];
  $('range-status').textContent=join([year+'–'+(year+1),L('Año copto ','Coptic year ')+(year-283),w.days+L(' días',' days'),'1 '+L('de Tot','Thoth')+' · '+date(greg(w.start))]);
  const items=Array.from({length:13},(_,i)=>{
    const a=w.start+30*i,b=i===12?w.start+w.days-1:a+29;
    const [name,reading,greek,copt,signs]=K.monthRows[i]||['Heru-Renpet','ḥryw rnpt','—',L('Mes corto','Short month'),'—'];
    const season=i===12?epag:K.dateLabel(i+1,0,lang),g=tag('span',signs,i===12?'':'glyph');
    if(i!==12)g.lang='egy-Egyp';
    const btn=button(name,()=>inspect(i+1,1));btn.append(tag('small',reading));
    const dates=[C.julianDate(a),C.julianDate(b),greg(a),greg(b)];
    csv.push([season,name,signs,reading,greek,copt,...dates.map(iso),b-a+1]);
    return [season,btn,g,greek+' / '+copt,shortDate(dates[0])+' – '+shortDate(dates[1]),shortDate(dates[2])+' – '+shortDate(dates[3])];
  });
  table('month-table',headers,items);$('csv-months').onclick=()=>save('Tot-'+year,csv);sync();
}
$('cyear').oninput=ranges;
$('copy-signs').onclick=async()=>{
  const value=K.monthRows.map(r=>r[4]+'  '+r[0]+' · '+r[1]).join('\n');
  try{
    await navigator.clipboard.writeText(value);
    $('copy-signs').textContent=L('Nombres copiados','Names copied');
  }catch{
    const box=$('sign-text')||tag('textarea');box.id='sign-text';box.readOnly=true;box.value=value;
    $('range-status').after(box);box.select();
  }
};
function compare(){
  const input=$('birthday');
  $('csv-compare').disabled=!input.checkValidity();
  if(!input.checkValidity()){
    $('compare').textContent=L('Revisa la fecha y el intervalo admitido.','Check the date and the valid range.');return;
  }
  const [y,m,d]=input.value.split('-').map(Number),j=H.jdFromCalendar(y,m,d,'gregorian')+.5;
  const c=C.yearWindow(j,'alex'),w=C.yearWindow(j,'civil'),cy=C.julianDate(c.start).year-283;
  const cm=Math.floor((c.rise-1)/30),cd=(c.rise-1)%30+1;
  const headers=[L('Calendario','Calendar'),L('Mismo día','Same day'),L('Meses','Months'),L('Bisiestos','Leap years'),L('Año medio','Mean year')];
  const four=L('Cada 4 años','Every 4 years');
  const data=[
    [L('Civil egipcio · proyección','Civil Egyptian · projection'),join([dayName(w.rise),deity(w.rise)]),'12 × 30 + 5',L('Sin bisiestos','None'),'365 d'],
    [L('Juliano','Julian'),date(C.julianDate(j)),'12 × 28–31',four,num(365.25,2)+' d'],
    [L('Gregoriano','Gregorian'),date(greg(j)),'12 × 28–31',L('Cada 4, salvo siglos no divisibles por 400','Every 4 except centuries not divisible by 400'),num(365.2425,4)+' d'],
    [L('Copto','Coptic'),cd+' '+(K.monthRows[cm]?.[3]||epag)+' '+cy+' AM','12 × 30 + 5/6',four,num(365.25,2)+' d']
  ];
  table('compare',headers,data);
  $('compare').append(tag('small','JDN '+j+' · AM = '+L('era de los Mártires.','Era of the Martyrs.')));
  $('csv-compare').onclick=()=>save('JDN-'+j,[headers,...data]);
}
$('birthday').oninput=compare;
document.querySelectorAll('[data-bday]').forEach(b=>b.onclick=()=>{$('birthday').value=b.dataset.bday;compare();});
// Same-document links must preserve query parameters despite the Spanish <base>.
document.querySelectorAll('.intro nav a').forEach(a=>{
  const id=a.hash.slice(1);
  a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();go(id);}};
});
calculate(!params.has('ruler'));ranges();compare();drift();babylon();fragment();search();
if(window.HeliosDendur)window.HeliosDendur.mount({$,L,A,H,C,skyLink,date,jul,clock,
  selected:()=>current?win.start+ordinal-1:null});
const id=location.hash.slice(1);
if(id&&$(id))requestAnimationFrame(()=>$(id).scrollIntoView());
})();

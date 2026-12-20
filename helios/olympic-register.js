/* Conventional northern summers in astronomical year numbering. No assumed festival day. */
(function(root){
'use strict';
const first=n=>-775+4*(n-1);
function cycle(y){
 const n=Math.floor((y+775)/4)+1;
 return {n,phase:y-first(n)+1};
}
function row(n){
 if(!Number.isInteger(n)||n<1||n>293)throw RangeError('Olympiad 1–293');
 const y=first(n);
 return {n,y,auc:y>=-752?y+753:null,postponedTo:n===211?67:null};
}
if(typeof module==='object'&&module.exports){module.exports={row,cycle};return}
const C=root.HeliosEgyptCal,es=document.documentElement.lang==='es',L=(sp,en)=>es?sp:en;
const $=id=>document.getElementById(id),yr=y=>y<=0?(1-y)+L(' a. C.',' BCE'):y+L(' d. C.',' CE');
const roman=n=>{let s='';for(const [a,b] of [[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=a){s+=b;n-=a}return s};
const eusebius='https://www.attalus.org/armenian/euseb11.htm',cynisca='https://fdz.bib.uni-mannheim.de/cynisca/items/show/134',late='https://doi.org/10.1017/S0075426915000117';
const notes={
 1:L('Corebo de Élide · estadio. Inicio tradicional.','Coroebus of Elis · stadion. Traditional starting point.'),
 14:L('Incorporación del díaulo.','Introduction of the diaulos.'),
 15:L('Incorporación del dólico.','Introduction of the dolichos.'),
 18:L('Lucha y pentatlón.','Wrestling and pentathlon.'),
 20:L('Ateradas de Laconia · estadio.','Atheradas of Laconia · stadion.'),
 23:L('Introducción del pugilato.','Introduction of boxing.'),
 25:L('Cuadrigas.','Four-horse chariots.'),
 65:L('Carrera con armas.','Race in armour.'),
 96:L('Primera victoria probable de Cinisca, propietaria de la cuadriga.','Probable first victory of Cynisca as chariot owner.'),
 97:L('Segunda victoria probable de Cinisca.','Probable second victory of Cynisca.'),
 211:L('Aplazada hasta 67 d. C. por la visita de Nerón.','Postponed to 67 CE for Nero’s visit.'),
 249:L('Última entrada de la serie de Eusebio aquí utilizada.','Last entry in the Eusebian series used here.'),
 293:L('Límite convencional. Última celebración incierta.','Conventional cutoff. Last celebration uncertain.')
};
const source=n=>n===96||n===97?cynisca:n<=249?eusebius:n===293?late:'';
const evidence=n=>notes[n]||(n<=249?L('Serie de Eusebio','Eusebian series'):L('Ciclo calculado','Calculated cycle'));
const auc=y=>y>=-752?(y+753)+' AUC':L('Anterior a 1 AUC','Before 1 AUC');
const season=y=>yr(y)+' – '+yr(y+1);
const pad=n=>String(n).padStart(2,'0'),iso=([y,m,d])=>(y<0?'-':'')+String(Math.abs(y)).padStart(4,'0')+'-'+pad(m)+'-'+pad(d);
const sample=y=>C.gregorianFromJdn(C.jdnFromJulian(y,7,15));
const formatted=([y,m,d])=>pad(d)+'/'+pad(m)+'/'+yr(y);
const href=(p,params,hash='')=>{
 const u=new URL(p+(location.hostname.endsWith('helios-sky.org')?'':'.html'),location.href);
 u.search=new URLSearchParams(params);u.hash=hash;return u.href;
};
const sky=y=>href('historical',{date:y>1582?iso(sample(y)):iso([y,7,15]),cal:y>1582?'gregorian':'julian',hour:'21:00',lat:'37.638',lon:'21.63',scenario:'olympia'});
const gLink=y=>href('greek-calendar',{year:y},'ol');
const rLink=y=>href('roman-calendar',{date:iso(sample(y))},'form');
const all=Array.from({length:293},(_,i)=>row(i+1));
const table=$('games-list'),selected=$('games-selected');
let visible=all;
function focusCycle(y){
 const {n,phase}=cycle(y);
 table.querySelector('[aria-current]')?.removeAttribute('aria-current');
 $('games-'+n)?.setAttribute('aria-current','true');
 $('games-number').textContent=n>=1?'Ol. '+n+'.'+phase+' · '+roman(n)+' · '+yr(y):yr(y);
 $('games-date').textContent=season(y);
 $('games-greg').textContent=formatted(sample(y));
 $('games-auc').textContent=auc(y);
 $('games-roman').href=rLink(y);$('games-greek').href=gLink(y);$('games-sky').href=sky(y);
 $('games-sky').hidden=y>2500;
 $('games-greek').hidden=n<1;
 const note=y===67?L('Celebración aplazada de la Ol. 211, dentro de su tercer año.','Delayed celebration of Ol. 211 in its third year.'):
  n<1||y>393?L('Fuera del registro antiguo.','Outside the ancient register.'):
  phase===1?evidence(n):L('Año intermedio del ciclo.','Intervening cycle year.');
 $('games-note').textContent=note;
 const citation=y===67?eusebius:phase===1&&n>=1&&n<=293?source(n):'';
 $('games-source').hidden=!citation;if(citation)$('games-source').href=citation;
 $('games-delay').hidden=n!==211;
 $('games-delay').textContent=y===67?L('Volver a 65 d. C.','Back to 65 CE'):L('Ver celebración de 67 d. C.','View 67 CE celebration');
 $('games-delay').onclick=()=>go(y===67?65:67);
 $('games-link').href=href('olympia',{year:y},'games-selected');
}
function go(y){
 set(y);selected.focus({preventScroll:true});selected.scrollIntoView({block:'start'});
}
function render(){
 const filter=$('games-range').value;
 const query=$('games-filter').value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 visible=all.filter(({n,y})=>{
  if(filter==='700'&&n<20||filter==='bce'&&y>0||filter==='ce'&&y<=0||filter==='notes'&&!notes[n])return false;
  if(!query)return true;
  if(/^\d+$/.test(query))return +query===(y<=0?1-y:y)||n===211&&+query===67;
  return roman(n).toLowerCase()===query||('ol. '+n)===query||evidence(n).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(query);
 });
 $('games-count').textContent=visible.length+' / 293';
 $('games-export').disabled=!visible.length;
 const f=document.createDocumentFragment();
 for(const {n,y} of visible){
  const r=document.createElement('tr');r.id='games-'+n;
  const th=document.createElement('th');th.scope='row';
  const b=document.createElement('button');b.type='button';b.textContent=roman(n)+' · '+n;b.dataset.epoch=y;b.setAttribute('aria-label',L('Comparar ','Compare ')+yr(y));th.append(b);r.append(th);
  for(const v of [yr(y),season(y),auc(y),formatted(sample(y)),evidence(n)]){
   const c=r.insertCell();c.textContent=v;c.dataset.col=$('games-head').cells[c.cellIndex].textContent;
  }
  f.append(r);
 }
 table.replaceChildren(f);
 focusCycle(current);
}
table.onclick=e=>{const b=e.target.closest('button[data-epoch]');if(b)go(+b.dataset.epoch)};
$('games-filter').oninput=render;$('games-range').onchange=render;
$('games-all').onclick=()=>{$('games-range').value='all';$('games-filter').value='';render()};
$('games-700').onclick=()=>{$('games-range').value='700';$('games-filter').value='';render();go(-699)};
$('games-export').onclick=()=>{
 const rows=[[...Array.from($('games-head').cells,c=>c.textContent),L('Año astronómico','Astronomical year'),L('Celebración aplazada','Postponed celebration'),L('Referencia','Reference'),L('Cielo ilustrativo','Illustrative sky')]];
 for(const {n,y,postponedTo} of visible)rows.push([n,yr(y),season(y),auc(y),formatted(sample(y)),evidence(n),y,postponedTo?yr(postponedTo):'',source(n),sky(y)]);
 const csv=rows.map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(';')).join('\r\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv;charset=utf-8'}));a.download='HELIOS-Olympia-'+(es?'es':'en')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
$('compare').onclick=()=>go(current);
window.olympicSelection=focusCycle;
render();
})(globalThis);

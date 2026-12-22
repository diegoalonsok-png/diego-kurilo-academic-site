/* HELIOS · interactive plans and axes of Egyptian temples. Data and geometry: temples-core.js. */
'use strict';
(function(){
const T=HeliosTemples,H=HeliosAstrometry,A=Astronomy,C=HeliosEgyptCal,en=document.documentElement.lang!=='es',L=(e,i)=>en?i:e,$=id=>document.getElementById(id),R=Math.PI/180,NS='http://www.w3.org/2000/svg';
H.install(A);
const n=(x,d=1)=>{const s=Math.abs(x).toFixed(d);return (x<0&&+s?'−':'')+(en?s:s.replace('.',','))},deg=(x,d=1)=>n(x,d)+'°',signed=(x,d=1)=>(x>0&&+x.toFixed(d)?'+':'')+deg(x,d);
const year=y=>y<=0?(1-y)+L(' a. C.',' BCE'):y+L(' d. C.',' CE');
const MON=en?['January','February','March','April','May','June','July','August','September','October','November','December']:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const day=a=>a[2]+L(' de ',' ')+MON[a[1]-1];
const NAMES={ws:[['Orto del solsticio de invierno','Winter-solstice sunrise'],['Ocaso del solsticio de invierno','Winter-solstice sunset']],eq:[['Orto equinoccial','Equinoctial sunrise'],['Ocaso equinoccial','Equinoctial sunset']],ss:[['Orto del solsticio de verano','Summer-solstice sunrise'],['Ocaso del solsticio de verano','Summer-solstice sunset']],sirius:[['Orto de Sirio','Rising of Sirius'],['Ocaso de Sirio','Setting of Sirius']]};
const SHORT={ws:['Solst. inv.','Winter solst.'],eq:['Equinoccio','Equinox'],ss:['Solst. ver.','Summer solst.'],sirius:['Sirio','Sirius']},COL={ws:'#e6a13c',eq:'#d9c27a',ss:'#e0683d',sirius:'#7fc4ee'};
const name=t=>NAMES[t.key][t.set?1:0][en?1:0];
const LEVEL={match:['Coincide dentro del error de medida','Agrees within measurement error'],near:['Próximo, sin coincidir','Close, not in agreement'],none:['No coincide con ninguno de los objetivos','No agreement with any target']};
/* Plans: file, pixels, metres per pixel, axis from the inner end to the door (pixels of the file) and credit. */
const LEP=t=>[`Lepsius, <i>Denkmäler</i> I, ${t}`,`Lepsius, <i>Denkmäler</i> I, ${t}`];
const PLANS={
 karnak:{f:'karnak',w:1473,h:616,s:.2505,cr:LEP(L('láms. 78 y 79, unidas en el tercer pilono','pls. 78 and 79, joined at the third pylon'))},
 luxor:{f:'luxor',w:1064,h:282,s:.252,cr:LEP(L('lám. 84','pl. 84'))},
 hatshepsut:{f:'hatshepsut',w:207,h:511,s:.338,cr:LEP(L('lám. 87. Relevamiento anterior a la excavación: las terrazas inferiores aún estaban cubiertas','pl. 87. Survey made before excavation: the lower terraces were still buried'))},
 ramesseum:{f:'ramesseum',w:702,h:375,s:.2604,cr:LEP(L('lám. 89','pl. 89'))},
 habu:{f:'medinet-habu',w:1011,h:360,s:.2625,cr:LEP(L('lám. 92','pl. 92'))},
 dendera:{f:'dendera',w:458,h:810,s:.0977,cr:['Mariette, <i>The Monuments of Upper Egypt</i>. El plano no trae escala: se ajustó al ancho de 43 m del pronaos','Mariette, <i>The Monuments of Upper Egypt</i>. The plan has no scale: it was fitted to the 43 m width of the pronaos']},
 edfu:{f:'edfu',w:390,h:783,s:.1785,cr:['Plano grabado, <i>Egipto</i>, 1882. No trae escala: se ajustó a la longitud de 137 m, y con ella el pilono queda más angosto que el real','Engraved plan, <i>Egipto</i>, 1882. It has no scale: it was fitted to the 137 m length, which leaves the pylon narrower than it is']},
 abu:{f:'abu-simbel',w:752,h:745,s:.0626,cr:['Irby y Mangles 1823, planta levantada en 1817','Irby and Mangles 1823, plan surveyed in 1817']},
 philae:{f:'philae',w:784,h:555,s:.1016,cr:['Baedeker, <i>Egypt and the Sûdân</i>, 1914','Baedeker, <i>Egypt and the Sûdân</i>, 1914']}};
const AXIS={'karnak-w':['karnak',1437,228,11,229],'karnak-e':['karnak',11,229,1437,228],luxor:['luxor',503,118,736,118],'luxor-r2':['luxor',736,118,1000,150],hatshepsut:['hatshepsut',104,16,106,500],ramesseum:['ramesseum',683,203,8,207],'medinet-habu':['habu',1004,130,159,133],'medinet-amun':['habu',419,260,19,227],dendera:['dendera',226,56,228,800],edfu:['edfu',193,63,195,770],'abu-simbel':['abu',372,9,367,736],philae:['philae',761,308,364,239]};
const NOTE={
'karnak-w':['La puerta mira al Nilo y a la montaña tebana. Con el horizonte elevado 3½°, el Sol del solsticio de verano se pone al sur del eje; es la objeción clásica a la propuesta de Lockyer.','The gate faces the Nile and the Theban hills. With a horizon 3½° high, the midsummer Sun sets to the south of the axis; this is the classic objection to Lockyer’s proposal.'],
'karnak-e':['Gabolde propone que Senusret I fijó este eje sobre el orto del solsticio de invierno. Krauss objeta que el mismo resultado surge de trazar el eje perpendicular al Nilo.','Gabolde proposes that Senusret I set this axis on the winter-solstice sunrise. Krauss objects that laying the axis perpendicular to the Nile gives the same result.'],
heliopolis:['Del templo quedan el obelisco y tramos de muro: no hay planta completa. El rectángulo indica solo el tamaño publicado del recinto (unos 1100 × 900 m) girado según el eje medido.','Only the obelisk and stretches of wall survive: there is no complete plan. The rectangle shows only the published size of the precinct (about 1100 × 900 m), turned to the measured axis.'],
luxor:['Los ejes de las sucesivas ampliaciones giran de 33° a 42½°. Shaltout y Belmonte consideran insostenible la antigua explicación por la estrella Vega.','The axes of successive enlargements turn from 33° to 42½°. Shaltout and Belmonte regard the old explanation by the star Vega as untenable.'],
'dendera-isis':['Cauville y su equipo atribuyen el cambio de eje a la precesión: el nuevo seguiría el orto de Sirio de 54 a. C.','Cauville and her team attribute the change of axis to precession: the new one would follow the rising of Sirius in 54 BCE.'],
'dendera-isis-old':['Los excavadores dan 111° 11′ para este eje y lo remontan a época ramésida. Aquí se compara con la dinastía XXX.','The excavators give 111° 11′ for this axis and trace it back to Ramesside times. It is compared here with Dynasty XXX.'],
satet:['Wells propuso un alineamiento con Sirio. Shaltout y Belmonte lo rechazan para esta fase y prefieren el solsticio de invierno.','Wells proposed an alignment with Sirius. Shaltout and Belmonte reject it for this phase and prefer the winter solstice.'],
'thoth-hill-a':['Eje dado por los excavadores a partir del plano. Ellos propusieron Sirio; Shaltout y Belmonte no lo consideran convincente.','Axis given by the excavators from the plan. They proposed Sirius; Shaltout and Belmonte do not find it convincing.'],
'abu-simbel':['El Sol entra por el eje en dos épocas del año, fuera de solsticios y equinoccios. La fecha de ascensión de Ramsés II no coincide con ninguna (sección 05). El templo se trasladó en la década de 1960: el horizonte medido es el actual.','The Sun shines along the axis at two times of year, away from solstices and equinoxes. The accession date of Ramesses II agrees with neither (section 05). The temple was moved in the 1960s: the measured horizon is the present one.'],
philae:['Los templos se trasladaron a la isla de Agilkia: el azimut es el del emplazamiento actual.','The temples were moved to Agilkia Island: the azimuth is that of the present site.'],
kalabsha:['El templo se trasladó al construirse la presa alta: el azimut es el del emplazamiento actual.','The temple was moved when the High Dam was built: the azimuth is that of the present site.'],
'amarna-great':['El eje mira a la abertura del Wadi Real. Las hipótesis sobre su orientación se contrastan en la página de Akhetatón.','The axis faces the opening of the Royal Wadi. The hypotheses on its orientation are tested on the Akhetaten page.'],
'amarna-small':['Anna Stevens considera probable que la alineación con el Wadi Real no sea casual.','Anna Stevens considers it probable that the alignment with the Royal Wadi is not accidental.'],
edfu:['El horizonte hacia la puerta está tapado por construcciones: se calcula con 0°.','The horizon towards the gate is blocked by buildings: 0° is used.']};
const DT=window.HeliosTempleData,dms=(v,p)=>{const a=Math.round(Math.abs(v)*60),d=Math.floor(a/60);return d+'° '+String(a%60).padStart(2,'0')+'′ '+p},coords=t=>dms(t.lat,'N')+', '+dms(t.lon,'E')+' ('+num(t.lat)+'; '+num(t.lon)+')',num=v=>{const x=String(v);return en?x:x.replace('.',',')},
map=t=>`https://www.openstreetmap.org/?mlat=${t.lat}&mlon=${t.lon}#map=14/${t.lat}/${t.lon}`,
era=v=>v<-2686?L('Época arcaica','Early Dynastic'):v<-2055?L('Imperio Antiguo','Old Kingdom'):v<-1650?L('Reino Medio','Middle Kingdom'):v<-1069&&v>=-1550?L('Reino Nuevo','New Kingdom'):v<-332?L('Época Baja','Late Period'):L('Época grecorromana','Graeco-Roman period'),
nile=r=>r.off==null?L('sin dato en el relevamiento','not given in the survey'):(r.off<=10?L('perpendicular al río','perpendicular to the river'):r.off>=80?L('paralelo al río','parallel to the river'):L('oblicuo al río','oblique to the river'))+', '+L('a ','')+deg(r.off,2)+L(' de la perpendicular',' from the perpendicular');
const nileOf=t=>t.id.startsWith('amarna')?L('casi perpendicular al río (Shaltout, Belmonte y Fekri 2007)','almost perpendicular to the river (Shaltout, Belmonte and Fekri 2007)'):nile(DT.get(t.id));
const svg=$('tp'),el=(k,a,p)=>{const e=document.createElementNS(NS,k);for(const i in a)e.setAttribute(i,a[i]);(p||svg).append(e);return e},P=(r,a)=>[r*Math.sin(a*R),-r*Math.cos(a*R)],f=v=>v.map(x=>x.toFixed(1)).join(' ');
const wedge=(r0,r1,a,b)=>{const l=b-a>180?1:0;return `M${f(P(r0,a))}L${f(P(r1,a))}A${r1} ${r1} 0 ${l} 1 ${f(P(r1,b))}L${f(P(r0,b))}A${r0} ${r0} 0 ${l} 0 ${f(P(r0,a))}Z`};
let cur=T.TEMPLES[1],y=cur.year;
const RP=318;
const narrow=matchMedia('(max-width:600px)');narrow.addEventListener?.('change',()=>draw());
function draw(){const a=T.assess(H,cur,{year:y,limb:$('tpl').value}),small=narrow.matches,west=cur.az>180;svg.replaceChildren();
 // on a phone only the side of the horizon that the door faces is labelled, in larger type
 svg.setAttribute('viewBox',small?(west?'-640 -430 1070 960':'-430 -430 1070 960'):'-560 -440 1120 950');
 el('circle',{r:402,fill:'#121c2b',stroke:'#2c3a4e'});for(let i=0;i<360;i+=10)el('path',{d:`M${f(P(402,i))}L${f(P(i%30?394:386,i))}`,stroke:'#6b7f96','stroke-width':2});
 el('circle',{r:RP+8,fill:'#f3ead8',stroke:'#cfb27a','stroke-width':2});
 const defs=el('defs',{}),cl=el('clipPath',{id:'tpc'},defs);el('circle',{r:RP+6},cl);const g=el('g',{'clip-path':'url(#tpc)'}),ax=AXIS[cur.id];let metres=0,k=0;
 if(ax){const p=PLANS[ax[0]],dx=ax[3]-ax[1],dy=ax[4]-ax[2],ang=Math.atan2(dx,-dy)/R,d=Math.hypot(p.w,p.h);k=2*(RP-6)/d;const rot=cur.az-ang;
  // keep the axis line through the centre of the disc
  const u=[dx,dy].map(v=>v/Math.hypot(dx,dy)),c=[p.w/2,p.h/2],q=(c[0]-ax[1])*u[0]+(c[1]-ax[2])*u[1],o=[ax[1]+u[0]*q,ax[2]+u[1]*q];
  el('image',{href:'assets/temples/'+p.f+'.webp',width:p.w,height:p.h,transform:`rotate(${rot.toFixed(2)}) scale(${k.toFixed(4)}) translate(${(-o[0]).toFixed(1)} ${(-o[1]).toFixed(1)})`},g);metres=p.s/k}
 else if(cur.id==='heliopolis'){k=.42;const q=el('g',{transform:`rotate(${cur.az-90})`},g);el('rect',{x:-550*k,y:-450*k,width:1100*k,height:900*k,fill:'none',stroke:'#3a2a1a','stroke-width':3,'stroke-dasharray':'12 9'},q);metres=1/k}
 const line=(r0,r1,az,at)=>{const p0=P(r0,az),p1=P(r1,az);return el('line',{x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],...at})};
 line(-RP,402,cur.az,{stroke:'#a33a1e','stroke-width':3.5});const tip=P(402,cur.az),b1=P(376,cur.az-2.2),b2=P(376,cur.az+2.2);el('path',{d:`M${f(tip)}L${f(b1)}L${f(b2)}Z`,fill:'#ff8a5c'});
 for(const t of a.list){const hi=t===a.best&&a.level!=='none',c=COL[t.key];if(t.az2!=null){const lo=Math.min(t.az,t.az2),up=Math.max(t.az,t.az2);el('path',{d:wedge(RP+12,400,lo-.25,up+.25),fill:c,opacity:hi?1:.75})}else line(RP+12,400,t.az,{stroke:c,'stroke-width':hi?9:5});
  const mid=t.az2==null?t.az:(t.az+t.az2)/2,near=t.key==='sirius',p=P(near?432:416,mid+((near?-1:t.key==='ws'?1:0)*(t.set?-1:1)*(small?2.6:1.6))),show=!small||t.set===west;if(show){const tx=el('text',{x:p[0],y:p[1]+9,fill:c,'text-anchor':t.set?'end':'start','font-size':small?36:27,'font-weight':hi?700:500});tx.textContent=SHORT[t.key][en?1:0]}}
 for(const [s,z] of [['N',0],['E',90],['S',180],[L('O','W'),270]]){const p=P(298,z);const t=el('text',{x:p[0],y:p[1]+10,fill:'#7a4f24',stroke:'#f3ead8','stroke-width':7,'paint-order':'stroke','text-anchor':'middle','font-size':28,'font-weight':600});t.textContent=s}
 if(metres){const M=[10,20,50,100,200,500].find(m=>m/metres>90)||500,w=M/metres,X0=small?(west?-600:-400):-520;el('path',{d:`M${X0} 486h${w}M${X0} 478v16M${X0+w} 478v16`,stroke:'#d7dfe8','stroke-width':3,fill:'none'});const t=el('text',{x:X0+w+12,y:495,fill:'#d7dfe8','font-size':small?32:25});t.textContent=M+' m'}
 info(a)}
function sunDec(j){const t=A.MakeTime(new Date((j-2440588)*86400000+(6-cur.lon/15)*3600000)),v=A.GeoVector('Sun',t,true);return H.eqjToDate(t,v).dec}
function info(a){const b=a.best,arc=Math.abs(a.decl)<T.obliquity(H,y)-.02;
 $('tpn').textContent=cur.name[en?1:0];$('tpp').textContent=cur.period[en?1:0]+' · '+L('cálculo para ','computed for ')+year(y)+(y===cur.year?'':L(' (época elegida)',' (chosen epoch)'));
 const v=$('tpv');v.className='tp-v '+a.level;v.textContent=LEVEL[a.level][en?1:0];
 const rows=a.list.filter(t=>Math.abs(t.sep)<=40).slice(0,4).map(t=>`<tr><th scope="row"><i style="background:${COL[t.key]}"></i>${name(t)}</th><td>${t.az2==null?deg(t.az):deg(Math.min(t.az,t.az2))+' – '+deg(Math.max(t.az,t.az2))}</td><td>${t.sep===0?L('dentro','inside'):signed(t.sep)}</td></tr>`).join('');
 $('tpt').innerHTML=rows||`<tr><td colspan="3">${L('Ningún objetivo a menos de 40° del eje.','No target within 40° of the axis.')}</td></tr>`;
 $('tpa').textContent=deg(cur.az,2)+' ± '+deg(cur.sig,cur.sig===.5?1:2);$('tph').textContent=deg(cur.h,2);$('tpd').textContent=signed(a.decl);
 let s='—';$('tps').hidden=true;
 const e=T.obliquity(H,y),edge=!arc&&Math.abs(a.decl)-e<=2*cur.sig;if(arc||edge){const j0=C.jdnFromJulian(y,1,1);let j=[];if(arc)j=T.sunDays(sunDec,j0,a.decl);else{const k=a.decl<0?-1:1;let q=j0,m=-99;for(let i=0;i<366;i++){const d=k*sunDec(j0+i);if(d>m){m=d;q=j0+i}}j=[q]}s=(edge?L('En el solsticio, dentro del error de medida: ','At the solstice, within measurement error: '):'')+j.map(q=>day(C.julianFromJdn(q))+' ('+day(C.gregorianFromJdn(q))+L(' gregoriano',' Gregorian')+')').join(L(' y ',' and '));
  if(j.length){const q=j[0],ju=C.julianFromJdn(q),d=sunDec(q),ht=T.trueAltitude(cur.h),ha=Math.acos((Math.sin(ht*R)-Math.sin(cur.lat*R)*Math.sin(d*R))/(Math.cos(cur.lat*R)*Math.cos(d*R)))/R/15,ev=cur.az<180?-ha:ha,eq=A.HourAngle('Sun',A.MakeTime(new Date((q-2440588+.5-cur.lon/360)*86400000)),new A.Observer(cur.lat,cur.lon,0)),tm=12+ev-(eq>12?eq-24:eq);
   const hh=Math.floor(tm),mm=Math.floor((tm-hh)*60),iso=(ju[0]<0?'-':'')+String(Math.abs(ju[0])).padStart(4,'0')+'-'+String(ju[1]).padStart(2,'0')+'-'+String(ju[2]).padStart(2,'0');
   $('tps').hidden=false;$('tps').href=(en?'':'es/')+`historical.html?date=${iso}&cal=julian&hour=${String(hh).padStart(2,'0')}:${String(mm).padStart(2,'0')}&lat=${cur.lat}&lon=${cur.lon}&scenario=custom`}}
 else s=L('Nunca: el eje queda fuera del recorrido anual del Sol en el horizonte.','Never: the axis lies outside the Sun’s yearly range on the horizon.');
 $('tpsun').textContent=s;const p=AXIS[cur.id]&&PLANS[AXIS[cur.id][0]];
 $('tpc1').innerHTML=(NOTE[cur.id]?NOTE[cur.id][en?1:0]+' ':'');$('tpc2').innerHTML=p?L('Planta: ','Plan: ')+p.cr[en?1:0]+'.':cur.id==='heliopolis'?'':L('Sin planta en esta edición: se muestra el eje medido.','No plan in this edition: the measured axis is shown.');
 const q0=DT.get(cur.id),I=en?1:0;$('tdc').innerHTML=`<a href="${map(cur)}" target="_blank" rel="noopener">${coords(cur)}</a>`;$('tdn').textContent=nileOf(cur);$('tde').textContent=era(cur.year)+' · '+cur.period[I];$('tdb').textContent=q0.built[I];$('tdl').textContent=q0.later[I];$('tdt').textContent=q0.type[I];$('tdg').textContent=q0.gods[I];
 $('tpyv').textContent=year(y);$('tpr').disabled=y===cur.year;svg.setAttribute('aria-label',cur.name[en?1:0]+'. '+L('Azimut del eje ','Axis azimuth ')+deg(cur.az,2)+'. '+LEVEL[a.level][en?1:0]+(a.level==='none'?'':': '+name(b))+'.')}
function choose(id,push){cur=T.TEMPLES.find(t=>t.id===id)||cur;y=cur.year;$('tpy').value=y;$('tpq').value=cur.id;draw();if(push)history.replaceState(null,'',location.pathname+location.search+'#'+cur.id)}
for(const [t,ids] of [[L('Con planta','With plan'),T.TEMPLES.filter(t=>AXIS[t.id]||t.id==='heliopolis')],[L('Solo eje','Axis only'),T.TEMPLES.filter(t=>!AXIS[t.id]&&t.id!=='heliopolis')]]){const g=document.createElement('optgroup');g.label=t;for(const x of ids)g.append(new Option(x.name[en?1:0]+(x.id.startsWith('satet')?' ('+x.period[en?1:0]+')':''),x.id));$('tpq').append(g)}
$('tpq').onchange=e=>choose(e.target.value,true);$('tpl').onchange=draw;$('tpy').oninput=e=>{y=+e.target.value;draw()};$('tpr').onclick=()=>{y=cur.year;$('tpy').value=y;draw()};
/* Table of all axes */
const all=T.TEMPLES.map(t=>({t,a:T.assess(H,t)}));
$('tpall').innerHTML=all.map(({t,a})=>`<tr data-l="${a.level}"><th scope="row"><button type="button" data-id="${t.id}">${t.name[en?1:0]}</button></th><td>${t.period[en?1:0]}</td><td>${deg(t.az,2)}</td><td>${deg(t.h,2)}</td><td>${signed(a.decl)}</td><td>${name(a.best)}</td><td>${a.best.sep===0?L('dentro','inside'):signed(a.best.sep)}</td><td class="tp-${a.level}">${{match:L('coincide','agrees'),near:L('próximo','close'),none:L('no','no')}[a.level]}</td></tr>`).join('');
$('tpall').onclick=e=>{const b=e.target.closest('button');if(b){choose(b.dataset.id,true);$('plan').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}};
$('tdall').innerHTML=T.TEMPLES.map(t=>{const r=DT.get(t.id),I=en?1:0;return `<tr><th scope="row"><button type="button" data-id="${t.id}">${t.name[I]}</button></th><td><a href="${map(t)}" target="_blank" rel="noopener">${num(t.lat)}° N<br>${num(t.lon)}° E</a></td><td>${deg(t.az,2)}</td><td>${nileOf(t)}</td><td>${era(t.year)}<br>${t.period[I]}</td><td>${r.type[I]}</td><td>${r.gods[I]}</td><td>${r.built[I]}</td><td>${r.later[I]}</td></tr>`}).join('');$('tdall').onclick=$('tpall').onclick;
const count=k=>all.filter(x=>x.a.level==='match'&&x.a.best.key===k).length;$('tpsum').textContent=L(`De ${all.length} ejes, ${count('ws')} coinciden con el orto del solsticio de invierno, ${count('sirius')} con el de Sirio, ${count('eq')} con los equinoccios y ${count('ss')} con el solsticio de verano. Hay ${all.filter(x=>x.a.level==='near').length} próximos y ${all.filter(x=>x.a.level==='none').length} sin coincidencia.`,`Of ${all.length} axes, ${count('ws')} agree with winter-solstice sunrise, ${count('sirius')} with the rising of Sirius, ${count('eq')} with the equinoxes and ${count('ss')} with the summer solstice. Another ${all.filter(x=>x.a.level==='near').length} are close and ${all.filter(x=>x.a.level==='none').length} show no agreement.`);
$('tphel').innerHTML=T.HELIOPOLIS.map(r=>`<tr><th scope="row">${r[en?1:0]}</th><td>${deg(r[2],2)}</td><td>${{s:L('en el terreno','in the field'),g:L('sobre plano','from a plan'),p:L('geofísica','geophysics')}[r[3]]}</td></tr>`).join('');
/* Sirius and solstice azimuths through time, latitude of Thebes */
(function(){const s=$('tpx'),X=v=>70+(v+3200)/3400*800,Y=a=>390-(a-104)/17*350,E=(k,a)=>el(k,a,s),tx=(x,yy,t,o={})=>{const e=E('text',{x,y:yy,fill:'#b8c4d1','font-size':17,...o});e.textContent=t};
 for(let a=105;a<=120;a+=5){E('path',{d:`M70 ${Y(a)}H870`,stroke:'#26344a'});tx(62,Y(a)+6,a+'°',{'text-anchor':'end'})}for(let v=-2999;v<=1;v+=1000){E('path',{d:`M${X(v)} 40V390`,stroke:'#1b2738'});tx(X(v),414,year(v),{'text-anchor':'middle'})}
 const yrs=Array.from({length:35},(_,i)=>-3200+i*100),lat=25.72,az=(d,h)=>T.azimuth(d,lat,T.trueAltitude(h),false),up=yrs.map(v=>[X(v),Y(az(T.siriusDec(H,v),T.VIS))]),lo=yrs.map(v=>[X(v),Y(az(T.siriusDec(H,v),0))]);
 E('path',{d:'M'+up.concat(lo.slice().reverse()).map(f).join('L')+'Z',fill:'#7fc4ee',opacity:.38});E('path',{d:'M'+yrs.map(v=>f([X(v),Y(az(-T.obliquity(H,v),0))])).join('L'),stroke:'#e6a13c','stroke-width':3,fill:'none'});
 tx(X(-700),Y(az(-T.obliquity(H,-700),0))-10,L('Sol, solsticio de invierno','Sun, winter solstice'),{fill:'#e6a13c'});tx(X(-2350),Y(109.2),L('Sirio, de 0° a 5° de altura','Sirius, altitude 0° to 5°'),{fill:'#7fc4ee'});
 for(const {t,a} of all)if(t.az>=104&&t.az<=121){const c=E('circle',{cx:X(t.year),cy:Y(t.az),r:7,fill:a.level==='match'?'#f3d38a':'#0b111b',stroke:'#f3d38a','stroke-width':2.5,'data-id':t.id});const q=el('title',{},c);q.textContent=`${t.name[en?1:0]} · ${year(t.year)} · ${deg(t.az,2)}`}
})();
/* Export */
$('tpcsv').onclick=()=>{const q=v=>'"'+String(v).replace(/"/g,'""')+'"',rows=[['id','temple','period','year_astronomical','latitude_deg','longitude_deg','azimuth_deg','horizon_altitude_deg','azimuth_error_deg','declination_deg','nearest_target','target_azimuth_deg','target_azimuth_max_deg','separation_deg','result','source','nile_delta_deg','from_perpendicular_deg','type','deities','builders','later_history']];
 for(const {t,a} of all)rows.push([t.id,t.name[en?1:0],t.period[en?1:0],t.year,t.lat,t.lon,t.az,t.h,t.sig,a.decl.toFixed(3),a.best.key+(a.best.set?'_set':'_rise'),a.best.az.toFixed(3),a.best.az2==null?'':a.best.az2.toFixed(3),a.best.sep.toFixed(3),a.level,t.src==='GL24'?'Gabolde & Laisney 2024':t.src==='SBF07'?'Shaltout, Belmonte & Fekri 2007':'Shaltout & Belmonte 2005',DT.get(t.id).delta??'',DT.get(t.id).off??'',...['type','gods','built','later'].map(k=>DT.get(t.id)[k][en?1:0])]);
 const u=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),k=document.createElement('a');k.href=u;k.download='helios-egyptian-temple-axes.csv';k.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
addEventListener('hashchange',()=>{const id=location.hash.slice(1);if(T.TEMPLES.some(t=>t.id===id))choose(id)});
const h0=location.hash.slice(1);choose(T.TEMPLES.some(t=>t.id===h0)?h0:'karnak-e');svg.setAttribute('data-ready','1');
})();

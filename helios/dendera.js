/* HELIOS · circular zodiac of Dendera (Louvre D 38 / E 13482): figures, civil calendar dial and computed planets.
   Coordinates are those of assets/dendera-circular-zodiac.webp (1200 × 1200, disc centre 600,600, radius 566). */
'use strict';
(function(root){
const R=Math.PI/180;
// Sign figures: position on the relief and J2000 ecliptic longitude of the middle of the constellation (IAU limits on the ecliptic).
const SIGNS=[['Psc',860,510,10.4],['Ari',805,660,41.3],['Tau',775,765,72],['Gem',625,740,104.4],['Cnc',532,694,128.3],['Leo',440,725,156.2],['Vir',400,570,196],['Lib',450,420,229.5],['Sco',495,285,248],['Sgr',595,225,283.2],['Cap',735,245,313.8],['Aqr',820,330,339.8]];
const LIMITS=[['Psc',351.6],['Ari',29.1],['Tau',53.5],['Gem',90.4],['Cnc',118.3],['Leo',138.2],['Vir',174.2],['Lib',217.8],['Sco',241.1],['Oph',247.6],['Sgr',266.6],['Cap',299.7],['Aqr',327.9]];
const NAMES={Psc:['Piscis','Pisces'],Ari:['Aries','Aries'],Tau:['Tauro','Taurus'],Gem:['Géminis','Gemini'],Cnc:['Cáncer','Cancer'],Leo:['Leo','Leo'],Vir:['Virgo','Virgo'],Lib:['Libra','Libra'],Sco:['Escorpio','Scorpius'],Oph:['Ofiuco','Ophiuchus'],Sgr:['Sagitario','Sagittarius'],Cap:['Capricornio','Capricornus'],Aqr:['Acuario','Aquarius']};
const PLANETS=[['Mercury','Mercurio','Mercury','#8fd0c8',500,642,['Cnc','Leo','Vir']],['Venus','Venus','Venus','#e6a13c',850,430,['Aqr','Psc']],['Mars','Marte','Mars','#e0533d',735,312,['Cap','Aqr']],['Jupiter','Júpiter','Jupiter','#5b8def',551,772,['Gem','Cnc','Leo']],['Saturn','Saturno','Saturn','#a77bd8',400,512,['Vir','Lib']]];
const norm=x=>((x%360)+360)%360;
function constellation(lon){const l=norm(lon);let best=LIMITS[0];for(const c of LIMITS.slice(1))if(l>=c[1])best=c;if(l>=351.6)best=LIMITS[0];return best[0]}
// Schematic place of a longitude on the relief: linear between neighbouring sign figures.
function place(lon){const l=norm(lon);for(let i=0;i<12;i++){const a=SIGNS[i],b=SIGNS[(i+1)%12],span=norm(b[3]-a[3]),d=norm(l-a[3]);if(d<=span){const f=d/span;return [a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}}return [600,600]}
function position(A,H,key,ms){const t=A.MakeTime(new Date(ms)),v=A.GeoVector(key,t,true),e=A.RotateVector(A.Rotation_EQJ_ECL(),v),j=norm(Math.atan2(e.y,e.x)/R),jd=t.tt+2451545;
 const n=Math.hypot(v.x,v.y,v.z),q=H.mxv(H.bpn(jd),[v.x/n,v.y/n,v.z/n]),eps=H.obliquity(H.julianEpoch(jd));
 return {j2000:j,date:norm(Math.atan2(q[1]*Math.cos(eps)+q[2]*Math.sin(eps),q[0])/R)}}
function planet(A,H,p,ms){const a=position(A,H,p[0],ms),b=position(A,H,p[0],ms+43200000),c=position(A,H,p[0],ms-43200000),rate=((b.j2000-c.j2000+540)%360)-180,con=constellation(a.j2000);
 return {...a,rate,con,match:p[6].includes(con)}}
const START=Math.atan2(895-600,480-600);
const api={SIGNS,LIMITS,NAMES,PLANETS,constellation,place,position,planet,START};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
root.HeliosDendera=api;
})(typeof self!=='undefined'?self:this);
if(typeof document!=='undefined')(function(){
const R=Math.PI/180,D=HeliosDendera,C=HeliosEgyptCal,A=Astronomy,H=HeliosAstrometry,en=document.documentElement.lang!=='es',L=(e,i)=>en?i:e,$=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
H.install(A);
const LON=32.670,LAT=26.142,J0=C.jdnFromJulian(-54,1,1),J1=C.jdnFromJulian(-46,12,31);
const FIG=[
['sign','Cnc',532,694,46],['sign','Leo',440,725,66],['sign','Vir',402,572,48],['sign','Lib',450,420,62],['sign','Sco',495,285,62],['sign','Sgr',595,225,60],['sign','Cap',735,245,62],['sign','Aqr',820,330,58],['sign','Psc',860,510,58],['sign','Ari',805,660,58],['sign','Tau',775,765,66],['sign','Gem',625,740,42],
['planet',0],['planet',1],['planet',2],['planet',3],['planet',4],
['star',['Sirio (Sopdet)','Sirius (Sopdet)'],480,895,70,['Una vaca echada en una barca, con una estrella entre los cuernos. El orto helíaco de Sirio anunciaba el Año Nuevo ideal.','A cow lying in a boat with a star between her horns. The heliacal rising of Sirius announced the ideal New Year.']],
['star',['Orión (Sah)','Orion (Sah)'],735,890,72,['Un hombre con la corona blanca que marcha con cetro y mira hacia atrás. Es la constelación de Osiris.','A striding man in the white crown, holding a sceptre and looking back. The constellation of Osiris.']],
['star',['Osa Mayor (Mesjetiu)','Great Bear (Meskhetiu)'],655,632,48,['La pata delantera de un toro, cerca del centro del disco.','The foreleg of a bull, near the centre of the disc.']],
['star',['Osa Menor','Little Bear'],598,592,30,['Un chacal, junto a la pata de toro y al centro del disco.','A jackal, beside the bull’s foreleg and the centre of the disc.']],
['star',['Dragón','Draco'],600,525,64,['Una diosa hipopótamo erguida, frente a las dos Osas.','A standing hippopotamus goddess, facing the two Bears.']],
['event',['Disco con el ojo udyat','Disc with the wedjat eye'],796,585,32,['Aubourg lo relaciona con el eclipse total de Luna del 25 de septiembre de 52 a. C.','Aubourg links it to the total lunar eclipse of 25 September 52 BCE.']],
['event',['Disco con diosa y babuino','Disc with goddess and baboon'],890,455,46,['Una diosa sujeta a un babuino por la cola. Aubourg lo relaciona con el eclipse de Sol del 7 de marzo de 51 a. C.','A goddess holds a baboon by the tail. Aubourg links it to the solar eclipse of 7 March 51 BCE.']]];
const PT=[['«El Inerte». Entre Cáncer y Leo (o entre Leo y Virgo).','“The Inert”. Between Cancer and Leo (or Leo and Virgo).'],['«El dios de la mañana». Entre Acuario y Piscis.','“The god of the morning”. Between Aquarius and Pisces.'],['«Horus el Rojo». De pie sobre el lomo de Capricornio.','“Horus the Red”. Standing on the back of Capricorn.'],['«Horus que revela el misterio». Entre Géminis y Cáncer.','“Horus who reveals the mystery”. Between Gemini and Cancer.'],['«Horus el Toro». Entre Virgo y Libra.','“Horus the Bull”. Between Virgo and Libra.']];
const EV=[[-53,7,16,'Fundación del templo','Temple founded'],[-51,9,25,'Eclipse de Luna','Lunar eclipse'],[-50,3,7,'Eclipse de Sol','Solar eclipse'],[-49,1,22,'Saturno se detiene','Saturn stands still'],[-49,6,18,'Marte se detiene','Mars stands still'],[-49,8,18,'Marte retoma','Mars resumes']];
let jdn=C.jdnFromJulian(-49,6,18),timer=null;
const svg=$('dz'),el=(n,a,p=svg)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
const pt=(r,a)=>[600+r*Math.cos(a),600+r*Math.sin(a)],arc=(r0,r1,a,b)=>{const l=b-a>Math.PI?1:0,p=[pt(r0,a),pt(r1,a),pt(r1,b),pt(r0,b)].map(q=>q.map(v=>v.toFixed(1)));return `M${p[0]}L${p[1]}A${r1},${r1} 0 ${l} 1 ${p[2]}L${p[3]}A${r0},${r0} 0 ${l} 0 ${p[0]}Z`};
const day=2*Math.PI/365,MON=en?['Thoth','Phaophi','Athyr','Choiak','Tybi','Mechir','Phamenoth','Pharmouthi','Pachon','Payni','Epiphi','Mesore']:['Thot','Faofi','Atir','Joiak','Tibi','Mejir','Famenot','Farmuti','Pajon','Paini','Epifi','Mesore'];
const defs=el('defs',{}),clip=el('clipPath',{id:'dzc'},defs);el('circle',{cx:600,cy:600,r:570},clip);
el('image',{href:'assets/dendera-circular-zodiac.webp',x:0,y:0,width:1200,height:1200,'clip-path':'url(#dzc)'});
// civil calendar dial: 12 months of 30 days in 36 decades, plus 5 epagomenal days
const SEASON=['#2f6f73','#6f7f35','#94602e'],dec=[];
for(let i=0;i<37;i++){const n=i<36?10:5,a=D.START+i*10*day,s=i<36?Math.floor(i/12):-1,m=Math.floor(i/3)+1,d=i%3*10+1;
 const g=el('g',{class:'dz-dec',tabindex:0,role:'button','aria-label':i<36?C.civilText({month:m,day:d}).conventional+'–'+(d+9):L('Cinco días epagómenos','Five epagomenal days')});
 el('path',{d:arc(578,628,a,a+n*day),fill:s<0?'#59606b':SEASON[s]},g);const q=pt(603,a+n*day/2),deg=(a+n*day/2)/R+90,t=el('text',{x:q[0],y:q[1],transform:`rotate(${(deg%360+360)%360>90&&(deg%360+360)%360<270?deg+180:deg} ${q[0]} ${q[1]})`},g);t.textContent=i<36?d:'+5';
 const go=()=>{const c=C.civilFromJdn(jdn);set(C.jdnFromCivil(c.nabonassar,i<36?m:13,i<36?d:1))};g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}};dec.push(g)}
for(let m=0;m<12;m++){const a=D.START+m*30*day,b=a+30*day,mid=(a+b)/2;el('path',{d:arc(632,676,a,b),class:'dz-mon'});const q=pt(654,mid),deg=((mid/R+90)%360+360)%360,t=el('text',{x:q[0],y:q[1],class:'dz-mt',transform:`rotate(${deg>90&&deg<270?deg+180:deg} ${q[0]} ${q[1]})`});t.textContent=C.civilText({month:m+1,day:1}).conventional.replace(/ 1$/,'')+' · '+MON[m]}
const hand=el('path',{class:'dz-hand'});
const spots=el('g',{});let chosen=null;
for(const f of FIG){let kind=f[0],name,txt,x,y,r;if(kind==='sign'){name=D.NAMES[f[1]][en?1:0];txt=L('Signo del zodíaco.','Sign of the zodiac.');[x,y,r]=f.slice(2)}else if(kind==='planet'){const p=D.PLANETS[f[1]];name=p[en?2:1];txt=PT[f[1]][en?1:0];x=p[4];y=p[5];r=50}else{name=f[1][en?1:0];[x,y,r]=f.slice(2);txt=f[5][en?1:0]}
 const c=el('circle',{cx:x,cy:y,r,class:'dz-spot '+kind,tabindex:0,role:'button','aria-label':name},spots);const show=()=>{chosen?.classList.remove('on');chosen=c;c.classList.add('on');$('dzi').innerHTML='<b></b> <span></span>';$('dzi').firstChild.textContent=name+'.';$('dzi').lastChild.textContent=txt;$('dzl').value=name};const op=document.createElement('option');op.textContent=op.value=name;op.show=show;$('dzl').append(op);
 c.onclick=show;c.onfocus=show;c.onmouseenter=show;c.onkeydown=e=>{if(e.key==='Enter')show()}}
$('dzl').onchange=e=>e.target.selectedOptions[0].show?.();
const marks=D.PLANETS.map(p=>{const g=el('g',{class:'dz-pl'});el('circle',{r:15,fill:p[3]},g);const t=el('text',{y:1},g);t.textContent=p[en?2:1].slice(0,2);return g});
const date=(a)=>a[2]+L(' de ',' ')+(en?['January','February','March','April','May','June','July','August','September','October','November','December']:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'])[a[1]-1]+L(' de ',' ')+(1-a[0])+L(' a. C.',' BCE');
function set(j){jdn=Math.max(J0,Math.min(J1,j));$('dzr').value=jdn;const c=C.civilFromJdn(jdn),d=(c.month-1)*30+c.day-1,ju=C.julianFromJdn(jdn),gr=C.gregorianFromJdn(jdn),a=D.START+(d+.5)*day,p=pt(572,a),q=pt(680,a);
 hand.setAttribute('d',`M${p}L${q}`);dec.forEach((g,i)=>g.classList.toggle('now',i===Math.min(36,Math.floor(d/10))));
 $('dzd').textContent=date(ju);$('dzc2').textContent=C.civilText(c).conventional+(c.month<13?' ('+MON[c.month-1]+')':'')+L(' · decena ',' · decade ')+(d<360?Math.floor(d/10)+1+'/36':'—');$('dzg').textContent=date(gr);
 const ms=(jdn-2440588)*86400000+(21-LON/15)*3600000; // 21:00 local mean time
 const rows=D.PLANETS.map((pl,i)=>{const o=D.planet(A,H,pl,ms),xy=D.place(o.j2000);marks[i].setAttribute('transform',`translate(${xy[0].toFixed(1)} ${xy[1].toFixed(1)})`);const st=Math.abs(o.rate)<[.18,.12,.06,.02,.013][i],m=st?L('casi detenido','nearly stationary'):o.rate<0?L('retrógrado','retrograde'):L('directo','direct');
  return `<tr><th scope="row"><i style="background:${pl[3]}"></i>${pl[en?2:1]}</th><td>${D.NAMES[o.con][en?1:0]}</td><td>${pl[6].map(k=>D.NAMES[k][en?1:0]).join(' / ')}</td><td>${o.match?L('sí','yes'):'no'}</td><td>${o.date.toFixed(1).replace('.',en?'.':',')}°</td><td>${m}</td></tr>`});
 $('dzt').innerHTML=rows.join('');
 const y=ju[0],iso=(y<0?'-':'')+String(Math.abs(y)).padStart(4,'0')+'-'+String(ju[1]).padStart(2,'0')+'-'+String(ju[2]).padStart(2,'0');$('dzs').href=(en?'':'es/')+`historical.html?date=${iso}&cal=julian&hour=21:00&lat=${LAT}&lon=${LON}&scenario=custom`}
$('dzr').min=J0;$('dzr').max=J1;$('dzr').oninput=e=>{stop();set(+e.target.value)};
for(const [id,n] of [['dzb',-1],['dzf',1],['dzb10',-10],['dzf10',10]])$(id).onclick=()=>{stop();set(jdn+n)};
function stop(){clearInterval(timer);timer=null;$('dzp').textContent=L('Animar','Play')}
$('dzp').onclick=()=>{if(timer)return stop();timer=setInterval(()=>{if(jdn>=J1)return stop();set(jdn+2)},120);$('dzp').textContent=L('Pausa','Pause')};
$('dzm').onchange=e=>{for(const g of marks)g.style.display=e.target.checked?'':'none'};
for(const e of EV){const b=document.createElement('button');b.type='button';b.textContent=(en?e[4]:e[3])+' · '+date(e);b.onclick=()=>{stop();set(C.jdnFromJulian(e[0],e[1],e[2]))};$('dze').append(b)}
set(jdn);svg.setAttribute('data-ready','1');
})();

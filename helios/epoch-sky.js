/* HELIOS · demostración de portada: el cielo de una fecha histórica.
   Usa helios-astrometry.js (movimiento propio, paralaje, precesión de largo plazo, IAU 2000B, IERS)
   y Astronomy Engine para Sol, Luna y planetas. Proyección azimutal equidistante centrada en el cenit. */
(function(){'use strict';
const $=id=>document.getElementById(id),H=window.HeliosAstrometry,A=window.Astronomy,R=Math.PI/180,ES=(window.HeliosLanguage||document.documentElement.lang)==='es',L=(en,es)=>ES?es:en;
const PRESETS={
 giza:{label:'Giza, −2560',place:L('Giza (Egypt)','Giza (Egipto)'),lat:29.9792,lon:31.1342,y:-2559,m:6,d:21,h:21,
  text:L('At the traditional date of the Great Pyramid the north celestial pole lay just over 1° from Thuban (α Draconis), not near today’s Polaris; its closest approach, 0.1°, came around −2800. The difference is due to precession. The date is illustrative: Khufu’s reign is not known to the year.','En la época tradicional de la Gran Pirámide, el polo norte celeste estaba a poco más de 1° de Thuban (α Draconis), no junto a la actual Polar; su máximo acercamiento, de 0,1°, se produjo hacia −2800. La diferencia es efecto de la precesión. La fecha es ilustrativa: el reinado de Keops no se conoce con precisión de años.')},
 meton:{label:L('Athens, 432 BCE','Atenas, 432 a. C.'),place:L('Athens (Greece)','Atenas (Grecia)'),lat:37.9715,lon:23.7257,y:-431,m:6,d:27,h:5,
  text:L('Ptolemy (Almagest III.1) reports that Meton and Euctemon observed the summer solstice in the archonship of Apseudes, 432 BCE, a date equivalent to 27 June in the Julian calendar. The sky is shown at local dawn.','Ptolomeo (Almagesto III.1) transmite que Metón y Euctemón observaron el solsticio de verano el año del arconte Apseudes, 432 a. C., fecha que equivale al 27 de junio del calendario juliano. El cielo se muestra al alba local.')},
 tycho:{label:L('Herrevad, 11 Nov 1572','Herrevad, 11 nov. 1572'),place:L('Herrevad Abbey (Scania)','Abadía de Herrevad (Escania)'),lat:56.0887,lon:13.2405,y:1572,m:11,d:11,h:19,mark:{ra:6.3220,dec:64.1436,name:'SN 1572'},
  text:L('Tycho Brahe saw the “stella nova” in Cassiopeia on the evening of 11 November 1572 (Julian calendar, then in use in Denmark). The diamond marks the position of the modern supernova remnant.','Tycho Brahe vio la «stella nova» en Casiopea la tarde del 11 de noviembre de 1572 (calendario juliano, vigente entonces en Dinamarca). El rombo marca la posición del remanente moderno de la supernova.')},
 hoy:{label:L('Buenos Aires, today','Buenos Aires, hoy'),place:'Buenos Aires (Argentina)',lat:-34.6037,lon:-58.3816,now:true,
  text:L('Tonight’s sky. Since 1973 civil time (UTC) is converted to Earth-rotation time (UT1) with IERS parameters.','El cielo de esta noche. Desde 1973 la hora civil (UTC) se convierte en tiempo de rotación terrestre (UT1) con los parámetros del IERS.')}
};
let stars=[],lines=[],names={},astro=null,timeHelper=null,state=null,ready=false;
const canvas=$('epochCanvas'),ctx=canvas.getContext('2d');
function yl(y){return y<=0?(1-y)+L(' BCE',' a. C.'):y+L(' CE',' d. C.')}function fmtDate(c,h){const hm=String(Math.floor(h)).padStart(2,'0')+':'+String(Math.round((h%1)*60)).padStart(2,'0');if(!ES){const mo=['January','February','March','April','May','June','July','August','September','October','November','December'][c.month-1];return c.day+' '+mo+' '+yl(c.year)+' · '+hm}const mo=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'][c.month-1];return c.day+' de '+mo+' de '+yl(c.year)+' · '+hm}
async function load(){
 const get=p=>fetch('data/'+p).then(r=>{if(!r.ok)throw Error(p+' '+r.status);return r.json()});
 const [st,ln,nm,as,iers]=await Promise.allSettled([get('stars.6.json'),get('constellations.lines.json'),get('starnames.json'),get('star-astrometry.json'),get('iers-ut1.json')]);
 if(st.status!=='fulfilled')throw Error(L('Star catalogue unavailable','Catálogo estelar no disponible'));
 if(iers.status==='fulfilled')H.setIERS(iers.value);
 timeHelper=H.install(A);
 astro=as.status==='fulfilled'?as.value.stars:{};
 names=nm.status==='fulfilled'?nm.value:{};
 stars=st.value.features.filter(f=>f.geometry&&Number.isFinite(+f.properties.mag)).map(f=>{const id=String(f.id),rec=astro[id],ra=(f.geometry.coordinates[0]+360)%360,dec=f.geometry.coordinates[1];const n=names[id];return {id,mag:+f.properties.mag,name:typeof n==='string'?n:n&&n.name||'',rec:rec||[ra,dec,2000,0,0,0,null,'-'],moving:!!rec}});
 const idx=new Map(),atlasPos=st.value.features.map((f,i)=>[(f.geometry.coordinates[0]+360)%360,f.geometry.coordinates[1],i]);
 const key=(ra,dec)=>Math.round(ra*20)+':'+Math.round(dec*20);for(const [ra,dec,i] of atlasPos)idx.set(key(ra,dec),i);
 if(ln.status==='fulfilled')lines=ln.value.features.flatMap(f=>f.geometry.type==='LineString'?[f.geometry.coordinates]:f.geometry.coordinates).map(seg=>seg.map(([ra,dec])=>{ra=(ra+360)%360;let i=idx.get(key(ra,dec));if(i==null){let best=1e9;for(const [r2,d2,j] of atlasPos){const dd=Math.abs(d2-dec)+Math.abs(((r2-ra+540)%360)-180)*Math.cos(dec*R);if(dd<best){best=dd;i=j}}if(best>0.2)i=null}return i==null?{rec:[ra,dec,2000,0,0,0,null,'-']}:stars[i]}));
 const nf=n=>n.toLocaleString(ES?'es-ES':'en-GB');$('epochCatalog').textContent=nf(stars.length)+L(' stars · ',' estrellas · ')+(as.status==='fulfilled'?nf(Object.keys(astro).length)+L(' with proper motion and parallax (',' con movimiento propio y paralaje (')+(as.value.counts?nf(as.value.counts.gaia)+' Gaia DR3, '+nf(as.value.counts.hip)+' Hipparcos 2007':'')+')':L('no proper motion (file unavailable)','sin movimiento propio (archivo no disponible)'))+(iers.status==='fulfilled'?L(' · IERS data to ',' · IERS hasta ')+iersEnd(iers.value):'');
 ready=true;
}
function iersEnd(d){const c=H.calendarFromJd(d.observedUntilMJD+2400000.5);return c.day+'/'+c.month+'/'+c.year}
function compute(p){
 let ms,jd,civil,hourShown,scale;
 if(p.now){ms=Date.now();jd=H.jdFromMs(ms);const lt=new Date(ms+(-3)*3600000);civil={year:lt.getUTCFullYear(),month:lt.getUTCMonth()+1,day:lt.getUTCDate(),calendar:'gregorian'};hourShown=lt.getUTCHours()+lt.getUTCMinutes()/60;scale=L('civil time (UTC−3)','hora oficial (UTC−3)')}
 else{const jd0=H.jdFromCalendar(p.y,p.m,p.d);jd=jd0+(p.h-p.lon/15)/24;ms=H.msFromJd(jd);civil=H.calendarFromJd(jd0);hourShown=p.h;scale=L('local mean solar time','hora solar media local')}
 const th=timeHelper?timeHelper.time(ms):{time:A.MakeTime(new Date(ms)),dut1:null,scale:'UT'};
 const t=th.time,obs=new A.Observer(p.lat,p.lon,0),jdtt=t.tt+2451545,epj=H.julianEpoch(jdtt),M=H.bpn(jdtt);
 const st=A.BaryState(A.Body.Earth,t),earth={pos:[st.x,st.y,st.z],vel:[st.vx,st.vy,st.vz]};
 const toHor=u=>{const rd=H.toRaDec(H.mxv(M,u)),hz=A.Horizon(t,obs,rd.ra,rd.dec,'normal');return {az:hz.azimuth,alt:hz.altitude,ra:rd.ra,dec:rd.dec}};
 const cache=new Map(),place=s=>{if(cache.has(s))return cache.get(s);const v=toHor(H.apparentICRS(s.rec,epj,earth));cache.set(s,v);return v};
 const sp=stars.map(s=>({s,...place(s)}));
 const lp=lines.map(seg=>seg.map(place));
 const bodies=[['Sun','Sol','#ffd36b'],['Moon','Luna','#e9e4d4'],['Mercury','Mercurio','#c9b8a3'],['Venus','Venus','#fff1c4'],['Mars','Marte','#ff8a62'],['Jupiter','Júpiter','#f2d2a0'],['Saturn','Saturno','#e8d28c']].map(([b,n,c])=>{const e=A.Equator(b,t,obs,false,true),ra=e.ra*15*R,dec=e.dec*R;const h=toHor([Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec)]);return {name:ES?n:b,color:c,...h,mag:b==='Sun'?-26:b==='Moon'?-10:A.Illumination(b,t).mag}});
 // estrella brillante más próxima al polo celeste visible del hemisferio
 const pole=p.lat>=0?90:-90;let best=null;for(const x of sp){if(x.s.mag>4)continue;const sep=Math.abs(pole-x.dec);if(!best||sep<best.sep)best={sep,x}}
 const dT=A.DeltaT_EspenakMeeus?((t.tt-t.ut)*86400):null,sig=H.deltaTSigma(civil.year);
 let mark=null;if(p.mark){const ra=p.mark.ra*R,dec=p.mark.dec*R;mark={...toHor([Math.cos(dec)*Math.cos(ra),Math.cos(dec)*Math.sin(ra),Math.sin(dec)]),name:p.mark.name}}
 return {p,sp,lp,bodies,best,civil,hourShown,scale,jd,jdtt,epj,dT,sig,dut1:th.dut1,tscale:th.scale,mark};
}
function draw(){
 if(!state)return;const dpr=Math.min(2,window.devicePixelRatio||1),W=canvas.clientWidth,Hh=canvas.clientHeight;canvas.width=W*dpr;canvas.height=Hh*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 const cx=W/2,cy=Hh/2,r=Math.min(W,Hh)/2-26,south=state.p.lat<0;
 const proj=(az,alt)=>{if(alt<-0.5)return null;const rr=r*(90-alt)/90,a=(south?az+180:az)*R;return [cx-rr*Math.sin(a),cy-rr*Math.cos(a)]};
 ctx.fillStyle='#04070d';ctx.fillRect(0,0,W,Hh);
 const sun=state.bodies[0],tw=Math.max(0,Math.min(1,(sun.alt+18)/18));
 const g=ctx.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgb(${8+40*tw},${14+70*tw},${28+110*tw})`);g.addColorStop(1,`rgb(${14+60*tw},${22+80*tw},${40+100*tw})`);ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.fill();
 ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.clip();
 ctx.strokeStyle='rgba(143,203,226,.09)';ctx.lineWidth=1;for(const alt of [30,60]){ctx.beginPath();ctx.arc(cx,cy,r*(90-alt)/90,0,2*Math.PI);ctx.stroke()}
 if($('epochLines').checked){ctx.strokeStyle='rgba(143,203,226,.28)';ctx.lineWidth=.9;for(const seg of state.lp){ctx.beginPath();let pen=false;for(const q of seg){const xy=proj(q.az,q.alt);if(!xy){pen=false;continue}pen?ctx.lineTo(xy[0],xy[1]):ctx.moveTo(xy[0],xy[1]);pen=true}ctx.stroke()}}
 const lim=6-4*tw;for(const x of state.sp){if(x.s.mag>lim)continue;const xy=proj(x.az,x.alt);if(!xy)continue;const ext=x.alt<10?(10-x.alt)/10*0.8:0,m=x.s.mag+ext;const rad=Math.max(.45,2.9-m*.42);ctx.fillStyle=`rgba(240,244,255,${Math.max(.25,Math.min(1,1.15-m*.13))})`;ctx.beginPath();ctx.arc(xy[0],xy[1],rad,0,2*Math.PI);ctx.fill()}
 ctx.font='11px system-ui,sans-serif';ctx.fillStyle='rgba(225,232,242,.78)';const boxes=[],free=(x,y,w)=>{for(const b of boxes)if(x<b[0]+b[2]&&x+w>b[0]&&y-11<b[1]&&y>b[1]-11)return false;boxes.push([x,y,w]);return true};for(const x of [...state.sp].sort((a,b)=>a.s.mag-b.s.mag)){if(x.s.mag>1.6||!x.s.name)continue;const xy=proj(x.az,x.alt);if(!xy)continue;const w=ctx.measureText(x.s.name).width;if(free(xy[0]+5,xy[1]-4,w))ctx.fillText(x.s.name,xy[0]+5,xy[1]-4)}
 if(state.best){const xy=proj(state.best.x.az,state.best.x.alt);if(xy){ctx.strokeStyle='#cfb27a';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(xy[0],xy[1],8,0,2*Math.PI);ctx.stroke()}}
 const poleAlt=Math.abs(state.p.lat),pxy=proj(state.p.lat>=0?0:180,poleAlt);if(pxy){ctx.strokeStyle='rgba(207,178,122,.9)';ctx.beginPath();ctx.moveTo(pxy[0]-6,pxy[1]);ctx.lineTo(pxy[0]+6,pxy[1]);ctx.moveTo(pxy[0],pxy[1]-6);ctx.lineTo(pxy[0],pxy[1]+6);ctx.stroke();ctx.fillStyle='#cfb27a';ctx.fillText(L('celestial pole','polo celeste'),pxy[0]+8,pxy[1]+12)}
 if(state.mark){const xy=proj(state.mark.az,state.mark.alt);if(xy){ctx.strokeStyle='#ff9f6b';ctx.beginPath();ctx.moveTo(xy[0],xy[1]-7);ctx.lineTo(xy[0]+7,xy[1]);ctx.lineTo(xy[0],xy[1]+7);ctx.lineTo(xy[0]-7,xy[1]);ctx.closePath();ctx.stroke();ctx.fillStyle='#ffb48c';ctx.fillText(state.mark.name,xy[0]+9,xy[1]+4)}}
 for(const b of state.bodies){const xy=proj(b.az,b.alt);if(!xy)continue;ctx.fillStyle=b.color;ctx.beginPath();ctx.arc(xy[0],xy[1],b.name==='Sol'||b.name==='Luna'||b.name==='Sun'||b.name==='Moon'?5:3.2,0,2*Math.PI);ctx.fill();ctx.fillStyle='#f3e6c4';ctx.font='12px system-ui,sans-serif';ctx.fillText(b.name,xy[0]+6,xy[1]+13)}
 ctx.restore();
 ctx.strokeStyle='rgba(207,178,122,.55)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.stroke();
 ctx.fillStyle='#cfb27a';ctx.font='600 13px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
 for(const [az,l] of [[0,'N'],[90,'E'],[180,'S'],[270,L('W','O')]]){const a=(south?az+180:az)*R;ctx.fillText(l,cx-(r+14)*Math.sin(a),cy-(r+14)*Math.cos(a))}
 ctx.textAlign='left';ctx.textBaseline='alphabetic';
}
function panel(){
 const s=state,c=s.civil,f=(x,d)=>x.toLocaleString(ES?'es-ES':'en-GB',{maximumFractionDigits:d,minimumFractionDigits:d});
 $('epochTitle').textContent=s.p.place;
 $('epochDate').textContent=fmtDate(c,s.hourShown)+' ('+s.scale+L('; ','; calendario ')+(c.calendar==='julian'?L('Julian calendar','juliano'):L('Gregorian calendar','gregoriano'))+')';
 $('epochText').textContent=s.p.text;
 const rot=s.sig*15/3600;
 $('epochFacts').innerHTML=[
  [L('Julian Day (TT)','Día juliano (TT)'),s.jdtt.toLocaleString(ES?'es-ES':'en-GB',{useGrouping:false,minimumFractionDigits:4,maximumFractionDigits:4})],
  ['ΔT = TT − UT1',f(s.dT,1)+' s'+(s.sig>=1?' ± '+f(s.sig,0)+' s':'')],
  [L('Rotation uncertainty','Incertidumbre de rotación'),s.sig>=1?'± '+f(rot,rot<1?2:1)+L('° of Earth rotation','° de rotación terrestre'):L('negligible','despreciable')],
  ['UT1 − UTC',s.dut1==null?L('not applicable (time in UT)','no aplica (hora en UT)'):f(s.dut1,4)+' s (IERS)'],
  [L('Bright star closest to the pole','Estrella brillante más próxima al polo'),s.best?(s.best.x.s.name||'HIP '+s.best.x.s.id)+' · '+f(s.best.sep,2)+'°':'—'],
  [L('Epoch of positions','Época de las posiciones'),'J'+s.epj.toLocaleString(ES?'es-ES':'en-GB',{useGrouping:false,minimumFractionDigits:2,maximumFractionDigits:2}).replace('-','−')]
 ].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
 const p=s.p,q=new URLSearchParams(p.now?{}:{date:String(p.y).padStart(p.y<0?5:4,'0').replace(/^0-/,'-')+'-'+String(p.m).padStart(2,'0')+'-'+String(p.d).padStart(2,'0'),hour:String(p.h).padStart(2,'0')+':00',lat:p.lat,lon:p.lon});
 $('epochOpen').href='historical.html'+(p.now?'':'?'+q.toString());
}
function run(key){if(!ready)return;try{state=compute(PRESETS[key]);draw();panel();document.querySelectorAll('[data-epoch]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.epoch===key))}catch(e){console.error(e);$('epochText').textContent=L('The sky could not be computed: ','No se pudo calcular el cielo: ')+e.message}}
document.querySelectorAll('[data-epoch]').forEach(b=>b.addEventListener('click',()=>run(b.dataset.epoch)));
$('epochLines').addEventListener('change',draw);window.addEventListener('resize',()=>draw());
load().then(()=>run('giza')).catch(e=>{$('epochCatalog').textContent=L('Catalogues unavailable: ','Catálogos no disponibles: ')+e.message});
window.HeliosEpochSky={compute:k=>compute(PRESETS[k]),PRESETS};
})();

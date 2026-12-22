/* HELIOS · Akhetaten: sunrise along the eastern horizon, the axes of the two Aten temples and the date of the boundary stelae.
   Azimuths: Shaltout, Belmonte and Fekri 2007 (large temple 282¾°, small temple 283¼°, measured towards the gate; here reversed). */
'use strict';
(function(root){
const LAT=27.645,LON=30.896,GREAT=102.75,SMALL=103.25,SIG=.5,NOTCH=-11;
// Civil date IV Peret 13 (month 8, day 13) in an astronomical year; null if absent
function foundation(C,y){const j0=C.jdnFromJulian(y,1,1);for(let j=j0;j<j0+366;j++){const c=C.civilFromJdn(j);if(c.month===8&&c.day===13)return j}return null}
function sunDec(A,H,j){const t=A.MakeTime(new Date((j-2440588)*86400000+(6-LON/15)*3600000));return H.eqjToDate(t,A.GeoVector('Sun',t,true)).dec}
const THUBAN=[211.09760812,64.3758087,1991.25,-56.34,17.21,10.76,0];
function starDec(H,rec,y){const R=Math.PI/180,p=H.catalogPlace(rec,y),u=[Math.cos(p.dec*R)*Math.cos(p.ra*R),Math.cos(p.dec*R)*Math.sin(p.ra*R),Math.sin(p.dec*R)];return Math.asin(H.mxv(H.ltpb(y),u)[2])/R}
const api={LAT,LON,GREAT,SMALL,SIG,NOTCH,THUBAN,foundation,sunDec,starDec};
if(typeof module!=='undefined'&&module.exports){module.exports=api;return}
root.HeliosAmarna=api;
})(typeof self!=='undefined'?self:this);
if(typeof document!=='undefined')(function(){
const M=HeliosAmarna,T=HeliosTemples,H=HeliosAstrometry,A=Astronomy,C=HeliosEgyptCal,en=document.documentElement.lang!=='es',L=(e,i)=>en?i:e,$=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';H.install(A);
const n=(x,d=1)=>{const s=Math.abs(x).toFixed(d);return (x<0&&+s?'−':'')+(en?s:s.replace('.',','))},deg=(x,d=1)=>n(x,d)+'°',yr=y=>(1-y)+L(' a. C.',' BCE');
const MON=en?['January','February','March','April','May','June','July','August','September','October','November','December']:['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'],day=a=>a[2]+L(' de ',' ')+MON[a[1]-1];
const svg=$('ah'),el=(k,a,t)=>{const e=document.createElementNS(NS,k);for(const i in a)e.setAttribute(i,a[i]);if(t!=null)e.textContent=t;svg.append(e);return e};
let y=-1348,j=M.foundation(C,y),hz=0;
const az=(d,h=hz)=>T.azimuth(d,M.LAT,T.trueAltitude(h),false);
function draw(){const small=matchMedia('(max-width:600px)').matches,W=small?620:1000,X=a=>20+(a-58)/(122-58)*(W-40),fs=small?21:17;svg.setAttribute('viewBox',`0 0 ${W} 330`);svg.replaceChildren();
 const e=T.obliquity(H,y),s=T.siriusDec(H,y),d=M.sunDec(A,H,j),a=az(d),hy=210;
 el('rect',{x:0,y:0,width:W,height:hy,fill:'#1a2740'});el('rect',{x:0,y:hy,width:W,height:120,fill:'#5b4630'});
 el('path',{d:`M${X(az(e))} ${hy}H${X(az(-e))}`,stroke:'#e6a13c','stroke-width':7});
 for(let g=60;g<=120;g+=10){el('path',{d:`M${X(g)} ${hy}v10`,stroke:'#f3ead8','stroke-width':2});el('text',{x:X(g),y:hy+28,fill:'#f3ead8','font-size':fs,'text-anchor':'middle'},g+'°')}
 const s0=X(az(s)),s1=X(az(s,Math.max(5,hz)));el('path',{d:`M${s0} ${hy}L${s1} ${hy-60}`,stroke:'#7fc4ee','stroke-width':7});el('text',{x:Math.min(s1+8,W-70),y:hy-52,fill:'#7fc4ee','font-size':fs},L('Sirio','Sirius'));
 for(const [v,t,k] of [[M.GREAT,L('Gran Templo','Great Temple'),0],[M.SMALL,L('Pequeño Templo','Small Temple'),1]])el('path',{d:`M${X(v)} ${hy-118}V${hy+(k?86:62)}`,stroke:k?'#ff8a5c':'#f3d38a','stroke-width':3}),el('text',{x:X(v)+(k?6:-6),y:hy+(k?86:62),fill:k?'#ffb08f':'#f3d38a','font-size':fs,'text-anchor':k?'start':'end'},t);
 for(const [dd,t,an] of [[e,L('Solst. ver.','Summer solst.'),'start'],[0,L('Equinoccio','Equinox'),'middle'],[-e,L('Solst. inv.','Winter solst.'),'end']]){const x=X(az(dd));el('path',{d:`M${x} ${hy-12}V${hy+6}`,stroke:'#e6a13c','stroke-width':4});el('text',{x:an==='start'?Math.max(8,x-10):an==='end'?Math.min(W-8,x+26):x,y:hy-22,fill:'#f1c987','font-size':fs,'text-anchor':an},t)}
 el('circle',{cx:X(a),cy:hy-4,r:15,fill:'#ffd76a',stroke:'#fff1c0','stroke-width':3});el('text',{x:X(a),y:44,fill:'#fff1c0','font-size':fs+3,'text-anchor':'middle'},day(C.julianFromJdn(j))+' · '+deg(a));el('path',{d:`M${X(a)} 52V${hy-24}`,stroke:'#fff1c0','stroke-dasharray':'4 6'});
 const c=C.civilFromJdn(j),ju=C.julianFromJdn(j);$('ayv').textContent=yr(y);$('ajul').textContent=day(ju)+' '+yr(ju[0]);$('agre').textContent=day(C.gregorianFromJdn(j));$('aciv').textContent=C.civilText(c).conventional;$('adec').textContent=(d>0?'+':'')+deg(d);$('aaz').textContent=deg(a,2);
 const q=a-M.SMALL,g=d-M.NOTCH;$('adif').textContent=(q>0?'+':'')+deg(q);$('ano').textContent=(g>0?'+':'')+deg(g)+' · '+(Math.abs(g)<=M.SIG?L('dentro del error de medida','within measurement error'):Math.abs(g)<=2*M.SIG?L('dentro de dos veces el error','within twice the error'):L('fuera','outside'));
 $('ady').value=j-C.jdnFromJulian(y,1,1);$('ayy').value=y;
 const iso='-'+String(-ju[0]).padStart(4,'0')+'-'+String(ju[1]).padStart(2,'0')+'-'+String(ju[2]).padStart(2,'0');$('asky').href=(en?'':'es/')+`historical.html?date=${iso}&cal=julian&hour=05:00&lat=${M.LAT}&lon=${M.LON}&scenario=custom`;
 svg.setAttribute('aria-label',L('Horizonte oriental de Amarna. Orto del Sol a ','Eastern horizon of Amarna. Sunrise at ')+deg(a)+L('; ejes de los templos a 102,75° y 103,25°.','; temple axes at 102.75° and 103.25°.'))}
const at=k=>{const j0=C.jdnFromJulian(y,1,1);let b=j0,m=99;for(let i=0;i<366;i++){const d=M.sunDec(A,H,j0+i),v=k==='ws'?d:k==='ss'?-d:(i<180?Math.abs(d):99);if(v<m){m=v;b=j0+i}}return b};
$('ayy').oninput=e=>{y=+e.target.value;j=M.foundation(C,y);draw()};$('ahz').oninput=e=>{hz=+e.target.value;$('ahv').textContent=deg(hz);draw()};
$('ady').oninput=e=>{j=C.jdnFromJulian(y,1,1)+ +e.target.value;draw()};
$('abt').onclick=e=>{const k=e.target.dataset?.k;if(!k)return;j=k==='f'?M.foundation(C,y):at(k);draw()};
// Table: IV Peret 13 in the years proposed for regnal year 5
$('atab').innerHTML=[-1360,-1355,-1350,-1348,-1345,-1340,-1335,-1334,-1330].map(v=>{const q=M.foundation(C,v),d=M.sunDec(A,H,q),g=d-M.NOTCH;return `<tr><th scope="row">${yr(v)}</th><td>${day(C.julianFromJdn(q))}</td><td>${day(C.gregorianFromJdn(q))}</td><td>${deg(d)}</td><td>${deg(az(d,0))}</td><td>${(g>0?'+':'')+deg(g)}</td></tr>`}).join('');
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(draw,120)});draw();svg.setAttribute('data-ready','1');
})();

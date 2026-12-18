(()=>{'use strict';
const $=id=>document.getElementById(id),R=Math.PI/180,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>((x%360)+360)%360,signed=x=>wrap(x+180)-180,fmt=(x,n=3)=>Number.isFinite(x)?x.toFixed(n):'—',A=window.Astronomy;
const es=document.documentElement.lang==='es';
const L=(spanish,english)=>es?spanish:english;
const S=window.HeliosSextant,unit=L(' MN',' NM');
const stars=[['Sirius','Sirio',6.75248,-16.7161],['Canopus','Canopo',6.3992,-52.6957],['Arcturus','Arturo',14.2610,19.1824],['Vega','Vega',18.61565,38.7837],['Capella','Capella',5.27815,45.998],['Rigel','Rigel',5.2423,-8.2016],['Procyon','Proción',7.655033194,5.224987556],['Achernar','Achernar',1.6286,-57.2368],['Betelgeuse','Betelgeuse',5.9195,7.4071],['Hadar','Hadar',14.0637,-60.373],['Altair','Altair',19.8464,8.8683],['Acrux','Acrux',12.4433,-63.0991],['Aldebaran','Aldebarán',4.5987,16.5093],['Spica','Espiga',13.4199,-11.1613],['Antares','Antares',16.4901,-26.432],['Pollux','Pólux',7.7553,28.0262],['Fomalhaut','Fomalhaut',22.9608,-29.6222],['Deneb','Deneb',20.6905,45.2803],['Regulus','Régulo',10.1395,11.9672],['Polaris','Polar',2.5303,89.2641],['Rigil Kentaurus','Alfa Centauri',14.6601,-60.8339]];
const bodies=[['Sun','Sol'],['Moon','Luna'],['Venus','Venus'],['Mars','Marte'],['Jupiter','Júpiter'],['Saturn','Saturno'],...stars.map(s=>[s[0],s[1]])],names=new Map(bodies.map(([id,n])=>[id,L(n,id)])),starMap=new Map(stars.map(s=>[s[0],s]));for(const [id,name] of bodies)$('body').add(new Option(names.get(id),id));
let state=null,log=[],solution=null,drag=null;const c=$('sea'),g=c.getContext('2d');
function number(id){const e=$(id),v=Number(e.value);if(e.value.trim()===''||!Number.isFinite(v)||!e.checkValidity())throw Error(L('Valor inválido: ','Invalid value: ')+id);return v}
function now(){$('utc').value=new Date().toISOString().slice(0,19)}
function input(){const lat=number('lat'),lon=number('lon'),eye=number('eye'),ic=number('ic'),date=new Date($('utc').value+'Z');if(!Number.isFinite(+date)||date.getUTCFullYear()<1900||date.getUTCFullYear()>2100)throw Error(L('Fecha UTC fuera del intervalo educativo 1900–2100.','UTC date outside the 1900–2100 study range.'));return{lat,lon,eye,ic,date,observer:new A.Observer(lat,lon,0)}}
function position(id,o){let eq,dist=null;if(starMap.has(id)){const s=starMap.get(id),v=A.VectorFromSphere(new A.Spherical(s[3],s[2]*15,1),A.MakeTime(o.date)),rot=A.RotateVector(A.Rotation_EQJ_EQD(o.date),v);eq=A.EquatorFromVector(rot)}else{eq=A.Equator(id,o.date,o.observer,true,true);dist=eq.dist}const h=A.Horizon(o.date,o.observer,eq.ra,eq.dec);return{id,az:h.azimuth,alt:h.altitude,dist,ra:eq.ra,dec:eq.dec}}
function compute(){
  if(!state)return null;
  const p=state.selected;
  return S.reduce(number('arcNum'),p.alt,p.az,state.eye,state.ic);
}
function metrics(id,rows){
  const root=$(id);root.replaceChildren();
  for(const [k,v] of rows){
    const a=document.createElement('div'),s=document.createElement('small'),b=document.createElement('b');
    s.textContent=k;b.textContent=v;a.append(s,b);root.append(a);
  }
}
function resetReading(message){
  $('calcStatus').textContent=message;
  $('astroData').replaceChildren();
  $('align').textContent='';
  $('observe').disabled=true;
  $('arm').setAttribute('visibility','hidden');
  draw();
}
function read(){
  try{
    const q=compute();
    if(!q)return;
    const p=state.selected;
    metrics('astroData',[
      [L('Altura del sextante Hs','Sextant altitude Hs'),fmt(q.hs,4)+'°'],
      [L('Altura calculada Hc','Computed altitude Hc'),fmt(q.hc,4)+'°'],
      [L('Azimut verdadero Zn','True azimuth Zn'),fmt(q.zn,2)+'°'],
      [L('Depresión del horizonte','Horizon dip'),fmt(q.dip,2)+'′'],
      [L('Refracción aproximada','Approximate refraction'),fmt(q.refr,2)+'′'],
      [L('Altura corregida Ho','Corrected altitude Ho'),fmt(q.ho,4)+'°'],
      [L('Intercepto','Intercept'),fmt(q.intercept,2)+unit],
      [L('Declinación','Declination'),fmt(p.dec,3)+'°']
    ]);
    $('observe').disabled=!Number.isFinite(q.ho)||p.alt<3;
    $('calcStatus').textContent=!Number.isFinite(q.ho)?
      L('La altura geométrica debe quedar entre 3° y 90°.','Geometric altitude must lie between 3° and 90°.'):
      p.alt<3?L('Astro demasiado bajo o bajo el horizonte.','Body too low or below the horizon.'):
      L('Altura topocéntrica del centro del astro.','Topocentric altitude of the centre of the body.');
    const mis=signed(p.az-Number($('heading').value)),res=S.simulated(p.alt,state.eye,state.ic)-q.hs;
    $('align').textContent=p.alt<0?L('Astro bajo el horizonte.','Body below the horizon.'):
      Math.abs(mis)>20?L('Para centrar el astro, gira al azimut ','To centre the body, turn to azimuth ')+fmt(p.az,1)+'°.':
      !Number.isFinite(res)?L('Astro demasiado bajo para alinear.','Body too low for alignment.'):
      Math.abs(res)<=1/60?L('Reflejo en el horizonte (±1′).','Reflection on the horizon (±1′).'):
      res>0?L('Imagen reflejada por encima del horizonte.','Reflected image above the horizon.'):
        L('Imagen reflejada por debajo del horizonte.','Reflected image below the horizon.');
    const ang=(q.hs-50)*.8*R;
    $('arm').setAttribute('visibility','visible');
    $('arm').setAttribute('d','M120 12L'+(120+100*Math.sin(ang))+' '+(12+100*Math.cos(ang)));
    draw();
  }catch(e){resetReading(e.message)}
}
function apply(){
  $('practiceHint').textContent='';
  try {
    if(!A)throw Error(L('Motor astronómico no disponible.','Astronomy engine unavailable.'));
    const o=input();
    o.objects=bodies.flatMap(([id])=>{try{return[position(id,o)]}catch{return[]}});
    o.selected=o.objects.find(p=>p.id===$('body').value);
    if(!o.selected)throw Error(L('Efeméride no disponible.','Ephemeris unavailable.'));
    state=o;read();
  }catch(e){state=null;resetReading(e.message)}
}
function resetSolution(){
  solution=null;metrics('fixData',[]);$('fixStatus').textContent='';plot();
}
function prepare(){
  apply();
  if(!state){$('practiceHint').textContent=$('calcStatus').textContent;return;}
  const previous=log.filter(x=>x.mode==='simulation');
  const first=previous[0];
  if(first&&(previous.some(x=>Math.abs(Date.parse(x.date)-state.date.getTime())>20*60000)||
      Math.abs(first.lat-state.lat)>1e-6||Math.abs(signed(first.lon-state.lon))>1e-6)){
    $('practiceHint').textContent=L('El cuaderno contiene otra sesión. Exporta y vacía el cuaderno para empezar de nuevo.',
      'The log contains a different session. Export and clear the log before starting again.');
    return;
  }
  const p=S.choose(state.objects.filter(o=>!previous.some(x=>x.id===o.id)),first);
  if(!p){
    $('practiceHint').textContent=L('No hay otro astro apto. Revisa el cuaderno o cambia la fecha.',
      'No other suitable body. Check your log or change the date.');
    return;
  }
  $('obsMode').value='simulation';resetSolution();
  $('body').value=p.id;state.selected=p;
  setArc(S.simulated(p.alt,state.eye,state.ic));heading(p.az);
  $('practiceHint').textContent=names.get(p.id)+L(' · Lectura simulada. Registra la observación para añadirla al cuaderno.',
    ' · Simulated sight. Choose “Log sight” to add it to the log.');
}
$('prepare').onclick=prepare;
$('obsMode').onchange=()=>{
  resetSolution();$('practiceHint').textContent='';
  if($('obsMode').value==='manual'){
    $('arcNum').value='';resetReading(L('Ingresa la lectura manual del sextante.','Enter a manual sextant reading.'));
    $('arcNum').focus();
  }else setArc(Number($('arc').value));
};
function setArc(v){$('practiceHint').textContent='';v=clamp(v,0,100);$('arc').value=v;$('arcNum').value=v.toFixed(4);read()}
function heading(v){$('heading').value=wrap(v);$('headingRead').textContent=fmt(Number($('heading').value),1)+'°';read()}
function draw(){const w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2);c.width=Math.round(w*d);c.height=Math.round(h*d);g.setTransform(d,0,0,d,0,0);const hy=h*.67,head=Number($('heading').value),sun=state?.objects.find(o=>o.id==='Sun'),day=sun?clamp((sun.alt+12)/18,0,1):0,sky=g.createLinearGradient(0,0,0,hy);sky.addColorStop(0,day>.5?'#123b61':'#050912');sky.addColorStop(1,day>.5?'#9ebbc7':'#253341');g.fillStyle=sky;g.fillRect(0,0,w,hy);const sea=g.createLinearGradient(0,hy,0,h);sea.addColorStop(0,'#314c59');sea.addColorStop(1,'#081820');g.fillStyle=sea;g.fillRect(0,hy,w,h-hy);g.strokeStyle='#d3d8d5';g.beginPath();g.moveTo(0,hy);g.lineTo(w,hy);g.stroke();g.font='12px system-ui';g.fillStyle='#ddd';g.fillText(L('Horizonte marino','Sea horizon'),12,hy+19);for(let i=-40;i<=40;i+=10){const x=w/2+i*w/90;g.beginPath();g.moveTo(x,hy);g.lineTo(x,hy+7);g.stroke();g.fillText(fmt(wrap(head+i),0)+'°',x-12,hy+35)}if(!state)return;const scale=hy/92,xx=p=>w/2+signed(p.az-head)*w/90,yy=p=>hy-p.alt*scale;for(const p of state.objects){if(p.alt<0||Math.abs(signed(p.az-head))>45)continue;if(day>.65&&!['Sun','Moon','Venus'].includes(p.id)&&p!==state.selected)continue;const x=xx(p),y=yy(p);g.fillStyle=p.id==='Sun'?'#ffe9ad':p.id==='Moon'?'#c9d0d6':'#f3f1e1';g.beginPath();g.arc(x,y,p.id==='Sun'||p.id==='Moon'?7:p===state.selected?4:2,0,2*Math.PI);g.fill();if(p===state.selected||p.id==='Sun'||p.id==='Moon'){g.fillText(names.get(p.id),x+10,y-5)}}const p=state.selected;if(p.alt>=3&&Math.abs(signed(p.az-head))<45){if(!$('arcNum').value||!$('arcNum').validity.valid)return;
const a=S.simulated(p.alt,state.eye,state.ic)-Number($('arcNum').value),x=xx(p),y=hy-a*scale;g.strokeStyle='#f4b967';g.setLineDash([5,4]);g.beginPath();g.moveTo(x,yy(p));g.lineTo(x,y);g.stroke();g.setLineDash([]);g.beginPath();g.arc(x,y,8,0,2*Math.PI);g.stroke();g.fillStyle='#f4b967';g.fillText(L('Reflejo','Reflection'),x+12,y+4)}}
$('apply').onclick=apply;$('now').onclick=()=>{now();apply()};for(const id of ['lat','lon','eye','ic','utc','body'])$(id).onchange=apply;
for(const id of ['lat','lon','eye','ic','utc'])$(id).oninput=()=>{
  state=null;$('practiceHint').textContent='';
  resetReading(L('Aplica los nuevos datos.','Apply the new settings.'));
};
$('arc').oninput=()=>setArc(+$('arc').value);$('arcNum').oninput=()=>{
  $('practiceHint').textContent='';
  if($('arcNum').value && $('arcNum').validity.valid)$('arc').value=$('arcNum').value;
  read();
};$('down').onclick=()=>setArc(+$('arcNum').value-1/60);$('up').onclick=()=>setArc(+$('arcNum').value+1/60);$('heading').oninput=()=>heading(+$('heading').value);$('center').onclick=()=>{if(state)heading(state.selected.az)};
c.onpointerdown=e=>{drag=e.clientX;c.setPointerCapture(e.pointerId)};c.onpointermove=e=>{if(drag===null)return;heading(+$('heading').value-(e.clientX-drag)*90/c.clientWidth);drag=e.clientX};c.onpointerup=c.onpointercancel=()=>drag=null;c.onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='ArrowUp'||e.key==='ArrowDown')setArc(+$('arcNum').value+(e.key==='ArrowUp'?1:-1)/60);else heading(+$('heading').value+(e.key==='ArrowRight'?5:-5))}};
const panel=$('skyPanel');$('fullscreen').onclick=async()=>{if(panel.classList.contains('expanded'))panel.classList.remove('expanded');else if(document.fullscreenElement===panel)await document.exitFullscreen();else{try{await panel.requestFullscreen()}catch{panel.classList.add('expanded')}}draw()};document.addEventListener('fullscreenchange',draw);document.addEventListener('keydown',e=>{if(e.key==='Escape'){panel.classList.remove('expanded');draw()}});window.addEventListener('resize',()=>{draw();plot()});
function renderLog(){
  $('export').disabled=$('clear').disabled=!log.length;
  const root=$('log');root.replaceChildren();for(const q of log){const tr=document.createElement('tr');for(const v of [q.date,q.name,fmt(q.lat,4),fmt(q.lon,4),fmt(q.hs,4),fmt(q.ho,4),fmt(q.hc,4),fmt(q.zn,2),fmt(q.intercept,2),q.mode==='simulation'?L('Simulación','Simulation'):L('Manual','Manual')]){const td=document.createElement('td');td.textContent=v;tr.append(td)}root.append(tr)}}
$('observe').onclick=()=>{try{const q=compute();if(!q||!Number.isFinite(q.ho)||q.hc<3)throw Error(L('Observación no válida: comprueba astro y altura.','Invalid sight. Check body and altitude.'));if(log.length>=200)throw Error(L('Cuaderno lleno (200 observaciones).','Log full (200 sights).'));log.push({...q,date:state.date.toISOString(),lat:state.lat,lon:state.lon,name:names.get(state.selected.id),id:state.selected.id,eye:state.eye,ic:state.ic,mode:$('obsMode').value});renderLog();resetSolution();
  $('calcStatus').textContent=L('Observación registrada.','Sight logged.');
  const count=new Set(log.filter(x=>x.mode==='simulation').map(x=>x.id)).size;
  $('practiceHint').textContent=$('obsMode').value!=='simulation'?'':count<2?
    L('Prepara la segunda lectura y regístrala.','Prepare the second sight and log it.'):
    L('Ya puedes calcular la posición estimada.','You can now estimate the position.');
}catch(e){$('calcStatus').textContent=e.message}};
$('clear').onclick=()=>{log=[];solution=null;renderLog();$('practiceHint').textContent='';metrics('fixData',[]);$('fixStatus').textContent=L('Cuaderno vacío.','Log cleared.');plot()};$('export').onclick=()=>{const quote=s=>'"'+String(s).replace(/"/g,'""')+'"',rows=[['UTC',L('astro','body'),'lat','lon','Hs_deg','Ho_deg','Hc_deg','Zn_deg','intercept_NM','mode','eye_m','index_arcmin','body_id'],...log.map(q=>[q.date,q.name,q.lat,q.lon,q.hs,q.ho,q.hc,q.zn,q.intercept,q.mode,q.eye,q.ic,q.id])],u=URL.createObjectURL(new Blob([rows.map(row=>row.map(quote).join(',')).join('\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=L('helios-sextante.csv','helios-sextant.csv');a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
function solve(){solution=null;metrics('fixData',[]);try{const q=log.filter(x=>x.mode===$('obsMode').value);if(q.length<2||new Set(q.map(x=>x.id)).size<2)throw Error(L('Registra dos o más astros distintos del mismo modo.','Log two or more different bodies in the same mode.'));const a=q[0],ts=q.map(x=>Date.parse(x.date));if(Math.max(...ts)-Math.min(...ts)>20*60000)throw Error(L('Intervalo superior a 20 minutos. No se modela desplazamiento.','More than 20 minutes between sights. Observer motion is not modelled.'));if(q.some(x=>Math.abs(x.lat-a.lat)>1e-6||Math.abs(signed(x.lon-a.lon))>1e-6))throw Error(L('Usa una misma posición estimada.','Use the same assumed position.'));if(Math.abs(a.lat)>80||q.some(x=>Math.abs(x.intercept)>60))throw Error(L('Fuera del límite del modelo local (60 MN, latitud ≤80°).','Outside the local model (60 NM, latitude ≤80°).'));let ee=0,en=0,nn=0,er=0,nr=0;for(const x of q){const e=Math.sin(x.zn*R),n=Math.cos(x.zn*R);ee+=e*e;en+=e*n;nn+=n*n;er+=e*x.intercept;nr+=n*x.intercept}const det=ee*nn-en*en;if(det/(ee+nn)**2<.035)throw Error(L('Geometría débil: elige astros con azimuts suficientemente separados.','Poor geometry. Choose bodies at sufficiently different azimuths.'));const east=(er*nn-nr*en)/det,north=(nr*ee-er*en)/det;if(Math.hypot(east,north)>60)throw Error(L('Solución fuera de 60 MN.','Solution exceeds 60 NM.'));const lat=a.lat+north/60,lon=signed(a.lon+east/(60*Math.cos(a.lat*R))),rms=Math.sqrt(q.reduce((s,x)=>s+(east*Math.sin(x.zn*R)+north*Math.cos(x.zn*R)-x.intercept)**2,0)/q.length);solution={q,east,north};metrics('fixData',[[L('Latitud estimada','Estimated latitude'),fmt(lat,5)+'°'],[L('Longitud estimada','Estimated longitude'),fmt(lon,5)+'°'],[L('Desplazamiento local','Local offset'),fmt(Math.hypot(east,north),2)+unit],[L('Residual RMS (no incertidumbre)','RMS residual (not uncertainty)'),fmt(rms,2)+unit]]);$('fixStatus').textContent=L('Estimación educativa · ','Educational estimate · ')+q.length+L(' observaciones · ',' sights · ')+($('obsMode').value==='simulation'?L('simulación','simulation'):L('lecturas manuales','manual readings'))+'.'}catch(e){$('fixStatus').textContent=e.message}plot()}
function plot(){const c=$('fixPlot'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,2);c.width=Math.round(w*d);c.height=Math.round(h*d);const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.fillStyle='#101820';g.fillRect(0,0,w,h);const x=w/2,y=h/2,s=Math.min(w,h)/Math.max(12,solution?Math.hypot(solution.east,solution.north)*3:12);g.strokeStyle='#5d707d';g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.moveTo(0,y);g.lineTo(w,y);g.stroke();g.fillStyle='#aaa';g.font='12px system-ui';g.fillText('N',x+6,15);g.fillText('E',w-15,y-6);if(!solution)return;for(const [i,q] of solution.q.entries()){const e=Math.sin(q.zn*R),n=Math.cos(q.zn*R),px=x+e*q.intercept*s,py=y-n*q.intercept*s;g.strokeStyle=['#f4be75','#68cce4','#d4d6a0','#a6a2e9'][i%4];g.beginPath();g.moveTo(px-n*w,py-e*w);g.lineTo(px+n*w,py+e*w);g.stroke();g.fillStyle=g.strokeStyle;g.fillText(q.name,clamp(px+6,5,w-80),clamp(py-6,15,h-5))}g.fillStyle='#fff';g.beginPath();g.arc(x+solution.east*s,y-solution.north*s,5,0,2*Math.PI);g.fill()}
$('fixSolve').onclick=solve;now();apply();plot();
})();

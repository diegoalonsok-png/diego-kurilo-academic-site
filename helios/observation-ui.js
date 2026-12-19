(()=>{'use strict';
const $=id=>document.getElementById(id), es=document.documentElement.lang==='es', L=(a,b)=>es?b:a, C=window.HeliosObservation,A=window.Astronomy;
const presets={m42:[5.588,-5.391],m31:[0.7123,41.269],omega:[13.4464,-47.4795],tuc:[0.401,-72.081],m45:[3.79,24.117]};
let result=null, selectedSite=null, token=0;
const labels={altitude:L('Altitude','Altura'),airmass:L('Air mass','Masa de aire'),twilight:L('Twilight','Crepúsculo'),moonSeparation:L('Moon separation','Separación lunar'),sunSeparation:L('Sun separation','Separación solar')};
const errors={UTC_TIME:L('Enter valid UTC dates between 1900 and 2100.','Ingresa fechas UTC válidas entre 1900 y 2100.'),SITE:L('Check latitude, longitude and elevation.','Revisa latitud, longitud y altitud.'),TARGET:L('Check right ascension (0–24 h, excluding 24) and declination.','Revisa ascensión recta (0–24 h, sin incluir 24) y declinación.'),INTERVAL:L('The end must be after the start; use at most 48 hours.','El final debe ser posterior al inicio; usa como máximo 48 horas.'),CONSTRAINTS:L('Check the observing constraints.','Revisa los criterios de observación.')};
const parse=id=>$(id).value.trim()===''?NaN:Number($(id).value), isoInput=d=>new Date(d).toISOString().slice(0,16), utc=ms=>new Date(ms).toISOString().slice(0,16).replace('T',' ')+'Z', fmt=(x,n=1)=>x===null||!Number.isFinite(x)?'—':x.toFixed(n);
function add(el,tag,txt,cls){const p=document.createElement(tag);if(txt!==undefined)p.textContent=txt;if(cls)p.className=cls;el.append(p);return p}
function invalidate(){token++;result=null;$('plotPanel').hidden=true;$('summary').replaceChildren();$('windows').replaceChildren();$('samples').replaceChildren();$('downloadCSV').disabled=true;$('downloadJSON').disabled=true;$('plannerStatus').textContent=L('Parameters changed. Calculate to update the plan.','Parámetros modificados. Calcula para actualizar el plan.')}
function selectSite(){
 selectedSite=(window.HELIOS_OBSERVATORIES||[]).find(x=>x.id===$('observerPreset').value)||null;
 if(selectedSite){$('latObs').value=selectedSite.lat;$('lonObs').value=selectedSite.lon;$('heightObs').value=selectedSite.height;}
 const note=$('siteInfo');note.replaceChildren();
 if(selectedSite){
   add(note,'span',L('Approximate catalogue location. ','Ubicación aproximada del catálogo. ')+(selectedSite.tz||''));
   if(typeof selectedSite.source==='string'&&/^https:\/\//.test(selectedSite.source)){const a=add(note,'a',L(' · Site source',' · Fuente del sitio'));a.href=selectedSite.source;a.target='_blank';a.rel='noopener noreferrer';}
 }else note.textContent=L('Custom coordinates. East longitude positive; no automatic location.','Coordenadas propias. Longitud este positiva; no se usa geolocalización automática.');
}
function chooseTarget(){const k=$('targetPreset').value,body=C.BODIES.includes(k);$('fixedFields').hidden=body;$('raObs').disabled=body;$('decObs').disabled=body;if(presets[k]){$('raObs').value=presets[k][0];$('decObs').value=presets[k][1];}$('targetInfo').textContent=body?L('Topocentric solar-system ephemeris; light-time and aberration included.','Efeméride topocéntrica del sistema solar, con tiempo de luz y aberración.'):L('Fixed J2000 direction; preset centres are approximate. No automatic proper motion.','Dirección fija J2000; centros de referencia aproximados. Sin movimiento propio automático.');}
function input(){
 const target=$('targetPreset').value;
 return {site:{lat:parse('latObs'),lon:parse('lonObs'),height:parse('heightObs')},target:C.BODIES.includes(target)?{kind:'body',body:target}:{kind:'fixed',ra:parse('raObs'),dec:parse('decObs')},start:$('startObs').value+'Z',end:$('endObs').value+'Z',step:parse('stepObs'),constraints:{minAltitude:parse('altObs'),maxAirmass:parse('airObs'),sunMax:parse('twilightObs'),minMoonSep:parse('moonObs'),minSunSep:parse('sunObs')}};
}
function metric(panel,label,value){const el=add(panel,'div',undefined,'op-metric');add(el,'span',label);add(el,'strong',value)}
function display(p){
 const panel=$('summary');panel.replaceChildren();
 metric(panel,L('Eligible windows','Ventanas aptas'),String(p.windows.length));
 metric(panel,L('Total geometric window','Tiempo geométrico total'),(p.windows.reduce((s,w)=>s+w.durationMinutes,0)/60).toFixed(2)+' h');
 metric(panel,L('Best sampled altitude','Mejor altura muestreada'),p.best?fmt(p.best.altitude)+'°':'—');
 metric(panel,L('Best sample (UTC)','Mejor muestra (UTC)'),p.best?utc(p.best.ms):'—');
 const wr=$('windows');wr.replaceChildren();
 if(!p.windows.length){add(wr,'p',L('No eligible window at this sampling cadence. Inspect individual constraints and the table.','No hay una ventana apta con este muestreo. Revisa los criterios y la tabla.'))}
 else for(const w of p.windows){const row=add(wr,'div',undefined,'op-window');add(row,'strong',utc(w.start)+' → '+utc(w.end));add(row,'span',fmt(w.durationMinutes/60,2)+' h')}
 const frag=document.createDocumentFragment();
 for(const r of p.rows){const tr=document.createElement('tr');if(r.eligible)tr.className='op-eligible';const items=[utc(r.ms),fmt(r.altitude),fmt(r.azimuth),fmt(r.airmass,2),fmt(r.sunAlt),fmt(r.moonAlt),fmt(r.moonSep),fmt(r.moonIllumination*100,0),fmt(r.sunSep),r.eligible?L('Eligible','Apta'):r.reasons.map(x=>labels[x]).join(', ')];for(const t of items)add(tr,'td',t);frag.append(tr)}
 $('samples').replaceChildren(frag);$('plotPanel').hidden=false;$('downloadCSV').disabled=false;$('downloadJSON').disabled=false;
 $('plannerStatus').textContent=p.rows.length+' '+L('calculated samples. Green marks geometric eligibility, not guaranteed observation.','muestras calculadas. El verde indica aptitud geométrica, no observación garantizada.');draw();
}
function draw(){
 if(!result||$('plotPanel').hidden)return;
 const canvas=$('altPlot'),size=canvas.getBoundingClientRect(),width=Math.max(280,Math.floor(size.width)),height=Math.max(280,Math.floor(size.height)),scale=window.devicePixelRatio||1;
 canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);const g=canvas.getContext('2d');g.scale(scale,scale);
 const p=result, rows=p.rows, left=43,right=width-12,top=15,bottom=height-37, x=t=>left+(t-p.input.start)/(p.input.end-p.input.start)*(right-left),y=h=>bottom-(h+90)/180*(bottom-top);
 g.fillStyle='#0b111b';g.fillRect(0,0,width,height);g.fillStyle='rgba(77,155,123,.16)';for(const w of p.windows)g.fillRect(x(w.start),top,x(w.end)-x(w.start),bottom-top);
 g.font='11px system-ui';g.textAlign='right';g.textBaseline='middle';
 for(let a=-90;a<=90;a+=30){g.strokeStyle=a===0?'#8795a5':'#253448';g.lineWidth=a===0?1.4:1;g.beginPath();g.moveTo(left,y(a));g.lineTo(right,y(a));g.stroke();g.fillStyle='#b5c4d2';g.fillText(a+'°',left-5,y(a));}
 g.setLineDash([4,4]);g.strokeStyle='#91c4a0';g.beginPath();g.moveTo(left,y(p.input.constraints.minAltitude));g.lineTo(right,y(p.input.constraints.minAltitude));g.stroke();g.setLineDash([]);
 if(p.input.constraints.sunMax<90){g.setLineDash([3,5]);g.strokeStyle='#d9bc80';g.beginPath();g.moveTo(left,y(p.input.constraints.sunMax));g.lineTo(right,y(p.input.constraints.sunMax));g.stroke();g.setLineDash([]);}
 for(const [k,color,w] of [['sunAlt','#e3b96d',1.5],['moonAlt','#c6c7d3',1.5],['altitude','#82d6ed',2.5]]){g.strokeStyle=color;g.lineWidth=w;g.beginPath();rows.forEach((r,i)=>i?g.lineTo(x(r.ms),y(r[k])):g.moveTo(x(r.ms),y(r[k])));g.stroke();}
 const ticks=width<500?3:5;for(let i=0;i<ticks;i++){const t=p.input.start+(p.input.end-p.input.start)*i/(ticks-1);g.textAlign=i===0?'left':i===ticks-1?'right':'center';g.fillStyle='#b5c4d2';const dt=new Date(t).toISOString();g.fillText(dt.slice(5,10)+' '+dt.slice(11,16),x(t),bottom+17);}
 g.textAlign='center';g.fillText('UTC',width/2,height-7);
}
function download(ext,text,type){const u=URL.createObjectURL(new Blob([text],{type})),a=document.createElement('a');a.download='helios-observation-'+new Date(result.input.start).toISOString().slice(0,10)+'.'+ext;a.href=u;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
const list=(window.HELIOS_OBSERVATORIES||[]).filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lon)&&Number.isFinite(x.height));
for(const o of list){const option=add($('observerPreset'),'option',o.name+' · '+o.country);option.value=o.id;}
$('observerPreset').value=list.some(x=>x.id==='casleo')?'casleo':'custom';selectSite();chooseTarget();
const start=Math.floor(Date.now()/3600000)*3600000;$('startObs').value=isoInput(start);$('endObs').value=isoInput(start+86400000);
$('observerPreset').addEventListener('change',()=>{selectSite();invalidate()});
for(const id of ['latObs','lonObs','heightObs'])$(id).addEventListener('input',()=>{$('observerPreset').value='custom';selectedSite=null;$('siteInfo').textContent=L('Custom coordinates','Coordenadas propias');invalidate()});
$('targetPreset').addEventListener('change',()=>{chooseTarget();invalidate()});
for(const id of ['raObs','decObs'])$(id).addEventListener('input',()=>{$('targetPreset').value='custom';chooseTarget();invalidate()});
for(const id of ['startObs','endObs','stepObs','altObs','airObs','twilightObs','moonObs','sunObs'])$(id).addEventListener('input',invalidate);
$('setDay').addEventListener('click',()=>{try{$('endObs').value=isoInput(C.time($('startObs').value+'Z')+86400000);invalidate()}catch(e){$('plannerStatus').textContent=errors.UTC_TIME}});
$('plannerForm').addEventListener('submit',e=>{e.preventDefault();invalidate();const mark=token;$('plannerStatus').textContent=L('Computing astronomical geometry…','Calculando geometría astronómica…');setTimeout(()=>{if(mark!==token)return;try{const p=C.plan(A,input());p.observerCatalogue=selectedSite?{id:selectedSite.id,name:selectedSite.name,source:selectedSite.source,timezone:selectedSite.tz}:null;result=p;display(p)}catch(err){$('plannerStatus').textContent=errors[err.message]||L('Unable to calculate. Check the inputs.','No se pudo calcular. Revisa los datos.')}},0)});
$('downloadCSV').onclick=()=>{if(result)download('csv',C.csv(result),'text/csv;charset=utf-8')};$('downloadJSON').onclick=()=>{if(result)download('json',JSON.stringify(result,null,2)+'\n','application/json')};
if('ResizeObserver' in window)new ResizeObserver(draw).observe($('altPlot'));else window.addEventListener('resize',draw);
$('plannerForm').requestSubmit();
})();

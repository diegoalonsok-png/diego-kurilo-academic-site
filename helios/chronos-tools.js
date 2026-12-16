/* Cache only a fully initialized Python runtime. Failed downloads/imports must be retryable. */
function createChronosLoader(load, fetchEngine) {
  let pending;
  return function getRuntime() {
    if (!pending) {
      pending = (async () => {
        const candidate = await load();
        const response = await fetchEngine();
        if (!response.ok) throw Error('Python engine unavailable (HTTP ' + response.status + ')');
        candidate.FS.writeFile('chronos.py', await response.text());
        await candidate.runPythonAsync('import chronos, json, math');
        return candidate;
      })().catch(error => { pending = undefined; throw error; });
    }
    return pending;
  };
}
if (typeof module !== 'undefined' && module.exports) module.exports = {createChronosLoader};
if (typeof document !== 'undefined') {
const fields={olympiad:[['number','Número de olimpiada',701]],recurrence:[['jd','Día juliano',2461389.5],['cycle','Ciclo','octaeteris'],['count','Cantidad',1]],roman:[['year','Año astronómico (0 = 1 a.C.)',2026],['month','Mes',12],['day','Día',15]],solar:[['latitude','Latitud',-34.6],['declination','Declinación solar',0],['hour_angle','Ángulo horario',0]],shadow:[['latitude','Latitud',-34.6],['declination','Declinación solar',0],['hour_angle','Ángulo horario',0],['height','Altura gnomon (m)',1]],arc:[['latitude','Latitud',-34.6],['declination','Declinación solar',0]],daylight:[['latitude','Latitud',-34.6],['declination','Declinación solar',0],['horizon_altitude','Altura del centro solar en el horizonte (°; 0 geométrico, −0.8333 convencional)',0]]};const mode=document.body.dataset.mode;const form=document.querySelector('form');for(const [key,label,value] of fields[mode]){const l=document.createElement('label');l.textContent=label+' ';const input=document.createElement(key==='cycle'?'select':'input');input.name=key;if(key==='cycle'){for(const name of ['octaeteris','metonic','callippic','saros','exeligmos']){const o=document.createElement('option');o.value=o.textContent=name;input.append(o)}}else{input.type='number';input.step='any';input.required=true;input.value=value}l.append(input);form.insertBefore(l,form.lastElementChild)}const getRuntime=createChronosLoader(()=>loadPyodide(),()=>fetch('engines/chronos.py'));const out=document.querySelector('pre'),chart=document.querySelector('svg');chart.style.display='none';form.addEventListener('input',()=>{out.textContent='Datos modificados. Volver a calcular.';chart.replaceChildren();chart.style.display='none';});form.addEventListener('submit',async e=>{e.preventDefault();const button=form.querySelector('button');button.disabled=true;chart.replaceChildren();chart.style.display='none';out.textContent='Comprobando datos…';const inputs=[...form.querySelectorAll('input,select')];try{const args=Object.fromEntries(new FormData(form));for(const k of Object.keys(args)){if(k!=='cycle'){args[k]=Number(args[k]);if(!Number.isFinite(args[k]))throw Error('Valor inválido')}}if('latitude'in args&&Math.abs(args.latitude)>90)throw Error('Latitud debe estar entre -90 y 90');if('declination'in args&&Math.abs(args.declination)>90)throw Error('Declinación inválida');if('height'in args&&args.height<=0)throw Error('Altura positiva requerida');for(const k of ['number','year','month','day','count'])if(k in args&&!Number.isInteger(args[k]))throw Error('Número entero requerido');inputs.forEach(input=>input.disabled=true);out.textContent='Cargando Python…';const runtime=await getRuntime();runtime.globals.set('payload',JSON.stringify(args));runtime.globals.set('mode',mode);const raw=await runtime.runPythonAsync(`a=json.loads(payload)
if mode=='olympiad':
    result=chronos.olympiad(a['number'])
elif mode=='recurrence':
    result=chronos.recurrence(**a)
elif mode=='roman':
    result={'AUC':chronos.auc(a['year']),'indiction':chronos.indiction(a['year']),'julian_jdn':chronos.julian_jdn(**a)}
elif mode=='solar':
    result=chronos.solar_angles(**a)
elif mode=='shadow':
    h=a.pop('height')
    result={'shadow_ENU_m':chronos.shadow_on_plane(chronos.solar_direction(**a),tip=(0,0,h))}
elif mode=='arc':
    result=chronos.solar_arc(**a)
else:
    result=chronos.daylight(**a)
json.dumps(result,ensure_ascii=False,indent=2)`);out.textContent=raw;const svg=document.querySelector('svg');svg.replaceChildren();if(mode==='arc'){const points=JSON.parse(raw);if(!points.length){out.textContent='No hay trayectoria solar sobre el horizonte para estos parámetros.\n'+raw;return;}chart.style.removeProperty('display');let segments=[],segment=[],last=null;for(const p of points){if(p.azimuth===null||last!==null&&Math.abs(p.azimuth-last)>180){if(segment.length)segments.push(segment);segment=[];last=null}if(p.azimuth!==null){segment.push([p.azimuth/360*600,200-p.altitude/90*190].join(','));last=p.azimuth}}if(segment.length)segments.push(segment);for(const seg of segments){const poly=document.createElementNS('http://www.w3.org/2000/svg','polyline');poly.setAttribute('points',seg.join(' '));poly.setAttribute('stroke','#eab85e');poly.setAttribute('stroke-width','2');poly.setAttribute('fill','none');svg.append(poly)}}}catch(err){chart.replaceChildren();chart.style.display='none';out.textContent='Error: '+err.message+'\nPuede corregir los datos o volver a intentar.'}finally{button.disabled=false;inputs.forEach(input=>input.disabled=false)}});
}

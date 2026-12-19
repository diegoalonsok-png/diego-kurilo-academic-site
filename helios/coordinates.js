/* Latitude first, longitude second. Decimal degrees or cardinal DMS; no external geocoder. */
(function(root){'use strict';
function parsePair(raw){
 const s=String(raw).trim().toUpperCase().replace(/[−–]/g,'-').replace(/[º˚]/g,'°').replace(/[’′]/g,"'").replace(/[”″]/g,'"');
 const decimal=/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*(?:[,;]|\s)\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))$/;
 const d=decimal.exec(s)||(/^([+-]?\d+(?:,\d+)?)\s*;\s*([+-]?\d+(?:,\d+)?)$/.exec(s));
 let lat,lon;
 if(d){lat=Number(d[1].replace(',','.'));lon=Number(d[2].replace(',','.'));}
 else{
 const token=/(\d+(?:[.,]\d+)?)\s*°?\s*(?:(\d+(?:[.,]\d+)?)\s*'\s*)?(?:(\d+(?:[.,]\d+)?)\s*"\s*)?([NSEWO])/g;
 const parts=[...s.matchAll(token)],rest=s.replace(token,'').replace(/[\s,;]/g,'');
 if(parts.length!==2||rest)throw Error('Invalid coordinate pair');
 for(const p of parts){const [deg,min,sec]=p.slice(1,4).map(x=>x?Number(x.replace(',','.')):0),card=p[4];if(min>=60||sec>=60||(p[3]&&!p[2])||(p[2]&&deg%1!==0)||(p[3]&&min%1!==0))throw Error('Invalid DMS');const v=(deg+min/60+sec/3600)*(/[SWO]/.test(card)?-1:1);if(/[NS]/.test(card)){if(lat!==undefined)throw Error('Duplicate latitude');lat=v;}else{if(lon!==undefined)throw Error('Duplicate longitude');lon=v;}}
 }
 if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Coordinate outside range');
 return {lat,lon};
}
function bind(){const lat=document.getElementById('lat'),lon=document.getElementById('lon'),input=document.getElementById('coordinateQuery'),button=document.getElementById('coordinateGo'),status=document.getElementById('coordinateStatus');if(!lat||!lon||!input||!button||!status)return;
 const en=(window.HeliosLanguage||document.documentElement.lang||new URLSearchParams(location.search).get('lang'))!=='es';const label=document.getElementById('coordinateLabel');input.placeholder='51.5074, -0.1278';input.title=en?'Decimal degrees or DMS (N/S/E/W); decimal comma with semicolon separator.':'Grados decimales o sexagesimales N/S/E/O; coma decimal con separador punto y coma.';if(en){label.textContent='Search by coordinates (latitude, longitude)';button.textContent='Locate sky';}
 function go(){try{const p=parsePair(input.value);lat.value=String(p.lat);lon.value=String(p.lon);const city=document.getElementById('city'),obs=document.getElementById('observatorySelect'),info=document.getElementById('observatoryInfo'),height=document.getElementById('height'),tz=document.getElementById('tz');if(city)city.value='';if(obs)obs.value='';if(info)info.textContent='';if(height)height.value=0;if(tz)tz.value='UTC';document.getElementById('apply').click();status.textContent=(en?'Coordinates entered: ':'Coordenadas ingresadas: ')+p.lat.toFixed(6)+'°, '+p.lon.toFixed(6)+'°';}catch{status.textContent=en?'Invalid coordinates. Use latitude ±90°, longitude ±180°, or DMS with N/S/E/W.':'Coordenadas inválidas. Usa latitud ±90°, longitud ±180° o grados/minutos/segundos N/S/E/O.';}}
 button.addEventListener('click',go);input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});
}
const api={parsePair};if(typeof module!=='undefined'&&module.exports)module.exports=api;else{root.HeliosCoordinates=api;bind();}
})(typeof window!=='undefined'?window:globalThis);

// node tools/eclipse-pages.cjs [--write] after eclipse-epochs.cjs.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {verify}=require('./eclipse-epochs.cjs');
const data=require('../data/eclipse-epochs.json');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const hash=f=>createHash('sha256').update(read(f)).digest('hex');
const sites={
 'bur-saggile-763':['Nínive','Nineveh'], 'archilochus-648':['Tasos','Thasos'],
 'thales-585':['Halis','Halys'], 'thucydides-431':['Atenas','Athens'],
 'nicias-413':['Siracusa','Syracuse'], 'gaugamela-331':['Gaugamela','Gaugamela'],
 'agathocles-310':['Mar de Sicilia','Off Sicily'], 'pydna-168':['Pidna','Pydna'],
 'hipparchus-190':['Helesponto','Hellespont'],'hipparchus-129':['Helesponto','Hellespont'],
 'hipparchus-190-alex':['Alejandría','Alexandria'],'hipparchus-129-alex':['Alejandría','Alexandria']
};
// Editorial summaries of the observing reports. Keep the historical and computed quantities separate.
const notes={
 '03072':['El relato sitúa el comienzo después de la salida de la Luna y describe una fase total.','The account places the onset after moonrise and describes totality.'],
 '03074':['El texto da tres dígitos por el sur cerca de la medianoche. Una lectura como 3/12 del diámetro excede el valor calculado.','The report gives three digits on the south near midnight. Reading this as 3/12 of the diameter gives a larger value than the calculation.'],
 '03075':['Se describe una sombra por el norte que habría superado la mitad del diámetro. Ambos modelos quedan apenas por debajo de la mitad.','The report describes a northern shadow extending over half the diameter. Both calculations fall just short of half.'],
 '03325':['El relato menciona un cuarto del diámetro por el sur hacia el amanecer. El cálculo da una fase menor y sitúa el final bajo el horizonte.','The report gives a quarter of the diameter on the south near dawn. The calculated phase is smaller and ends below the horizon.'],
 '03574':['El relato del séptimo año de Cambises estima medio diámetro por el norte. También se conserva una referencia en la tablilla BM 33066.','The record from year seven of Cambyses estimates half the diameter on the north. Tablet BM 33066 also refers to this eclipse.'],
 '03629':['En el año 20 de Darío I se estimó un cuarto del diámetro por el sur. Ambos cálculos dan una fracción menor.','The estimate from year 20 of Darius I is one quarter of the diameter on the south. Both calculations give a smaller fraction.'],
 '03654':['La estimación del año 31 de Darío I es de dos dígitos por el sur. Interpretada como 2/12 del diámetro, supera la magnitud calculada.','The estimate from year 31 of Darius I is two digits on the south. As 2/12 of the diameter, this exceeds the calculated magnitude.'],
 '03915':['El relato menciona la Luna eclipsada al ponerse. Para Babilonia el centro lunar ya está bajo el horizonte al entrar en la umbra. La identificación local sigue abierta.','The report places an eclipsed Moon at moonset. At Babylon the calculated lunar centre is already below the horizon at umbral ingress. The local identification remains open.'],
 '03916':['El registro de junio describe el inicio hacia el nordeste durante la primera hora de la noche. El modelo sitúa el primer contacto umbral con la Luna baja.','The June account places the onset towards the north-east in the first hour of night. The model puts umbral ingress low above the horizon.'],
 '03917':['El relato de diciembre describe una fase total avanzada la noche. Los dos cálculos coinciden en la clasificación.','The December record describes totality well into the night. Both computations agree on the classification.']
};
function makeRows(es){
 const L=(a,b)=>es?a:b;
 const bodyLabel={Sun:'Sol',Moon:'Luna',Mercury:'Mercurio',Venus:'Venus',Mars:'Marte',Jupiter:'Júpiter',Saturn:'Saturno'};
 const fmt=(n,d,sign=false)=>(sign&&n>0?'+':'')+n.toFixed(d).replace('.',es?',':'.').replace('-','−');
 const day=iso=>{
   const [y,m,d]=iso.slice(1,11).split('-').map(Number);
   const month=L('ene feb mar abr may jun jul ago sep oct nov dic','Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec').split(' ')[m-1];
   return d+' '+month+' '+(y+1)+L(' a. C.',' BCE');
 };
 const dt=iso=>day(iso)+' · '+iso.split('T')[1];
 return data.cases.map(c=>{
   const l=c.lunar, ref=l?.nasa, note=notes[ref?.number];
   const place=c.almagest?L('Babilonia','Babylon'):L(...sites[c.id]);
   const type=l?L('Lunar','Lunar')+' · '+(l.kind==='total'?'Total':L('Parcial','Partial')):L('Solar · Local','Solar · Local');
   const value=l?fmt(l.delta_s,0,true)+' s':L('Local','Local');
   const bar=l?'<i aria-hidden="true" style="--bar:'+Math.abs(l.delta_s)/1.2+'%"></i>':'';
   const title='<summary><span>'+day(c.tt)+'</span><strong>'+place+'</strong><small>'+type+'</small><span class="residual">'+bar+value+'</span></summary>';
   const parts=[];
   if(note)parts.push('<p><b><cite>'+L('Almagesto','Almagest')+'</cite> '+c.almagest+'</b> · '+L(...note)+'</p>');
   if(!c.almagest||c.id==='babylon-721')parts.push('<p><a href="'+(es?'es/':'')+'historical-eclipses.html#ecl-'+c.id+'">'+L('Testimonio y escenarios de ΔT','Account and ΔT scenarios')+' ↗</a></p>');
   if(l)parts.push('<p><a href="'+ref.url+'">NASA '+ref.number+'</a> · '+dt(ref.td)+' TD<br>HELIOS · '+dt(c.tt)+' TT<br>'+L('Magnitud umbral','Umbral magnitude')+' · NASA '+fmt(ref.umag,4)+' / HELIOS '+fmt(l.umag,4)+'<br>ΔU = '+fmt(l.delta_umag,4,true)+'</p>');
   else parts.push('<p>'+L('Máximo solar local','Local solar maximum')+' · '+dt(c.tt)+' TT</p>');
   parts.push('<p>'+dt(c.ut)+' UT<br>ΔT = '+fmt(c.delta_t_s,1)+' s · JD TT '+fmt(c.jd_tt,7)+'<br>'+fmt(c.lat,2)+'° N · '+fmt(c.lon_east,2)+'° E<br>'+L('Altura del centro en el máximo','Centre altitude at maximum')+' <b>'+fmt(c.altitude_deg,1,true)+'°</b></p>');
   if(l)parts.push('<p>U1 · '+dt(c.u1_ut)+' UT · '+fmt(c.alt_u1_deg,1,true)+'°<br>U4 · '+dt(c.u4_ut)+' UT · '+fmt(c.alt_u4_deg,1,true)+'°<br>'+L('Altura en U1 con ΔT ± ','U1 altitude with ΔT ± ')+fmt(c.sigma_s,1)+' s<br>−σ / +σ · '+c.u1_sensitivity_deg.map(x=>fmt(x,1,true)+'°').join(' / ')+'</p>');
   const vectors=Object.entries(c.bodies).map(([b,v])=>'<tr><th scope="row">'+(es?bodyLabel[b]:b)+'</th><td>'+fmt(v.arcsec,2)+'</td><td>'+fmt(v.delta_km,1,true)+'</td></tr>').join('');
   const table='<table><caption>'+L('Motor analítico frente a DE441','Analytic engine versus DE441')+'</caption><thead><tr><th scope="col">'+L('Cuerpo','Body')+'</th><th scope="col">'+L('Ángulo','Angle')+' (″)</th><th scope="col">Δr (km)</th></tr></thead><tbody>'+vectors+'</tbody></table>';
   return '<details id="epoch-'+c.id+'" class="epoch-entry" data-kind="'+c.type+'" data-group="'+(c.almagest?'babylon':'other')+'">'+title+'<div class="epoch-inner"><div>'+parts.join('')+'</div><div>'+table+'</div></div></details>';
 }).join('\n');
}
for(const dir of ['','es/']){
 const name=dir+'historical-eclipses.html',html=read(name);
 const rows=/<!--epochs-start-->[\s\S]*?<!--epochs-end-->/;
 assert(rows.test(html));
 verify(name,html.replace(rows,'<!--epochs-start-->\n'+makeRows(!!dir)+'\n<!--epochs-end-->'));
 const page=dir+'science.html';
 let science=read(page);
 for(const key of ['historical-eclipses','eclipse-epochs']){
   const checksum=hash('data/'+key+'.json');
   const marker=new RegExp('(<tr id="data-'+key+'">.*?<td>)<code[^>]*>[^<]*</code></td></tr>');
   assert(marker.test(science));
   science=science.replace(marker,'$1<code title="'+checksum+'">'+checksum.slice(0,16)+'…</code></td></tr>');
 }
 if(!dir){
   const metadata=/<script type="application\/ld\+json" data-only="en">(\[\{"@context": "https:\/\/schema.org", "@type": "Dataset".*?\])<\/script>/;
   assert(metadata.test(science));
   science=science.replace(metadata,(_,json)=>{
     const all=JSON.parse(json).filter(x=>!x['@id'].endsWith('#data-eclipse-epochs'));
     const i=all.findIndex(x=>x['@id'].endsWith('#data-historical-eclipses'));
     assert(i>=0);
     const original=all[i];
     original.identifier='sha256:'+hash('data/historical-eclipses.json');
     const url='https://helios-sky.org/science#data-eclipse-epochs';
     all.splice(i,0,{...original,'@id':url,url,name:'Ancient eclipse epochs compared with DE441 and NASA/GSFC',
      alternateName:'Eclipses antiguos frente a DE441 y NASA/GSFC',
      description:'Geometric residuals in 22 eclipse epochs for seven bodies and 13 lunar maxima with NASA TD and umbral magnitude.',
      variableMeasured:['angular separation','range difference','time residual','umbral magnitude'],
      isBasedOn:[data.records,'https://eclipse.gsfc.nasa.gov/LEcat5/LEcatalog.html','https://helios-sky.org/data/de441/manifest.json'],
      distribution:['json','csv'].map(ext=>({'@type':'DataDownload',encodingFormat:ext==='json'?'application/json':'text/csv',contentUrl:'https://helios-sky.org/data/eclipse-epochs.'+ext})),
      identifier:'sha256:'+hash('data/eclipse-epochs.json')});
     // Keep the repository's existing JSON-LD whitespace style.
     const spaced=JSON.stringify(all).replace(/"(?:[^"\\]|\\.)*"|[,:]/g,t=>t.length===1?t+' ':t);
     return '<script type="application/ld+json" data-only="en">'+spaced+'</script>';
   });
 }
 verify(page,science);
}
console.log('Both editions and data fingerprints verified.');

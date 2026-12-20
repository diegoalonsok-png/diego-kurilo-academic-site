// Optional enhancement. The complete bilingual register remains readable without JavaScript.
(()=>{
 'use strict';
 const lang=window.HeliosLanguage==='es'?'es':'en',es=lang==='es',L=(a,b)=>es?a:b;
 const root=new URL('.',document.baseURI),prefix=es?'es/':'';
 const raw=location.pathname.split('/').pop().replace(/\.html$/,'');
 const id=raw&&raw!=='es'?raw:'index';
 if(!/^[a-z0-9-]+$/.test(id))return;
 const $=key=>document.getElementById(key);
 const site=slug=>new URL(prefix+slug+(location.hostname.endsWith('helios-sky.org')?'':'.html'),root).href;
 const register=site('academic-standards')+'#record-'+id;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n};
 const link=(href,t)=>{const n=el('a',t);n.href=href;return n};
 function download(name,data,type){
  const url=URL.createObjectURL(new Blob([data],{type:type+';charset=utf-8'}));
  const a=link(url);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 }
 const label=L('Evidencia y límites','Evidence and limits');
 const table=$('scope-table');
 if(table){
  const q=$('scope-query'),kind=$('scope-kind'),rows=Array.from(table.tBodies[0].rows);
  const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const keys=rows.map(r=>norm([r.id,...Array.from(r.cells,c=>c.textContent)].join(' ')));
  function filter(){
   const terms=norm(q.value).trim().split(/\s+/);
   let n=0;
   rows.forEach((r,i)=>{
    r.hidden=!!((kind.value&&kind.value!==r.dataset.kind)||!terms.every(w=>keys[i].includes(w)));
    if(!r.hidden)n++;
   });
   $('scope-count').textContent=n+' / '+rows.length+(n?'':L(' · Sin coincidencias',' · No matches'));
   $('scope-save').disabled=!n;
  }
  q.oninput=kind.onchange=filter;
  $('scope-clear').onclick=()=>{q.value=kind.value='';filter();q.focus()};
  $('scope-save').onclick=()=>{
   const data=[[L('Página','Page'),'URL',L('Tipo','Type'),L('Qué registrar','What to record'),L('Límite','Limit'),L('Archivos','Files')]];
   for(const r of rows.filter(r=>!r.hidden)){
    const [a,...files]=r.cells[0].querySelectorAll('a');
    data.push([a.textContent,a.href,...Array.from(r.cells).slice(1).map(c=>c.textContent),files.map(f=>f.href).join(' ')]);
   }
   download('helios-register-'+lang+'.csv','\ufeff'+data.map(row=>row.map(s=>'"'+s.replaceAll('"','""')+'"').join(';')).join('\r\n'),'text/csv');
  };
  $('scope-tools').hidden=false;filter();
  function reveal(){
   const t=$(location.hash.slice(1));
   if(t&&table.contains(t)){if(t.hidden){q.value=kind.value='';filter()}t.scrollIntoView({block:'center'})}
  }
  window.addEventListener('hashchange',reveal);reveal();
 }
 const shortcut=link(register,label);
 shortcut.className='hx-evidence-link';
 const nav=document.querySelector('.hx-crumbs'),foot=document.querySelector('.hx-foot'),src=document.querySelector('.hx-sources');
 if(nav){nav.append(shortcut)}
 else if(src){src.querySelector('h2')?.after(shortcut)}
 else if(id==='sky'||id==='stellarium'){
  const near=document.querySelector(id==='sky'?'a[href*="sky-art-credits"]':'a[href*="observatories"]');
  near?.after(document.createTextNode(' · '),shortcut);
  return;
 }else if(foot)foot.prepend(shortcut);else return;
 const style=el('style',`
 .hx-crumbs{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px}
 .hx-crumbs a.hx-evidence-link,.hx-sources a.hx-evidence-link{color:#e6c88e!important;font:600 13px/1.6 system-ui;text-decoration:underline;text-underline-offset:3px}
 #hx-record{box-sizing:border-box;color:#ecf3fa;background:#101d2d;border:1px solid #59748d;border-radius:10px;width:min(94vw,640px);max-height:88vh;padding:22px;overflow:auto;font:15px/1.55 system-ui;text-align:left;overflow-wrap:anywhere}
 #hx-record::backdrop{background:#020811c9}
 #hx-record h2{font:500 1.5rem/1.2 Georgia,serif;color:#fff;margin:10px 0}
 #hx-record h3{font:600 .96rem/1.3 system-ui;color:#e6c88e;margin:18px 0 4px}
 #hx-record p{font:inherit;color:inherit;margin:4px 0 12px}
 #hx-record a{color:#a7dafa;text-decoration:underline}
 #hx-record button{background:#19334b;border:1px solid #7290ac;color:#fff;padding:9px;border-radius:5px;min-height:42px;cursor:pointer;font:inherit}
 #hx-record button:first-child{float:right;margin:0 0 8px 10px}
 #hx-record textarea{box-sizing:border-box;width:100%;background:#081421;color:#fff;font:inherit;padding:8px;border:1px solid #7290ac;margin:6px 0}
 `);
 document.head.append(style);
 let promise;
 shortcut.addEventListener('click',async e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||typeof HTMLDialogElement==='undefined')return;
  e.preventDefault();
  const dlg=el('dialog');dlg.id='hx-record';dlg.setAttribute('aria-labelledby','hx-record-label');
  const close=el('button',L('Cerrar','Close'));close.onclick=()=>dlg.close();
  const heading=el('h2',label);heading.id='hx-record-label';
  const body=el('div');body.append(link(register,L('Abrir el registro completo','Open full register')));
  dlg.append(close,heading,body);document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
  let data;
  try{
   promise??=fetch(new URL('data/academic-register.json',root)).then(r=>{if(!r.ok)throw Error();return r.json()});
   data=await promise;
  }catch{promise=null;return}
  if(!dlg.open)return;
  const row=data.pages.find(p=>p.id===id);if(!row)return;
  const t=row[lang],type=data.categories[row.category][lang];
  heading.textContent=t.title;
  const title=L('Qué registrar','What to record'),limit=L('Límite de interpretación','Interpretive limit');
  body.replaceChildren(el('h3',type),el('p',L('Clasificación editorial del contenido principal.','Editorial classification of primary content.')),el('h3',title),el('p',t.record),el('h3',limit),el('p',t.limit));
  const links=el('p');
  if(src?.id){
   const a=link(new URL('#'+src.id,location.href),L('Fuentes y cita','Sources and citation'));
   a.onclick=()=>dlg.close();links.append(a,' · ');
  }
  links.append(link(register,L('Registro completo','Full register')),' · ',link(site('science'),L('Pruebas publicadas','Published checks')));
  body.append(links);
  for(const f of row.files){
   const a=link(new URL('data/'+f,root),f);a.download='';body.append(a,el('br'));
  }
  const notes=el('textarea');notes.rows=3;notes.id='hx-research-notes';
  const prompt=el('label',L('Parámetros y notas de la consulta','Query parameters and notes'));prompt.htmlFor=notes.id;
  const save=el('button',L('Descargar ficha con notas (JSON)','Download record with notes (JSON)'));
  body.append(el('h3',L('Ficha de trabajo','Research record')),prompt,notes,el('p',L('Anotá los valores utilizados. No se copian automáticamente los controles. Las notas se descartan al cerrar.','Enter the values used. Controls are not captured automatically. Notes are discarded on close.')),save);
  save.onclick=()=>{
   const citation=document.querySelector('.hx-cite')?.cloneNode(true);
   citation?.querySelector('.hx-cite-export')?.remove();
   download('helios-'+id+'-'+lang+'.json',JSON.stringify({
    page:document.querySelector('link[rel="canonical"]')?.href||location.origin+location.pathname,
    language:lang,accessed_utc:new Date().toISOString(),register_edited:data.edited,
    title:t.title,category:type,record:t.record,limit:t.limit,register,
    citation:citation?.textContent.trim()||null,files:row.files.map(f=>new URL('data/'+f,root).href),
    user_notes:notes.value,automatic_parameter_capture:false
   },null,2),'application/json');
  };
 });
})();

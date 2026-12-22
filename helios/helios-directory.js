/* Local module finder. All queries and optional stars stay on this device. */
(() => {
  'use strict';
  const bar = document.getElementById('hx-bar');
  const nav = bar?.querySelector('.hx-nav');
  if (!nav || document.getElementById('hx-finder')) return;
  const es = document.documentElement.lang === 'es';
  const L = (a,b) => es ? a : b;
  const root = new URL('./',document.currentScript.src);
  const clean = ['helios-sky.org','www.helios-sky.org'].includes(root.hostname);
  const edition = es ? 'es/' : '';
  function link(slug) {
    const prefix = slug.startsWith('nucleogenesis/') ? '' : edition;
    const rel = slug==='index' ? '' : slug+(clean||slug.endsWith('/')?'':'.html');
    return new URL(prefix+rel,root).href;
  }
  const categories = {
    planetario:L('Planetario','Planetarium'),
    'sistema-solar':L('Sistema solar y física','Solar System and physics'),
    historico:L('Cielo histórico','Historical sky'),
    metodo:L('Investigación','Research'), anexo:L('Tierra y espacio','Earth and space'),
    autor:'HELIOS',home:'HELIOS'
  };
  const toggle = bar.querySelector('.hx-toggle');
  const menus = [...nav.querySelectorAll('details')];
  function collapse(restoreFocus=false) {
    for (const menu of menus) menu.open=false;
    if(bar.classList.contains('hx-open')){
      bar.classList.remove('hx-open');
      toggle?.setAttribute('aria-expanded','false');
      if(restoreFocus) toggle?.focus();
    }
  }
  for(const menu of menus){
    menu.addEventListener('toggle',()=>{
      if(menu.open) for(const other of menus) if(menu!==other)other.open=false;
    });
  }
  document.addEventListener('pointerdown',e=>{if(!bar.contains(e.target))collapse();});
  document.addEventListener('focusin',e=>{if(!bar.contains(e.target))collapse();});
  nav.addEventListener('click',e=>{if(e.target.closest('a'))collapse();});
  bar.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const menu=menus.find(m=>m.open);
    if(menu){
      menu.open=false;
      menu.querySelector('summary').focus();
    }else collapse(true);
    e.stopPropagation();
  });
  // Older static headers may precede the publication of the Vitruvius module.
  const horologia=nav.querySelector('a[href*="horologia"]');
  if(horologia&&!nav.querySelector('a[href*="vitruvius"]')){
    const a=document.createElement('a');
    a.href=link('vitruvius');
    a.textContent=L('Vitruvio · relojes y calendarios','Vitruvius · clocks and calendars');
    horologia.after(a);
  }
  const switcher=nav.querySelector('a.hx-lang');
  if(switcher){
    const syncEdition=()=>{
      const here=new URL(location.href);
      const to=new URL(switcher.href||'./',root);
      // lang is implied by the target path. Preserve a shared experiment and its section.
      if(to.origin!==root.origin)return;
      to.search=here.search;
      to.searchParams.delete('lang');
      to.hash=here.hash;
      switcher.href=to.href;
    };
    syncEdition();
    switcher.addEventListener('click',syncEdition);
    window.addEventListener('hashchange',syncEdition);
  }

  if(typeof HTMLDialogElement==='undefined')return;
  const button=document.createElement('button');
  button.id='hx-find';button.type='button';
  button.setAttribute('aria-label',L('Buscar módulos','Find modules'));
  button.setAttribute('aria-haspopup','dialog');
  button.setAttribute('aria-controls','hx-finder');
  button.title=L('Buscar módulos','Find modules')+' · Ctrl / ⌘ K';
  button.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.8"/><path d="M16 16l5 5"/></svg><span>'+L('Buscar','Search')+'</span>';
  bar.insertBefore(button,toggle||nav);
  const dialog=document.createElement('dialog');
  dialog.id='hx-finder';dialog.setAttribute('aria-labelledby','hx-finder-title');
  dialog.innerHTML='<div class="hx-dtop"><h2 id="hx-finder-title">'+L('Buscar en HELIOS','Search HELIOS')+
    '</h2><button type="button" id="hx-dismiss" aria-label="'+L('Cerrar','Close')+'">×</button></div>'+
    '<input id="hx-q" type="search" maxlength="110" autocomplete="off" spellcheck="false" autofocus aria-label="'+
    L('Nombre o tema','Name or topic')+'" placeholder="'+L('Ej. relojes, fotometría, Luna…','Try clocks, photometry, Moon…')+'">'+
    '<div class="hx-filters"><select id="hx-area" aria-label="'+L('Área','Area')+'"></select>'+
    '<button id="hx-stars" type="button" aria-pressed="false">☆ '+L('Favoritos','Favourites')+'</button></div>'+
    '<p id="hx-count" role="status"></p><ul id="hx-hits"></ul>'+
    '<p class="hx-hint">'+L('↑ ↓ para recorrer, Intro para abrir. Los favoritos se guardan en este navegador.',
      '↑ ↓ to browse, Enter to open. Favourites are stored in this browser.')+'</p>';
  document.body.append(dialog);
  const get=id=>dialog.querySelector('#hx-'+id);
  const input=get('q'),area=get('area'),stars=get('stars'),hits=get('hits'),count=get('count');
  const pickArea=(value,name)=>area.add(new Option(name,value));
  pickArea('',L('Todas las áreas','All areas'));
  for(const k of ['planetario','sistema-solar','historico','metodo','anexo'])pickArea(k,categories[k]);
  const normalize=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const key='helios.directory.v1';
  let items=[],ready=false,loading=false,onlyStars=false,starred=new Set();
  function readStars(){
    try{
      const saved=JSON.parse(localStorage.getItem(key)||'[]');
      if(Array.isArray(saved))starred=new Set(saved.filter(x=>typeof x==='string'));
    }catch{/* Storage is optional. */}
  }
  const rowLabel=(el,item)=>{
    const saved=starred.has(item.slug);
    el.setAttribute('aria-pressed',String(saved));
    el.textContent=saved?'★':'☆';
    el.title=(saved?L('Quitar de favoritos','Remove from favourites'):L('Guardar en favoritos','Add to favourites'))+' · '+item.name;
    el.setAttribute('aria-label',el.title);
  };
  const royalKey=s=>normalize(s).replace(/[ꜣꜥ]/g,'a').replace(/[^a-z0-9]+/g,' ').trim();
  let royal=[];
  function list(){
    const q=normalize(input.value),words=q.split(' ').filter(Boolean);
    const rank=item=>q ? (item.nameKey===q?0:item.nameKey.startsWith(q)?1:item.nameKey.includes(q)?2:3)
      : (starred.has(item.slug)?0:1);
    const results=items.filter(it=>(!onlyStars||starred.has(it.slug))&&(!area.value||it.category===area.value)&&
      words.every(w=>it.text.includes(w))).sort((a,b)=>rank(a)-rank(b));
    const query=input.value.trim(), keys=royalKey(query).replace(/([a-z])\s*(\d{1,2})$/,(_,c,n)=>c+' '+(' i ii iii iv v vi vii viii ix x xi xii xiii xiv xv xvi xvii xviii xix xx'.split(' ')[+n]||n)).split(' ').filter(Boolean);
    const match=keys.length && royal.some(tokens=>keys.every(w=>/^[ivxlcdm]+$|^\d+$/.test(w)
      ?tokens.includes(w):tokens.some(t=>t.startsWith(w))));
    const lookup=query && !onlyStars && (!area.value||area.value==='historico') && (match||!results.length);
    hits.replaceChildren();
    if(!loading)count.textContent=results.length?results.length+L(' de ',' of ')+items.length+
      (ready?'':L(' · Menú disponible sin conexión',' · Local menu only')):
      onlyStars&&!starred.size?L('Marca una estrella para agregar un favorito.','Use a star to add a favourite.'):
        L('Sin coincidencias. Prueba otra palabra o área.','No matches. Try a different term or area.');
    if(lookup){
      const li=document.createElement('li'),a=document.createElement('a'),url=new URL(link('pharaohs'));
      url.searchParams.set('q',query);
      url.hash='pf';
      a.href=url.href;
      a.textContent=L('Buscar en faraones','Search pharaohs')+' · '+query;
      a.addEventListener('click',()=>dialog.close());
      li.append(a);hits.append(li);
      if(!results.length)count.textContent=match?L('Coincidencia en el registro real','Royal register match'):L('Consultar el registro real','Try the royal register');
    }
    for(const item of results){
      const li=document.createElement('li'),a=document.createElement('a'),tag=document.createElement('small');
      const star=document.createElement('button');
      a.href=item.href;a.textContent=item.name;tag.textContent=categories[item.category]||'HELIOS';a.append(tag);
      star.type='button';rowLabel(star,item);
      star.addEventListener('click',()=>{
        if(starred.has(item.slug))starred.delete(item.slug);else starred.add(item.slug);
        try{localStorage.setItem(key,JSON.stringify([...starred]));}
        catch{dialog.querySelector('.hx-hint').textContent=L('Favoritos disponibles solo en esta página.','Favourites are available only on this page.');}
        rowLabel(star,item);
        if(onlyStars){list();stars.focus();}
      });
      a.addEventListener('click',()=>dialog.close());
      li.append(a,star);hits.append(li);
    }
    hits.scrollTop=0;
  }
  function index(rows){
    return rows.map(([slug,category,spanish,english,extra])=>{
      const name=es?spanish:english;
      return {slug,category,name,nameKey:normalize(name),href:link(slug),
        text:normalize([slug,spanish,english,extra,categories[category]].join(' '))};
    });
  }
  function localMenu(){
    const rows=[];
    for(const a of nav.querySelectorAll('a:not(.hx-lang)')){
      const url=new URL(a.href);
      if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))continue;
      const slug=url.pathname.slice(root.pathname.length).replace(/^es\//,'').replace(/\.html$/,'');
      const name=a.textContent.trim(),n=menus.indexOf(a.closest('details'));
      rows.push([slug,['planetario','sistema-solar','historico','metodo'][n]||'anexo',name,name,'']);
    }
    return rows;
  }
  async function open(){
    if(dialog.open)return;
    collapse();readStars();onlyStars=false;stars.setAttribute('aria-pressed','false');
    input.value='';area.value='';dialog.showModal();input.focus();
    if(ready||loading){list();return;}
    loading=true;
    count.textContent=L('Cargando directorio…','Loading directory…');
    items=index(localMenu());list();
    fetch(new URL('data/royal-search.json?v=2',root),{signal:AbortSignal.timeout(5000)})
      .then(r=>r.json()).then(rows=>{royal=rows.map(s=>royalKey(s).split(' '));if(dialog.open&&!hits.contains(document.activeElement))list();})
      .catch(()=>{});
    try{
      const result=await fetch(new URL('module-index.json?v=1',root),{signal:AbortSignal.timeout(5000)});
      if(!result.ok)throw Error('Unavailable');
      items=index(await result.json());ready=true;
    }catch{/* Keep header links usable when offline. */}
    finally{loading=false;list();}
  }
  button.addEventListener('click',open);
  get('dismiss').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>button.focus({preventScroll:true}));
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!e.shiftKey){
      e.preventDefault();open();
    }
  });
  input.addEventListener('input',list);area.addEventListener('change',list);
  stars.onclick=()=>{onlyStars=!onlyStars;stars.setAttribute('aria-pressed',String(onlyStars));list();};
  dialog.addEventListener('keydown',e=>{
    if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.target!==input&&!hits.contains(e.target))return;
    const all=[...hits.querySelectorAll('a')];
    if(e.key==='Enter'&&e.target===input){e.preventDefault();all[0]?.click();}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      const i=all.indexOf(e.target.closest('li')?.querySelector('a'));
      const next= i===-1&&e.key==='ArrowUp'?all.length-1:i+(e.key==='ArrowDown'?1:-1);
      (all[next]||input).focus();
    }
  });
})();

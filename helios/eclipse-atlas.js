// The reports and all numeric tables remain in the document without scripting.
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const search=$('epoch-search'), filter=$('epoch-kind');
  const entries=[...document.querySelectorAll('.epoch-entry')];
  const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const corpus=entries.map(e=>norm(e.id+' '+[...e.querySelectorAll('summary > *,p')].map(x=>x.textContent).join(' ')));
  function update(){
    const q=norm(search.value.trim()).split(/\s+/);
    const mode=filter.value;
    let n=0;
    entries.forEach((el,i)=>{
      const match=mode==='all'||mode===el.dataset.kind||mode===el.dataset.group;
      el.hidden=!match||!q.every(word=>corpus[i].includes(word));
      if(!el.hidden)n++;
    });
    $('epoch-count').textContent=n+' / '+entries.length;
    $('epoch-empty').hidden=n>0;
  }
  search.addEventListener('input',update);
  filter.addEventListener('change',update);
  update();$('epoch-controls').hidden=false;

  // Keep the original table markup and column headings for assistive technology.
  for(const table of document.querySelectorAll('.scroll table.hx-table')){
    const titles=[...table.tHead.rows[0].cells].map(c=>c.textContent);
    for(const row of table.tBodies[0].rows){
      [...row.cells].forEach((cell,i)=>{
        const value=document.createElement('span');
        value.append(...cell.childNodes);
        cell.dataset.key=titles[i];cell.append(value);
      });
    }
    table.classList.add('labeled');
  }
  const mobile=matchMedia('(max-width:850px)');
  const rows=[...document.querySelectorAll('.ecl-table tbody tr')];
  const select=$('legacy-case');
  rows.forEach(row=>select.add(new Option(row.cells[0].textContent,row.id)));
  function display(){
    $('legacy-picker').hidden=!mobile.matches;
    rows.forEach(row=>{row.hidden=mobile.matches&&select.value!=='all'&&select.value!==row.id});
  }
  select.value=rows[0].id;
  select.addEventListener('change',display);
  mobile.addEventListener('change',display);
  function jump(){
    const target=$(location.hash.slice(1));
    if(rows.includes(target))select.value=target.id;
    display();
    if(entries.includes(target)){
      if(target.hidden){filter.value='all';search.value='';update()}
      target.open=true;
    }
    if(entries.includes(target)||rows.includes(target)){
      requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'instant'}));
    }
  }
  // On the Spanish page the base URL is ../. A current-page URL preserves clean
  // Cloudflare paths, the GitHub mirror and query parameters for in-page links.
  for(const a of document.querySelectorAll('#hx-main a[href*="historical-eclipses.html#"],#hx-main a[href*="historical-eclipses#"]')){
    const target=new URL(location.href);
    target.hash=a.hash;a.href=target.href;
    a.addEventListener('click',()=>{if(location.hash===a.hash)jump()});
  }
  window.addEventListener('hashchange',jump);
  jump();
})();

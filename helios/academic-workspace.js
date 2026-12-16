(()=>{'use strict';const es=new URLSearchParams(location.search).get('lang')==='es',L=(en,sp)=>es?sp:en;
const root=document.getElementById('labCatalogue');if(!root)return;
if(!es){document.querySelectorAll('[data-workspace-en]').forEach(e=>e.textContent=e.dataset.workspaceEn);document.querySelectorAll('[data-workspace-aria-en]').forEach(e=>e.setAttribute('aria-label',e.dataset.workspaceAriaEn));}
const search=document.getElementById('labSearch'),filter=document.getElementById('labFilter'),count=document.getElementById('labCount'),cards=[...root.querySelectorAll('[data-lab-type]')];
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function refresh(){const q=norm(search.value).trim().split(/\s+/).filter(Boolean);let n=0;for(const card of cards){const hay=norm(card.textContent+' '+card.dataset.labSearch);card.hidden=!(filter.value==='all'||filter.value===card.dataset.labType)||!q.every(w=>hay.includes(w));if(!card.hidden)n++;}count.textContent=n+' / '+cards.length+' · '+L('instruments','instrumentos')+(n?'':L(' · No matches; clear search or select another category.',' · Sin coincidencias; cambia el filtro o borra la búsqueda.'));}
search.addEventListener('input',refresh);filter.addEventListener('change',refresh);refresh();
for(const a of document.querySelectorAll('.academic-hero-actions a,.lab-toolbar a,#labCatalogue a')){const href=a.getAttribute('href');if(!href||href.startsWith('#'))continue;const u=new URL(href,location.href);if(u.origin===location.origin&&es){u.searchParams.set('lang','es');a.href=u.href;}}
})();
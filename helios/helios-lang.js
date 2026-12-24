/* The path selects the edition on Cloudflare Pages and on GitHub Pages.
   Legacy modules still read the lang parameter even on clean edition URLs. */
(function () {
  'use strict';
  // HELIOS is published at https://helios-sky.org/. The GitHub Pages copy keeps working
  // as a mirror, but visitors and crawlers are sent to the same page on the canonical domain.
  if (/\.github\.io$/.test(location.hostname)) {
    const m = location.pathname.match(/^\/diego-kurilo-academic-site\/helios\/(.*)$/);
    if (m) {
      const tail = m[1].replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
      location.replace('https://helios-sky.org/' + tail + location.search + location.hash);
      return;
    }
  }
  const here = new URL(location.href);
  const es = /\/es(?:\/|$)/.test(here.pathname);
  if (!es && here.searchParams.get('lang') === 'es') {
    const file = here.pathname.split('/').pop();
    here.pathname = here.pathname.slice(0, here.pathname.lastIndexOf('/') + 1) + 'es/' + file;
    here.searchParams.delete('lang');
    location.replace(here.href);
    return;
  }
  const lang = es ? 'es' : 'en';
  const {get, has} = URLSearchParams.prototype;
  URLSearchParams.prototype.get = function(k) { return k === 'lang' ? lang : get.call(this,k); };
  URLSearchParams.prototype.has = function(k) { return k === 'lang' || has.call(this,k); };
  window.HeliosLanguage = lang;
  document.documentElement.lang = lang;

  // Resolve legacy citation placeholders with the visitor's local consultation date.
  document.addEventListener('DOMContentLoaded',()=>{
    const d=new Date(),date=[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
    for(const p of document.querySelectorAll('.hx-cite')){
      const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const node=walker.currentNode;
        node.data=node.data.replace(/(accessed|consultado el) …/g,'$1 '+date);
      }
    }
  });
  // Older editions of the shared header predate the calendars page.
  document.addEventListener('DOMContentLoaded', () => {
    const GREEK = 'a[href$="greek-calendar.html"],a[href$="greek-calendar"]';
    const menu = document.querySelector('.hx-menu ' + GREEK.replace(',', ',.hx-menu '))?.parentElement;
    if (menu && !menu.querySelector('a[href*="ancient-calendars"]')) {
      const a = document.createElement('a');
      const greek = menu.querySelector(GREEK);
      a.href = new URL('ancient-calendars.html', greek.href).href;
      a.textContent = es ? 'Egipto y Mesopotamia' : 'Egypt and Mesopotamia';
      greek.before(a);
    }
    // Spanish pages use a parent <base> for assets. Local anchors stay here.
    if (es && document.querySelector('base')) {
      for (const a of document.querySelectorAll('a[href^="#"]')) {
        const target = a.getAttribute('href').slice(1);
        if (target && document.getElementById(target)) a.href = new URL('#'+target,location.href).href;
      }
    }
  });

  // Keep GitHub Pages file paths intact. On the custom domain use the final URL
  // directly, including when a visitor has a previous offline worker installed.
  if (here.hostname === 'helios-sky.org' || here.hostname === 'www.helios-sky.org') {
    // Links that modules write later (calendars, lunar days, scenarios) get the same
    // treatment, so a crawler never meets a link that answers with a redirect.
    const clean = (a) => {
      if (!a.href || typeof a.href !== 'string' || !a.href.startsWith(here.origin + '/')) return;
      const url = new URL(a.href, document.baseURI);
      if (url.origin !== here.origin || !/^\/(es\/)?[\w-]+\.html$/.test(url.pathname)) return;
      url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
      if (a.href !== url.href) a.href = url.href;
    };
    const sweep = (root) => {
      if (root.nodeType !== 1) return;
      if (root.matches('a[href]')) clean(root);
      for (const a of root.querySelectorAll('a[href]')) clean(a);
    };
    document.addEventListener('DOMContentLoaded', () => {
      sweep(document.documentElement);
      new MutationObserver((records) => {
        for (const r of records) {
          if (r.type === 'attributes') clean(r.target);
          else for (const n of r.addedNodes) sweep(n);
        }
      }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['href'] });
    });
  }
  document.addEventListener('DOMContentLoaded', () => {
    const script = document.createElement('script');
    script.src = new URL('academic-record.js?v=1',document.baseURI).href;
    script.async = true;
    document.head.append(script);
  });
  // Keep the initial render independent of the optional directory and search data.
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('hx-bar')) return;
    const script = document.createElement('script');
    script.src = new URL('helios-directory.js?v=1', document.baseURI).href;
    script.async = true;
    document.head.append(script);
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(new URL('sw.js', document.baseURI), {updateViaCache:'none'}).catch(() => {});
    });
  }
})();

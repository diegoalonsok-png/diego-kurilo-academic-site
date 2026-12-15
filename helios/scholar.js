/* Set explicit translations only. Scientific symbols, code, identifiers and citations stay intact. */
(() => {
  'use strict';
  const lang = new URL(location.href).searchParams.get('lang') === 'es' ? 'es' : 'en';
  document.documentElement.lang = lang;
  if (lang === 'es') {
    for (const el of document.querySelectorAll('[data-es]')) el.textContent = el.dataset.es;
    for (const el of document.querySelectorAll('[data-label-es]')) el.setAttribute('aria-label',el.dataset.labelEs);
    document.title = document.querySelector('h1').textContent + ' · HELIOS';
    for (const a of document.querySelectorAll('a[href]')) {
      const url = new URL(a.href);
      if (a.hreflang || url.origin !== location.origin || !/(?:\/|\.html)$/.test(url.pathname)) continue;
      url.searchParams.set('lang','es');
      a.href = url.href;
    }
  }
  document.querySelector('.helios-languages [hreflang="'+lang+'"]').setAttribute('aria-current','true');
  function syncLanguageLinks() {
    for (const a of document.querySelectorAll('.helios-languages [hreflang]')) {
      const u = new URL(location.href);
      if (a.hreflang === 'es') u.searchParams.set('lang', 'es');
      else u.searchParams.delete('lang');
      a.href = u.href;
    }
  }
  syncLanguageLinks();
  window.addEventListener('hashchange', syncLanguageLinks);
})();

/* The path selects the edition on Cloudflare Pages and on GitHub Pages.
   Legacy modules still read the lang parameter even on clean edition URLs. */
(function () {
  'use strict';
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

  // Keep GitHub Pages file paths intact. On the custom domain use the final URL
  // directly, including when a visitor has a previous offline worker installed.
  if (here.hostname === 'helios-sky.org' || here.hostname === 'www.helios-sky.org') {
    document.addEventListener('DOMContentLoaded', () => {
      for (const a of document.querySelectorAll('a[href]')) {
        if (!a.href || typeof a.href !== 'string' || !a.href.startsWith(here.origin + '/')) continue;
        const url = new URL(a.href, document.baseURI);
        if (url.origin !== here.origin || !/^\/(es\/)?[\w-]+\.html$/.test(url.pathname)) continue;
        url.pathname = url.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
        a.href = url.href;
      }
    });
  }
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

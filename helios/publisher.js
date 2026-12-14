(() => {
  'use strict';
  // One manual placement, in normal flow, only on the designated page(s).
  const publisher = 'ca-pub-3749469018894262';
  const url = new URL(location.href);
  if (url.origin !== 'https://diegoalonsok-png.github.io' ||
      !/^\/diego-kurilo-academic-site\/helios\/(?:index\.html)?$/.test(url.pathname)) return;
  // Shared observing sessions can carry coordinates. Keep those views ad-free.
  if (Array.from(url.searchParams.keys()).some(k => !/^(?:lang|utm_[a-z_]+)$/.test(k))) return;
  const slot = '8690697479';
  const band = document.getElementById('publisher-band');
  if (!band || band.dataset.started || window.top !== window.self || matchMedia('(max-width:319px)').matches) return;
  band.dataset.started = '1';
  const label = band.querySelector('.publisher-label');
  const unit = band.querySelector('ins.adsbygoogle');
  if (!label || !unit || unit.dataset.adClient !== publisher || unit.dataset.adSlot !== slot) {
    band.dataset.adState = 'configuration-error';
    return;
  }
  if (navigator.onLine === false) { band.dataset.adState = 'offline'; return; }
  band.dataset.adState = 'loading';
  const translateLabel = () => {
    const en = document.documentElement.lang.startsWith('en');
    label.lang = en ? 'en' : 'es';
    label.textContent = en ? 'Advertisement' : 'Publicidad';
  };
  translateLabel();
  new MutationObserver(translateLabel).observe(document.documentElement, {attributes:true, attributeFilter:['lang']});
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + publisher;
  script.onload = () => {
    if (!band.isConnected || matchMedia('(max-width:319px)').matches) return;
    if (unit.dataset.adsbygoogleStatus) { band.dataset.adState = 'already-processed'; return; }
    band.hidden = false;
    band.dataset.adState = 'requested';
    // Count the single unit we requested, never an injected or hidden duplicate.
    const measure = () => {
      if (unit.dataset.adStatus === 'unfilled') {
        band.hidden = true;
        band.dataset.adState = 'unfilled';
        band.dataset.occupied = 'no';
        watch.disconnect();
        sizes?.disconnect();
      }
      const visible = unit.dataset.adStatus === 'filled' && unit.offsetWidth > 0 && unit.offsetHeight > 0;
      band.dataset.occupied = visible ? 'yes' : 'no';
      if (visible) band.dataset.adState = 'filled';
    };
    const sizes = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
    const watch = new MutationObserver(measure);
    watch.observe(unit, {attributes:true, attributeFilter:['data-ad-status','style','class']});
    sizes?.observe(unit);
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); }
    catch { band.hidden = true; band.dataset.adState = 'request-error'; watch.disconnect(); sizes?.disconnect(); }
  };
  script.onerror = () => { band.hidden = true; band.dataset.adState = 'script-unavailable'; };
  document.head.append(script);
})();

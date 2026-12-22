/* Offline shell; live ephemeris providers are never intercepted. */
const CACHE='helios-3.0.36',ROOT=new URL('./',self.location.href);
const CORE=["olympic-register.js?v=1","es/olympia.html","royal-calendar.js?v=3","royal-timeline.js?v=3","royal-timeline.css?v=2","royal-sky.js?v=5","royal-observation.js?v=4","helios-deltat.js?v=1","helios-egyptcal.js?v=3","data/egyptian-events.json","pharaohs.html","es/pharaohs.html","dendera.html","es/dendera.html","dendera.js?v=1","temples.html","es/temples.html","temples-core.js?v=2","temples-data.js?v=1","temples.js?v=3","akhetaten.html","es/akhetaten.html","amarna.js?v=1","assets/temples/karnak.webp","assets/dendera-circular-zodiac.webp","giza-preview.svg","data/volcano-catalog.json","data/eclipse-metrics.json","epoch-sky.js?v=1.3","helios-pluto.js?v=1","helios-de441.js?v=3","data/royal-search.json?v=2","helios-directory.js?v=1","module-index.json?v=2","ancient-calendars.html","es/ancient-calendars.html","ancient-calendars.css?v=2","ancient-calendars-core.js?v=2","dendur.js?v=1","ancient-calendars-ui.js?v=3","egypt-kings.js?v=4","egypt-pharaohs.js?v=3","egypt-kinglists.js?v=5","egypt-register.js?v=2","egypt-glyphs.js?v=1","royal-dates.js?v=1","fonts/helios-egyptian.woff2","fonts/sothis.woff2","vitruvius.html","es/vitruvius.html","vitruvius-core.js?v=1","vitruvius-ui.js?v=1","vitruvius.css?v=1","es/index.html","es/horologia.html","observation-planner.html","es/observation-planner.html","observation-core.js?v=1","observation-ui.js?v=1","observation.css?v=1","gravitational-waves.html","es/gravitational-waves.html","gw-signal-core.js?v=1","gw-signal-ui.js?v=1","fits.html","es/fits.html","fits-core.js?v=3","fits-ui.js?v=4","fits-photometry.js?v=1","fits-photometry-ui.js?v=1","delta-t-core.js?v=1","delta-t-ui.js?v=1","chronology-core.js?v=1","chronology-ui.js?v=1","planetario.html","horologia.html","helios-glossary.js?v=3.0.0","autor.html","anexo.html","helios-shell.css?v=3.0.0","helios-lang.js?v=3.0.0","helios-astrometry.js?v=1.1","epoch-sky.js?v=1.3","data/star-astrometry.json","data/iers-ut1.json","academic.css?v=2.6", "verification.css?v=2", "validation.js?v=1", "science-ui.js?v=2", "science-core.js?v=2", "historical-check.js?v=1", "research.js?v=3", "field-tools.js?v=2.2", "guia.html", "helios-references.bib", "data/erfa-2050.csv", "data/erfa-2050.json", "data/jpl-epochs/manifest.json", "data/jpl-epochs/10.json", "data/jpl-epochs/199.json", "data/jpl-epochs/299.json", "data/jpl-epochs/301.json", "data/jpl-epochs/499.json", "data/jpl-epochs/599.json", "data/jpl-epochs/699.json", "data/jpl-epochs/799.json", "data/jpl-epochs/899.json", "data/jpl-epochs/999.json",
"academic.css?v=2.4","helios-icon.svg?v=2.4","stellar.html","stellar-core.js","data/gaia-bright.csv","data/gaia-bright.manifest.json","data/jpl-reference/manifest.json",...["10","199","299","301","499","599","699","799","899","999"].map(id=>"data/jpl-reference/"+id+".json"),"academic-ai.html","academic-ai.js?v=2","radiation.html","radiation.js?v=1","solar-alert.js?v=1","earth-live.html","earth-live.js?v=1","weather.html","weather.js?v=1","labs.html","labs.js?v=4","orbit-core.js?v=1","transit-core.js?v=1","transit-ui.js?v=2","cr3bp-core.js?v=1","galaxy-dynamics-core.js?v=1","advanced-dynamics-ui.js?v=1","statistics-core.js?v=1","statistics-ui.js?v=1","relativity-core.js?v=1","relativity-ui.js?v=1","gaia-analysis.js?v=2","gaia-analysis-ui.js?v=2","timeseries-core.js?v=1","timeseries-ui.js?v=1","spectroscopy-core.js?v=1","spectroscopy-ui.js?v=1","thermal-core.js?v=1","thermal-ui.js?v=1","cosmology-core.js?v=1","cosmology-ui.js?v=1","academic-workspace.css?v=1","academic-workspace.js?v=2","teaching.html","academic-standards.html","research.html","research.js?v=1","satellites.html","satellites.js?v=3","sextant.html","sextant-core.js?v=1","sextant.js?v=3","earth-dual.html","earth-dual.js?v=1","deep-space.html","deep-space.js?v=1","seismic.html","seismic.js?v=2","volcanoes.html","volcanoes.js?v=1","starman.html","academic.css?v=2.3","planets.html","es/planets.html","planet-atlas.js?v=1","historical-eclipses.html","es/historical-eclipses.html","eclipse-atlas.js?v=1","eclipse-atlas.css?v=1","academic.css?v=2.2","language.js?v=1.8","cameras.html","magnetic.html","magnetic-core.js?v=1","magnetic-ui.js?v=1","solar.html","solar-ui.js?v=1","solar-front.js?v=1","lunar-2027.html","lunar-front.js?v=1","data/lunar-2027-buenos-aires.csv","data/lunar-phases-2027.ics","lunar.html","lunar-core.js?v=1","index.html","methodology.html","cycles.html","es/cycles.html","es/sextant.html","es/roman-calendar.html","chronos.html","roman-calendar.html","olympia.html","historical.html","sky.html","coordinates.js?v=1","observatories.html","science.html","science-core.js","academic.css?v=2.1","academic.css?v=1.8","academic.css?v=1.9","english-text.js?v=2.2","language.js?v=1.5","field-tools.js?v=2.3","history-catalog.js","observatory-catalog.js?v=1.9","vendor/astronomy.browser.min.js","manifest.webmanifest","helios-icon.svg","data/stars.6.json","data/constellations.json","data/constellations.lines.json","data/starnames.json"];
const REMOTE=new Set(['https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js','https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json']);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);for(let i=0;i<CORE.length;i+=8){await Promise.allSettled(CORE.slice(i,i+8).map(async x=>{const u=new URL(x,ROOT);try{const response=await fetch(u,{cache:"reload",signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error("HTTP "+response.status);await c.put(u,response)}catch{/* Do not mix resources from earlier releases when a new resource is unavailable. */}}))}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if((k.startsWith('helios-field-')||k.startsWith('helios-3.'))&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
// Pages redirects /name.html to /name. Navigation requests have redirect:"manual".
// Pass an opaque redirect through unchanged and let the browser load the destination.
// Only a failed/offline navigation may use a prefetched, already-followed redirect.
async function cachedResponse(cache, key, nav) {
  if (!cache) return;
  let old = await cache.match(key, {ignoreSearch:nav});
  if (!old && nav) {
    const alias = new URL(key.url || key);
    const path = alias.pathname;
    if (path.endsWith('/')) alias.pathname += 'index.html';
    else if (path.endsWith('.html')) alias.pathname = path.replace(/\/index\.html$/, '/').replace(/\.html$/, '');
    else if (!path.split('/').pop().includes('.')) alias.pathname += '.html';
    if (alias.pathname !== path) old = await cache.match(alias, {ignoreSearch:true});
  }
  if (nav && old?.redirected) {
    // A redirected Response is invalid for a navigation in manual redirect mode.
    return new Response(old.body, {status:old.status, statusText:old.statusText, headers:old.headers});
  }
  return old;
}

async function networkFirst(request, key, timeout) {
  const nav = request.mode === 'navigate';
  let response;
  try {
    response = await fetch(request, {signal:AbortSignal.timeout(timeout)});
  } catch { /* Offline or timed out. */ }
  if (response?.type === 'opaqueredirect' || (response?.status >= 300 && response.status < 400)) return response;
  try {
    const cache = await caches.open(CACHE);
    if (response?.status === 404 || response?.status === 410) {
      await cache.delete(key);
    } else if (response?.ok || response?.type === 'opaque') {
      await cache.put(key, response.clone());
    } else if (!response || response.status >= 500) {
      const old = await cachedResponse(cache, key, nav);
      if (old) return old;
    }
  } catch { /* Restricted storage or a full cache must not break a live page. */ }
  return response || new Response('HELIOS: resource not cached', {status:503});
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const local = u.origin === ROOT.origin && u.pathname.startsWith(ROOT.pathname) && !u.pathname.includes('/stellarium-engine/');
  if (!local && !REMOTE.has(u.href)) return;
  const key = local && u.pathname === ROOT.pathname ? new URL('index.html', ROOT) : e.request;
  const archived = local && /\/data\/(jpl-reference\/|jpl-epochs\/|erfa-2050\.|gaia-bright\.)/.test(u.pathname);
  e.respondWith(networkFirst(e.request, key, archived ? 7000 : 12000));
});

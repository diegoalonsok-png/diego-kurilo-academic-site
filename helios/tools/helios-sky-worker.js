// helios-sky.org front: serves https://diego-kurilo-academic-site.pages.dev/helios/ at the
// domain root. HTML responses get their internal links rewritten to the final clean URLs
// (name.html -> name, index.html -> ./), so crawlers never follow a link that redirects.
const ORIGIN='https://diego-kurilo-academic-site.pages.dev';
const LOCAL=/^((?:\.{1,2}\/)*)((?:es\/)?)([A-Za-z0-9_-]+)\.html((?:[?#].*)?)$/;
const ABS=/^https:\/\/helios-sky\.org\/((?:es\/)?)([A-Za-z0-9_-]+)\.html((?:[?#].*)?)$/;
export function clean(href){
  if(!href) return href;
  let m=href.match(LOCAL);
  if(m){const [,up,es,name,rest]=m; if(name==='index') return (up+es||'./')+rest; return up+es+name+rest;}
  m=href.match(ABS);
  if(m){const [,es,name,rest]=m; return 'https://helios-sky.org/'+es+(name==='index'?'':name)+rest;}
  return href;
}
class Links{ element(el){ const h=el.getAttribute('href'); const c=clean(h); if(c!==h) el.setAttribute('href',c); } }
export default { async fetch(request) {
  const url = new URL(request.url);
  if (url.hostname === 'www.helios-sky.org' || url.protocol === 'http:') { url.hostname='helios-sky.org'; url.protocol='https:'; return Response.redirect(url.toString(), 301); }
  if (url.pathname === '/helios' || url.pathname.startsWith('/helios/')) { url.pathname = url.pathname.slice(7) || '/'; return Response.redirect(url.toString(), 301); }
  const target = ORIGIN + '/helios' + url.pathname + url.search;
  const res = await fetch(target, { method: request.method, headers: request.headers, body: ['GET','HEAD'].includes(request.method)?undefined:request.body, redirect: 'manual' });
  const h = new Headers(res.headers);
  const loc = h.get('Location');
  if (loc) { const l = new URL(loc, ORIGIN + '/helios' + url.pathname); if (l.origin === ORIGIN) { let p = l.pathname.startsWith('/helios/') ? l.pathname.slice(7) : (l.pathname==='/helios'?'/':l.pathname); h.set('Location', 'https://helios-sky.org' + p + l.search + l.hash); } }
  h.delete('x-robots-tag');
  const out = new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  if (res.status === 200 && (h.get('content-type')||'').includes('text/html')) return new HTMLRewriter().on('a[href]', new Links()).on('area[href]', new Links()).transform(out);
  return out;
} };

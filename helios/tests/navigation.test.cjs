'use strict';
const assert = require('node:assert/strict');
const {test} = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(require.resolve('../' + file), 'utf8');
const origin = 'https://helios-sky.org/';
function navigate(url, network, cached, quota = false) {
  const handlers = {};
  const self = {location:{href:origin+'sw.js'}, addEventListener:(k,fn)=>handlers[k]=fn};
  const cache = {match:async key => cached?.(key.url || key.href || key), put:async()=>{}, delete:async()=>{}};
  const caches = {open:async()=>{if (quota) throw Error('blocked');return cache}};
  vm.runInNewContext(read('sw.js'), {URL,Response,self,caches,AbortSignal,fetch:network});
  let pending;
  handlers.fetch({request:{url:origin+url, method:'GET', mode:'navigate'}, respondWith:p=>pending=p});
  return pending;
}
test('Cloudflare redirects bypass an existing, redirected precache entry on every HELIOS page', async()=>{
  const redirect = {type:'opaqueredirect',status:0,ok:false};
  const urls = read('urls.txt').trim().split(/\s+/).map(u=>new URL(u).pathname.slice(1)).filter(p=>p && !p.endsWith('/')).map(p=>p+'.html');
  assert.ok(urls.length > 60);
  for (const url of urls) {
    let cacheReads=0;
    const reply=await navigate(url+'?lang=en',async()=>redirect,()=>{cacheReads++;return {redirected:true}});
    assert.strictEqual(reply,redirect,url);
    assert.equal(cacheReads,0);
  }
});
test('An offline navigation can use the clean URL or the HTML key without a redirected response',async()=>{
  for (const file of ['cycles','sextant','roman-calendar','es/cycles']) {
    const r=await navigate(file,async()=>{throw Error('offline')},key=>key===origin+file+'.html' ?
      {redirected:true,body:'Offline content',status:200,headers:{'Content-Type':'text/html'}} : undefined);
    assert.equal(r.redirected,false);
    assert.equal(await r.text(),'Offline content');
  }
});
test('Storage failures do not mask successful network responses or missing pages', async()=>{
  for(const status of [200,404,410]) {
    const live = new Response('network',{status});
    assert.strictEqual(await navigate('cycles',async()=>live,()=>new Response('old'),true),live);
    assert.strictEqual(await navigate('cycles',async()=>live,()=>new Response('old')),live);
  }
});
test('Spanish URLs preserve parameters and fragments on both hosts without loops',()=>{
  for (const base of [origin,'https://diegoalonsok-png.github.io/diego-kurilo-academic-site/helios/']) {
    for (const file of ['cycles','roman-calendar.html','']) {
      const address=base+file+'?lang=es&date=2000-01-01#clock';
      let to;
      const context={location:{href:address,replace:u=>to=u},window:{},document:{documentElement:{},addEventListener(){}},navigator:{}, URL,URLSearchParams:class extends URLSearchParams{}};
      vm.runInNewContext(read('helios-lang.js'),context);
      assert.equal(to,base+'es/'+file+'?date=2000-01-01#clock');
      context.location.href=to;
      to=null;
      vm.runInNewContext(read('helios-lang.js'),context);
      assert.equal(to,null);
      assert.equal(context.window.HeliosLanguage,'es');
    }
  }
});
test('The GitHub Pages copy sends every page to the same final URL on helios-sky.org',()=>{
  const cases=[['/diego-kurilo-academic-site/helios/','',''],['/diego-kurilo-academic-site/helios/index.html','',''],
    ['/diego-kurilo-academic-site/helios/roman-calendar.html','roman-calendar','?date=-0584-05-22#simpleComparison'],
    ['/diego-kurilo-academic-site/helios/es/','es/',''],['/diego-kurilo-academic-site/helios/es/cycles.html','es/cycles','?lang=es'],
    ['/diego-kurilo-academic-site/helios/nucleogenesis/','nucleogenesis/','']];
  for (const [path,tail,extra] of cases) {
    const search=extra.split('#')[0], hash=extra.includes('#')?'#'+extra.split('#')[1]:'';
    let to=null;
    const context={location:{href:'https://diegoalonsok-png.github.io'+path+extra,hostname:'diegoalonsok-png.github.io',pathname:path,search,hash,replace:u=>to=u},
      window:{},document:{documentElement:{},addEventListener(){}},navigator:{},URL,URLSearchParams:class extends URLSearchParams{}};
    vm.runInNewContext(read('helios-lang.js'),context);
    assert.equal(to,'https://helios-sky.org/'+tail+search+hash,path);
  }
  let to=null;
  const live={location:{href:'https://helios-sky.org/cycles',hostname:'helios-sky.org',pathname:'/cycles',search:'',hash:'',replace:u=>to=u},
    window:{},document:{documentElement:{},addEventListener(){}},navigator:{},URL,URLSearchParams:class extends URLSearchParams{}};
  vm.runInNewContext(read('helios-lang.js'),live);
  assert.equal(to,null);
});

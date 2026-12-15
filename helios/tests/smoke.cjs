const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = process.env.HELIOS_URL || 'http://127.0.0.1:8765/helios/';
(async () => {
  const browser = await chromium.launch({headless:true});
  const report = [];
  async function test(name, fn) {
    try { await fn(); report.push({name,status:'PASS'}); }
    catch(e) { report.push({name,status:'FAIL',error:String(e)}); }
  }
  for(const width of [1440,390]) for(const lang of ['es','en']) {
    const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'});
    const page=await context.newPage();
    const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    const tag=lang+' '+width;
    const check=async(name,fn)=>test(tag+' '+name,fn);
    try {
      await page.goto(root+'?lang='+lang,{waitUntil:'domcontentloaded',timeout:30000});
      await check('engine and ephemerides',async()=>{await page.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0,{timeout:20000});assert.equal(await page.locator('html').getAttribute('lang'),lang)});
      await check('quick guide opens and closes',async()=>{await page.locator('#uxGuide').click();assert(await page.locator('#uxTour').isVisible());await page.locator('#uxCloseGuide').click();assert(!(await page.locator('#uxTour').isVisible()))});
      await check('date step and now',async()=>{await page.locator('#now').click();const a=await page.locator('#date').inputValue();await page.locator('#next').click();assert.notEqual(await page.locator('#date').inputValue(),a);await page.locator('#back').click();assert.equal(await page.locator('#date').inputValue(),a)});
      await check('projection controls',async()=>{for(const m of ['sky','ground','solar','orbit3d','equatorial']){const b=page.locator('[data-mode="'+m+'"]');await b.click();assert.equal(await b.getAttribute('aria-pressed'),'true');}await page.locator('[data-mode="orbit3d"]').click();await page.locator('#camTop').click();assert.equal(await page.locator('#camProjection').inputValue(),'orthographic');await page.locator('#camSide').click();await page.locator('#camReset').click();await page.locator('#camCloser').click();await page.locator('#camFarther').click();});
      await check('orbit controls do not overlap',async()=>{const overlap=await page.locator('#cameraControls').evaluate(e=>{const a=[...e.querySelectorAll('.row > button,.row > label')].map(n=>({n:n.textContent.trim(),r:n.getBoundingClientRect()})).filter(x=>x.r.width&&x.r.height);const result=[];for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j];if(Math.min(p.r.right,q.r.right)-Math.max(p.r.left,q.r.left)>2&&Math.min(p.r.bottom,q.r.bottom)-Math.max(p.r.top,q.r.top)>2)result.push([p.n,q.n])}return result});assert.deepEqual(overlap,[])});
      await check('CSV and JSON downloads',async()=>{for(const id of ['camExport','csv','stateJSON']){const download=page.waitForEvent('download',{timeout:15000});await page.locator('#'+id).click();assert((await download).suggestedFilename())}});
      await check('instrument search',async()=>{await page.locator('#quickInstrumentSearch').fill('Gaia');await page.locator('#quickInstrumentGo').click();assert(await page.locator('#directoryDisclosure').evaluate(e=>e.open));assert(await page.locator('#directoryGrid a[href*="stellar.html"]').isVisible());await page.locator('#moduleSearch').fill('zzzzzz_no_match');assert(await page.locator('#directoryEmpty').isVisible());await page.locator('#moduleSearch').fill('')});
      await check('immersive mode',async()=>{await page.locator('#immersiveOpen').click();assert(await page.locator('#planetExit').isVisible());await page.locator('#planetZoomIn').click();await page.locator('#planetZoomOut').click();await page.locator('#planetExit').click();assert(!(await page.locator('#planetExit').isVisible()))});
      await check('no uncaught JS exceptions',async()=>assert.deepEqual(errors,[]));
    } catch(e){report.push({name:tag+' load',status:'FAIL',error:String(e)})}
    await context.close();
  }
  const sitemap=fs.readFileSync('helios/sitemap.xml','utf8');
  const links=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  for(const link of links) await test('sitemap '+new URL(link).pathname,async()=>{
    const target=new URL(link.split('/helios/')[1]||'',root);
    const res=await fetch(target);assert.equal(res.status,200);
    const html=await res.text(),head=html.split(/<\/head>/i)[0];
    assert.match(head,/<title>[^<]+<\/title>/i,'Missing title');
    assert.match(head,/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i,'Missing description');
    const canonical=[...head.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/gi)];
    assert.equal(canonical.length,1,'Expected one canonical');
    assert.equal(canonical[0][1],link,'Canonical does not match sitemap');
    assert(!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(head),'Unexpected noindex');
  });
  const extra=await browser.newPage();
  await test('radio calculator hydrogen line',async()=>{
    await extra.goto(new URL('radio.html',root).href);
    await extra.locator('#hydrogen').click();
    assert.match(await extra.locator('#result').innerText(),/0\.211/);
    await extra.locator('#freq').fill('300');
    await extra.locator('#radioForm button[type=submit]').click();
    assert.match(await extra.locator('#result').innerText(),/0\.999/);
  });
  await test('airport lookup and no-results state',async()=>{
    await extra.goto(new URL('traffic.html',root).href);
    assert.match(await extra.locator('#results').innerText(),/EZE.*SAEZ/);
    await extra.locator('#airportQuery').fill('LHR');
    await extra.locator('#airportForm button[type=submit]').click();
    assert.match(await extra.locator('#results').innerText(),/Heathrow/);
    await extra.locator('#airportQuery').fill('zzzz_no_match');
    await extra.locator('#airportForm button[type=submit]').click();
    assert.match(await extra.locator('#results').innerText(),/Sin coincidencias/);
  });
  await extra.close();
  await browser.close();
  fs.writeFileSync('helios-smoke-results.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));if(report.some(x=>x.status==='FAIL'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});

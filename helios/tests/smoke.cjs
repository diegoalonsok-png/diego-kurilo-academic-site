const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const root = process.env.HELIOS_URL || 'http://127.0.0.1:8765/helios/';
async function checkSpanishLessons(page) {
  const ids = await page.locator('.lessons article').evaluateAll(items=>items.map(el=>el.id));
  assert.deepEqual(ids,[1,2,3,4,5,6,7,8,9,10,21,22].map(n=>'lab-'+String(n).padStart(2,'0')));
}
(async () => {
  const browser = await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}:{})});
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
      await page.goto(root+(lang==='es'?'es/':'')+'planetario.html',{waitUntil:'domcontentloaded',timeout:30000});
      await check('engine and ephemerides',async()=>{await page.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0,{timeout:20000});assert.equal(await page.locator('html').getAttribute('lang'),lang)});
      await check('Jupiter figure, labels and responsive controls',async()=>{
        const layout=await page.evaluate(()=>{
          const figure=document.getElementById('heroJupiterPortrait');
          const bounds=figure.getBoundingClientRect();
          const sizes=Array.from(figure.querySelectorAll('.hero-moon'),x=>x.getBoundingClientRect().width);
          return {width:bounds.width,moons:sizes,overflow:document.documentElement.scrollWidth-innerWidth,
            controls:[...document.querySelectorAll('.controls>div')].map(x=>x.getBoundingClientRect().right)};
        });
        assert.ok(layout.width>200,JSON.stringify(layout));
        assert.ok(layout.overflow<=1,JSON.stringify(layout));
        assert.ok(layout.controls.every(x=>x<=width+1),JSON.stringify(layout));
        // External moon photos are optional on a disconnected runner.
        assert.equal(layout.moons.length,4);
      });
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
  await test('discovery inventory matches canonical sitemap',async()=>{
    const urls=fs.readFileSync('helios/urls.txt','utf8').trim().split(/\s+/);
    assert.equal(new Set(urls).size,urls.length,'Duplicate discovery URL');
    assert.deepEqual([...urls].sort(),[...links].sort());
    const mainSitemap=fs.readFileSync('sitemap.xml','utf8');
    const siteLinks=[...mainSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).filter(u=>u.includes('/helios/')).map(u=>('https://helios-sky.org/'+u.split('/helios/')[1]).replace(/\.html$/,''));
    // The academic site's root sitemap must not submit copies of HELIOS.
    assert.deepEqual(siteLinks,[]);
    assert.ok(links.every(u=>new URL(u).origin==='https://helios-sky.org'));
  });
  for(const link of links) await test('sitemap '+new URL(link).pathname,async()=>{
    const path=new URL(link).pathname.slice(1);
    const target=new URL(path && !path.endsWith('/') ? path+'.html' : path,root);
    const res=await fetch(target);assert.equal(res.status,200);
    const html=await res.text(),head=html.split(/<\/head>/i)[0];
    assert.match(head,/<title>[^<]+<\/title>/i,'Missing title');
    assert.match(head,/<meta\b[^>]*name=["']description["'][^>]*content=["'][^"']+["']/i,'Missing description');
    const canonical=[...head.matchAll(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/gi)];
    assert.equal(canonical.length,1,'Expected one canonical');
    assert.equal(canonical[0][1],link,'Canonical does not match sitemap');
    assert(!/<meta\b[^>]*name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(head),'Unexpected noindex');
  });
  for(const [lang,width] of [['es',390],['en',1440]]) {
    const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'});
    const page=await context.newPage(),errors=[];
    page.setDefaultTimeout(12000);
    page.on('pageerror',err=>errors.push(String(err)));
    const label=lang+' '+width+' ';
    const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
    await test(label+'Vitruvius IX–X, linked instruments and drawing exports',async()=>{
      const pre=lang==='es'?'es/':'';
      await page.goto(root+pre+'vitruvius.html',{waitUntil:'domcontentloaded'});
      await page.locator('#dial path').first().waitFor({state:'attached'});
      assert.equal(await page.locator('#types tr').count(),14);
      assert.equal(await page.locator('#annus [data-station]').count(),12);
      await page.locator('#experiment [data-season="0"]').click();
      assert.equal(await page.locator('#daylight').textContent(),'12:00');
      assert.match(await page.locator('#hour-length').innerText(),/^60[.,]0 min$/);
      assert.equal(await page.locator('#plan-rows tr').count(),2);
      assert.match(await page.locator('#plan-rows tr').nth(0).innerText(),/1[,.]333 m/);
      assert.match(await page.locator('#plan-rows tr').nth(1).innerText(),/180[,.]00°/);
      await page.locator('#site-lat').fill('91');
      assert(await page.locator('#site-dxf').isDisabled());
      assert.equal(await page.locator('#plan-rows tr').count(),0);
      await page.locator('#site-ba').click();
      for(const ext of ['csv','dxf']){
        const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#site-'+ext).click()]);
        const data=fs.readFileSync(await dl.path(),'utf8');
        assert.ok(!/NaN|Infinity|null/.test(data));
        if(ext==='csv')assert.equal(data.trim().split(/\r?\n/).length,97);
        else assert.equal((data.match(/\bLINE\b/g)||[]).length,3);
      }
      await page.locator('#site-height').fill('3.2');
      const compare=await page.locator('#site-share').getAttribute('href');
      await page.goto(compare,{waitUntil:'domcontentloaded'});
      assert.equal(await page.locator('#site-height').inputValue(),'3.2');
      assert.equal(await page.locator('#site-lat').inputValue(),'-34.6037');
      assert.equal(await page.locator('#daylight').innerText(),'12:00');
      await page.locator('#city').selectOption('4');
      for(const mode of ['section','compass','bowl']){
        await page.locator('[data-view="'+mode+'"]').click();
        assert(await page.locator('#note-'+mode).isVisible());
        await fits();
      }
      await page.locator('[data-station="9"]').click();
      assert.equal(await page.locator('#wheel-day').inputValue(),'275');
      const before=await page.locator('#valves').textContent();
      await page.locator('#reverse').click();
      assert.notEqual(before,await page.locator('#valves').textContent());
      await page.locator('#filter').fill('conarachne');
      assert.equal(await page.locator('#types tr:visible').count(),1);
      for(const ext of ['svg','csv','dxf']){
        const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#'+ext).click()]);
        const data=fs.readFileSync(await dl.path(),'utf8');
        assert.ok(dl.suggestedFilename().endsWith('.'+ext));
        assert.ok(!/NaN|Infinity/.test(data));
        if(ext==='csv')assert.equal(data.trim().split(/\r?\n/).length,366);
        if(ext==='dxf')assert.equal((data.match(/\bPOLYLINE\b/g)||[]).length,16);
        if(ext==='svg')assert.match(data,/<svg/);
      }
      await fits();
    });
    await test(label+'Sextant practice, correction, solver and clean manual entry', async()=>{
      const pre=lang==='es'?'es/':'';
      await page.goto(root+pre+'sextant.html',{waitUntil:'domcontentloaded'});
      assert.match(await page.locator('h1').innerText(),lang==='es'?/Sextante histórico/:/Historical sextant/);
      await page.locator('#utc').fill('2026-12-19T02:00');
      await page.locator('#apply').click();
      for(let n=1;n<=2;n++){
        await page.locator('#prepare').click();
        assert.match(await page.locator('#align').textContent(),lang==='es'?/Reflejo en el horizonte/:/Reflection on the horizon/);
        await page.locator('#observe').click();
        assert.equal(await page.locator('#log tr').count(),n);
      }
      await page.locator('#fixSolve').click();
      const fix=await page.locator('#fixData b').allTextContents();
      assert.equal(fix.length,4);
      assert.ok(Math.abs(parseFloat(fix[0])+35)<.001);
      assert.ok(Math.abs(parseFloat(fix[1])+50)<.001);
      const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
      const data=fs.readFileSync(await dl.path(),'utf8');
      assert.ok(data.includes('eye_m') && data.includes('index_arcmin'));
      assert.equal(data.trim().split('\n').length,3);
      await page.locator('#obsMode').selectOption('manual');
      assert.equal(await page.locator('#fixData b').count(),0);
      assert.equal(await page.locator('#arcNum').inputValue(),'');
      assert(await page.locator('#observe').isDisabled());
      await page.locator('#arcNum').fill('0');
      assert(await page.locator('#observe').isDisabled());
      await page.locator('#clear').click();
      assert(await page.locator('#export').isDisabled());
      await fits();
    });
    await test(label+'Horizons archive, selected body and exports',async()=>{
      await page.goto(root+'science.html?lang='+lang+'&target=699',{waitUntil:'domcontentloaded'});
      await page.locator('#archiveResults').waitFor();
      assert.equal(await page.locator('#referenceRows tr').count(),10);
      assert.equal(await page.locator('#epochRows tr').count(),10);
      assert.match(await page.locator('#chosen').innerText(),/699/);
      assert.match(await page.locator('#worst').innerText(),/1950-01-01/);
      await fits();
      await page.locator('#referenceRows button[value="499"]').click();
      assert.match(await page.locator('#chosen').innerText(),/499/);
      await page.locator('#sample').selectOption('daily');
      await page.waitForFunction(()=>document.querySelectorAll('#epochRows tr').length===8);
      for(const [id,check] of [['vectorsCSV',s=>assert.equal(s.trim().split(/\r?\n/).length,81)],
        ['archiveJSON',s=>assert.equal(JSON.parse(s).bodies.length,10)]]){
        const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);
        check(fs.readFileSync(await dl.path(),'utf8'));
      }
    });
    await test(label+'manual comparison and invalidation',async()=>{
      const sample=JSON.parse(fs.readFileSync('helios/data/jpl-epochs/499.json','utf8'));
      await page.locator('#raw').fill(sample.raw);
      await page.locator('#run').click();
      assert.equal(await page.locator('#rows tr').count(),10);
      assert(await page.locator('#export').isEnabled());
      await page.locator('#raw').fill('invalid');
      assert(await page.locator('#export').isDisabled());
      await page.locator('#run').click();
      assert.equal(await page.locator('#rows tr').count(),0);
    });
    await test(label+'ERFA, Gaia ID and epoch',async()=>{
      await page.locator('#stellarRun').click();
      await page.locator('#stellarResults').waitFor();
      assert.equal(await page.locator('#starRows tr').count(),5);
      await fits();
      const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#starsCSV').click()]);
      assert.equal(fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/).length,7658);
      await page.locator('#starRows a').first().click();
      await page.locator('#rows tr').first().waitFor();
      assert.equal(await page.locator('#epoch').inputValue(),'2050');
      assert.equal(await page.locator('#search').inputValue(),'4034171629042489088');
      assert.equal(await page.locator('#rows tr').count(),1);
      await fits();
    });
    await test(label+'Herodotus, dynamical time and calendars',async()=>{
      await page.goto(root+'methodology.html?lang='+lang+'#thales',{waitUntil:'domcontentloaded'});
      await page.locator('#thalesRun').click();
      await page.locator('#thalesOutput').filter({hasText:'NASA'}).waitFor();
      assert.match(await page.locator('#thalesOutput').innerText(),/19:29:57 TT.*\+67 s.*18:43:55 TT, −2695 s/);
      await fits();
      await page.locator('#thales a[href*="roman-calendar"]').click();
      await page.locator('#year').waitFor();
      assert.equal(await page.locator('#year').inputValue(),'585');
      assert.equal(await page.locator('#era').inputValue(),'bce');
      assert.equal(await page.locator('#day').inputValue(),'22');
      assert.match(await page.locator('#simpleComparison').innerText(),/28/);
    });
    await test(label+'nucleogenesis, neutron ratios, ions and pinned reference',()=>require('./neutron-balance-browser.cjs')(page,root,lang));
    await test(label+'no lab exceptions',async()=>assert.deepEqual(errors,[]));
    await context.close();
  }
  const extra=await browser.newPage();
  await test('radio calculator hydrogen line',async()=>{
    await extra.goto(new URL('radio.html',root).href);
    await extra.locator('#hydrogen').click();
    assert.match(await extra.locator('#result').innerText(),/0\.211/);
    await extra.locator('#freq').fill('300');
    await extra.locator('#radioForm button[type=submit]').click();
    assert.match(await extra.locator('#result').innerText(),/0\.999/);
  });
  await test('astrophysics focus and retired transport instruments',async()=>{
    await extra.goto(new URL('traffic.html',root).href);
    assert.match(await extra.locator('meta[name="robots"]').getAttribute('content'),/noindex/);
    assert.equal(await extra.locator('#airportForm').count(),0);
    await extra.goto(root);
    assert.equal(await extra.locator('a[href*="traffic.html"]').count(),0);
    await extra.goto(new URL('sextant.html',root).href);
    assert.equal(await extra.locator('#gpsStart,#route,#marineMap,#passage').count(),0);
    assert.ok(await extra.locator('#body option').count()>5);
    assert.match(await extra.locator('#astroData').innerText(),/Computed altitude Hc/);
    await extra.locator('#center').click();
    await extra.goto(new URL('labs.html',root).href);
    assert.equal(await extra.locator('#climate,#labCatalogue a[href="#deep"]').count(),0);
  });
  await test('thermal lab, bilingual exercise and CSV',async()=>{
    await extra.goto(new URL('labs.html?lang=es#thermal',root).href);
    await extra.locator('#thermalRows tr').first().waitFor();
    assert.equal(await extra.locator('#thermalRows tr').count(),2);
    assert.match(await extra.locator('#thermalHeading').innerText(),/Radiación térmica/);
    await extra.locator('#thermalA').fill('6000');
    assert(await extra.locator('#thermalExport').isDisabled());
    await extra.locator('#thermalCalculate').click();
    const peakA=Number(await extra.locator('#thermalRows tr').nth(0).locator('td').nth(1).innerText());
    const peakB=Number(await extra.locator('#thermalRows tr').nth(1).locator('td').nth(1).innerText());
    assert.ok(Math.abs(peakB/peakA-2)<.001);
    const fluxA=Number(await extra.locator('#thermalRows tr').nth(0).locator('td').nth(2).innerText());
    const fluxB=Number(await extra.locator('#thermalRows tr').nth(1).locator('td').nth(2).innerText());
    assert.ok(Math.abs(fluxA/fluxB-16)<.01);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#thermalExport').click()]);
    const csv=fs.readFileSync(await dl.path(),'utf8');
    assert.equal(csv.trim().split(/\r?\n/).length,602);
    assert.match(csv,/6000K_A/);
    await extra.locator('#thermalA').fill('0');
    await extra.locator('#thermalCalculate').click();
    assert(await extra.locator('#thermalExport').isDisabled());
    assert.equal(await extra.locator('#thermalRows tr').count(),0);
    await extra.goto(new URL('labs.html#thermal',root).href);
    assert.match(await extra.locator('#thermalHeading').innerText(),/Thermal radiation/);
  });
  await test('cosmology laboratory, distance duality and CSV',async()=>{
    await extra.goto(new URL('labs.html?lang=es#cosmology',root).href);
    await extra.locator('#cosmoRows tr').first().waitFor();
    assert.match(await extra.locator('#cosmoTitle').innerText(),/Cosmología/);
    const val=async k=>Number(await extra.locator('#cosmoRows tr[data-quantity="'+k+'"] td').nth(1).innerText());
    assert.ok(Math.abs(await val('dc')-3303.82881)<.001);
    assert.ok(Math.abs(await val('dl')/await val('da')-4)<1e-6);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#cosmoExport').click()]);
    assert.equal(fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/).length,102);
    await extra.locator('#cosmoZ').fill('0');
    assert(await extra.locator('#cosmoExport').isDisabled());
    await extra.locator('#cosmoRun').click();
    assert.equal(await val('dc'),0);
    assert.equal(await extra.locator('#cosmoRows tr[data-quantity="mu"] td').nth(1).innerText(),'—');
    await extra.locator('#cosmoM').fill('2');
    await extra.locator('#cosmoRun').click();
    assert(await extra.locator('#cosmoExport').isDisabled());
    assert.equal(await extra.locator('#cosmoRows tr').count(),0);
    await extra.goto(new URL('teaching.html?lang=es',root).href);
    await checkSpanishLessons(extra);
    assert.match(await extra.locator('#lab-08').innerText(),/Cosmología/);
  });
  await test('scientific data integrity: missing CAD distance and imported filters',async()=>{
    await extra.goto(new URL('labs.html',root).href);
    const fixture={fields:['des','cd','dist','v_rel'],data:[['Test A','2026-Dec-16',null,12],['Test B','2026-Dec-16','0.1',15]]};
    await extra.locator('#neoFile').setInputFiles({name:'synthetic-cad.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
    await extra.locator('#neoRows tr').first().waitFor();
    const first=extra.locator('#neoRows tr').first().locator('td');
    assert.equal(await first.nth(2).innerText(),'—');
    assert.equal(await first.nth(3).innerText(),'—');
    assert.match(await extra.locator('#neoStatus').innerText(),/imported interval and filters unverified/);
    assert.doesNotMatch(await extra.locator('#neoStatus').innerText(),/query up to 0\.05/);
    await extra.locator('#neoDays').selectOption('7');
    assert.equal(await extra.locator('#neoRows tr').count(),0);
    await extra.locator('#exoFile').setInputFiles({name:'synthetic-tap.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify([{pl_name:'Synthetic test',pl_rade:null}]))});
    await extra.locator('#exoRows tr').first().waitFor();
    await extra.locator('#exoQuery').fill('TRAPPIST');
    assert.equal(await extra.locator('#exoRows tr').count(),0);
    await extra.locator('#sunLat').fill('0');
    assert.match(await extra.locator('#sunResult').innerText(),/not applicable/);
  });
  await test('solar extrema cleared when selected interval lacks observations',async()=>{
    await extra.route('**/observed-solar-cycle-indices.json',route=>route.fulfill({json:[{time_tag:'2000-01',smoothed_ssn:100}]}));
    await extra.route('**/predicted-solar-cycle.json',route=>route.fulfill({json:[{time_tag:'2027-01',predicted_ssn:50}]}));
    await extra.goto(new URL('solar.html',root).href);
    await extra.locator('#range').selectOption('1996');
    await extra.waitForFunction(()=>document.getElementById('extrema').textContent.includes('100.0'));
    await extra.locator('#range').selectOption('2019');
    assert.match(await extra.locator('#extrema').innerText(),/Observed extrema unavailable/);
    await extra.unroute('**/observed-solar-cycle-indices.json');
    await extra.unroute('**/predicted-solar-cycle.json');
  });
  await test('ICS 2026 geological boundaries and nominal age labels',async()=>{
    await extra.goto(new URL('labs.html',root).href);
    const age=async(n,label)=>{await extra.locator('#deepTime').evaluate((e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));},String(n));assert.match(await extra.locator('#deepAge').innerText(),label);};
    await age(4020,/Archean/);await age(4040,/Hadean/);await age(4031,/Archean/);
    assert.match(await extra.locator('#deepText').innerText(),/4031 ± 3 Ma/);
    await age(539,/Proterozoic/);await age(538,/Palaeozoic/);await age(252,/Palaeozoic/);await age(251,/Mesozoic/);await age(66,/Cenozoic/);await age(0,/Cenozoic/);
  });
  await test('radiation rejects blank values and clears obsolete query',async()=>{
    await extra.goto(new URL('radiation.html',root).href);
    const base={latitude:-34.6,longitude:-58.38,captured_at:new Date(Date.now()-3600000).toISOString(),unit:'usv/h',device_id:'synthetic-test'};
    const readings=[{...base,value:0.15},{...base,value:''},{...base,value:' '},{...base,value:false},{...base,value:null},{...base,value:0}];
    await extra.locator('#file').setInputFiles({name:'synthetic-radiation.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(readings))});
    await extra.waitForFunction(()=>document.querySelectorAll('#rows tr').length===2);
    assert(await extra.locator('#export').isEnabled());
    await extra.locator('#radius').selectOption('10');
    assert.equal(await extra.locator('#rows tr').count(),0);
    assert(await extra.locator('#export').isDisabled());
  });
  await test('academic laboratory directory, filtering and responsive layout',async()=>{
    for(const width of [1440,390]){
      await extra.setViewportSize({width,height:900});
      await extra.goto(new URL('labs.html?lang=es',root).href);
      await extra.locator('#labCount').waitFor();
      assert.match(await extra.locator('#labCount').innerText(),/23 \/ 23/);
      await extra.locator('#labFilter').selectOption('model');
      assert.equal(await extra.locator('#labCatalogue a:visible').count(),14);
      await extra.locator('#labSearch').fill('Planck');
      assert.equal(await extra.locator('#labCatalogue a:visible').count(),1);
      assert.match(await extra.locator('#labCatalogue a:visible').innerText(),/Radiación térmica/);
      await extra.locator('#labSearch').fill('no_such_instrument');
      assert.equal(await extra.locator('#labCatalogue a:visible').count(),0);
      assert.match(await extra.locator('#labCount').innerText(),/Sin coincidencias/);
      await extra.locator('#labSearch').fill('');
      await extra.locator('#labFilter').selectOption('all');
      assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'lab page overflow');
      await extra.goto(new URL('labs.html',root).href);
      assert.match(await extra.locator('.academic-hero h1').innerText(),/Scientific laboratories/);
      assert.match(await extra.locator('#labCount').innerText(),/23 \/ 23/);
      await extra.goto(new URL('teaching.html?lang=es',root).href);
      await checkSpanishLessons(extra);
      assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'teaching page overflow');
    }
  });
  await test('academic citation revisions and validation register',async()=>{
    await extra.goto(new URL('academic-standards.html?lang=es',root).href);
    const register=await extra.locator('#validation-register tbody tr td:first-child a').evaluateAll(links=>links.map(a=>a.pathname.split('/').pop().replace(/(?:\.html)?$/,'.html')+a.hash));
    for(const target of ['science.html','stellar.html','labs.html#thermal','labs.html#cosmology','labs.html#gravity','solar.html',
      'observation-planner.html','historical.html','egyptian-events.html','egyptian-events.html#lunar',
      'egyptian-events.html#double-dates','pharaohs.html','sothic-dating.html'])
      assert.ok(register.includes(target),'Missing validation entry: '+target);
    assert.match(await extra.locator('#validation-register').innerText(),/Horizons/i);
    await extra.locator('#resource').selectOption('labs.html#thermal');
    await extra.locator('#format').selectOption('BibTeX');
    assert.match(await extra.locator('#citation').inputValue(),/labs\.html#thermal/);
    await extra.locator('#citationCommit').fill('bad');
    assert(await extra.locator('#citeDownload').isDisabled());
    assert.equal(await extra.locator('#citation').inputValue(),'');
    const rev='1f3c7ad84fc463bf0d4a910d51a8c0b95953915b';
    await extra.locator('#citationCommit').fill(rev);
    assert(await extra.locator('#citeDownload').isEnabled());
    assert.match(await extra.locator('#citation').inputValue(),new RegExp(rev));
    assert.match(await extra.locator('#citationSource').getAttribute('href'),/blob\/[a-f0-9]{40}\/helios\/labs\.html$/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#citeDownload').click()]);
    assert.match(fs.readFileSync(await dl.path(),'utf8'),new RegExp(rev));
  });
  await test('historical sky clears invalid dates and retains source provenance',async()=>{
    await extra.goto(new URL('historical.html?lang=en&person=3&event=scenario',root).href);
    await extra.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0);
    assert.match(await extra.locator('#cultureSource').getAttribute('href'),/cdli\.earth\/artifacts\/479385/);
    assert.match(await extra.locator('#epoch').innerText(),/ΔT .* s/);
    await extra.locator('#day').fill('2026-02-30');
    await extra.locator('#apply').click();
    assert.equal(await extra.locator('#rows tr').count(),0);
    assert.equal(await extra.locator('#comparisonRows tr').count(),0);
    assert.match(await extra.locator('#scene').innerText(),/No valid calculation/);
    await extra.locator('#day').fill('2026-02-28');
    await extra.locator('#apply').click();
    assert.ok(await extra.locator('#rows tr').count()>0);
  });
  await test('international coordinates, hemispheres and transfer to Sky 360',async()=>{
    const stamp='2026-03-20T12:00:00.000Z';
    await extra.goto(new URL('planetario.html?date='+encodeURIComponent(stamp),root).href);
    await extra.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0);
    const links=async()=>new URL(await extra.locator('a.hero-sky').getAttribute('href'));
    for(const [entry,lat,lon] of [['51.5074, -0.1278',51.5074,-.1278],['33° 52′ 8″ S, 151° 12′ 33″ E',-(33+52/60+8/3600),151+12/60+33/3600],['0, 0',0,0]]){
      await extra.locator('#coordinateQuery').evaluate((e,v)=>{for(let p=e.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;e.value=v;},entry);
      await extra.locator('#coordinateGo').click();
      await extra.waitForFunction(([lat,lon])=>{const u=new URL(document.querySelector('a.hero-sky').href);return Math.abs(+u.searchParams.get('lat')-lat)<1e-8&&Math.abs(+u.searchParams.get('lon')-lon)<1e-8;},[lat,lon]);
      const u=await links();assert.equal(u.searchParams.get('date'),stamp);
    }
    await extra.locator('#coordinateQuery').fill('91, 200');await extra.locator('#coordinateGo').click();
    assert.match(await extra.locator('#coordinateStatus').innerText(),/Invalid coordinates/);
    assert.equal((await links()).searchParams.get('lat'),'0');
    await extra.goto(new URL('planetario.html?obs=paranal&date='+encodeURIComponent(stamp),root).href);
    await extra.waitForFunction(()=>new URL(document.querySelector('a.hero-sky').href).searchParams.get('height')==='2637');
    const u=await links();assert.ok(Math.abs(+u.searchParams.get('lat')+24.63)<.1);
    await extra.goto(u.href);
    await extra.waitForFunction(()=>document.getElementById('place').dataset.sunAltitude);
    // The first frame can precede the asynchronous DE441 century load.
    await extra.waitForFunction(stamp=>{
      const time=window.Astronomy.MakeTime(new Date(stamp));
      return window.HeliosDE441.ready(time.tt+2451545);
    },stamp);
    const d=await extra.locator('#place').evaluate(e=>({...e.dataset}));
    assert.equal(d.epoch,stamp);assert.equal(+d.latitude,+u.searchParams.get('lat'));assert.equal(+d.longitude,+u.searchParams.get('lon'));
    const expected=await extra.evaluate(({stamp,lat,lon,height})=>{
      const A=window.Astronomy,o=new A.Observer(lat,lon,height),t=new Date(stamp);
      const base=A.Equator('Sun',t,o,true,true);
      const corrected=window.HeliosDE441.correctOfDate(A,'Sun',A.MakeTime(t),base.vec);
      const e=A.EquatorFromVector(corrected);
      return A.Horizon(t,o,e.ra,e.dec).altitude;
    },{stamp,lat:+u.searchParams.get('lat'),lon:+u.searchParams.get('lon'),height:2637});
    assert.ok(Math.abs(+d.sunAltitude-expected)<1e-8);
    assert.equal(await extra.locator('#speed').inputValue(),'0');
  });
  await test('historical observer epoch is preserved in Sky 360',async()=>{
    await extra.goto(new URL('historical.html?lang=en&person=6&event=scenario&hour=20:00',root).href);
    await extra.waitForFunction(()=>document.querySelectorAll('#rows tr').length>0);
    const u=new URL(await extra.locator('#historicalSky360').getAttribute('href'));
    assert.equal(+u.searchParams.get('lat'),27.647);assert.equal(+u.searchParams.get('lon'),30.897);
    const local=new Date(Date.parse(u.searchParams.get('date'))+30.897*240000);
    assert.equal(local.getUTCFullYear(),-1349);assert.equal(local.getUTCHours(),20);
    await extra.goto(u.href);
    await extra.waitForFunction(()=>document.getElementById('place').dataset.sunAltitude);
    assert.equal(await extra.locator('#place').getAttribute('data-epoch'),u.searchParams.get('date'));
    assert.equal(await extra.locator('#speed').inputValue(),'0');
  });
  await test('irregular light curves and candidate period reproducibility',async()=>{
    await extra.goto(new URL('labs.html?lang=en#timeseries',root).href);
    await extra.locator('#tsDemo').click();await extra.locator('#tsRun').click();
    assert.match(await extra.locator('#tsResult').innerText(),/Candidate period = 2\.000000 d/);
    assert.match(await extra.locator('#tsStatus').innerText(),/Synthetic/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#tsPhaseExport').click()]);
    const csv=fs.readFileSync(await dl.path(),'utf8');assert.match(csv,/residual,provenance/);assert.match(csv,/synthetic/);assert.equal(csv.trim().split(/\r?\n/).length,91);
    await extra.locator('#tsMin').fill('5');assert(await extra.locator('#tsExport').isDisabled());await extra.locator('#tsRun').click();assert(await extra.locator('#tsPhaseExport').isDisabled());
    await extra.locator('#tsFile').setInputFiles({name:'invalid.csv',mimeType:'text/csv',buffer:Buffer.from('time,value\n0,1\n1,2\n2,\n3,4\n4,5')});
    await extra.waitForFunction(()=>document.getElementById('tsStatus').textContent.includes('Invalid numeric'));
    assert(await extra.locator('#tsRun').isDisabled());
  });
  await test('spectroscopy and telescope optics laboratory',async()=>{
    await extra.goto(new URL('labs.html?lang=en#spectroscopy',root).href);
    await extra.locator('#specRows tr').first().waitFor();
    assert.equal(await extra.locator('#specRows tr').count(),10);
    assert.ok(Math.abs(Number(await extra.locator('#specRows tr').first().locator('td').nth(3).innerText())-.219)<.002);
    await extra.locator('#specV').fill('-100');assert(await extra.locator('#specCSV').isDisabled());
    await extra.locator('#specRun').click();assert.ok(Number(await extra.locator('#specRows tr').first().locator('td').nth(3).innerText())<0);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#specCSV').click()]);
    assert.equal(fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/).length,11);
    const first=parseFloat(await extra.locator('#optRows tr').nth(1).locator('td').nth(1).innerText());
    await extra.locator('#optD').fill('2');await extra.locator('#optRun').click();
    const second=parseFloat(await extra.locator('#optRows tr').nth(1).locator('td').nth(1).innerText());
    assert.ok(Math.abs(first/second-2)<1e-5);
    await extra.locator('#optD').fill('0');await extra.locator('#optRun').click();
    assert.equal(await extra.locator('#optRows tr').count(),0);assert(await extra.locator('#optCSV').isDisabled());
  });
  await test('Gaia population analysis preserves missing photometry and export provenance',async()=>{
    await extra.goto(new URL('stellar.html?lang=en#population-analysis',root).href);
    const header='source_id,ra,dec,ref_epoch,pmra,pmdec,parallax,parallax_error,phot_g_mean_mag,phot_bp_mean_mag,phot_rp_mean_mag,ruwe';
    const csv=[header,'1,10,20,2016,100,0,100,1,5,6,4,1','2,20,30,2016,0,100,100,1,5,,4,1','3,30,40,2016,0,0,-1,1,8,9,7,1'].join('\n');
    await extra.locator('#file').setInputFiles({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
    await extra.waitForFunction(()=>document.getElementById('gaiaAnalysisStatus').textContent.includes('2/3'));
    assert.match(await extra.locator('#gaiaAnalysisStatus').innerText(),/BP\/RP: 1/);
    assert.equal(await extra.locator('#gaiaStats tr').count(),3);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#gaiaCSV').click()]);
    const data=fs.readFileSync(await dl.path(),'utf8');const [columns,first]=data.trim().split(/\r?\n/).map(line=>line.split(','));const record=Object.fromEntries(columns.map((k,i)=>[k,first[i]]));assert.equal(record.source_id,'1');assert.equal(Number(record.absolute_g_uncorrected_mag),5);assert.ok(Math.abs(Number(record.absolute_g_parallax_only_error_mag)-5/Math.LN10*.01)<1e-12);assert.equal(Number(record.vt_km_s),4.740470463);assert.match(data,/2,10,0\.1,,5/);assert.match(data,/User-imported CSV/);
    await extra.locator('#gaiaSNR').fill('4');assert(await extra.locator('#gaiaCSV').isDisabled());await extra.locator('#gaiaAnalyze').click();assert.equal(await extra.locator('#gaiaStats tr').count(),0);
    await extra.locator('#gaiaSNR').fill('10');await extra.locator('#gaiaAnalyze').click();
    await extra.locator('#gaiaPlotMode').selectOption('velocity');assert(await extra.locator('#gaiaCSV').isEnabled());
  });
  await test('transit candidate photometry and invalidation',async()=>{
    await extra.goto(new URL('labs.html?lang=en#transit',root).href);
    await extra.locator('#trDemo').click();await extra.locator('#trRun').click();
    assert.match(await extra.locator('#trResult').innerText(),/Candidate period = 2\.000000 d/);
    assert.match(await extra.locator('#trResult').innerText(),/Relative depth = 1\.0000%/);
    assert.match(await extra.locator('#trStatus').innerText(),/Synthetic/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#trExport').click()]);
    const data=fs.readFileSync(await dl.path(),'utf8');assert.match(data,/model_flux,residual,candidate_period_days/);assert.match(data,/synthetic/);assert.equal(data.trim().split(/\r?\n/).length,601);
    await extra.locator('#trMax').fill('20');assert(await extra.locator('#trExport').isDisabled());await extra.locator('#trRun').click();assert(await extra.locator('#trExport').isDisabled());
  });
  await test('advanced celestial and galactic dynamics instruments',async()=>{
    await extra.goto(new URL('labs.html?lang=en#cr3bp',root).href);
    await extra.locator('#crRows tr').first().waitFor();assert.equal(await extra.locator('#crRows tr').count(),5);
    assert.match(await extra.locator('#crStatus').innerText(),/Completed.*linearly stable/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#crCSV').click()]);
    assert.match(fs.readFileSync(await dl.path(),'utf8'),/jacobi,mu,dt/);
    await extra.locator('#crMu').fill('0.1');await extra.locator('#crL4').click();
    assert.match(await extra.locator('#crStatus').innerText(),/not linearly stable/);
    await extra.locator('#crDt').fill('0');await extra.locator('#crRun').click();assert(await extra.locator('#crCSV').isDisabled());
    assert.match(await extra.locator('#gdStatus').innerText(),/Model only/);
    await extra.locator('#gdHalo').fill('0');assert(await extra.locator('#gdCSV').isDisabled());await extra.locator('#gdRun').click();
    const [gd]=await Promise.all([extra.waitForEvent('download'),extra.locator('#gdCSV').click()]);
    const csv=fs.readFileSync(await gd.path(),'utf8');assert.equal(csv.trim().split(/\r?\n/).length,302);assert.match(csv,/spherical_theoretical/);
    await extra.locator('#gdMass').fill('-1');await extra.locator('#gdRun').click();assert(await extra.locator('#gdCSV').isDisabled());
  });
  await test('weighted regression and Monte Carlo uncertainty',async()=>{
    await extra.goto(new URL('labs.html?lang=en#statistics',root).href);
    await extra.locator('#stFile').setInputFiles({name:'synthetic.csv',mimeType:'text/csv',buffer:Buffer.from('time,value,error\n-1,-1,2\n0,2,2\n1,5,2')});
    await extra.waitForFunction(()=>!document.getElementById('stRun').disabled);
    await extra.locator('#stRun').click();
    assert.match(await extra.locator('#stResult').innerText(),/a = 2\.000000.*b = 3\.000000/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#stExport').click()]);
    const data=fs.readFileSync(await dl.path(),'utf8');assert.match(data,/covariance,chi2,dof/);assert.equal(data.trim().split(/\r?\n/).length,4);
    await extra.locator('#mcRE').fill('0');await extra.locator('#mcTE').fill('0');await extra.locator('#mcN').fill('1000');await extra.locator('#mcRun').click();
    assert.match(await extra.locator('#mcStatus').innerText(),/Median = 1\.000000.*Rejected = 0\/1000/);
    const [m]=await Promise.all([extra.waitForEvent('download'),extra.locator('#mcExport').click()]);assert.equal(fs.readFileSync(await m.path(),'utf8').trim().split(/\r?\n/).length,1001);
    await extra.locator('#mcT').fill('0');assert(await extra.locator('#mcExport').isDisabled());await extra.locator('#mcRun').click();assert(await extra.locator('#mcExport').isDisabled());
  });
  await test('relativity geometry, perihelion and point lens controls',async()=>{
    await extra.goto(new URL('labs.html?lang=en#relativity',root).href);
    assert.match(await extra.locator('#grStatus').innerText(),/rₛ = 29\.53/);
    assert.match(await extra.locator('#grOrbitStatus').innerText(),/42\.9.*arcsec\/century/);
    await extra.locator('#grBeta').fill('0');await extra.locator('#grLens').click();assert.match(await extra.locator('#grLensStatus').innerText(),/formally infinite/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#grCSV').click()]);
    const csv=fs.readFileSync(await dl.path(),'utf8');assert.match(csv,/weak_field_precession/);assert.match(csv,/exact_alignment,true/);
    await extra.locator('#grDS').fill('50');await extra.locator('#grLens').click();assert.match(await extra.locator('#grLensStatus').innerText(),/Source must be behind lens/);
    await extra.locator('#grMass').fill('0');await extra.locator('#grRun').click();
    await extra.locator('#grA').fill('0');await extra.locator('#grOrbit').click();assert(await extra.locator('#grCSV').isDisabled());
  });
  await test('initial English laboratory content and separate Spanish edition',async()=>{const en=await extra.request.get(new URL('labs.html',root).href),sp=await extra.request.get(new URL('es/labs.html',root).href);assert.ok(en.ok()&&sp.ok());assert.match(await en.text(),/<h1[^>]*>Scientific laboratories<\/h1>/);assert.match(await sp.text(),/<h1[^>]*>Laboratorios científicos<\/h1>/);await extra.goto(new URL('labs.html',root).href);assert.match(await extra.locator('#gravity h2').innerText(),/Gravity/);await extra.goto(new URL('es/labs.html',root).href);assert.match(await extra.locator('#gravity h2').innerText(),/Gravedad/);assert.match(await extra.locator('#gravStatus').innerText(),/Tiempo/);});
  await test('FITS bilingual navigation, physical pixel statistics and invalidation',async()=>{
    await extra.goto(new URL('es/labs.html',root).href);
    const link=extra.locator('#labCatalogue a').filter({hasText:'Imágenes astronómicas FITS'});
    await link.click();assert.match(extra.url(),/\/es\/fits\.html$/);
    assert.match(await extra.locator('h1').innerText(),/Laboratorio de imágenes/);
    const b=Buffer.alloc(5760);b.fill(32,0,2880);
    ['SIMPLE  = T','BITPIX  = 16','NAXIS   = 2','NAXIS1  = 2','NAXIS2  = 2','BSCALE  = 2','BZERO   = 10','BLANK   = -32768','END'].forEach((card,i)=>b.write(card.padEnd(80),80*i,'ascii'));
    [-2,1,3,-32768].forEach((v,i)=>b.writeInt16BE(v,2880+2*i));
    await extra.locator('#file').setInputFiles({name:'synthetic-test.fits',mimeType:'application/fits',buffer:b});
    await extra.waitForFunction(()=>!document.getElementById('export').disabled);
    const stats=JSON.parse(await extra.locator('#stats').innerText());assert.equal(stats.valid_pixels,3);assert.equal(stats.invalid_pixels,1);assert.equal(stats.min,6);assert.equal(stats.max,16);assert.equal(stats.checksum_verified,false);assert.match(stats.sha256,/^[a-f0-9]{64}$/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#export').click()]);assert.deepEqual(JSON.parse(fs.readFileSync(await dl.path(),'utf8')),stats);
    await extra.locator('#file').setInputFiles({name:'invalid.fits',mimeType:'application/fits',buffer:Buffer.from('invalid')});
    await extra.waitForFunction(()=>document.getElementById('export').disabled);assert.equal(await extra.locator('#stats').innerText(),'');
    if(!(await extra.locator('a.hx-lang').isVisible())) await extra.locator('.hx-toggle').click(); await extra.locator('a.hx-lang').click();assert.match(extra.url(),/\/helios\/fits\.html$/);assert.match(await extra.locator('h1').innerText(),/FITS image research laboratory/);
  });
  await test('strain spectrum bilingual navigation and synthetic data export',async()=>{
    await extra.goto(new URL('es/labs.html',root).href);
    await extra.locator('#labCatalogue a').filter({hasText:'Ondas gravitacionales'}).click();
    assert.match(extra.url(),/\/es\/gravitational-waves\.html$/);
    await extra.locator('#gwDemo').click();assert.match(await extra.locator('#gwStatus').innerText(),/sintética/);
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#gwExport').click()]);
    const rows=fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/).slice(1).map(r=>r.split(','));
    assert.equal(rows.length,2049);const peak=rows.reduce((a,b)=>Number(b[1])>Number(a[1])?b:a);assert.equal(Number(peak[0]),64);assert.equal(peak[6],'synthetic');
    await extra.locator('#gwRate').fill('2048');assert(await extra.locator('#gwExport').isDisabled());
  });
  await test('Gaia photometric CMD import and retained provenance',async()=>{
    await extra.goto(new URL('stellar.html',root).href);
    const csv='source_id,ra,dec,ref_epoch,pmra,pmdec,parallax,phot_g_mean_mag,parallax_error,ruwe,phot_bp_mean_mag,phot_rp_mean_mag\n123,10,20,2016,10,20,20,10,0.1,1,11,9\n456,20,30,2016,10,20,25,9,0.2,1,9.5,8.5\n';
    await extra.locator('#file').setInputFiles({name:'synthetic-photometry.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});
    await extra.waitForFunction(()=>document.getElementById('gaiaAnalysisStatus').textContent.includes('BP/RP: 2'));
    const [dl]=await Promise.all([extra.waitForEvent('download'),extra.locator('#gaiaCSV').click()]);
    const rows=fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/);
    assert.equal(rows.length,3);assert.equal(Number(rows[1].split(',')[3]),2);
    await extra.locator('#file').setInputFiles({name:'bad.csv',mimeType:'text/csv',buffer:Buffer.from('invalid')});
    await extra.waitForFunction(()=>document.getElementById('status').textContent.includes('Previous catalogue retained'));
    assert.match(await extra.locator('#gaiaAnalysisStatus').innerText(),/BP\/RP: 2/);
  });
  for(const edition of ['es/',''])await test('Sothis, rites and chronology '+(edition||'en'),async()=>{
    await extra.goto(new URL(edition+'ancient-calendars.html',root).href);
    assert.equal(await extra.locator('#sky-results tbody tr').count(),6);
    await extra.locator('#t-import').click();
    await extra.waitForFunction(()=>document.querySelector('#temple-warning').textContent.length>0);
    await extra.locator('[data-view="plan"]').click();
    assert.equal(await extra.locator('#t-tilt').inputValue(),'90');
    await extra.locator('#site').selectOption('heliopolis');
    await extra.locator('#dyn').selectOption('15');
    assert.equal(await extra.locator('#reign option').count(),7);
    await extra.locator('#reign').selectOption({label:'Khyan · Seweserenre'});
    assert.match(await extra.locator('#hits').innerText(),/Khyan/);
    await extra.locator('[data-find="rosetta"]').first().click();
    assert.match(await extra.locator('#hits').innerText(),/24 mar 196/i);
    const sky=new URL(await extra.locator('#hits a[href*="historical"]').first().getAttribute('href'));
    assert.equal(sky.searchParams.get('date'),'-0195-03-27');
    assert.equal(sky.searchParams.get('lat'),'30.1294');
    assert.equal(sky.searchParams.get('cal'),'julian');
    assert.equal(await extra.locator('#month-table .glyph').count(),12);
    assert.equal(await extra.locator('#cart-list button').count(),76);
    await extra.locator('#holy [data-day="365"]').click();
    assert.equal(await extra.locator('#civil-month').inputValue(),'13');
    assert.equal(await extra.locator('#civil-day').inputValue(),'5');
    await extra.locator('#see-date').click();
    assert.match(await extra.locator('#hits').innerText(),/Neftis|Nephthys/);
    await extra.locator('[data-find="amarna"]').click();
    assert.match(await extra.locator('#hits').innerText(),/IV Peret 13/);
    await extra.locator('[data-find="birth"]').click();
    assert.match(await extra.locator('#hits').innerText(),/Hemsuf/);
    await extra.locator('[data-bday="2100-09-12"]').click();
    assert.match(await extra.locator('#compare').innerText(),/1 Thout 1817/);
    await extra.locator('#site').selectOption('thebes');
    assert.match(await extra.locator('#sky-message').innerText(),/13 jul/i);
    await extra.goto(new URL(edition+'pharaohs.html?dyn=15',root).href);
    assert.equal(await extra.locator('#pr>tr').count(),6);
    await extra.locator('#pd').selectOption('18');
    await extra.locator('#pq').fill('Amenhotep IV');
    assert.equal(await extra.locator('#pr>tr').count(),1);
    assert.equal(await extra.locator('#edt tr').count(),22);
    assert.match(await extra.locator('#coverage').textContent(),/344/);
    await extra.locator('#ps').selectOption('dated');
    assert.equal(await extra.locator('#pr>tr').count(),1);
    await extra.setViewportSize({width:390,height:820});
    const entry=extra.locator('#pr .open-epoch a').first();
    assert.ok((await entry.boundingBox()).x<390);
    await Promise.all([extra.waitForURL(/historical/),entry.click()]);
    await extra.waitForFunction(()=>{const r=document.getElementById('dome').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight});
    await extra.setViewportSize({width:1280,height:820});
    assert.equal(await extra.locator('#day').inputValue(),'-1352-07-27');
    assert.equal(await extra.locator('#hour').inputValue(),'21:00');
    assert.equal(await extra.locator('#calendarMode').inputValue(),'hist');
  });
  await extra.close();
  await browser.close();
  fs.writeFileSync('helios-smoke-results.json',JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));if(report.some(x=>x.status==='FAIL'))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});

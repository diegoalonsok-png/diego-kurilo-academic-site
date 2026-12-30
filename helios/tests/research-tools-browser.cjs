'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=process.env.HELIOS_URL||'http://127.0.0.1:8765/helios/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  // Academic review: keep the civic-calendar controls and distinguish the two
  // published Antikythera comparisons in both editions and mobile/desktop layouts.
  for(const [lang,width] of [['en',1440],['es',390],['en',390],['es',1440]]){
   const context=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'}),page=await context.newPage();
   try{
    const base=root+(lang==='es'?'es/':'');
    await page.goto(base+'greek-calendar.html',{waitUntil:'domcontentloaded'});
    await page.locator('#table tr').last().waitFor();
    assert.equal(await page.locator('#table tr').count(),12);
    assert.equal(await page.locator('#table tr td').count(),48);
    assert.equal(await page.locator('#table tr').filter({hasText:'Phoinikaios'}).count(),0);
    await page.locator('#month').selectOption('2');
    assert.match(await page.locator('#table tr.active').innerText(),/Boedromion/);
    assert.match(await page.locator('#monthResult').innerText(),lang==='es'?/sin día moderno establecido/:/no modern-day equivalent/);
    await page.locator('#month').selectOption('5');
    await page.locator('#intercalation').selectOption('yes');
    assert.match(await page.locator('#monthResult').innerText(),lang==='es'?/13 meses/:/13-month/);
    await page.locator('#day').fill('31');
    assert.match(await page.locator('#monthResult').innerText(),lang==='es'?/1 a 30/:/1 to 30/);
    await page.locator('#reset-calendar').click();
    assert.equal(await page.locator('#month').inputValue(),'0');
    await page.locator('#example-ol').click();
    assert.match(await page.locator('#olResult').innerText(),/Ol\. 75\.1/);
    const comp=page.locator('#mechanism-comparison');
    assert.match(await comp.innerText(),/17 (?:of|de) 19/);
    assert.match(await comp.innerText(),/2 (?:of|de) 19/);
    await comp.locator('summary').click();
    assert.equal(await comp.locator('tbody tr').count(),12);
    assert.match(await comp.locator('tbody tr').nth(1).innerText(),/Phoinikaios/);
    assert.equal(await comp.locator('tbody tr.active').count(),0);
    assert(await comp.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'separate comparison overflow');
    await page.goto(base+'antikythera.html',{waitUntil:'domcontentloaded'});
    await page.locator('#machine text').first().waitFor();
    assert.match(await page.locator('main').innerText(),/Halieia/);
    assert.equal(await page.locator('#calendarRing').inputValue(),'365');
    await page.locator('#front').click();
    assert.match(await page.locator('#machine').textContent(),/365 (?:divisions|divisiones)/);
    await page.locator('#calendarRing').selectOption('354');
    assert.match(await page.locator('#machine').textContent(),/354 (?:divisions|divisiones)/);
    assert.match(await page.locator('#calendarRing option[value="354"]').textContent(),lang==='es'?/hipótesis minoritaria/:/minority hole-count hypothesis/);
    await page.locator('#back').click();
    assert.equal(await page.locator('#back').getAttribute('aria-pressed'),'true');
    await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});
    const scope=page.locator('#helios-scope');
    assert.match(await scope.innerText(),/Stellarium/);
    assert.equal(await scope.locator('a').count(),2);
    assert.equal(await scope.locator('a').first().getAttribute('href'),(lang==='es'?'es/':'')+'greek-calendar.html');
    assert.equal(await scope.locator('a').last().getAttribute('href'),(lang==='es'?'es/':'')+'antikythera.html');
    console.log('PASS Greek calendar/Antikythera academic revision '+lang+' '+width+'px');
   }finally{await context.close()}
  }
  await require('./eclipse-atlas-browser.cjs')(browser,root);
  await require('./royal-calendar-browser.cjs')(browser,root);
  await require('./olympia-browser.cjs')(browser,root);
  for(const [lang,width,module] of [['en',1440,'greek-calendar'],['es',390,'roman-calendar']]){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage();
   const base=root+(lang==='es'?'es/':'');
   await page.goto(base+module+'.html',{waitUntil:'domcontentloaded'});
   await page.locator('#chrono-a').fill('1582-10-04');await page.locator('#chrono-b').fill('1582-10-15');await page.locator('#chrono-bcal').selectOption('gregorian');
   await page.locator('#chrono-asrc').fill('Test date reference');await page.locator('#chrono-run').click();
   const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#chrono-export').click()]);
   const json=JSON.parse(fs.readFileSync(await dl.path(),'utf8'));assert.equal(json.result.minimum_days_b_minus_a,1);assert.equal(json.A.source,'Test date reference');
   assert(await page.locator('#chronologyIntervals').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'calendar panel overflow');
   await page.locator('#chrono-b').fill('1582-02-30');assert(await page.locator('#chrono-export').isDisabled());await page.locator('#chrono-run').click();assert(await page.locator('#chrono-export').isDisabled());
   await page.goto(base+'fits.html',{waitUntil:'domcontentloaded'});
   const b=Buffer.alloc(5760);b.fill(32,0,2880);
   const cards=['SIMPLE  = T','BITPIX  = 16','NAXIS   = 2','NAXIS1  = 2','NAXIS2  = 2',"CTYPE1  = 'RA---TAN'","CTYPE2  = 'DEC--TAN'","RADESYS = 'ICRS'","CRVAL1  = 25","CRVAL2  = -20","CRPIX1  = 1","CRPIX2  = 1","CDELT1  = -0.1","CDELT2  = 0.1",'END'];
   cards.forEach((card,i)=>b.write(card.padEnd(80),i*80,'ascii'));[1,2,3,4].forEach((v,i)=>b.writeInt16BE(v,2880+2*i));
   await page.locator('#file').setInputFiles({name:'synthetic-icrs.fits',mimeType:'application/fits',buffer:b});await page.waitForFunction(()=>document.querySelector('#wcsStatus')?.textContent.includes('ICRS'));
   const image=page.locator('#image');await image.scrollIntoViewIfNeeded();const box=await image.boundingBox();await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
   assert.match(await page.locator('#pixel').innerText(),/ICRS RA/);
   const [fit]=await Promise.all([page.waitForEvent('download'),page.locator('#export').click()]);
   const report=JSON.parse(fs.readFileSync(await fit.path(),'utf8'));assert.equal(report.wcs.status,'available');assert.equal(report.selected_pixel.world.frame,'ICRS');assert.equal(report.wcs.calibration_verified,false);
   await page.locator('#file').setInputFiles({name:'broken.fits',mimeType:'application/fits',buffer:Buffer.from('broken')});await page.waitForFunction(()=>document.querySelector('#export').disabled);assert.equal(await page.locator('#wcsStatus').innerText(),'');
   // Photometry on a larger synthetic image with two isolated sources.
   const p=Buffer.alloc(2880+ Math.ceil(64*64*2/2880)*2880);p.fill(32,0,2880);
   const h=['SIMPLE  = T','BITPIX  = 16','NAXIS   = 2','NAXIS1  = 64','NAXIS2  = 64',"BUNIT   = 'ADU'",'END'];h.forEach((c,i)=>p.write(c.padEnd(80),i*80,'ascii'));
   for(let j=0;j<4096;j++)p.writeInt16BE(10,2880+j*2);
   p.writeInt16BE(110,2880+((15-1)*64+15-1)*2);p.writeInt16BE(60,2880+((45-1)*64+45-1)*2);
   await page.locator('#file').setInputFiles({name:'synthetic-sources.fits',mimeType:'application/fits',buffer:p});
   await page.waitForFunction(()=>!document.querySelector('#phot-run').disabled);
   await page.locator('#phot-x').fill('45');await page.locator('#phot-y').fill('45');await page.locator('#phot-run').click();
   assert.match(await page.locator('#phot-result').innerText(),/50\.000000/);await page.locator('#phot-ref').click();
   await page.locator('#phot-x').fill('15');await page.locator('#phot-y').fill('15');await page.locator('#phot-run').click();
   const [phot]=await Promise.all([page.waitForEvent('download'),page.locator('#phot-export').click()]);const m=JSON.parse(fs.readFileSync(await phot.path(),'utf8'));
   assert.equal(m.target.background_subtracted_sum,100);assert.equal(m.reference.background_subtracted_sum,50);assert.equal(m.relative.target_over_reference,2);assert.equal(m.image.bunit,'ADU');
   assert(await page.locator('#photometryLab').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'photometry panel overflow');
   await page.locator('#phot-x').fill('1');assert(await page.locator('#phot-export').isDisabled());await page.locator('#phot-run').click();assert(await page.locator('#phot-export').isDisabled());
   await page.goto(base+(lang==='en'?'methodology':'cycles')+'.html',{waitUntil:'domcontentloaded'});
   await page.locator('#dt-example').click();const [dt]=await Promise.all([page.waitForEvent('download'),page.locator('#dt-export').click()]);const q=JSON.parse(fs.readFileSync(await dt.path(),'utf8'));
   assert.ok(Math.abs(q.calculation.longitude_half_range_deg-1.93168)<0.0001);assert.equal(q.calculation.local_visibility_calculated,false);
   assert(await page.locator('#deltaTResearch').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'delta-T panel overflow');
   await page.locator('#dt-range').fill('-1');assert(await page.locator('#dt-export').isDisabled());await page.locator('#dt-run').click();assert(await page.locator('#dt-export').isDisabled());
   console.log('PASS chronological ranges and FITS WCS '+lang+' '+width+'px');await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

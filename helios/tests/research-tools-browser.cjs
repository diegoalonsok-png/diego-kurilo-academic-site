'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=process.env.HELIOS_URL||'http://127.0.0.1:8765/helios/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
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
   console.log('PASS chronological ranges and FITS WCS '+lang+' '+width+'px');await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

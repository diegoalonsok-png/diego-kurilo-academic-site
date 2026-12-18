'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const root=process.env.HELIOS_URL||'http://127.0.0.1:8765/helios/';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH,args:['--no-sandbox']}: {})});
 try{
  for(const [lang,width] of [['en',1440],['es',390]]){
   const context=await browser.newContext({viewport:{width,height:900},acceptDownloads:true,serviceWorkers:'block'}),page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   await page.goto(root+(lang==='es'?'es/':'')+'observation-planner.html',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.querySelectorAll('#samples tr').length>0);
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await page.locator('#observerPreset').inputValue(),'casleo');
   assert(await page.locator('#altPlot').isVisible());
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
   await page.locator('#startObs').fill('2026-12-19T00:00');await page.locator('#endObs').fill('2026-12-20T00:00');
   assert(await page.locator('#downloadCSV').isDisabled());
   await page.locator('.op-primary').click();await page.waitForFunction(()=>document.querySelectorAll('#samples tr').length===289);
   assert.equal(await page.locator('#windows .op-window').count(),1);
   const [j]=await Promise.all([page.waitForEvent('download'),page.locator('#downloadJSON').click()]);
   const json=JSON.parse(fs.readFileSync(await j.path(),'utf8'));
   assert.equal(json.schema,'helios-observation-plan/1');assert.equal(json.rows.length,289);assert(json.windows[0].durationMinutes>300);assert.equal(json.observerCatalogue.id,'casleo');
   const [c]=await Promise.all([page.waitForEvent('download'),page.locator('#downloadCSV').click()]);
   assert.equal(fs.readFileSync(await c.path(),'utf8').trim().split('\n').length,290);
   await page.locator('#targetPreset').selectOption('Moon');assert(await page.locator('#fixedFields').isHidden());
   await page.locator('.op-primary').click();await page.waitForFunction(()=>document.querySelectorAll('#samples tr').length===289);
   assert(!await page.locator('#downloadJSON').isDisabled());
   await page.locator('#latObs').fill('-34.6');assert.equal(await page.locator('#observerPreset').inputValue(),'custom');assert(await page.locator('#downloadJSON').isDisabled());
   assert.deepEqual(errors,[]);console.log('PASS observation planner '+lang+' '+width+'px');
   await context.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

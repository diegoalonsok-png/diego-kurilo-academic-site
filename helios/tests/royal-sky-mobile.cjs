// Run against a locally served HELIOS directory, e.g. node tests/royal-sky-mobile.cjs http://localhost:8080/
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://localhost:8080/';
(async()=>{
 const b=await chromium.launch();
 try{
  for(const lang of ['es/','']){
   const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'});
   p.setDefaultTimeout(15000);
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(base+lang+'pharaohs.html');
   const rows=await p.locator('#pr .open-epoch a').evaluateAll(list=>list.map(a=>Object.fromEntries(new URL(a.href).searchParams)));
   assert.equal(rows.length,344);
   assert(rows.every(r=>r.cal==='julian'&&r.date.startsWith('-')&&r.hour==='21:00'&&Math.abs(+r.lat)<=90&&Math.abs(+r.lon)<=180));
   await p.tap('#hx-find');
   await p.fill('#hx-q',lang?'Ramses 2':'Ramesses II');
   await p.tap('#hx-hits a[href*="pharaohs"][href*="q="]');
   await p.waitForURL(/pharaohs.*q=/);
   await p.waitForFunction(()=>document.querySelectorAll('#pr tr').length===1);
   await p.tap('#pr .open-epoch a');
   await p.waitForSelector('#dome');
   assert.equal(await p.inputValue('#day'),'-1278-07-09');
   await p.tap('#next');
   assert.equal(await p.inputValue('#hour'),'22:00');
   await p.waitForFunction(()=>document.querySelectorAll('#rows tr').length===10);
   await p.fill('#search','Tefnakht');
   await p.press('#search','Enter');
   await p.waitForSelector('#pr .open-epoch a');
   assert.match(await p.innerText('#pr'),/Tefnakht/i);
   await p.tap('#pr .open-epoch a');
   await p.waitForSelector('#dome');
   await p.waitForFunction(()=>document.querySelectorAll('#rows tr').length===10);
   const epoch=new URL(await p.locator('#historicalSky360').getAttribute('href')).searchParams.get('date');
   await p.tap('#historicalSky360');
   await p.waitForFunction(t=>document.querySelector('#place')?.dataset.epoch===t,epoch);
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(lang||'en/',rows.length,'royal links, search, time controls and 360° OK');
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

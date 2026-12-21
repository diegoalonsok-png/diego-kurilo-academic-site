'use strict';
const assert=require('node:assert/strict');
module.exports=async(browser,root)=>{
 for(const [lang,width] of [['es/',360],['',1280]]){
  const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',isMobile:width<600,hasTouch:true});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>errors.push(e.message));
  await context.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());
  await page.goto(root+lang+'olympia.html');
  assert.equal(await page.locator('#games-list tr').count(),293);
  await page.click('#games-700');
  assert.equal(await page.locator('#games-list tr').count(),274);
  assert.match(await page.textContent('#games-number'),/20\.1/);
  assert.match(await page.textContent('#games-greg'),/08\/07\/700/);
  assert.equal(await page.textContent('#games-auc'),'54 AUC');
  const target=async id=>new URL(await page.getAttribute('#games-'+id,'href'));
  assert.equal((await target('roman')).searchParams.get('date'),'-0699-07-08');
  assert.equal((await target('sky')).searchParams.get('date'),'-0699-07-15');
  assert.equal((await target('greek')).searchParams.get('year'),'-699');
  assert.equal((await target('sky')).pathname,new URL(root+lang+'historical.html').pathname);
  await page.fill('#games-filter','Ol. 211');
  await page.click('#games-211 button');
  await page.click('#games-delay');
  assert.match(await page.textContent('#games-number'),/211\.3/);
  await page.click('#games-sky');
  await page.locator('#epochOrigin').waitFor({state:'visible'});
  assert.match(await page.textContent('#epochOrigin'),/Olimpia|Olympia/);
  assert.deepEqual(errors,[]);
  console.log('PASS Olympia register, three calendars and illustrative sky',lang,width);
  await context.close();
 }
};

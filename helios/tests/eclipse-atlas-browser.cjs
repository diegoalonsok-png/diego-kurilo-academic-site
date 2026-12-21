'use strict';
const assert=require('node:assert/strict');
module.exports=async(browser,root)=>{
  for(const [lang,width] of [['es/',320],['',390],['es/',820],['',1440]]){
    const mobile=width<=850;
    const context=await browser.newContext({viewport:{width,height:844},serviceWorkers:'block',hasTouch:mobile,isMobile:mobile});
    const page=await context.newPage(), errors=[], requests=[];
    page.setDefaultTimeout(9000);
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>requests.push(r.url()));
    await context.route('**/*',r=>r.request().url().startsWith(root)?r.continue():r.abort());
    const base=root+lang;
    const fits=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow at '+width);
    await page.goto(base+'historical-eclipses.html#epoch-atlas');
    await page.locator('#epoch-kind').selectOption('babylon');
    assert.equal(await page.locator('.epoch-entry:visible').count(),10);
    await page.fill('#epoch-search','03915');
    assert.equal(await page.locator('.epoch-entry:visible').count(),1);
    await page.locator('#epoch-babylon-03915 summary').click();
    assert.equal(await page.locator('.epoch-entry[open] tbody tr').count(),7);
    await fits();
    await page.fill('#epoch-search','xyz');
    assert(await page.isVisible('#epoch-empty'));
    await page.fill('#epoch-search','');
    await page.locator('#epoch-kind').selectOption('solar');
    assert.equal(await page.locator('.epoch-entry:visible').count(),9);
    await page.locator('#epoch-thales-585 summary').click();
    await page.locator('#epoch-thales-585 a').click();
    await page.locator('#ecl-thales-585').waitFor({state:'visible'});
    if(mobile)assert.equal(await page.locator('.ecl-table tbody tr:visible').count(),1);
    assert.equal(await page.locator('#lunar-benchmark tbody tr').count(),4);
    assert(!requests.some(u=>u.endsWith('.bin')));
    await fits();
    await page.goto(base+'planets.html');
    assert.equal(await page.locator('#objects button').count(),36);
    await page.waitForFunction(()=>!document.querySelector('#mapCredit').hidden);
    if(mobile){
      assert.equal(await page.locator('#spin').getAttribute('aria-pressed'),'false');
      assert(!await page.isVisible('#search'));
      await page.locator('#pick-world').tap();
    }
    await page.fill('#search',lang?'Marte':'Mars');
    await page.locator('#objects button').first().click();
    await page.waitForFunction(()=>document.querySelector('#name').textContent.startsWith('Mar')&&!document.querySelector('#mapCredit').hidden);
    assert.equal(new URL(page.url()).searchParams.get('body'),'Mars');
    if(mobile)assert(!await page.isVisible('#search'));
    await fits();
    await page.locator('#ephem').scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelector('#ephem').textContent.includes('UTC'));
    assert.equal(requests.filter(u=>u.endsWith('astronomy.browser.min.js')).length,1);
    assert.equal(await page.locator('#atlas-data details').count(),36);
    assert.deepEqual(errors,[]);
    console.log('PASS DE441 epoch filters, table links and planetary atlas '+lang+' '+width+'px');
    await context.close();
  }
};

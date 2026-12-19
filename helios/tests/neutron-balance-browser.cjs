const assert = require('node:assert/strict');
const fs = require('node:fs');

module.exports = async function checkNeutronBalance(page,root,lang) {
  await page.goto(root+'nucleogenesis/?lang='+lang+'#oganesson',{waitUntil:'domcontentloaded'});
  const panel=page.locator('#oganesson');
  const value=id=>page.locator('#nb-'+id).innerText();
  assert.equal(await panel.getAttribute('lang'),lang);
  assert.equal(await page.locator('#nb-element option').count(),118);
  assert.equal(await page.locator('#nb-chart [data-point]').count(),118);
  assert.equal(await value('nuclide'),'²⁹⁴Og');
  assert.equal(await value('n'),'176');
  assert.equal(await value('e'),'118');
  assert.equal(await value('ratio'),lang==='es'?'1,492':'1.492');
  const pin=page.locator('#nb-pin'), pair=page.locator('#nb-pair');
  const delta=()=>page.locator('#nb-values tr:last-child td').allTextContents();
  assert.ok(await pair.isHidden());
  await pin.click();
  assert.ok(await pair.isVisible());
  await page.locator('#nb-charge').selectOption('1');
  assert.deepEqual((await delta()).slice(0,4),['0','0','−1','+1']);
  await page.locator('#nb-charge').selectOption('-1');
  assert.deepEqual((await delta()).slice(0,4),['0','0','+1','−1']);
  await page.locator('#nb-charge').selectOption('0');
  await page.locator('#nb-presets [data-z="92"]').click();
  assert.deepEqual(await delta(),['−26','−30','−26','0',lang==='es'?'+0,095':'+0.095']);
  assert.match(await value('difference'),/²⁹⁴Og/);
  const other=lang==='es'?'en':'es';
  await panel.locator('[data-locale="'+other+'"]').click();
  assert.equal(await panel.getAttribute('lang'),other);
  assert.equal((await delta())[4],other==='es'?'+0,095':'+0.095');
  await panel.locator('[data-locale="'+lang+'"]').click();
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await pin.click();
  assert.ok(await pair.isHidden());
  await page.locator('#nb-presets [data-z="118"]').click();
  await page.locator('#nb-charge').selectOption('1');
  assert.equal(await value('e'),'117');
  assert.equal(await value('n'),'176');
  await panel.locator('[data-view="mass"]').click();
  assert.match(await value('caption'),/110[.,]39.*183[.,]61/);
  await page.locator('#nb-caption a').click();
  assert.ok(await page.locator('#nb-model').evaluate(el=>el.open));
  await panel.locator('[data-view="count"]').click();
  await page.locator('#nb-element').selectOption('6');
  await pin.click();
  await page.locator('#nb-isotope').selectOption('13');
  assert.deepEqual((await delta()).slice(0,4),['0','+1','0','0']);
  await pin.click();
  assert.equal(await value('n'),'7');
  const c=page.locator('.pyramid-isotope[data-z="6"]');
  const ac=page.locator('[data-asym-z="6"] .asym-isotope');
  assert.equal(await c.inputValue(),'13');
  assert.equal(await ac.inputValue(),'13');
  await ac.selectOption('12');
  assert.equal(await value('n'),'6');
  assert.equal(await page.locator('#nb-isotope').inputValue(),'12');
  await panel.locator('[data-view="ratio"]').click();
  await panel.locator('#nb-presets [data-z="1"]').click();
  assert.equal(await value('n'),'0');
  assert.equal(await value('e'),'0');
  const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#nb-export').click()]);
  const exported=fs.readFileSync(await dl.path(),'utf8').trim().split(/\r?\n/);
  assert.equal(exported.length,119);
  assert.match(exported[118],/^118,Og,294,176,117,1,58,/);
  await page.locator('.atom[data-z="118"]').click();
  assert.match(await page.locator('#element-record').innerText(),/Predicted shell populations: 2 · 8 · 18 · 32 · 32 · 18 · 8/);
  await page.locator('#element-profile [data-nb-z="118"][lang="'+lang+'"]').click();
  assert.equal(await page.locator('#element-profile').isVisible(),false);
  assert.equal(await value('nuclide'),'²⁹⁴Og');
  assert.equal(await value('e'),'118');
  await panel.locator('#nb-table summary').click();
  assert.equal(await panel.locator('#nb-table tbody tr').count(),10);
  const markers=page.locator('[data-asym-z] .asym-right b');
  assert.equal(await markers.count(),118);
  assert.ok(await markers.evaluateAll(nodes=>nodes.every(el=>
    el.getBoundingClientRect().right<=el.parentElement.getBoundingClientRect().right+0.1)));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1));
  assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth+1));
  const size=page.viewportSize();
  if (size && size.width===390) {
    try {
      await page.setViewportSize({width:320,height:size.height});
      await pin.click();
      await panel.locator('#nb-presets [data-z="1"]').click();
      assert.equal((await delta())[1],'−176');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),
        'Keep long source references and the abundance selector within a narrow screen');
      assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    } finally {
      await page.setViewportSize(size);
    }
  }
};

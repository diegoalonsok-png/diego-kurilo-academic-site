'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createChronosLoader}=require('../chronos-tools.js');
function fake(importFails=false) {
  return {FS:{writeFile(name,source){assert.equal(name,'chronos.py');assert.equal(source,'# engine');}},
    async runPythonAsync(command){assert.equal(command,'import chronos, json, math');if(importFails)throw Error('import failed');}};
}
const ok=()=>({ok:true,status:200,text:async()=>'# engine'});
test('retry a failed engine download and cache only initialized runtime',async()=>{
  let loads=0,fetches=0;const runtime=fake();
  const get=createChronosLoader(async()=>{loads++;return runtime;},async()=>++fetches===1?{ok:false,status:503}:ok());
  await assert.rejects(get(),/503/);
  const a=get(),b=get();assert.equal(a,b);
  assert.equal(await a,runtime);assert.equal(await get(),runtime);
  assert.equal(loads,2);assert.equal(fetches,2);
});
test('retry a Python import failure',async()=>{
  let loads=0;const runtime=fake();
  const get=createChronosLoader(async()=>++loads===1?fake(true):runtime,async()=>ok());
  await assert.rejects(get(),/import failed/);
  assert.equal(await get(),runtime);assert.equal(loads,2);
});
test('retry a Python runtime load failure',async()=>{
  let loads=0;const runtime=fake();
  const get=createChronosLoader(async()=>{if(++loads===1)throw Error('offline');return runtime;},async()=>ok());
  await assert.rejects(get(),/offline/);
  assert.equal(await get(),runtime);assert.equal(loads,2);
});

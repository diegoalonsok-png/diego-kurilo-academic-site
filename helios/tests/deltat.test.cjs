'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test'),fs=require('node:fs'),path=require('node:path');
const D=require('../helios-deltat.js'),A=require('../vendor/astronomy.browser.min.js'),E=require('../helios-egyptcal.js'),root=path.join(__dirname,'..');
test('ΔT agrees with Skyfield 1.55 (Table S15.2020) from −3000 to 2850',()=>{
 for(const [y,v] of require('./deltat-skyfield.json').rows)assert(Math.abs(D.deltaT(y)-v)<0.001,y+' '+D.deltaT(y)+' '+v)});
test('ΔT is continuous at every join',()=>{for(const r of D.S15)for(const y of [r[0],r[1]])assert(Math.abs(D.deltaT(y-1e-7)-D.deltaT(y+1e-7))<0.01,String(y))});
test('the engine, the calendar module and the pages share one model',()=>{
 D.install(A);const t=new A.AstroTime(-944000);assert(Math.abs((t.tt-t.ut)*86400-D.fromUT(-944000))<1e-4);
 assert.equal(E.deltaT(-1345),D.deltaT(-1345));
 for(const d of ['','es'])for(const f of fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.html'))){const s=fs.readFileSync(path.join(root,d,f),'utf8');
  if(/<script[^>]*src="(vendor\/astronomy\.browser|helios-egyptcal)/.test(s)){assert(s.includes('src="helios-deltat.js'),d+'/'+f);
   const i=s.indexOf('src="helios-deltat.js'),a=s.indexOf('src="vendor/astronomy.browser'),k=s.indexOf('src="helios-astrometry.js');assert(a<i,d+'/'+f+' order');assert(k<0||i<k,d+'/'+f+' astrometry order')}}});

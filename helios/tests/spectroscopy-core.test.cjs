'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),S=require('../spectroscopy-core.js');
const near=(a,b,t)=>assert.ok(Math.abs(a-b)<t,a+' != '+b);
test('Balmer vacuum Bohr values and convergence',()=>{near(S.balmer(3),656.47,.02);near(S.balmer(4),486.27,.02);near(S.balmer(5),434.17,.02);for(let n=3;n<12;n++)assert.ok(S.balmer(n)>S.balmer(n+1));});
test('longitudinal relativistic Doppler and inverse',()=>{for(const v of [-100000,-100,0,100,100000])near(S.velocity(656.47,S.doppler(656.47,v)),v,1e-8);near(S.doppler(500,.6*S.c),1000,1e-8);near(S.doppler(500,-.6*S.c),250,1e-8);});
test('Rayleigh aperture scaling, plate scale and Airy diameter',()=>{const a=S.optics(550,1,10,5),b=S.optics(550,2,10,5);near(a.arcsec,.138404,.00001);near(a.airyDiameterUm,13.42,1e-9);near(a.pixelScaleArcsec,.1031324,1e-6);near(a.pixelsAcrossAiry,2.684,1e-9);near(a.arcsec/b.arcsec,2,1e-12);});
test('reject invalid inputs',()=>{for(const n of [2,3.2,13,NaN])assert.throws(()=>S.balmer(n));assert.throws(()=>S.doppler(500,S.c));assert.throws(()=>S.optics(550,0,10,5));assert.throws(()=>S.velocity(0,500));});

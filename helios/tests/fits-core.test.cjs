const {test}=require('node:test'),assert=require('node:assert/strict'),F=require('../fits-core.js');
function fixture(bit,values,extra=[]){const b=new ArrayBuffer(5760),u=new Uint8Array(b),v=new DataView(b);u.fill(32,0,2880);const cards=['SIMPLE  = T','BITPIX  = '+bit,'NAXIS   = 2','NAXIS1  = 2','NAXIS2  = 2',...extra,'END'];cards.forEach((c,i)=>u.set(Buffer.from(c.padEnd(80)),i*80));values.forEach((x,i)=>bit===16?v.setInt16(2880+2*i,x):v.setFloat32(2880+4*i,x));return b;}
test('signed big-endian scaling and integer blank mask',()=>{const a=F.parse(fixture(16,[-2,1,3,-32768],['BSCALE  = 2','BZERO   = 10','BLANK   = -32768']));assert.deepEqual(Array.from(a.pixels).slice(0,3),[6,12,16]);assert.equal(a.invalid,1);assert.equal(a.n,3);assert.equal(a.min,6);assert.equal(a.max,16);assert.ok(Math.abs(a.mean-34/3)<1e-12);});
test('floating point nonfinite pixel mask and file truncation',()=>{const b=fixture(-32,[1,2,3,NaN]);const a=F.parse(b);assert.equal(a.mean,2);assert.equal(a.invalid,1);assert.ok(Math.abs(a.std-Math.sqrt(2/3))<1e-12);assert.throws(()=>F.parse(b.slice(0,2890)));});
const tan=['CTYPE1  = \'RA---TAN\'','CTYPE2  = \'DEC--TAN\'','RADESYS = \'ICRS\'','CRPIX1  = 1','CRPIX2  = 1','CRVAL1  = 359.9','CRVAL2  = 20','CUNIT1  = \'deg\'','CUNIT2  = \'deg\'','CDELT1  = 0.1','CDELT2  = 0.1'];
test('FITS TAN reference pixel, RA wrap and north direction',()=>{
 const a=F.parse(fixture(16,[1,2,3,4],tan));assert.equal(a.wcs.status,'available');
 const ref=F.pixelToSky(a.wcs,1,1);assert.ok(Math.abs(ref.ra_deg-359.9)<1e-10);assert.ok(Math.abs(ref.dec_deg-20)<1e-10);
 const east=F.pixelToSky(a.wcs,2,1);assert.ok(east.ra_deg<1);assert.ok(east.dec_deg<20);
 const north=F.pixelToSky(a.wcs,1,2);assert.ok(Math.abs(north.dec_deg-(20+Math.atan(.1*Math.PI/180)*180/Math.PI))<1e-10);
});
test('No false coordinates when distortion, non-ICRS or singular transform is present',()=>{
 for(const extra of [[...tan,'A_ORDER = 2'],tan.filter(x=>!x.startsWith('RADESYS')),tan.map(x=>x.startsWith('CDELT1')?'CDELT1  = 0':x),tan.map(x=>x.startsWith('CTYPE1')?"CTYPE1  = 'RA---TAN-SIP'":x)]){
  const m=F.parse(fixture(16,[1,2,3,4],extra));assert.equal(m.n,4);assert.equal(m.wcs.status,'unsupported');assert.throws(()=>F.pixelToSky(m.wcs,1,1));
 }
 assert.equal(F.parse(fixture(16,[1,2,3,4])).wcs.status,'absent');
});
test('BUNIT contains slash within quoted FITS string; comment ignored',()=>{
 const m=F.parse(fixture(16,[1,2,3,4],["BUNIT   = 'erg/s/cm2' / units"]));assert.equal(m.bunit,'erg/s/cm2');
});

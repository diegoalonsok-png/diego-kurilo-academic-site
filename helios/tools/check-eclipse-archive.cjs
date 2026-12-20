// Run with Node from any directory. --write refreshes the lunar archive and bilingual result cells.
const fs=require('node:fs'), assert=require('node:assert/strict'), path=require('node:path');
const D=require('../helios-de441.js'), A=require('../vendor/astronomy.browser.min.js');
const X=require('../helios-eclipse.js').make(A,D);
const root=path.resolve(__dirname,'..'), base=path.join(root,'data/de441')+'/';
const file=path.join(root,'data/historical-eclipses.json'), archive=require(file);
const write=process.argv.includes('--write');
const html=['','es/'].map(prefix=>path.join(root,prefix+'historical-eclipses.html'));
const pages=html.map(f=>fs.readFileSync(f,'utf8'));
function hm(ut){
 const m=((Math.round((ut+0.5)*1440)%1440)+1440)%1440;
 return [Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
}
async function run(){
 await D.init({base,manifest:require(base+'manifest.json'),fetch:async f=>({arrayBuffer:async()=>Uint8Array.from(fs.readFileSync(f)).buffer})});
 let count=0,lunar=0;
 for(const c of archive.cases){
  const moon=c.type==='lunar', seed=c.de441.nominal.ut;
  if(moon)lunar++;
  for(const [key,sign] of Object.entries(moon?{nominal:0,minus:-1,plus:1}:{nominal:0})){
   X.setOffset(sign*c.sigma_s);
   const r=await (moon?X.lunarAt:X.solarAt)(seed,c.lat,c.lon_east);
   assert(r,c.id);
   const v=c.de441[key], diff=(r.max-v.ut)*86400;
   console.log(c.id,key,diff.toFixed(4),'s');
   if(write&&moon) Object.assign(v,{kind:r.kind,umag:r.umag,pmag:r.pmag,alt:r.alt,ut:r.max,jd:r.max+2451545});
   assert.equal(v.kind,r.kind);
   assert(Math.abs(r.max-v.ut)*86400<0.05 && Math.abs(v.jd-2451545-v.ut)*86400<0.001,c.id);
   for(const k of moon?['umag','pmag','alt']:['mag','obsc']) assert(Math.abs(r[k]-v[k])<(k==='alt'?0.001:1e-6),c.id+' '+k);
   count++;
  }
  if(!moon)continue;
  const v=c.de441.nominal;
  pages.forEach((page,es)=>{
   const pattern=new RegExp('<tr id="ecl-'+c.id+'">.*?</tr>'), row=page.match(pattern)[0];
   const cells=row.split('<td>');
   const label=x=>x.kind+(es?', mag. umbral ':', umbral mag. ')+x.umag.toFixed(2).replace('.',es?',':'.');
   cells[6]=label(v)+' · '+hm(v.ut)+' UT · '+(es?'Luna ':'Moon ')+Math.round(v.alt)+'°</td>';
   const seconds=n=>n.toFixed(1).replace('.',es?',':'.');
   cells[7]=label(c.de441.minus)+' / '+label(c.de441.plus)+'<br><small>ΔT = '+seconds(c.delta_t_s)+' ± '+seconds(c.sigma_s)+' s</small></td>';
   if(!write)assert.equal(row,cells.join('<td>'));
   pages[es]=page.replace(pattern,cells.join('<td>'));
  });
 }
 assert(lunar===4&&count===21);
 if(write){
  archive.method=archive.method.replace('HELIOS 3.1.0','HELIOS 3.0.0');
  archive.generated=new Date().toISOString().slice(0,10);
  archive.lunar_revision='Apparent geocentric directions with first-order annual aberration (helios-eclipse.js). Shadow parallax factor 1.01. Minus/plus apply -sigma_s/+sigma_s to nominal Delta T. Internal reproducibility only.';
  fs.writeFileSync(file,JSON.stringify(archive,null,1)+'\n');
  html.forEach((f,i)=>fs.writeFileSync(f,pages[i]));
 }
}
run().catch(e=>{console.error(e);process.exitCode=1});

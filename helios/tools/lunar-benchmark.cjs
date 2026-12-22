// node tools/lunar-benchmark.cjs [--write] from any directory. No network needed.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const A=require('../vendor/astronomy.browser.min.js');
const {jdFromCalendar}=require('../helios-astrometry.js');
const archive=require('../data/historical-eclipses.json');
require('../helios-deltat.js').install(A);
// NASA/GSFC Five Millennium Catalog of Lunar Eclipses, greatest eclipse (TD).
const records=[
 ['babylon-721','03072','-0799--0700',-720,3,20,'00:20:20',1.5227],
 ['nicias-413','03842','-0499--0400',-412,8,28,'01:15:33',1.0804],
 ['gaugamela-331','04036','-0399--0300',-330,9,20,'22:24:32',1.2105],
 ['pydna-168','04406','-0199--0100',-167,6,21,'22:04:14',1.2517]
];
const pad=n=>String(n).padStart(2,'0');
const cases=records.map(([id,number,century,y,m,d,td,umag])=>{
 const peak=archive.cases.find(c=>c.id===id).de441.nominal;
 assert.equal(peak.kind,'total');
 const tt=new A.AstroTime(peak.ut).tt;
 const seconds=Math.round((tt-(jdFromCalendar(y,m,d,'julian')-2451545))*86400);
 assert(seconds>=0&&seconds<86400,id+' date mismatch');
 const clock=[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(pad).join(':');
 const delta=seconds-td.split(':').reduce((s,n)=>60*s+Number(n),0);
 return {id,julian_date:'-'+String(-y).padStart(4,'0')+'-'+pad(m)+'-'+pad(d),
 nasa:{number,url:'https://eclipse.gsfc.nasa.gov/LEcat5/LE'+century+'.html',td,umag},
 helios:{tt:clock,umag:+peak.umag.toFixed(4)},helios_minus_nasa_s:delta};
});
assert.equal(cases.length,archive.cases.filter(c=>c.de441.nominal.umag!=null).length);
const data={source:'NASA/GSFC Five Millennium Catalog of Lunar Eclipses, transcribed 2026-12-20',input:'historical-eclipses.json',method:'Julian calendar, astronomical years. Global greatest eclipse. HELIOS DE441 maximum in TT, independent of the ΔT model (archived UT converted back with helios-deltat.js). NASA TD compared as TT. Nearest second. umag = umbral magnitude. No fitted offsets.',cases};
function check(file,content){
 const p=path.join(__dirname,'..',file);
 if(process.argv.includes('--write'))fs.writeFileSync(p,content);
 else assert(fs.readFileSync(p,'utf8')===content,file+' differs, review before --write');
}
check('data/lunar-benchmark.json',JSON.stringify(data,null,2)+'\n');
for(const dir of ['','es/']){
 const file=dir+'historical-eclipses.html', html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
 const rows=cases.map(({julian_date,nasa,helios,helios_minus_nasa_s:s})=>{
 const fmt=v=>v.toFixed(4).replace('.',dir?',':'.');
 return '<tr><th scope="row"><a href="'+nasa.url+'">'+nasa.number+'</a></th><td>'+julian_date+'</td><td>'+nasa.td+'</td><td>'+helios.tt+'</td><td>'+(s>0?'+':'')+s+'</td><td>'+fmt(nasa.umag)+'</td><td>'+fmt(helios.umag)+'</td></tr>';
 }).join('\n');
 const marker=/<!--lunar-start-->[\s\S]*?<!--lunar-end-->/;
 assert(marker.test(html));
 check(file,html.replace(marker,'<!--lunar-start-->\n'+rows+'\n<!--lunar-end-->'));
}
console.log(cases.map(c=>[c.id,c.helios_minus_nasa_s]));

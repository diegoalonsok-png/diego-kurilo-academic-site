/* Run from a checkout with Node 22+. No network or external packages. */
'use strict';
const path = require('node:path');
const fs = require('node:fs/promises');
const {reproduce,csv} = require('../sampling.js');
const dir = path.join(__dirname,'..');
const read = file => fs.readFile(path.join(dir,file),'utf8');
const spanish = {Sun:'Sol',Mercury:'Mercurio',Venus:'Venus',Moon:'Luna',Mars:'Marte',
  Jupiter:'Júpiter',Saturn:'Saturno',Uranus:'Urano',Neptune:'Neptuno',Pluto:'Plutón'};
const fields = ['rms','max','reduced','date','share'];
function table(data) {
  return data.map(({id,name,daily,decades}) => {
    const attrs = (s,o) => fields.map(k=>'data-'+s+'-'+k+'="'+(k==='date'?o[k]:o[k].toFixed(8))+'"').join(' ');
    const cell = (s,o) => '<td class="'+s+'"><a href="science.html?target='+id+'&amp;sample='+s+
      '#reference">'+o.rms.toFixed(3)+'</a></td>';
    return '<tr data-naif="'+id+'" '+attrs('a',daily)+' '+attrs('b',decades)+'>'+
      '<th scope="row"><span data-es="'+spanish[name]+'">'+name+'</span></th>'+
      '<td class="plot" aria-hidden="true"><div style="--a:'+(daily.rms/16*100).toFixed(5)+'%;--b:'+
      (decades.rms/16*100).toFixed(5)+'%"><i></i></div></td>'+cell('daily',daily)+cell('decades',decades)+'</tr>';
  }).join('\n');
}
async function generate() {
  const {data,archives} = await reproduce(read);
  const html = await read('sampling.html');
  const block = /<!-- begin paired data -->[\s\S]*?<!-- end paired data -->/;
  if (!block.test(html)) throw Error('Missing paired data block');
  await fs.writeFile(path.join(dir,'sampling.html'),html.replace(block,
    '<!-- begin paired data -->\n'+table(data)+'\n<!-- end paired data -->'));
  await fs.writeFile(path.join(dir,'data/sampling-01.csv'),csv(archives));
}
if(require.main === module) generate().catch(e=>{console.error(e);process.exitCode=1});
module.exports = {table};

// From helios/ run node tools/academic-register.cjs [--write] after editing data/academic-register.json.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const {pages,categories,edited}=require('../data/academic-register.json');
const file=p=>path.resolve(__dirname,'..',p);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ids=pages.map(p=>p.id);
assert.equal(ids.length,new Set(ids).size);
for(const lang of ['es','en']){
 const es=lang==='es',L=(a,b)=>es?a:b,prefix=es?'es/':'';
 const docs=fs.readdirSync(file(prefix)).filter(p=>p.endsWith('.html')&&fs.readFileSync(file(prefix+p),'utf8').includes('helios-lang.js')).map(p=>p.slice(0,-5));
 assert.deepEqual(docs.sort(),ids.slice().sort());
 const rows=pages.map(p=>{
  const t=p[lang];assert(t.record&&t.limit&&t.title&&categories[p.category]?.[lang]);
  const links=p.files.map(f=>{
   assert(fs.existsSync(file('data/'+f)),f);
   return '<br><a href="data/'+f+'" download>'+escape(f)+'</a>';
  }).join('');
  const labels=[L('Tipo','Type'),L('Qué registrar','What to record'),L('Límite de interpretación','Interpretive limit')];
  return '<tr id="record-'+p.id+'" data-kind="'+p.category+'"><th scope="row"><a href="'+prefix+p.id+'.html">'+escape(t.title)+'</a>'+links+'</th><td data-column="'+labels[0]+'">'+categories[p.category][lang]+'</td><td data-column="'+labels[1]+'">'+escape(t.record)+'</td><td data-column="'+labels[2]+'">'+escape(t.limit)+'</td></tr>';
 }).join('\n');
 const options=Object.entries(categories).map(([k,v])=>'<option value="'+k+'">'+v[lang]+'</option>').join('');
 const block='<!--register-start-->\n<section id="scope-register" style="padding:16px;scroll-margin-top:6rem">'+
 '<h2>'+L('Registro metodológico por página','Methodological register by page')+'</h2>'+
 '<p>'+L('La categoría describe la función principal de cada página. No es una nota de calidad ni acredita revisión por pares. La columna de registro indica qué conviene conservar al citar un resultado. Algunos datos deben anotarse manualmente.','The category describes the primary function of each page. It is neither a quality rating nor evidence of peer review. The record column lists what to retain when citing a result. Some details require manual recording.')+'</p>'+
 '<p>'+L('Revisión editorial','Editorial update')+' · '+edited+' · <a download href="data/academic-register.json">'+L('Registro bilingüe','Bilingual register')+' (JSON)</a></p>'+
 '<div id="scope-tools" hidden><label>'+L('Buscar','Search')+' <input id="scope-query" type="search" maxlength="100"></label> <label>'+L('Evidencia','Evidence')+' <select id="scope-kind"><option value="">'+L('Todas','All')+'</option>'+options+'</select></label> <button type="button" id="scope-clear">'+L('Restablecer','Reset')+'</button> <button type="button" id="scope-save">'+L('Exportar selección','Export selection')+' (CSV)</button> <output id="scope-count" aria-live="polite"></output></div>'+
 '<div class="scroll"><table id="scope-table" class="hx-table"><caption>'+L('Guía de lectura y reproducibilidad','Reading and reproducibility guide')+'</caption><thead><tr>'+[L('Página y archivos','Page and files'),L('Tipo','Type'),L('Qué registrar','What to record'),L('Límite de interpretación','Interpretive limit')].map(t=>'<th scope="col">'+t+'</th>').join('')+'</tr></thead><tbody>\n'+rows+'\n</tbody></table></div></section>\n<!--register-end-->';
 const target=file(prefix+'academic-standards.html'),original=fs.readFileSync(target,'utf8');
 const html=original.replace(/<!--register-start-->[\s\S]*?<!--register-end-->\n?/,'').replace('<section id="validation-register"',block+'\n<section id="validation-register"');
 assert(html.includes(block));
 if(process.argv.includes('--write'))fs.writeFileSync(target,html);
 else assert(html===original,'Stale register in '+lang);
 console.log(lang,docs.length,'pages');
}

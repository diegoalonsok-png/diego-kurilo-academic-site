// Run after updating the royal catalogues. Keep search data independent of the sky and rendering code.
const K=require('../egypt-kings.js'), P=require('../egypt-pharaohs.js'), KL=require('../egypt-kinglists.js');
require('../egypt-register.js')(K,KL,P);
const names=new Map(P.names.map(n=>[n.d+'|'+n.name,n]));
const rows=K.kings.map(k=>{
 const x=names.get(k.d+'|'+k.name)||k.xe||{};
 return [k.name,k.aka,k.cart,k.xe?.tag,x.es,x.pre,x.nom,x.afr?.[0],x.eus?.[0]].filter(Boolean).join(' ');
});
require('node:fs').writeFileSync(require('node:path').join(__dirname,'../data/royal-search.json'),JSON.stringify(rows,null,1)+'\n');

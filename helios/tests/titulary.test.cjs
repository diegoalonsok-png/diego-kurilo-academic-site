'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const G=require('../egypt-glyphs'),P=require('../egypt-pharaohs'),L=require('../egypt-kinglists'),E=require('../helios-egyptcal'),C=require('../royal-calendar');
const K=require('../egypt-register')(require('../egypt-kings'),L,P);
const by=id=>P.names.find(n=>n.d+'|'+n.name===id);
test('Every sign of every royal name can be drawn and its Unicode text matches',()=>{
 for(const n of P.names)for(const [q,t] of [[n.qp,n.gp],[n.qn,n.gn],[n.qh,n.gh]]){
  if(!q)continue;
  assert(q.split(/[-:*]/).every(c=>G.signs[c]),n.name+' '+q);
  assert.equal(G.text(q),t,n.name);
  assert(!/NaN|undefined/.test(G.svg(q,n.nom)),n.name);
 }
});
test('Collated writings of names that were wrong before December 2026',()=>{
 assert.equal(by('25|Taharqo').qn,'N17:O4-E23:N29');
 assert.equal(by('22|Sheshonq I').qn,'M8:M8-N35:N29');
 assert.equal(by('26|Necho II').qn,'N35:E1-G43');
 assert.equal(by('4|Khufu').gn,'𓐍𓅱𓆑𓅱');
 assert.equal(by('18|Thutmose III').gp,'𓇳𓏠𓆣');
});
test('Abydos keeps repeated signs and all 76 cartouches',()=>{
 assert.equal(L.abydos.length,76);
 assert.equal(L.abydos[1].g,'𓏏𓏏𓇋');assert.equal(L.abydos[4].g,'𓈈𓈈');assert.equal(L.abydos[27].g,'𓂓𓂓𓇋');
 for(const a of L.abydos)assert(a.q.split(/[-:*]/).every(c=>c==='?'||G.signs[c]),a.txt);
});
test('Turin rows point to kings of this register, with the Sobekhoteps uncrossed',()=>{
 const ids=new Set(K.kings.map(k=>k.d+'|'+k.name));
 for(const t of L.turin)if(t.k)assert(ids.has(t.k),t.r+' '+t.k);
 const row=r=>L.turin.find(t=>t.r===r).k;
 assert.equal(row('7.15'),'13|Sobekhotep II');assert.equal(row('7.19'),'13|Sobekhotep I');
});
test('Persian New Years fall in spring, Roman reigns are ordered, estimates are ranges',()=>{
 for(const y of Object.values(C.persianYearOne)){const [Y,m]=E.julianFromJdn(C.nisan(E,y));assert.equal(Y,1-y);assert(m===3||m===4)}
 assert.deepEqual(E.julianFromJdn(C.nisan(E,521)),[-520,4,14]);
 assert.equal(C.emperors.length,30);
 for(const r of C.emperors)assert(C.jdn(E,r.accession)<C.jdn(E,r.end),r.king);
 for(const k of K.kings)if(k.est){assert(!k.from);const [a,b]=k.est;assert(!a||!b||a>=b,k.name)}
});

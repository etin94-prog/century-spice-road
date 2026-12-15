const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),fs=require('node:fs'),cool=require('./cept-capacity.cjs');
const editions=['ps2','dc','saturn','ps1','3ds','saga','revolt','begins'];
const report=[];
for(const ed of editions){
 cool();
 const C=E.createEdition(ed),L=lab(C);
 for(const id of L.all){
   const {probes,...card}=L.profile(id),c=C.cards[id];
   const clauses=String(card.ability).split(/\s+[;/]\s+|\s*♦\s*/).filter(Boolean);
   report.push({...card,ed,uid:ed+'/'+id,printed:c.catalog?.stats,clauses,
    coverage:probes.map(p=>p.label),kind:card.kind,
    flags:['first','last','support','stationary','ban','effect','neutralizes','reflects','scroll'].filter(k=>c[k]&&c[k]?.length!==0)});
 }
}
const summary=Object.fromEntries(editions.map(ed=>{
 const subset=report.filter(r=>r.ed===ed);
 return [ed,[subset.length,subset.filter(r=>!r.coverage.length).length,subset.filter(r=>!r.ability||r.ability==='-').length]];
}));
console.log('cards, no registered probe, no descriptive text',summary);
if(new Set(report.map(x=>x.uid)).size!==3501)throw Error('card set changed');
fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2));

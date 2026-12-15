const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),fs=require('node:fs');
const report={};
for(const ed of ['ps2','dc','saturn','ps1','3ds','saga','revolt','begins']){
 const L=lab(E.createEdition(ed));
 const rows=report[ed]=L.all.map(i=>{
   const {probes,...card}=L.profile(i);
   return {...card,checks:probes.map(p=>({label:p.label,cases:p.tests.map((_,n)=>L.inspect(p,n))}))};
 });
 const tested=rows.flatMap(c=>c.checks.flatMap(t=>t.cases));
 const bad=tested.filter(t=>t.status!=='pass');
 console.log(ed,rows.length,tested.length,bad.length);
 if(!tested.length||bad.length){console.log(bad.slice(0,8).map(t=>[t.config.spell??t.config.left??t.config.right??t.config.defender,t.status,t.expected,t.actual]));process.exitCode=1}
}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2));

const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),fs=require('node:fs'),vm=require('node:vm');
const ctx=vm.createContext({CepterAllBattleScripts:require('../dist/cept-all-editions-battle-scripts'),CepterBattleRouter:require('../dist/battle-scripts/cept-edition-battle-router')});
vm.runInContext(fs.readFileSync(require.resolve('../dist/cept-battle-motion'),'utf8')+'\nglobalThis.M=CepterBattleMotion;',ctx);
const M=ctx.M,rows=[],groups=new Map();
for(const ed of ['ps2','dc','saturn','ps1','3ds','saga','revolt','begins']){
 const C=E.createEdition(ed),L=lab(C);
 for(const id of L.all){
   const {kind}=C.cards[id],key=L.key(id),row={id,ed,key,kind};
   if(kind==='spell'){
     const style=M.spellFor(C,id);
     row.pattern=style?.pattern;row.fx=style?.fx;
     if(!style)row.issue='no spell script';
   }else{
     const a=kind==='creature'?id:L.defaults.attacker,item=kind==='item'?id:null;
     const m=M.resolve(C,a,item),f=m.motion.keyframes;
     row.motion=m.motionName;row.fx=m.fx;row.sound=m.sound.impact;
     row.length=m.motion.durationMs;
     row.path=f.map(k=>[k.offset,k.dx,k.tyPct,k.rot,k.rotY,k.sx,k.sy]);
     if(!row.path.flat().every(Number.isFinite)||f.length<2||!f.some(k=>k.dx||k.tyPct||k.rot))row.issue='invalid movement';
     if(kind==='creature'){
       const tag=JSON.stringify([ed,row.path,row.fx,row.length,row.sound]);
       if(!groups.has(tag))groups.set(tag,[]);
       groups.get(tag).push(row);
     }
   }
   rows.push(row);
 }
}
const similar=[...groups.values()].filter(a=>a.length>1).sort((a,b)=>b.length-a.length).map(g=>({ed:g[0].ed,motion:g[0].motion,fx:g[0].fx,keys:g.map(r=>r.key)}));
console.log(rows.length,'issues',rows.filter(r=>r.issue).length,'similar groups',similar.length,'cards',similar.flatMap(g=>g.keys).length,similar.slice(0,2).map(g=>[g.ed,g.motion,g.fx,g.keys.slice(0,5)]));
fs.writeFileSync(process.argv[2],JSON.stringify({rows,similar}));
if(rows.some(r=>r.issue))console.log(rows.filter(r=>r.issue).slice(0,2));

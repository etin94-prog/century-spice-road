const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),cool=require('./cept-capacity.cjs'),fs=require('node:fs');
const out=[];
for(const ed of ['ps2','dc','saturn','ps1','3ds','saga','revolt','begins']){
 const C=E.createEdition(ed),L=lab(C);
 for(const id of L.spells){
   cool();
   const key=L.key(id),c=C.cards[id],x=L.profile(id).probes[0].tests[0].x;
   const r=L.run(x,true),ev=r.events?.[0],errors=[];
   if(!ev?.event||ev.event.spellId!==id||!ev.before)throw Error(ed+'/'+key);
   const diffs=[];
   function compare(a,b,path){
     if(a===b)return;
     if(a&&b&&typeof a==='object'&&typeof b==='object'){
       for(const k of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[k],b[k],path+'.'+k);
     }else diffs.push([path,a,b]);
   }
   compare(ev.before,ev.after,'');
   const g=r.game;
   if(g.players.some(p=>!Number.isFinite(p.cash)||p.hand.some(i=>!C.cards[i])))errors.push('player');
   if(g.tiles.some(t=>t.unit&&(!C.cards[t.unit.id]||!Number.isFinite(t.unit.hp))))errors.push('land');
   const target=r.actions.find(a=>a[0]==='targetLand')?.[1],checks=[];
   function assertValue(label,actual,expected){
     checks.push({label,actual,expected});
     if(actual!==expected)errors.push(label);
   }
   if(key==='magicbolt')assertValue('damage',ev.before.tiles[target].unit.hp-g.tiles[target].unit.hp,20);
   if(/^holyword\d+$/.test(key)){
     const seat=r.actions.find(a=>a[0]==='targetPlayer')?.[1];
     if(seat!=null)assertValue('word',g.players[seat].word,Number(key.slice(8)));
   }
   if(key==='manna'&&/50/.test(c.catalog?.ability||''))assertValue('gain',g.players[0].cash,9000-c.cost+50);
   out.push({ed,key,id,x,actions:r.actions,signal:ev.event.type,diffs,checks,errors});
 }
}
fs.writeFileSync(process.argv[2],JSON.stringify(out));
const bad=out.filter(r=>r.errors.length);
console.log(out.length,'spells',out.filter(r=>r.checks.length).length,'specific checks',bad.length,'errors',bad.slice(0,6).map(r=>[r.ed,r.key,r.errors,JSON.stringify(r.checks)]));
if(bad.length||out.length!==1043)process.exitCode=1;

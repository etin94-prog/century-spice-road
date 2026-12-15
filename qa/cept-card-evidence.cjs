const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),cool=require('./cept-capacity.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const cards=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),out=[];
for(const ed of new Set(cards.map(c=>c.ed))){
 const C=E.createEdition(ed),L=lab(C),gear=['weapon','armor','scroll','tool'].map(category=>L.items.find(i=>C.cards[i].category===category));
 const base=L.defaults.attacker;
 for(const row of cards.filter(r=>r.ed===ed&&!r.coverage.length)){
   cool();
   const {id,key,kind,printed,uid}=row,c=C.cards[id],checks=[],battle=[];
   function check(rule,want,got){checks.push({rule,want,got,pass:want===got})}
   const stats=printed?.match(/ST[: ](\d+)\s*(?:· )?HP[: ](\d+)/),price=printed?.match(/(?:G:|^| )(\d+)G?$/);
   if(stats){check('printed ST',Number(stats[1]),c.st);check('printed HP',Number(stats[2]),c.hp)}
   if(price)check('printed cost',Number(price[1]),c.cost);
   const configs=kind==='creature'?[{attacker:id},{defender:id}]:[{left:id},{right:id}];
   if(kind==='creature'){
     const limits=(c.catalog?.equipment||'').toLowerCase();
     for(const item of gear)if(item!=null&&c.catalog&&typeof c.catalog.equipment==='string'){
       const category=C.cards[item].category;
       check('equip '+category,!limits.includes(category),C.canEquip(c,C.cards[item]));
     }
   }
   for(const config of configs){
     const x={...L.defaults,defender:base,...config};
     const r=L.run(x),b=r.battle;
     check('resolve '+Object.keys(config)[0],'resolved',r.status);
     if(!b)continue;
     const index=x.left!=null?0:1;
     if(kind==='item')check('gear '+index,id,index?b.defItem:b.atkItem);
     else {
       const side=config.attacker!=null?0:1;
       check('initial unit',id,b.presentation.initialForms[side]);
       if(key==='ambermosquito')check('rat form','giantrat',L.key(b.forms[side]));
       if(key==='doppelganger')check('copy form',base,b.forms[side]);
       if(key==='baldanders')check('random form',true,L.creatures.includes(b.forms[side]));
     }
     battle.push({config:x,stats:[b.attackST,b.defendST],hp:b.startHP,strikes:b.strikes.map(t=>[t.effect,t.side,t.hp]),notes:b.lines,settled:b.settled});
   }
   out.push({uid,key,checks,battle,remaining:row.ability&&row.ability!=='-'?'independent skill assertion':'missing description or ordinary card'});
 }
}
const bad=out.flatMap(r=>r.checks.filter(c=>!c.pass).map(c=>[r.uid,r.key,c.rule,c.want,c.got]));
fs.writeFileSync(process.argv[3],JSON.stringify(out));
console.log(out.length,out.flatMap(r=>r.checks).length,bad.length,bad.slice(0,12));
assert.equal(out.length,1911);if(bad.length)process.exitCode=1;

const E=require('../dist/cept-engine'),lab=require('../dist/cept-lab-core'),assert=require('node:assert/strict');
const C=E.createEdition('begins'),L=lab(C),copy=x=>JSON.parse(JSON.stringify(x)),id=k=>L.all.find(i=>L.key(i)===k);
const status=new Set('holyword1 holyword6 antielement antimagic barrier bindingmist blackout camouflage disease dreamterrain drought fairylight fog greed haste holyword3 landprotection massphantasm mutation peace phantasm quicksand revelation senility silence slow spiritwalk telegnosis triumph vitality blasttrap culdra footrace holyword8 immobilize liquidform metalform scarestorm'.split(' '));
assert.equal(L.spells.length,120);
let fees=0,art=0,cancels=0;
for(const i of L.all){
 const c=C.cards[i],k=L.key(i);
 if(c.kind==='spell')assert.equal(c.catalog.timing,status.has(k)?'지속 주문':'즉시 주문',k);
 const dmg=c.catalog.ability.match(/Forbidden Art: (\d+) damage/);
 if(dmg){
  const b=L.run({...L.defaults,attacker:i,defender:id('fighter')}).battle;
  assert.equal(b.attackST,+dmg[1],k);
  assert.match(b.strikes[0].notes.join(' '),new RegExp(dmg[1]+' 피해'),k);
  art++;
 }
 if(!c.catalog.additionalCost)continue;
 fees++;
 const s=C.start(2,2,12000,'begins-1'),p=s.players[0];
 const lands=s.tiles.flatMap((t,j)=>C.territoryType(t.type)?[j]:[]);
 const t=s.tiles[lands[0]],food=id('chainmail');
 p.pos=lands[0];p.cash=9000;p.hand=[i,food];
 s.players[1].hand=[food];s.players[1].cash=9000;s.players[1].pos=lands[1];
 let action;
 if(c.kind==='creature'){
  s.phase='land';action=['summon',0];
  const need=c.catalog.additionalCost.split(',').filter(x=>x!=='+[]');
  const elements=[...'RBGY'];
  t.type=elements.findIndex(e=>!c.catalog.placement.includes(e));
  for(const [n,token] of need.entries()){
   assert.match(C.creatureProblem(s,0,i,t,'summon'),/영지/,k);
   Object.assign(s.tiles[lands[n+1]],{type:'RBGY'.indexOf(token),owner:0,unit:{id:id('fighter'),hp:40}});
  }
  assert.equal(C.creatureProblem(s,0,i,t,'summon'),'',k);
 }else{
  action=['cast',0];
  for(const [j,owner] of [[0,1],[1,0]])Object.assign(s.tiles[lands[j]],{owner,type:1,level:5,unit:{id:id('fighter'),hp:40}});
 }
 if(c.catalog.additionalCost.includes('+[]')){
  const poor=copy(s);poor.players[0].hand=[i];
  assert.ok(!C.play(poor,action),k);
  assert.ok(C.play(s,action),k);
  assert.equal(s.phase,'sacrifice');
  const saved=copy(s);
  assert.ok(!C.play(saved,['sacrifice',0]));
  assert.ok(C.play(saved,['sacrificeCancel']),k);
  assert.equal(saved.players[0].cash,9000);
  assert.deepEqual(saved.players[0].hand,[i,food]);
  assert.ok(!saved.pendingCard);
  assert.ok(C.play(saved,action));
  assert.ok(C.play(saved,['sacrifice',1]));
  assert.ok(C.play(s,['sacrifice',1]));
  assert.deepEqual(saved.players[0].hand,p.hand,k);
  assert.equal(saved.players[0].cash,p.cash,k);
  assert.ok(!p.hand.includes(food),k);
  cancels++;
 }else assert.ok(C.play(s,action),k);
 assert.equal(p.cash,9000-c.cost,k);
}
assert.deepEqual([fees,art,cancels],[94,9,32]);
console.log('Begins: 120 spells, 94 costs, 9 forbidden arts, 32 cancel/reload/retry');
const story=require('../dist/cept-edition-story'),profile=story.initial();
assert.equal(story.titles(C,profile).filter(r=>r.open).length,1);
for(const i of L.all.filter(i=>['N','S','R'].includes(C.cards[i].catalog.rarity)))profile.cards[L.key(i)]=1;
profile.cleared=story.stages('begins');
assert.equal(story.titles(C,copy(profile)).filter(r=>r.open).length,15);
const R=E.createEdition('revolt');
let forks=0;
for(const map of Object.keys(R.maps)){
 const at=R.maps[map].links.findIndex(x=>x.length>2);
 if(at<0)continue;
 for(const mode of ['low','fixed','zero']){
  const s=R.start(2,2,0,map),p=s.players[0];p.pos=at;
  if(mode==='fixed')p.word=1;
  const random=Math.random;let n=0;
  try{
   Math.random=()=>mode==='low'&&n++===1?.18:0;
   assert.ok(R.play(s,['roll']));
  }finally{Math.random=random}
  assert.equal(s.die,mode==='zero'?12:1,map);
  if(mode==='zero')continue;
  if(R.maps[map].pathSwitches?.[at]){
   assert.equal(p.pos,R.maps[map].pathSwitches[at][1],map);
   continue;
  }
  assert.equal(s.phase,'fork',map);
  const choices=R.choices(s);
  assert.ok(choices.length>=2);
  for(const a of choices){
   const b=copy(s),preview=R.routePreview(b,a);
   assert.ok(R.play(b,a));
   assert.equal(b.players[0].pos,preview.at,map);
   forks++;
  }
 }
}
console.log('Revolt fork choices',forks);

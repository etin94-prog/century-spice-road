import test from 'node:test'
import assert from 'node:assert/strict'
import * as B from '../dist/ins-battle.mjs'
import * as G from '../dist/ins-game.mjs'
import * as C from '../dist/ins-cards.mjs'
const u=(id,props={})=>({...B.card(id),hp:C.cards[id].h,...props})
function setup(){
 const g=G.fresh(43);B.fight(g)
 Object.assign(g.b,{hand:[],me:B.blank(4),foe:B.blank(4),q:B.blank(4),remaining:[],deck:['wolf','bear','cat'].map(B.card)})
 return g
}
function turn(g){
 assert.ok(B.bell(g));let count=0
 while(g.b.stage==='attack'){B.tick(g);assert.ok(++count<20)}
}
test('all catalog references, pools, item descriptions and costs resolve',()=>{
 for(const c of Object.values(C.cards)){
  assert.ok(c.h>0&&c.p>=0);assert.ok(C.costText(c.cost))
  for(const s of c.s)assert.ok(C.sig[s],c.id+' '+s)
 }
 for(const id of [...C.actPools.flat(),...C.factoryPool,...C.modDecks.flat(),...C.modBeasts,...C.modRare])assert.ok(C.cards[id],id)
 assert.deepEqual(Object.keys(C.items).sort(),Object.keys(C.itemHelp).sort())
})
test('blue is a gem, never blood, and two colors may come from one Mox',()=>{
 const g=setup(),b=g.b;b.me[0]=u('gb');b.hand=[u('seer'),u('bleene')]
 assert.equal(C.costKind('blue'),'gem');assert.equal(C.costText('blue'),'청색 목스')
 assert.ok(B.play(g,0,[],1));assert.equal(b.hand.length,2);assert.ok(B.play(g,0,[],2))
 assert.ok(B.activate(g,2,'scholar'));assert.equal(b.me[2],null)
})
test('gem dependency and gemified cost, power and health track changes',()=>{
 const g=setup(),b=g.b;g.act=3;b.me[0]=u('magnus');b.me[1]=u('knight');b.hand=[u('gun',{gemified:true})];b.energy=2
 assert.ok(B.play(g,0,[],2));assert.equal(b.me[2].hp,3);assert.equal(B.power(b,'me',2),2)
 B.hammer(g,0);assert.equal(b.me[1],null);assert.equal(b.me[2].hp,1);assert.equal(B.power(b,'me',2),1)
})
test('altar distinguishes innate stats and transferred item ability',()=>{
 const g=setup();g.deck=['hand','rat','wolf'].map(B.card);g.event={kind:'altar',options:[]}
 assert.deepEqual(G.candidates(g),[1]);G.choose(g,1);G.choose(g,2)
 g.b.hand=[{...g.deck[1],hp:2,cost:'-'}];g.items=[];B.play(g,0,[],0);assert.equal(g.items.length,1)
})
test('magpie selection survives save, consumes no ordinary draw and blocks bell',()=>{
 let g=setup();g.b.hand=[u('magpie',{cost:'-'})];B.play(g,0,[],1)
 g=JSON.parse(JSON.stringify(g));assert.equal(B.pending(g.b),'search');assert.ok(!B.bell(g))
 assert.ok(B.resolve(g,'deck',1));assert.equal(g.b.hand[0].id,'bear');assert.equal(g.b.stage,'play')
})
test('two draws per turn, opening goat, and smoke per spare candle',()=>{
 const g=G.fresh(11);g.lives=3;g.meta.smoke=3;g.boons=['draw','goat'];B.fight(g,true)
 assert.equal(g.b.hand.filter(x=>x.id==='greatSmoke').length,2);assert.equal(g.b.me[1].id,'goat')
 turn(g);assert.ok(B.draw(g,'side'));assert.equal(g.b.stage,'draw');B.draw(g,'side');assert.equal(g.b.stage,'play')
})
test('ice opens, corpse eater fills ordinary death but not a sacrifice',()=>{
 const g=setup();g.act=2;g.items=['ice'];B.item(g,0);B.play(g,0,[],0);B.hammer(g,0)
 assert.equal(g.b.me[0].id,'bones');g.b.hand=[u('maggot')];B.hammer(g,0);assert.equal(g.b.me[0].id,'maggot')
 g.b.hand=[u('maggot'),u('stoat')];B.play(g,1,[0],0);assert.equal(g.b.hand[0].id,'maggot')
})
test('queen generates worker and both count toward attack',()=>{
 const g=setup();g.b.hand=[u('queen',{cost:'-'})];B.play(g,0,[],0)
 assert.equal(g.b.hand[0].id,'ant');g.b.me[1]=g.b.hand.pop();assert.equal(B.power(g.b,'me',0),2)
})
test('larva grows twice and retains transferred sigils',()=>{
 const g=setup();g.b.me[1]=u('larva',{s:['grow','prick']});turn(g);assert.equal(g.b.me[1].id,'pupa')
 B.draw(g,'side');turn(g);assert.equal(g.b.me[1].id,'moth');assert.equal(g.b.me[1].p,7);assert.ok(B.has(g.b.me[1],'prick'))
})
test('a single attack conduit gives one point, energy and factories require a circuit',()=>{
 const g=setup(),b=g.b;b.me=[u('wire'),u('gun'),null,u('nullWire')]
 assert.equal(B.power(b,'me',1),2);b.me[3]=u('energyWire');b.energy=3;b.hand=[u('gun')]
 B.play(g,0,[],2);assert.equal(b.energy,3);b.me[2]=null;b.me[3]=u('factoryWire');turn(g)
 assert.equal(b.me[2].id,'bot')
})
test('activated effects reject insufficient resources and charge on success',()=>{
 const g=setup(),b=g.b;b.me[0]=u('heap');assert.ok(!B.activate(g,0,'enlarge'))
 b.bones=2;assert.ok(B.activate(g,0,'enlarge'));assert.equal(b.bones,0);assert.equal(b.me[0].hp,2)
 b.me[1]=u('zap');b.foe[1]=u('sq');assert.ok(B.activate(g,1,'zap'));assert.equal(b.foe[1],null)
})
test('latch waits for target and shield prevents one hit',()=>{
 const g=setup();g.act=3;g.b.me=[u('latchShield'),u('gun'),null,null];g.b.foe[1]=u('bear')
 B.hammer(g,0);assert.equal(B.pending(g.b),'armor');B.resolve(g,'me',1);turn(g)
 assert.equal(g.b.me[1].hp,1);assert.ok(!g.b.me[1].shield)
})
test('sniper chooses an open lane',()=>{
 const g=setup();g.b.me[1]=u('sniper',{aim:0});g.b.foe[1]=u('rock');turn(g);assert.equal(g.b.scale,1)
})
test('totem parts persist, amalgam matches every tribe',()=>{
 const g=setup();g.heads=['개'];g.bases=[];g.event={kind:'wood',options:['fly']};G.choose(g,0);G.choose(g,0)
 g.deck=[B.card('amalgam')];B.fight(g);assert.ok(B.has(g.b.hand.find(x=>x.id==='amalgam'),'fly'))
})
test('trial thresholds ignore non-sigil variable stats and check the sampled ring',()=>{
 const g=setup();assert.ok(!G.passed(g,'반지',[u('wolf')]))
 assert.ok(G.passed(g,'반지',[u('ouro')]));assert.ok(G.passed(g,'혈족',[u('wolf'),u('amalgam')]))
 assert.ok(!G.passed(g,'인장',[u('mirror'),u('hand'),u('ant')]))
 assert.ok(G.passed(g,'피',[u('urayuli')]))
})
test('challenge-only items unlock in sequence and rotate without moving queue',()=>{
 const g=G.challenge(4,0,['aqua']);assert.ok(!C.lootPool(g).includes('glass'))
 for(let n=0;n<3;n++){g.meta.paintReady=true;G.claimPainting(g)}
 assert.ok(C.lootPool(g).includes('glass'));B.fight(g);assert.equal(g.b.hand[0].id,'aqua')
 g.items=['bleach','clock','skin'];g.b.foe=[u('bull'),null,null,null];const q=structuredClone(g.b.q)
 B.item(g,0);assert.deepEqual(g.b.foe[0].s,[]);B.item(g,0);assert.equal(g.b.foe[1].id,'bull');assert.deepEqual(g.b.q,q)
 B.item(g,0,1);assert.equal(g.b.hand.at(-1).id,'hide')
})
test('morsel and sacrifice counter affect the summoned card',()=>{
 const g=setup();g.b.me[0]=u('meal');g.b.me[1]=u('sq');g.b.hand=[u('hart')]
 assert.ok(B.play(g,0,[0,1],1));assert.equal(g.b.me[1].hp,4);assert.equal(B.power(g.b,'me',1),2)
})
test('four spore experiments grant the key and the secret fight awards a fused bot',()=>{
 const g=setup();g.act=2;g.reserve=[]
 for(const [id] of G.experiments){g.reserve.push(B.card(id),B.card(id));assert.ok(G.experiment(g))}
 assert.ok(g.sporeKey);G.factory(g);G.secret(g);assert.ok(g.b.myco)
 g.b.me[0]=u('heavy',{p:6});turn(g);assert.equal(g.b.specimen.name,'균사봇')
 g.b.foe.fill(null);B.draw(g,'side');turn(g);G.settle(g);assert.ok(g.mycoDone);assert.equal(g.deck.at(-1).name,'균사봇')
})
test('accepting surrender awards no extra currency',()=>{
 const g=setup();g.b.me[0]=u('stoat');turn(g);assert.ok(g.b.surrender);B.surrender(g,true);G.settle(g);assert.equal(g.money,0)
})
test('mycologist offers independent duplicates if the deck has no pair',()=>{
 const g=G.fresh(1);g.deck=['stoat','bull','wolf'].map(B.card);g.rows=[['merge']]
 G.visit(g,0);assert.equal(g.event.kind,'pick');assert.equal(g.event.options.length,3)
 G.choose(g,0);assert.equal(g.deck.length,4)
 const original=g.deck.find(x=>x.id===g.deck[3].id)
 assert.notEqual(original,g.deck[3])
})
test('early fire stops after one upgrade, later safe fire stops after four',()=>{
 for(const [runs,n] of [[1,1],[5,4]]){
  const g=G.fresh(1);g.meta.runs=runs;g.safeFire=true;g.rows=[['fire']]
  G.visit(g,0);g.event.stat='p'
  for(let j=0;j<n;j++)G.choose(g,0)
  assert.equal(g.deck[0].p,1+n);assert.equal(g.screen,'map')
 }
})

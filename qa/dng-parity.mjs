import test from 'node:test'
import assert from 'node:assert/strict'
import {card,plain,pack,catalog,chips,charms,charmStates,total} from '../dist/dng-cards.mjs'
import {startBattle,battleAction as move,useOK} from '../dist/dng-battle.mjs'
import {profile,begin,act,upgradeProfile} from '../dist/dng-world.mjs'
const copy=x=>JSON.parse(JSON.stringify(x))
const foe=()=>({id:'bar',name:'상대',hp:100,money:50,stop:17,deck:pack('S')})
function setup(chip='blue',gear=[],level=0,enemy=foe()){
 const m=profile();begin(m,'H',0,1)
 const g=m.run;Object.assign(g,{chip,charms:gear,level})
 startBattle(g,enemy);g.b.turn=0
 return {m,g,p:g.b.sides[0],q:g.b.sides[1]}
}
const make=(g,k)=>({...typeof k==='string'?card(k):plain(k),uid:++g.serial})
test('unique chip, charm and transformed charm catalogs',()=>{
 assert.deepEqual([chips,charms,charmStates].map(x=>Object.keys(x).length),[16,53,3])
})
test('legacy save refresh keeps progress, modified values, pending targets and RNG',()=>{
 const {m,g,p}=setup();delete m.rules
 p.table=[{...make(g,'strength'),v:11,base:11,desc:'old',foil:true},{...make(g,'hall'),active:false,v:7,modified:true}]
 g.offers=[{...card('vaccine'),v:0,s:'N'}];m.wins.H=2
 g.b.pending={uid:p.table[0].uid,options:[{key:p.table[1].uid,label:'test'}]}
 const x=upgradeProfile(copy(m)),[a,b]=x.run.b.sides[0].table
 assert.equal(a.v,-11);assert.equal(a.base,-11);assert.equal(a.foil,true);assert.equal(a.desc,catalog.strength.desc)
 assert.equal(b.v,7);assert.equal(b.active,true);assert.equal(x.run.offers[0].s,'H')
 assert.deepEqual(x.run.b.pending,g.b.pending);assert.equal(x.run.seed,g.seed);assert.equal(x.wins.H,2)
 assert.deepEqual(upgradeProfile(copy(x)),x)
})
test('fish pays once at settlement, with the higher difficulty win requirement',()=>{
 for(const level of [0,1]){
  const {g,p,q}=setup('fish',[],level)
  p.table=[plain(10),plain(11)];q.table=[plain(21)];q.stood=true
  move(g,'stand');move(g,'stand')
  assert.equal(p.ap,level?0:2);assert.equal(g.b.history.length,1)
 }
})
test('squirrel carries AP between battles and never grants it twice in one encounter',()=>{
 const {m,g,p,q}=setup('squirrel');assert.equal(p.ap,3)
 q.stood=true;move(g,'stand');move(g,'next');assert.equal(p.ap,3)
 q.hp=0;act(m,'cpu');startBattle(g,foe());assert.equal(g.b.sides[0].ap,6)
})
test('bottle banks spending outside battle through save and reload',()=>{
 const {m,g}=setup('bottle');delete g.b
 Object.assign(g,{phase:'reward',offers:[],open:false,bankAP:3})
 act(m,'reveal');act(m,'reveal')
 const save=copy(m).run;startBattle(save,foe());assert.equal(save.b.sides[0].ap,5)
})
test('block supports both manual chip actions and charges their own costs',()=>{
 const {g,p}=setup('block');assert.equal(new Set(g.b.rolled).size,2)
 g.b.rolled=['pepper','bargain'];p.ap=0
 move(g,'charge',0);move(g,'charge',1)
 assert.deepEqual([p.ap,p.hp,p.money],[2,97,240])
})
test('opponent foil triggers before All In player action',()=>{
 const {g,p,q}=setup('blue',[],4,{...foe(),deck:[{...card('rstrength'),foil:true},plain(1)]})
 assert.equal(p.hp,89);assert.equal(q.table[0].id,'rstrength');assert.equal(g.b.turn,0)
})
test('self damage respects shields, then umbrella bypasses enemy shield',()=>{
 const {g,p,q}=setup('blue',['umbrella']);p.shield=5;q.shield=9
 p.draw.push(make(g,'calamari'));move(g,'hit')
 assert.deepEqual([p.hp,p.shield,q.hp,q.shield,p.charms[0]],[100,2,97,9,'closed'])
})
test('shell converts only excess shield to damage',()=>{
 const {g,p,q}=setup('blue',['shell']);p.shield=20;p.draw.push(make(g,'cardio'));move(g,'hit')
 assert.deepEqual([p.shield,q.hp],[21,98])
})
test('a free two-stage suit exploit survives serialization without starting a mana turn',()=>{
 const {g,p}=setup();p.table=[make(g,'mana'),make(g,'suit')]
 move(g,'use',1);const uid=p.draw[0].uid;move(g,'target',uid)
 const x=copy(g);move(x,'target',1)
 const a=x.b.sides[0];assert.equal(a.draw[0].s,'D');assert.equal(a.ap,0);assert.equal(a.table.length,2);assert.equal(x.b.turn,0)
})
test('opponent +2 waits for both player choices, including after reload',()=>{
 const {g,p,q}=setup();p.draw.push(make(g,'blank'),make(g,'blank'));q.draw.push(make(g,'plus'))
 g.b.turn=1;move(g,'cpu');assert.equal(g.b.pending.kind,'blank')
 const x=copy(g);move(x,'target',3);assert.equal(x.b.pending.kind,'blank')
 move(x,'target',5);assert.equal(total(x.b.sides[0]),8);assert.equal(x.b.pending,null);assert.equal(x.b.queue.length,0)
})
test('death cannot shred itself and invalid strength cannot spend AP',()=>{
 const {g,p}=setup();const t=make(g,'strength');p.table=[t]
 assert.equal(useOK(p,t),false);move(g,'use',0);assert.equal(p.ap,1)
 const d={...make(g,'death'),origin:1};p.draw.push(d);move(g,'hit')
 assert.ok(g.b.pending.options.every(o=>o.key!==d.uid))
})
test('minor tarot bag covers each suit once and avoids cup for the bartender',()=>{
 const {g}=setup('blue',[],2),seen=[]
 for(let i=0;i<4;i++){
  if(i)startBattle(g,foe())
  seen.push(g.b.sides[0].draw.find(c=>c.created).id)
 }
 assert.notEqual(seen[0],'cup');assert.deepEqual(seen.sort(),['coin','cup','sword','wand'])
})
test('tarot selection removes both orientations from later offers',()=>{
 const {m,g}=setup();delete g.b;g.phase='tarot';g.offers=['rmoon','death','sun'].map(card);g.revealed=[]
 act(m,'turn',0);act(m,'pick',0)
 assert.deepEqual(g.tarotPool,['death','sun']);assert.equal(g.deck.at(-1).id,'rmoon')
})
test('Fake ID transforms the permanent card twice and absorbs one attack',()=>{
 const {g,p,q}=setup()
 g.deck[0]=card('fake');p.table=[{...make(g,'fake'),origin:0}]
 move(g,'use',0);assert.equal(g.deck[0].id,'myFake');assert.equal(p.money,229)
 q.table=[plain(11)];q.stood=true;move(g,'stand')
 assert.equal(p.hp,100);assert.equal(g.deck[0].id,'fake');assert.equal(p.ashes.at(-1).id,'fake')
})
test('vault multiplies suit rewards and consumes the permanent tokens',()=>{
 const {g,p,q}=setup();g.deck[0]={...card('vault'),tokens:5}
 p.table=[{...make(g,'vault'),tokens:5,origin:0},plain(16,'S')];q.stood=true
 move(g,'stand');assert.equal(p.shield,32);assert.equal(p.money,260);assert.equal(g.deck[0].tokens,0)
})
test('Jimbo pays separately per card, triggering licence and well for each gain',()=>{
 const {g,p,q}=setup('blue',['well']);p.table=[make(g,'jimbo'),make(g,'licence')]
 move(g,'stand');assert.equal(g.well,6);assert.equal(p.money,258);assert.equal(q.hp,94)
})
test('Blockbreaker passes only once each round and retains tokens',()=>{
 const {g,p,q}=setup();p.table=[make(g,'breaker')];q.stood=true
 move(g,'stand');move(g,'next')
 assert.equal(p.hp,99);assert.equal(q.table[0].tokens,1);assert.equal(p.table.length,0)
})
test('Trump waits for stand, then leaves the permanent deck on discard',()=>{
 const {g,p,q}=setup();g.deck[0]=card('trump')
 p.hand.push({...make(g,'trump'),origin:0,foil:true});q.stood=true
 move(g,'hand',0);assert.equal(total(p),0);move(g,'stand');assert.equal(total(p),21)
 move(g,'next');assert.equal(g.deck[0].shredded,true)
})
test('Birthday starts with two candles and keeps growth across encounters',()=>{
 const m=profile();m.wins.fortune=1;begin(m,'birthday',0,1)
 const g=m.run;assert.equal(g.deck[0].candles,2)
 startBattle(g,foe());g.b.turn=0;move(g,'hit');startBattle(g,foe())
 assert.equal(g.b.sides[0].draw[0].v,3)
})
test('chip reroll charges once and replaces all three options',()=>{
 const {m,g}=setup();delete g.b
 Object.assign(g,{phase:'chip',options:['fish','bag','chair']})
 const old=g.options;act(m,'reroll')
 assert.equal(g.money,150);assert.equal(new Set(g.options).size,3)
 assert.ok(g.options.every(k=>!old.includes(k)&&k!==g.chip))
})
test('dragon prompt survives a reload and burns only the selected top card',()=>{
 const {g,p}=setup('blue',['dragon']);p.draw=[];p.bin=[make(g,2),make(g,5)]
 move(g,'hit');assert.equal(g.b.pending.kind,'dragon')
 const top=p.draw.at(-1).uid,x=copy(g);move(x,'target',1)
 assert.equal(x.b.sides[0].ashes[0].uid,top);assert.equal(x.b.sides[0].table.length,1)
})
test('every special card can enter play for either side and resolve serialized choices',()=>{
 for(const id of Object.keys(catalog))for(const side of [0,1]){
  const {g,p,q}=setup(),a=side?q:p
  a.table.push(make(g,3));a.bin.push(make(g,4));a.ashes.push(make(g,5))
  const c=make(g,id)
  if(side){q.draw.push(c);g.b.turn=1;move(g,'cpu')}
  else{p.hand.push({...c,foil:true});move(g,'hand',0)}
  let x=copy(g)
  function answer(){
   for(let i=0;x.b.pending&&i<32;i++){
    move(x,'target',x.b.pending.options[0].key);x=copy(x)
   }
   assert.ok(!x.b.pending,id)
  }
  answer()
  if(!side&&!x.b.result){
   const u=x.b.sides[0];u.ap=5;x.b.turn=0
   const i=u.table.findIndex(t=>t.id===id&&useOK(u,t))
   if(i>=0){move(x,'use',i);answer()}
  }
  for(const t of x.b.sides){
   assert.ok(Number.isFinite(total(t)),id)
   const piles=[...t.draw,...t.table,...t.hand,...t.bin,...t.ashes]
   assert.equal(new Set(piles.map(c=>c.uid)).size,piles.length,id)
   assert.ok(piles.every(c=>c.name&&Number.isFinite(c.v)),id)
  }
 }
})

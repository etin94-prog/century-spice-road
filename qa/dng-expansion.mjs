import test from 'node:test'
import assert from 'node:assert/strict'
import {card,plain,pack,total,flipCard,catalog} from '../dist/dng-cards.mjs'
import {profile,begin,act,enemy,event,foes,floors,upgradeProfile,rollsFoil,wakeChance} from '../dist/dng-world.mjs'
import {startBattle,battleAction as move,wishChance} from '../dist/dng-battle.mjs'
const save=x=>JSON.parse(JSON.stringify(x))
function run(){
 const m=profile();begin(m,'H',0,13)
 Object.assign(m.run,{path:['event','shop'],step:0,money:5000})
 return m
}
function fight(gear=[]){
 const m=run(),g=m.run;g.charms=gear
 startBattle(g,{name:'상대',hp:100,money:50,stop:17,deck:pack('S')});g.b.turn=0
 return {m,g,p:g.b.sides[0],q:g.b.sides[1]}
}
const make=(g,id)=>({...card(id),uid:++g.serial})
test('Terminate offers four distinct options per encounter, then resets',()=>{
 const {g,p}=fight()
 for(const [i,id] of ['expel','scratch','sweep','double','scratch'].entries()){
  g.b.turn=0;p.table=[];p.draw.push(make(g,'terminate'));move(g,'hit')
  assert.equal(g.b.pending.options.length,4-i%4)
  assert.ok(g.b.pending.options.some(o=>o.key===id))
  move(g,'target',id);assert.ok(p.table.some(c=>c.id===id))
  if(g.b.pending)move(g,'target',g.b.pending.options[0].key)
 }
})
test('nested Tower choice resolves before the second forced draw after reload',()=>{
 const {g,p,q}=fight();g.b.turn=1
 q.draw.push(make(g,'plus'));p.draw.push(make(g,'blank'),flipCard(make(g,'terminate')))
 move(g,'cpu');assert.equal(g.b.pending.kind,'terminate')
 const x=save(g);move(x,'target','double');assert.equal(x.b.pending.kind,'double')
 assert.equal(x.b.sides[0].table[1].v,-1)
 move(x,'target',x.b.pending.options[0].key);assert.equal(x.b.pending.kind,'blank')
 move(x,'target',7);assert.equal(x.b.queue.length,0)
})
test('proxy choice is stable, leaves permanent deck intact and precedes enemy foil',()=>{
 const m=run(),g=m.run;g.deck=[{...card('proxy'),foil:true}]
 startBattle(g,{name:'상대',hp:100,money:50,stop:17,deck:[{...card('rstrength'),foil:true}]})
 const x=save(g),opts=x.b.pending.options
 assert.equal(new Set(opts.map(o=>o.key)).size,3);assert.equal(x.b.sides[0].hp,100)
 move(x,'target',opts[1].key);assert.equal(x.b.sides[0].hand[0].id,opts[1].key)
 assert.equal(x.b.sides[0].hp,89);assert.equal(x.deck[0].id,'proxy')
})
test('Rorschach waits for RSVP regardless of table order',()=>{
 for(const ids of [['ink','rsup'],['rsup','ink']]){
  const {g,p,q}=fight();p.table=ids.map(k=>make(g,k));q.table=[plain(total(p))]
  move(g,'stand');assert.equal(q.hp,92);assert.ok(q.stood&&g.b.result)
 }
})
test('a temporary bust triggers Emperor once before the lizard sale',()=>{
 const {g,p,q}=fight();p.table=[make(g,'emperor'),plain(15)];p.draw.push(make(g,'lizard'))
 move(g,'hit');assert.equal(q.hp,96);move(g,'target',1)
 assert.equal(total(p),15);assert.equal(q.hp,96)
})
test('Taijitu applies both shields before either club attack',()=>{
 const {g,p,q}=fight(['yin']);p.table=[plain(20,'C')];q.table=[plain(20,'S')];q.stood=true
 move(g,'stand');assert.deepEqual([q.hp,q.shield],[100,0])
})
test('Socks after Bamboo, before Horseshoe, then Dark Medal',()=>{
 const {g,p}=fight(['bamboo','sock','shoe','medal'])
 p.table=[plain(9,'D'),plain(10,'D')];move(g,'stand')
 assert.equal(p.money,5020);assert.equal(total(p),21);assert.equal(p.extra,2)
})
test('railroad pays per copy and repeats gain triggers',()=>{
 const {g,p,q}=fight(['well']);p.table=[make(g,'rail')];p.bin=[make(g,'rail')]
 q.table=[plain(11)];q.stood=true;move(g,'stand');assert.equal(g.well,6);assert.equal(p.money,5020)
})
test('2.0.7 CEO and higher difficulty boss deck changes',()=>{
 const g=run().run;g.level=4
 const count=(id,k,foil=false)=>enemy(g,id).deck.filter(c=>c.id===k&&(!foil||c.foil)).length
 assert.equal(enemy(g,'ceo').hp,70);assert.equal(count('ceo','insurance'),1);assert.equal(count('ceo','time',true),1)
 assert.equal(count('ceo','temper',true),0);assert.equal(count('hope','licence'),2)
 assert.equal(count('despair','sweep'),2);assert.equal(count('despair','sweep',true),1)
 assert.equal(count('landlord','key'),3);assert.equal(count('landlord','breaker',true),1)
 g.stolen='rdeath';assert.equal(count('landlord','rdeath'),1)
 g.level=0;assert.equal(count('despair','sweep'),1);assert.equal(count('despair','rules',true),1)
})
test('all opponent decks across five difficulties contain valid cards',()=>{
 const g=run().run
 for(g.level=0;g.level<=4;g.level++)for(const k of Object.keys(foes)){
  const e=enemy(g,k);assert.ok(e.deck.length&&e.deck.every(c=>c.name&&Number.isFinite(c.v)),k)
 }
 for(const [,intro,pool,boss] of Object.values(floors))for(const k of [intro,...pool.split(' ').filter(Boolean),boss])assert.ok(foes[k],k)
})
test('duplicate charges 250, 500, 1000, 2000 and preserves foil and counters',()=>{
 const m=run(),g=m.run;g.deck=[{...card('loyal'),foil:true,stamps:6}];event(g,'duplicate')
 for(let i=0;i<5;i++)act(m,'select',0)
 assert.equal(g.money,1250);assert.equal(g.deck.length,9);assert.equal(g.deck[7].stamps,6);assert.ok(g.deck[7].foil)
 assert.ok(g.deck.filter((_,i)=>i>0&&i%2===0).every(c=>['wand','cup','coin','sword'].includes(c.id)))
})
test('cart and Monte skip healing are mutually exclusive with their paid choices',()=>{
 const m=run(),g=m.run;g.hp=30;event(g,'cart');act(m,'leave');assert.equal(g.hp,40)
 g.step=0;event(g,'monte');act(m,'leave');assert.equal(g.hp,48)
 g.step=0;event(g,'monte');act(m,'deal');act(m,'deal');assert.equal(g.money,4915)
 for(let i=0;i<5;i++)act(m,'shuffle')
 const x=save(m),t=x.run.game.cards[2];act(x,'guess',2)
 assert.deepEqual(x.run.deck.at(-1),t);assert.equal(x.run.hp,48)
})
test('roulette doubles the price, preserving non-number cards',()=>{
 const m=run(),g=m.run;event(g,'roulette');act(m,'roll');act(m,'roll')
 assert.equal(g.money,4937);assert.equal(g.deck[0].face,'A');assert.equal(g.deck[12].face,'K')
 assert.equal(new Set(g.deck.slice(1,10).map(c=>c.name)).size,1)
})
test('sticker and flip persist through reload and exact-price purchase',()=>{
 const m=run(),g=m.run;event(g,'sticker');act(m,'select',0);assert.ok(g.deck[0].sticker)
 event(g,'labFlip');g.money=100;act(m,'select',0);assert.equal(g.money,0);assert.equal(g.deck[0].ace,-1)
 const x=save(m);x.run.money=100;act(x,'select',0);assert.equal(x.run.deck[0].ace,1);assert.ok(x.run.deck[0].sticker)
})
test('pachinko saves the moving ball and pays the same outcome on replay',()=>{
 const m=run();event(m.run,'pachinko');act(m,'bundle',0);act(m,'launch');act(m,'tick');act(m,'shake')
 assert.ok(m.run.game.ball)
 const x=save(m)
 for(const y of [m,x]){
  for(let i=0;i<300&&y.run.game.ball;i++)act(y,'tick')
  assert.ok(!y.run.game.ball);assert.equal(y.run.game.balls,0)
 }
 assert.deepEqual(save(m),x)
})
test('published foil rate and estimated wake and wish bounds',()=>{
 const g={seed:12};let hits=0
 for(let i=0;i<200000;i++)if(rollsFoil(g))hits++
 assert.ok(Math.abs(hits/200000-.0121)<.001)
 assert.equal(wishChance(1),1);assert.equal(wishChance(100),1/3)
 assert.ok(wakeChance({count:2})>wakeChance({count:1}));assert.equal(wakeChance({count:100}),1)
})
test('version two migration updates new printed values once, preserving altered values',()=>{
 const m=run();m.rules=2;m.run.deck=[{...card('vault'),v:0,tokens:4},{...card('rail'),v:12}]
 const x=upgradeProfile(m);assert.equal(x.run.deck[0].v,catalog.vault.v);assert.equal(x.run.deck[0].tokens,4)
 assert.equal(x.run.deck[1].v,12);assert.deepEqual(upgradeProfile(save(x)),save(x))
})

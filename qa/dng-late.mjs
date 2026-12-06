import test from 'node:test'
import assert from 'node:assert/strict'
import {profile,begin,act,event,enemy,upgradeProfile,events,encounterPools,floors,limbChips} from '../dist/dng-world.mjs'
import {startBattle} from '../dist/dng-battle.mjs'
import {plain,card} from '../dist/dng-cards.mjs'
import {latePools,lateOptions,rollShop,recordTake,recordWin,rosterFoes} from '../dist/dng-late.mjs'
import {cups,bundles,launch,stepBall} from '../dist/dng-arcade.mjs'
const copy=x=>JSON.parse(JSON.stringify(x))
function run(){
 const m=profile();begin(m,'H',0,435)
 Object.assign(m.run,{path:['event','shop'],step:0})
 return m
}
function drop(m,k){
 const x=m.run.game,[a,b]=cups[x.slots.indexOf(k)]
 x.ball={x:a,y:b-1,vx:0,vy:1,age:10};act(m,'tick')
 assert.ok(!x.ball)
}
test('each region has separate pools, valid pairs and no repeated selected opponent',()=>{
 for(const [region,p] of Object.entries(latePools)){
  assert.equal(new Set([...p.easy,...p.hard]).size,8)
  const seen=new Set()
  for(let seed=1;seed<=500;seed++){
   const g={region,seed:seed*99173,visited:[],path:['intro','early','shop','early','charm','late','late','late']}
   for(const step of [1,3,5,6,7]){
    g.step=step
    const pair=lateOptions(g,g.path[step])
    assert.equal(new Set(pair).size,2)
    for(const k of pair){
     assert.ok(!g.visited.includes(k))
     assert.ok(p.events.includes(k)?events[k]:p[g.path[step]==='early'?'easy':'hard'].includes(k))
     seen.add(k)
    }
    g.visited.push(pair[0])
   }
  }
  assert.deepEqual(seen,new Set([...p.easy,...p.hard,...p.events]))
 }
})
test('observed cards are in actual battle lists and All In foils open',()=>{
 const g=run().run;g.region='watch';g.depth=4
 for(const [id,k] of Object.entries({programmer:'kanban',camera:'time',masked:'rmoon',one:'master',specimen:'radiation',planner:'agile'}))assert.ok(enemy(g,id).deck.some(c=>c.id===k))
 g.level=4
 for(const [id,k] of [['cipher','priest'],['synthetic','ai']]){
  const foe=enemy(g,id);assert.ok(foe.deck.some(c=>c.id===k&&c.foil))
  startBattle(g,foe);assert.ok(g.b.enemyDeck.some(c=>c.id===k&&c.foil))
 }
})
test('reward selections and completed runs update separate persistent records once',()=>{
 const m=run(),g=m.run
 Object.assign(g,{phase:'reward',offers:[plain(7,'S')],region:'apathy',depth:5,path:['reward'],charms:['shoe']})
 act(m,'pick',0);assert.equal(g.phase,'won');act(m,'pick',0)
 assert.equal(m.records.taken['7S'],1);assert.equal(m.records.chips[g.chip],1);assert.equal(m.records.charms.shoe,1)
 begin(m,'H',0,22);assert.equal(m.records.taken['7S'],1)
})
test('the surveillance planner spends chips on Agenda growth and stops when short',()=>{
 const m=run(),g=m.run
 startBattle(g,enemy(g,'planner'))
 const [p,q]=g.b.sides
 q.draw=[plain(1),plain(1),{...card('agile'),uid:++g.serial}]
 q.money=5
 for(let i=0;i<3;i++){g.b.turn=1;act(m,'cpu')}
 assert.equal(q.money,0);assert.equal(q.table[0].v,3);assert.equal(p.hp,97)
})
test('interrogation snapshots all three pairs, rejects duplicate answers and survives reload',()=>{
 let m=run();recordTake(m.records,card('music'));recordWin(m.records,{chip:'blue',charms:['shoe']})
 Object.assign(m.run,{phase:'fight',options:['interrogation','camera'],region:'watch',visited:[]})
 act(m,'pick',0)
 for(let i=0;i<3;i++){
  const x=m.run.game,q=x.questions[i]
  assert.equal(q.kind,['taken','chips','charms'][i])
  const best=q.options.findIndex(t=>t.count===1);assert.ok(best>=0)
  act(m,'answer',i===1?1-best:best);act(m,'answer',best)
  assert.equal(q.correct,i!==1)
  m=upgradeProfile(copy(m));act(m,'continueQuiz')
 }
 assert.equal(m.run.game.correct,2);assert.equal(m.run.phase,'shop')
})
test('legacy saves have no fabricated history and accept tied answers',()=>{
 const m=run();delete m.records;upgradeProfile(m)
 event(m.run,'interrogation',m.records)
 act(m,'answer',1);assert.equal(m.run.game.correct,1)
})
test('free ball with debt, exact purchase, insufficient funds and one bundle only',()=>{
 assert.deepEqual(bundles,[[1,0],[5,300],[10,500]])
 for(const [i,[n,cost]] of bundles.entries()){
  const m=run(),g=m.run;event(g,'pachinko');g.money=cost-1
  if(cost){act(m,'bundle',i);assert.equal(g.game.chosen,false);g.money++}
  act(m,'bundle',i);act(m,'bundle',0);act(m,'limb');act(m,'identity')
  assert.equal(g.game.balls,n);assert.equal(g.money,cost?0:-1);assert.ok(!g.lostIdentity)
  act(m,'launch');act(m,'leave');assert.equal(g.phase,'pachinko')
 }
})
test('prize is previewed, limb reduces max HP, identity fully heals once then blocks only player',()=>{
 const m=run(),g=m.run;event(g,'pachinko')
 assert.equal(new Set(g.game.slots).size,5)
 drop(m,'gift');assert.equal(g.deck.at(-1).id,g.game.gift.id)
 g.max=210;g.hp=1;const chips=g.money;drop(m,'limb');assert.equal(g.hp,1);assert.equal(g.max,200)
 // 2.0 paid 150; the 2.0.7 clip (1.6k to 1.8k) bounds the buff to 151-299.
 assert.equal(g.money-chips,limbChips);assert.ok(limbChips>150&&limbChips<300)
 drop(m,'identity');assert.equal(g.hp,200);g.hp=20
 drop(m,'limb');drop(m,'identity');assert.equal(g.hp,20)
 event(g,'cart');act(m,'leave');assert.equal(g.hp,20)
 startBattle(g,enemy(g,'camera'))
 const [p,q]=g.b.sides;q.hp=10;g.b.turn=0;p.draw.push({...card('valentine'),uid:++g.serial})
 act(m,'hit');assert.equal(p.hp,20);assert.equal(q.hp,24)
})
test('legacy moving machine keeps its remaining balls and trajectory across upgrades',()=>{
 const m=run(),ball=launch(42,0)
 Object.assign(m.run,{phase:'pachinko',game:{balls:4,power:42,limbs:0,ball}})
 upgradeProfile(m);const saved=copy(m);upgradeProfile(m)
 assert.deepEqual(copy(m),saved);assert.equal(m.run.game.balls,4);assert.deepEqual(m.run.game.ball,ball)
})
test('star upgrades only future gifts, memory shows five frozen choices and records one removal',()=>{
 const m=run(),g=m.run;event(g,'pachinko')
 drop(m,'gift');const before=g.deck.at(-1)
 drop(m,'star');drop(m,'gift')
 assert.ok(!before.foil);assert.ok(g.deck.at(-1).foil)
 drop(m,'mystery');const options=g.game.forget
 assert.equal(new Set(options).size,5)
 const y=upgradeProfile(copy(m));assert.deepEqual(y.run.game.forget,options)
 act(y,'leave');act(y,'forget',g.deck.findIndex((_,i)=>!options.includes(i)))
 assert.equal(y.run.phase,'pachinko');assert.equal(y.run.deck.length,g.deck.length)
 act(y,'forget',options[0]);act(y,'forget',options[0])
 assert.equal(y.run.deck.length,g.deck.length-1)
 assert.deepEqual(Object.values(y.records.removed),[1])
})
test('removed-card question and filmed wrong, wrong, correct HP sequence',()=>{
 const m=run(),g=m.run
 event(g,'remove');act(m,'select',0)
 assert.deepEqual(Object.values(m.records.removed),[1])
 recordWin(m.records,{chip:'blue',charms:['shoe']})
 event(g,'interrogation',m.records)
 assert.equal(g.game.questions[0].kind,'removed')
 for(const hp of [95,90,95]){
  const q=g.game.questions[g.game.index]
  const i=q.options.findIndex(t=>t.count===(q.kind==='charms'?1:0))
  act(m,'answer',i);act(m,'answer',i);assert.equal(g.hp,hp)
  act(m,'continueQuiz')
 }
 assert.equal(g.phase,'shop')
})
test('interrogation respects lost identity, fatal mistakes and a single Ankh revival',()=>{
 for(const revive of [false,true]){
  const m=run(),g=m.run;g.hp=5;g.lostIdentity=true;g.charms=revive?['ankh']:[]
  recordWin(m.records,{chip:'blue',charms:[]})
  event(g,'interrogation',m.records);act(m,'answer',0);assert.equal(g.hp,5);act(m,'continueQuiz')
  act(m,'answer',g.game.questions[1].options.findIndex(t=>!t.count))
  assert.equal(g.hp,revive?21:0);assert.equal(g.phase,revive?'interrogation':'lost')
 }
})
test('late roster uses filmed entry and boss stats and separates Cam Bot from Update',()=>{
 const g=run().run
 for(const [k,hp,stop] of [['lab',40,17],['camera',40,17],['director',64,17],['chief',52,17],['one',51,19],['planner',52,17],['synthetic',37,17]]){
  const foe=enemy(g,k);assert.deepEqual([foe.hp,foe.stop],[hp,stop])
 }
 assert.equal(enemy(g,'chief').deck.filter(c=>c.id==='rain').length,3)
 assert.equal(enemy(g,'one').deck.filter(c=>c.v===0&&c.id==='plain').length,4)
})
const ids=deck=>deck.map(c=>c.id==='plain'?c.s+c.face:c.id)
test('Update has the 14 filmed cards, including numeric ones and all four threshold cards',()=>{
 const g=run().run,foe=enemy(g,'one')
 assert.deepEqual(ids(foe.deck),['C0','C1','S0','S1','D0','D1','H0','H1','memory','master','five','four','six','three'])
 assert.equal(foe.deck.slice(-4).map(c=>c.s).join(''),'SCDH')
 startBattle(g,foe)
 assert.deepEqual(ids(g.b.enemyDeck),ids(foe.deck))
})
test('lab starting cards exclude generated booster contents and retain special suits on reload',()=>{
 const m=run(),g=m.run;g.region='lab';g.depth=4
 const programmer=enemy(g,'programmer'),monkey=enemy(g,'monkey')
 assert.deepEqual([programmer.hp,programmer.stop,programmer.deck.length],[30,17,9])
 assert.deepEqual([monkey.hp,monkey.stop],[99,2])
 assert.equal(ids(monkey.deck).filter(k=>k==='victim').length,3)
 assert.equal(ids(enemy(g,'specimen').deck).filter(k=>k==='radiation').length,5)
 for(const [id,keys] of Object.entries({lab:['chess'],regular:['lucky','wild','scratchoff','S10'],subject:['number52','goldCard'],specimen:['print'],failed:['S7','S8','D21','box'],director:['mage','official','scratch']})){
  for(const k of keys)assert.ok(ids(enemy(g,id).deck).includes(k),id+' '+k)
 }
 startBattle(g,programmer)
 const saved=upgradeProfile(copy(m)).run.b.enemyDeck
 assert.deepEqual(saved.filter(c=>c.id==='pi').map(c=>c.s).sort(),['C','D','H','S'])
 assert.equal(ids(saved).filter(k=>k==='booster').length,1)
})
test('2.0 difficulty replacements preserve deck sizes at the Triple / Quadruple boundary',()=>{
 const g=run().run
 assert.ok(!ids(enemy(g,'bard').deck).includes('D10'))
 for(const [id,removed,added] of [
  ['floor',['SA','throw'],['throw','chess']],['rain',['CQ'],['stone']],
  ['shark',['D2'],['number52']],['slime',['S8','S8'],['victim','thistle']]
 ]){
  g.level=2;const low=enemy(g,id).deck
  g.level=3;const high=enemy(g,id).deck
  const expected=ids(low)
  for(const k of removed){const i=expected.indexOf(k);assert.ok(i>=0);expected.splice(i,1)}
  assert.deepEqual(ids(high).sort(),expected.concat(added).sort())
  if(id==='floor'){
   assert.ok(!low.find(c=>c.id==='vaccine').foil)
   assert.ok(high.find(c=>c.id==='vaccine').foil)
  }
 }
})
test('shop placement follows the small smoothed sample only on the two recorded floors',()=>{
 for(const sampled of [true,false]){
  const g={seed:761},counts=Array(9).fill(0)
  for(let i=0;i<30000;i++)counts[rollShop(g,sampled)]++
  const expected=sampled?[0,0,5,5,0,2,1,2,0]:[0,0,3,3,0,3,3,3,0]
  counts.forEach((n,i)=>assert.ok(expected[i]?Math.abs(n-2000*expected[i])<350:n===0))
 }
})
test('two events may appear together on the middle hard fork and declined events can return',()=>{
 const g={region:'lab',seed:983,step:6,path:['lab','early','shop','early','charm','late','late','late','director'],visited:['regular','monkey','failed']}
 let found=false
 for(let i=0;i<500;i++){
  const pair=lateOptions(g,'late')
  if(!pair.includes('labFlip')||!pair.includes('teleport'))continue
  const next={...g,step:7,visited:g.visited.concat('labFlip')}
  const restored=copy(next),last=lateOptions(next,'late')
  assert.deepEqual(last,lateOptions(restored,'late'))
  assert.ok(!last.includes('labFlip'))
  if(last.includes('teleport'))found=true
 }
 assert.ok(found)
})
test('all normal floors have five forks and a shop, crossing the passage preserves the remaining slots',()=>{
 for(const [region,pool] of Object.entries(encounterPools)){
  const m=run(),g=m.run
  if(region==='tavern'){
   begin(m,'H',0,981);act(m,'pick',0)
   assert.deepEqual(m.run.path,['bar','early','early','early','chip','late','shop','late','manager'])
   continue
  }
  Object.assign(g,{depth:1,phase:'route',options:[region],charms:[],picks:[]})
  act(m,'pick',0)
  const path=g.path
  assert.equal(path.filter(k=>['early','late'].includes(k)).length,5)
  assert.equal(path.filter(k=>k==='shop').length,1)
  assert.equal(path[4],'charm')
  assert.equal(path.at(-1),floors[region][3])
  assert.equal(new Set([...pool.easy,...pool.hard,...pool.events]).size,pool.easy.length+pool.hard.length+pool.events.length)
  if(['vip','casino'].includes(region)){
   assert.equal(path[5],'passage')
   g.step=5;event(g,'passage');act(m,'cross')
   assert.notEqual(g.region,region);assert.equal(g.step,6)
   assert.equal(path.at(-1),floors[g.region][3])
   const dest=encounterPools[g.region]
   if(g.phase==='fight')assert.ok(g.options.every(k=>dest.hard.includes(k)||dest.events.includes(k)))
  }
 }
})
test('all five physical pockets and misses are reachable without shaking',()=>{
 const seen=new Set()
 for(let power=0;power<=100;power++)for(let i=0;i<25;i++){
  const b=launch(power,i/25-.5);let slot
  do{slot=stepBall(b)}while(slot==null)
  seen.add(slot)
 }
 assert.deepEqual(seen,new Set([-1,0,1,2,3,4]))
})
test('second early fork can offer both filmed events even after the shop',()=>{
 const g={region:'watch',seed:312,step:3,path:['camera','early','shop','early','charm'],visited:['masked']}
 assert.ok(Array.from({length:300},()=>lateOptions(g,'early')).some(pair=>pair.includes('pachinko')&&pair.includes('interrogation')))
})
test('teleporter reveals a different non-jackpot pod, keeps the choice after reload',()=>{
 const m=run(),g=m.run;event(g,'teleport');g.hp=20
 act(m,'pod',0);const {open,pods}=g.game
 assert.notEqual(open,0);assert.notEqual(pods[open],30)
 const y=copy(m);act(y,'pod',open);assert.equal(y.run.phase,'teleport')
 act(y,'pod',pods.indexOf(30));assert.equal(y.run.hp,50)
 act(y,'retryPod');assert.equal(y.run.money,151);assert.equal(y.run.game.first,undefined)
 act(y,'leave');assert.equal(y.run.phase,'shop')
})
test('rat race uses three selections, replays from the same turn and pays at most once',()=>{
 const m=run(),g=m.run;event(g,'labRats')
 g.deck=[plain(1,'X'),card('ace'),plain(21)]
 for(const i of [0,0,1,2])act(m,'part',i)
 assert.deepEqual(g.game.parts,[0,1,2]);act(m,'race')
 const y=copy(m)
 for(const z of [m,y])for(let i=0;i<20;i++)act(z,'race')
 assert.deepEqual(copy(m),copy(y));assert.ok(g.game.done)
 assert.equal(g.deck.length,g.game.win?4:3)
 if(g.game.win)assert.equal(g.deck.at(-1).id,'cheese')
})
test('2.0 gives each older floor four easy and four hard foes with sourced labels',()=>{
 for(const [region,p] of Object.entries(encounterPools)){
  assert.deepEqual([p.easy.length,p.hard.length],[4,4],region)
  assert.equal(new Set([...p.easy,...p.hard]).size,8,region)
 }
 const casino=encounterPools.casino
 assert.ok(casino.hard.includes('chef')&&casino.easy.includes('accountant'))
 assert.ok(encounterPools.lounge.hard.includes('photo'))
 assert.ok(encounterPools.dungeon.easy.includes('treasure'))
 assert.ok(['debtor','mimic'].every(k=>encounterPools.dungeon.hard.includes(k)))
 // Event-slot foes start a battle when picked.
 const m=run(),g=m.run;Object.assign(g,{phase:'fight',options:['collector','dCollector'],region:'basement'})
 act(m,'pick',0);assert.equal(g.phase,'battle');assert.equal(g.b.sides[1].hp,30)
})
test('2.0 roster decks build at both difficulty bands with Quadruple Down swaps and foils',()=>{
 const g=run().run
 for(const id of Object.keys(rosterFoes))for(const level of [2,3]){g.level=level;assert.ok(enemy(g,id).deck.length>=4,id)}
 g.level=2
 const chef=enemy(g,'chef'),accountant=enemy(g,'accountant')
 assert.deepEqual([chef.hp,chef.stop,accountant.hp],[40,17,45])
 assert.deepEqual(ids(chef.deck).sort(),['birthday','cheese','rsup','snail','valentine'])
 assert.ok(!chef.deck.some(c=>c.foil))
 g.level=3
 const hard=enemy(g,'chef')
 assert.deepEqual(ids(hard.deck).sort(),['birthday','cheese','rsup','snail'])
 assert.ok(hard.deck.find(c=>c.id==='birthday').foil)
 assert.ok(ids(enemy(g,'accountant').deck).includes('five'))
 assert.ok(enemy(g,'accountant').deck.find(c=>c.id==='vault').foil)
})
test('Big Brother uses 11 regular and 14 Quadruple Down cards with one foil 21 of Spades',()=>{
 const g=run().run
 g.level=2;const low=enemy(g,'chief').deck
 assert.deepEqual(ids(low).sort(),['C10','C10','H'+'K','N10','S10','S10','S21','S21','rain','rain','rain'].sort())
 g.level=3;const high=enemy(g,'chief').deck
 assert.equal(high.length,14)
 assert.deepEqual(ids(high).filter(k=>/^[SC]0$/.test(k)).sort(),['C0','S0','S0'])
 assert.ok(!ids(high).includes('HK'))
 for(const d of [low,high])assert.deepEqual(d.filter(c=>c.foil).map(c=>c.s+c.face),['S21'])
})

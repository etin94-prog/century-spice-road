import test from 'node:test'
import assert from 'node:assert/strict'
import * as R from '../dist/gambonanza-engine.mjs'
import {gambits,bosses} from '../dist/gambonanza-data.mjs'

function fixture(white,black,cards=[]){
 const g=R.newRun(0,47,true)
 g.units=[]
 for(const [enemy,list] of [[false,white],[true,black]])for(const [t,pos] of list)g.units.push({id:++g.serial,t,base:t,pos,enemy,kills:0})
 g.cards=cards
 for(const id of cards){g.age[id]=0;g.bonus[id]=0}
 return g
}
const move=(g,from,to)=>assert.ok(R.act(g,R.at(g,from).id,to))
test('tutorial, promotion decision survives JSON and opponent replies only once',()=>{
 const g=R.newRun(0,1,true)
 assert.deepEqual(R.moves(g,R.at(g,17)),[12])
 R.start(g);move(g,17,12);move(g,12,6);move(g,6,1)
 assert.equal(g.pending.kind,'promote')
 const restored=JSON.parse(JSON.stringify(g))
 R.promote(g,'Q');R.promote(restored,'Q')
 assert.deepEqual(JSON.parse(JSON.stringify(g)),restored)
 assert.equal(R.at(g,1).t,'Q')
})
test('king is capturable before other pieces and pawn capture can skip reply',()=>{
 const g=fixture([['P',12]],[['K',6],['P',4]],['bug','thunder'])
 R.start(g);move(g,12,6)
 assert.equal(g.cash,10);assert.equal(g.phase,'battle');assert.equal(R.enemies(g)[0].pos,4)
})
test('landing uses a turn, respects capacity and only activates tiles with supply',()=>{
 for(const supply of [true,false]){
  const g=fixture([['R',20],['N',null]],[['P',3]],supply?['supply','backup']:['backup'])
  g.tiles[17]='gold';R.start(g)
  const p=R.stock(g)[0]
  assert.ok(!R.targets(g,p).includes(12));assert.ok(R.act(g,p.id,17))
  assert.equal(!!p.gold,supply);assert.equal(g.turn,1);assert.equal(g.cash,10)
 }
})
test('holes block rays, jump crosses holes and ghost crosses allies',()=>{
 const g=fixture([['R',20],['P',22]],[['K',24]])
 g.holes=[21];assert.ok(!R.moves(g,R.at(g,20)).includes(24))
 g.cards=['jump','ghost'];assert.ok(R.moves(g,R.at(g,20)).includes(24))
})
test('blessing returns a captured piece to stock, protection blocks capture',()=>{
 for(const t of ['bless','protect']){
  const g=fixture([['R',20],['K',24]],[['R',0]])
  g.tiles[15]=t;R.start(g);move(g,20,15)
  assert.equal(R.stock(g).length,t==='bless'?1:0)
  assert.equal(R.own(g).length,2)
 }
})
test('crumble telegraphs two tiles before removal',()=>{
 const g=fixture([['R',20]],[['P',4]],['coconut','hour'])
 R.start(g);g.quiet=4;g.skip=true;R.act(g,null)
 assert.equal(g.warning.length,2);assert.equal(g.holes.length,0)
 const marked=[...g.warning];g.skip=true;R.act(g,null)
 assert.ok(marked.every(i=>g.holes.includes(i)))
})
test('shop costs are atomic, tokens persist, tile placement and graveyard work',()=>{
 const g=fixture([['R',20]],[['P',0]])
 R.start(g);move(g,20,0);R.shop(g);g.cash=100
 g.offers=['slot','capsule','pin'].map(kind=>({kind,tier:2,cost:2}))
 for(let i=0;i<3;i++){
  assert.ok(R.trade(g,'buy',i));assert.ok(!R.trade(g,'buy',i))
  assert.ok(!R.trade(g,'reroll'))
  if(i===0){R.token(g,'spin');R.token(g,g.pending.reels[0])}
  if(i===1){assert.ok(g.pending.rarity);R.token(g,g.pending.choices[0])}
  if(i===2){R.token(g,1);R.token(g,'place');R.token(g,2)}
 }
 assert.equal(g.cards.length,1);assert.ok(g.tiles[2]&&!g.tiles[3])
 g.grave=['B'];assert.ok(R.trade(g,'revive',0));assert.equal(g.grave.length,0)
 g.cash=0;const saved=structuredClone(g)
 assert.ok(!R.trade(g,'upgrade'));assert.deepEqual(g,saved)
})
test('three stalemates end a stage without duplicating start bonuses',()=>{
 const g=fixture([['P',0]],[['P',24]],['gift'])
 R.start(g);assert.equal(g.draws,1);assert.equal(g.cards.length,1)
 R.start(g);R.start(g);assert.equal(g.phase,'lost')
})
test('a reserve piece that can still land prevents a stalemate',()=>{
 const stuck=fixture([['P',5]],[['P',0]])
 R.start(stuck);assert.equal(stuck.draws,1)
 const g=fixture([['P',5],['R',null]],[['P',0]])
 R.start(g);assert.equal(g.draws,0);assert.equal(g.phase,'battle')
 const p=R.stock(g)[0];assert.ok(R.act(g,p.id,R.targets(g,p)[0]))
 assert.equal(R.stock(g).length,0)
})
test('after a win no surviving piece returns onto a collapsed square',()=>{
 const g=fixture([['R',20],['N',null]],[['P',0]])
 R.start(g);g.holes=[20,21];g.warning=[22];move(g,20,0)
 assert.equal(g.phase,'reward');assert.deepEqual(g.holes,[]);assert.deepEqual(g.warning,[])
 assert.equal(R.at(g,20).t,'R')
 for(const p of R.army(g))assert.ok(R.squares(g).includes(p.pos))
})
test('all 200 gambits can enter a seeded game, resolve actions and serialize',()=>{
 assert.equal(Object.keys(gambits).length,200)
 for(const id of Object.keys(gambits)){
  const g=fixture([['P',17],['N',21],['K',23],['R',null]],[['P',6],['P',8]],[id])
  R.start(g);move(g,17,12)
  if(R.canWait(g))R.act(g,null)
  assert.ok(Number.isFinite(g.cash),id)
  assert.ok(JSON.stringify(g).length<190000,id)
 }
})
test('all boss layouts and both campaign endings, using a controlled final capture per round',()=>{
 for(const level of [0,5]){
  const g=R.newRun(level,3);R.spin(g)
  for(let game=1;game<=(level===5?30:25);game++){
   assert.equal(g.game,game);assert.equal(g.w,Math.min(8,4+Math.ceil(game/5)))
   if(game%5===0)assert.ok(bosses[R.boss(g)])
   const p=R.army(g)[0],q=R.enemies(g)[0]
   Object.assign(p,{t:'R',base:'R',pos:4*g.w});Object.assign(q,{t:'P',pos:3*g.w,protect:0,freeze:false})
   g.units=[p,q];g.tiles={};g.phase='battle'
   if(R.boss(g)==='mask'&&!R.black(g,q.pos)){p.pos++;q.pos++}
   move(g,p.pos,q.pos)
   assert.equal(g.phase,game===30||game===25&&level===0?'clear':'reward')
   R.shop(g);if(g.phase==='shop')R.leave(g)
  }
  assert.equal(g.phase,'clear')
 }
})

test('boss stock ban and stasis change legal actions',()=>{
 const g=fixture([['R',20],['P',null]],[['K',0]])
 g.game=5;g.route[0]='ban';R.start(g)
 assert.deepEqual(R.targets(g,R.stock(g)[0]),[])
 const frozen=fixture([['R',20]],[['K',0]])
 frozen.game=5;frozen.route[0]='freeze';R.enemies(frozen)[0].freeze=true
 R.start(frozen)
 assert.ok(!R.moves(frozen,R.army(frozen)[0]).includes(0))
 for(let i=1;i<=3;i++){
  assert.ok(R.act(frozen,null));assert.equal(R.enemies(frozen)[0].freeze,i<3)
 }
 assert.equal(frozen.quiet,0)
})
test('unlock counts survive the next run and a sold gambit cannot be sold twice',()=>{
 const g=fixture([['P',12]],[['Q',6]],['thunder'])
 R.start(g);move(g,12,6)
 assert.ok(g.progress.open.includes('hidden'))
 R.shop(g)
 assert.ok(R.sell(g,'thunder'))
 const cash=g.cash
 assert.ok(!R.sell(g,'thunder'));assert.equal(g.cash,cash)
 const next=R.newRun(0,1,false,g.progress)
 assert.ok(next.progress.open.includes('hidden'))
 assert.equal(next.cards.length,0)
})
test('each boss checkpoint widens the board up to eight and keeps permanent tiles',()=>{
 const g=fixture([['R',20]],[['P',0]])
 g.game=5;g.route[0]='curse';g.tiles={21:'curse',22:'bless'};g.covered={21:'gold'}
 R.start(g);move(g,20,0);R.shop(g)
 assert.equal(g.w,6);assert.equal(g.tiles[25],undefined);assert.equal(g.tiles[26],'bless')
 assert.equal(R.army(g)[0].pos,24)
})
test('every difficulty starts with usable pieces and each boss can enter play',()=>{
 for(let level=0;level<6;level++)for(const id of Object.keys(bosses)){
  const g=R.newRun(level,15);R.spin(g)
  assert.equal(R.own(g).length,level>=2?2:3)
  g.game=4;g.phase='reward';g.route[0]=id;g.units=R.own(g)
  R.shop(g);R.leave(g)
  assert.equal(R.boss(g),id)
  if(id==='curse')assert.equal(Object.values(g.tiles).filter(t=>t==='curse').length,5)
  if(id==='freeze')assert.equal(R.enemies(g).filter(p=>p.freeze).length,2)
  R.start(g)
  assert.ok(['battle','lost','setup'].includes(g.phase))
 }
})

import {formations,weighted,rarityWeights,tokens} from '../dist/gambonanza-balance.mjs'
import {unlocks} from '../dist/gambonanza-progress.mjs'

test('all 105 layouts fit the 30 boards and spawn the recorded traits',()=>{
 assert.equal(formations.length,30)
 assert.equal(formations.flat().length,105)
 for(const [index,pool] of formations.entries()){
  const w=Math.min(8,5+Math.floor(index/5))
  for(const [j,rows] of pool.entries()){
   assert.ok(rows.length<=3)
   const expected=[]
   rows.forEach((row,y)=>{
    const cells=row.match(/\.|[PNRBQK][ecim]?/g)
    assert.equal(cells.join(''),row);assert.equal(cells.length,w)
    cells.forEach(([t,flag],x)=>{if(t!=='.')expected.push([t,y*w+x,flag])})
   })
   const g=R.newRun(0,1);R.spin(g)
   Object.assign(g,{phase:'shop',game:index+1,w,route:Array(6).fill('ban'),units:R.own(g)})
   // Choose a reproducible seed whose next selection falls in bucket j.
   g.seed=(Math.floor((j+0.5)*4294967296/pool.length)-1013904223)>>>0
   g.seed=Math.imul(g.seed,4276115653)>>>0
   R.leave(g)
   assert.deepEqual(R.enemies(g).map(p=>[p.t,p.pos,p.elite?'e':p.crumbler?'c':p.invoker?'i':p.polymorph?'m':undefined]),expected)
  }
 }
})
test('capsule probability boundaries and all six machine prices',()=>{
 const totals={}
 for(let i=0;i<10100;i++){
  const r=weighted(rarityWeights.capsule,(i+0.5)/10100)
  totals[r]=(totals[r]||0)+1
 }
 assert.deepEqual(totals,{Common:4000,Rare:3000,Epic:2000,Legendary:1100})
 assert.deepEqual(tokens.map(t=>t.cost),[4,7,10,4,6,5])
})
test('shop locks cross rounds, rerolls charge 2 then 4 and leave machine holes',()=>{
 const g=fixture([['R',20]],[['P',0]])
 R.start(g);move(g,20,0)
 assert.deepEqual(g.reward,{prize:2,captures:1,interest:0,golden:0,extra:0})
 R.shop(g);g.cash=100
 const piece=g.offers[0],machines=g.offers.slice(3)
 assert.ok(R.lockOffer(g,0));machines[1].sold=true
 R.trade(g,'reroll');R.trade(g,'reroll')
 assert.equal(g.cash,94);assert.equal(R.rerollCost(g),6)
 assert.deepEqual(g.offers.slice(3),machines);assert.equal(g.offers[0],piece)
 g.phase='reward';R.shop(g);assert.equal(g.offers[0],piece);assert.equal(R.rerollCost(g),2)
 assert.ok(g.offers.slice(3).every(o=>!o.sold))
})
test('enhanced AI avoids a threatened collapse, removes elite and disables unlocks',()=>{
 const g=fixture([['Q',20],['P',24]],[['R',0]])
 g.warning=[20];const seed=g.seed
 assert.equal(R.chooseMove(g).i,20)
 g.enhanced=true
 assert.notEqual(R.chooseMove(g).i,20);assert.equal(g.seed,seed)
 assert.equal(R.crumbleAfter(g),10)
 g.game=5;g.route[0]='ban';g.phase='shop';g.units=R.own(g)
 R.leave(g);assert.ok(R.enemies(g).every(p=>!p.elite))
 g.progress.open=[];g.phase='shop';g.cards=['alchemy'];R.sell(g,'alchemy')
 assert.deepEqual(g.progress.open,[])
})
test('legacy cards, checkpoint, shop and pending rewards migrate idempotently',()=>{
 const g=fixture([['R',20]],[['P',0]],['shield','horse','trojan'])
 delete g.rulesVersion;delete g.flipped
 g.progress.open=['horse'];g.offers=[{id:'shield',cost:3}]
 g.pending={kind:'choose',choices:['trojan']};g.checkpoint=structuredClone(g)
 const data=R.migrate({run:g,seen:['horse']})
 assert.deepEqual(g.cards,['graal','clown','missing']);assert.deepEqual(g.checkpoint.cards,g.cards)
 assert.deepEqual(g.offers,[{id:'graal',cost:3}]);assert.deepEqual(g.pending.choices,['missing'])
 assert.deepEqual(data.seen,['clown']);assert.equal(g.age.graal,0)
 const before=structuredClone(data);R.migrate(data);assert.deepEqual(data,before)
})
test('mini rook suppresses promotion, pope applies goddess, and elite is last',()=>{
 const g=fixture([['P',6],['B',22]],[['P',0],['P',4]],['mini','pope','goddess'])
 R.at(g,0).elite=true
 assert.ok(!R.moves(g,R.at(g,6)).includes(0));assert.ok(R.moves(g,R.at(g,22)).includes(11))
 R.start(g);move(g,6,1);assert.equal(g.pending,null)
})
test('two Nemo rewards, egg rarity cycle, and no duplicate locked IDs',()=>{
 const g=fixture([['P',17]],[['P',0]],['nemo'])
 R.start(g);assert.equal(g.cards.length,3)
 g.phase='shop';g.cards=['egg'];g.eggExits=4
 assert.equal(R.eggRarity(g),'Epic');R.sell(g,'egg')
 assert.equal(g.cards.length,2);assert.ok(g.cards.every(id=>gambits[id].rarity==='Epic'))
 assert.equal(new Set(g.cards).size,2)
 for(const id of Object.keys(unlocks))assert.ok(gambits[id])
})
test('graveyard price is shared, and one slot token awards only one piece',()=>{
 const g=fixture([['R',20]],[['P',0]])
 R.start(g);move(g,20,0);R.shop(g);g.cash=100;g.grave=['Q','P']
 assert.equal(R.reviveCost(g),0);R.trade(g,'revive',0);assert.equal(R.reviveCost(g),3)
 assert.ok(R.trade(g,'buy',4));R.token(g,'spin')
 assert.equal(g.pending.reels.length,3)
 const t=g.pending.reels[0],n=R.own(g).length
 assert.ok(R.token(g,t));assert.equal(R.own(g).length,n+1);assert.equal(g.pending,null)
})

test('mask checks the original color, flips after capture and falls after reply',()=>{
 const g=fixture([['R',21],['K',24]],[['P',1],['R',0]],['enigma'])
 g.game=5;g.route[0]='mask';assert.equal(R.maskBlack(g),false)
 assert.equal(R.maskBlack({...g,level:3}),true)
 R.start(g);const events=R.record(g,()=>move(g,21,1))
 // The board is cleared at settlement, so the collapse is checked in the recorded sequence.
 assert.equal(R.black(g,1),true);assert.ok(events.some(e=>e.kind==='fall'&&e.to===1))
 assert.equal(g.phase,'reward');assert.equal(g.reward.captures,1)
})
test('curse stays in the middle three ranks and covers exactly five tiles',()=>{
 const g=R.newRun(0,11);R.spin(g)
 Object.assign(g,{game:5,phase:'shop',units:R.own(g),route:['curse']})
 R.leave(g)
 const cells=Object.keys(g.tiles).map(Number)
 assert.equal(cells.length,5);assert.ok(cells.every(i=>i>=5&&i<20))
})
test('higher difficulty offers a king and two different promotion options',()=>{
 const g=fixture([['P',6],['R',24]],[['P',4]])
 g.level=5;g.cash=0;g.phase='battle'
 move(g,6,1)
 assert.equal(new Set(g.pending.choices).size,3)
 assert.ok(g.pending.choices.includes('K'))
 assert.deepEqual(['P','K','B','N','R','Q'].map(t=>R.promotionCost(g,t)),[0,0,2,3,4,6])
 R.promote(g,'K');assert.equal(g.pending,null)
})
test('AFK counts only skipped shops and resets on reroll',()=>{
 const g=fixture([['R',20]],[['P',0]],['afk'])
 g.phase='shop';g.units=R.own(g);g.cash=50;g.offers=[];g.skipped=2
 R.trade(g,'reroll');R.leave(g);assert.equal(g.skipped,0)
 for(let n=0;n<3;n++){
  Object.assign(g,{phase:'shop',purchased:false,units:R.own(g)})
  R.leave(g)
 }
 assert.ok(!R.has(g,'afk'));assert.equal(R.own(g).length,4)
 assert.equal(g.cards.length,2);assert.ok(g.cards.every(id=>gambits[id].rarity==='Legendary'))
})
test('simultaneous crumble pays for golden allies and only direct captures count',()=>{
 const g=fixture([['R',20],['K',24]],[['P',0]])
 R.at(g,20).gold=true
 R.start(g);g.crumbling=true;g.warning=[0,20];g.skip=true
 const falls=R.record(g,()=>R.act(g,null)).filter(e=>e.kind==='fall')
 assert.deepEqual(falls.map(e=>e.ally),[null,'R'])
 assert.equal(g.phase,'reward');assert.equal(g.reward.golden,2);assert.equal(g.reward.captures,0)
})
test('legacy paid capsule resumes without charging again',()=>{
 const g=fixture([['R',20]],[['P',0]])
 g.phase='shop';g.pending={kind:'capsule',rarities:['Rare']}
 R.migrate({run:g})
 assert.equal(g.pending.kind,'choose');assert.ok(g.pending.choices.every(id=>gambits[id].rarity==='Rare'))
 assert.ok(R.token(g,g.pending.choices[0]));assert.equal(g.cash,8)
})

test('presentation preserves the exact seeded outcome and records only resolved effects',()=>{
 const g=fixture([['P',12]],[['K',6],['P',4]],['bug','thunder','axe'])
 R.start(g)
 const copy=structuredClone(g)
 const events=R.record(g,()=>move(g,12,6))
 move(copy,12,6)
 assert.deepEqual(g,copy)
 assert.deepEqual(events.filter(e=>e.kind==='gambit').map(e=>e.id),['bug','thunder'])
 assert.equal(events[0].kind,'move')
 assert.equal(events[0].to,6)
 assert.equal(events.at(-1).kind,'skip')
 assert.ok(events.some(e=>e.kind==='money'&&e.delta===2))
})
test('a captured attacker remains in the visual sequence before the reply and collapse',()=>{
 const g=fixture([['R',21],['K',24]],[['P',1],['R',0]])
 g.game=5;g.route[0]='mask';R.start(g)
 const events=R.record(g,()=>move(g,21,1))
 assert.deepEqual(events.filter(e=>['move','fall'].includes(e.kind)).map(e=>[e.kind,e.to]),[['move',1],['move',1],['fall',1]])
 assert.equal(g.phase,'reward')
})
test('presentation observers are cleared even when an action fails',()=>{
 const g=R.newRun(0,1,true)
 assert.throws(()=>R.record(g,()=>{throw Error('cancel')}))
 assert.deepEqual(R.record(g,()=>{}),[])
 assert.doesNotThrow(()=>structuredClone(g))
})

test('movement cues require a committed move which uses the modifier',()=>{
 const g=fixture([['R',20],['P',22]],[['K',24]],['jump','ghost','brave'])
 R.start(g);g.holes=[21]
 assert.deepEqual(R.record(g,()=>R.targets(g,R.at(g,20))),[])
 const copy=structuredClone(g)
 const events=R.record(g,()=>move(g,20,24))
 move(copy,20,24)
 assert.deepEqual(g,copy)
 assert.deepEqual(events.filter(e=>e.kind==='gambit').map(e=>[e.id,e.to]),[['jump',24],['ghost',24]])
})
test('shop cues only charge and activate on a successful purchase',()=>{
 const g=fixture([['P',20]],[['K',0]],['discount'])
 g.phase='shop';g.cash=0;g.offers=[{kind:'card',id:'thunder',cost:9}]
 assert.deepEqual(R.record(g,()=>R.trade(g,'buy',0)),[])
 g.cash=12
 const events=R.record(g,()=>R.trade(g,'buy',0))
 assert.deepEqual(events.filter(e=>e.id).map(e=>[e.kind,e.id]),[['gambit','discount'],['card','thunder']])
 assert.equal(g.cash,6)
})
test('all gambits have artwork, choreography and a playable score',async()=>{
 const {signatures}=await import('../dist/gambonanza-signatures.mjs')
 const {duration,motions}=await import('../dist/gambonanza-performance.mjs')
 assert.deepEqual(Object.keys(signatures).sort(),Object.keys(gambits).sort())
 const icons=new Set()
 for(const [id,p] of Object.entries(signatures)){
  assert.ok(motions[p.motion]?.path,id)
  assert.ok(p.notes.length>=2&&p.notes.every(n=>Number.isInteger(n)&&n>0&&n<128),id)
  assert.ok(p.travel>0&&p.hold>0&&duration(id,2)===duration(id)/2,id)
  assert.match(p.color,/^#[a-f0-9]{6}$/)
  assert.doesNotMatch(p.svg,/undefined|NaN/)
  icons.add(p.svg)
 }
 assert.equal(icons.size,200)
})

test('long games telegraph before collapse and resume at the same squares',()=>{
 const g=fixture([['R',20],['K',24]],[['P',4]],['coconut'])
 R.start(g);g.turn=R.crumbleLimit(g)-2;g.skip=true
 R.act(g,null)
 assert.equal(g.crumbling,false)
 g.skip=true
 const restored=JSON.parse(JSON.stringify(g))
 for(const a of [g,restored]){
  R.act(a,null)
  assert.equal(a.crumbling,true)
  assert.equal(a.warning.length,2)
  assert.equal(a.holes.length,0)
 }
 assert.deepEqual(g.warning,restored.warning)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as P from '../dist/balatro-progress.mjs'
import * as D from '../dist/balatro-data.mjs'
import {poolOrder} from '../dist/balatro-pools.mjs'

const restore=s=>JSON.parse(JSON.stringify(s))
const name=c=>D.rank(c.r)+D.suits[c.s]
const hand=s=>E.cards(s,s.hand).map(name).join(' ')
const ids=(s,names)=>names.split(' ').map(n=>E.cards(s,s.hand).find(c=>name(c)===n).id)
const joker=(k,extra={})=>({k,t:'joker',n:0,...extra})
const game=(...ks)=>({...E.start('red','CHECK'),j:ks.map(k=>joker(k)),left:4})
const card=(r,extra={})=>({id:r,r,s:0,...extra})

test('1.0.1n tutorial recording, first two deals, two discards, shop, Hook and 316 / 630',()=>{
 let s=E.start('red','',0,P.profile(),0,true)
 E.skip(s);assert.equal(s.blind,0)
 E.begin(s)
 assert.equal(hand(s),'K♠ Q♥ J♠ 9♥ 9♣ 7♦ 5♥ 2♦')
 E.act(s,ids(s,'J♠ 9♥ 7♦ 5♥ 2♦'),true)
 assert.equal(hand(s),'K♠ Q♥ J♣ 9♣ 8♦ 7♥ 6♠ 3♠')
 s=restore(s)
 E.act(s,ids(s,'7♥ 6♠'),true)
 assert.equal(hand(s),'K♠ Q♥ J♣ 10♠ 9♣ 8♦ 7♣ 3♠')
 const first=E.act(s,ids(s,'K♠ Q♥ J♣ 10♠ 9♣'))
 assert.equal(first.total,316);assert.deepEqual(first.steps.map(x=>x.c),[30,40,50,60,70,79])
 E.cash(s);assert.equal(s.money,10);assert.equal(s.voucher,'hand')
 assert.deepEqual(s.goods.map(a=>a.k),['empress','joker'])
 assert.deepEqual(s.packs.map(a=>a.k),['buffoon','standard'])
 assert.equal(E.price(s,s.packs[0]),7)
 E.buy(s,'goods',0);E.buy(s,'packs',0);assert.equal(s.money,0)
 assert.deepEqual(s.pack.choices.map(a=>a.k),['banana','bean'])
 E.take(s,0);E.leaveShop(s);const money=s.money;E.skip(s)
 assert.equal(s.money,money+2);assert.equal(s.boss,'hook')
 E.begin(s);assert.equal(hand(s),'J♠ J♣ 7♣ 5♣ 4♠ 3♠ 3♥ 2♦')
 E.useItem(s,0,ids(s,'J♠ 3♥'));s=restore(s)
 assert.equal(E.act(s,ids(s,'J♠ J♣')).total,630)
 assert.equal(hand(s),'5♣ 3♠ 3♥ 2♦');assert.equal(s.phase,'cash')
 E.cash(s);assert.deepEqual(s.tags,['planet','arcana']);assert.equal(s.money,10)
 E.leaveShop(s);E.skip(s);assert.equal(s.level[5],4);s=restore(s);E.skip(s)
 assert.equal(hand(s),'A♣ J♠ J♣ J♦ 10♣ 7♠ 5♥ 3♠')
 assert.deepEqual(s.pack.choices.map(a=>a.k),['hermit','tower','strength','hier','priest'])
 E.take(s,3,ids(s,'J♦ 3♠'));E.take(s,0);assert.equal(s.money,20)
 assert.equal(s.boss,'window')
})

test('pool positions cover all IDs exactly once and match rarity',()=>{
 for(const [i,pool] of poolOrder.joker.entries())for(const k of pool)assert.equal(D.jokers[k][4]||0,i,k)
 for(const [k,list] of Object.entries({jokers:poolOrder.joker.flat(),tarot:poolOrder.tarot,spectral:[...poolOrder.spectral.filter(Boolean),'soul','blackhole'],vouchers:poolOrder.voucher,tags:poolOrder.tag,packs:poolOrder.pack}))
  assert.deepEqual([...list].sort(),Object.keys(D[k]).sort())
})

// Independent The Soul 1.0.1f reference. Match its unrestricted pool by
// enabling secret hands and supplying the enhancement required by Glass Joker.
const shops=[
 ['AAAAAAA','manacle size boss holo','burglar m2 star face space scholar lovers blue banana heart 9 hermit 5 bull blueprint','c4 pants','emperor hier fool'],
 ['TUTORIAL','hook down speed boss','sun 11 delay chaos tower lovers hiker queen 6 gold hiker blue odd midas driver','banana astronomer','6♥/gold 10♣ 10♥'],
 ['ALEEB','window card speed speed','trading rocket empress dagger stencil fist seltzer drunk face foil-smile wee fist popcorn square joker','redcard riff','temper empress soul'],
 ['1A2B3C4D','head planet uncommon voucher','cola c4 joker c0 chaos redcard glass green square heart empress redcard delay face m1','cardsharp abstract','Q♦ 7♦/lucky 3♥/holo 2♠/foil J♠']
]
for(const [seed,blinds,queue,first,second] of shops)test(seed+' independent shop queue, tags, voucher and first two packs',()=>{
 let s=E.start('red',seed);s.played.fill(1)
 ;['glass','steel','stone','lucky','gold'].forEach((e,i)=>s.cards[i].e=e)
 s.phase='cash';s.money=500;E.nextShop(s)
 assert.equal([s.boss,s.voucher,...s.tags].join(' '),blinds)
 const offers=[]
 for(let i=0;i<8;i++){
  offers.push(...s.goods.map(a=>(a.ed?a.ed+'-':'')+a.k))
  if(i===3)s=restore(s)
  E.reroll(s)
 }
 assert.equal(offers.slice(0,15).join(' '),queue)
 for(const expected of [first,second]){
  E.buy(s,'packs',0)
  assert.equal(s.pack.choices.map(a=>a.t==='card'?[name(a),a.e,a.ed,a.seal].filter(Boolean).join('/'):a.k).join(' '),expected)
  E.take(s,-1)
 }
})

test('red seal, copied Sock, Chad, Photograph, Triboulet and Glass repeat in source order and break once',()=>{
 const s=game('blueprint','sock','chad','photo','triboulet'),rolls=[]
 const r=S.score(s,[card(13,{seal:'red',e:'glass'})],[],k=>{rolls.push(k);return 0})
 assert.deepEqual(r.steps.filter(x=>x.again).map(x=>x.joker),[undefined,0,1,2,2])
 assert.equal(r.total,(5+6*10)*8**6)
 assert.deepEqual(rolls,['glass']);assert.deepEqual(r.broken,[13])
})
test('held steel King, Mime, Brainstorm, Baron and seal compound all four passes',()=>{
 const s=game('mime','brain','baron'),r=S.score(s,[card(2)],[card(13,{e:'steel',seal:'red'})],()=>1)
 assert.equal(r.total,Math.floor(7*1.5**8))
 assert.deepEqual(r.steps.filter(x=>x.again).map(x=>x.joker),[undefined,0,1])
})
test('a missed lone Parking check does not create extra Mime rolls',()=>{
 let calls=0
 S.score(game('parking','mime'),[card(4)],[card(13,{seal:'red'})],()=>{calls++;return .9})
 assert.equal(calls,1)
})
test('Vampire drains a card at most once, copied growth and Midas follow slot order',()=>{
 const s=game('blueprint','vampire','midas','vampire','ticket'),q=card(12,{e:'bonus'})
 const r=S.score(s,[q],[],()=>1)
 assert.deepEqual(s.j.map(j=>j.n),[0,1,0,0,0]);assert.equal(q.e,'gold');assert.equal(s.money,8)
 assert.equal(r.total,Math.floor(15*1.1*1.1))
})
test('Baseball copies react at the uncommon slot with their own source and editions',()=>{
 const s=game('blueprint','baseball','pants','joker')
 s.j[0].ed='holo';s.j[2].n=4;s.j[2].ed='poly'
 const r=S.score(s,[card(2)],[],()=>1)
 assert.equal(r.total,Math.floor(7*((1+10+4)*1.5**3+4)))
 assert.deepEqual(r.steps.filter(x=>x.x===1.5).map(x=>x.joker),[0,1,2])
})
test('Sixth Sense destroys its glass six before the break roll and awards one spectral',()=>{
 const s=game('sixth','canio','pareidolia');E.begin(s)
 const c=E.cards(s,s.hand)[0];Object.assign(c,{r:6,e:'glass'})
 E.act(s,[c.id]);assert.deepEqual(s.last.broken,[c.id]);assert.equal(s.j[1].n,1)
 assert.equal(s.streams.glass,undefined);assert.equal(s.items[0].t,'spectral')
})


test('Standard packs scale all three edition thresholds without changing fronts, seals or draw count',()=>{
 const totals=[0,0,0]
 for(let i=0;i<200;i++){
  let plain
  for(let tier=0;tier<3;tier++){
   const s=E.start('red','ED'+i)
   s.v=['shine','shine2'].slice(0,tier);s.phase='cash';s.money=100;E.nextShop(s)
   s.packs=[{t:'pack',k:'standard',big:2}];E.buy(s,'packs',0)
   const cards=s.pack.choices.map(({ed,...c})=>{
    if(ed){assert.ok(['foil','holo','poly'].includes(ed));totals[tier]++}
    return c
   })
   const draw=[cards,s.streams.standard_edition1]
   if(!tier)plain=draw
   else assert.deepEqual(draw,plain)
  }
 }
 assert.equal(totals[0],81)
 assert.ok(totals[0]<totals[1]&&totals[1]<totals[2])
})


test('rarity tags bypass ordinary shop type draws, including Illusion',()=>{
 const s=E.start('red','TAGSHOP')
 s.v=['card','card2'];s.pending=['rare','uncommon'];s.phase='cash';E.nextShop(s)
 assert.ok(s.goods.every(a=>a.t==='joker'&&a.free))
 assert.equal(s.streams.cdt1,undefined);assert.equal(s.streams.illusion,undefined)
})
test('Illusion consumes a pool roll for every ordinary slot and an edition roll only for playing cards',()=>{
 const s=E.start('red','CXQ71'),oracle=E.start('red','CXQ71')
 s.v=['card','card2'];s.phase='cash';s.money=1e6;E.nextShop(s)
 let cards=0
 for(let n=0;n<60;n++){
  for(const a of s.goods){
   const enhanced=E.rand(oracle,'illusion')>.6
   if(a.t!=='card')continue
   cards++;assert.equal(!!a.e,enhanced)
   const ed=E.rand(oracle,'illusion')>.8
   assert.equal(!!a.ed,ed)
   if(ed){const r=E.rand(oracle,'illusion');assert.equal(a.ed,r>.85?'poly':r>.5?'holo':'foil')}
  }
  assert.equal(s.streams.illusion,oracle.streams.illusion)
  E.reroll(s)
 }
 assert.ok(cards>0)
})


test('spectral creation uses separate destruction, rank/suit and enhancement streams across resume',()=>{
 for(const [k,count,key] of [['familiar',3,'familiar_create'],['grim',2,'grim_create'],['incant',4,'incantation_create']]){
  const s=E.start('red','SPCREATE');E.begin(s)
  s.items=[{t:'spectral',k}]
  const expected=JSON.parse(JSON.stringify(s)),copy=JSON.parse(JSON.stringify(s))
  const victim=s.hand[Math.floor(E.rand(expected,'random_destroy')*s.hand.length)]
  E.rand(copy,'misc')
  for(const x of [s,copy])E.useItem(x,0,[])
  assert.deepEqual(copy.cards,s.cards);assert.ok(!s.cards.some(c=>c.id===victim))
  for(const c of s.cards.slice(-count)){
   assert.equal(c.r,k==='grim'?14:k==='familiar'?11+Math.floor(E.rand(expected,key)*3):2+Math.floor(E.rand(expected,key)*9))
   assert.equal(c.s,[0,1,3,2][Math.floor(E.rand(expected,key)*4)])
   assert.equal(c.e,['bonus','mult','wild','glass','steel','gold','lucky'][Math.floor(E.rand(expected,'spe_card')*7)])
  }
  for(const stream of [key,'random_destroy','spe_card'])assert.equal(s.streams[stream],expected.streams[stream])
 }
})

test('Plant suppresses discarded face, suit and rank effects, but Yorick counts every discard',()=>{
 for(const disabled of [false,true]){
  const s=game('blueprint','mail','faceless','castle','road','yorick')
  E.begin(s);Object.assign(s,{blind:2,boss:'plant',disabled,mail:11,castle:2,money:0})
  const selected=s.hand.slice(0,3)
  for(const c of E.cards(s,selected))Object.assign(c,{r:11,s:2,seal:'purple'})
  E.act(s,selected,true)
  assert.deepEqual([s.money,...s.j.slice(3).map(j=>j.n),s.items.length],disabled?[35,9,3,3,2]:[0,0,0,3,0])
 }
})

test('Seeing Double and Flower Pot assign Smeared, Wild and debuffed suits independently',()=>{
 const score=(ks,cs)=>S.score(game(...ks),cs,[],()=>1)
 assert.equal(score(['smeared','blueprint','seeing'],[card(2)]).total,28)
 assert.equal(score(['seeing'],[card(2,{e:'wild'})]).total,7)
 const four=[0,1,2,3].map((s,i)=>card(2,{s,id:i,spent:s===2}))
 assert.equal(score(['seeing'],four).total,score([],four).total)
 assert.equal(score(['flower'],four).total,3*score([],four).total)
 four[2].e='wild'
 assert.equal(score(['flower'],four).total,score([],four).total)
 four[2].spent=false
 assert.equal(score(['flower','seeing'],four).total,6*score([],four).total)
})

test('Joker creation follows scored cards, then physical order including Blueprint',()=>{
 const run=(s,cards)=>{
  const sources=[]
  s.money=4
  S.score(s,cards,[],()=>0,(_,source)=>sources.push(source))
  return sources
 }
 // Vagabond checks G.GAME.dollars without dollar_buffer, so a Gold Seal paid in the same hand does not block it (card.lua Vagabond).
 assert.deepEqual(run(game('vagabond'),[card(2,{seal:'gold'})]),['vag'])
 assert.deepEqual(run(game('blueprint','seance','eight','vagabond'),[6,7,8,9,10].map(r=>card(r))),['8ba','sea','sea','vag'])
 assert.deepEqual(run(game('seance','superposition'),[10,11,12,13,14].map(r=>card(r))),['sea','sup'])
})

test('Certificate adds to the complete opening hand and does not disturb the deck shuffle',()=>{
 const plain=game(),s=game('blueprint','certificate')
 E.begin(plain);E.begin(s)
 assert.deepEqual(s.pile,plain.pile)
 assert.deepEqual(s.hand.filter(id=>id<=52),plain.hand)
 assert.equal(s.hand.length,10)
 assert.ok(s.cards.slice(52).every(c=>c.seal))
 assert.ok('cert_fr' in s.streams && 'certsl' in s.streams)
 const marble=game('blueprint','marble'),reference=game()
 reference.cards.push(card(2,{id:53,e:'stone'}),card(2,{id:54,e:'stone'}))
 E.begin(marble);E.begin(reference)
 assert.deepEqual(marble.pile,reference.pile)
 assert.ok('marb_fr' in marble.streams)
})

test('Wheel and X-ray Vision each consume a draw per card, only Wheel scales with Oops',()=>{
 const s=game('oops'),ref=restore(s)
 Object.assign(s,{challenge:5,blind:2,boss:'wheel'})
 E.begin(s)
 const expected=[]
 for(let i=0;i<s.hand.length;i++){
  const wheel=E.rand(ref,'wheel'),challenge=E.rand(ref,'flipped_card')
  if(wheel<2/7||challenge<.25)expected.push(i)
 }
 assert.equal(s.hidden.length,expected.length)
 for(const key of ['wheel','flipped_card'])assert.equal(s.streams[key],ref.streams[key])
})

test('To Do List consumes one roll per active copy at settlement, none on shop entry for owned cards',()=>{
 const s=game('todo','todo'),ref=restore(s)
 assert.equal(s.streams.to_do,undefined)
 s.j[0].todo=0;s.j[1].todo=1
 E.begin(s);s.score=300;E.act(s,[s.hand[0]])
 const expected=[0,1].map(old=>{
  const choices=[6,5,1,0,8,4,2,3,7].filter(i=>i!==old)
  return choices[Math.floor(E.rand(ref,'to_do')*choices.length)]
 })
 assert.deepEqual(s.j.map(j=>j.todo),expected)
 const resumed=restore(s);E.cash(resumed)
 assert.deepEqual(resumed.j.map(j=>j.todo),expected)
})

test('Inactive food Jokers do not decay or consume extinction rolls, rental still applies',()=>{
 const s=game('popcorn','banana','cav','popcorn')
 for(const j of s.j.slice(0,3))j.expired=true
 Object.assign(s.j[0],{rental:true,n:16});s.j[3].life=1
 E.begin(s);s.score=300;E.act(s,[s.hand[0]])
 assert.equal(s.money,1)
 assert.equal(s.j[0].n,16)
 assert.equal(s.j[3].n,4);assert.ok(s.j[3].expired)
 assert.equal(s.streams.gros_michel,undefined);assert.equal(s.streams.cavendish,undefined)
})

// https://www.youtube.com/watch?v=glZ0O3Ry1C4 (seed shown at 21:17).
// Use Purple Stake for the visible scaling and Eternal stickers.
test('KAY5JLH1 Zodiac opening, both refills, shop and Buffoon choices',()=>{
 let s=E.start('zodiac','KAY5JLH1',5)
 assert.equal(s.boss,'head')
 E.begin(s)
 assert.equal(hand(s),'A♠ 8♣ 7♦ 5♦ 4♠ 4♦ 3♥ 2♦')
 E.act(s,ids(s,'8♣ 7♦ 5♦ 4♦ 3♥'),true)
 assert.equal(hand(s),'A♠ J♥ 10♥ 8♥ 7♥ 4♠ 4♥ 2♦')
 s=restore(s)
 E.act(s,ids(s,'A♠ 4♠ 2♦'),true)
 assert.equal(hand(s),'K♠ K♥ J♥ 10♥ 8♥ 7♥ 4♥ 2♠')
 assert.equal(E.act(s,ids(s,'K♥ J♥ 10♥ 8♥ 7♥')).total,320)
 E.cash(s)
 assert.equal(s.money,7)
 assert.deepEqual(s.goods.map(a=>a.k),[5,'m3',4])
 assert.deepEqual(s.packs.map(a=>[a.k,a.big]),[['buffoon',0],['arcana',1]])
 E.buy(s,'goods',0,true)
 E.buy(s,'packs',0)
 assert.deepEqual(s.pack.choices.map(a=>a.k),['spade','blue'])
 assert.ok(s.pack.choices[0].eternal)
})

test('KAY5JLH1 Violet Vessel at 17:24–17:47, both flushes and consecutive Misprint rolls',()=>{
 let s=E.start('zodiac','KAY5JLH1',5)
 s.j=['spade','smile','blueprint','photo','misprint','chad'].map(k=>joker(k))
 s.level[5]=16;s.j[2].ed='holo';s.j[4].ed='negative'
 s.ante=8;s.blind=2;s.boss='violet';s.left=3
 // The visible +5, +6 pair aligns with rolls 30 and 31. The intervening
 // rounds were not replayed, so this is an inferred stream position.
 for(let n=0;n<29;n++)E.rand(s,'misprint')
 const play=(ranks,mult)=>S.score(s,ranks.map((r,id)=>card(r,{id,e:mult.includes(id)?'mult':undefined})),[],key=>E.rand(s,key))
 const first=play([12,14,12,11,9],[0,2,3])
 assert.deepEqual(first.steps.filter(x=>x.x===2).map(x=>x.m),[92,184,392,784,1592,3184])
 const end=r=>{const {c,m}=r.steps.at(-1);return [c,m,r.total]}
 assert.deepEqual(end(first),[330,3229,1065570])
 s=restore(s);s.left--
 const second=play([13,12,7,5,5],[0])
 assert.deepEqual(end(second),[317,3217,1019789])
 assert.equal(first.total+second.total,2085359)
})

// https://www.youtube.com/watch?v=xgtdiF-n4Ok (Yellow Deck, first Big Blind)
test('D97VRMNE reproduces the two voucher timings across a save boundary',()=>{
 let s=E.start('yellow','D97VRMNE')
 assert.deepEqual([s.tags[0],s.boss,s.voucher],['voucher','window','down'])
 E.skip(s);E.begin(s)
 assert.equal(hand(s),'J♠ J♣ J♦ 5♠ 5♦ 3♠ 3♦ 2♦')
 assert.equal(E.act(s,s.hand.slice(0,5)).total,320)
 for(const expected of ['K♦ Q♦ 6♥ 5♥ 3♠ 3♦ 2♣ 2♦','A♥ K♦ Q♠ Q♦ 9♥ 3♦ 2♥ 2♦','K♦ Q♦ 10♥ 9♠ 6♠ 3♣ 3♦ 2♦']){
  assert.equal(hand(s),expected)
  E.act(s,E.cards(s,s.hand).filter(c=>c.s!==3).map(c=>c.id),true)
 }
 assert.equal(hand(s),'A♠ K♦ Q♦ 7♦ 4♠ 4♥ 3♦ 2♦')
 assert.equal(E.act(s,ids(s,'K♦ Q♦ 7♦ 3♦ 2♦')).total,268)
 assert.equal(s.score,588)
 E.cash(s)
 assert.equal(s.money,22)
 assert.deepEqual(s.goods.map(a=>a.k),['spade','c4'])
 assert.deepEqual(s.packs.map(a=>a.k),['buffoon','celestial'])
 const normal=restore(s)
 E.revealVouchers(normal);E.revealVouchers(normal)
 assert.deepEqual(normal.extraV.map(a=>a.k),['crystal'])
 s=restore(s)
 E.buy(s,'voucher',0)
 assert.deepEqual(s.extraV.map(a=>a.k),['down2'])
 E.buy(s,'extraV',0)
 assert.deepEqual([s.ante,s.money],[-1,2])
 assert.deepEqual([0,1,2].map(b=>E.target(s,b)),[100,150,200])
 s=restore(s);E.leaveShop(s);E.begin(s)
 assert.deepEqual([s.ante,s.left,s.dis],[-1,3,2])
})

test('Hook can trade a lone card but never spends a discard or triggers Burnt Joker',()=>{
 for(const n of [0,1,2]){
  const s=game('blueprint','trading','trading','burnt','canio','green')
  s.blind=2;s.boss='hook';E.begin(s)
  s.hand=s.hand.slice(0,n+1)
  const [played,...taken]=s.hand,dis=s.dis
  for(const c of E.cards(s,taken))c.r=12
  s.j.at(-1).n=4
  E.act(s,[played])
  assert.equal(s.money,n===1?10:4)
  assert.equal(s.cards.length,n===1?51:52)
  assert.equal(s.j[4].n,n===1?1:0)
  assert.equal(s.j.at(-1).n,n?4:5)
  assert.equal(s.dis,dis);assert.equal(s.thrown,0)
  assert.ok(s.level.every(l=>l===1))
 }
})

test('Blocked Psychic submissions count as played without scoring or triggering normal Jokers',()=>{
 const s=game('green','dna','vagabond')
 s.blind=2;s.boss='psychic';E.begin(s)
 const result=E.act(s,[s.hand[0]])
 assert.equal(result.total,0);assert.equal(s.played[0],1);assert.deepEqual(s.seen,[0])
 assert.equal(s.j[0].n,0);assert.equal(s.cards.length,52);assert.equal(s.items.length,0)
})

test('Idol, Mail, Castle and Ancient use Ante streams, creation order and no empty-pool rolls',()=>{
 let s=game()
 const ref={seed:s.seed,streams:{}}
 const pick=(key,list)=>list[Math.floor(E.rand(ref,key)*list.length)]
 const check=(ante,old)=>{
  const deck=s.cards.filter(c=>c.e!=='stone').sort((a,b)=>a.id-b.id)
  const idol=pick('idol'+ante,deck)
  assert.deepEqual(s.idol,{r:idol.r,s:idol.s})
  assert.equal(s.mail,pick('mail'+ante,deck).r)
  assert.equal(s.castle,pick('cas'+ante,deck).s)
  assert.equal(s.ancient,pick('anc'+ante,[0,1,2,3].filter(i=>i!==old)))
 }
 check(1)
 let old=s.ancient
 s.cards.reverse();s.cards[2].e='stone';s.phase='cash';E.nextShop(s);check(1,old)
 old=s.ancient;s=restore(s);s.blind=2;s.phase='cash';E.nextShop(s);check(2,old)
 for(const c of s.cards)c.e='stone'
 s.blind=2;s.phase='cash';E.nextShop(s)
 assert.deepEqual([s.idol,s.mail,s.castle],[{r:14,s:0},14,0])
 for(const key of ['idol3','mail3','cas3'])assert.equal(s.streams[key],undefined)
 const legacy=game();legacy.streams={idol:.2};legacy.phase='cash';E.nextShop(legacy)
 assert.notEqual(legacy.streams.idol,.2);assert.equal(legacy.streams.idol1,undefined)
})

test('Ox freezes its tie break at the Ante boundary independently of Telescope',()=>{
 const s=game()
 assert.equal(s.ox,0)
 s.played[1]=s.played[6]=4;s.blind=2;s.phase='cash';E.nextShop(s)
 assert.equal(s.ox,1);assert.equal(E.most(s),6)
 E.leaveShop(s);s.played[6]++;s.v.push('boss');s.money=100
 const uses=()=>Object.values(s.bossUses).reduce((a,b)=>a+b,0),before=uses()
 E.rerollBoss(s)
 assert.equal(uses(),before+1);assert.equal(s.ox,1)
})

test('Orbital uses visible Lua hand order and reuses all three choices on an Ante revisit',()=>{
 let s=game()
 const ref={seed:s.seed,streams:{}},visible=[6,5,1,0,8,4,2,3,7]
 const first=Array.from({length:3},()=>visible[Math.floor(E.rand(ref,'orbital')*visible.length)])
 assert.deepEqual(s.orbits,first)
 const position=s.streams.orbital
 s.phase='shop';s.money=20;s.voucher='down';delete s.orbitalChoices
 E.buy(s,'voucher',0)
 s=restore(s);s.played[11]=1;s.phase='cash';s.blind=2;E.nextShop(s)
 assert.equal(s.ante,1);assert.deepEqual(s.orbits,first);assert.equal(s.streams.orbital,position)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import * as D from '../dist/balatro-data.mjs'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
const run=()=>E.start('red','TABLE')
const hand=(r,same=false)=>r.map((r,i)=>({r,id:i+1,s:same?1:i%4}))
const j=k=>({k,n:0,t:'joker'})
const copy=x=>JSON.parse(JSON.stringify(x))
test('overflow survives save and resume without changing finite scores or text',()=>{
 const s=run()
 s.ante=39
 assert.ok(Number.isNaN(E.target(s)))
 s.score=s.best=Infinity
 s.last={total:Infinity,steps:[{label:'Infinity',c:1e308,m:Infinity},{c:NaN,m:1}]}
 const saved=copy(S.mapScores(s,S.storedScore))
 assert.equal(saved.score,'Infinity')
 assert.deepEqual(S.mapScores(saved,S.loadedScore),s)
 assert.deepEqual(S.mapScores(run(),S.storedScore),run())
})
test('catalog sizes and deck rules',()=>{
 for(const [k,n] of Object.entries({jokers:150,tarot:22,spectral:18,vouchers:32,bosses:28,tags:24,decks:15,hands:12}))assert.equal(Object.keys(D[k]).length,n,k)
 for(const deck of Object.keys(D.decks)){
  const s=E.start(deck,'TABLE');E.begin(s)
  assert.equal(s.cards.length,deck==='abandoned'?40:52)
  assert.equal(s.hand.length,deck==='painted'?10:8)
  assert.equal(s.left,deck==='blue'?5:deck==='black'?3:4)
  assert.equal(s.dis,deck==='red'?4:3)
  if(deck==='check')assert.ok(s.cards.every(c=>c.s<2))
 }
})
test('all 12 hands, wheel, royal, no wraparound, stone and four fingers',()=>{
 const s=run(),samples=[[14,13,7],[2,2,4],[2,2,3,3],[2,2,2],[14,2,3,4,5],[2,4,7,8,10],[2,2,2,3,3],[2,2,2,2],[10,11,12,13,14],[3,3,3,3,3],[2,2,2,3,3],[3,3,3,3,3]]
 samples.forEach((r,i)=>assert.equal(S.detect(s,hand(r,[5,8,10,11].includes(i))).i,i))
 assert.equal(S.detect(s,hand([12,13,14,2,3])).i,0)
 assert.equal(S.detect(s,hand([10,11,12,13,14],true)).name,'로열 플러시')
 assert.equal(S.detect(s,[...hand([5,5,7]),{e:'stone'}]).scoring.length,3)
 s.j=[j('four'),j('shortcut')]
 assert.equal(S.detect(s,hand([3,5,7,9],true)).i,8)
})
test('chips, scoring subset, order, copies, seals, held steel and levels',()=>{
 const s=run(),score=(a,held=[])=>S.score(s,a,held,()=>.99).total
 assert.equal(score(hand([14,14,2])),64)
 s.level[1]=2;assert.equal(score(hand([14,14])),141)
 s.j=[j('joker'),j('x0')];assert.equal(score(hand([14,14])),47*14)
 s.j.reverse();assert.equal(score(hand([14,14])),47*10)
 s.j=[j('blueprint'),j('joker')];assert.equal(score(hand([14])),16*9)
 s.j=[j('blueprint'),j('brain')];assert.equal(score(hand([14])),16)
 s.j=[j('photo'),j('chad')];assert.equal(score(hand([13])),35*8)
 s.j=[];assert.equal(score([{r:2,s:0,e:'glass',seal:'red'}],[{r:3,e:'steel'}]),54)
})
test('seeded restore, illegal actions, exhaustion and loss',()=>{
 const s=run();E.begin(s);const t=copy(s)
 E.act(s,[s.hand[0],s.hand[0]]);assert.deepEqual(copy(s),t)
 for(const a of [s,t]){E.act(a,a.hand.slice(0,3),true);E.act(a,a.hand.slice(0,1))}
 assert.deepEqual(copy(s),copy(t))
 while(s.phase==='play')E.act(s,s.hand.slice(0,1))
 assert.equal(s.phase,'lost')
})
test('boss restrictions, blind targets, skips and vouchers',()=>{
 const s=run();assert.deepEqual([0,1,2].map(b=>E.target(s,b)),[300,450,600])
 s.tags=['cash','hand'];E.skip(s);E.skip(s);E.skip(s)
 assert.equal(s.invest,25);assert.equal(s.blind,2)
 s.boss='psychic';E.begin(s);assert.equal(s.hand.length,11)
 assert.equal(E.act(s,s.hand.slice(0,1)).total,0)
 s.ante=9;assert.equal(E.target(s,0),110000)
 s.ante=10;assert.equal(E.target(s,0),560000)
 s.phase='shop';s.voucher='hand';s.money=10;E.buy(s,'voucher',0)
 assert.ok(s.v.includes('hand'));assert.equal(s.money,0)
})
test('24 consecutive blind settlements, shop persistence, victory and endless continuation',()=>{
 const s=run()
 for(let round=1;round<=24;round++){
  E.begin(s);assert.equal(s.round,round)
  // Isolate progression from random hand strength and boss restrictions.
  s.disabled=true;s.forced=null;s.level.fill(10000)
  E.act(s,s.hand.slice(0,5));assert.equal(s.phase,'cash')
  E.cash(s)
  if(round===24)break
  assert.equal(s.phase,'shop')
  if(round===1){
   assert.equal(s.packs[0].k,'buffoon');E.buy(s,'packs',0);E.take(s,0)
   assert.equal(s.j.length,1)
  }
  const packs=copy(s.packs),voucher=s.voucher;E.reroll(s)
  assert.deepEqual(copy(s.packs),packs);assert.equal(s.voucher,voucher)
  E.leaveShop(s)
 }
 assert.equal(s.phase,'won');E.nextShop(s);assert.equal(s.ante,9);assert.equal(s.phase,'shop')
})
test('tarot targeting, duplication, enhancement, planet and spectral consumption',()=>{
 const s=run();E.begin(s)
 const use=(t,k,ids=[])=>{s.items=[{t,k}];E.useItem(s,0,ids)}
 const ids=s.hand.slice(0,2)
 use('tarot','death',[ids[0]]);assert.equal(s.items.length,1)
 use('tarot','death',ids);const [a,b]=E.cards(s,ids);assert.equal(a.r,b.r);assert.equal(a.s,b.s);assert.notEqual(a.id,b.id)
 use('tarot','hier',ids);assert.equal(a.e,'bonus')
 use('spectral','crypt',[a.id]);assert.equal(s.cards.length,54)
 use('planet',5);assert.equal(s.level[5],2)
 use('spectral','soul');assert.equal(D.jokers[s.j[0].k][4],3)
})
test('all jokers, bosses and tags survive a round without invalid numbers',()=>{
 for(const k of Object.keys(D.jokers)){
  const s=run();s.j=[j(k),j('joker')];E.begin(s);E.act(s,s.hand.slice(0,2),true)
  s.level.fill(100);const result=E.act(s,s.hand.slice(0,5))
  assert.ok(Number.isFinite(result.total)&&result.total>0,k)
  assert.equal(s.phase,'cash',k);E.cash(s);assert.ok(Number.isFinite(s.money),k)
 }
 for(const k of Object.keys(D.bosses)){
  const s=run();s.boss=k;s.blind=2;E.begin(s)
  const ids=[...new Set([s.forced,...s.hand].filter(Boolean))].slice(0,5)
  assert.ok(Number.isFinite(E.act(s,ids).total),k)
 }
 for(const k of Object.keys(D.tags)){
  const s=run();s.tags[0]=k;E.skip(s)
  if(s.pack)E.take(s,-1)
  assert.equal(s.phase,'blind',k);assert.equal(s.blind,1)
 }
})

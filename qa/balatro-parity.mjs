import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as P from '../dist/balatro-progress.mjs'
const j=(k,props={})=>({t:'joker',k,n:0,...props})
const run=(...ks)=>{const s=E.start('red','PARITY');s.j=ks.map(k=>j(k));return s}
const hand=(...r)=>r.map((r,i)=>({r,id:i+1,s:i%4}))
const score=(s,played,held=[])=>S.score(s,played,held,()=>.99)
const restore=s=>JSON.parse(JSON.stringify(s))

test('Four Fingers scores both cards of a repeated straight rank',()=>{
 const s=run('four'),h=S.detect(s,hand(5,6,7,8,8))
 assert.equal(h.i,4);assert.equal(h.scoring.length,5)
})
test('a debuffed Wild loses substitute suits but retains its printed suit',()=>{
 const s=run(),a=hand(2,4,6,8,10)
 a.forEach(c=>c.s=1);a[0].s=0;a[0].e='wild'
 assert.equal(S.detect(s,a).i,5)
 s.blind=2;s.boss='club'
 assert.equal(S.dead(s,a[0]),true);assert.equal(S.detect(s,a).i,0)
 a[0].s=1;assert.equal(S.detect(s,a).i,5)
})
test('rightmost tied Raised Fist target retriggers from red seal and Mime',()=>{
 const s=run('fist','mime'),held=hand(3,3);held[1].seal='red'
 const r=score(s,hand(2),held)
 assert.equal(r.total,7*(1+6*3))
 assert.equal(r.steps.at(-1).id,held[1].id)
})
test('Pareidolia makes even a Stone a face for Photograph and Scary Face',()=>{
 const s=run('pareidolia','photo','face')
 assert.equal(score(s,[{r:3,s:0,e:'stone'}]).total,(5+50+30)*2)
})
test('Matador pays after the Ox and only on a real Arm downgrade',()=>{
 const s=run('matador');s.blind=2;s.boss='ox';s.ox=0
 score(s,hand(8));assert.equal(s.money,8)
 s.boss='arm';score(s,hand(8));assert.equal(s.money,8)
 s.level[0]=2;score(s,hand(8));assert.equal(s.money,16)
})
test('copies resolve chains, leave passive rules alone and pay discard effects',()=>{
 const s=run('blueprint','blueprint','mail','faceless')
 E.begin(s);s.mail=12
 const ids=s.hand.slice(0,3);E.cards(s,ids).forEach(c=>c.r=12)
 E.act(s,ids,true);assert.equal(s.money,4+45+5)
 s.j=[j('blueprint',{ed:'foil'}),j('juggler'),j('juggler')]
 assert.equal(S.effects(s)[0].k,'');assert.equal(E.size(s),10)
 assert.equal(score(s,hand(3)).total,58)
})
test('copied Hallucination rolls independently and respects inventory capacity',()=>{
 const s=run('blueprint','hallucination','oops')
 s.phase='shop';s.packs=[{t:'pack',k:'standard',big:0}]
 E.buy(s,'packs',0);assert.equal(s.items.length,2);assert.notEqual(s.items[0].k,s.items[1].k)
})
test('Gold, red seal, Mime and rent precede interest, receipt pays only once',()=>{
 const s=run('mime','moon','moon','gold');s.j[3].rental=true
 E.begin(s);s.money=4;s.level.fill(100)
 Object.assign(E.cards(s,s.hand)[1],{e:'gold',seal:'red'})
 E.act(s,[s.hand[0]])
 assert.equal(s.money,10);assert.equal(s.pay[3][1],6)
 const t=restore(s);E.cash(t);E.cash(t)
 assert.equal(t.money,10+3+3+6+4)
})
test('Mr Bones saves the round without paying its blind reward',()=>{
 const s=run('bones');E.begin(s);s.score=75;s.left=1
 E.act(s,[s.hand[0]])
 assert.equal(s.phase,'cash');assert.equal(s.pay[0][1],0);assert.equal(s.j.length,0)
})
test('Crimson Heart rotates among eligible Jokers and follows the disabled card on sale',()=>{
 const s=run('joker','gold','egg');s.blind=2;s.boss='crimson';s.j[2].expired=true
 E.begin(s);const old=s.off;E.act(s,[s.hand[0]])
 assert.equal(s.off,1-old)
 const disabled=s.j[s.off];E.sell(s,'j',1-s.off);assert.equal(s.j[s.off],disabled)
})
test('rerolled bosses count toward balancing, including after reload',()=>{
 let s=run();s.v.push('boss','boss2');s.money=1000
 const bosses=new Set([s.boss])
 for(let i=0;i<7;i++){s=restore(s);E.rerollBoss(s);bosses.add(s.boss)}
 assert.equal(bosses.size,8)
})
test('edition thresholds and source-specific stickers on Gold Stake',()=>{
 assert.deepEqual([.0029,.003,.006,.02,.04].map(r=>E.jokerEdition(r)),['negative','poly','holo','foil',null])
 assert.deepEqual([.003,.023,.024,.08,.16].map(r=>E.jokerEdition(r,4)),['poly','poly','holo','foil',null])
 for(let i=0;i<80;i++){
  const s=E.start('red','GEN'+i,7);s.items=[{t:'tarot',k:'judge'}];E.useItem(s,0)
  assert.ok(s.j.length&&!s.j[0].life&&!s.j[0].eternal&&!s.j[0].rental)
 }
})
test('Magic Trick alone stocks plain cards, Illusion enables modifiers',()=>{
 for(const upgraded of [false,true]){
  const s=run();s.v=upgraded?['card','card2']:['card'];s.phase='cash';s.money=1e6;E.nextShop(s)
  const cards=[]
  for(let i=0;i<150;i++){E.reroll(s);cards.push(...s.goods.filter(a=>a.t==='card'))}
  assert.ok(cards.length>10);assert.equal(cards.some(c=>c.e||c.ed),upgraded)
 }
})
test('a negative consumable cannot use its own disappearing slot to create another',()=>{
 const s=run();s.items=[{t:'planet',k:0},{t:'planet',k:1},{t:'tarot',k:'emperor',ed:'negative'}]
 assert.equal(E.usable(s,s.items[2],[],true),false)
})
test('ordinary usage counts persist, typed seeds never add to them',()=>{
 const p=P.profile(),s=E.start('red','',0,p);s.j=[j('joker')];E.begin(s);E.act(s,[s.hand[0]])
 const t=E.start('red','REPEAT',0,p);E.begin(t);E.act(t,[t.hand[0]])
 assert.deepEqual(restore(p).usage,{decks:{red:1},jokers:{joker:1},hands:{0:1}})
})
test('LuaJIT distribution, independent streams, and old single-state saves',async()=>{
 const {sequence}=await import('../dist/balatro-rng.mjs')
 assert.equal(sequence(0)(),.794206292431241)
 assert.equal(sequence(Infinity)(),.9854121360766812)
 const a=run(),b=restore(a)
 for(let i=0;i<12;i++)E.rand(a,'lucky_mult')
 assert.equal(E.rand(a,'glass'),E.rand(b,'glass'))
 delete b.streams;b.rng=1
 assert.equal(E.rand(b,'glass'),1015568748/4294967296)
 assert.equal(E.rand(restore(b),'boss'),E.rand(b,'other'))
})
test('shop rerolls leave subsequent deals, bosses, packs and vouchers intact',()=>{
 const a=run();a.phase='cash';a.money=999;E.nextShop(a)
 const b=restore(a)
 for(let i=0;i<4;i++)E.reroll(b)
 for(const s of [a,b]){E.leaveShop(s);E.begin(s)}
 assert.deepEqual(a.hand,b.hand);assert.deepEqual(a.pile,b.pile)
 for(const s of [a,b]){s.phase='cash';s.blind=2;E.nextShop(s)}
 for(const k of ['packs','boss','tags','voucher'])assert.deepEqual(a[k],b[k],k)
})
test('guided opening counts as ordinary play and offers Joker and Empress',()=>{
 const s=E.start('red','',0,P.profile(),0,true)
 assert.equal(s.seed,'TUTORIAL');assert.ok(P.ordinary(s))
 E.begin(s);s.level.fill(100);E.act(s,[s.hand[0]]);E.cash(s)
 assert.deepEqual(s.goods.map(a=>[a.k,E.price(s,a)]),[['joker',2],['empress',3]])
 assert.equal(E.start('red','CUSTOM',0,null,0,true).tutorial,false)
})

// Every unlock, achievement and ending reached through the real game actions.
// Each case starts a fresh profile and stops one step short of its goal, so the
// unlock must come from the action the player would take, not from the test.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as P from '../dist/balatro-progress.mjs'
import * as E from '../dist/balatro-engine.mjs'
import * as D from '../dist/balatro-data.mjs'

const fresh=(deck='red',stake=0,p=P.profile())=>E.start(deck,'',stake,p)
const open=(p,t,k)=>!P.lock(p,t,k)
const set=(s,ids,props)=>E.cards(s,ids).forEach((c,i)=>Object.assign(c,typeof props==='function'?props(i):props))
// Clears the current blind with whatever is selected, as the last scoring hand.
function clear(s,ids=s.hand.slice(0,1)){
 s.score=E.target(s)
 E.act(s,ids)
 assert.equal(s.phase,'cash')
}
// Unseeded runs draw random bosses; switch the boss off the way Luchador does
// so a one-card hand always ends the round.
function calm(s){if(s.blind===2)Object.assign(s,{disabled:true,forced:null,hidden:[]})}
function toShop(s){E.cash(s);if(s.phase==='shop')return s}
function finalBoss(s){
 Object.assign(s,{ante:8,blind:2,phase:'blind'})
 E.begin(s);calm(s);clear(s);E.cash(s)
}

test('playing to the Ante 8 boss ends the run, records the win and offers endless mode',()=>{
 const s=fresh(),p=s.profile
 for(let a=1;a<=8;a++)for(let b=0;b<3;b++){
  assert.equal(s.ante,a);assert.equal(s.blind,b);assert.equal(s.phase,'blind')
  E.begin(s);calm(s);clear(s);E.cash(s)
  if(a===8&&b===2)break
  assert.equal(s.phase,'shop');E.leaveShop(s)
 }
 assert.equal(s.phase,'won');assert.equal(s.won,true);assert.equal(s.round,24)
 assert.equal(p.stakes.red,0);assert.equal(P.maxStake(p,'red'),1)
 assert.ok(open(p,'joker','blueprint'))
 assert.ok(p.awards.includes(1)&&p.awards.includes(2)&&p.awards.includes(3))
 assert.ok(open(p,'joker','showman')&&open(p,'joker','flower'))
 assert.ok(p.notices.includes('레드 스테이크 해금'))
 // Endless: the next shop leads to Ante 9 and the win is not recorded again.
 E.nextShop(s);assert.equal(s.phase,'shop');assert.equal(s.ante,9)
 const streak=p.streak
 E.leaveShop(s);E.begin(s);calm(s);clear(s);E.cash(s)
 assert.equal(s.phase,'shop');assert.equal(p.streak,streak)
 assert.ok(E.target(s,2)>E.target({...s,ante:8},2))
 // Losing in endless mode keeps the win and the streak.
 E.leaveShop(s);E.begin(s);s.left=1;E.act(s,[s.hand[0]])
 assert.equal(s.phase,'lost');assert.equal(p.counts.losses,1);assert.equal(p.streak,streak)
})

test('stake ladder, deck unlocks and challenge gate follow wins',()=>{
 const p=P.profile()
 for(let stake=0;stake<8;stake++){
  assert.equal(P.maxStake(p,'red'),stake)
  const s=fresh('red',stake,p);finalBoss(s);assert.equal(s.phase,'won')
 }
 assert.equal(p.stakes.red,7);assert.equal(P.maxStake(p,'red'),7)
 assert.throws(()=>fresh('red',1,p)&&fresh('blue',1,p))
 for(const d of ['zodiac','painted','anaglyph','plasma','erratic'])assert.equal(P.deckLock(p,d),'',d)
 assert.equal(P.deckLock(p,'magic'),'');assert.ok(P.deckLock(p,'nebula'))
 // Blue, Yellow, Green and Black open at 20, 50, 75 and 100 discoveries.
 const s=fresh('red',0,p),items=[...Object.keys(D.jokers).map(k=>['joker',k]),...Object.keys(D.tarot).map(k=>['tarot',k])]
 for(const [n,d] of [[20,'blue'],[50,'yellow'],[75,'green'],[100,'black']]){
  while(p.seen.length<n-1){const [t,k]=items.shift();P.discover(s,t,k)}
  assert.ok(P.deckLock(p,d),d)
  const [t,k]=items.shift();P.discover(s,t,k)
  assert.equal(P.deckLock(p,d),'',d)
 }
 for(const d of P.deckOrder.slice(1,5))finalBoss(fresh(d,0,p))
 for(const d of P.deckOrder)assert.equal(P.deckLock(p,d),'',d)
 assert.equal(P.challengeLimit(p),5)
})

test('45 Joker unlocks each come from the matching play',()=>{
 const cases={
  bones(){const p=P.profile();for(let i=0;i<5;i++){const s=fresh('red',0,p);E.begin(s);s.left=1;E.act(s,[s.hand[0]])}return p},
  acrobat(){const s=fresh();s.profile.counts.hands=199;E.begin(s);E.act(s,[s.hand[0]]);return s.profile},
  sock(){const s=fresh();s.profile.counts.faces=299;E.begin(s);set(s,[s.hand[0]],{r:12});E.act(s,[s.hand[0]]);return s.profile},
  swash(){const s=fresh();s.profile.counts.soldJ=19;s.j.push({t:'joker',k:'joker',n:0});E.sell(s,'j',0);return s.profile},
  burnt(){const s=fresh();s.profile.counts.sold=49;s.items.push({t:'tarot',k:'fool'});E.sell(s,'items',0);return s.profile},
  troubadour(){const s=fresh();for(let i=0;i<5;i++){E.begin(s);clear(s);toShop(s);E.leaveShop(s)}return s.profile},
  blueprint(){const s=fresh();finalBoss(s);return s.profile},
  invisible(){const s=fresh();s.j=[1,2,3,4].map(()=>({t:'joker',k:'joker',n:0}));finalBoss(s);return s.profile},
  wee(){const s=fresh();s.round=17;finalBoss(s);return s.profile},
  andy(){const s=fresh();s.round=11;finalBoss(s);return s.profile},
  x0(){const s=fresh();finalBoss(s);return s.profile},
  showman(){const s=fresh();Object.assign(s,{ante:3,blind:2,phase:'blind'});E.begin(s);calm(s);clear(s);E.cash(s);return s.profile},
  flower(){const s=fresh();Object.assign(s,{ante:7,blind:2,phase:'blind'});E.begin(s);calm(s);clear(s);E.cash(s);return s.profile},
  oops(){const s=fresh();E.begin(s);s.level[0]=400;E.act(s,[s.hand[0]]);assert.ok(s.best>=1e4);return s.profile},
  idol(){const s=fresh();E.begin(s);s.level[0]=1e5;s.level[1]=1e5;E.act(s,[s.hand[0]]);assert.ok(s.best>=1e6,String(s.best));return s.profile},
  stunt(){const s=fresh();E.begin(s);s.level[0]=1e5;s.j=[{t:'joker',k:'joker',n:0}];for(let i=0;i<4;i++)s.j.push({t:'joker',k:'stencil',n:0});E.act(s,[s.hand[0]]);assert.ok(s.best>=1e8,String(s.best));return s.profile},
  ticket(){const s=fresh();E.begin(s);const ids=s.hand.slice(0,5);set(s,ids,{e:'gold'});E.act(s,ids);return s.profile},
  seeing(){const s=fresh();E.begin(s);const ids=s.hand.slice(0,4);set(s,ids,{r:7,s:2});E.act(s,ids);return s.profile},
  road(){const s=fresh();E.begin(s);const ids=s.hand.slice(0,5);set(s,ids,{r:11});E.act(s,ids,true);return s.profile},
  brain(){const s=fresh();E.begin(s);const ids=s.hand.slice(0,5);set(s,ids,i=>({r:10+i,s:3}));E.act(s,ids,true);return s.profile},
  chad(){const s=fresh();Object.assign(s,{blind:2,boss:'club'});E.begin(s);E.act(s,[s.hand[0]],true);const ids=s.hand.slice(0,1);s.score=E.target(s);E.act(s,ids);return s.profile},
  matador(){const s=fresh();Object.assign(s,{blind:2,boss:'club'});E.begin(s);clear(s);return s.profile},
  queen(){const s=fresh();E.begin(s);const keep=s.hand.slice(0,2);set(s,keep,{s:1});for(const c of s.cards)if(c.s===1&&!keep.includes(c.id))c.s=0;E.act(s,keep);return s.profile},
  smeared(){const s=fresh();E.begin(s);set(s,s.hand.slice(0,3),{e:'wild'});E.act(s,[s.hand[5]],true);return s.profile},
  glass(){const s=fresh();E.begin(s);set(s,s.hand.slice(0,5),{e:'glass'});E.act(s,[s.hand[5]],true);return s.profile},
  driver(){const s=fresh();E.begin(s);s.cards.slice(0,16).forEach(c=>c.e='bonus');E.act(s,[s.hand[5]],true);return s.profile},
  certificate(){const s=fresh();E.begin(s);set(s,[s.hand[0]],{e:'gold',seal:'gold'});E.act(s,[s.hand[5]],true);return s.profile},
  rough(){const s=fresh();E.begin(s);s.cards.slice(0,30).forEach(c=>c.s=3);E.act(s,[s.hand[5]],true);return s.profile},
  blood(){const s=fresh();E.begin(s);s.cards.slice(0,30).forEach(c=>c.s=1);E.act(s,[s.hand[5]],true);return s.profile},
  arrow(){const s=fresh();E.begin(s);s.cards.slice(0,30).forEach(c=>c.s=0);E.act(s,[s.hand[5]],true);return s.profile},
  onyx(){const s=fresh();E.begin(s);s.cards.slice(0,30).forEach(c=>c.s=2);E.act(s,[s.hand[5]],true);return s.profile},
  cartomancer(){const s=fresh();for(const k of Object.keys(D.tarot).slice(1))P.discover(s,'tarot',k);s.items=[{t:'tarot',k:'hermit'}];s.items[0].k='fool';E.begin(s);s.previous={t:'tarot',k:'hermit'};E.useItem(s,0,[]);return s.profile},
  astronomer(){const s=fresh();for(let k=1;k<12;k++)P.discover(s,'planet',k);s.items=[{t:'planet',k:0}];E.useItem(s,0,[]);return s.profile},
  satellite(){const s=fresh();s.money=399;E.begin(s);set(s,[s.hand[0]],{e:'gold'});clear(s,[s.hand[1]]);E.cash(s);return s.profile},
  boots(){const s=fresh();s.j=[{t:'joker',k:'joker',n:0,ed:'poly'}];s.items=[{t:'spectral',k:'hex'}];s.j.push({t:'joker',k:'joker',n:0});s.j[0].eternal=true;E.useItem(s,0,[]);return s.profile},
 }
 for(const k of ['x1','x2','x3','x4'])cases[k]=cases.x0
 for(const k of ['canio','triboulet','yorick','chicot','perkeo'])cases[k]=()=>{const s=fresh();s.items=[{t:'spectral',k:'soul'}];for(let i=0;i<500&&!s.j.some(j=>j.k===k);i++){s.j=[];s.items=[{t:'spectral',k:'soul'}];E.useItem(s,0,[])}return s.profile}
 const missing=Object.keys(P.jokerGoals).filter(k=>k!=='throwback'&&!cases[k])
 assert.deepEqual(missing,[])
 const failed=[]
 for(const [k,run] of Object.entries(cases)){
  try{const p=run();if(!open(p,'joker',k))failed.push(k)}catch(e){failed.push(k+': '+e.message.split('\n')[0])}
 }
 assert.deepEqual(failed,[])
})

test('16 voucher upgrades each come from the matching play',()=>{
 const shop=(prep=()=>{})=>{const s=fresh();prep(s);E.begin(s);clear(s);E.cash(s);assert.equal(s.phase,'shop');return s}
 const cases={
  stock2(){const s=shop();s.money=50;s.profile.counts.spent=2497;E.reroll(s);return s.profile},
  sale2(){const s=shop();s.money=200;s.redeemed=9;s.voucher='hand';E.buy(s,'voucher');return s.profile},
  shine2(){const s=shop();s.money=50;s.j=['foil','holo','poly','foil'].map(ed=>({t:'joker',k:'joker',n:0,ed}));s.goods=[{t:'joker',k:'joker',n:0,ed:'foil'}];E.buy(s,'goods',0);return s.profile},
  roll2(){const s=shop();s.money=50;s.profile.counts.rerolls=99;E.reroll(s);return s.profile},
  crystal2(){const s=fresh();s.profile.counts.arcana=24;s.money=20;E.begin(s);clear(s);E.cash(s);s.packs=[{t:'pack',k:'arcana',big:0}];E.buy(s,'packs',0);const i=s.pack.choices.findIndex(a=>E.usable(s,a,s.hand.slice(0,1)));E.take(s,i,s.hand.slice(0,1));return s.profile},
  scope2(){const s=shop();s.profile.counts.celestial=24;s.money=20;s.packs=[{t:'pack',k:'celestial',big:0}];E.buy(s,'packs',0);E.take(s,0);return s.profile},
  hand2(){const s=fresh();s.profile.counts.played=2499;E.begin(s);E.act(s,[s.hand[0]]);return s.profile},
  discard2(){const s=fresh();s.profile.counts.discarded=2499;E.begin(s);E.act(s,[s.hand[0]],true);return s.profile},
  tarot2(){const s=shop();s.money=20;s.profile.counts.tarot=49;s.goods=[{t:'tarot',k:'hermit'}];E.buy(s,'goods',0);return s.profile},
  planet2(){const s=shop();s.money=20;s.profile.counts.planet=49;s.goods=[{t:'planet',k:0}];E.buy(s,'goods',0);return s.profile},
  interest2(){const s=fresh();s.profile.counts.interest=9;s.money=30;E.begin(s);clear(s);return s.profile},
  blank2(){const s=shop();s.money=20;s.profile.counts.blank=9;s.voucher='blank';E.buy(s,'voucher');return s.profile},
  card2(){const s=shop();s.money=20;s.profile.counts.card=19;s.goods=[{t:'card',r:5,s:0}];E.buy(s,'goods',0);return s.profile},
  down2(){const s=fresh();Object.assign(s,{ante:11,blind:2,won:true});E.begin(s);calm(s);clear(s);E.cash(s);return s.profile},
  boss2(){const s=fresh();for(const k of Object.keys(D.bosses).slice(0,22))P.discover(s,'boss',k);P.discover(s,'boss','small');P.discover(s,'boss','big');s.boss=Object.keys(D.bosses).find(k=>!s.profile.seen.includes('boss/'+k)&&D.bosses[k][2]!==8);s.blind=2;E.begin(s);return s.profile},
  size2(){const s=fresh();s.items=[{t:'spectral',k:'ectoplasm'}];s.j=[{t:'joker',k:'joker',n:0}];s.shrink=2;E.useItem(s,0,[]);return s.profile},
 }
 const failed=[]
 for(const [k,run] of Object.entries(cases)){
  try{const p=run();if(!open(p,'voucher',k))failed.push(k)}catch(e){failed.push(k+': '+e.message.split('\n')[0])}
 }
 assert.deepEqual(Object.keys(P.voucherGoals).filter(k=>!cases[k]),[])
 assert.deepEqual(failed,[])
})

test('31 achievements each come from the matching play',()=>{
 const has=(p,id)=>p.awards.includes(id)
 const cases={
  1(){const s=fresh();Object.assign(s,{ante:3,blind:2});E.begin(s);calm(s);clear(s);E.cash(s);return s.profile},
  2(){const s=fresh();Object.assign(s,{ante:7,blind:2});E.begin(s);calm(s);clear(s);E.cash(s);return s.profile},
  3(){const s=fresh();finalBoss(s);return s.profile},
  4(){const p=P.profile();finalBoss(fresh('red',0,p));finalBoss(fresh('red',1,p));return p},
  5(){const p=P.profile();for(let i=0;i<4;i++)finalBoss(fresh('red',i,p));return p},
  6(){const p=P.profile();for(let i=0;i<8;i++)finalBoss(fresh('red',i,p));return p},
  7(){const s=fresh();s.profile.counts.played=2499;E.begin(s);E.act(s,[s.hand[0]]);return s.profile},
  8(){const s=fresh();s.profile.counts.discarded=2499;E.begin(s);E.act(s,[s.hand[0]],true);return s.profile},
  9(){const s=fresh();s.money=399;E.begin(s);clear(s);E.cash(s);return s.profile},
  10(){const s=fresh();E.begin(s);const ids=s.hand.slice(0,5);set(s,ids,i=>({e:'wild',r:2+i*2}));E.act(s,ids);return s.profile},
  11(){const s=fresh();s.round=11;finalBoss(s);return s.profile},
  12(){const s=fresh();s.redeemed=4;E.begin(s);clear(s);E.cash(s);s.money=20;s.voucher='hand';E.buy(s,'voucher');return s.profile},
  // Two Oops! All 6s make the 1 in 4 break certain.
  13(){const s=fresh();s.j=[{t:'joker',k:'oops',n:0},{t:'joker',k:'oops',n:0}];E.begin(s);const ids=s.hand.slice(0,2);set(s,ids,{e:'glass',r:9});E.act(s,ids);return s.profile},
  14(){const s=fresh();E.begin(s);const ids=s.hand.slice(0,5);set(s,ids,i=>({r:10+i,s:3,e:null}));E.act(s,ids);return s.profile},
  15(){const s=fresh();s.level[0]=9;s.items=[{t:'planet',k:0}];E.useItem(s,0,[]);return s.profile},
  16(){const s=fresh();E.begin(s);s.level[0]=400;E.act(s,[s.hand[0]]);return s.profile},
  17(){const s=fresh();E.begin(s);s.level[0]=1e5;s.level[1]=1e5;E.act(s,[s.hand[0]]);return s.profile},
  18(){const s=fresh();E.begin(s);s.level[0]=1e5;s.j=[{t:'joker',k:'joker',n:0},...[1,2,3,4].map(()=>({t:'joker',k:'stencil',n:0}))];E.act(s,[s.hand[0]]);return s.profile},
  19(){const s=fresh();E.begin(s);s.cards=s.cards.filter(c=>s.hand.includes(c.id)||s.cards.filter(x=>!s.hand.includes(x.id)).indexOf(c)<13);s.items=[{t:'tarot',k:'hang'}];E.useItem(s,0,[s.hand[0]]);return s.profile},
  20(){const s=fresh();E.begin(s);for(let i=0;i<26;i++)s.cards.push({id:++s.uid,r:5,s:0});s.items=[{t:'spectral',k:'crypt'}];E.useItem(s,0,[s.hand[0]]);return s.profile},
  21(){const s=fresh();finalBoss(s);return s.profile},
  22(){const p=P.profile();for(const d of P.deckOrder.slice(0,5))p.stakes[d]=0;const s=E.start('red','',0,p,1);finalBoss(s);return p},
  23(){const p=P.profile();for(const d of P.deckOrder.slice(0,5))p.stakes[d]=0;for(let i=1;i<=20;i++)finalBoss(E.start('red','',0,p,i));return p},
  24(){const s=fresh();s.items=[{t:'spectral',k:'soul'}];E.useItem(s,0,[]);return s.profile},
  25(){const s=fresh();for(let k=1;k<12;k++)P.discover(s,'planet',k);s.items=[{t:'planet',k:0}];E.useItem(s,0,[]);return s.profile},
  26(){const s=fresh();for(const k of Object.keys(D.tarot).filter(k=>k!=='world'))P.discover(s,'tarot',k);s.items=[{t:'tarot',k:'world'}];E.begin(s);E.useItem(s,0,[s.hand[0]]);return s.profile},
  27(){const s=fresh();for(const k of Object.keys(D.spectral).filter(k=>k!=='hex'))P.discover(s,'spectral',k);s.items=[{t:'spectral',k:'hex'}];s.j=[{t:'joker',k:'joker',n:0}];E.useItem(s,0,[]);return s.profile},
  28(){const s=fresh();for(const k of Object.keys(D.vouchers).filter(k=>k!=='hand'))P.discover(s,'voucher',k);E.begin(s);clear(s);E.cash(s);s.money=20;s.voucher='hand';E.buy(s,'voucher');return s.profile},
  29(){const s=fresh(),p=s.profile
   const all={joker:Object.keys(D.jokers),tarot:Object.keys(D.tarot),planet:[...Array(12).keys()],spectral:Object.keys(D.spectral),voucher:Object.keys(D.vouchers),
    pack:Object.keys(D.packs).flatMap(k=>[k+0,k+1,k+2]),boss:[...Object.keys(D.bosses),'small','big'],tag:Object.keys(D.tags),edition:Object.keys(D.editions),enhancement:Object.keys(D.enhancements),seal:Object.keys(D.seals)}
   for(const [t,a] of Object.entries(all)){assert.equal(a.length,P.totals[t],t);for(const k of a)if(!(t==='joker'&&k==='joker'))P.discover(s,t,k)}
   s.j=[{t:'joker',k:'joker',n:0}];E.begin(s);return p},
  30(){const p=P.profile();for(const d of P.deckOrder)p.stakes[d]=7;p.stakes.red=6;finalBoss(fresh('red',7,p));return p},
  31(){const p=P.profile();for(const d of P.deckOrder)p.stakes[d]=6;for(const k of Object.keys(D.jokers))p.stickers[k]=7;p.stickers.joker=6;const s=fresh('red',7,p);s.j=[{t:'joker',k:'joker',n:0}];finalBoss(s);return p},
 }
 const failed=[]
 for(let id=1;id<=31;id++){
  if(!cases[id]){failed.push(id+': no case');continue}
  try{const p=cases[id]();if(!has(p,id))failed.push(id+' '+P.awards[id])}catch(e){failed.push(id+': '+e.message.split('\n')[0])}
 }
 assert.deepEqual(failed,[])
})

test('typed seeds and challenges never touch the ordinary collection',()=>{
 const p=P.profile()
 for(const d of P.deckOrder.slice(0,5))p.stakes[d]=0
 const before=JSON.stringify({...p,cleared:[],awards:[],awardAt:undefined,notices:[]})
 finalBoss(E.start('red','ABC',0,p))
 const c=E.start('red','',0,p,3);finalBoss(c)
 assert.deepEqual(p.cleared,[3])
 assert.equal(JSON.stringify({...p,cleared:[],awards:[],awardAt:undefined,notices:[]}),before)
 E.nextShop(c);assert.equal(c.phase,'won')
})

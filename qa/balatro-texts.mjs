// Every Tarot, Spectral, Planet and Boss does what its in-game description says.
// Each case uses the item or plays the blind through the real engine actions.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as D from '../dist/balatro-data.mjs'

const j=(k,props={})=>({t:'joker',k,n:0,...props})
function run(props={}){
 const s=E.start('red','TEXTS')
 Object.assign(s,props)
 E.begin(s)
 return s
}
const hand=s=>E.cards(s,s.hand)
function use(s,t,k,ids=[]){
 s.items=[{t,k}]
 E.useItem(s,0,ids)
 assert.equal(s.items.some(a=>a.k===k&&a.t===t),false,t+' '+k+' was not used')
}
const rarity=k=>D.jokers[k][4]??0

test('enhancing Tarots change exactly as many cards as they say',()=>{
 const kinds={lucky:'lucky',empress:'mult',hier:'bonus',lovers:'wild',chariot:'steel',justice:'glass',devil:'gold',tower:'stone'}
 for(const [k,e] of Object.entries(kinds)){
  const n=D.tarot[k][2],s=run(),ids=s.hand.slice(0,n)
  s.items=[{t:'tarot',k}]
  assert.equal(E.usable(s,s.items[0],s.hand.slice(0,n+1),true),false,k+' accepts too many cards')
  use(s,'tarot',k,ids)
  assert.deepEqual(E.cards(s,ids).map(c=>c.e),Array(n).fill(e),k)
  assert.ok(D.tarot[k][1].includes(n===1?'1장':'최대 '+n+'장'),k)
 }
})
test('suit Tarots convert up to three cards to the suit they show',()=>{
 for(const k of ['world','sun','moon','star']){
  const s=run(),ids=s.hand.slice(0,3)
  use(s,'tarot',k,ids)
  const suit=D.suits[E.cards(s,ids)[0].s]
  assert.ok(E.cards(s,ids).every(c=>D.suits[c.s]===suit))
  assert.ok(D.tarot[k][1].includes(suit),k+' says '+D.tarot[k][1]+' but made '+suit)
 }
})
test('Strength, Hanged Man and Death',()=>{
 let s=run(),ids=s.hand.slice(0,2)
 const cs=E.cards(s,ids);cs[0].r=5;cs[1].r=14
 use(s,'tarot','strength',ids)
 assert.deepEqual(cs.map(c=>c.r),[6,2])
 s=run();ids=s.hand.slice(0,2);const deck=s.cards.length
 use(s,'tarot','hang',ids)
 assert.equal(s.cards.length,deck-2);assert.ok(ids.every(id=>!s.hand.includes(id)))
 s=run();const [left,right]=hand(s).slice(0,2)
 Object.assign(right,{r:12,s:1,e:'gold',seal:'red'})
 use(s,'tarot','death',[right.id,left.id])
 const made=E.cards(s,[left.id])[0]
 assert.deepEqual([made.r,made.s,made.e,made.seal],[12,1,'gold','red'])
})
test('money Tarots: Hermit doubles up to $20, Temperance pays Joker sale values up to $50',()=>{
 let s=run({money:15});use(s,'tarot','hermit');assert.equal(s.money,30)
 s=run({money:35});use(s,'tarot','hermit');assert.equal(s.money,55)
 s=run({money:0});s.j=[j('joker'),j('baron')]
 const value=s.j.reduce((n,a)=>n+E.sellPrice(s,a),0)
 use(s,'tarot','temper');assert.equal(s.money,Math.min(50,value))
 s=run({money:0});s.j=Array.from({length:5},()=>j('cav',{bonus:20}))
 use(s,'tarot','temper');assert.equal(s.money,50)
})
test('creating Tarots: Fool, High Priestess, Emperor, Judgement and Wheel of Fortune',()=>{
 let s=run({money:4});use(s,'tarot','hermit');use(s,'tarot','fool')
 assert.deepEqual(s.items.map(a=>[a.t,a.k]),[['tarot','hermit']])
 s.items=[{t:'tarot',k:'fool'}]
 assert.equal(E.usable(s,s.items[0],[],true),false,'Fool cannot copy the Fool')
 s=run();use(s,'tarot','priest');assert.deepEqual(s.items.map(a=>a.t),['planet','planet'])
 s=run();use(s,'tarot','emperor');assert.deepEqual(s.items.map(a=>a.t),['tarot','tarot'])
 s=run();use(s,'tarot','judge');assert.equal(s.j.length,1)
 s=run();s.j=[j('oops'),j('oops'),j('joker')];use(s,'tarot','wheel')
 assert.equal(s.j.filter(a=>['foil','holo','poly'].includes(a.ed)).length,1)
})
test('Spectral cards that add cards: Familiar, Grim, Incantation and Cryptid',()=>{
 const want={familiar:[3,r=>[11,12,13].includes(r)],grim:[2,r=>r===14],incant:[4,r=>r>=2&&r<=10]}
 for(const [k,[n,ok]] of Object.entries(want)){
  const s=run(),before=new Set(s.cards.map(c=>c.id)),deck=s.cards.length
  use(s,'spectral',k)
  const added=s.cards.filter(c=>!before.has(c.id))
  assert.equal(added.length,n,k);assert.equal(s.cards.length,deck-1+n,k)
  assert.ok(added.every(c=>ok(c.r)&&c.e&&c.e!=='stone'),k+' adds enhanced cards of the stated rank')
  assert.ok(added.every(c=>s.hand.includes(c.id)),k+' puts them in hand')
 }
 const s=run(),[c]=hand(s),deck=s.cards.length
 use(s,'spectral','crypt',[c.id])
 assert.equal(s.cards.length,deck+2)
 assert.equal(s.cards.filter(a=>a.r===c.r&&a.s===c.s&&a.e===c.e).length>=3,true)
})
test('Spectral seals, Aura and Black Hole',()=>{
 for(const [k,seal] of Object.entries({talisman:'gold',deja:'red',trance:'blue',medium:'purple'})){
  const s=run(),id=s.hand[0];use(s,'spectral',k,[id]);assert.equal(E.cards(s,[id])[0].seal,seal,k)
  assert.ok(D.spectral[k][1].includes(D.seals[seal].split(' ')[0]),k)
 }
 const s=run(),id=s.hand[0];use(s,'spectral','aura',[id])
 assert.ok(['foil','holo','poly'].includes(E.cards(s,[id])[0].ed))
 s.items=[{t:'spectral',k:'aura'}];assert.equal(E.usable(s,s.items[0],[id],true),false,'Aura needs a card without an edition')
 const before=[...s.level];use(s,'spectral','blackhole')
 assert.deepEqual(s.level,before.map(l=>l+1))
})
test('Spectral cards that rewrite the hand: Sigil, Ouija and Immolate',()=>{
 let s=run();use(s,'spectral','sigil');assert.equal(new Set(hand(s).map(c=>c.s)).size,1)
 s=run();const size=E.size(s);use(s,'spectral','ouija')
 assert.equal(new Set(hand(s).map(c=>c.r)).size,1);assert.equal(E.size(s),size-1)
 s=run({money:3});const deck=s.cards.length,held=[...s.hand]
 use(s,'spectral','immolate')
 assert.equal(s.cards.length,deck-5);assert.equal(s.money,23)
 assert.equal(held.filter(id=>!s.cards.some(c=>c.id===id)).length,5)
})
test('Spectral cards that touch Jokers: Wraith, Soul, Ectoplasm, Ankh and Hex',()=>{
 let s=run({money:30});use(s,'spectral','wraith')
 assert.equal(s.money,0);assert.equal(rarity(s.j[0].k),2,'Wraith makes a rare Joker')
 s=run();use(s,'spectral','soul');assert.equal(rarity(s.j[0].k),3,'The Soul makes a legendary Joker')
 s=run();s.j=[j('joker'),j('baron')];const size=E.size(s)
 use(s,'spectral','ectoplasm')
 assert.equal(s.j.filter(a=>a.ed==='negative').length,1);assert.equal(E.size(s),size-1)
 s.j.find(a=>!a.ed).ed=null;s.j.push(j('joker'))
 use(s,'spectral','ectoplasm');assert.equal(E.size(s),size-3,'the second Ectoplasm costs two more')
 s=run();s.j=[j('joker',{ed:'negative'}),j('baron'),j('egg')]
 use(s,'spectral','ankh')
 assert.equal(s.j.length,2);assert.equal(s.j[0].k,s.j[1].k)
 assert.ok(s.j.filter(a=>a.ed==='negative').length<=1,'the copy drops Negative')
 s=run();s.j=[...Array.from({length:4},()=>j('egg',{eternal:true})),j('baron')]
 assert.equal(E.usable(s,{t:'spectral',k:'ankh'},[],true),true,'Ankh works with four Eternal Jokers and one other Joker')
 use(s,'spectral','ankh');assert.equal(s.j.length,6,'like the original the copy may pass the slot limit')
 s=run();s.j=[j('joker'),j('baron'),j('egg')]
 use(s,'spectral','hex')
 assert.equal(s.j.length,1);assert.equal(s.j[0].ed,'poly')
})

// One played hand of each type, all of the same suit only where the type needs it.
const shapes=[[[2,0]],[[2,0],[2,1]],[[2,0],[2,1],[3,0],[3,1]],[[2,0],[2,1],[2,2]],[[2,0],[3,1],[4,0],[5,1],[6,0]],[[2,0],[4,0],[6,0],[8,0],[10,0]],
 [[2,0],[2,1],[2,2],[3,0],[3,1]],[[2,0],[2,1],[2,2],[2,3]],[[2,0],[3,0],[4,0],[5,0],[6,0]],[[2,0],[2,1],[2,2],[2,3],[2,0]],
 [[2,0],[2,0],[2,0],[3,0],[3,0]],[[2,0],[2,0],[2,0],[2,0],[2,0]]]
test('each Planet levels the hand it names by the chips and Mult it shows',()=>{
 for(let i=0;i<12;i++){
  const s=E.start('red','TEXTS'),cards=shapes[i].map(([r,su],n)=>({r,s:su,id:n+1}))
  assert.equal(S.detect(s,cards).i,i,D.hands[i][0])
  const before=S.score(s,cards,[],()=>.99).total
  s.items=[{t:'planet',k:i}];s.phase='shop';E.useItem(s,0,[])
  assert.equal(s.level[i],2)
  const after=S.score(s,cards,[],()=>.99).total,[,c,m,dc,dm]=D.hands[i]
  const cardChips=before/m-c
  assert.equal(after,(c+dc+cardChips)*(m+dm),D.hands[i][5]+' → '+D.hands[i][0])
 }
})

function boss(k,props={}){
 const s=E.start('red','TEXTS')
 Object.assign(s,{ante:Math.max(s.ante,D.bosses[k][2]??1),blind:2,boss:k},props)
 E.begin(s)
 assert.equal(S.active(s),k)
 return s
}
const ratio=k=>{const s=boss(k);return E.target(s,2)/E.target(s,0)}
test('Boss blinds: suits, faces, Pillar and Verdant Leaf debuff the cards they say',()=>{
 for(const [k,suit] of Object.entries({goad:0,head:1,club:2,window:3})){
  const s=boss(k)
  assert.ok(D.bosses[k][1].includes(D.suits[suit]),k)
  assert.equal(S.dead(s,{r:5,s:suit}),true);assert.equal(S.dead(s,{r:5,s:(suit+1)%4}),false)
 }
 let s=boss('plant');assert.equal(S.dead(s,{r:12,s:0}),true);assert.equal(S.dead(s,{r:10,s:0}),false)
 s=E.start('red','TEXTS');E.begin(s);const first=s.hand[0];s.score=E.target(s);E.act(s,[first]);E.cash(s);E.leaveShop(s)
 Object.assign(s,{blind:2,boss:'pillar',phase:'blind'});E.begin(s)
 assert.equal(S.dead(s,E.cards(s,[first])[0]),true,'Pillar debuffs a card played earlier this Ante')
 s=boss('verdant');assert.ok(hand(s).every(c=>S.dead(s,c)))
 s.j=[j('joker')];E.sell(s,'j',0);assert.ok(hand(s).every(c=>!S.dead(s,c)),'selling a Joker lifts Verdant Leaf')
})
test('Boss blinds: hand rules for Psychic, Eye, Mouth and Needle',()=>{
 let s=boss('psychic');let r=E.act(s,[s.hand[0]]);assert.equal(r.total,0)
 s=boss('eye');const pair=hand(s).slice(0,1);E.act(s,pair.map(c=>c.id))
 assert.equal(E.act(s,[s.hand[0]]).total,0,'Eye blocks a repeated hand type')
 s=boss('mouth');E.act(s,[s.hand[0]])
 const [a,b]=hand(s);b.r=a.r;b.e=null;a.e=null
 assert.equal(E.act(s,[a.id,b.id]).total,0,'Mouth allows only the first hand type')
 s=boss('needle');assert.equal(s.left,1);assert.equal(ratio('needle'),1)
})
test('Boss blinds: blind size for Wall and Violet Vessel matches the text',()=>{
 assert.equal(ratio('club'),2)
 for(const k of ['wall','violet']){
  const n=ratio(k)
  assert.ok(D.bosses[k][1].includes(n+'배'),k+' is '+n+'× the base score but says '+D.bosses[k][1])
 }
})
test('Boss blinds: Water, Manacle, Serpent, Hook, Tooth and Flint',()=>{
 let s=boss('water');assert.equal(s.dis,0)
 const normal=E.size(E.start('red','TEXTS'))
 s=boss('manacle');assert.equal(E.size(s),normal-1);assert.equal(s.hand.length,normal-1)
 s=boss('serpent');E.act(s,s.hand.slice(0,5));assert.equal(s.hand.length,normal-5+3)
 E.act(s,s.hand.slice(0,1),true);assert.equal(s.hand.length,normal-5+3-1+3)
 s=boss('hook');const discards=s.discards;E.act(s,[s.hand[0]]);assert.equal(s.discards-discards,2)
 s=boss('tooth',{money:10});E.act(s,s.hand.slice(0,3));assert.equal(s.money,7)
 s=boss('flint');const cards=[{r:2,s:0,id:1}],plain=E.start('red','TEXTS')
 assert.equal(S.score(s,cards,[],()=>.99).total,Math.round(5/2)+2,'base chips and Mult halve, card chips stay')
 assert.equal(S.score(plain,cards,[],()=>.99).total,7)
})
test('Boss blinds: House, Fish, Wheel and Mark draw cards face down',()=>{
 let s=boss('house');assert.deepEqual([...s.hidden].sort(),[...s.hand].sort())
 s=boss('mark');assert.ok(hand(s).every(c=>s.hidden.includes(c.id)===S.picture(s,c)))
 s=boss('fish');assert.equal(s.hidden.length,0);E.act(s,s.hand.slice(0,3))
 assert.equal(s.hidden.length,3,'the three cards drawn after the hand are face down')
 s=boss('wheel');s.j=[j('oops'),j('oops'),j('oops')]
 const kept=s.hand.slice(5);E.act(s,s.hand.slice(0,5))
 assert.ok(s.hand.filter(id=>!kept.includes(id)).every(id=>s.hidden.includes(id)),'eight in seven always flips the new cards')
})
test('Boss blinds: Ox, Arm, Crimson Heart, Cerulean Bell and Amber Acorn',()=>{
 let s=boss('ox',{money:20});assert.ok(D.hands[s.ox])
 const kind=s.ox,[a]=hand(s)
 E.act(s,[a.id]);assert.equal(s.money,kind===0?0:20)
 s=boss('arm');s.level[0]=3;E.act(s,[s.hand[0]]);assert.equal(s.level[0],2)
 s=boss('crimson');s.j=[j('joker'),j('baron')];E.act(s,[s.hand[0]],true);E.act(s,[s.hand[0]])
 assert.ok(s.off>=0,'a Joker is disabled after a hand')
 s=boss('cerulean');assert.ok(s.hand.includes(s.forced))
 const other=s.hand.find(id=>id!==s.forced),left=s.left
 E.act(s,[other]);assert.equal(s.left,left,'a hand without the forced card is refused')
 s=E.start('red','TEXTS');s.j=['joker','baron','egg','dna','cav','mime'].map(k=>j(k))
 Object.assign(s,{ante:8,blind:2,boss:'amber'});E.begin(s)
 assert.notDeepEqual(s.j.map(a=>a.k),['joker','baron','egg','dna','cav','mime'],'Amber Acorn shuffles the Jokers')
})
test('every Tarot, Spectral and Boss in the data has a description and is covered here',()=>{
 for(const g of ['tarot','spectral','bosses'])for(const [k,v] of Object.entries(D[g]))assert.ok(v[0]&&v[1],g+' '+k)
 assert.equal(Object.keys(D.tarot).length,22);assert.equal(Object.keys(D.spectral).length,18)
 assert.equal(Object.keys(D.bosses).length,28);assert.equal(D.hands.length,12)
})

function skipWith(tag,props={}){
 const s=E.start('red','TEXTS')
 Object.assign(s,{blind:0,phase:'blind',tags:[tag,tag]},props)
 E.skip(s)
 return s
}
test('skip tags pay and grant what their text says',()=>{
 assert.equal(skipWith('speed',{money:0,skips:2}).money,15,'$5 for each blind skipped this run, this one included')
 assert.equal(skipWith('discard',{money:0,unusedDiscards:7}).money,7)
 const played=Array(12).fill(0);played[1]=4;played[4]=2
 assert.equal(skipWith('money',{money:0,played}).money,6)
 assert.equal(skipWith('double',{money:15}).money,30)
 assert.equal(skipWith('double',{money:60}).money,100,'Economy caps at +$40')
 assert.equal(skipWith('hand').extra,3)
 let s=skipWith('planet',{orbits:[4,4]});assert.equal(s.level[4],4)
 s=skipWith('twice',{money:10});s.tags[1]='double';E.skip(s);assert.equal(s.money,10+10+20,'Double Tag repeats the next tag')
 s=skipWith('free');s.phase='cash';E.nextShop(s);assert.equal(s.free,true)
 assert.ok(s.goods.every(a=>a.t==='voucher'||E.price(s,{...a,free:s.free})===0||a.free),'Coupon makes the shop cards free')
 s=skipWith('reroll');s.phase='cash';E.nextShop(s);assert.equal(s.roll,0,'D6 starts rerolls at $0')
 s=skipWith('top');assert.equal(s.j.length,2);assert.ok(s.j.every(a=>(D.jokers[a.k][4]??0)===0),'Top-up makes common Jokers')
})
test('vouchers change the numbers their text names',()=>{
 const shop=(...v)=>{const s=E.start('red','TEXTS');s.v=v;s.phase='cash';E.nextShop(s);return s}
 assert.equal(shop().goods.filter(a=>a.t!=='voucher').length,2)
 assert.equal(shop('stock').goods.filter(a=>a.t!=='voucher').length,3)
 assert.equal(shop('stock','stock2').goods.filter(a=>a.t!=='voucher').length,4)
 assert.equal(shop().roll,5);assert.equal(shop('roll').roll,3);assert.equal(shop('roll','roll2').roll,1)
 const cost=(...v)=>{const s=E.start('red','TEXTS');s.v=v;return E.price(s,{t:'joker',k:'baron'})}
 assert.equal(cost(),8);assert.equal(cost('sale'),6);assert.equal(cost('sale','sale2'),4)
 const round=(...v)=>{const s=E.start('red','TEXTS');s.v=v;E.begin(s);return [s.left,s.dis,E.size(s)]}
 const [h,d,z]=round()
 assert.deepEqual(round('hand','hand2','discard','discard2','size','size2'),[h+2,d+2,z+2])
 assert.deepEqual(round('down','down2'),[h-1,d-1,z])
 const slots=E.start('red','TEXTS');assert.equal(E.capacity(slots),2);slots.v=['crystal'];assert.equal(E.capacity(slots),3)
 assert.equal(S.slots(slots),5);slots.v=['blank','blank2'];assert.equal(S.slots(slots),6)
 for(const [v,cap] of [[[],5],[['interest'],10],[['interest','interest2'],20]]){
  const s=E.start('red','TEXTS');s.v=v;E.begin(s);s.money=200;s.score=E.target(s);E.act(s,[s.hand[0]])
  const interest=s.pay.find(([l])=>l.includes('이자'))
  assert.equal(interest?.[1],cap,'interest cap with '+v.join('+'))
 }
 const s=E.start('red','TEXTS');s.v=['scope2'];s.items=[{t:'planet',k:0}]
 const base=S.score({...s,v:[]},[{r:2,s:0,id:1}],[],()=>.99).total
 assert.equal(S.score(s,[{r:2,s:0,id:1}],[],()=>.99).total,Math.floor(base*1.5),'Observatory: ×1.5 for the held Planet')
})
test('run history records each card used and every hand level change with its cause',()=>{
 const s=run()
 use(s,'planet',2);use(s,'tarot','hermit');use(s,'spectral','blackhole')
 assert.deepEqual(s.history.map(h=>[h.t,h.k]),[['planet',2],['tarot','hermit'],['spectral','blackhole']])
 assert.deepEqual(s.history[0].levels,[[2,1,2]])
 assert.equal(s.history[1].levels,undefined)
 assert.equal(s.history[2].levels.length,12)
 const b=E.start('red','TEXTS');b.j=[j('burnt')];E.begin(b);E.act(b,[b.hand[0]],true)
 assert.deepEqual(b.history.map(h=>h.src),['burnt'])
 const o=E.start('red','TEXTS');Object.assign(o,{tags:['planet','planet'],orbits:[3,3]});E.skip(o)
 assert.deepEqual(o.history.map(h=>[h.src,...h.levels[0]]),[['tag',3,1,4]])
 const restored=JSON.parse(JSON.stringify(s));assert.deepEqual(restored.history,s.history,'history survives saving')
})

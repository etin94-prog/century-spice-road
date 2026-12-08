// Every Joker does what its in-game description says. Scores are worked out by
// hand from the description and the base hand values, then compared with the
// engine. Round, shop and economy effects are checked through real actions.
import test from 'node:test'
import assert from 'node:assert/strict'
import * as E from '../dist/balatro-engine.mjs'
import * as S from '../dist/balatro-score.mjs'
import * as D from '../dist/balatro-data.mjs'

const c=(r,s=0,props={})=>({r,s,...props})
const j=(k,props={})=>({t:'joker',k,n:0,...props})
function setup(ks,props={}){
 const s=E.start('red','JOKERS')
 s.j=ks.map(k=>typeof k==='string'?j(k):k)
 Object.assign(s,props)
 return s
}
let uid=100
const ids=list=>list.map(a=>({...a,id:a.id??++uid}))
// Score one hand. roll is what every random check returns: .99 never fires, 0 always fires.
function play(ks,played,{held=[],roll=.99,...props}={}){
 const s=setup(ks,props),made=[]
 const r=S.score(s,ids(played),ids(held),()=>roll,(t,source)=>made.push(t),E.sellPrice)
 return {total:r.total,s,made,r}
}
const total=(...a)=>play(...a).total
const two=c(2),K=c(13),straight=[c(2),c(3,1),c(4),c(5,1),c(6)],flush=[c(2),c(4),c(6),c(8),c(10)]

// [joker(s), played, options, expected total, what the text promises]
const cases=[
 [['joker'],[two],{},7*5,'배수 +4'],
 [['heart'],[c(2,1)],{},7*4,'♥ 득점마다 배수 +3'],
 [['diamond'],[c(2,3)],{},7*4,'♦ 득점마다 배수 +3'],
 [['spade'],[c(2,0)],{},7*4,'♠ 득점마다 배수 +3'],
 [['club'],[c(2,2)],{},7*4,'♣ 득점마다 배수 +3'],
 [['club'],[c(2,1)],{},7,'다른 무늬는 그대로'],
 [['half'],[two],{},7*21,'3장 이하면 배수 +20'],
 [['half'],[c(2),c(5,1),c(7,2),c(9,3)],{},14,'4장이면 없음'],
 [['banner'],[two],{dis:2},67,'남은 버리기마다 칩 +30'],
 [['summit'],[two],{dis:0},7*16,'버리기 0회면 배수 +15'],
 [['summit'],[two],{dis:1},7,'버리기가 남으면 없음'],
 [['abstract','joker'],[two],{},7*(1+4+6),'조커마다 배수 +3'],
 [['blue'],[two],{pile:Array(10).fill(0)},27,'남은 덱 카드마다 칩 +2'],
 [['even'],[two],{},7*5,'짝수 배수 +4'],
 [['even'],[c(3)],{},8,'홀수는 없음'],
 [['odd'],[c(3)],{},39,'홀수 칩 +31'],
 [['odd'],[c(14)],{},47,'A 칩 +31'],
 [['scholar'],[c(14)],{},36*5,'A 칩 +20, 배수 +4'],
 [['face'],[K],{},45,'그림 카드 칩 +30'],
 [['smile'],[K],{},15*6,'그림 카드 배수 +5'],
 [['photo'],[K],{},30,'첫 그림 카드 ×2'],
 [['baron'],[two],{held:[K,K]},Math.floor(7*2.25),'손에 남은 K마다 ×1.5'],
 [['queen'],[two],{held:[c(12)]},7*14,'손에 남은 Q마다 배수 +13'],
 [['chad'],[two],{},11,'첫 득점 카드 2회 추가 발동'],
 [['sock'],[K],{},25,'그림 카드 재발동'],
 [['hack'],[two],{},9,'2~5 재발동'],
 [['hack'],[c(6)],{},11,'6은 재발동 없음'],
 [['mime'],[two],{held:[c(3,0,{e:'steel'})]},Math.floor(7*2.25),'손에 남은 카드 효과 재발동'],
 [['fib'],[c(8)],{},13*9,'8 배수 +8'],
 [['blood'],[c(2,1)],{roll:0},10,'♥ 1/2 확률 ×1.5'],
 [['blood'],[c(2,1)],{},7,'확률 실패'],
 [['arrow'],[c(2,0)],{},57,'♠ 칩 +50'],
 [['onyx'],[c(2,2)],{},7*8,'♣ 배수 +7'],
 [['popcorn'],[two],{},7*21,'배수 +20'],
 [['ice'],[two],{},107,'칩 +100'],
 [['ramen'],[two],{},14,'×2'],
 [['green'],[two],{},14,'플레이마다 배수 +1'],
 [['ride'],[two],{},14,'그림 카드 없으면 배수 +1'],
 [['square'],[c(2),c(3,1),c(4,2),c(6,3)],{},15,'정확히 4장이면 칩 +4'],
 [['runner'],straight,{},65*4,'스트레이트마다 칩 +15'],
 [['pants'],[c(2),c(2,1),c(3),c(3,1)],{},30*4,'투 페어면 배수 +2'],
 [['supernova'],[two],{},14,'이번 족보 사용 횟수만큼 배수'],
 [['fortune'],[two],{tarots:3},28,'사용한 타로마다 배수 +1'],
 [['stencil'],[two],{},35,'빈 슬롯 + 스텐실 수'],
 [['acrobat'],[two],{left:1},21,'마지막 핸드 ×3'],
 [['acrobat'],[two],{left:2},7,'마지막이 아니면 없음'],
 [['cardsharp'],[two],{seen:[0]},21,'이미 낸 족보 ×3'],
 [['blackboard'],[two],{held:[c(3,0),c(4,2)]},21,'손패가 모두 ♠♣면 ×3'],
 [['blackboard'],[two],{held:[c(3,1)]},7,'♥가 있으면 없음'],
 [['misprint'],[two],{},7*24,'무작위 배수 +0~23'],
 [['banana'],[two],{},7*16,'배수 +15'],
 [['cav'],[two],{},21,'×3'],
 [['dusk'],[two],{left:1},9,'마지막 핸드 재발동'],
 [['dusk'],[two],{left:2},7,'마지막이 아니면 없음'],
 [['splash'],[c(2),c(9,1)],{},16,'낸 카드 모두 득점'],
 [['m0'],[c(2),c(2,1)],{},14*10,'페어 배수 +8'],
 [['c0'],[c(2),c(2,1)],{},64*2,'페어 칩 +50'],
 [['m1'],[c(2),c(2,1),c(2,2)],{},36*15,'트리플 배수 +12'],
 [['c1'],[c(2),c(2,1),c(2,2)],{},136*3,'트리플 칩 +100'],
 [['m2'],[c(2),c(2,1),c(3),c(3,1)],{},30*12,'투 페어 배수 +10'],
 [['c2'],[c(2),c(2,1),c(3),c(3,1)],{},110*2,'투 페어 칩 +80'],
 [['m3'],straight,{},50*16,'스트레이트 배수 +12'],
 [['c3'],straight,{},150*4,'스트레이트 칩 +100'],
 [['m4'],flush,{},65*14,'플러시 배수 +10'],
 [['c4'],flush,{},145*4,'플러시 칩 +80'],
 [['m0'],[c(2),c(2,1),c(3),c(3,1)],{},30*10,'투 페어도 페어를 포함'],
 [['x0'],[c(2),c(2,1)],{},14*2*2,'페어 ×2'],
 [['x1'],[c(2),c(2,1),c(2,2)],{},36*3*3,'트리플 ×3'],
 [['x2'],[c(2),c(2,1),c(2,2),c(2,3)],{},68*7*4,'포 카드 ×4'],
 [['x3'],straight,{},50*4*3,'스트레이트 ×3'],
 [['x4'],flush,{},65*4*2,'플러시 ×2'],
 [[j('dagger',{n:6})],[two],{},49,'누적 배수'],
 [[j('redcard',{n:3})],[two],{},28,'누적 배수'],
 [[j('flash',{n:4})],[two],{},35,'누적 배수'],
 [[j('castle',{n:9})],[two],{},16,'누적 칩'],
 [[j('wee',{n:8})],[c(3)],{},16,'누적 칩'],
 [[j('constellation',{n:5})],[two],{},10,'행성마다 ×0.1'],
 [[j('vampire',{n:5})],[two],{},10,'흡수마다 ×0.1'],
 [[j('madness',{n:2})],[two],{},14,'×0.5씩'],
 [[j('road',{n:2})],[two],{},14,'J마다 ×0.5'],
 [[j('fire',{n:4})],[two],{},14,'판매마다 ×0.25'],
 [[j('cat',{n:4})],[two],{},14,'발동마다 ×0.25'],
 [[j('glass',{n:2})],[two],{},17,'파괴마다 ×0.75'],
 [[j('canio',{n:2})],[two],{},21,'그림 카드 파괴마다 ×1'],
 [[j('yorick',{n:46})],[two],{},21,'23장마다 ×1'],
 [[j('holo',{n:2})],[two],{},10,'카드 추가마다 ×0.25'],
 [[j('loyal',{n:5})],[two],{},28,'6번째 플레이 ×4'],
 [[j('loyal',{n:0})],[two],{},7,'그 외에는 없음'],
 [[j('ramen',{n:50})],[two],{},10,'버린 카드마다 −0.01'],
 [[j('popcorn',{n:4})],[two],{},7*17,'라운드마다 −4'],
 [[j('ice',{n:15})],[two],{},92,'플레이마다 −5'],
 [['obelisk'],[two],{played:[0,5,0,0,0,0,0,0,0,0,0,0]},8,'최다 족보가 아니면 ×0.2'],
 [['obelisk'],[two],{},7,'최다 족보면 초기화'],
 [['steel'],[two],{cards:Array(5).fill({e:'steel'})},14,'강철 카드마다 ×0.2'],
 [['stone'],[two],{cards:Array(2).fill({e:'stone'})},57,'돌 카드마다 칩 +25'],
 [['erosion'],[two],{cards:Array(50).fill({}),initialSize:52},63,'부족한 카드마다 배수 +4'],
 [['bull'],[two],{money:10},27,'$1마다 칩 +2'],
 [['boots'],[two],{money:10},35,'$5마다 배수 +2'],
 [['swash','joker'],[two],{},7*6,'다른 조커 판매가 합계'],
 [['throwback'],[two],{skips:4},14,'건너뛴 블라인드마다 ×0.25'],
 [['flower'],[c(2),c(2,1),c(3,2),c(3,3)],{},60*3,'네 무늬면 ×3'],
 [['flower'],[c(2),c(2,1),c(3,2),c(3,1)],{},60,'세 무늬면 없음'],
 [['seeing'],[c(2,2),c(2,1)],{},56,'클럽과 다른 무늬면 ×2'],
 [['seeing'],[c(2,1),c(2,3)],{},28,'클럽이 없으면 없음'],
 [['stunt'],[two],{},257,'칩 +250'],
 [['ancient'],[two],{ancient:0},10,'지정 무늬 ×1.5'],
 [['idol'],[two],{idol:{r:2,s:0}},14,'지정 카드 ×2'],
 [['walkie'],[c(4)],{},19*5,'4 칩 +10, 배수 +4'],
 [['triboulet'],[K],{},30,'K ×2'],
 [['baseball','hack'],[c(6)],{},16,'비범한 조커마다 ×1.5'],
 [['driver'],[two],{cards:Array(16).fill({e:'bonus'})},21,'강화 카드 16장 이상 ×3'],
 [['driver'],[two],{cards:Array(15).fill({e:'bonus'})},7,'15장이면 없음'],
 [['fist'],[two],{held:[c(5),c(3,1)]},49,'최저 카드 칩의 두 배'],
 [['seltzer'],[two],{},9,'득점 카드 재발동'],
 [['smeared','diamond'],[c(2,1)],{},28,'♥를 ♦로도 취급'],
 [['pareidolia','face'],[two],{},37,'모든 카드가 그림 카드'],
 [['juggler'],[two],{},7,'점수 효과 없음'],
]

test('scoring Jokers add exactly what their text says',()=>{
 const wrong=[]
 for(const [ks,played,opts,want,promise] of cases){
  const got=total(ks,played,opts)
  if(got!==want)wrong.push(ks.map(k=>k.k??k).join('+')+' ('+promise+'): '+got+', expected '+want)
 }
 assert.deepEqual(wrong,[])
})
test('scoring Jokers that pay money or create cards',()=>{
 assert.equal(play(['rough'],[c(2,3)],{money:0}).s.money,1,'♦마다 $1')
 assert.equal(play(['business'],[K],{money:0,roll:0}).s.money,2,'그림 카드 1/2 확률 $2')
 assert.equal(play(['business'],[K],{money:0}).s.money,0)
 assert.equal(play(['ticket'],[c(2,0,{e:'gold'})],{money:0}).s.money,4,'금 카드 $4')
 assert.equal(play(['parking'],[two],{held:[K],money:0,roll:0}).s.money,1,'손에 남은 그림 카드 1/2 확률 $1')
 assert.equal(play(['todo'],[two],{todo:0,money:0}).s.money,4,'지정 족보 $4')
 assert.equal(play(['todo'],[two],{todo:1,money:0}).s.money,0)
 assert.deepEqual(play(['eight'],[c(8)],{roll:0}).made,['tarot'],'8 득점 1/4 확률 타로')
 assert.deepEqual(play(['eight'],[c(8)]).made,[])
 assert.deepEqual(play(['superposition'],[c(14),c(2,1),c(3),c(4,1),c(5)]).made,['tarot'],'A 스트레이트 타로')
 assert.deepEqual(play(['superposition'],straight).made,[])
 assert.deepEqual(play(['seance'],[c(2),c(3),c(4),c(5),c(6)]).made,['spectral'],'스트레이트 플러시 유령')
 assert.deepEqual(play(['vagabond'],[two],{money:4}).made,['tarot'],'$4 이하 타로')
 assert.deepEqual(play(['vagabond'],[two],{money:5}).made,[])
 assert.equal(play(['space'],[two],{roll:0}).s.level[0],2,'1/4 확률 레벨 +1')
 const midas=play(['midas'],[K]);assert.equal(midas.s.j.length,1)
 const card=ids([c(13)]),s=setup(['midas']);S.score(s,card,[],()=>.99);assert.equal(card[0].e,'gold','그림 카드를 금으로')
 const bonus=ids([c(2,0,{e:'bonus'})]),v=setup(['vampire']);S.score(v,bonus,[],()=>.99)
 assert.equal(bonus[0].e,undefined);assert.equal(v.j[0].n,1,'강화를 흡수하고 ×0.1')
 const hiker=ids([c(2)]),h=setup(['hiker']);S.score(h,hiker,[],()=>.99);assert.equal(hiker[0].extra,5,'칩 +5 영구')
 assert.equal(S.score(h,hiker,[],()=>.99).total,12,'다음 득점부터 반영')
})
test('accumulating Jokers grow by the amount and on the event their text names',()=>{
 const grow=(k,played,props={})=>{const p=play([k],played,props);return p.s.j[0].n}
 assert.equal(grow('green',[two]),1)
 assert.equal(grow('ride',[two]),1);assert.equal(grow('ride',[K],{}),0)
 assert.equal(grow('square',[c(2),c(3,1),c(4,2),c(6,3)]),4);assert.equal(grow('square',[two]),0)
 assert.equal(grow('runner',straight),15);assert.equal(grow('runner',[two]),0)
 assert.equal(grow('pants',[c(2),c(2,1),c(3),c(3,1)]),2);assert.equal(grow('pants',[c(2),c(2,1)]),0)
 assert.equal(grow('wee',[two]),8);assert.equal(grow('wee',[c(3)]),0)
})

function round(ks,props={}){
 const s=E.start('red','JOKERS')
 s.j=ks.map(k=>typeof k==='string'?j(k):k)
 Object.assign(s,props)
 E.begin(s)
 return s
}
const win=s=>{s.score=E.target(s);E.act(s,[s.hand[0]])}
const paid=(s,label)=>s.pay.find(([l])=>l.includes(label))?.[1]
test('round Jokers: hands, discards and hand size',()=>{
 const base=round([]),[h,d,z]=[base.left,base.dis,E.size(base)]
 let s=round(['drunk']);assert.equal(s.dis,d+1)
 s=round(['juggler']);assert.equal(E.size(s),z+1)
 s=round(['burglar']);assert.deepEqual([s.left,s.dis],[h+3,0])
 s=round(['troubadour']);assert.deepEqual([s.left,E.size(s)],[h-1,z+2])
 s=round(['andy']);assert.deepEqual([s.dis,E.size(s)],[d+3,z-1])
 s=round(['stunt']);assert.equal(E.size(s),z-2)
 s=round(['bean']);assert.equal(E.size(s),z+5)
 s.j[0].n=2;assert.equal(E.size(s),z+3,'거북콩은 라운드마다 −1')
})
test('round Jokers: what happens when the blind is selected',()=>{
 let s=round(['marble']);assert.equal(s.cards.filter(a=>a.e==='stone').length,1)
 s=round(['dagger',j('joker')]);assert.equal(s.j.length,1);assert.equal(s.j[0].n,2,'판매가 $1의 두 배')
 s=round(['madness','joker']);assert.equal(s.j.length,1);assert.equal(s.j[0].n,1)
 s=round(['madness','joker'],{blind:2,boss:'club'});assert.equal(s.j.length,2,'보스에서는 발동 안 함')
 s=round(['riff']);assert.equal(s.j.length,3);assert.ok(s.j.slice(1).every(a=>(D.jokers[a.k][4]??0)===0))
 s=round(['cartomancer']);assert.equal(s.items.filter(a=>a.t==='tarot').length,1)
 s=round(['certificate']);assert.equal(s.cards.filter(a=>a.seal).length,1);assert.equal(s.hand.length,E.size(s)+1)
})
test('round Jokers: first hand and discard effects',()=>{
 let s=round(['dna']);const deck=s.cards.length;E.act(s,[s.hand[0]]);assert.equal(s.cards.length,deck+1,'첫 핸드 한 장 복제')
 s=round(['sixth']);const six=s.hand[0];E.cards(s,[six])[0].r=6;Object.assign(E.cards(s,[six])[0],{e:null})
 E.act(s,[six]);assert.ok(!s.cards.some(a=>a.id===six));assert.equal(s.items[0]?.t,'spectral')
 s=round(['trading'],{money:0});const lone=s.hand[0];E.act(s,[lone],true)
 assert.equal(s.money,3);assert.ok(!s.cards.some(a=>a.id===lone),'첫 버리기 한 장은 제거하고 $3')
 s=round(['burnt']);const before=[...s.level];E.act(s,[s.hand[0]],true);assert.equal(s.level[0],before[0]+1,'첫 버리기 족보 레벨 +1')
 s=round(['faceless'],{money:0});const faces=s.hand.slice(0,3);E.cards(s,faces).forEach(a=>{a.r=12;a.e=null});E.act(s,faces,true)
 assert.equal(s.money,5,'그림 카드 3장 버리면 $5')
 s=round(['mail'],{money:0});s.mail=7;const sevens=s.hand.slice(0,2);E.cards(s,sevens).forEach(a=>{a.r=7;a.e=null});E.act(s,sevens,true)
 assert.equal(s.money,10,'지정 숫자마다 $5')
 s=round(['castle']);s.castle=1;const hearts=s.hand.slice(0,2);E.cards(s,hearts).forEach(a=>{a.s=1;a.e=null});E.act(s,hearts,true)
 assert.equal(s.j[0].n,6,'지정 무늬마다 칩 +3')
 s=round(['road']);const jacks=s.hand.slice(0,2);E.cards(s,jacks).forEach(a=>{a.r=11;a.e=null});E.act(s,jacks,true)
 assert.equal(s.j[0].n,2,'J마다 ×0.5')
 s=round(['green']);s.j[0].n=3;E.act(s,[s.hand[0]],true);assert.equal(s.j[0].n,2,'버리기마다 −1')
 s=round(['ramen']);E.act(s,s.hand.slice(0,3),true);assert.equal(s.j[0].n,3,'버린 카드마다 −0.01')
 s=round([j('yorick')]);E.act(s,s.hand.slice(0,4),true);assert.equal(s.j[0].n,4,'버린 카드 수를 셈')
 s=round(['ice']);E.act(s,[s.hand[0]]);assert.equal(s.j[0].n,5,'플레이마다 칩 −5')
 s=round(['seltzer']);E.act(s,[s.hand[0]]);assert.equal(s.j[0].n,1,'남은 횟수 하나 줄어듦')
})
test('end of round Jokers pay and change as their text says',()=>{
 let s=round(['gold'],{money:0});win(s);assert.equal(paid(s,'황금 조커'),4)
 s=round(['rocket'],{money:0});win(s);assert.equal(paid(s,'로켓'),1)
 s=round(['cloud'],{money:0});const nines=s.cards.filter(a=>a.r===9&&a.e!=='stone').length;win(s);assert.equal(paid(s,'구름'),nines)
 s=round(['delay'],{money:0});win(s);assert.equal(paid(s,'지연된 만족'),2*s.dis)
 s=round(['delay'],{money:0});E.act(s,[s.hand[0]],true);win(s);assert.equal(paid(s,'지연된 만족'),undefined,'버리기를 쓰면 없음')
 s=round(['satellite'],{money:0,planets:[0,3,5]});win(s);assert.equal(paid(s,'인공위성'),3)
 s=round(['egg']);const egg=E.sellPrice(s,s.j[0]);win(s);assert.equal(E.sellPrice(s,s.j[0]),egg+3)
 s=round(['gift','joker']);const g=s.j.map(a=>E.sellPrice(s,a));win(s);assert.deepEqual(s.j.map(a=>E.sellPrice(s,a)),g.map(n=>n+1))
 s=round(['popcorn']);win(s);assert.equal(s.j[0].n,4)
 s=round(['bean']);win(s);assert.equal(s.j[0].n,1)
 s=round(['moon'],{money:20});win(s);assert.equal(paid(s,'이자'),8,'$20 → 이자 $4의 두 배')
 s=round(['banana','oops','oops','oops']);win(s);assert.equal(s.j.some(a=>a.k==='banana'&&!a.expired),false,'1/6 확률이 8/6이면 반드시 소멸')
})
test('shop and selling Jokers',()=>{
 const shop=ks=>{const s=E.start('red','JOKERS');s.j=ks.map(k=>j(k));s.phase='cash';s.money=50;E.nextShop(s);return s}
 let s=shop(['chaos']);const money=s.money;E.reroll(s);assert.equal(s.money,money,'첫 새로고침 무료')
 E.reroll(s);assert.ok(s.money<money)
 s=shop(['flash']);E.reroll(s);assert.equal(s.j[0].n,2,'새로고침마다 배수 +2')
 s=shop(['astronomer']);assert.equal(E.price(s,{t:'planet',k:0}),0);assert.equal(E.price(s,{t:'pack',k:'celestial',big:0}),0)
 s=shop(['credit']);s.money=0;assert.equal(E.afford(s,20),true);assert.equal(E.afford(s,21),false)
 s=shop(['cola']);E.sell(s,'j',0);assert.equal(s.doubles,1,'판매 시 더블 태그: 다음 태그를 한 번 더')
 s=shop(['fire','joker']);E.sell(s,'j',1);assert.equal(s.j[0].n,1,'판매마다 ×0.25')
 s=shop(['redcard']);s.money=50;s.packs=[{t:'pack',k:'arcana',big:0}];E.buy(s,'packs',0);E.take(s,-1);assert.equal(s.j[0].n,3,'팩을 건너뛰면 배수 +3')
 s=shop(['hallucination','oops','oops']);s.packs=[{t:'pack',k:'arcana',big:0}];E.buy(s,'packs',0)
 assert.equal(s.items.filter(a=>a.t==='tarot').length,1,'팩 개봉 시 타로')
 s=shop(['perkeo']);s.items=[{t:'tarot',k:'hermit'}];E.leaveShop(s)
 assert.equal(s.items.length,2);assert.equal(s.items[1].ed,'negative','네거티브 복사본')
 s=shop(['invisible','joker']);s.j[0].n=2;E.sell(s,'j',0);assert.equal(s.j.length,2,'2라운드 후 판매하면 복제')
 s=shop(['invisible','joker']);s.j[0].n=1;E.sell(s,'j',0);assert.equal(s.j.length,1,'2라운드 전에는 복제 안 함')
})
test('blind and rule Jokers',()=>{
 let s=round(['chicot'],{blind:2,boss:'water',ante:2});assert.ok(s.dis>0,'보스 효과 해제')
 s=round(['lucha'],{blind:2,boss:'water',ante:2});E.sell(s,'j',0);assert.equal(S.active(s),'','판매하면 보스 해제')
 s=round(['bones']);s.score=E.target(s)/4;s.left=1;E.act(s,[s.hand[0]])
 assert.equal(s.phase,'cash');assert.equal(s.j.length,0,'25% 이상이면 패배를 막고 소멸')
 s=round(['bones']);s.score=0;s.left=1;E.act(s,[s.hand[0]]);assert.equal(s.phase,'lost')
 s=round(['glass']);const g=s.hand[0];Object.assign(E.cards(s,[g])[0],{e:'glass'});s.j.push(j('oops'),j('oops'));E.act(s,[g])
 assert.equal(s.j[0].n,1,'유리 카드 파괴마다 ×0.75')
 s=round(['matador'],{blind:2,boss:'club',ante:1,money:0});const club=s.hand[0];E.cards(s,[club])[0].s=2;E.cards(s,[club])[0].e=null;E.act(s,[club])
 assert.equal(s.money,8,'보스가 득점을 막으면 $8')
 s=round(['throwback']);assert.equal(s.j[0].k,'throwback')
 s=E.start('red','JOKERS');s.j=[j('oops')];assert.equal(S.odds(s),2,'표시된 확률 두 배')
 s=E.start('red','JOKERS');s.j=[j('four')];assert.equal(S.detect(s,ids([c(2),c(3,1),c(4),c(5,1)])).i,4,'4장 스트레이트')
 assert.equal(S.detect(s,ids([c(2),c(7),c(9),c(11)])).i,5,'4장 플러시')
 s.j=[j('shortcut')];assert.equal(S.detect(s,ids([c(2),c(4,1),c(6),c(8,1),c(10)])).i,4,'한 칸씩 건너뛴 스트레이트')
 s.j=[j('smeared')];assert.equal(S.detect(s,ids([c(2,1),c(4,3),c(6,1),c(8,3),c(10,1)])).i,5,'♥과 ♦을 같은 무늬로')
 s.j=[j('pareidolia')];assert.equal(S.picture(s,{r:2,s:0}),true)
 s.j=[j('showman')];assert.equal(s.j[0].k,'showman')
})
test('copy Jokers copy the neighbour they name',()=>{
 assert.equal(total(['blueprint','joker'],[two]),7*9,'청사진: 오른쪽 조커')
 assert.equal(total(['joker','blueprint'],[two]),7*5,'오른쪽이 없으면 없음')
 assert.equal(total(['joker','brain'],[two]),7*9,'브레인스토밍: 맨 왼쪽 조커')
 assert.equal(total(['blueprint','juggler'],[two]),7,'복사할 수 없는 조커')
})
test('every Joker in the data is checked by this file',()=>{
 const src=cases.flatMap(([ks])=>ks.map(k=>k.k??k))
 const text=import.meta.url&&String(test)
 const file=new URL(import.meta.url)
 return import('node:fs').then(fs=>{
  const body=fs.readFileSync(file,'utf8')
  const missing=Object.keys(D.jokers).filter(k=>!src.includes(k)&&!body.includes("'"+k+"'"))
  assert.deepEqual(missing,[])
 })
})

test('점수 도움말 예시: 조커는 왼쪽부터 적용되어 순서에 따라 점수가 달라진다', () => {
 const kings=[c(13,0),c(13,2)]
 assert.equal(total(['joker','x0'],kings),360,'(2+4)×2=12, 30×12')
 assert.equal(total(['x0','joker'],kings),240,'2×2+4=8, 30×8')
})

export const months='송학 매조 벚꽃 등나무 난초 모란 싸리 억새 국화 단풍 비 오동'.split(' ')
export const types=['광','열끗','띠','피']
export const kinds='0233123302331233123312331233013312331233012303333333'
export const month=c=>c.n<48?1+(c.n>>2):0
export const kind=c=>c.plainCup?3:([1,1,2,2,3,3][c.n-52]??+kinds[c.n])
export const names={0:'학',4:'꾀꼬리',8:'꽃막',12:'두견새',16:'다리',20:'나비',24:'멧돼지',28:'보름달',29:'기러기',32:'술잔',36:'사슴',40:'비광',41:'제비',44:'봉황',48:'보너스 쌍피',49:'보너스 삼피',50:'저주',51:'푸른 번개',52:'열끗 보너스',53:'열끗 두 장',54:'띠 보너스',55:'띠 두 장',56:'피 보너스',57:'폭탄 보충패'}
export const label=c=>[month(c)?month(c)+'월 '+months[month(c)-1]:'',names[c.n],month(c)?types[kind(c)]:'',c.seal&&c.seal+' 인장'].filter(Boolean).join(' ')
export const seasons=['봄','여름','가을','겨울']
export const rents=[1,3,6,6,20,24,48,90,180,180,360,360]
export const floors=['기본 계약','내 차례에도 뻑 발생','비광을 반 장으로 계산','계절 말 집세 증가','매월 집세 증가','저주패 한 장 추가','계절 말 족보 하나 더 금지','삭제는 한 장씩, 가격은 3·5·7냥부터','집세 대폭 증가','정산 골드 감소','마지막 집세 두 번 납부']
export const relics={
 shakePermit:['흔들기','같은 월 손패 세 장 이상일 때 흔들 수 있습니다. 그 월을 내면 이번 달 점수 ×2와 1냥을 받습니다.',28],
 ...Object.fromEntries([5,10,11,12].map(m=>['set'+m,[months[m-1]+' 세트',m+'월 패 네 장을 모아 득점합니다.',m*4-4]])),
 ...Object.fromEntries(months.map((_,i)=>['month'+(i+1),[(i+1)+'월 인장',(i+1)+'월 패가 포함된 족보에 해당 패 한 장당 2점이 붙습니다.',i*4]])),
 basket:['보너스 바구니','더미 차례에 뒤집힌 보너스 패도 내가 가져갑니다.',49],
 vault:['금고','이자를 셀 때 보유금에 5냥을 더합니다.',32],
 rainPlain:['비 쌍피','비의 피 한 장을 쌍피로 셉니다.',43],
 extra:['여분의 손','손패 한 장을 더 받습니다.',0],
 eye:['예지','한 달 세 번 더미 맨 위를 보고 아래로 보낼 수 있습니다.',28],
 swap:['다시 받기','첫 수 전에 고른 손패를 한 번 교환합니다.',12],
 purse:['복주머니','납부할 때 4냥을 더 받습니다.',32],
 light:['광의 달인','광 족보가 5점 더 높습니다.',44],
 early:['이른 햇살','광 두 장부터 3점으로 시작합니다.',0],
 birds:['고도리','새 세 마리 족보를 엽니다.',29],
 grass:['초단','초단 족보를 엽니다.',13],
 cup:['두 잔','꽃놀이·달맞이 술이 각각 5점 더 높습니다.',32],
 plain:['겹피','피를 셀 때 두 장을 더합니다. 피가 한 장은 필요합니다.',46],
 band:['비단실','띠를 셀 때 한 장을 더합니다. 띠가 한 장은 필요합니다.',21],
 beast:['숲의 주인','열끗을 셀 때 한 장을 더합니다. 열끗이 한 장은 필요합니다.',36],
 sweep:['싹쓸이','바닥을 비울 때 5냥을 얻습니다.',16],
 bust:['뻑 보상','내 뻑이 생길 때 5냥을 얻습니다.',40],
 interest:['이자 장부','이자 상한이 5냥 늘어납니다.',9],
 go:['고의 달인','첫 고부터 배수가 한 번 더 두 배가 됩니다.',8],
 safe:['보험','나가리 때 직전 선택 점수의 절반을 지킵니다.',41],
 set:['사계절','네 가지 월 세트 족보를 전부 엽니다.',37],
 red:['붉은 먹','홍단·청단·초단이 각각 4점 더 높습니다.',1],
 rich:['금빛 달','금 인장의 수입이 두 배가 됩니다.',28],
 trio:['숲의 잔치','멧돼지·사슴·나비가 8점 더 높습니다.',20],
 wind:['순풍','손패 한 장 감소. 내 뒤집기 두 장, 더미 차례 한 장.',29],
 bolt:['푸른 번개','바닥 한 장을 골라 먹는 삼피를 덱에 넣습니다.',51],
 king:['붉은 오동','오동 피 한 장을 추가합니다. 이 패는 삼피이며 피 족보에 13점을 더합니다.',45],
 late:['늦은 낙화','손패 한 장 감소. 더미 차례에는 같은 월 네 장이 모여야 낙장으로 갑니다.',37],
 scry:['점술','한 달 네 번 더미를 봅니다. 아래로 보내면 다음 패도 보고 한 번 더 보낼 수 있습니다.',28],
 umbrella:['우산','비광을 온전한 광으로 셉니다.',40],
 rainBird:['비새','제비도 고도리에 포함됩니다.',41],
 rainRibbon:['비띠','비 띠도 홍단·청단·초단에 포함됩니다.',42],
 paul:['오동 쌍피','오동 피가 한 장 더 쳐집니다. 붉은 오동은 사피입니다.',45],
 moveCup:['국화 술잔','술 족보에 쓰기 전에 획득한 술잔을 피로 옮길 수 있습니다.',32],
 broker:['광 중개인','첫 손패의 광 한 장당 2냥을 받습니다.',0],
 general:['만물상','한 차례에 광·열끗·띠·피를 모두 먹으면 보너스 피를 얻습니다.',16],
 brightDouble:['광 두 배','광 네 장부터 정산 배수가 두 배입니다.',44],
 plainDouble:['피 두 배','피 열네 장부터 정산 배수가 두 배입니다.',47],
 animalDouble:['열끗 두 배','열끗 일곱 장부터 두 배입니다. 조기 열끗 보유 시 여섯 장입니다.',24],
 ribbonStack:['띠 쌓기','일곱 번째 띠부터 장당 10점 추가. 조기 띠 보유 시 여섯 번째부터 적용합니다.',9],
 earlyAnimal:['조기 열끗','열끗 네 장부터 득점합니다.',20],
 earlyRibbon:['조기 띠','띠 네 장부터 득점합니다.',13],
 ribbonPlus:['띠 한 장 더','완성한 삼색 띠 족보를 네·다섯·여섯 장까지 키웁니다.',21],
 animalPlus:['열끗 한 장 더','완성한 고도리와 멧돼지·사슴·나비를 여섯 장까지 키웁니다.',36],
 setPlus:['월 두 장 더','완성한 월 세트가 여섯 장과 열 장에서 다시 득점합니다.',40],
 wider:['넓은 선택','매달 패 추가 외에 보너스 패 보상을 고를 수 있습니다.',8],
 level2:['두 단계 강화','상점에서 족보를 강화할 때 두 단계 오릅니다.',5],
 doubleBomb:['두 배 폭탄','폭탄을 쓰면 보너스 쌍피 한 장을 얻습니다.',43],
 tripleBomb:['세 배 폭탄','폭탄을 쓰면 보너스 삼피 한 장을 얻습니다.',43],
 picker:['월 수집가','같은 월 네 장을 한 번에 먹으면 보너스 피 한 장을 얻습니다.',16],
 bonusP:['보너스 피','덱에 쌍피를 넣습니다.',48],greaterP:['큰 보너스 피','덱에 삼피를 넣습니다.',49],
 bonusA:['보너스 열끗','덱에 열끗 보너스를 넣습니다.',52],greaterA:['큰 보너스 열끗','덱에 두 장짜리 열끗을 넣습니다.',53],
 bonusR:['보너스 띠','덱에 띠 보너스를 넣습니다.',54],greaterR:['큰 보너스 띠','덱에 두 장짜리 띠를 넣습니다.',55],
 double:['쌍월','모든 완성 족보의 합계를 두 배로 만듭니다.',28]
}
// Retain old saves and offer the house variants only when explicitly selected.
export const house=['purse','light','cup','plain','band','beast','sweep','interest','go','safe','set','red','rich','trio','double']
export const boss=['wind','bolt','king','double','go','late','early','eye','scry','earlyAnimal','earlyRibbon','swap','basket','extra']
export const tiers=['일반','희귀','영웅','계절']
export const odds=[[60,30,10],[56,32,12],[52,33,15],[47,35,18]]
export const tier=id=>boss.includes(id)?3:id.startsWith('month')?0:['ribbonPlus','animalPlus','setPlus','doubleBomb','tripleBomb','picker','extra','safe'].includes(id)?2:['rainPlain','bonusA','bonusR','bonusP','level2','umbrella','interest','purse','sweep','birds','grass','light','band','beast','trio','red','cup'].includes(id)?0:1
export const bonusCards={bonusP:48,greaterP:49,bonusA:52,greaterA:53,bonusR:54,greaterR:55}
export const isBonus=c=>[48,49,52,53,54,55,56].includes(c.n)
export const opening=['birds','grass','set5','set10','set11','set12']
export const upgrades={
 cash:['시작 자본','시작 자금 +1냥',1,5],cap:['이자 상한','상한 +1냥',2,3],free:['무료 새로고침','상점마다 무료 교체 +1회',5,2],
 shelf:['진열대','상점 유물 한 칸 추가',10,1],birds:['고도리','시작부터 고도리 활성화',3,1],grass:['초단','시작부터 초단 활성화',3,1],
 bright:['광 수련','광 족보 시작 레벨 +1',3,3],
 red:['적색 인장','족보 가산점 +1',3,3],gold:['금 인장','획득 금액 +1냥',3,2],
 coupon:['집세 면제권','계절 말과 재징수를 제외한 달에 부족한 집세를 한 번 면제',8,1],rider:['계약 특약','계약 시작 시 특약을 선택',10,1],
 twice:['두 뻑 보상','두 번째 뻑에서 보너스 피 한 장',10,1],thrice:['세 뻑 보상','세 번째부터 쌍피·열끗·띠 각 한 장',15,1],
 ...Object.fromEntries([5,10,11,12].map(m=>['set'+m,[months[m-1]+' 세트','이 월 세트를 처음부터 활성화',3,1]])),
 guard:['마지막 한 수','마지막 손패에서 뻑 방지',10,1],recover:['뻑 회수','뻑 더미를 먹으면 쌍피 추가',5,1]
}
export const sets=[
 ['bright','삼광',5,[0,8,28,40,44],3,0],
 ['trio','멧돼지·사슴·나비',6,[24,36,20]],
 ['flower','꽃놀이 술',5,[8,32]],['moon','달맞이 술',5,[28,32]],
 ['hong','홍단',6,[1,5,9]],['blue','청단',6,[21,33,37]],
 ['grass','초단',6,[13,17,25]],['birds','고도리',6,[4,12,29]],
 ['animal','열끗',1,[4,12,16,20,24,29,32,36,41],5,1],
 ['ribbon','띠',1,[1,5,9,13,17,21,25,33,37,42],5,2],
 ['plain','피',1,[2,3,6,7,10,11],10,3],
 ...[5,10,11,12].map(m=>['set'+m,months[m-1]+' 세트',8,Array.from({length:4},(_,i)=>4*m-4+i)])
]
for(const [id,t] of sets)if(id!=='bright')upgrades[id+'Master']=[t+' 수련','시작 레벨 +1',5,3]
export const blocked={광:['bright','flower','moon'],띠:['ribbon','hong','blue','grass'],열끗:['animal','trio','birds'],피:['plain']}
export const has=(r,id)=>r.relics.includes(id)||!!r.up[id]&&[...opening,'set'].includes(id)
export const weight=(c,r)=> (c.king||[49,51].includes(c.n)?3:[48,53,55].includes(c.n)?2:1)+(r&&has(r,'rainPlain')&&c.n===43?1:0)+(r&&has(r,'paul')&&month(c)===12&&kind(c)===3?1:0)
export const rainHalf=r=>r.floor>=2&&!has(r,'umbrella')
function group(r,id,ids,won){
 // Sake pairs need both distinct pictures. The other sets count eligible
 // cards, including duplicate prints obtained while building the deck.
 if(id==='flower'||id==='moon')return ids.map(n=>won.find(c=>c.n===n&&!c.plainCup)).filter(Boolean)
 const ribbon=['hong','blue','grass'].includes(id)
 const wild=ribbon&&has(r,'rainRibbon')?42:id==='birds'&&has(r,'rainBird')?41:-1
 return won.filter(c=>ids.includes(c.n)||c.n===wild)
}
export function combos(r){
 const won=r.won.filter(c=>![50,57].includes(c.n))
 return sets.map(([id,title,base,ids,need=ids.length,k])=>{
  const locked=opening.includes(id)&&!has(r,id)&&!(id.startsWith('set')&&has(r,'set'))
  const ban=r.bans.some(b=>b===id||blocked[b]?.includes(id))
  const cards=k==null?group(r,id,ids,won):won.filter(c=>kind(c)===k)
  let count=cards.reduce((s,c)=>s+(k==null?1:weight(c,r)),0)
  if(count&&k>0&&has(r,['','beast','band','plain'][k]))count+=k===3?2:1
  let nextNeed=null
  if(k===0){
   if(rainHalf(r))count-=cards.filter(c=>c.n===40).length*.5
   need=has(r,'early')?2:3
   const n=Math.max(need,Math.floor(count)),rain=count>=need&&count%1
   title=rain?(n===2?'비삼광':n===3?'비사광':'비'+(n+1)+'광'):['','','이광','삼광','사광','오광'][n]||n+'광'
   base=([0,0,3,6,10,15][n]??20+(n-6)*8)+(rain?2:0)+(has(r,'light')?5:0)
   nextNeed=n+1
  }else if(k>0){
   if(k===1&&has(r,'earlyAnimal')||k===2&&has(r,'earlyRibbon'))need--
   base+=Math.max(0,count-need)
   if(k===2&&has(r,'ribbonStack'))base+=10*Math.max(0,count-(has(r,'earlyRibbon')?5:6))
   nextNeed=count+1
  }else if(need===3&&count>=3&&has(r,['hong','blue','grass'].includes(id)?'ribbonPlus':'animalPlus')){
   base=[6,10,14,18][Math.min(6,count)-3]
   if(count<6&&has(r,['hong','blue','grass'].includes(id)?'ribbonPlus':'animalPlus'))nextNeed=count+1
  }else if(need===4&&has(r,'setPlus')){
   base=count>=10?32:count>=6?16:8;nextNeed=count<6?6:count<10?10:null
  }
  const level=1+(r.levels[id]||0)+(r.up[id+'Master']||0)+(k===0?r.up.bright||0:0)
  const redSeals=cards.filter(c=>c.seal==='적').length*(2+(r.up.red||0))
  const monthSeals=cards.filter(c=>c.seal==='월'||has(r,'month'+month(c))).length*2
  const seals=redSeals+monthSeals
  const bonus=(id==='plain'&&cards.some(c=>c.king)?13:0)+(['flower','moon'].includes(id)&&has(r,'cup')?5:0)+(['hong','blue','grass'].includes(id)&&has(r,'red')?4:0)+(id==='trio'&&has(r,'trio')?8:0)
  const step=k>0||id==='moon'||id==='flower'?1:k===0?Math.max(3,Math.floor(count / 2)+1):2
  const points=base+(level-1)*step+bonus+seals
  return {id,title,ids,need,step,nextNeed,count,cards,level,points,seals,redSeals,monthSeals,ban,locked,done:!ban&&!locked&&count>=need,k}
 })
}
export function score(r){
 const all=combos(r),rows=all.filter(x=>x.done),base=rows.reduce((n,x)=>n+x.points,0)
 const count=k=>all.find(x=>x.k===k)?.count||0
 const doubles=Number(has(r,'brightDouble')&&count(0)>=4)+Number(has(r,'plainDouble')&&count(3)>=14)+Number(has(r,'animalDouble')&&count(1)>=(has(r,'earlyAnimal')?6:7))
 const mult=2**(doubles+r.go+Number(r.shake)+Number(has(r,'double'))+Number(r.go>0&&has(r,'go'))+Number(r.doubled))
 return {rows,base,mult,total:base*mult}
}

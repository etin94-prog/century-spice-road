import {decks,jokers,vouchers} from './balatro-data.mjs?v=chain-1'

export const deckOrder=['red','blue','yellow','green','black','magic','nebula','ghost','abandoned','check','zodiac','painted','anaglyph','plasma','erratic']
export const stakeNames=['화이트','레드','그린','블랙','블루','퍼플','오렌지','골드']
export const challenges=[null,
 {name:'오믈렛',en:'The Omelette',rule:'달걀 5장으로 시작합니다. 블라인드 보상, 남은 핸드 수입과 이자가 없습니다.',j:Array(5).fill('egg'),ban:{voucher:['interest','interest2'],joker:['moon','rocket','gold','satellite']}},
 {name:'15분 도시',en:'15 Minute City',rule:'4부터 10까지 한 벌과 그림 카드 두 벌로 시작합니다.',j:['ride','shortcut'],eternal:true},
 {name:'부익부',en:'Rich get Richer',rule:'$100으로 시작합니다. 득점 칩은 보유 금액을 넘지 못합니다.',money:100,v:['interest','interest2']},
 {name:'칼날 위에서',en:"On a Knife’s Edge",rule:'첫 슬롯에 고정된 조커가 블라인드를 선택할 때 오른쪽 조커를 흡수합니다.',j:['dagger'],eternal:true},
 {name:'엑스레이 시야',en:'X-ray Vision',rule:'카드를 뽑을 때 1/4 확률로 뒷면이 보입니다.'},
 {name:'미친 세상',en:'Mad World',rule:'2~9만 있는 32장 덱입니다. 남은 핸드 수입과 이자가 없습니다.',j:['pareidolia','business'],negative:[0],eternal:true,ban:{boss:['plant']}},
 {name:'사치세',en:'Luxury Tax',rule:'기본 손 크기는 10입니다. 보유 $5마다 손 크기가 1 줄어듭니다.',size:10},
 {name:'영구 보존',en:'Non-Perishable',rule:'모든 조커가 영구 상태입니다. 판매하거나 파괴할 수 없습니다.',ban:{joker:['banana','ice','cav','bean','ramen','cola','seltzer','popcorn','bones','invisible','lucha'],boss:['verdant']}},
 {name:'메두사',en:'Medusa',rule:'그림 카드 12장이 돌로 바뀝니다. 블라인드를 선택할 때마다 돌이 추가됩니다.',j:['marble'],eternal:true},
 {name:'모 아니면 도',en:'Double or Nothing',rule:'모든 시작 카드에 빨강 봉인이 있습니다. 플레이한 카드는 득점 후 런이 끝날 때까지 무효입니다.'},
 {name:'배역 고정',en:'Typecast',rule:'앤티 4 보스 격파 시 보유 조커가 영구 상태가 되고 기본 조커 슬롯이 0이 됩니다.',ban:{boss:['verdant']}},
 {name:'인플레이션',en:'Inflation',rule:'상품을 하나 살 때마다 모든 상품의 가격이 $1 오릅니다.',j:['credit'],ban:{voucher:['sale','sale2']}},
 {name:'브램 포커',en:'Bram Poker',rule:'상점 일반 진열대에 조커가 나오지 않습니다. 여제와 황제를 가지고 시작합니다.',j:['vampire'],eternal:true,v:['card','card2'],items:['empress','emperor'],noShop:true},
 {name:'취급 주의',en:'Fragile',rule:'시작 덱 전부가 유리입니다. 두 네거티브 조커로 유리가 반드시 깨집니다.',j:['oops','oops'],negative:[0,1],eternal:true,ban:{tarot:['lucky','empress','hier','chariot','devil','tower','lovers'],spectral:['incant','grim','familiar'],pack:['standard'],joker:['marble','vampire','midas','certificate'],voucher:['card','card2'],tag:['standard']}},
 {name:'거석',en:'Monolith',rule:'가장 많이 낸 족보를 피하면서 계속 늘어나는 돌 카드를 활용하세요.',j:['obelisk','marble'],negative:[1],eternal:true},
 {name:'발사!',en:'Blast Off',rule:'핸드 2회, 버리기 2회, 조커 슬롯 4개로 행성을 활용하세요.',j:['constellation','rocket'],eternal:true,v:['planet','planet2'],hands:2,dis:2,slots:4,ban:{voucher:['hand','hand2'],joker:['burglar']}},
 {name:'파이브 카드 드로우',en:'Five-Card Draw',rule:'손 크기 5, 버리기 6회, 조커 슬롯 7개로 시작합니다.',j:['cardsharp','joker'],size:5,dis:6,slots:7,ban:{joker:['juggler','troubadour','bean']}},
 {name:'황금 바늘',en:'Golden Needle',rule:'$10으로 시작합니다. 핸드는 단 한 번이며 버리기 6회는 매번 $1이 듭니다.',j:['credit'],money:10,hands:1,dis:6,ban:{voucher:['hand','hand2'],joker:['burglar']}},
 {name:'잔혹함',en:'Cruelty',rule:'스몰과 빅 블라인드 보상이 없습니다. 조커 슬롯은 3개입니다.',slots:3},
 {name:'조커 없이',en:'Jokerless',rule:'조커 슬롯과 조커 획득 수단이 없습니다. 족보와 카드 강화만으로 승리하세요.',slots:0,noShop:true,ban:{tarot:['judge'],spectral:['wraith','soul'],voucher:['blank2'],pack:['buffoon'],tag:['rare','uncommon','holo','poly','negative','foil','buffoon','top'],boss:['amber','crimson','verdant']}}
]
export const rules=s=>challenges[s.challenge]||{}
export const ordinary=s=>!s.seeded&&!s.challenge
export const wins=p=>Object.keys(p.stakes).length
export const challengeLimit=p=>wins(p)<5?0:Math.min(20,5+p.cleared.length)
export const maxStake=(p,d)=>Math.min(7,(p.stakes[d]??-1)+1)
export function profile(old={}){
 if(old.progress){old.progress.awards??=[];return old.progress}
 const p={stakes:{},stickers:{},cleared:[],seen:[],unlocked:[],counts:{},notices:[],awards:[]}
 for(const [d,n] of Object.entries(old.winsByDeck||{}))if(n&&decks[d])p.stakes[d]=0
 for(const k of old.found||[])if(jokers[k]){p.seen.push('joker/'+k);if(jokerGoals[k])p.unlocked.push('joker/'+k)}
 if(wins(p)&&!p.unlocked.includes('joker/blueprint'))p.unlocked.push('joker/blueprint')
 return p
}
export function deckLock(p,d){
 if(d==='red'||d in p.stakes)return ''
 const i=deckOrder.indexOf(d),required=[0,20,50,75,100][i]
 if(i<=4)return p.seen.length>=required?'':'컬렉션 발견 '+p.seen.length+' / '+required+'종'
 if(i<=9){const base=deckOrder[i-5];return base in p.stakes?'':decks[base][0]+' 덱으로 승리'}
 const level=[1,2,3,4,6][i-10]
 return Object.values(p.stakes).some(n=>n>=level)?'':stakeNames[level]+' 이상에서 승리'
}
export const jokerGoals={
 bones:'런 5회 패배',acrobat:'핸드 200회 플레이',sock:'그림 카드 300장 플레이',swash:'조커 20장 판매',burnt:'카드 50장 판매',troubadour:'5라운드 연속 첫 핸드로 승리',
 blueprint:'런 승리',invisible:'조커를 동시에 4장까지만 보유하고 승리',wee:'18라운드 이내 승리',andy:'12라운드 이내 승리',
 x0:'원 페어 없이 승리',x1:'트리플 없이 승리',x2:'포 카드 없이 승리',x3:'스트레이트 없이 승리',x4:'플러시 없이 승리',
 showman:'앤티 4 도달',flower:'앤티 8 도달',oops:'한 핸드 1만 점',idol:'한 핸드 100만 점',stunt:'한 핸드 1억 점',
 ticket:'금 카드 5장을 함께 플레이',seeing:'클럽 7 네 장을 함께 플레이',road:'J 다섯 장을 함께 버리기',brain:'로열 플러시 버리기',chad:'하이 카드로 보스 격파',matador:'버리지 않고 첫 핸드로 보스 격파',queen:'한 라운드에 덱의 모든 하트 플레이',
 smeared:'와일드 3장 보유',glass:'유리 5장 보유',driver:'강화 카드 16장 보유',certificate:'금색 봉인이 붙은 금 카드 보유',
 rough:'다이아 30장 보유',blood:'하트 30장 보유',arrow:'스페이드 30장 보유',onyx:'클럽 30장 보유',
 cartomancer:'타로 22종 발견',astronomer:'행성 12종 발견',satellite:'$400 보유',boots:'폴리크롬 조커 2장 동시 보유',throwback:'저장된 일반 런 이어하기',
 ...Object.fromEntries(['canio','triboulet','yorick','chicot','perkeo'].map(k=>[k,'영혼으로 이 전설 조커 획득']))
}
export const voucherGoals={stock2:'상점에서 누적 $2,500 사용',sale2:'한 런에서 바우처 10장 교환',shine2:'에디션 조커 5장 동시 보유',roll2:'상점 새로고침 100회',crystal2:'아르카나 팩에서 타로 25장 사용',scope2:'천체 팩에서 행성 25장 사용',hand2:'카드 2,500장 플레이',discard2:'카드 2,500장 버리기',tarot2:'타로 50장 구매',planet2:'행성 50장 구매',interest2:'10라운드 연속 최대 이자 받기',blank2:'공백 10회 교환',card2:'플레잉 카드 20장 구매',down2:'앤티 12 도달',boss2:'블라인드 25종 발견',size2:'손 크기를 5 이하로 줄이기'}
export function lock(p,t,k){
 if(!p||p.unlocked.includes(t+'/'+k))return ''
 return (t==='joker'?jokerGoals[k]:t==='voucher'?voucherGoals[k]:'')||''
}
export function allowed(s,t,k){
 if(rules(s).ban?.[t]?.includes(k)||s.challenge===20&&t==='joker')return false
 if(t==='joker'&&jokers[k]?.[4]===3)return true
 return !!s.challenge||!lock(s.profile,t,k)
}
export function setupChallenge(s){
 const c=rules(s)
 s.money=c.money??4;s.v=[...(c.v||[])];s.items=(c.items||[]).map(k=>({t:'tarot',k}))
 s.j=(c.j||[]).map((k,i)=>({t:'joker',k,n:0,eternal:!!c.eternal,pinned:s.challenge===4,ed:c.negative?.includes(i)?'negative':null}))
 if(s.challenge===2)for(const a of s.cards)if([2,3,14].includes(a.r))a.r=({2:11,3:12,14:13})[a.r]
 if(s.challenge===6)s.cards=s.cards.filter(a=>a.r<10)
 for(const a of s.cards){
  if(s.challenge===9&&a.r>=11&&a.r<=13)a.e='stone'
  if(s.challenge===10)a.seal='red'
  if(s.challenge===14)a.e='glass'
 }
}
const countGoals={
 losses:['joker','bones',5],hands:['joker','acrobat',200],faces:['joker','sock',300],soldJ:['joker','swash',20],sold:['joker','burnt',50],single:['joker','troubadour',5],
 spent:['voucher','stock2',2500],rerolls:['voucher','roll2',100],arcana:['voucher','crystal2',25],celestial:['voucher','scope2',25],played:['voucher','hand2',2500],discarded:['voucher','discard2',2500],tarot:['voucher','tarot2',50],planet:['voucher','planet2',50],interest:['voucher','interest2',10],blank:['voucher','blank2',10],card:['voucher','card2',20]
}
export function hint(p,t,k){
 const entry=Object.entries(countGoals).find(([,a])=>a[0]===t&&a[1]===k)
 return lock(p,t,k)+(entry?' ('+(p.counts[entry[0]]||0)+' / '+entry[1][2]+')':'')
}
export function unlock(s,k,t='joker'){
 const p=s.profile
 if(!ordinary(s)||!p||!lock(p,t,k))return
 p.unlocked.push(t+'/'+k);p.notices.push((t==='joker'?jokers:vouchers)[k][0]+' 해금')
}
export function count(s,k,n=1,reset=false){
 if(!ordinary(s)||!s.profile)return
 const c=s.profile.counts;c[k]=(reset?0:c[k]||0)+n
 const goal=countGoals[k]
 if(goal&&c[k]>=goal[2])unlock(s,goal[1],goal[0])
}
export function discover(s,t,k){
 const p=s.profile,id=t+'/'+k
 if(!ordinary(s)||!p||p.seen.includes(id)||t==='card')return
 p.seen.push(id)
 if([20,50,75,100].includes(p.seen.length))p.notices.push(decks[deckOrder[1+[20,50,75,100].indexOf(p.seen.length)]][0]+' 덱 해금')
 if(t==='joker'&&jokers[k]?.[4]===3)unlock(s,k)
 const total=p.seen.filter(x=>x.startsWith(t+'/')).length
 if(t==='tarot'&&total>=22)unlock(s,'cartomancer')
 if(t==='planet'&&total>=12)unlock(s,'astronomer')
 if(t==='boss'&&total>=25)unlock(s,'boss2','voucher')
}
export function inspectRun(s,size){
 if(!s.profile)return
 if(!ordinary(s)){evaluateAwards(s);return}
 s.maxJ=Math.max(s.maxJ||0,s.j.length)
 for(const a of [...s.j,...s.items]){discover(s,a.t,a.k);if(a.ed)discover(s,'edition',a.ed)}
 for(const k of s.v)discover(s,'voucher',k)
 for(const a of s.cards){if(a.e)discover(s,'enhancement',a.e);if(a.seal)discover(s,'seal',a.seal);if(a.ed)discover(s,'edition',a.ed)}
 const n=fn=>s.cards.filter(fn).length
 for(const [i,k] of ['arrow','blood','onyx','rough'].entries())if(n(a=>a.s===i&&a.e!=='stone')>=30)unlock(s,k)
 for(const [k,ok] of Object.entries({smeared:n(a=>a.e==='wild')>=3,glass:n(a=>a.e==='glass')>=5,driver:n(a=>a.e)>=16,certificate:n(a=>a.e==='gold'&&a.seal==='gold'),boots:s.j.filter(a=>a.ed==='poly').length>=2,satellite:s.money>=400,showman:s.ante>=4,flower:s.ante>=8,oops:s.best>=1e4,idol:s.best>=1e6,stunt:s.best>=1e8}))if(ok)unlock(s,k)
 if(size<=5)unlock(s,'size2','voucher')
 if(s.ante>=12)unlock(s,'down2','voucher')
 if(s.j.filter(a=>a.ed).length>=5)unlock(s,'shine2','voucher')
 if(s.redeemed>=10)unlock(s,'sale2','voucher')
 evaluateAwards(s)
 if(s.phase==='lost'&&!s.lossRecorded){s.lossRecorded=true;count(s,'losses');if(!s.won)s.profile.streak=0}
}
export function recordWin(s){
 const p=s.profile
 if(!p||s.progressWon)return
 s.progressWon=true
 if(s.challenge){
  if(!p.cleared.includes(s.challenge)){p.cleared.push(s.challenge);p.notices.push('챌린지 완료 · '+rules(s).name)}
  return
 }
 if(!ordinary(s))return
 p.streak=(p.streak||0)+1;p.bestStreak=Math.max(p.bestStreak||0,p.streak)
 if(!s.shopRolls)award(s,21)
 if(s.round<=12)award(s,11)
 const before=deckOrder.filter(d=>deckLock(p,d))
 const old=maxStake(p,s.deck),wasOpen=challengeLimit(p)
 p.stakes[s.deck]=Math.max(p.stakes[s.deck]??-1,s.stake)
 for(const j of s.j)p.stickers[j.k]=Math.max(p.stickers[j.k]??-1,s.stake)
 for(const d of before)if(!deckLock(p,d))p.notices.push(decks[d][0]+' 덱 해금')
 if(maxStake(p,s.deck)>old)p.notices.push(stakeNames[maxStake(p,s.deck)]+' 스테이크 해금')
 if(!wasOpen&&challengeLimit(p))p.notices.push('챌린지 모드 해금')
 unlock(s,'blueprint')
 if(Math.max(s.maxJ||0,s.j.length)<=4)unlock(s,'invisible')
 if(s.round<=18)unlock(s,'wee')
 if(s.round<=12)unlock(s,'andy')
 for(const [i,h] of [1,3,7,4,5].entries())if(!s.played[h])unlock(s,'x'+i)
}
export const awards=[null,
 '앤티 4 도달','앤티 8 도달','첫 승리','레드 이상 승리','블랙 이상 승리','골드 승리',
 '카드 2,500장 플레이','카드 2,500장 버리기','$400 보유','와일드 5장으로 플러시','12라운드 이내 승리','앤티 4까지 바우처 5장 구매','한 핸드에서 유리 2장 파괴','로열 플러시 플레이','족보 레벨 10 달성',
 '한 핸드 1만 점','한 핸드 100만 점','한 핸드 1억 점','덱 20장 이하','덱 80장 이상','상점 새로고침 없이 승리','첫 챌린지 완료','모든 챌린지 완료','전설 조커 발견','모든 행성 발견','모든 타로 발견','모든 유령 발견','모든 바우처 발견','컬렉션 완성','모든 덱 골드 승리','모든 조커 골드 스티커'
]
export const totals={joker:150,tarot:22,planet:12,spectral:18,voucher:32,pack:15,boss:30,tag:24,edition:4,enhancement:8,seal:4}
export function award(s,id){
 const p=s.profile
 if(!p||(!ordinary(s)&&![22,23].includes(id)))return
 p.awards??=[]
 if(!p.awards.includes(id)){p.awards.push(id);(p.awardAt??={})[id]=Date.now();p.notices.push('업적 · '+awards[id])}
}
function evaluateAwards(s){
 const p=s.profile
 if(s.challenge){
  if(p.cleared.length)award(s,22)
  if(p.cleared.length===20)award(s,23)
  return
 }
 if(!ordinary(s))return
 const top=Math.max(-1,...Object.values(p.stakes)),found={}
 for(const id of p.seen){const t=id.split('/')[0];found[t]=(found[t]||0)+1}
 const checks={1:s.ante>=4,2:s.ante>=8,3:top>=0,4:top>=1,5:top>=3,6:top>=7,7:p.counts.played>=2500,8:p.counts.discarded>=2500,9:s.money>=400,
  12:s.ante<=4&&s.redeemed>=5,15:Math.max(...s.level)>=10,16:s.best>=1e4,17:s.best>=1e6,18:s.best>=1e8,19:s.cards.length<=20,20:s.cards.length>=80,
  24:p.seen.some(id=>id.startsWith('joker/')&&jokers[id.slice(6)]?.[4]===3),25:found.planet===12,26:found.tarot===22,27:found.spectral===18,28:found.voucher===32,
  29:Object.entries(totals).every(([t,n])=>found[t]>=n),30:deckOrder.every(d=>p.stakes[d]===7),31:Object.keys(jokers).every(k=>p.stickers[k]===7)}
 for(const [id,ok] of Object.entries(checks))if(ok)award(s,+id)
}

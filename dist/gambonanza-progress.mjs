// Counters are lifetime totals unless prefixed by game or run.
export const unlocks={
 cape:['landProtect',1,'보호 칸 투입'],idol:['secretIdol',1,'첫 대국을 마친 뒤 시작 화면의 폰 조사'],
 druid:['secretDruid',1,'보스 도감 조사'],witch:['secretWitch',1,'설정 조사'],
 mask:['secretMask',1,'3스테이지부터 상점 갱신 조사'],lavender:['secretLavender',1,'감사 명단 조사'],
 hidden:['pawnQueen',1,'폰으로 퀸 잡기'],poach:['poached',1,'함정 5칸에서 폰 잃기'],
 spy:['gameLand',5,'한 판 투입'],spring:['gameLand',5,'한 판 투입'],evolution:['sellQ',10,'퀸 판매'],
 fairy:['holyPromotion',1,'축복 8칸에서 승급'],winter:['phantomPromotion',1,'환영 폰 승급'],
 clown:['nonQueen',10,'퀸 외 승급'],medal:['promotedTake',20,'승급 기물로 포획'],
 merc:['rookKing',20,'킹 옆에 룩 이동'],banner:['protectR',10,'룩 보호'],graal:['runCards',25,'한 런 갬빗 획득'],
 spike:['takeN',20,'나이트 포획'],cowboy:['darkN',30,'나이트로 검은 칸에서 포획'],missing:['glitched',1,'메카그누스 배치 중 가려진 기물 판매'],
 apocalypse:['gameLostN',4,'한 판 나이트 손실'],pot:['takeB',10,'비숍 포획'],candle:['runSellB',5,'한 런 비숍 판매'],
 plague:['fiveB',1,'비숍 5개 배치'],exorcist:['darkB',30,'검은 칸 비숍 포획'],glutton:['take',200,'포획'],
 blade:['runBuyK',10,'한 런 킹 구매'],guard:['defend',1,'킹을 위협한 적 잡기'],sun:['promoteK',3,'킹 승급'],
 lily:['kingThree',1,'킹 옆에 아군 3개 배치'],white:['lightQ',30,'흰 칸 퀸 포획'],
 mini:['pairPR',20,'폰·룩 동시 출전 턴'],pope:['pairBQ',100,'비숍·퀸 동시 출전 턴'],
 pegasus:['pairNP',100,'나이트·승급 기물 동시 출전 턴'],anarchy:['fiveK',1,'킹 5개로 승리'],
 afk:['idle',1,'전투 중 40초간 대기'],brave:['pairPN',50,'폰·나이트 동시 출전 턴'],goddess:['threeQ',1,'예비 퀸 3개로 시작'],
 baron:['pairRK',100,'룩·킹 동시 출전 턴'],empress:['pairRN',25,'룩·나이트 동시 출전 턴'],dragon:['clear',1,'런 완료'],
 squire:['skip',50,'상대 차례 생략'],show:['luckyLand',1,'나이트 투입 시 1/4'],super:['landProtect',1,'보호 칸 투입'],
 supply:['landTile',20,'특수 칸 투입'],star:['land',30,'투입'],soul:['stage5',1,'5스테이지 진입'],
 lich:['landPhantom',10,'환영 투입'],stone:['usePhantom',10,'환영 칸 발동'],ice:['phantomTake',30,'환영 포획'],
 necro:['phantomTake',20,'환영 포획'],ouija:['vanishSeven',1,'예비 환영 7개 동시 소멸'],lantern:['sellPhantom',5,'환영 판매'],
 valhalla:['fall',20,'아군 추락'],depth:['fall',20,'아군 추락'],artemis:['trap',20,'적 속박'],bear:['trap',30,'적 속박'],
 trophy:['takeTrapped',30,'속박된 적 포획'],oldShield:['lose',5,'런 패배'],bubble:['placeProtect',30,'보호 칸 설치'],
 armor:['protect',30,'기물 보호'],bunker:['crumbleProtect',1,'붕괴 중 보호'],seraph:['runProtect',30,'한 런 보호'],
 priest:['placeBless',20,'축복 칸 설치'],miracle:['lostBless',20,'축복 기물 피포획'],pendant:['useBless',20,'축복 칸 발동'],
 bribe:['sellCard',30,'갬빗 판매'],tooth:['luckyBoss',1,'보스 승리 시 1/10'],sleep:['fullStock',1,'예비를 채워 시작'],
 axe:['crumbleTake',10,'붕괴 중 포획'],jokey:['crumble',10,'붕괴 진입'],geode:['lostGold',10,'황금 기물 손실'],
 chamber:['crumbleB',1,'비숍 4개로 붕괴 진입'],stair:['useGold',50,'황금 칸 발동'],goldSeek:['placeGold',20,'황금 칸 설치'],
 goldPay:['goldTake',15,'황금 기물 포획'],billion:['rich',1,'$300 보유'],bait:['threat',100,'위협받은 기물'],
 exchange:['sellAlchemy',1,'현자의돌 판매'],barter:['luckySale',1,'비숍 판매 시 1/20'],copycat:['sellCard',10,'갬빗 판매'],
 dealer:['sellN',10,'나이트 판매'],favor:['token',20,'토큰 구매'],rebirth:['sellB',30,'비숍 판매'],
 cave:['legendary',1,'캡슐로 전설 획득'],lucky:['capsule',20,'캡슐 사용'],yang:['maskBlack',1,'검은 가면 격파'],
 yin:['maskWhite',1,'흰 가면 격파'],choice:['waitThreat',1,'위협받을 때 대기'],patience:['freezeBoss',1,'케브 격파'],
 violet:['wait',20,'대기'],brush:['waitTiles',1,'특수 칸 20개에서 대기'],clover:['chance',3,'확률 효과 성공'],
 roooook:['lostR',20,'룩 피포획'],bullet:['poorSkip',20,'$10 미만에서 상대 차례 생략'],opening:['openP',20,'폰으로 첫 수'],
 enigma:['black',100,'검은 칸에서 행동'],savage:['fast',20,'7턴 미만 승리'],beth:['lastQ',7,'퀸으로 마지막 포획'],
 champ:['moveN',50,'나이트 이동'],nemo:['pawnOnly',20,'폰만 배치'],anna:['otherPawn',20,'다른 폰 보유 중 승급'],
 dina:['trapSkip',10,'속박으로 상대 차례 차단']
}
const byEvent={}
for(const [id,[event,count]] of Object.entries(unlocks)){
 byEvent[event]??=[]
 byEvent[event].push([id,count])
}
export function count(g,event,n=1){
 if(g.enhanced||!byEvent[event])return
 const counters=event.startsWith('game')?g.gameCounts:event.startsWith('run')?g.runCounts:g.progress.counts
 counters[event]=(counters[event]||0)+n
 for(const [id,goal] of byEvent[event]){
  if(counters[event]>=goal&&!g.progress.open.includes(id))g.progress.open.push(id)
 }
}
export const available=(progress,id)=>!unlocks[id]||progress.open.includes(id)
export function drawUnlock(g,event,denominator){
 g.unlockSeed=(Math.imul(g.unlockSeed,1664525)+1013904223)>>>0
 if(g.unlockSeed/4294967296<1/denominator)count(g,event)
}

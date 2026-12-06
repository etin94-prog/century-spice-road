import {card,plain,catalog,identity,chips,charms,specials} from './dng-cards.mjs'
import {pick,shuffle} from './dng-battle.mjs'

// Reconstructed lists, not extracted data. See GAMBLERS-LATE.md for footage,
// provisional names, inferred cards, counts, stats and pool assignments.
// A suit prefix groups ordinary ranks. @ changes a special's suit.
export const lateFoes={
 lab:['집행자 · Enforcer',12,40,50,17,'S:A,2,3,4,5,6,7,8,9,10,J chess S:K'],
 programmer:['프로그래머',9,30,50,17,'pi@H pi@C pi@S pi@D joker bean kanban glitch booster'],
 monkey:['원숭이',4,99,50,2,'N:2,2,2,2 scratch expel victim victim victim'],
 subject:['실험 대상',1,52,50,17,'D:A,2,3,4,5,6,7,8,9,10 goldCard number52 scratchoff'],
 clone:['복제 인간',6,50,50,17,'C:A,3,5,7,9,J,K D:2,4,6,8,10,Q scratchoff'],
 glucose:['과학자',11,45,50,17,'H:A,2,4,6,8,10 C:4,7 world mage master'],
 specimen:['슈퍼히어로',2,35,50,12,'S:7,8 print reverse trap radiation radiation radiation radiation radiation'],
 failed:['실패한 실험체',5,40,50,17,'S:7,8 D:21 half@S half@H box victim'],
 director:['AI',12,64,100,17,'S:A,3,4,5,7,9,10 H:A,2,4,6,8,10 D:A,2 official scratch mage ai'],
 camera:['경비원',7,40,50,17,'S:A,2,3,4,5,6,7,8,9,10,Q time hall'],
 masked:['???',6,42,50,12,'S:A,2,3,4,5,6,7,8,9,10 pi@S pi@D key rmoon fake cheese'],
 eye:['일루미나티',13,45,50,17,'S:A,2,3,4,5,6,8,9,10 H:7,13 lucky ink number52'],
 cipher:['매직 랜턴',9,45,50,17,'S:A,-2,3,5,7,9 H:-3,4,6,8,10 pi@H pi@S priest rpriest sd'],
 one:['업데이트',14,51,50,19,'C:0,1 S:0,1 D:0,1 H:0,1 memory master five four six three'],
 watchAngel:['천사',20,47,50,17,'H:A,2,4,6,8,10 S:3,5,7,9 sweep'],
 synthetic:['IT 담당자',12,37,50,17,'D:A,2,4,6,8,10 S:3,5,7,9 ai nft rules jimbo kanban'],
 planner:['감시 로봇 21호 · Cam Bot #21',5,52,50,17,'H:A,1,2,3,4,5,6,8,9,10,Q agile lucky cardio blood plus valentine'],
 chief:['빅 브라더',10,52,100,17,'H:K S:10,10,10,10,21,21 N:10 rain rain rain'],
 sloth:['대죄 · 나태',6,66,100,17,'S:A,2,3,4,5,6,7,8,9,10,J,Q,K H:3,5,7 discard'],
 pulse:['심박',3,66,100,20,'H:A,2,3,4,5,6,7,8,9,10 cardio blood'],
}
export const latePools={
 lab:{easy:['monkey','programmer','subject','regular'],hard:['specimen','glucose','failed','clone'],events:['labFlip','teleport','labRats']},
 watch:{easy:['masked','eye','regular','watchAngel'],hard:['planner','one','synthetic','cipher'],events:['interrogation','pachinko','sticker']}
}
// Translate only unplayed choices in older saves. Never rebuild a live opponent.
export const retired={labTech:'subject',analyst:'programmer',geneticist:'failed',physicist:'clone',engineer:'programmer',wiretap:'watchAngel',stalker:'planner'}
export function lateDeck(id,level){
 return lateFoes[id][5].split(' ').flatMap(token=>{
  if(token[1]===':')return token.slice(2).split(',').map(r=>plain(r,token[0]))
  const [k,s]=token.split('@'),c=card(k)
  if(!c.id)throw Error('Unknown late card '+k)
  if(s)c.s=s
  if(level>=3&&(id==='cipher'&&k==='priest'||id==='synthetic'&&k==='ai'))c.foil=true
  return c
 })
}
// One shop replaces a fork. The charm stays in the middle outside the Tavern.
export function latePath(intro,boss,shop=3){
 const path=[intro,'early','early','early','charm','late','late','late',boss]
 path[shop]='shop'
 return path
}
// Ten recorded floors, listed with timestamps in GAMBLERS-LATE.md.
// Add one observation per eligible slot so unobserved positions stay possible.
export const shopObservations={2:4,3:4,5:1,6:0,7:1}
export const shopSlots=Object.keys(shopObservations).map(Number)
export const weightedShops=shopSlots.flatMap(i=>Array(shopObservations[i]+1).fill(i))
export const rollShop=(g,sampled=true)=>pick(g,sampled?weightedShops:shopSlots)
// A declined option remains eligible. The German lab run offers two events
// on the middle hard fork. Only the first fork of each half reserves a foe.
export function forkCandidates(g,node,p=latePools[g.region]){
 const unused=k=>!g.visited.includes(k)
 const enemies=(node==='early'?p.easy:p.hard).filter(unused),events=p.events.filter(unused)
 const all=[...enemies,...events]
 const starters=g.path.slice(0,g.step).includes(node)||!enemies.length?all:enemies
 return {starters,all}
}
export function lateOptions(g,node,p){
 const {starters,all}=forkCandidates(g,node,p)
 const first=pick(g,starters)
 return shuffle(g,[first,pick(g,all.filter(k=>k!==first))])
}

export const newRecords=()=>({taken:{},removed:{},samples:{},chips:{},charms:{}})
export function recordTake(r,c,kind='taken'){
 const k=identity(c)
 r[kind][k]=(r[kind][k]||0)+1
 r.samples[k]={...c}
}
export function recordWin(r,g){
 r.chips[g.chip]=(r.chips[g.chip]||0)+1
 const originals=g.charms.map(k=>({closed:'umbrella',brokenAnkh:'ankh',deadBird:'albatross'})[k]||k)
 for(const k of new Set(originals))if(charms[k])r.charms[k]=(r.charms[k]||0)+1
}
export const prompts={taken:'대전 보상으로 가장 많이 고른 카드는?',removed:'덱에서 가장 많이 제거한 카드는?',chips:'가장 많이 우승한 고유 칩은?',charms:'가장 많이 우승한 행운의 부적은?'}
export function questions(g,r=newRecords()){
 const firstKind=Object.keys(r.removed||{}).length&&(!Object.keys(r.taken).length||pick(g,[false,true]))?'removed':'taken'
 return [firstKind,'chips','charms'].map(kind=>{
  const isCard=kind==='taken'||kind==='removed'
  const counts=r[kind],keys=[...new Set([...Object.keys(counts),...(isCard?specials:Object.keys(kind==='chips'?chips:charms))])]
  const score=k=>counts[k]||0,max=Math.max(...keys.map(score))
  const first=pick(g,keys.filter(k=>score(k)===max)),others=keys.filter(k=>k!==first)
  const lower=others.filter(k=>score(k)<max),played=lower.filter(k=>score(k)>0)
  const second=pick(g,played.length?played:lower.length?lower:others)
  return {kind,options:shuffle(g,[first,second]).map(k=>({k,count:score(k),card:isCard?(r.samples[k]||catalog[k]):undefined}))}
 })
}

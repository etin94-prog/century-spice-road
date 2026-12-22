// 구슬비 공방 엔진 검사: 화면 없이 여러 판을 끝까지 돌린다.
//   node qa/guseulbi-run.mjs [판 수]
// 낙하가 반드시 끝나는지, 같은 씨앗이 같은 결과를 내는지, 저장했다 불러도 이어지는지 확인하고
// 봇별 장날 통과율을 보여 준다(목표 금액 조정용).
import assert from 'node:assert/strict'
import * as G from '../dist/guseulbi-engine.mjs'
for(const board of Object.keys(G.BOARDS)){
 const normal=G.newRun(42,board),help=JSON.parse(JSON.stringify(G.newRun(42,board,'market','support')))
 assert.equal(G.drops(help),G.drops(normal))
 assert.equal(G.quota(help),G.quota(normal))
 for(let stage=2;stage<=G.STAGES;stage++){
  const raw=G.QUOTAS[stage-1],condition=G.quota(normal,stage)/raw
  const adjusted=board==='canal'?raw:Math.ceil(raw*.85)
  assert.equal(G.quota(help,stage),Math.ceil(adjusted*condition))
 }
}
import {GADGETS,RELICS} from '../dist/guseulbi-data.mjs'
import {frameProfile} from '../dist/guseulbi-art.mjs'

for(const [board,config] of Object.entries(G.BOARDS)){
 const {slots}=G.layout(board),profile=frameProfile(board,slots,G.W,G.BIN_Y)
 for(const {x,y} of [...slots,...(config.wheels??[])]){
  for(const line of [y-27,y,y+27]){
   const end=profile.findIndex(point=>point.y>=line)
   assert(end>0,`${board}의 장치가 틀 높이를 벗어남`)
   const a=profile[end-1],b=profile[end]
   const half=a.half+(b.half-a.half)*(line-a.y)/(b.y-a.y)
   assert(half-4>=Math.abs(x-G.W/2)+23,`${board}의 장치가 틀 너비를 벗어남`)
  }
 }
}

function rng(seed){let s=seed|0;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}

// 아무렇게나 두는 봇과, 가운데 위쪽부터 채우고 희귀한 장치를 고르는 봇.
function play(seed,board,smart,trace){
 const r=rng(seed*7919+1),run=G.newRun(seed,board),{slots}=G.layout(board)
 let guard=0
 while(run.phase!=='over'&&run.phase!=='won'){
  assert(++guard<2000,'판이 끝나지 않음')
  if(run.phase==='draft'){
   const i=smart?run.offer.reduce((best,id,j)=>GADGETS[id].rare>GADGETS[run.offer[best]].rare?j:best,0):Math.floor(r()*run.offer.length)
   assert(G.pick(run,i))
  }else if(run.phase==='place'){
   const empty=slots.filter(s=>!run.grid[s.i])
   const list=empty.length?empty:slots
   const s=smart?[...list].sort((a,b)=>Math.abs(a.x-180)+Math.abs(a.y-250)-Math.abs(b.x-180)-Math.abs(b.y-250))[0]:list[Math.floor(r()*list.length)]
   assert(G.place(run,s.i))
  }else if(run.phase==='bank'){
   assert(G.bank(run))
  }else if(run.phase==='relic'||run.phase==='condition'){
   assert(G.pick(run,Math.floor(r()*run.offer.length)))
  }else{
   const before=run.total
   const result=G.runDrop(run)
   assert(Number.isInteger(result.gain)&&result.gain>=0)
   assert.equal(run.total,before+result.gain)
   trace?.push(result.gain)
  }
 }
 return run
}

const games=Number(process.argv[2])||200

// 일반 판의 제약과 저장 복원, 기존 판과 연습판의 분기.
{
 const run=G.newRun(31,'yard')
 delete run.launch
 run.stage=2;run.earned=G.quota(run);run.phase='aim'
 const first=G.layout('yard').slots[0]
 run.grid[first.i]={id:'candle',st:{n:2}}
 const before=JSON.stringify(run),sim=G.startDrop(run,first.x)
 while(!sim.done)G.stepDrop(sim)
 assert.equal(JSON.stringify(run),before,'정산 전에 저장 데이터를 바꿈')
 const firstResult=G.endDrop(run,sim)
 assert.equal(run.phase,'bank')
 assert.equal(Object.values(firstResult.sources).reduce((a,b)=>a+b,0),firstResult.gain)
 assert(run.grid[first.i].hits>0&&run.grid[first.i].earned>0)
 const springs=run.springs,extra=JSON.parse(JSON.stringify(run))
 assert(G.bank(extra,true))
 assert.equal(extra.phase,'draft')
 assert.equal(extra.springs,springs)
 assert(G.skip(extra))
 G.runDrop(extra,first.x)
 assert.equal(extra.phase,'bank')
 assert(extra.total>run.total)
 assert(G.bank(extra))
 assert.equal(extra.last.spare,G.drops(extra)-2)
 assert(G.bank(run))
 assert.equal(run.springs,springs+G.drops(run)-1)
 assert.equal(run.phase,'condition')
 assert.equal(new Set(run.offer).size,2)
 assert(G.pick(run,0))
 const restored=JSON.parse(JSON.stringify(run))
 assert.equal(restored.phase,'relic')
 assert.equal(G.activeCondition(restored,2),null)
 assert.equal(G.activeCondition(restored,3),G.CONDITIONS[restored.pendingCondition.id])
 assert(G.pick(restored,0))
 assert.equal(restored.stage,3)
 assert.equal(G.activeCondition(restored,4),G.CONDITIONS[restored.condition.id])
 assert.equal(G.activeCondition(restored,5),null)
 const legacy=G.newRun(31,'yard')
 delete legacy.mode;delete legacy.history;delete legacy.banking;delete legacy.difficulty;delete legacy.launch
 legacy.stage=2;legacy.earned=G.quota(legacy);legacy.phase='aim'
 G.runDrop(legacy,180)
 assert.equal(legacy.phase,'relic')
 assert.equal(legacy.history.length,1)
 const practice=G.newRun(31,'canal','practice')
 assert(G.practicePick(practice,'twin'))
 assert(G.practicePick(practice,'candle'))
 assert(G.place(practice,first.i))
 const blueprint=G.practiceBlueprint(practice,first.x),shared=G.restorePractice(blueprint)
 assert.equal(G.practiceBlueprint(shared.run,shared.x),blueprint)
 assert.equal(G.restorePractice(blueprint.replace('"candle"','"constructor"')),null)
 const result=G.runDrop(practice,first.x)
 assert.deepEqual(G.runDrop(shared.run,shared.x),result)
 assert(result.balls>=2)
 assert.equal(practice.phase,'aim')
 assert(G.practicePick(practice,'twin'))
 assert.equal(G.has(practice,'twin'),false)
 const wheel=G.startDrop(practice,130)
 assert.equal(wheel.bodies.filter(o=>o.direction).length,2)
 Object.assign(wheel.balls[0],{y:211,vy:160})
 while(!wheel.done)G.stepDrop(wheel)
 assert(wheel.events.some(e=>e.k==='wheel'))
}
{
 const market=G.newRun(81,'hill'),legacy=G.newRun(81,'hill'),practice=G.newRun(81,'hill','practice')
 assert(G.skip(market));assert(G.skip(legacy))
 delete legacy.launch
 const intended=G.launchX(market)
 assert(intended>=G.W/2-27&&intended<=G.W/2+27)
 assert.equal(G.startDrop(market,30).x,intended)
 assert.equal(G.startDrop(JSON.parse(JSON.stringify(market)),300).x,intended)
 assert.equal(G.startDrop(legacy,30).x,30)
 assert.equal(G.startDrop(practice,300).x,300)
 assert(new Set(Array.from({length:6},(_,drop)=>G.launchX({...market,drop}))).size>1)
}
{
 const calm=G.newRun(5,'yard','market','calm'),busy=G.newRun(5,'yard','market','busy')
 assert.equal(G.drops(calm),6)
 assert.equal(G.quota(calm),27)
 assert.equal(calm.springs,3)
 assert.equal(G.quota(busy),48)
 assert.equal(busy.springs,1)
 const gear=G.newRun(5,'hill','market','busy','gear')
 assert.equal(gear.springs,0)
 assert.equal(Object.values(gear.grid)[0].id,'gear')
 assert.equal(new Set(gear.offer).size,3)
 assert(gear.offer.includes('gear'))
 calm.stage=8;calm.phase='aim';calm.earned=G.quota(calm)
 G.runDrop(calm,180)
 assert(G.bank(calm))
 assert.equal(calm.phase,'won')
}

// 같은 씨앗은 같은 판.
const a=[],b=[]
play(42,'yard',true,a);play(42,'yard',true,b)
assert.deepEqual(a,b,'같은 씨앗의 결과가 다름')

// 저장했다 불러도 같은 결과.
{
 const one=G.newRun(7,'hill'),two=G.newRun(7,'hill')
 for(const run of [one,two]){G.pick(run,0);G.place(run,G.layout('hill').slots[5].i)}
 const saved=JSON.parse(JSON.stringify(two))
 assert.equal(G.runDrop(one,150).gain,G.runDrop(saved,150).gain,'불러온 판의 결과가 다름')
}

// 모든 장치를 한 판에 올려도 낙하가 끝난다.
{
 const ids=Object.keys(GADGETS)
 for(const board of Object.keys(G.BOARDS)){
  const run=G.newRun(99,board),{slots}=G.layout(board)
  delete run.launch
  slots.forEach((s,i)=>{run.grid[s.i]={id:ids[i%ids.length],st:{}}})
  run.relics=Object.keys(RELICS);run.phase='aim';run.offer=[]
  for(let i=0;i<12;i++){run.phase='aim';run.drop=0;const result=G.runDrop(run,30+i*27);assert(result.gain>0)}
 }
}

for(const smart of [false,true])for(const board of Object.keys(G.BOARDS)){
 const reach=Array(G.STAGES+1).fill(0),devices={}
 for(let seed=1;seed<=games;seed++){
  const run=play(seed,board,smart)
  if(process.argv.includes('--report'))for(const cell of Object.values(run.grid)){
   const d=devices[cell.id]??={placedAtEnd:0,hits:0,income:0}
   d.placedAtEnd++;d.hits+=cell.hits??0;d.income+=cell.earned??0
  }
  const cleared=run.phase==='won'?G.STAGES:run.stage-1
  for(let s=0;s<=cleared;s++)reach[s]++
 }
 if(process.argv.includes('--report'))console.log(JSON.stringify({board,smart,devices}))
 console.log((smart?'꼼꼼 봇':'무작위 봇')+' · '+G.BOARDS[board].name+' · 장날별 통과율 '+
  reach.slice(1,G.STAGES+1).map(n=>Math.round(n/games*100)+'%').join(' '))
}
console.log('통과')

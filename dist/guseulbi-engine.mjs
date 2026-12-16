// 구슬비 공방 · 규칙과 물리.
// 화면 없이도 돌아간다(qa/guseulbi-run.mjs). 난수는 판(run.rs)에 저장되므로
// 같은 판에서 같은 자리에 떨어뜨리면 결과도 같다.
import {GADGETS,RELICS} from './guseulbi-data.mjs'

export const W=360,H=560,RB=7.5,RG=14,RP=3.5,STAGES=8,BASE_DROPS=5,BIN_Y=500,TOP_Y=26
export const QUOTAS=[35,100,280,800,2000,4500,10000,22000]
export const DIFFICULTIES={
 calm:{name:'여유 장날',desc:'목표 75% · 낙하 6번',quota:.75,drops:6,springs:3},
 support:{name:'일반판 지원',desc:'수로 제외 · 둘째 장날부터 목표 85% · 낙하 5번',quota:1,drops:BASE_DROPS,springs:2},
 normal:{name:'보통 장날',desc:'기본 목표 · 낙하 5번',quota:1,drops:BASE_DROPS,springs:2},
 busy:{name:'대목 장날',desc:'목표 135% · 태엽 1개로 시작',quota:1.35,drops:BASE_DROPS,springs:1},
}
export const STARTERS={
 basic:{name:'빈 작업대',desc:'빈 판으로 시작합니다.'},
 gear:{name:'톱니 상자',desc:'톱니바퀴 배치 · 첫 진열에 톱니바퀴 · 태엽 −1',device:'gear',partner:'gear'},
 pond:{name:'생선 바구니',desc:'생선 배치 · 첫 진열에 고양이 · 태엽 −1',device:'fish',partner:'cat'},
 tea:{name:'찻집 화로',desc:'촛불 배치 · 첫 진열에 찻물 · 태엽 −1',device:'candle',partner:'tea'},
}
export const CONDITIONS={
 rain:{name:'빗줄기',desc:'두 장날 동안 구슬의 중력이 25% 강해집니다.',gravity:1.25},
 frost:{name:'굳은 기름',desc:'두 장날 동안 못과 장치의 반동이 35% 줄어듭니다.',bounce:.65},
 levy:{name:'자리세',desc:'두 장날 동안 목표 수익이 15% 오릅니다.',quota:1.15},
 quiet:{name:'고요한 장터',desc:'두 장날 동안 빈 못은 수익을 주지 않습니다.',noPins:true},
 gate:{name:'좁은 수문',desc:'두 장날 동안 출구 보너스가 절반으로 줄어듭니다.',exit:.5},
}
const DT=1/240,GRAVITY=1100,MAX_SPEED=950,MAX_BALLS=24,MAX_SPAWN=40,MAX_AGE=25

export const SLOTS=[]
for(let row=0;row<9;row++){
 const n=row%2?5:6,x0=row%2?80:55
 for(let col=0;col<n;col++)SLOTS.push({i:SLOTS.length,row,col,x:x0+col*50,y:112+row*44})
}

export const BOARDS={
 yard:{name:'온 마당',desc:'못 50개가 빈틈없이 박힌 넓은 판. 가운데 출구가 가장 후하다.',
  has:()=>true,bins:[1,1.2,1.5,1.2,1]},
 hill:{name:'뒷산',desc:'위가 좁은 산 모양. 양쪽 끝 출구가 후하지만 구슬이 금세 빠진다.',
  has:s=>Math.abs(s.x-W/2)<=35+s.row*23,bins:[1.6,1,1.2,1,1.6]},
 glass:{name:'모래시계',desc:'허리가 잘록한 판. 구슬이 가운데로 모인다.',
  has:s=>Math.abs(s.x-W/2)<=[200,200,200,55,30,55,200,200,200][s.row],bins:[1,1.3,1.7,1.3,1]},
 canal:{name:'물레 수로',desc:'엇갈린 두 물레가 구슬을 옆으로 튕긴다. 양쪽 출구가 후하다.',
  has:s=>!((s.row===3&&s.col===1)||(s.row===5&&s.col===3)),bins:[1.5,1.3,1,1.3,1.5],
  wheels:[{x:130,y:244,r:23,direction:1},{x:230,y:332,r:23,direction:-1}]}
}
const layouts={}
// 판에 있는 칸과, 칸마다 맞닿은 칸(같은 줄 양옆과 대각선).
export function layout(id){
 if(layouts[id])return layouts[id]
 const slots=SLOTS.filter(BOARDS[id].has),near={}
 for(const a of slots)near[a.i]=slots.filter(b=>a!==b&&Math.hypot(a.x-b.x,a.y-b.y)<58).map(b=>b.i)
 return layouts[id]={slots,near}
}

function random(o){
 let t=o.rs=(o.rs+0x6D2B79F5)|0
 t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61)
 return((t^t>>>14)>>>0)/4294967296
}
export const has=(run,id)=>run.relics.includes(id)
export const difficulty=run=>DIFFICULTIES[run.difficulty]??DIFFICULTIES.normal
export function launchX(run){
 if(run.launch!=='auto')return null
 const lane={rs:run.seed^Math.imul(run.stage,0x9e3779b1)^Math.imul(run.drop+1,0x85ebca6b)}
 const spread=run.board==='hill'?27:50
 return W/2+Math.round((random(lane)*2-1)*spread)
}
export const drops=run=>difficulty(run).drops+(has(run,'pouch')?1:0)
export function quota(run,stage=run.stage){
 const support=run.difficulty==='support'&&run.board!=='canal'&&stage>1
 const base=QUOTAS[stage-1]
 const goal=support?Math.ceil(base*.85):base
 return Math.ceil(goal*difficulty(run).quota*(activeCondition(run,stage)?.quota??1))
}
export function activeCondition(run,stage=run.stage){
 const condition=stage>run.stage&&run.pendingCondition?run.pendingCondition:run.condition
 return stage<=condition?.until&&stage>condition.until-2?CONDITIONS[condition.id]:null
}

export function newRun(seed,board='yard',mode='market',level='normal',starter='basic'){
 const run={v:1,seed,rs:seed|0,board,stage:1,drop:0,earned:0,total:0,grid:{},relics:[],
  phase:'draft',offer:[],hand:null,ledger:{},best:0,last:null,mode,history:[],difficulty:level,banking:mode==='market'}
 run.springs=difficulty(run).springs
 if(mode==='practice'){run.phase='aim';return run}
 if(mode==='market')run.launch='auto'
 offerGadgets(run)
 const kit=STARTERS[starter]
 if(kit?.device){
  const [first]=layout(board).slots
  const slot=layout(board).slots.filter(s=>s.row===first.row)
   .reduce((best,s)=>Math.abs(s.x-W/2)<Math.abs(best.x-W/2)?s:best,first)
  run.grid[slot.i]={id:kit.device,st:{}}
  run.springs--
  if(!run.offer.includes(kit.partner))run.offer[run.offer.length-1]=kit.partner
  run.starter=starter
 }
 return run
}

export function practiceBlueprint(run,x){
 const cells=Object.entries(run.grid).map(([slot,cell])=>[Number(slot),cell.id])
 return JSON.stringify([1,run.board,run.seed,x,cells,run.relics])
}

export function restorePractice(code){
 if(typeof code!=='string'||code.length>2200)return null
 let data
 try{data=JSON.parse(code)}catch{return null}
 if(!Array.isArray(data)||data.length!==6)return null
 const [version,board,seed,x,cells,relics]=data
 if(version!==1||typeof board!=='string'||!Object.hasOwn(BOARDS,board)||!Number.isInteger(seed)||seed!==(seed|0)||
  !Number.isFinite(x)||x<RB+2||x>W-RB-2||!Array.isArray(cells)||!Array.isArray(relics))return null
 const {near,slots}=layout(board)
 if(cells.length>slots.length||relics.length>Object.keys(RELICS).length||new Set(relics).size!==relics.length||
  relics.some(id=>typeof id!=='string'||!Object.hasOwn(RELICS,id)))return null
 const run=newRun(seed,board,'practice')
 for(const cell of cells){
  if(!Array.isArray(cell)||cell.length!==2)return null
  const [slot,id]=cell
  if(!Number.isInteger(slot)||!Object.hasOwn(near,slot)||Object.hasOwn(run.grid,slot)||
   typeof id!=='string'||!Object.hasOwn(GADGETS,id))return null
  run.grid[slot]={id,st:{}}
 }
 run.relics=relics
 return {run,x}
}

export function practicePick(run,id){
 if(run.mode!=='practice'||run.phase!=='aim')return false
 if(Object.hasOwn(RELICS,id)){
  run.relics=has(run,id)?run.relics.filter(relic=>relic!==id):[...run.relics,id]
  return true
 }
 if(!Object.hasOwn(GADGETS,id))return false
 run.hand=id;run.phase='place';return true
}

function offerGadgets(run){
 const size=has(run,'shelf')?4:3,common=Math.max(30,64-run.stage*4),epic=6+run.stage*2,offer=[]
 while(offer.length<size){
  const roll=random(run)*100,rare=roll<common?1:roll<100-epic?2:3
  const pool=Object.keys(GADGETS).filter(id=>GADGETS[id].rare===rare&&!offer.includes(id))
  if(pool.length)offer.push(pool[Math.floor(random(run)*pool.length)])
 }
 run.offer=offer;run.hand=null;run.phase='draft'
}
function offerRelics(run){
 const pool=Object.keys(RELICS).filter(id=>!has(run,id)),offer=[]
 while(offer.length<3&&pool.length)offer.push(pool.splice(Math.floor(random(run)*pool.length),1)[0])
 run.offer=offer;run.phase='relic'
}
function nextStage(run){
 run.stage++;run.drop=0;run.earned=0
 if(run.pendingCondition){run.condition=run.pendingCondition;delete run.pendingCondition}
 if(has(run,'winder'))run.springs+=2
 for(const cell of Object.values(run.grid))GADGETS[cell.id].stage?.(cell)
 offerGadgets(run)
}

// 고르기 단계의 행동들. 성공하면 true.
export function pick(run,index){
 const id=run.offer[index]
 if(!id)return false
 if(run.phase==='draft'){run.hand=id;run.phase='place';return true}
 if(run.phase==='condition'){
  run.pendingCondition={id,until:run.stage+2}
  offerRelics(run)
  return true
 }
 if(run.phase!=='relic')return false
 run.relics.push(id);nextStage(run)
 return true
}
export function unpick(run){
 if(run.phase!=='place')return false
 run.hand=null;run.phase=run.mode==='practice'?'aim':'draft';return true
}
export function reroll(run){
 if(run.phase!=='draft'||run.springs<1)return false
 run.springs--;offerGadgets(run);return true
}
export function skip(run){
 if(run.phase!=='draft')return false
 run.springs++;run.offer=[];run.phase='aim';return true
}
export function place(run,slot){
 if(run.phase!=='place'||!layout(run.board).near[slot])return false
 run.grid[slot]={id:run.hand,st:{}}
 run.hand=null;run.offer=[];run.phase='aim'
 return true
}
const idle=run=>run.phase==='aim'||run.phase==='draft'
export function move(run,from,to){
 if(!idle(run)||(run.mode!=='practice'&&run.springs<1)||!run.grid[from]||run.grid[to]||!layout(run.board).near[to])return false
 if(run.mode!=='practice')run.springs--
 run.grid[to]=run.grid[from];delete run.grid[from]
 return true
}
export function scrap(run,slot){
 if(!idle(run)||!run.grid[slot])return false
 delete run.grid[slot];return true
}

// 낙하 한 번. stepDrop을 sim.done이 될 때까지 부르고 endDrop으로 정산한다.
export function startDrop(run,x){
 if(run.phase!=='aim')return null
 x=launchX(run)??(Number.isFinite(x)?x:W/2)
 const {slots,near}=layout(run.board),bins=BOARDS[run.board].bins
 const condition=activeCondition(run)
 const sim={run,rs:run.rs,t:0,balls:[],events:[],gain:0,spawned:0,done:false,ledger:{},gs:[],bodies:[],quiet:false,
  hits:0,final:run.mode==='practice'||run.drop===drops(run)-1,x:Math.max(RB+2,Math.min(W-RB-2,x))}
 const at={}
 for(const s of slots){
  const cell=run.grid[s.i]
  const g=cell?{slot:s.i,row:s.row,x:s.x,y:s.y,id:cell.id,def:GADGETS[cell.id],st:{...cell.st},d:{hits:0,used:0,earned:0}}:null
  if(g){sim.gs.push(g);at[s.i]=g}
  sim.bodies.push({x:s.x,y:s.y,r:g?RG:RP,g,key:s.i})
 }
 for(const [i,wheel] of (BOARDS[run.board].wheels??[]).entries()){
  sim.bodies.push({...wheel,key:'wheel'+i})
 }
 for(let k=1;k<bins.length;k++)for(let j=0;j<3;j++)sim.bodies.push({x:k*W/bins.length,y:BIN_Y+4+j*14,r:4,bin:true,key:'b'+k+j})
 const tagBonus={},mult=1+(has(run,'heavy')?.5:0),finale=sim.final&&has(run,'finale')?2:1
 for(const id of run.relics)if(RELICS[id].tag)tagBonus[RELICS[id].tag]=1.6
 const note=e=>{if(!sim.quiet)sim.events.push(e)}
 let source=null
 const E=sim.E={
  rng:()=>random(sim),
  gain:()=>sim.gain,
  near:g=>near[g.slot].map(i=>at[i]).filter(Boolean),
  emptyNear:g=>near[g.slot].filter(i=>!at[i]).length,
  row:g=>sim.gs.filter(o=>o.row===g.row&&o!==g),
  // raw: 배수 없이 그대로 지급(왕관의 덤처럼 이미 계산된 돈).
  earn(g,base,b,raw){
   let m=1
   if(!raw){
    m=finale
    if(b){m*=b.mult;if(b.lens&&g&&g.id!=='lens'){m*=3;b.lens=false}}
    if(g){
     m*=tagBonus[g.def.tag]||1
     if(g.def.tag==='metal')m*=2**Math.min(3,E.near(g).filter(o=>o.def.forge).length)
    }
   }
   const amount=Math.max(1,Math.round(base*m)),key=g?g.id:b&&!raw?'pin':'etc'
   sim.gain+=amount;sim.ledger[key]=(sim.ledger[key]||0)+amount
   if(g)g.d.earned+=amount
   if(b)b.earned+=amount
   note({k:'earn',x:g?g.x:b?b.x:W/2,y:g?g.y:b?b.y:TOP_Y,a:amount,slot:g?.slot,m})
   return amount
  },
  spawn(x,y,vx,vy,from){
   if(sim.balls.length>=MAX_BALLS||sim.spawned>=MAX_SPAWN)return null
   sim.spawned++
   const b={id:sim.spawned,x:Math.max(RB+1,Math.min(W-RB-1,x)),y,vx,vy,r:RB,mult:from?from.mult:mult,earned:0,last:{},age:0,slow:0,
    frost:0,frostBy:null,heat:from?from.heat:0,gold:from?from.gold:0,lens:false,held:null,first:true}
   sim.balls.push(b);note({k:'spawn',x:b.x,y:b.y})
   return b
  },
  split:b=>E.spawn(b.x,b.y,-b.vx*.8-(b.vx>=0?90:-90),Math.min(b.vy,-120),b),
  top(b){b.x=RB+10+E.rng()*(W-2*RB-20);b.y=TOP_Y;b.vx=0;b.vy=0;b.last={};note({k:'warp',x:b.x,y:b.y})},
  hold(b,g){b.held={g,t:.8,beat:0};b.vx=b.vy=0},
  blast(g,radius,force){
   for(const b of sim.balls){
    const dx=b.x-g.x,dy=b.y-g.y,d=Math.hypot(dx,dy)||1
    if(d<radius&&!b.held){b.vx=dx/d*force;b.vy=dy/d*force-120}
   }
   note({k:'blast',x:g.x,y:g.y})
  },
  fire(g,b,depth=0){
   if(depth>2)return
   sim.hits++
   g.d.hits++
   if(!sim.quiet)note({k:'hit',slot:g.slot,x:g.x,y:g.y,depth,from:depth&&source?{x:source.x,y:source.y}:null})
   const parent=source
   source=g
   g.def.hit(E,g,b,depth)
   for(const o of E.near(g))o.def.beside?.(E,o,g)
   source=parent
  }
 }
 sim.magnets=sim.gs.filter(g=>g.def.pull)
 sim.gravity=GRAVITY*(has(run,'feather')?.75:1)*(condition?.gravity??1)
 sim.bounce=condition?.bounce??1
 sim.exitBonus=(has(run,'jackpot')?2:1)*(condition?.exit??1)
 sim.pin=condition?.noPins?0:has(run,'pins')?3:1
 E.spawn(sim.x,TOP_Y,0,0)
 if(has(run,'twin'))E.spawn(sim.x+(sim.x<W/2?22:-22),TOP_Y,0,0)
 for(const g of sim.gs)g.def.start?.(E,g)
 return sim
}

function touch(sim,b,body){
 const E=sim.E,run=sim.run
 if(b.frost>0){b.frost--;const by=sim.gs.find(g=>g.slot===b.frostBy);E.earn(by||null,3,b)}
 if(body.g){
  if(b.first){b.first=false;if(has(run,'hello'))E.earn(null,15,b,true)}
  E.fire(body.g,b,0)
 }else if(!body.bin){
  if(sim.pin)E.earn(null,sim.pin,b)
  if(!sim.quiet)sim.events.push({k:'pin',x:body.x,y:body.y})
 }
}

export function stepDrop(sim){
 if(sim.done)return
 const E=sim.E,bins=BOARDS[sim.run.board].bins
 sim.t+=DT
 for(const g of sim.gs)g.def.tick?.(E,g,DT)
 for(let k=sim.balls.length-1;k>=0;k--){
  const b=sim.balls[k]
  b.age+=DT
  if(b.held){
   const h=b.held,g=h.g
   h.t-=DT;h.beat+=DT
   b.x=g.x+Math.cos(sim.t*16)*9;b.y=g.y+Math.sin(sim.t*16)*9
   if(h.beat>=.2){h.beat-=.2;E.earn(g,3,b)}
   if(h.t<=0){b.held=null;b.x=g.x;b.y=g.y+RG+b.r+1;b.vx=(E.rng()-.5)*180;b.vy=140;b.last[g.slot]=sim.t+.6}
   continue
  }
  for(const m of sim.magnets){
   const dx=m.x-b.x,dy=m.y-b.y,d=Math.hypot(dx,dy)
   if(d<92&&d>1){const f=560*(1-d/92)*DT;b.vx+=dx/d*f;b.vy+=dy/d*f}
  }
  b.vy+=sim.gravity*DT
  const speed=Math.hypot(b.vx,b.vy)
  if(speed>MAX_SPEED){b.vx*=MAX_SPEED/speed;b.vy*=MAX_SPEED/speed}
  b.x+=b.vx*DT;b.y+=b.vy*DT
  if(b.x<b.r||b.x>W-b.r){
   const hard=Math.abs(b.vx)>40
   b.x=b.x<b.r?b.r:W-b.r;b.vx=-b.vx*.6
   if(hard){if(has(sim.run,'wall'))E.earn(null,2,b);if(!sim.quiet)sim.events.push({k:'wall',x:b.x,y:b.y})}
  }
  if(b.y<b.r){b.y=b.r;b.vy=Math.abs(b.vy)*.5}
  for(const body of sim.bodies){
   const dx=b.x-body.x,dy=b.y-body.y,rr=body.r+b.r
   if(dx>rr||dx<-rr||dy>rr||dy<-rr)continue
   const g=body.g
   if(g&&g.def.solid&&!g.def.solid(g))continue
   const d2=dx*dx+dy*dy
   if(d2>=rr*rr)continue
   const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d,vn=b.vx*nx+b.vy*ny
   b.x=body.x+nx*rr;b.y=body.y+ny*rr
   if(vn>=0)continue
   const bounce=(g?.62:.5)*sim.bounce
   b.vx-=(1+bounce)*vn*nx;b.vy-=(1+bounce)*vn*ny
   b.vx+=(E.rng()-.5)*16
   if(vn>-24||sim.t-(b.last[body.key]??-1)<.14)continue
   b.last[body.key]=sim.t
   if(g?.def.kick){const out=Math.max(g.def.kick,Math.hypot(b.vx,b.vy));b.vx=nx*out;b.vy=ny*out-70}
   if(g?.def.fling){b.vx=(b.x<W/2?1:-1)*(170+E.rng()*130);b.vy=-270}
   if(body.direction){
    b.vx=body.direction*365;b.vy=Math.min(b.vy,-110)
    if(!sim.quiet)sim.events.push({k:'wheel',x:body.x,y:body.y})
   }else touch(sim,b,body)
   if(b.held)break
  }
  if(b.held)continue
  // 멈춘 구슬은 톡 쳐 주고, 너무 오래 도는 구슬은 거둔다.
  b.slow=Math.hypot(b.vx,b.vy)<16?b.slow+DT:0
  if(b.slow>1){b.slow=0;b.vx=(E.rng()-.5)*260;b.vy=-170}
  if(b.y>H+b.r||b.age>MAX_AGE){
   sim.balls.splice(k,1)
   if(b.y>H){
    const bin=Math.max(0,Math.min(bins.length-1,Math.floor(b.x/(W/bins.length))))
    const extra=Math.round(b.earned*(bins[bin]-1)*sim.exitBonus)
    if(extra>0){sim.gain+=extra;sim.ledger.bin=(sim.ledger.bin||0)+extra}
    if(!sim.quiet)sim.events.push({k:'exit',x:b.x,y:H-16,a:extra,bin})
   }
  }
 }
 if(!sim.balls.length)sim.done=true
}

function clearStage(run){
 const result=run.last
 result.cleared=true;result.spare=drops(run)-run.drop
 run.springs+=result.spare
 if(run.stage>=STAGES)run.phase='won'
 else if(run.mode==='market'&&run.stage%2===0){
  const ids=Object.keys(CONDITIONS).filter(id=>id!==run.condition?.id)
  run.offer=[0,1].map(()=>ids.splice(Math.floor(random(run)*ids.length),1)[0])
  run.phase='condition'
 }else offerRelics(run)
}

export function bank(run,keepPlaying=false){
 if(run.phase!=='bank')return false
 if(keepPlaying)offerGadgets(run)
 else clearStage(run)
 return true
}

export function endDrop(run,sim){
 const reachedBefore=run.earned>=quota(run)
 for(const g of sim.gs)if(g.def.end&&g.id!=='crown')g.def.end(sim.E,g)
 for(const g of sim.gs)if(g.id==='crown')g.def.end(sim.E,g)
 for(const g of sim.gs){
  const cell=run.grid[g.slot]
  cell.st=g.st
  cell.hits=(cell.hits??0)+g.d.hits
  cell.earned=(cell.earned??0)+g.d.earned
 }
 run.rs=sim.rs
 for(const [key,amount] of Object.entries(sim.ledger))run.ledger[key]=(run.ledger[key]||0)+amount
 run.drop++;run.earned+=sim.gain;run.total+=sim.gain;run.best=Math.max(run.best,sim.gain)
 const result=run.last={gain:sim.gain,cleared:false,spare:0,hits:sim.hits,balls:sim.spawned,sources:sim.ledger}
 run.history=[...(run.history??[]),{stage:run.stage,drop:run.drop,gain:sim.gain}].slice(-6)
 if(run.mode==='practice')run.phase='aim'
 else if(run.earned>=quota(run)){
  result.targetReached=!reachedBefore
  if(run.banking&&run.drop<drops(run)){run.phase='bank';run.offer=[]}
  else clearStage(run)
 }else if(run.drop>=drops(run))run.phase='over'
 else offerGadgets(run)
 return result
}

// 화면 없이 낙하를 끝까지 돌린다.
export function runDrop(run,x){
 const sim=startDrop(run,x)
 sim.quiet=true
 while(!sim.done)stepDrop(sim)
 return endDrop(run,sim)
}

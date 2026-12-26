// Matched training and holdout seeds. Run one game at a time. No production saves.
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {writeFileSync,mkdirSync} from 'node:fs'
import {rewardByRound} from '../dist/gambonanza-balance.mjs'
const dir=new URL('../.rogue-qa/',import.meta.url)
mkdirSync(dir,{recursive:true})
const games={}
function register(id,count,names,fn){games[id]={count,names,fn}}
function result(progress,win,reward,reason){
 assert(Number.isFinite(progress)&&Number.isFinite(reward))
 return {progress,win:+!!win,reward,reason:win?'clear':String(reason)}
}
const gamb=await import('./gambonanza-p3.mjs')
register('gambonanza',32,['reserve','gambit','mixed','reserve+','mixed+'],(seed,name,inspect)=>{
 const old=rewardByRound.slice()
 try{
  if(name.endsWith('+'))for(let i=1;i<old.length;i++)rewardByRound[i]++
  const x=gamb.play(seed,name.replace('+',''),1500,inspect)
  assert(['clear','lost'].includes(x.phase)&&!x.m.captureMismatch,seed+' '+name)
  return result(x.won,x.phase==='clear',x.m.prize,x.reason)
 }finally{rewardByRound.splice(0,old.length,...old)}
})
const peg=await import('./guseulbi-p3.mjs')
for(const board of ['yard','hill','glass','canal'])register(board,64,['centre','build','thrift','centre+','build+'],(seed,name,inspect)=>{
 const level=name.endsWith('+')?'support':'normal'
 const x=peg.play(seed,board,{...peg.policies[name.replace('+','')],level,inspect})
 return result(x.cleared,x.won,x.total,x.cleared+1)
})
const story=await import('./ins-p3.mjs')
register('ins',12,['direct','guard','direct+','guard+'],(seed,name,inspect)=>{
 const x=story.run(seed,{lane:name.replace('+',''),supplies:true,comeback:name.endsWith('+'),cap:36000,inspect})
 assert(x.end)
 return {...result(-x.runs,x.runs<=20,x.battles,x.lives.at(-1)?.act),ending:x.end,losses:x.losses}
})
const land=await import('./landlord-p3.mjs')
register('landlord',80,['immediate','growth','consume','bridge'],(seed,draft,inspect)=>{
 const x=land.play(1,seed,{draft,inspect})
 return result(x.paid,x.won,x.stats.income,x.paid+1)
})
const hana=await import('./rh-p3.mjs')
register('rh',150,['value','set','sure','value+','set+','sure+'],(seed,name,inspect)=>{
 const x=hana.simulate(seed,{bias:name.startsWith('value')?'value':'set',go:name.startsWith('sure')?'sure':'stop',spring:name.endsWith('+'),assist:true,inspect})
 return result(x.win?12:x.round-1,x.win,x.gold,x.cause)
})
const pit=(await import('./cloverpit-p3.cjs')).default
register('cloverpit',160,['saving','charms','picked','saving+','charms+','picked+'],(seed,name,inspect)=>{
 const x=pit.play(seed,{...pit.policies[name.replace('+','')],assist:true,second:name.endsWith('+'),inspect})
 const paid=x.deadlines.filter(d=>d.end==='paid').length
 return result(paid,paid>=3,x.spins,x.end||x.deadlines.at(-1)?.end)
})
const dng=await import('./dng-p3.mjs')
register('dng',120,['fixed','pressure','guarded','stand15'],(seed,name,inspect)=>{
 const x=dng.play(seed,name==='stand15'?{standAt:15,inspect}:{policy:name,inspect})
 return result(x.foes,x.result==='won',x.loss.bust,x.finish)
})
const poker=await import('./balatro-p3.mjs')
poker.policies.soft={...poker.policies.economy,floor:10}
poker.policies.hybrid={...poker.policies.soft,planets:true,discard:true}
register('balatro',80,['economy','soft','joker','hands','hybrid'],(seed,name,inspect)=>{
 const {s,m}=poker.play('PLUS'+seed,name,inspect)
 assert(['won','lost'].includes(s.phase))
 return result(s.round,s.phase==='won',m.interest,s.ante)
})
const chess=await import('./passant-p3.mjs')
for(const level of [1,2])register('passant'+level,6,['mate','score','badges'],(seed,name,inspect)=>{
 const x=chess.play(seed,name,[],15,level,inspect)
 assert(x.phase!=='open'&&x.result!=='미완료',[seed,name,x.result].join('/'))
 return {...result(x.wins,x.phase==='win',x.m.spent,x.result),draws:x.m.draws}
})
// Coarse public progression only. Never include seeds or a future draw.
function observation(id,g){
 switch(id){
  case 'gambonanza':return [g.game,g.phase,g.cash,g.cards.length]
  case 'ins':return [g.act,g.zone,g.screen,g.deck.length]
  case 'landlord':return [g.paid,g.phase,g.cash,g.bag.length]
  case 'rh':return [g.round,g.phase,g.gold,g.go]
  case 'cloverpit':return [g.day,g.spins,String(g.cash),String(g.bank)]
  case 'dng':return [g.depth,g.phase,g.won,g.b?.sides[0].hp]
  case 'balatro':return [g.ante,g.phase,g.money,g.j.length]
  case 'passant1':case 'passant2':return [g.wins,g.money,g.army.length,g.badges.length]
  default:return [g.stage,g.phase,g.total,g.springs]
 }
}
// QA-only options. --first=9101 picks a fresh, non-overlapping seed block; --out writes elsewhere,
// so the archived 3101/4101 results are never overwritten. --count and --names narrow a run.
const opt=k=>process.argv.find(a=>a.startsWith('--'+k+'='))?.slice(k.length+3)
// 블랙잭 던전: 3101..3220 overlaps the qa/dng-p3.mjs holdout (2049..4096); use --first=5001,6001 for new claims.
const firsts=opt('first')?opt('first').split(',').map(Number):[3101,4101]
const outDir=opt('out')?new URL(opt('out').replace(/\/?$/,'/'),new URL('../',import.meta.url)):dir
mkdirSync(outDir,{recursive:true})
const requested=process.argv.slice(2).filter(a=>!a.startsWith('--'))
for(const id of requested.length?requested:Object.keys(games)){
 const {fn}=games[id],count=+(opt('count')||games[id].count),rows=[]
 const names=opt('names')?opt('names').split(',').filter(n=>games[id].names.includes(n)):games[id].names
 assert(firsts.every(Number.isInteger)&&names.length&&count>0)
 for(const first of firsts){
  for(const name of names){
   const a=[]
   for(let seed=first;seed<first+count;seed++){
    const hash=createHash('sha256')
    let observations=0
    const x=fn(seed,name,g=>{
     observations++
     hash.update(JSON.stringify(observation(id,g))+'\n')
    })
    assert(observations)
    x.path=hash.digest('hex')
    x.observations=observations
    a.push(x);rows.push({id,first,seed,name,...x})
   }
   console.log(id,first,name,count,...['progress','win','reward'].map(k=>a.reduce((s,x)=>s+x[k],0)))
  }
 }
 writeFileSync(new URL('plus-'+id+'.json',outDir),JSON.stringify(rows))
}

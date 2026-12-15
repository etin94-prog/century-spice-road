// P3: node qa/rogue-bots.mjs [--out=...] [--scale=1] [game ...]
// P5: node qa/rogue-bots.mjs --report [same options]. Single worker; never writes to production saves.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {setTimeout as sleep} from 'node:timers/promises'
const here=path.dirname(fileURLToPath(import.meta.url)),args=process.argv.slice(2)
const opt=(k,d)=>args.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]??d
const dir=path.resolve(opt('out',path.join(here,'../.rogue-qa'))),scale=Number(opt('scale',1))
assert(Number.isSafeInteger(scale)&&scale>0)
fs.mkdirSync(dir,{recursive:true})
const names=args.filter(a=>!a.startsWith('--'))
// B3 rule of thumb, B4 risk/reward, B5 conserve resources, B6 synergy or board-aware.
// Paired seed blocks, small fixed sample for expensive full campaigns.
const plans={
 rh:[10,'value/stop','mixed/long','set/stop','set/sure'],
 dng:[8,'stand17','stand19','stand15','guarded'],
 cloverpit:[25,'charms','tickets','saving','picked'],
 landlord:[6,'immediate','consume','keepAll','growth'],
 guseulbi:[4,'centre','build','thrift','chain'],
 balatro:[2,'anyJoker','joker','economy','hands'],
 gambonanza:[2,'capture','gambit','avoid','reserve'],
 passant:[1,'material','mate','score','check'],
 ins:[1,'direct','direct+bag','guard','guard+bag']
}
const full=args.includes('--full')
// Number of unique initial states per game, each evaluated with four policies
// and, where applicable, both assist settings. Round up to whole matched pairs.
const totals={rh:375,dng:750,cloverpit:375,landlord:500,guseulbi:500,balatro:500,gambonanza:250,passant:125,ins:38}
assert(!full||scale===1)
assert(args.every(a=>!a.startsWith('--')||/^--(full|report|out=.+|scale=\d+)$/.test(a)), 'unknown flag')
const assists=['ins','cloverpit','rh']
const ids=names.length?names:Object.keys(plans)
assert(ids.every(k=>Object.hasOwn(plans,k))&&new Set(ids).size===ids.length)
async function run(id,api,seed,strategy,assist){
 const play=api.play
 switch(id){
 case 'rh':{
  const [bias,go]=strategy.split('/'),x=api.simulate(seed,{bias,go,assist})
  return [x.win,x.round,x.cause,x.round>3,x.gold]}
 case 'dng':{
  const x=play(seed,strategy==='guarded'?{policy:'guarded'}:{standAt:+strategy.slice(5)})
  return [x.result==='won',x.depth,x.finish,x.depth>1,x.foes]}
 case 'cloverpit':{
  const x=play(seed,{...api.policies[strategy],assist}),paid=x.deadlines.filter(d=>d.end==='paid').length
  return [paid>=1,paid,x.deadlines.at(-1).end,paid>=2,x.spins]}
 case 'landlord':{
  const x=play(1,seed,strategy==='keepAll'?{prune:false}:{draft:strategy})
  return [x.won,x.paid,x.g.phase,x.paid>=6,x.turn]}
 case 'guseulbi':{
  const board=['hill','canal','yard','glass'][(seed-1)%4],x=play(seed,board,api.policies[strategy])
  return [x.won,x.cleared,board+'/'+x.run.phase,x.cleared>0,x.total]}
 case 'balatro':{
  const {s}=play('P3A'+seed,strategy)
  assert(['won','lost'].includes(s.phase))
  return [s.phase==='won',s.ante,s.phase,s.ante>2,s.best]}
 case 'gambonanza':{
  const x=play(seed,strategy)
  assert(['clear','lost'].includes(x.phase)&&!x.m.captureMismatch)
  return [x.phase==='clear',x.won,x.reason||x.phase,x.won>=5,x.actions]}
 case 'passant':{
  const x=play(seed,strategy)
  assert(x.phase!=='open'&&x.result!=='미완료')
  return [x.phase==='win',x.wins,x.result||x.phase,x.wins>=6,x.m.ownLost]}
 case 'ins':{
  const x=api.run(seed,{lane:strategy.split('+')[0],supplies:strategy.includes('+'),extraSquirrel:assist,cap:24000,recordLimit:true})
  return [x.end,x.runs,!x.end?'limit/'+x.act+'/'+x.screen:x.steps>6000?'extended':'ending',x.end&&x.runs<=20,x.losses,x.steps]}
 }
}
const hash=createHash('sha256')
for(const folder of [here,path.join(here,'../dist')])for(const f of fs.readdirSync(folder).sort()){
 if(folder===here?!/(-p3\.|^rogue-bots\.mjs)/.test(f):!/^(rh-|ins-|balatro|landlord|passant|gambonanza|cloverpit|dng-|guseulbi).*\.m?js$/.test(f))continue
 hash.update(f).update(fs.readFileSync(path.join(folder,f)))
}
const version=hash.digest('hex').slice(0,16)
const report=args.includes('--report')
const data=[]
for(const id of ids){
 const [n,...variants]=plans[id],file=path.join(dir,id+'-'+version+'.jsonl')
 const cache=new Map()
 if(fs.existsSync(file)){
  const lines=fs.readFileSync(file,'utf8').split('\n')
  if(lines.pop())fs.truncateSync(file,Buffer.byteLength(lines.join('\n')+(lines.length?'\n':'')))
  for(const line of lines){const row=JSON.parse(line);cache.set(row.key,row)}
 }
 const api=report?null:await import('./'+id+'-p3.'+(id==='cloverpit'?'cjs':'mjs')).then(m=>m.default??m)
 const start=Date.now()
 const count=full?totals[id]:n*scale*2
 assert(count<=(id==='ins'?118:2000),'seed blocks must not overlap')
 for(const block of [0,1])for(let i=0;i<(block?Math.floor(count/2):Math.ceil(count/2));i++){
  const seed=(id==='ins'?(block?101:42):block?1001:1)+i
  for(const [j,strategy] of variants.entries())for(const assist of assists.includes(id)?[false,true]:[false]){
   const bot='B'+(j+3),key=[block,seed,bot,+assist].join('/')
   let row=cache.get(key)
   if(!row){
    assert(!report,'missing P3 run '+id+' '+key)
    let result
    try{result=await run(id,api,seed,strategy,assist)}catch(e){console.error(id,key,strategy);throw e}
    const [success,progress,reason,milestone,metric,steps]=result
    assert(typeof success==='boolean'&&Number.isFinite(progress)&&Number.isFinite(metric),JSON.stringify(result))
    row={id,key,block,seed,bot,strategy,assist,success,progress,reason,milestone,metric,steps}
    fs.appendFileSync(file,JSON.stringify(row)+'\n')
    if(j===3&&(!assists.includes(id)||assist)&&(i+1)%25===0)console.log(id,'block',block,i+1,'seeds',Math.round((Date.now()-start)/1000)+'s')
    await sleep(20)
   }
   assert(row.id===id&&row.strategy===strategy)
   data.push(row)
  }
 }
 console.log(id,data.filter(x=>x.id===id).length,'runs',Math.round((Date.now()-start)/1000)+'s')
}
console.log('P3',version,data.length)
if(report)await (await import('./rogue-report.mjs')).report(data,dir,version)

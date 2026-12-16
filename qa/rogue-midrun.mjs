// Restore real mid-run decisions in isolated local browser profiles. No live requests.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {spawn} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {games,state} from './scene-games.cjs'
import pit from './cloverpit-p3.cjs'
import engine from '../dist/cloverpit-engine.js'
import * as gamb from './gambonanza-p3.mjs'
import * as peg from './guseulbi-p3.mjs'
import * as story from './ins-p3.mjs'
import * as rent from './landlord-p3.mjs'
import * as hana from './rh-p3.mjs'
import * as dungeon from './dng-p3.mjs'
import * as poker from './balatro-p3.mjs'
import * as chess from './passant-p3.mjs'
const checkpoints={
 gambonanza:[inspect=>gamb.play(27,'capture',1500,inspect),g=>g.game>=16&&g.phase==='battle'&&!g.pending],
 guseulbi:[inspect=>peg.play(3101,'canal',{...peg.policies.build,inspect}),g=>g.stage>=6&&g.phase==='draft'],
 ins:[inspect=>story.run(42,{inspect}),g=>g.act===2&&g.screen==='battle'],
 landlord:[inspect=>rent.play(1,9,{inspect}),g=>g.paid>=8&&g.phase==='spin'],
 rh:[inspect=>hana.simulate(70,{inspect}),g=>g.round>=8&&g.phase==='hand'],
 cloverpit:[inspect=>pit.play(3107,{...pit.policies.picked,assist:true,inspect}),g=>g.day>=5],
 dng:[inspect=>dungeon.play(124,{inspect}),g=>g.depth>=3&&g.phase==='battle'&&!g.b.result&&!g.b.pending&&!g.b.turn&&!g.b.sides[0].stood],
 balatro:[inspect=>poker.play('RUN31','joker',inspect),g=>g.ante>=6&&g.phase==='play'],
 passant:[inspect=>chess.play(1,'check',[],15,0,inspect),g=>g.wins>=10&&g.b.side===1]
}
function sample(id){
 const [run,ready]=checkpoints[id],stop=Symbol()
 let data
 try{run(g=>{if(ready(g)){data=id==='cloverpit'?engine.encode({...g,sound:true,fast:false}):JSON.parse(JSON.stringify(g));throw stop}})}
 catch(e){if(e!==stop)throw e}
 assert(data,'unreached '+id)
 return data
}
const args=process.argv.slice(2),ids=args.length?args:Object.keys(checkpoints)
const port=18958,base='http://127.0.0.1:'+port
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch({channel:'chrome'})
const server=spawn(process.execPath,[fileURLToPath(new URL('./scene-serve.cjs',import.meta.url)),String(port)],{windowsHide:true,stdio:'ignore',env:{...process.env,SCENE_NO_OBSERVE:'1'}})
let failures=0
try{
 for(let i=0;i<100;i++){
  if(await fetch(base+'/__scenes').then(x=>x.ok,()=>false))break
  await new Promise(r=>setTimeout(r,120))
 }
 for(const id of ids){
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true})
  try{
   const g=games[id],wanted=sample(id),errors=[]
   const {storage}=JSON.parse(readFileSync(new URL('./scenes/'+id+'.json',import.meta.url)))
   const key=Object.keys(storage)[0],v=JSON.parse(storage[key])
   if(id==='balatro'){
    v.data.stats.progress=wanted.profile
    delete wanted.profile
    v.data.sel=[]
    wanted.maxJ??=wanted.j.length
   }
   if(id==='cloverpit')storage[key]=wanted
   else{(v.data||v)[id==='ins'?'g':'run']=wanted;storage[key]=JSON.stringify(v)}
   const plain=x=>JSON.stringify(x,(k,v)=>g.clock?.includes(k)?undefined:v)
   const cycles=Number(process.env.ROGUE_RESUMES??2)
   assert(Number.isInteger(cycles)&&cycles>=2&&cycles<=30)
   for(let i=0;i<cycles;i++){
    const p=await ctx.newPage()
    p.setDefaultTimeout(20000)
    p.on('pageerror',e=>errors.push(e.message))
    const client=await ctx.newCDPSession(p)
    await client.send('Emulation.setCPUThrottlingRate',{rate:3})
    if(!i){
     await p.goto(base+'/__scenes')
     await p.evaluate(s=>{for(const [k,v] of Object.entries(s))localStorage.setItem(k,v)},storage)
    }else if(i%2)await p.setViewportSize({width:844,height:390})
    await p.goto(base+'/'+g.page)
    await g.resume(p,g)
    await p.waitForTimeout(750)
    const actual=await state(p,g)
    if(id==='balatro'){
     const progress=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).data.stats.progress,key)
     assert.deepEqual(progress.stakes,v.data.stats.progress.stakes)
     assert.deepEqual(progress.unlocked,v.data.stats.progress.unlocked)
    }
    assert.deepEqual(JSON.parse(plain(actual)),JSON.parse(plain(wanted)))
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow')
    assert.deepEqual(errors,[])
    if(i+1<cycles){
     // Discard only the isolated test tab, bypassing unload saves.
     await p.close({runBeforeUnload:false})
    }
   }
   console.log('PASS',id)
  }catch(e){failures++;console.log('FAIL',id,e.message.slice(0,220))}
  finally{await ctx.close()}
 }
}finally{await browser.close();server.kill()}
if(failures)process.exitCode=1

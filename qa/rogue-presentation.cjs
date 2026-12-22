// Chrome, one fresh game at a time. Capture Web Audio output separately from native game audio.
const {chromium}=require('playwright')
const {games}=require('./scene-games.cjs')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../dist')
const order=['dng','ins','passant','guseulbi','landlord','cloverpit','gambonanza','balatro','rh']
// Optional active scene exercise. Chrome stays headless, audio output muted at launch.
async function exercise(page,id,seconds){
 const session=await page.context().newCDPSession(page)
 const sample=async()=>{
  await session.send('HeapProfiler.collectGarbage')
  const {nodes,jsEventListeners}=await session.send('Memory.getDOMCounters')
  const {usedSize}=await session.send('Runtime.getHeapUsage')
  return {nodes,jsEventListeners,usedSize}
 }
 await page.evaluate(()=>{
  window.deskVolume=()=>.7
  window.stageTestHost=document.createElement('div')
  const root=stageTestHost.attachShadow({mode:'open'})
  RogueStage.settings(root)
  for(const k of ['music','room']){
   const select=root.querySelector('[data-channel="'+k+'"]')
   select.value='20'
   select.dispatchEvent(new Event('change'))
  }
  RogueStage.scene(0,true,true)
  RogueStage.cue('rare','희귀')
 })
 await page.waitForTimeout(1700)
 const before=await sample()
 const stats=await page.evaluate(async total=>{
  const start=performance.now()
  let count=0,peak=0,late=0
  while(performance.now()-start<total*1000){
   const t=performance.now()
   const phase=Math.floor(count/8)%4
   if(count%8===0)RogueStage.scene(phase,true,phase===1,phase===2?1:phase===3?-1:0)
   RogueStage.cue(['rare','combo','boss','deal','win','loss','shield','hit'][count%8],'연출 점검')
   const n=document.querySelectorAll('[data-stage-pop]').length
   peak=Math.max(peak,n)
   if(peak>4)throw Error('overlay accumulation')
   await new Promise(resolve=>setTimeout(resolve,1500))
   if(performance.now()-t>2000)late++
   count++
  }
  window.deskVolume=()=>0
  document.dispatchEvent(new Event('change'))
  RogueStage.clear()
  return {count,peak,late}
 },seconds)
 await page.waitForTimeout(1800)
 const after=await sample()
 const delta=Object.fromEntries(Object.keys(after).map(k=>[k,after[k]-before[k]]))
 console.log('STAGE',id,JSON.stringify({seconds,...stats,...delta}))
 assert(stats.peak>0&&stats.count>=seconds/2,id+' no active effects or heavy delay')
 assert.equal(await page.locator('[data-stage-pop]').count(),0)
 assert(delta.nodes<100&&delta.jsEventListeners<25&&delta.usedSize<8000000,id+' sustained resource growth')
 await session.detach()
}
async function check(browser,id){
 const g=games[id],page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'no-preference'})
 const errors=[]
 try{
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('**/*',route=>{
   const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname))
   if(u.origin!=='http://table.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort()
   return route.fulfill({path:file,...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})})
  })
  const url='http://table.test/'+g.page
  await page.goto(url)
  await page.evaluate(async()=>{
   const root=document.documentElement,art=new Image()
   art.src=root.style.getPropertyValue('--folio').slice(5,-2)
   await art.decode()
   if(art.naturalWidth!==920||art.naturalHeight!==920)throw Error('atlas dimensions')
   const set=new Set(),areas=new Set(),faces=new Set()
   for(let n=0;n<25;n++){
    const tmp=document.createElement('div')
    tmp.innerHTML=RogueStage.stamp(n)
    const item=tmp.firstChild
    document.body.append(item)
    set.add(getComputedStyle(item).backgroundPosition)
    item.remove()
    RogueStage.scene(n,n>=5,false,0,n%5)
    areas.add(root.style.getPropertyValue('--folio-land'))
    faces.add(root.style.getPropertyValue('--folio-face'))
   }
   if(set.size!==25||areas.size!==5||faces.size!==10)throw Error('art variation')
   const extra=root.style.getPropertyValue('--rivals')
   if(extra){
    art.src=extra.slice(5,-2)
    await art.decode()
    const count=5+art.naturalHeight/368*3
    for(let i=5;i<count;i++)for(const hurt of [false,true]){
     const tmp=document.createElement('div')
     tmp.innerHTML=RogueStage.portrait(i,hurt,'face')
     faces.add(tmp.firstChild.style.background)
    }
    if(faces.size!==count*2)throw Error('boss portraits')
   }
   RogueStage.scene()
  })
  const peak=await page.evaluate(async()=>{
   const real=window.AudioContext
   let offline
   window.deskVolume=()=>1
   window.AudioContext=class extends OfflineAudioContext{
    constructor(){super(2,44100,44100);offline=this}
   }
   try{
    RogueStage.cue('win','',null)
    const audio=await offline.startRendering()
    let peak=0
    for(let ch=0;ch<2;ch++)for(const v of audio.getChannelData(ch))peak=Math.max(peak,Math.abs(v))
    return peak
   }finally{window.AudioContext=real}
  })
  assert(peak>.001&&peak<1,id+' peak '+peak)
  await page.reload()
  await page.evaluate(()=>{
   window.intros=0
   new MutationObserver(records=>{
    for(const r of records)for(const el of r.addedNodes)if(el.dataset?.stagePop==='intro')window.intros++
   }).observe(document.body,{childList:true,subtree:true})
  })
  await g.start(page,g)
  // The workshop teaches placement in a modal on the first visit.
  assert.equal(await page.evaluate(()=>window.intros),id==='guseulbi'?0:1,id+' new game')
  await page.waitForSelector('[data-stage-pop="intro"]',{state:'detached',timeout:3000})
  const seconds=Number(process.env.ROGUE_STAGE_SECONDS||0)
  if(seconds>0)await exercise(page,id,seconds)
  assert.deepEqual(errors,[])
  console.log(id,'new game OK, peak',peak.toFixed(4))
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({args:['--mute-audio'],...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})})
 try{for(const id of process.argv.length>2?process.argv.slice(2):order)await check(browser,id)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

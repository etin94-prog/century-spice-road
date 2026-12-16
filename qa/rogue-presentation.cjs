// Chrome, one fresh game at a time. Capture Web Audio output separately from native game audio.
const {chromium}=require('playwright')
const {games}=require('./scene-games.cjs')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../dist')
const order=['dng','ins','passant','guseulbi','landlord','cloverpit','gambonanza','balatro','rh']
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
  assert.deepEqual(errors,[])
  console.log(id,'new game OK, peak',peak.toFixed(4))
 }finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 try{for(const id of process.argv.length>2?process.argv.slice(2):order)await check(browser,id)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

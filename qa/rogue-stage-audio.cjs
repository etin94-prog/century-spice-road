// Render a phrase of each score without playing sound through the laptop speakers.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const {games}=require('./scene-games.cjs')
const source=fs.readFileSync(path.resolve(__dirname,'../dist/rogue-stage.js'),'utf8')
async function render(page,id,mode,chapter){
 await page.route('http://test.local/**',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}),{times:1})
 await page.goto('http://test.local/')
 return page.evaluate(async({id,source,mode,chapter})=>{
  const rate=22050
  let loop,ctx,ms
  window.deskVolume=()=>1
  localStorage.setItem('stage-v1-'+id,JSON.stringify({music:55,room:20}))
  window.AudioContext=class extends OfflineAudioContext{
   constructor(){super(2,rate*10,rate);ctx=this}
  }
  const native=window.setTimeout
  window.setTimeout=(fn,delay,...args)=>{
   if(fn.name!=='safeLoop')return native(fn,delay,...args)
   loop=fn;ms=delay;return 50000
  }
  const script=document.createElement('script')
  script.dataset.stage=id;script.textContent=source
  document.body.append(script)
  RogueStage.scene(0,false,mode===1,mode===2?1:mode===3?-1:0,0,chapter)
  window.dispatchEvent(new Event('pageshow'))
  if(!loop||!ctx)throw Error('no music')
  // Schedule the next beats against the offline audio clock.
  const beats=[]
  for(let i=1;i<8;i++)beats.push(ctx.suspend(ms*i/1000).then(()=>{loop();return ctx.resume()}))
  const sound=await ctx.startRendering()
  await Promise.all(beats)
  window.setTimeout=native
  let peak=0,rms=0,hash=0
  for(let i=0;i<2;i++)for(const v of sound.getChannelData(i)){
   peak=Math.max(peak,Math.abs(v));rms+=v*v;hash=(Math.imul(hash,31)+Math.round(v*32768))|0
  }
  return {peak,rms:Math.sqrt(rms/(rate*20)),hash,ms}
 },{id,source,mode,chapter})
}
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 try{
  const page=await browser.newPage()
  for(const key of (process.argv.length>2?process.argv.slice(2):Object.keys(games))){
   const id=games[key].page.split('.')[0],hashes=new Set(),peaks=[]
   for(const [mode,chapter] of [[0,0],[1,0],[2,0],[3,0],...(id==='cloverpit'?[[2,2],[3,4]]:[])]){
    const {peak,rms,hash}=await render(page,id,mode,chapter)
    assert(peak<1&&rms>.0001,id+' silent or clipped')
    assert(!hashes.has(hash),id+' duplicate phrase')
    hashes.add(hash);peaks.push(peak.toFixed(3))
   }
   console.log(id,hashes.size,'distinct phrases, peaks',peaks.join(' '))
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

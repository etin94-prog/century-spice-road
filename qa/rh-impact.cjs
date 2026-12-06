const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const G=await import('../dist/rh-game.mjs')
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const width of [390,1366]){
   const page=await browser.newPage({viewport:{width,height:width===390?844:768},offline:true,reducedMotion:'no-preference'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const p=G.profile(),r=G.start(p,0,55),cards=ns=>ns.map(n=>({n,id:n+1}))
   p.speed=1;p.volume=75;r.guide=false;r.hand=cards([0,24]);r.field=cards([2,6,18])
   r.stock=cards([4,29,37,43,44]);r.won=[];r.bans=[]
   await page.addInitScript(p=>{
    localStorage.setItem('roguehanafuda-v1',JSON.stringify(p))
    window.cues=[];window.frames=[]
    const start=AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start=function(t,...args){
     cues.push(performance.now()+1000*(t-this.context.currentTime+this.context.baseLatency+(this.context.outputLatency||0)))
     return start.call(this,t,...args)
    }
    function sample(){
     const q=s=>document.querySelector(s),a=q('.stuck[data-moving="1"]'),b=q('.field [data-id="3"]')
     if(a&&b){
      const x=a.getBoundingClientRect(),y=b.getBoundingClientRect()
      frames.push({t:performance.now(),overlap:(y.right-x.left)/y.width,back:!!q('.fly .back')})
     }
     requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
   },p)
   await page.goto(pathToFileURL(path.resolve(__dirname,'../roguehanafuda-local.html')).href)
   await page.locator('[data-a="close"]:visible').first().click({timeout:400}).catch(()=>{})
   await page.locator('.hand [data-id="1"]').click({timeout:6000})
   await page.waitForFunction(()=>JSON.parse(localStorage.getItem('roguehanafuda-v1')).run.phase!=='resolve'&&!document.querySelector('.fly'),null,{timeout:12000})
   const {frames,cues,won}=await page.evaluate(()=>({frames,cues,won:JSON.parse(localStorage.getItem('roguehanafuda-v1')).run.won.map(c=>c.id)}))
   assert.deepEqual(errors,[])
   assert(frames.some(f=>f.back&&f.overlap>.55&&f.overlap<.98),'matched pair stays overlapped during flip')
   assert([1,3,5,7].every(id=>won.includes(id)))
   assert(cues.length>=4)
   console.log(width,'overlap',frames[0].overlap.toFixed(2),'scheduled hit interval',Math.round(cues[2]-cues[1]),'ms')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(String(e).slice(0,700));process.exitCode=1})

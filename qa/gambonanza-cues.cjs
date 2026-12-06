// Exercise the bundled file, including Web Audio rendering with no sound device.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
  const page=await browser.newPage({offline:true,viewport:{width:960,height:760}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
  await page.goto(pathToFileURL(path.resolve(__dirname,'../gambonanza-local.html')).href)
  const act=a=>page.locator('[data-act="'+a+'"]:visible').last()
  await act('book').click()
  assert.equal(await page.locator('.listen').count(),200)
  assert.equal(await page.locator('.listen:visible').count(),10)
  await act('pageBook:1').click()
  assert.equal(await page.locator('.pageCount').textContent(),'2 / 20')
  await act('pageBook:-1').click()
  const original=await page.evaluate(()=>localStorage.getItem('gambonanza-v1'))
  const stats=await page.evaluate(async()=>{
   const {signatures}=await import('gambonanza-signatures.mjs')
   const {score,motions}=await import('gambonanza-performance.mjs')
   const sounds=new Set(),art=new Set(),motion=new Set()
   let peak=0
   for(const [id,p] of Object.entries(signatures)){
    const button=document.querySelector('[data-act="listen:'+id+'"]')
    if(!button.getClientRects().length)document.querySelector('[data-act="pageBook:1"]').click()
    if(!button.getClientRects().length)throw Error('unreachable '+id)
    button.click()
    const active=document.querySelectorAll('.demo .signature')
    if(active.length!==1||!active[0].querySelector('.sigMark')||!active[0].getAnimations({subtree:true}).length)throw Error('missing cue '+id)
    const svg=active[0].querySelector('.sigIcon svg')
    if(!svg.getBBox().width||svg.outerHTML.match(/NaN|undefined/))throw Error('bad icon '+id)
    for(const el of svg.querySelectorAll('[fill],[stroke]'))for(const key of ['fill','stroke']){
     const c=el.getAttribute(key)
     if(c&&c!=='none'&&!CSS.supports('color',c))throw Error(id+' '+key+' '+c)
    }
    art.add(svg.outerHTML)
    motion.add([motions[p.motion].path,p.color,p.travel,p.hold].join('/'))
    const ctx=new OfflineAudioContext(1,22050,22050)
    score(ctx,id)
    const data=(await ctx.startRendering()).getChannelData(0)
    let hash=2166136261,max=0
    for(const v of data){max=Math.max(max,Math.abs(v));hash=Math.imul(hash^Math.round(v*32767),16777619)}
    if(!(max>.01&&max<1))throw Error('audio '+id+' '+max)
    peak=Math.max(peak,max);sounds.add(hash)
   }
   return {sounds:sounds.size,art:art.size,motion:motion.size,peak}
  })
  assert.equal(stats.art,200);assert.equal(stats.sounds,200);assert.equal(stats.motion,200)
  assert.equal(await page.evaluate(()=>localStorage.getItem('gambonanza-v1')),original)
  await page.locator('dialog input').fill('천둥')
  await page.locator('dialog input').fill('')
  await act('listen:thunder').click()
  if(process.env.GAMBONANZA_SHOTS)await page.screenshot({path:path.join(process.env.GAMBONANZA_SHOTS,'collection.png')})
  await page.locator('dialog input').fill('천둥')
  assert.equal(await page.locator('.listen:visible').count(),1)
  await act('listen:thunder').click()
  await page.evaluate(()=>{for(const a of document.querySelector('.demo').getAnimations({subtree:true})){a.pause();a.currentTime=160}})
  if(process.env.GAMBONANZA_SHOTS)await page.screenshot({path:path.join(process.env.GAMBONANZA_SHOTS,'audition.png')})
  await act('sampleSound').click()
  await page.evaluate(()=>{
   window.oscs=0
   const create=AudioContext.prototype.createOscillator
   AudioContext.prototype.createOscillator=function(){window.oscs++;return create.call(this)}
  })
  await act('listen:thunder').click()
  assert.equal(await page.evaluate(()=>window.oscs),0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:320,height:640})
  await act('listen:thunder').click()
  assert.equal(await page.locator('.demo').evaluate(el=>el.getAnimations({subtree:true}).length),0)
  assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.demo .signature').count(),0)
  const ordered=await page.evaluate(async()=>{
   const {replay}=await import('gambonanza-fx.mjs')
   const root=document.querySelector('#game'),seen=[]
   const observer=new MutationObserver(rs=>{for(const r of rs)for(const el of r.addedNodes)if(el.classList?.contains('proc'))seen.push(el.textContent)})
   observer.observe(document.body,{subtree:true,childList:true})
   const events=['thunder','thunder','anna'].map(id=>({kind:'gambit',id}))
   const ctrl=new AbortController(),options={signal:ctrl.signal,sound:()=>{},speed:4}
   await replay(root,events,options)
   observer.disconnect()
   const pending=replay(root,events,options)
   ctrl.abort();await pending
   return [seen,document.querySelectorAll('.fxLayer,.signature').length]
  })
  assert.deepEqual(ordered,[['천둥','천둥','안나'],0])
  assert.deepEqual(errors,[])
  console.log('Offline collection, replay, cancellation, reduced motion and save isolation OK',stats)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

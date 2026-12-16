// Each run uses a fresh profile and serves only the local game files.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../dist')
const selectors={
 balatro:'[data-a="help"]',landlord:'[data-a="guide"]',cloverpit:'[data-a="open"][data-k="guide"]',
 gambonanza:'[data-act="guide"]',passant:'[data-a="help"]',inscryption:'[data-a="help"]',
 gamblers:'[data-a="help"]',roguehanafuda:'[data-a="help"]',guseulbi:'[data-act="help"]'
}
const cases=Object.keys(selectors)
const mixed=process.argv.includes('--bundles')
const args=process.argv.slice(2).filter(x=>x!=='--bundles')
async function verify(browser,name){
 const offline=mixed&&!['guseulbi','cloverpit'].includes(name)
 const page=await browser.newPage({offline,viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(60000)
 await page.addInitScript(()=>{
  const start=OscillatorNode.prototype.start
  window.notes=0
  OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args)}
 })
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 if(!offline)await page.route('**/*',route=>{
  const url=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
  if(url.origin!=='http://table.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort()
  return route.fulfill({path:file,...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})})
 })
 try{
  const url=offline?require('node:url').pathToFileURL(path.join(root,'..',name+'-local.html')).href:'http://table.test/'+name+'.html'
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
  assert.equal(await page.evaluate(()=>typeof window.rogueReview),'function')
  await page.locator(selectors[name]+':visible').first().click()
  const lesson=page.locator('rogue-lesson[data-game="'+name+'"]:visible').first()
  await lesson.locator('summary').first().click()
  const buttons=lesson.locator('section button'),answer=cases.indexOf(name)%2
  await page.evaluate(()=>{window.lessonVolume=()=>0;window.notes=0})
  await buttons.nth(1-answer).tap()
  assert.equal(await page.evaluate(()=>window.notes),0,'muted cue')
  await page.evaluate(()=>{window.lessonVolume=()=>1})
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),'false')
  await buttons.nth(answer).press('Enter')
  assert.equal(await page.evaluate(()=>window.notes),2,'two-note confirmation')
  assert(await buttons.nth(answer).evaluate(el=>el.getBoundingClientRect().height>=44))
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),'true')
  const read=()=>page.evaluate(()=>JSON.stringify({...localStorage}))
  const before=await read(),question=lesson.locator('p').first(),initial=await question.innerText()
  const next=lesson.locator('.next')
  await next.tap()
  assert.notEqual(await question.innerText(),initial)
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),null)
  await buttons.nth(answer).tap()
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),'false')
  await buttons.nth(1-answer).press('Enter')
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),'true')
  await next.press('Enter')
  assert.equal(await question.innerText(),initial)
  assert.equal(await read(),before,'practice changed storage')
  await lesson.locator('summary').nth(1).click()
  const slider=lesson.locator('input')
  await page.evaluate(()=>{window.lessonInputs=0;document.addEventListener('input',()=>window.lessonInputs++)})
  await slider.press('Home')
  const min=await lesson.locator('article strong').allTextContents()
  await slider.press('End')
  assert.notDeepEqual(await lesson.locator('article strong').allTextContents(),min)
  assert.equal(await page.evaluate(()=>window.lessonInputs),0,'practice input reached game')
  if(process.env.ROGUE_SOAK==='1'){
   // Same tab, repeated real inputs. No reload or storage reset during measurement.
   const cdp=await page.context().newCDPSession(page)
   const sample=async()=>{
    await cdp.send('HeapProfiler.collectGarbage')
    const {usedSize}=await cdp.send('Runtime.getHeapUsage')
    const {nodes,jsEventListeners}=await cdp.send('Memory.getDOMCounters')
    return {usedSize,nodes,jsEventListeners}
   }
   const initial=await sample()
   const loops=Number(process.env.ROGUE_INPUT_LOOPS??100)
   assert(Number.isInteger(loops)&&loops>=1&&loops<=2000)
   for(let i=0;i<loops;i++){
    if(i%25===0){
     await buttons.nth(answer).press('Enter')
     await next.press('Enter')
     await buttons.nth(1-answer).press('Enter')
     await next.press('Enter')
     assert.equal(await read(),before)
    }
    await slider.press('Home')
    if(i%10===0)assert.deepEqual(await lesson.locator('article strong').allTextContents(),min)
    await slider.press('End')
   }
   const final=await sample()
   assert.notDeepEqual(await lesson.locator('article strong').allTextContents(),min)
   assert.equal(await page.evaluate(()=>window.lessonInputs),0)
   const delta=Object.fromEntries(Object.keys(final).map(k=>[k,final[k]-initial[k]]))
   console.log('SOAK',name,JSON.stringify(delta))
   assert(delta.usedSize<8*1024*1024&&delta.nodes<500&&delta.jsEventListeners<100,'inspect retained objects')
   await cdp.detach()
  }
  assert(await lesson.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.setViewportSize({width:844,height:390})
  await page.waitForTimeout(200)
  assert(await lesson.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'rotated content width')
  // Extra cues have an independent mix but always obey the game's master mute.
  const stage=lesson.locator('details').nth(2)
  await stage.locator('summary').click()
  assert.equal(await stage.locator('select').count(),6)
  assert(await page.evaluate(async()=>{
   const imgFile=new Image()
   imgFile.src=document.documentElement.style.getPropertyValue('--folio').slice(5,-2)
   await imgFile.decode()
   if(imgFile.naturalWidth!==920||location.protocol==='file:'&&!imgFile.src.startsWith('data:image/webp'))return false
   for(const won of [false,true]){
    const host=document.createElement('div')
    host.innerHTML=RogueStage.art(won)
    const images=host.querySelectorAll('[data-panorama] img')
    if(images.length!==2)return false
    for(const img of images)await img.decode()
    if(images[0].naturalWidth!==583||images[1].naturalWidth!==412)return false
    if(location.protocol==='file:'&&[...images].some(img=>!img.src.startsWith('data:image/webp')))return false
   }
   return true
  }))
  const savedBefore=await read()
  const preview=stage.locator('button')
  await preview.evaluate(btn=>btn.addEventListener('click',()=>{
   window.previewState={
    count:document.querySelectorAll('[data-stage-pop]').length,
    ornaments:document.querySelectorAll('[data-stage-pop] :is(svg,i)').length
   }
  }))
  await page.evaluate(()=>{window.deskVolume=()=>0;window.notes=0})
  await preview.click()
  assert.equal(await page.evaluate(()=>window.notes),0)
  assert.equal(await page.locator('[data-stage-pop]').count(),0)
  await page.evaluate(()=>{window.deskVolume=()=>1})
  await page.waitForTimeout(100)
  await preview.click()
  assert.equal(await page.evaluate(()=>window.notes),3)
  assert.equal(await read(),savedBefore)
  await stage.locator('[data-channel=effects]').selectOption('0')
  await page.evaluate(()=>RogueStage.intro())
  assert.equal(await page.locator('[data-stage-pop]').count(),0)
  await page.emulateMedia({reducedMotion:'no-preference'})
  // Read the ephemeral banner before a slow browser protocol round trip can outlive it.
  assert.deepEqual(await page.evaluate(async()=>{
   RogueStage.intro()
   await Promise.resolve()
   const el=document.querySelector('[data-stage-pop="intro"]')
   const result=[el.querySelectorAll('img').length,getComputedStyle(el).pointerEvents]
   RogueStage.clear()
   return [...result,el.isConnected]
  }),[2,'none',false])
  await page.waitForTimeout(100)
  await preview.click()
  assert.equal(await page.evaluate(()=>window.notes),3)
  assert.equal(await page.evaluate(()=>window.previewState.count),1)
  await stage.locator('[data-channel=light]').selectOption('1')
  await page.waitForTimeout(100)
  await preview.click()
  assert.equal(await page.evaluate(()=>window.previewState.ornaments),0)
  assert(await page.evaluate(async()=>{
   const box=document.createElement('div')
   box.innerHTML=RogueStage.art(false)
   const img=box.firstElementChild
   await img.decode()
   return img.src.startsWith('data:image/svg+xml')
  }))
  assert.equal(await page.evaluate(()=>window.previewState.count),1)
  await stage.locator('[data-channel=motion]').selectOption('0')
  assert.equal(await page.locator('[data-stage-pop]').count(),0)
  const saved=await page.evaluate(id=>JSON.parse(localStorage.getItem('stage-v1-'+id)),name)
  assert.equal(saved.effects,0);assert.equal(saved.motion,0)
  await stage.locator('[data-channel=music]').selectOption('20')
  assert(await page.evaluate(()=>window.notes>3))
  await stage.locator('[data-channel=music]').selectOption('0')
  const stopped=await page.evaluate(()=>window.notes)
  await page.waitForTimeout(710)
  assert.equal(await page.evaluate(()=>window.notes),stopped)
  await page.reload({waitUntil:'domcontentloaded'})
  await page.locator(selectors[name]+':visible').first().click()
  assert.equal(await lesson.locator('[data-channel=light]').inputValue(),'1')
  assert.equal(await lesson.locator('[data-channel=motion]').inputValue(),'0')
  assert.deepEqual(errors,[])
  console.log('PASS',name,offline?'offline':'web')
 }catch(e){console.error('FAIL',name,errors,(e.stack||e.message).slice(0,650));process.exitCode=1}
 finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(const name of args.length?args:cases){assert(cases.includes(name));await verify(browser,name)}}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Exercise the actual entry point and profile migration in isolated browser storage.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const base=process.argv[2]||'http://127.0.0.1:8194/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500});await page.addInitScript(()=>setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),200))
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('response',r=>{if(r.url().includes('balatro')&&r.status()>=400)errors.push(r.url())})
   page.setDefaultTimeout(15000)
   page.setDefaultNavigationTimeout(90000)
   const click=a=>page.locator('[data-a="'+a+'"]:enabled').first().click()
   const shot=async name=>{
    await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{}))))
    if(process.env.BALATRO_SHOTS)await page.screenshot({path:process.env.BALATRO_SHOTS+'/'+width+'-'+name+'.png'})
    const dims=await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
    assert.ok(dims[0]<=dims[1],name+' '+dims.join('/'))
   }
   const read=()=>page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('__balatro-v2:'))?.data;return d?{...d.run,profile:d.stats.progress}:JSON.parse(localStorage.getItem('bt-balatro-1-run'))})
   if(/^https?:/.test(base)){
    await page.goto(base,{waitUntil:'domcontentloaded'})
    await page.click('#tab-roguelike')
    await page.click('a[href="balatro.html"]')
   }else await page.goto(pathToFileURL(base).href)
   await click('setup');await shot('start')
   await page.selectOption('#deck','blue')
   assert.ok(await page.locator('[data-a="new"]').isDisabled())
   await click('challenges');await click('preview 20');await shot('locked')
   assert.ok(await page.locator('[data-a="challenge 20"]').isDisabled())
   await click('progress');await click('awards')
   assert.equal(await page.locator('.award').count(),31)
   await click('close');await click('setup');await page.selectOption('#deck','red')
   await click('new');await click('begin')
   const first=await read();assert.equal(first.seeded,false)
   await page.reload();await click('setup');await click('resume')
   assert.deepEqual((await read()).hand,first.hand)
   assert.ok((await read()).profile.unlocked.includes('joker/throwback'))
   // Simulate an earlier version with five recorded winning decks.
   await page.evaluate(()=>{
    localStorage.removeItem('__balatro-v2:');localStorage.removeItem('__balatro-migrated')
    localStorage.removeItem('bt-balatro-1-run')
    localStorage.setItem('bt-balatro-1-stats',JSON.stringify({runs:5,wins:5,best:5000,ante:8,found:['joker'],winsByDeck:{red:1,blue:1,yellow:1,green:1,black:1}}))
   })
   await page.reload();await click('setup');await click('challenges');await click('preview 1');await shot('challenge')
   await click('challenge 1');assert.equal((await read()).j.length,5)
   await click('begin');await shot('omelette')
   await page.reload();await click('setup');await click('resume')
   assert.equal((await read()).challenge,1)
   await page.evaluate(()=>{
    const key=location.protocol==='file:'?'bt-balatro-1-run':'__balatro-v2:',record=JSON.parse(localStorage.getItem(key)),s=record.data?.run||record
    Object.assign(s,{phase:'cash',ante:8,blind:2,pay:[]})
    localStorage.setItem(key,JSON.stringify(record))
   })
   await page.reload();await click('setup');await click('resume');await click('cash')
   assert.deepEqual((await read()).profile.cleared,[1])
   await click('setup');await click('challenges');await click('preview 6')
   assert.ok(await page.locator('[data-a="challenge 6"]').isEnabled())
   await click('preview 7');assert.ok(await page.locator('[data-a="challenge 7"]').isDisabled())
   assert.deepEqual(errors,[])
   console.log(width,'menu, locks, resume, migration, challenge completion and next unlock passed')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

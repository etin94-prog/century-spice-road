// Run against the offline build so the timing checks also catch missing modules.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},offline:true,hasTouch:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const act=a=>page.locator('[data-act="'+a+'"]:visible').last()
  const click=a=>act(a).click()
  const idle=()=>page.waitForSelector('#game:not([inert])')
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('gambonanza-v1')).run)
  const shot=async name=>{
   if(process.env.GAMBONANZA_SHOTS)await page.screenshot({path:path.join(process.env.GAMBONANZA_SHOTS,name+'.png')})
  }
  await page.goto(pathToFileURL(path.resolve(__dirname,'../gambonanza-local.html')).href)
  await click('tutorial')
  await act('cell:21').dragTo(act('cell:20'))
  await idle()
  assert.equal((await state()).units.find(p=>p.id===1).pos,20)
  await act('cell:20').dragTo(act('cell:21'))
  await idle()
  await click('start')
  await page.evaluate(()=>{
   window.seenFx=[]
   new MutationObserver(records=>{
    for(const r of records)for(const n of r.addedNodes){
     if(n.nodeType===1)window.seenFx.push(n.className+' '+n.textContent.slice(0,28))
    }
   }).observe(document.body,{subtree:true,childList:true})
  })
  await click('cell:17');await click('cell:12');await idle()
  await click('cell:12');await click('cell:6');await idle()
  await click('cell:6');await click('cell:1');await click('promote:Q');await idle()
  await click('cell:1');await click('cell:13');await idle()
  assert.equal((await state()).cash,12)
  const fx=await page.evaluate(()=>window.seenFx)
  assert.ok(fx.some(s=>s.includes('flight')))
  assert.ok(fx.some(s=>s.includes('spark')))
  assert.ok(fx.some(s=>s.includes('ribbon 승리')))
  await shot('receipt')
  await click('shop')
  await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'))
  await shot('market-still')
  await act('buy:1').tap()
  assert.equal((await state()).cash,12)
  assert.ok(await page.locator('.itemTip').isVisible())
  await act('buy:1').tap()
  assert.equal((await state()).cards[0],'thunder')
  await click('leave');await click('start')
  // A controlled legal capture tests the visible Thunder trigger independently
  // of which response the seeded second opponent happens to choose.
  await page.evaluate(()=>{
   const key='gambonanza-v1',data=JSON.parse(localStorage.getItem(key)),g=data.run
   g.units.find(p=>p.id===2).pos=12
   localStorage.setItem(key,JSON.stringify(data))
  })
  await page.reload();await click('resume')
  await page.evaluate(()=>{
   window.triggered=[]
   new MutationObserver(rs=>{for(const r of rs)for(const n of r.addedNodes)if(n.classList?.contains('proc'))window.triggered.push(n.textContent)}).observe(document.body,{subtree:true,childList:true})
  })
  await click('cell:12');await click('cell:6');await idle()
  assert.ok((await page.evaluate(()=>window.triggered)).includes('천둥'))
  assert.equal((await state()).turn,1)
  await shot('thunder-board')
  await click('home');await click('new');page.once('dialog',d=>d.accept());await click('begin')
  await click('spin')
  const drawn=await state()
  await idle();assert.equal(drawn.phase,'setup')
  await page.reload();await click('resume')
  assert.deepEqual((await state()).units,drawn.units)
  await page.emulateMedia({reducedMotion:'reduce'})
  await click('start')
  assert.equal(await page.locator('.fxLayer').count(),0)
  assert.deepEqual(errors,[])
  console.log('drag, ordered capture, victory, touch preview, Thunder, wheel persistence, reduced motion OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

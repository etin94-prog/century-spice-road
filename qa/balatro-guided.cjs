// A real opening played through the public UI, without injecting game state.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL('balatro.html',process.argv[2]||process.env.GAME_URL||'http://127.0.0.1:8217/')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500});await page.addInitScript(()=>setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),200))
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(12000)
   page.setDefaultNavigationTimeout(90000)
   const click=a=>page.locator('[data-a="'+a+'"]:visible:enabled').first().click()
   const shot=async name=>{
    await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{}))))
    if(process.env.BALATRO_SHOTS)await page.screenshot({path:process.env.BALATRO_SHOTS+'/'+width+'-'+name+'.png',fullPage:true})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   await page.goto(url.href)
   await click('options');await page.selectOption('#speed','2');await click('opt crt');await click('close')
   await click('setup');assert.ok(await page.isChecked('#guide'));await click('new')
   assert.equal(await page.locator('[data-a=skip]').count(),0)
   await click('teach');const lesson=await page.locator('.coach').innerText()
   await page.reload();await click('continue');assert.equal(await page.locator('.coach').innerText(),lesson)
   await click('info');await click('info blinds');await click('info vouchers');await click('close')
   await click('begin');await page.waitForSelector('.coach');await shot('guide')
   if(width<500){
    const first=page.locator('.playing').first(),last=page.locator('.playing').last()
    const id=await first.getAttribute('data-a'),a=await first.boundingBox(),b=await last.boundingBox()
    const session=await page.context().newCDPSession(page)
    const touch=(type,touchPoints)=>session.send('Input.dispatchTouchEvent',{type,touchPoints})
    await touch('touchStart',[{x:a.x+12,y:a.y+30}])
    await page.waitForSelector('.drag-card')
    await touch('touchMove',[{x:b.x+b.width-12,y:b.y+35}])
    await touch('touchEnd',[])
    assert.equal(await last.getAttribute('data-a'),id)
    await page.waitForTimeout(520)
   }
   await click('deckview');assert.equal(await page.locator('.rank-grid b').count(),13);await click('close')
   const choose=async names=>{for(const name of names.split(' '))await page.locator('.playing[aria-label="'+name+'"]').click()}
   await choose('J♠ 9♥ 7♦ 5♥ 2♦');await click('discard')
   await choose('7♥ 6♠');await click('discard')
   await choose('K♠ Q♥ J♣ 10♠ 9♣');await click('play')
   await page.waitForSelector('.receipt');assert.equal(await page.innerText('#total'),'316');await shot('cash')
   await click('cash');await shot('first-shop')
   if(width<500){await click('inspect goods 1');await click('buy')}
   await click('inspect goods 0');await click('buy')
   if(width>=500){
    await click('inspect packs 0');await click('buy');await shot('pack')
    await click('inspect choices 0');await click('take')
   }
   await click('next');if(width>=500)await click('skip')
   await click('begin');await choose('J♠ 3♥');await click('inspect items 0');await click('use')
   await page.waitForSelector('.playing .face.mult')
   await page.reload();await click('continue');await page.waitForSelector('.playing .face.mult')
   if(width>=500){
    if(await page.locator('[data-a=clear]').count())await click('clear');await choose('J♠ J♣');await click('play')
    await page.waitForSelector('.receipt');assert.equal(await page.innerText('#total'),'630');await shot('boss')
    await click('cash');await click('next');await click('skip');await click('skip')
    assert.deepEqual(await page.locator('.playing').evaluateAll(es=>es.map(e=>e.getAttribute('aria-label'))),['A♣','J♠','J♣','J♦','10♣','7♠','5♥','3♠'])
    await shot('arcana')
    await choose('J♦ 3♠');await click('inspect choices 3');await click('take')
    await click('inspect choices 0');await click('take')
    assert.match(await page.innerText('.bank'),/20/)
   }
   await click('options');assert.equal(await page.inputValue('#speed'),'2')
   await click('home');await click('stats');await click('usage');assert.ok(await page.locator('.usage').count()>=3)
   await shot('usage');assert.deepEqual(errors,[]);await page.close()
   console.log(width,'guided 316 straight, Empress, settings, resume and usage passed',width>=500?'including Hook 630 and Ante 2 Arcana':'including touch reorder and Joker purchase')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

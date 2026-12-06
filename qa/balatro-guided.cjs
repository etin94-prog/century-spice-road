// A real opening played through the public UI, without injecting game state.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=new URL('balatro.html',process.argv[2]||process.env.GAME_URL||'http://127.0.0.1:8217/')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  for(const [width,height] of [[1366,768],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<500})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(12000)
   const click=a=>page.locator('[data-a="'+a+'"]:visible:enabled').first().click()
   const shot=async name=>{
    if(process.env.BALATRO_SHOTS)await page.screenshot({path:process.env.BALATRO_SHOTS+'/'+width+'-'+name+'.png',fullPage:true})
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   }
   await page.goto(url.href)
   await click('options');await page.selectOption('#speed','2');await click('opt crt');await click('close')
   await click('setup');assert.ok(await page.isChecked('#guide'));await click('new')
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
   for(let n=0;n<4;n++){
    const cards=await page.locator('.playing').evaluateAll(list=>list.map(c=>[c.dataset.a,c.getAttribute('aria-label')]))
    const clubs=cards.filter(([,l])=>l.includes('♣'))
    const picks=clubs.length>=5?clubs:cards.filter(([,l])=>!l.includes('♣'))
    for(const [a] of picks.slice(0,5))await click(a)
    if(clubs.length>=5){await click('play');break}
    await click('discard')
   }
   await page.waitForSelector('.receipt');await shot('cash')
   await click('cash');await shot('first-shop')
   await click('inspect goods 0');await click('buy');await click('inspect goods 0');await click('buy')
   await click('next');await click('begin')
   await page.locator('.playing').first().click();await click('inspect items 0');await click('use')
   await page.waitForSelector('.playing .face.mult')
   await page.reload();await click('continue');await page.waitForSelector('.playing .face.mult')
   await click('options');assert.equal(await page.inputValue('#speed'),'2')
   await click('home');await click('stats');await click('usage');assert.ok(await page.locator('.usage').count()>=3)
   await shot('usage');assert.deepEqual(errors,[]);await page.close()
   console.log(width,'guided flush, settlement, Joker, Empress, settings, resume and usage passed')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

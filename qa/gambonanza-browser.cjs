const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../dist')
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
  for(const [width,height,offline] of [[1366,768,false],[390,844,true],[320,640,false],[844,390,true]]){
   const page=await browser.newPage({viewport:{width,height},offline})
   page.setDefaultTimeout(30000)
   console.log('checking',width)
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   if(!offline)await page.route('**/*',route=>{
    const url=new URL(route.request().url()),file=path.resolve(root,'.'+url.pathname)
    if(route.request().resourceType()==='image'&&page.url().includes('index.html'))return route.abort()
    if(url.origin!=='http://table.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
    return route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
   })
   const click=a=>page.locator('[data-act="'+a+'"]:visible').last().click()
   const key=offline?'gambonanza-v1':'__gambonanza-v1:'
   const state=()=>page.evaluate(key=>{const value=JSON.parse(localStorage.getItem(key));return (value.data||value).run},key)
   async function shot(name){
    await page.waitForSelector('#game:not([inert])')
    await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||!Number.isFinite(a.effect.getTiming().iterations)))
    console.log(width,name)
    if(process.env.GAMBONANZA_SHOTS)await page.screenshot({path:path.join(process.env.GAMBONANZA_SHOTS,name+width+'.png'),fullPage:true})
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflow '+width)
   }
   if(offline)await page.goto(pathToFileURL(path.resolve(root,'../gambonanza-local.html')).href)
   else{
    await page.goto('http://table.test/index.html#roguelike',{waitUntil:'domcontentloaded',timeout:90000})
    await page.locator('#roguelike a[href="gambonanza.html"]').click()
   }
   await page.waitForSelector('[data-act="tutorial"]')
   await shot('home')
   await click('tutorial');await click('start');await click('cell:17');await click('cell:12')
   assert.equal((await state()).turn,1)
   await page.reload();await click('resume');assert.equal((await state()).turn,1)
   await shot('battle')
   await click('cell:12');await click('cell:6')
   await click('cell:6');await click('cell:1');await click('promote:Q')
   assert.equal((await state()).units.find(p=>p.id===2).t,'Q')
   await click('cell:1');await click('cell:13')
   assert.equal((await state()).cash,12)
   await click('shop');await shot('shop')
   if(width===1366){
    await click('lock:0');assert.ok((await state()).offers[0].locked);await click('buy:1')
    assert.equal((await state()).cards[0],'thunder')
    assert.equal((await state()).cash,3)
   }else if(width===390){
    await click('buy:5');await click('drop')
    await page.reload();await click('resume');await click('token:place')
    await click('cell:0')
    assert.equal(Object.keys((await state()).tiles).length,1)
   }else if(width===320){
    await click('buy:3')
    await page.locator('dialog .card').first().click()
    assert.equal((await state()).cards.length,1)
   }else{
    await click('buy:4');await click('token:spin');await page.locator('dialog .reels button').first().click()
    assert.ok((await state()).units.length>3)
    await click('reroll')
   }
   if(width===1366){
    await click('info');await click('book');await click('bossBook')
    for(let i=0;i<6;i++)await click('bossPage:shark')
    await click('secret:druid')
    assert.ok((await state()).progress.open.includes('druid'))
   }
   await click('leave')
   assert.equal((await state()).game,2)
   await click('info');await click('book')
   assert.equal(await page.locator('article').count(),200)
   await click('close');await click('home');await click('new')
   page.once('dialog',d=>d.accept());await click('enhanced');await click('begin');await click('spin');assert.ok((await state()).enhanced)
   assert.equal((await state()).phase,'setup')
   assert.deepEqual(errors,[])
   console.log(width,offline?'offline':'web','ok')
   await page.close()
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

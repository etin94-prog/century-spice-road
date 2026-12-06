const {chromium}=require('playwright'),assert=require('node:assert/strict')
const isolated=process.argv[2]==='--isolated'
const base=isolated?'https://table.invalid/':process.argv[2]||'http://127.0.0.1:8246/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const width of [1366,320]){
  const page=await browser.newPage({viewport:{width,height:width===320?640:768}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  if(isolated)await page.route('**/*',route=>{
   const url=route.request().url(),file=url.slice(base.length).split('?')[0]
   if(!url.startsWith(base)||!/^([\w-]+)\.(html|mjs|css|webp)$/.test(file))return route.fulfill({status:404,body:''})
   return route.fulfill({path:require('node:path').join(__dirname,'../dist',file),...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
  })
  await page.goto(base+'gamblers.html')
  page.setDefaultTimeout(60000)
  const click=a=>page.locator('[data-a="'+a+'"]:enabled').first().click()
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('__dng-v2:')).data.run)
  async function open(id){
   await page.evaluate(async id=>{
    const {profile,begin,event}=await import('./dng-world.mjs')
    const m=profile();begin(m,'H',0,123)
    Object.assign(m.run,{money:5000,path:['event','shop'],step:0})
    event(m.run,id);localStorage.setItem('__dng-v2:',JSON.stringify({rev:crypto.randomUUID(),at:Date.now(),base:null,data:m}))

   },id)
   await page.reload()
   await click('resume')
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,id)
  }
  for(const id of ['duplicate','cart','surrender','exchange','boxes','crypto','fish','corner','monte','crown','roulette','labFlip','sticker','pachinko','interrogation','teleport','labRats']){
   await open(id)
   switch(id){
   case 'duplicate':await click('select');assert.equal((await state()).deck.length,15);break
   case 'exchange':await click('offer');await click('select');assert.equal((await state()).traded.length,1);break
   case 'crypto':await click('invest');await click('sell');break
   case 'monte':await click('deal');await click('shuffle');await page.reload();await click('resume')
    for(let i=0;i<4;i++)await click('shuffle')
    await click('guess');assert.equal((await state()).deck.length,14);break
   case 'pachinko':
    await click('bundle');await click('power');await click('launch')
    await page.waitForFunction(()=>!JSON.parse(localStorage.getItem('__dng-v2:')).data.run.game.ball,null,{timeout:60000})
    assert.equal((await state()).game.balls,0);break
   case 'interrogation':
    for(let i=0;i<3;i++){
     await click('answer')
     if(!i){await page.reload();await click('resume')}
     await click('continueQuiz')
    }
    assert.equal((await state()).phase,'shop');break
   case 'teleport':await click('pod');await click('pod');break
   case 'labRats':
    for(let i=0;i<3;i++)await click('part')
    for(let i=0;i<15&&!(await state()).game.done;i++)await click('race')
    assert.ok((await state()).game.done);break
   default:await click(({cart:'accept',surrender:'accept',boxes:'buyBox',fish:'guess',corner:'escape',crown:'bet',roulette:'roll',labFlip:'select',sticker:'select'})[id])
   }
   assert.deepEqual(errors,[],id)
  }
  console.log(width,'all 17 events passed');await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

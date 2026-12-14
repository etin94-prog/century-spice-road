const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../dist')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[844,390],[1366,768],[390,844],[320,640],[768,1024],[410,820]]){
  const offline=width===410
  if(process.argv.includes('--offline-only')&&!offline)continue
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000,offline})
  p.setDefaultTimeout(30000)
  const errors=[]
  p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  if(!offline)await p.route('**/*',async route=>{
   const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname))
   if(route.request().resourceType()==='image'&&p.url().includes('index.html'))return route.abort()
   if(u.origin!=='http://table.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort()
   await route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
  })
  const click=a=>p.locator('[data-a="'+a+'"]:visible').last().click()
  const state=()=>p.evaluate(()=>(location.protocol==='file:'?JSON.parse(localStorage.getItem('passant-v1')):JSON.parse(localStorage.getItem('__passant-v2:')).data).run)
  async function shot(name){
   if(['battle','boss','custom'].includes(name))await p.evaluate(()=>Promise.all(document.getAnimations().filter(a=>Number.isFinite(a.effect.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{}))))
   if(process.env.PASSANT_SHOTS)await p.screenshot({path:path.join(process.env.PASSANT_SHOTS,'passant-'+name+width+'.png'),fullPage:true})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,name+' overflow '+width)
  }
  if(offline)await p.goto(pathToFileURL(path.join(root,'../passant-local.html')).href)
  else{
   await p.goto('http://table.test/index.html#roguelike',{waitUntil:'domcontentloaded',timeout:90000})
   const link=p.locator('#roguelike a[href="passant.html"]')
   assert.equal(await link.getAttribute('href'),'passant.html')
   await link.click()
  }
  await p.waitForSelector('[data-a=new]');await shot('home')
  await click('new');await p.click('summary:visible');await p.fill('#seed','42');await click('begin');await click('close');await shot('route')
  await click('path:standard');await shot('battle')
  // A square under the pointer temporarily replaces the goal panel with piece details.
  await p.locator('.stats').hover()
  const {b,modes}=await state()
  if(!modes.includes('mate')&&b.goal>b.score){
   const goals=await p.locator('.explanation').textContent()
   assert.match(goals,/상대 턴 종료/)
   assert(goals.includes((b.goal-b.score)+'점 부족'),width+' '+goals)
  }
  await click('coin:0');await click('sq:12');assert.equal((await state()).b.a[12].t,'Q')
  await p.waitForFunction(()=>(location.protocol==='file:'?JSON.parse(localStorage.getItem('passant-v1')):JSON.parse(localStorage.getItem('__passant-v2:')).data).run.b.side===1);await click('undo');assert.equal((await state()).b.a[12].t,'P')
  await click('sq:12');await click('sq:28')
  await p.waitForFunction(()=>(location.protocol==='file:'?JSON.parse(localStorage.getItem('passant-v1')):JSON.parse(localStorage.getItem('__passant-v2:')).data).run.b.turn===2)
  const before=await state();await p.reload();await click('resume');assert.deepEqual(await state(),before)
  await click('undo');assert.equal((await state()).b.turn,1)
  // Exercise the real victory, payout and shop UI from a final capture.
  await p.evaluate(()=>{
   const d=(location.protocol==='file:'?JSON.parse(localStorage.getItem('passant-v1')):JSON.parse(localStorage.getItem('__passant-v2:')).data),b=d.run.b
   b.a.fill(null);b.a[4]={t:'K',s:1};b.a[60]={t:'K',s:-1};b.a[0]={t:'R',s:1};b.a[48]={t:'P',s:-1}
   if(location.protocol==='file:')localStorage.setItem('passant-v1',JSON.stringify(d))
   else localStorage.setItem('__passant-v2:',JSON.stringify({rev:String(Date.now()),at:Date.now(),base:null,data:d}))
  })
  await p.reload();await click('resume');await click('sq:0');await click('sq:48')
  const total=p.locator('.pay-total [data-total]')
  await total.waitFor()
  await p.waitForFunction(()=>{const el=document.querySelector('[data-total]');return el?.textContent==='$'+el.dataset.total})
  await shot('payout');await click('settle');await shot('shop')
  if(width===1366){await p.hover('[data-a="info:0"]');await p.locator('.tip-card').waitFor();await shot('tooltip');await p.mouse.move(1,1)}
  assert.equal((await state()).phase,'shop')
  const kept=(await state()).stock[4];await click('lock:4');await click('roll');assert.deepEqual((await state()).stock[4],kept);await click('buy:7');await click('next');await click('path:skip');await click('discard')
  assert.equal((await state()).round,2)
  if(width===1366){
   // Recreate the observed four-king activation with a rainbow bishop and four inventory slots.
   await p.evaluate(()=>{
    const d=(location.protocol==='file:'?JSON.parse(localStorage.getItem('passant-v1')):JSON.parse(localStorage.getItem('__passant-v2:')).data),g=d.run
    g.boss='four';g.badges=['pan','kingWind','zQueen','hiddenBomb'];g.bonus=[0,0,0,0]
    g.army[3]={t:'B',s:1,m:'rainbow'};g.army[0]={t:'N',s:1}
    for(const i of [49,54,59])g.enemies.standard[i]={t:'P',s:-1}
    if(location.protocol==='file:')localStorage.setItem('passant-v1',JSON.stringify(d))
   else localStorage.setItem('__passant-v2:',JSON.stringify({rev:String(Date.now()),at:Date.now(),base:null,data:d}))
   })
   await p.reload();await click('resume')
   await p.hover('.boss-icon');await p.locator('.tip-card .tier4').waitFor();await p.mouse.move(1,1)
  }
  assert.match(await p.locator('[data-boss-plan]').innerText(),/기본 전력.*상대/)
  await shot('boss-route')
  await click('path:standard')
  if(width===1366){
   assert.ok(await p.locator('.activation.enemy').count())
   assert.ok(await p.locator('.activation.friendly').count())
  }
  await shot('boss')
  if(width===1366){
   assert.equal((await state()).b.a.filter(x=>x?.t==='K'&&x.s===-1).length,4)
   assert.equal(await p.locator('.activation').count(),0)
   await p.hover('[data-a="badge:0"]');await p.locator('.tip-card .tier1').waitFor()
   await shot('badge-detail');await p.mouse.move(1,1)
   await p.emulateMedia({reducedMotion:'reduce'})
  }
  await click('bossInfo');await click('close')
  await click('home');await click('book');await click('page:2');await shot('gallery')
  await click('category:piece');await click('inspect:Y');await click('records');await click('close')
  await click('settings');await p.selectOption('#speed','2');await p.selectOption('#palette','classic')
  await p.uncheck('#curses');assert.equal((await state()).disableCurses,true);await click('close')
  await click('new');await click('custom');await p.uncheck('#tutorial');await click('begin')
  await click('equipment');await p.selectOption('#add-badge','push');await click('equip:badge');await click('close')
  assert.ok((await state()).badges.includes('push'))
  await click('edit:U');await click('sq:0');await click('ready');assert.equal((await state()).b.a[0].t,'U')
  if(width===1366)assert.equal(await p.locator('.activation').count(),0)
  await shot('custom')
  assert.deepEqual(errors,[]);console.log(width,'passed');await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

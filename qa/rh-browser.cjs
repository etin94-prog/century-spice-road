const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const root=path.resolve(__dirname,'../dist'),out=process.env.RH_SHOTS
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [width,height] of [[1366,768],[390,844],[844,390],[320,640],[1024,768]]){
  const offline=width===390||width===320
  const page=await browser.newPage({viewport:{width,height},offline,hasTouch:width<1000})
  page.setDefaultTimeout(90000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  if(!offline)await page.route('**/*',route=>{
   const u=new URL(route.request().url()),f=path.resolve(root,'.'+u.pathname)
   // Menu cover art is unrelated to the card table, which loads its own images.
   if(route.request().resourceType()==='image'&&page.url().includes('index.html'))return route.abort()
   return u.origin==='http://table.test'&&f.startsWith(root+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile()?route.fulfill({path:f,...(f.endsWith('.mjs')?{contentType:'text/javascript'}:{})}):route.abort()
  })
  await page.addInitScript(()=>{window.hits=0;const f=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.hits++;return f.apply(this,a)}})
  const click=a=>page.locator('[data-a="'+a+'"]:visible').first().click()
  // The offline file keeps the original key; the web build saves guest play through rh-save.mjs.
  const saveKey=offline?'roguehanafuda-v1':'__roguehanafuda-v2:'
  // Web records are versioned envelopes {rev,at,base,data}.
  const state=()=>page.evaluate(k=>{const v=JSON.parse(localStorage.getItem(k));return v?.data??v},saveKey)
  const settled=()=>page.waitForFunction(k=>{const v=JSON.parse(localStorage.getItem(k)),r=(v?.data??v)?.run;return !!r&&r.phase!=='resolve'},saveKey)
  const shot=async name=>{if(out)await page.screenshot({path:path.join(out,name+width+'.png')})}
  if(offline)await page.goto(pathToFileURL(path.resolve(root,'../roguehanafuda-local.html')).href)
  else{await page.goto('http://table.test/index.html#roguelike',{waitUntil:'domcontentloaded',timeout:90000});await page.locator('[href="roguehanafuda.html"]').click()}
  await page.waitForSelector('.hero');await shot('home')
  await click('settings');await click('test');await click('speed:2');await click('close')
  await click('setup')
  assert.equal(await page.isChecked('#trialCoupon'),false)
  assert.equal(await page.isChecked('#springAid'),false)
  if(width===390)await page.check('#springAid')
  if(width===390||width===1366)await page.check('#trialCoupon')
  await click('start');await click('close');await page.waitForSelector('.hand .tile');await page.waitForFunction(()=>Array.from(document.images).every(i=>i.complete&&i.naturalWidth))
  await shot('board')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.equal(await page.locator('.hand .tile').count(),8)
  await page.locator('.hand .tile').first().click()
  await settled()
  assert(await page.evaluate(()=>window.hits>=4))
  await page.reload();await page.waitForSelector('.hand');assert.equal((await state()).run.turn,1)
  assert.equal(!!(await state()).run.trialCoupon,width===390||width===1366)
  assert.equal(!!(await state()).run.springAid,width===390)
  for(let n=0;n<36;n++){
   const r=(await state()).run
   if(r.phase==='hand'){
    const c=r.hand.find(c=>c.n===8)||r.hand.find(c=>r.field.some(t=>(t.n>>2)===(c.n>>2)))||r.hand[0]
    await click('play:'+c.id)
   }else if(r.phase==='choose')await page.locator('.hand .target').first().click()
   else if(r.phase==='decision'){assert.match(await page.locator('[data-stop-preview]').innerText(),/스톱 확정/);if(r.hand.length)assert.match(await page.locator('[data-go-risk]').innerText(),/몰수/);await shot('decision');await click('stop')}
   else if(r.phase==='report'){assert(r.report.paid);await click('reward')}
   else if(r.phase==='reward')await click('reward:'+r.options[0])
   else if(r.phase==='shop'){await shot('shop');await click('next');break}
   await page.waitForTimeout(100)
   await settled()
  }
  assert.equal((await state()).run.round,2)
  assert.deepEqual(errors,[]);console.log(width,'OK');await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

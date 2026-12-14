const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.env.BALATRO_URL||'http://127.0.0.1:8194/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,768],[390,844],[844,390],[320,640]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000});await page.addInitScript(()=>setInterval(()=>document.querySelector('dialog.reveal-box[open] [data-r]')?.click(),200))
  const errors=[]
  if(process.env.BALATRO_FILES)await page.route('**/*',async route=>{
   const u=new URL(route.request().url()),path=require('node:path')
   if(u.origin!==new URL(url).origin||u.pathname.includes('..'))return route.abort()
   const file=path.join(__dirname,'../dist',u.pathname==='/'?'index.html':decodeURIComponent(u.pathname))
   if(!require('node:fs').existsSync(file))return route.fulfill({status:404,body:''})
   return route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
  })
  page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
  page.on('response',r=>{if(r.status()>=400&&r.url().includes('balatro'))errors.push(r.url())})
  const click=a=>page.locator('[data-a="'+a+'"]:enabled').first().click({timeout:3500})
  const state=()=>page.evaluate(()=>{const d=JSON.parse(localStorage.getItem('__balatro-v2:'))?.data;return d?{...d.run,profile:d.stats.progress}:JSON.parse(localStorage.getItem('bt-balatro-1-run'))})
  async function shot(k){
   const dims=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])
   console.log(width,k,dims)
   assert.ok(dims[0]<=width)
   if(process.env.BALATRO_SHOTS)await page.screenshot({path:process.env.BALATRO_SHOTS+'/'+width+'-'+k+'.png',fullPage:true})
  }
  await page.goto(url)
  await page.click('#tab-roguelike');await page.click('a[href="balatro.html"]')
  await page.waitForSelector('.hero');await shot('title')
  await click('options');await click('opt quiet');await click('close')
  await click('setup');await page.fill('#seed','ROYAL');await click('new')
  await shot('blind');await click('begin');await shot('play')
  const before=await state()
  await page.reload();await click('setup');await click('resume')
  assert.deepEqual((await state()).hand,before.hand)
  await click('select '+before.hand[0]);await click('discard')
  assert.equal((await state()).dis,3)
  await click('info');await click('close');await click('deckview');await click('close')
  // Exercise real scoring and settlement with a known winning five-card hand.
  await page.evaluate(()=>{
   const key=location.protocol==='file:'?'bt-balatro-1-run':'__balatro-v2:',record=JSON.parse(localStorage.getItem(key)),s=record.data?.run||record
   s.hand.slice(0,5).forEach((id,i)=>Object.assign(s.cards.find(c=>c.id===id),{r:10+i,s:1}))
   localStorage.setItem(key,JSON.stringify(record))
  })
  await page.reload();await click('setup');await click('resume')
  for(const id of (await state()).hand.slice(0,5))await click('select '+id)
  await click('play');await click('cash');await shot('shop')
  await click('inspect packs 0');assert.match(await page.locator('[data-budget]').innerText(),/기본 이자/);await click('buy');await click('inspect choices 0');await click('take')
  assert.equal((await state()).j.length,1)
  await click('next');await click('begin');await click('options');await click('home');await click('collection');await click('cat planet');await click('close')
  assert.deepEqual(errors,[]);await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

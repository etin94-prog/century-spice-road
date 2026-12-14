const {chromium}=require('playwright'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url'),path=require('node:path')
const base=process.argv[2]||'http://127.0.0.1:8249/'
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,768],[390,844],[320,640],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000})
  p.setDefaultTimeout(20000)
  await p.route('**/*',route=>{
   const req=route.request(),url=new URL(req.url())
   if(url.origin!==new URL(base).origin||req.resourceType()==='image'&&!url.pathname.includes('landlord'))return route.abort()
   return route.continue()
  })
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))

  // Phones show drafts in a sheet over the slot. Fold or unfold it the way a
  // player would before touching a control on the other side.
  const sheet=async sel=>{
   const need=await p.evaluate(sel=>{
    const b=document.body;if(!b.classList.contains('picking'))return false
    const el=document.querySelector(sel);if(!el||el.closest('dialog'))return false
    const inside=!!el.closest('.action');return b.classList.contains('peeking')?inside&&!el.offsetParent:!inside&&getComputedStyle(document.querySelector('.action')).position==='fixed'
   },sel)
   if(need)await p.locator('[data-a=peek]:visible').click()
  }
  const click=async a=>{await sheet('[data-a="'+a+'"]');return p.locator('[data-a="'+a+'"]:visible').first().click()}
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('__landlord-v2:')).data.run)
  const check=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('dialog[open]')].some(d=>d.scrollWidth>d.clientWidth)),false)
  const shot=async name=>{if(process.env.LL_SHOTS)await p.screenshot({path:path.join(process.env.LL_SHOTS,name+width+'.png'),fullPage:true})}
  await p.goto(base+'index.html#roguelike',{waitUntil:'domcontentloaded'})
  await p.locator('#roguelike a[href="landlord.html"]').click()
  await p.waitForSelector('[data-a=new]');await check();await shot('home')
  await click('book');await p.fill('#search','고양이');assert(await p.locator('#entries .detail').count()>0);await check();await click('close')
  await click('new');await click('start');await check();await shot('game')
  await p.evaluate(()=>{const k='__landlord-v2:',entry=JSON.parse(localStorage[k]),d=entry.data;d.run.rng=9;localStorage[k]=JSON.stringify(entry)})
  await p.reload({waitUntil:'domcontentloaded'});await click('resume')
  await click('spin');await p.waitForSelector('[data-a=choose]');await check();await shot('pick')
  await click('inspect')
  assert.match(await p.locator('[data-offer-plan]').innerText(),/월세|스핀/)
  await p.locator('dialog[open] [data-a=close]').first().click()
  const first=await state();assert.equal(first.cash,5)
  await p.reload({waitUntil:'domcontentloaded'});await click('resume');assert.deepEqual(await state(),first)
  await click('cell');if(await p.locator('.tip').count())await p.locator('.tip [data-a=cell]').click()
  await check();await click('close')
  await click('settings');await click('fast');await click('close')
  await click('bag');await click('detail');assert.match(await p.locator('[data-removal]').innerText(),/토큰/);await check();await click('close')
  for(let j=0;j<4;j++){
   const s=await state(),k=s.offers.find(k=>!['magpie','coal','gift','snail','turtle','cult'].includes(k))
   if(k){await sheet('[data-a=choose][data-v="'+k+'"]');await p.locator('[data-a=choose][data-v="'+k+'"]').click()}
   else await click('skip')
   if(j===0)assert.match(await p.locator('.ready').textContent(),/스핀당 평균 5코인 순수익/)
   await click('spin')
  }
  assert.equal((await state()).phase,'rent')
  await click('pay');assert.equal((await state()).phase,'symbol')
  await click('skip');await click('choose');assert.equal((await state()).items.length,1)
  await click('item');await click('toggle');await click('close')
  await click('mail');assert.match(await p.locator('dialog[open]').innerText(),/이번 등급 추첨/);await check();await click('close')
  await click('log');await check();await click('close')
  await click('home');await click('new');await click('start')
  for(let j=0;j<5;j++){await click('spin');if(j<4)await click('skip')}
  await click('pay');assert.equal((await state()).phase,'lost')
  // Exercise the two pre-settlement controls across a real storage round trip.
  await click('home');await click('new');await click('start')
  await p.evaluate(()=>{const k='__landlord-v2:',entry=JSON.parse(localStorage[k]),d=entry.data;d.fast=true;d.run.ess=[{k:'oilCan',age:0},{k:'swap',age:0}];localStorage[k]=JSON.stringify(entry)})
  await p.reload({waitUntil:'domcontentloaded'});await click('resume');await click('bag')
  await p.locator('[data-a=bag][data-v=items]:visible').last().click()
  await click('toggleEss');assert((await state()).off.includes('e:oilCan'));await click('toggleEss');await click('close')
  await click('spin');await click('respin');await click('swap')
  const paused=await state();assert.equal(paused.selected,0);assert.equal(paused.canOil,false)
  await p.reload({waitUntil:'domcontentloaded'});await click('resume');assert.deepEqual(await state(),paused)
  await p.locator('[data-a=swap][data-v="1"]').click();assert.equal((await state()).phase,'symbol');await check()
  await p.evaluate(()=>{const k='__landlord-v2:',entry=JSON.parse(localStorage[k]),d=entry.data,g=d.run
   g.items=['bank','bank'];g.since.bank=0;g.bank=8;g.copies={bank:[{since:1,saved:2}]}
   g.boss={hp:1400,max:1500,steps:10,threshold:9};g.prints=[]
   g.replaced=[{k:'ore',pay:1}];localStorage[k]=JSON.stringify(entry)})
  await p.reload({waitUntil:'domcontentloaded'});await click('resume')
  await click('mail');assert.match(await p.locator('dialog[open]').innerText(),/1350/);await check();await click('close')
  await click('log');assert.match(await p.locator('dialog[open]').innerText(),/교체 전/);await check();await click('close')
  await click('item');assert.match(await p.locator('dialog[open]').innerText(),/20 \/ 5/);await check();await click('close')
  assert.deepEqual(errors,[]);console.log(width,'passed');await p.close()
 }
 const p=await browser.newPage()
 await p.goto(pathToFileURL(path.resolve(__dirname,'../dist/landlord.html')).href)
 await p.waitForSelector('[data-a=new]',{timeout:6000})
 assert.match(p.url(),/landlord-local.html$/)
 await p.click('[data-a=new]');await p.click('[data-a=start]');await p.click('[data-a=spin]')
 await p.waitForSelector('[data-a=choose]');console.log('offline passed')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

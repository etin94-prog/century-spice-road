const {chromium}=require('playwright')
const path=require('node:path'),{pathToFileURL}=require('node:url')
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
const assert=require('node:assert/strict')
const errors=[],base=pathToFileURL(path.resolve(__dirname,process.argv[2]||'../landlord-local.html')).href
for(const width of [1366,390,320]){
 const p=await b.newPage({viewport:{width,height:width===1366?768:844}})
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)})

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
 const click=async a=>{await sheet('[data-a='+a+']');return p.locator('[data-a='+a+']:visible').first().click()}
 const shot=n=>process.env.LL_SHOTS&&p.screenshot({path:path.join(process.env.LL_SHOTS,'slot-'+n+width+'.png'),fullPage:true})
 const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const state=()=>p.evaluate(()=>JSON.parse(localStorage['landlord-run-v1']).run)
 await p.goto(base);await click('new');await click('start');await shot('ready');await check()
 // Stop during the first reel animation, before the first automatic payout.
 const rolled=await p.evaluate(()=>{
  document.querySelector('[data-a=spin]').click()
  const drums=document.querySelectorAll('.drum').length
  document.querySelector('[data-a=finishFX]').click()
  return drums
 })
 assert.equal(rolled,5);assert.equal((await state()).cash,5)
 await click('home');await click('new');await click('start')
 await p.evaluate(()=>{const d=JSON.parse(localStorage['landlord-run-v1']),g=d.run;d.mute=true;g.rng=25;g.items=['telescope'];g.since.telescope=-2
 for(const k of ['sun','bee','rain','milk','monkey','coconut','mouse','cheese','wild','buff'])g.bag.push({k,id:++g.serial,age:0,plus:0,hits:0})
 localStorage['landlord-run-v1']=JSON.stringify(d)})
 await p.reload();await click('resume');await click('spin')
 await p.waitForSelector('[data-a=choose]',{timeout:65000});await shot('result');await check()
 const first=await state();assert(first.film.events.length);assert.equal(first.last,first.film.total);assert.equal(first.cash,first.film.cash-1+first.last)
 await click('log');await p.locator('dialog [data-a=replay]').click()
 await click('nextFrame');await check()
 for(let i=0;i<8&&!await p.locator('.links').count();i++)await click('nextFrame')
 assert(await p.locator('.links').count());await shot('synergy')
 await click('backFrame');await click('nextFrame')
 await p.evaluate(()=>{const next=document.querySelector('[data-a=nextFrame]');while(!next.disabled)next.click()})
 assert.match(await p.locator('.ticker').innerText(),/순수익/)
 assert((await p.locator('.payout strong').innerText()).includes(String(first.last)))
 await click('finishFX');assert.deepEqual(await state(),first)
 await p.reload();await click('resume');await click('replay');await p.keyboard.press('Space');assert.deepEqual(await state(),first)
 await click('skip');await p.emulateMedia({reducedMotion:'reduce'});await click('spin');assert.equal(await p.locator('.drum').count(),0);assert.equal(await p.locator('[data-a=finishFX]').count(),0)
 console.log(width,first.film.events.length,'effects',first.last,'coins passed');await p.close()
}
assert.deepEqual(errors,[])
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

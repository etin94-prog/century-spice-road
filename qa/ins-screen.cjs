// Landscape and fullscreen layout check for Inscryption.
// Each viewport reaches a battle and the map. On wide screens the battle must fit one
// screen: no page scroll, the bell and the whole hand row visible, cards not tiny.
// Portrait phones keep the stacked layout. The landscape option is saved and, on a
// portrait phone, shows the rotate prompt with a way out.
//   INS_URL=http://127.0.0.1:8761/ INS_SHOTS=dir node qa/ins-screen.cjs
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.env.INS_URL||'http://127.0.0.1:8761/'
const sizes=[[667,375],[740,360],[844,390],[915,412],[932,430],[1024,768],[1180,820],[1280,720],[1366,768],[1920,1080],[390,844],[768,1024]]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of sizes){
  const touch=Math.min(width,height)<600
  const page=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  page.setDefaultTimeout(20000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const click=a=>page.locator('[data-a="'+a+'"]:enabled').first().click()
  const wide=width>=640&&width/height>=1.3
  await page.goto(url+'inscryption.html')
  await page.waitForSelector('.cover')
  await click('start')
  await page.waitForSelector('.map')
  const map=await page.evaluate(()=>{const m=document.querySelector('.map').getBoundingClientRect();return {top:Math.round(m.top),bottom:Math.round(m.bottom),height:document.documentElement.scrollHeight}})
  if(process.env.INS_SHOTS)await page.screenshot({path:`${process.env.INS_SHOTS}/${width}x${height}-map.png`})
  for(let k=0;k<12&&!await page.$('.battle');k++){
   await page.evaluate(()=>{const b=document.querySelector('.node button:enabled, .sheet .spread button, .sheet .row button:not([data-a=fullMap]):not([data-a=cabin]):not([data-a=deck])');b?.click()})
  }
  await page.waitForSelector('.battle')
  const m=await page.evaluate(()=>{
   const box=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,w:b.width}}
   return {scrollH:document.documentElement.scrollHeight,scrollW:document.documentElement.scrollWidth,wide:document.body.classList.contains('wide'),
    bell:box('[data-a="bell"]'),hand:box('.hand'),board:box('.board'),card:box('.hand .card'),header:box('header'),left:box('.side.left aside')}
  })
  console.log(`${width}x${height}`,m.wide?'wide':'stacked','card',Math.round(m.card.w),'page',m.scrollW+'x'+m.scrollH,'map',map)
  assert.equal(m.wide,wide,'layout choice')
  assert.ok(m.scrollW<=width,'no sideways scroll')
  if(wide){
   assert.ok(m.scrollH<=height+1,'battle fits one screen')
   for(const k of ['bell','hand','board'])assert.ok(m[k].bottom<=height+1&&m[k].top>=-1,k+' on screen')
   assert.ok(m.card.w>=64,'cards readable')
   assert.ok(m.header.bottom<=m.left.top+1||m.header.top>=m.left.bottom,'header does not cover the scale')
  }
  if(process.env.INS_SHOTS)await page.screenshot({path:`${process.env.INS_SHOTS}/${width}x${height}-battle.png`})
  // Play a card and ring the bell from the wide layout.
  await click('hand 0');await click('slot me 0');await click('bell')
  await page.waitForFunction(()=>document.querySelector('[data-a="draw deck"]:enabled,[data-a="draw side"]:enabled'))
  // Screen panel and the saved landscape option.
  await click('display');await page.waitForSelector('[data-a="landscape"]')
  await click('landscape')
  const saved=await page.evaluate(()=>Object.entries(localStorage).some(([k,v])=>k.includes('inscryption')&&v.includes('"landscape":true')))
  assert.ok(saved,'landscape option saved')
  const rotate=await page.evaluate(()=>getComputedStyle(document.getElementById('rotate')).display)
  assert.equal(rotate,width<=760&&height>width?'flex':'none','rotate prompt only on a portrait phone')
  if(rotate==='flex'){
   if(process.env.INS_SHOTS)await page.screenshot({path:`${process.env.INS_SHOTS}/${width}x${height}-rotate.png`})
   await page.click('#rotate [data-a="landscape"]')
   assert.equal(await page.evaluate(()=>getComputedStyle(document.getElementById('rotate')).display),'none')
  }
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('ins screen ok')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

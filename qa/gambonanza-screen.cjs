// Screen modes: short landscape screens fit without scrolling, and the turned
// landscape mode (a phone held upright) keeps drag, dialogs and tips usable.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const file=pathToFileURL(path.resolve(__dirname,'../gambonanza-local.html')).href
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'})
 try{
  async function open(width,height){
   const page=await browser.newPage({viewport:{width,height}})
   page.setDefaultTimeout(30000)
   const errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.goto(file);await page.waitForSelector('[data-act="tutorial"]')
   const click=a=>page.locator('[data-act="'+a+'"]:visible').last().click()
   const idle=()=>page.waitForSelector('#game:not([inert])')
   const over=()=>page.evaluate(()=>{const m=document.querySelector('main');return m.scrollHeight-m.clientHeight})
   const run=()=>page.evaluate(()=>{const v=JSON.parse(localStorage.getItem('gambonanza-v1'));return (v.data||v).run})
   return {page,errors,click,idle,over,run}
  }
  // The tutorial's first stage, ending in the shop.
  async function toShop({click,idle},shots){
   await click('tutorial');await click('start');await click('cell:17');await click('cell:12');await idle();await shots('battle')
   await click('cell:12');await click('cell:6');await idle();await click('cell:6');await click('cell:1');await click('promote:Q');await idle()
   await click('cell:1');await click('cell:13');await idle();await shots('reward')
   await click('shop');await idle();await shots('shop')
  }
  for(const [width,height] of [[667,375],[844,390],[932,430]]){
   const s=await open(width,height)
   const shots=async name=>assert.ok(await s.over()<=1,name+' scrolls at '+width+'x'+height)
   await shots('home');await toShop(s,shots)
   assert.deepEqual(s.errors,[]);await s.page.close()
   console.log(width+'x'+height,'fits')
  }
  const s=await open(390,844),{page}=s
  await s.click('landscape')
  assert.ok(await page.evaluate(()=>document.documentElement.classList.contains('turned')))
  await s.click('tutorial');await s.click('start');await s.idle()
  const middle=async sel=>{const b=await page.locator(sel).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}}
  const a=await middle('[data-act="cell:17"]'),b=await middle('[data-act="cell:12"]'),m={x:(a.x+b.x)/2,y:(a.y+b.y)/2}
  await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(m.x,m.y,{steps:5})
  const ghost=await page.evaluate(()=>{const r=document.querySelector('.flight.dragged').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})
  assert.ok(Math.hypot(ghost.x-m.x,ghost.y-m.y)<3,'dragged piece stays under the finger')
  await page.mouse.move(b.x,b.y,{steps:5});await page.mouse.up();await s.idle()
  assert.equal((await s.run()).turn,1)
  await s.click('info')
  const d=await page.evaluate(()=>{const r=document.querySelector('dialog').getBoundingClientRect();return {x:r.x,y:r.y,r:r.right,b:r.bottom,w:r.width,h:r.height}})
  assert.ok(d.x>=0&&d.y>=0&&d.r<=390&&d.b<=844&&d.h>d.w,'dialog is turned and on screen')
  await page.keyboard.press('Escape')
  await s.click('cell:12');await s.click('cell:6');await s.idle();await s.click('cell:6');await s.click('cell:1');await s.click('promote:Q');await s.idle()
  await s.click('cell:1');await s.click('cell:13');await s.idle();await s.click('shop');await s.idle()
  const t=await page.locator('.listing .tipTarget').first().boundingBox()
  await page.mouse.move(t.x+t.width/2,t.y+t.height/2)
  const tip=await page.evaluate(()=>{const e=document.querySelector('.itemTip');const r=e.getBoundingClientRect();return {hidden:e.hidden,x:r.x,y:r.y,r:r.right,b:r.bottom}})
  assert.ok(!tip.hidden&&tip.x>=0&&tip.y>=0&&tip.r<=390&&tip.b<=844,'tip shows on screen')
  assert.ok(tip.x>=t.x+t.width-2||tip.b<=t.y+2||tip.y>=t.y+t.height-2||tip.r<=t.x+2,'tip does not cover its item')
  assert.equal(await s.over(),0,'turned shop fits')
  await s.click('landscape')
  assert.ok(!(await page.evaluate(()=>document.documentElement.classList.contains('turned'))))
  assert.deepEqual(s.errors,[])
  console.log('turned landscape: drag, dialog, tip OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

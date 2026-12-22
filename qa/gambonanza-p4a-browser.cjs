// E4-P4a in the page: a drag released past the board edge, on an illegal square, or cancelled by the
// system leaves the run and the board untouched; the next tap still works.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const file=pathToFileURL(path.resolve(__dirname,'../gambonanza-local.html')).href
;(async()=>{
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 try{
  for(const [w,h] of [[390,844],[844,390],[1366,768]]){
   const page=await browser.newPage({viewport:{width:w,height:h}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
   await page.goto(file);await page.waitForSelector('[data-act="tutorial"]')
   const click=a=>page.locator('[data-act="'+a+'"]:visible').last().click(),idle=()=>page.waitForSelector('#game:not([inert])')
   const run=()=>page.evaluate(()=>{const v=JSON.parse(localStorage.getItem('gambonanza-v1'));return (v.data||v).run})
   const mid=async sel=>{const b=await page.locator(sel).boundingBox();return {x:b.x+b.width/2,y:b.y+b.height/2}}
   await click('tutorial');await click('start');await idle()
   const before=JSON.stringify(await run()),a=await mid('[data-act="cell:17"]')
   const clean=async why=>{
    await page.waitForTimeout(50)
    assert.equal(await page.locator('.flight.dragged').count(),0,why+' ghost left '+w)
    assert.equal(await page.locator('.dragTarget,.dragOrigin').count(),0,why+' marks left '+w)
    assert.equal(JSON.stringify(await run()),before,why+' changed the run '+w)
   }
   // Past the board edge, beyond the viewport side.
   await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(a.x+20,a.y,{steps:3});await page.mouse.move(w-1,2,{steps:8})
   assert.equal(await page.locator('.flight.dragged').count(),1);await page.mouse.up();await clean('edge release')
   // An illegal square (the piece's own neighbour that is not a target).
   const bad=await mid('[data-act="cell:24"]')
   await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(bad.x,bad.y,{steps:6});await page.mouse.up();await clean('illegal square')
   // The system takes the pointer (incoming call, edge gesture).
   await page.mouse.move(a.x,a.y);await page.mouse.down();await page.mouse.move(a.x,a.y-40,{steps:4})
   assert.equal(await page.locator('.flight.dragged').count(),1)
   await page.evaluate(()=>{window.__pid=null;document.addEventListener('pointermove',e=>window.__pid=e.pointerId,{once:true})});await page.mouse.move(a.x,a.y-42)
   await page.evaluate(()=>document.dispatchEvent(new PointerEvent('pointercancel',{pointerId:window.__pid,bubbles:true})))
   assert.equal(await page.locator('.flight.dragged').count(),0,'cancel kept the ghost '+w)
   await page.mouse.up();await clean('pointercancel')
   // The tutorial move still goes through by tapping.
   await click('cell:17');await click('cell:12');await idle()
   assert.notEqual(JSON.stringify(await run()),before,'tap after cancelled drags did nothing '+w)
   assert.deepEqual(errors,[]);await page.close();console.log(w+'x'+h,'edge, illegal and cancelled drags leave no trace')
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})

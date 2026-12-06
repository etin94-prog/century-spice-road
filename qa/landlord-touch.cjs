// Phone layout: the slot and spin lever fit one screen, drafts open as a sheet
// that folds away, and a second finger tap on the lever never takes a card.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../landlord-local.html')).href
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  for(const [width,height] of [[390,844],[375,667],[360,740],[844,390]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
   p.setDefaultTimeout(30000)
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   const url=base.startsWith('file:')?base:base+'landlord.html'
   await p.goto(url);await p.tap('[data-a=new]');await p.tap('[data-a=start]')
   const box=s=>p.evaluate(s=>{const r=document.querySelector(s)?.getBoundingClientRect();return r&&{top:r.top,bottom:r.bottom,height:r.height}},s)
   const fits=()=>p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+2&&document.documentElement.scrollWidth<=innerWidth)
   assert(await fits(),width+': game screen scrolls')
   const spin=await box('[data-a=spin]'),grid=await box('.grid')
   assert(spin.bottom<=height&&spin.height>=48,width+': spin lever off screen or small')
   assert(grid.height>=160,width+': reels too small')
   for(const el of await p.locator('.game button:visible').all()){
    const r=await el.boundingBox();assert(r.height>=36,width+': small target '+await el.innerText())
   }
   await p.evaluate(()=>{const k='__landlord-v2:';if(localStorage[k]){const e=JSON.parse(localStorage[k]);e.data.fast=true;localStorage[k]=JSON.stringify(e)}else{const d=JSON.parse(localStorage['landlord-run-v1']);d.fast=true;localStorage['landlord-run-v1']=JSON.stringify(d)}})
   await p.reload();await p.tap('[data-a=resume]')
   // Double tap: the second touch lands where the sheet appears.
   const at=await p.locator('[data-a=spin]').boundingBox(),x=at.x+at.width/2,y=at.y+at.height/2
   await p.touchscreen.tap(x,y);await p.touchscreen.tap(x,y)
   const run=()=>p.evaluate(()=>localStorage['__landlord-v2:']?JSON.parse(localStorage['__landlord-v2:']).data.run:JSON.parse(localStorage['landlord-run-v1']).run)
   let g=await run();assert.equal(g.phase,'symbol');assert.equal(g.bag.length,5,width+': double tap took a card')
   if(width<800){
    assert(await p.evaluate(()=>getComputedStyle(document.querySelector('.action')).position==='fixed'),'draft is a sheet')
    await p.waitForTimeout(300);const sheet=await box('.action');assert(sheet.bottom<=height+1&&sheet.top>height*.15)
    await p.tap('.ledger .floor');assert(await p.evaluate(()=>document.body.classList.contains('peeking')),'tap on dimmed slot folds sheet')
    assert((await box('.action')).height<90,'folded sheet is one bar')
    assert((await box('.grid')).bottom<=(await box('.action')).top,'folded sheet clears the reels')
    await p.tap('[data-a=peek]');assert.equal(await p.locator('[data-a=choose]:visible').count(),3)
   }
   await p.waitForTimeout(450)
   await p.locator('[data-a=choose]').first().tap()
   g=await run();assert.equal(g.bag.length,6);assert.equal(g.phase,'spin')
   assert(await fits(),width+': scroll after pick')
   assert.deepEqual(errors,[]);console.log(width+'x'+height,'touch passed');await p.close()
  }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})

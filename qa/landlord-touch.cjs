// Phone layout: the slot and spin lever fit one screen, drafts open as a sheet
// that folds away, and a second finger tap on the lever never takes a card.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../landlord-local.html')).href
async function main(){
 // Installed Chrome locally, Playwright's Chromium on the deploy runner.
 const b=await chromium.launch({channel:'chrome',headless:true}).catch(()=>chromium.launch({headless:true}))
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
   // Partner glow without hover: the sun points at both flowers on the reels.
   const edit=async src=>{
    await p.evaluate(src=>{const k=localStorage['__landlord-v2:']?'__landlord-v2:':'landlord-run-v1',e=JSON.parse(localStorage[k]),d=k==='landlord-run-v1'?e:e.data;new Function('d','g',src)(d,d.run);localStorage[k]=JSON.stringify(e)},src)
    await p.reload();await p.tap('[data-a=resume]');await p.waitForTimeout(450)
   }
   await edit("g.offers=['sun','milk','cow'];g.board[0]={k:'flower',id:++g.serial,notes:[]};g.board[7]={k:'flower',id:++g.serial,notes:[]};g.bag.push({k:'flower',id:g.serial-1,age:0,plus:0,hits:0},{k:'flower',id:g.serial,age:0,plus:0,hits:0})")
   await p.locator('.seeBoard').first().tap()
   const flowers=(await run()).board.filter(x=>x?.k==='flower').length
   assert(flowers>=2);assert.equal(await p.locator('.partnerGlow').count(),flowers,width+': partner glow')
   if(width<800){
    assert(await p.evaluate(()=>document.body.classList.contains('peeking')),'see on board folds the sheet')
    assert.match(await p.locator('.focusNote').innerText(),new RegExp(flowers+'칸'))
    assert((await box('.grid')).bottom<=(await box('.action')).top)
    await p.tap('[data-a=peek]')
   }else await p.locator('.seeBoard').first().tap()
   assert.equal(await p.locator('.partnerGlow').count(),0,width+': glow cleared')
   // A tap on a reel symbol opens a note; a second tap opens the full record.
   if(width<800)await p.tap('[data-a=peek]')
   await p.locator('.grid [data-a=cell]').first().tap()
   assert.equal(await p.locator('.tip').count(),1,width+': symbol note')
   const tip=await box('.tip');assert(tip.top>=0&&tip.bottom<=height)
   await p.locator('.grid [data-a=cell]').first().tap()
   assert.equal(await p.locator('.tip').count(),0);assert(await p.locator('dialog[open]').count())
   await p.tap('dialog [data-a=close]')
   if(width<800)await p.tap('[data-a=peek]')
   await p.waitForTimeout(450)
   await p.locator('[data-a=choose]').first().tap()
   g=await run();assert.equal(g.bag.length,8);assert.equal(g.phase,'spin')
   assert(await fits(),width+': scroll after pick')
   // Rent notice, result and the pre-settlement swap stay on one screen.
   const onScreen=async(sel,phase)=>{
    assert(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+12),width+': '+phase+' scrolls')
    const r=await box(sel);assert(r&&r.bottom<=height+1,width+': '+phase+' button off screen')
   }
   await edit("g.left=0;g.phase='rent';g.cash=12;g.items=['bank','jar'];g.bank=9;g.jar=4");await onScreen('[data-a=pay]','rent')
   await edit("g.phase='won';g.won=true;g.paid=12");await onScreen('[data-a=home]:not(header *)','won')
   await edit("g.phase='spin';g.won=false;g.left=3;g.ess=[{k:'oilCan',age:0},{k:'swap',age:0}]")
   await p.tap('[data-a=spin]');await onScreen('[data-a=settle]','swap')
   const last=await p.locator('.grid [data-a=swap]').last().boundingBox();if(width<800)assert(last.y+last.height<=(await box('.action')).top+1,width+': swap cell under the dock')
   // Eight choices: compact cards, and the last one scrolls clear of the buttons.
   await edit("g.phase='symbol';g.current={kind:'symbol'};g.offers=['cat','egg','bee','sun','rain','milk','cow','flower']")
   if(width<800){
    for(const r of await p.locator('.offer').all())assert((await r.boundingBox()).height<110,width+': eight choices stay compact')
    await p.locator('[data-a=choose]').last().scrollIntoViewIfNeeded()
    const card=await p.locator('[data-a=choose]').last().boundingBox(),tools=await box('.picktools')
    assert(card.y+card.height<=tools.top+1,width+': last choice hidden under the buttons')
   }
   await p.waitForTimeout(450);await p.locator('[data-a=choose]').last().tap()
   assert.equal((await run()).bag.at(-1).k,'flower')
   assert.deepEqual(errors,[]);console.log(width+'x'+height,'touch passed');await p.close()
  }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})

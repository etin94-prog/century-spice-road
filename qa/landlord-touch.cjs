// Phone layout: the slot and spin lever fit one screen, drafts open as a sheet
// that folds away, and a second finger tap on the lever never takes a card.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
const base=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../landlord-local.html')).href
async function main(){
 // Installed Chrome locally, Playwright's Chromium on the deploy runner.
 const b=await chromium.launch({channel:'chrome',headless:true}).catch(()=>chromium.launch({headless:true}))
 try{
  for(const [width,height] of [[390,844],[375,667],[360,740],[844,390],[740,360],[667,375]]){
   const tall=height>width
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
   if(!tall){
    // Landscape: three cards and the skip button beside the reels, no scrolling.
    await p.waitForTimeout(300)
    assert(await p.evaluate(()=>document.documentElement.classList.contains('land')),width+': landscape layout')
    const tools=await box('.picktools'),cards=await p.locator('.offer').all()
    assert(tools.bottom<=height,width+': skip button off screen')
    assert((await cards.at(-1).boundingBox()).y+(await cards.at(-1).boundingBox()).height<=tools.top+1,width+': third card under the buttons')
    assert((await box('.grid')).height>=140,width+': reels squeezed by the draft')
    // Long rules must not push the third card underneath the sticky controls.
    assert(await p.evaluate(()=>{
     const rules=[...document.querySelectorAll('.offer .rule')]
     const saved=rules.map(el=>el.innerHTML)
     try{
      for(const el of rules)el.textContent='인접한 심볼이 다섯 개 이상일 때 이번 스핀에 획득하는 코인이 두 배가 됩니다. '.repeat(4)
      const top=document.querySelector('.picktools').getBoundingClientRect().top
      return rules.length===3&&rules.every(el=>{
       const target=el.closest('.take').getBoundingClientRect()
       return target.height>=40&&target.bottom<=top+1&&el.getBoundingClientRect().bottom<=target.bottom+1
      })
     }finally{rules.forEach((el,i)=>{el.innerHTML=saved[i]})}
    }),width+': long description overlaps draft controls')
   }
   if(tall){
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
   if(tall){
    assert(await p.evaluate(()=>document.body.classList.contains('peeking')),'see on board folds the sheet')
    assert.match(await p.locator('.focusNote').innerText(),new RegExp(flowers+'칸'))
    assert((await box('.grid')).bottom<=(await box('.action')).top)
    await p.tap('[data-a=peek]')
   }else await p.locator('.seeBoard').first().tap()
   assert.equal(await p.locator('.partnerGlow').count(),0,width+': glow cleared')
   // A tap on a reel symbol opens a note; a second tap opens the full record.
   if(tall)await p.tap('[data-a=peek]')
   await p.locator('.grid [data-a=cell]').first().tap()
   assert.equal(await p.locator('.tip').count(),1,width+': symbol note')
   const tip=await box('.tip');assert(tip.top>=0&&tip.bottom<=height)
   await p.locator('.grid [data-a=cell]').first().tap()
   assert.equal(await p.locator('.tip').count(),0);assert(await p.locator('dialog[open]').count())
   await p.tap('dialog [data-a=close]')
   if(tall)await p.tap('[data-a=peek]')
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
   const last=await p.locator('.grid [data-a=swap]').last().boundingBox();if(tall)assert(last.y+last.height<=(await box('.action')).top+1,width+': swap cell under the dock')
   // Eight choices: compact cards, and the last one scrolls clear of the buttons.
   await edit("g.phase='symbol';g.current={kind:'symbol'};g.offers=['cat','egg','bee','sun','rain','milk','cow','flower']")
   for(const r of await p.locator('.offer').all())assert((await r.boundingBox()).height<110,width+': eight choices stay compact')
   await p.locator('[data-a=choose]').last().scrollIntoViewIfNeeded()
   const card=await p.locator('[data-a=choose]').last().boundingBox(),tools=await box('.picktools')
   assert(card.y+card.height<=tools.top+1,width+': last choice hidden under the buttons')
   await p.waitForTimeout(450);await p.locator('[data-a=choose]').last().tap()
   assert.equal((await run()).bag.at(-1).k,'flower')
   assert.deepEqual(errors,[]);console.log(width+'x'+height,'touch passed');await p.close()
  }
  // Landscape mode button on a phone held upright: full screen where allowed,
  // and the page drawn sideways when the browser will not lock the orientation.
  for(const [width,height] of [[390,844],[360,740]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true})
   p.setDefaultTimeout(30000)
   const errors=[];p.on('pageerror',e=>errors.push(e.message))
   await p.goto(base.startsWith('file:')?base:base+'landlord.html');await p.tap('[data-a=new]');await p.tap('[data-a=start]')
   await p.evaluate(()=>{const k='__landlord-v2:';if(localStorage[k]){const e=JSON.parse(localStorage[k]);e.data.fast=true;localStorage[k]=JSON.stringify(e)}else{const d=JSON.parse(localStorage['landlord-run-v1']);d.fast=true;localStorage['landlord-run-v1']=JSON.stringify(d)}})
   await p.reload();await p.tap('[data-a=resume]')
   await p.tap('[data-a=turn]');await p.waitForTimeout(300)
   const cls=()=>p.evaluate(()=>document.documentElement.className)
   assert.match(await cls(),/turned/);assert.match(await cls(),/land/)
   const inView=async s=>{const r=await p.locator(s).first().boundingBox();return r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1}
   // Upright to the player: the game's top edge is on the screen's right.
   const hd=await p.locator('header').boundingBox(),gr=await p.locator('.grid').boundingBox()
   assert(hd.x>gr.x+gr.width-1,width+': turned view runs the wrong way')
   assert(await inView('[data-a=spin]'),width+': spin lever outside the turned view')
   assert(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth+1),width+': turned view scrolls')
   await p.tap('[data-a=spin]');await p.waitForSelector('.offer');await p.waitForTimeout(450)
   assert(await inView('[data-a=skip]'),width+': skip outside the turned view')
   assert(await inView('.offer:nth-child(3) [data-a=choose]'),width+': third card outside the turned view')
   await p.locator('[data-a=choose]').first().tap()
   await p.locator('.grid [data-a=cell]').nth(2).tap()
   if(await p.locator('.tip').count())assert(await inView('.tip'),width+': symbol note outside the turned view')
   await p.tap('[data-a=book]');assert(await inView('dialog[open] [data-a=close]'),width+': dialog close button outside')
   await p.tap('dialog [data-a=close]')
   await p.tap('[data-a=turn]');assert.doesNotMatch(await cls(),/turned/,width+': landscape mode does not switch off')
   assert.deepEqual(errors,[]);console.log(width+'x'+height,'turned view passed');await p.close()
  }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exit(1)})

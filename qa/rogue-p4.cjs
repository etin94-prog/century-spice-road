// P4 input and restore checks that a browser can decide without a person, for the nine games.
// Every check starts from the fixed scene in qa/scenes/<game>.json, so results are comparable between runs.
//  restore   first action → save → reload → resume gives the same run
//  double    a double tap on the first action ends in the same run as one tap, or as two separate taps (never a third state)
//  hidden    hiding and showing the page (app switch) does not change the run
//  fit       no horizontal overflow at the size tested
//  mute      the mute control, where the first screen has one, survives a reload and silences deskVolume
// Real-device touch feel and listening are not covered here.
// NODE_PATH must include Playwright.  node qa/rogue-p4.cjs [game ...] [--size=1366x768,390x844,844x390]
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {games,state,maybe,until}=require('./scene-games.cjs')
const novice=process.argv.includes('--novice'),out=path.resolve(process.argv.find(s=>s.startsWith('--out='))?.slice(6)||path.join(__dirname,'../.rogue-qa'))
fs.mkdirSync(out,{recursive:true})
const port=Number(process.env.SCENE_PORT||18942),base='http://127.0.0.1:'+port
const names=process.argv.slice(2).filter(a=>!a.startsWith('--'))
const sizes=(process.argv.find(a=>a.startsWith('--size='))?.slice(7)||(novice?'390x844':'1366x768,390x844,844x390')).split(',').map(s=>s.split('x').map(Number))
// Wall-clock fields a game stores (listed per game as `clock`) are not part of the run.
const loops=Number(process.argv.find(s=>s.startsWith('--cycles='))?.slice(9)||3)
assert(Number.isInteger(loops)&&loops>0&&loops<=100)
function advanced(id,a,b){
 switch(id){
 case 'ins':return b.b.hand.length<a.b.hand.length&&b.b.me.some(Boolean)
 case 'rh':return b.turn>a.turn||b.hand.length<a.hand.length||b.phase==='choose'
 case 'dng':return b.b.round>a.b.round||b.b.sides[0].stood||!!b.b.result||b.b.sides[0].draw.length<a.b.sides[0].draw.length
 case 'guseulbi':return b.phase==='place'&&!!b.hand
 case 'passant':return b.b.turn>a.b.turn
 case 'gambonanza':case 'landlord':return b.turn>(a.turn||0)
 case 'cloverpit':return JSON.parse(b).spins<JSON.parse(a).spins
 case 'balatro':return b.left<a.left||b.dis<a.dis
 }
 throw Error(id)
}
let clock=[]
const plain=x=>JSON.stringify(x,(k,v)=>clock.includes(k)?undefined:v)
const same=(x,y)=>plain(x)===plain(y)
;(async()=>{
 const server=spawn(process.execPath,[path.join(__dirname,'scene-serve.cjs'),String(port)],{env:{...process.env,SCENE_NO_OBSERVE:'1'},stdio:'ignore',windowsHide:true})
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 let failed=0
 try{
  for(let n=0;n<80;n++){try{if((await fetch(base+'/__scenes')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
  for(const id of names.length?names:Object.keys(games)){
   const g=games[id];assert(g,'unknown game '+id);clock=g.clock||[]
   const file=path.join(__dirname,'scenes',id+'.json')
   if(!fs.existsSync(file)){failed++;console.log('FAIL',id,'no scene file');continue}
   const scene=JSON.parse(fs.readFileSync(file,'utf8'))
   for(const [width,height] of sizes){
    const tag=id+' '+width+'x'+height,notes=[];let step='open'
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:novice||width<1000}),errors=[]
    let p=await ctx.newPage()
    // The opponent may still be scheduled after a hit on slower machines.
    const settled=async()=>{
     if(id==='dng')await until(p,g,s=>s.phase!=='battle'||!s.b.turn||!!s.b.pending||!!s.b.result)
     return state(p,g)
    }
    const report=path.join(out,(novice?'eyes-':'p4-')+id+'-'+width+'x'+height+'.json')
    fs.writeFileSync(report,'null')
    p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message))
    const open=async(extra={})=>{await p.goto(base+'/__scenes');await p.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},{...scene.storage,...extra});await p.goto(base+'/'+g.page);await g.resume(p,g)}
    const one=l=>width<1000?l.tap():l.click(),two=async l=>{
     if(width>=1000)return l.dblclick({delay:40})
     await l.scrollIntoViewIfNeeded()
     const box=await l.boundingBox()
     assert(box,'missing touch target')
     const x=box.x+box.width/2,y=box.y+box.height/2
     await p.touchscreen.tap(x,y);await p.waitForTimeout(40);await p.touchscreen.tap(x,y)
    }
    try{
     if(novice){
      const results=[]
      for(const bot of ['B1','B2']){
       step=bot;await open();const before=await state(p,g)
       const trace=await require('./rogue-eyes.cjs').attempt(p,id,bot)
       await p.waitForTimeout(1600)
       const after=await state(p,g)
       const progress=!!advanced(id,before,after)
       assert.deepEqual(errors,[])
       results.push({bot,trace,advanced:progress})
       console.log(id,bot,progress?'changed':'unchanged',trace.join(' → '))
      }
      fs.writeFileSync(path.join(out,'eyes-'+id+'-'+width+'x'+height+'.json'),JSON.stringify(results))
      assert(results[1].advanced,'B2 failed to advance')
      await ctx.close();continue
     }
     // restore
     await open();const start=await state(p,g)
     // A cancelled pointer gesture must not spend a move or currency.
     step='cancelled gesture'
     const cancelled=await p.evaluate(()=>{
      const btn=[...document.querySelectorAll('button:enabled')].find(el=>{
       const b=el.getBoundingClientRect()
       return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
      })
      if(!btn)return false
      const b=btn.getBoundingClientRect()
      for(const t of ['pointerdown','pointercancel'])btn.dispatchEvent(new PointerEvent(t,{pointerType:'touch',pointerId:7,bubbles:true,clientX:b.x+b.width/2,clientY:b.y+b.height/2}))
      return true
     })
     assert(cancelled&&same(start,await state(p,g)),'cancelled gesture failed')
     step='first action';await g.first(p,g,one);await p.waitForTimeout(500);const single=await settled()
     assert(!same(single,start),'the first action changed nothing')
     if(width===390){
      // Use only data already persisted before unload handlers get a chance to run.
      step='cold restore'
      const fresh=await browser.newContext({viewport:{width:height,height:width},hasTouch:true,storageState:await ctx.storageState()})
      try{
       const restored=await fresh.newPage()
       restored.on('pageerror',e=>errors.push(e.message))
       await restored.goto(base+'/'+g.page)
       await (g.back||g.resume)(restored,g)
       await restored.waitForTimeout(600)
       assert(same(single,await state(restored,g)),'cold restore changed saved action')
       assert(await restored.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'cold restore overflow')
       notes.push('cold restore')
      }finally{await fresh.close()}
     }
     step='reload';await p.reload();await (g.back||g.resume)(p,g);await p.waitForTimeout(600);assert(same(await state(p,g),single),'reload changed the run')
     // hidden / shown
     await p.evaluate(()=>{for(const hidden of [true,false]){Object.defineProperty(document,'visibilityState',{value:hidden?'hidden':'visible',configurable:true});Object.defineProperty(document,'hidden',{value:hidden,configurable:true});document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event(hidden?'pagehide':'pageshow'))}})
     await p.waitForTimeout(400);assert(same(await state(p,g),single),'hiding the page changed the run')
     // fit
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow')
     // B8: rotate, suspend, then reopen the saved game in fresh pages.
     step='rotation'
     await p.setViewportSize({width:height,height:width});await p.waitForTimeout(420)
     const clipped=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?
      [...document.querySelectorAll('body *')].map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])
       .filter(x=>x[2]>innerWidth+1).sort((a,b)=>b[2]-a[2]).slice(0,5):null)
     assert(!clipped,'rotated overflow '+JSON.stringify(clipped))
     if(id==='cloverpit'&&height===768){
      const handle=p.locator('.machine .handle')
      await handle.scrollIntoViewIfNeeded()
      assert(await handle.evaluate(el=>{
       const r=el.getBoundingClientRect()
       return r.right<=innerWidth&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+0.15*r.height))
      }),'rotated lever not reachable')
     }
     await p.setViewportSize({width,height})
     const heap=[]
     if(width===390){
      step='B8 repeated resume'
      for(let i=0;i<loops;i++){
       await p.close();p=await ctx.newPage()
       p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message))
       await p.goto(base+'/'+g.page);await (g.back||g.resume)(p,g)
       await p.waitForTimeout(400)
       assert(same(single,await state(p,g)),'reopen '+i+' changed the run')
       heap.push(await p.evaluate(()=>performance.memory?.usedJSHeapSize??null))
      }
     }
     // two separate taps, for comparison with the double tap
     let twice=single
     p.setDefaultTimeout(3000)
     try{await g.first(p,g,one);await p.waitForTimeout(500);twice=await settled()}
     catch(e){if(e.name!=='TimeoutError')throw e;notes.push('second separate tap not available')}
     finally{p.setDefaultTimeout(60000)}
     if(width===390){
      step='presentation parity'
      const key='stage-v1-'+g.page.replace('.html','')
      await open({[key]:JSON.stringify({motion:0,effects:0,music:0,room:0})})
      assert(await p.evaluate(()=>window.RogueStage?.still()),'missing presentation preferences')
      await g.first(p,g,one);await p.waitForTimeout(500)
      assert(same(single,await settled()),'presentation changed persisted state')
      assert.equal(await p.locator('[data-stage-pop]').count(),0)
      notes.push('presentation parity')
     }
     // double tap from the same scene
     step='double tap';await open();await g.first(p,g,two);await p.waitForTimeout(1200);const dbl=await settled()
     const diff=(x,y,d=0)=>typeof x==='string'?'(text save)':Object.keys({...x,...y}).filter(k=>!same(x?.[k],y?.[k])).map(k=>x?.[k]&&y?.[k]&&typeof x[k]==='object'&&typeof y[k]==='object'&&d<3?k+'{'+diff(x[k],y[k],d+1)+'}':k+': '+JSON.stringify(x?.[k])?.slice(0,60)+' → '+JSON.stringify(y?.[k])?.slice(0,60)).join(' ; ')
     assert(same(dbl,single)||same(dbl,twice),'a double tap reached a state that neither one tap nor two taps reach · vs one tap: '+diff(single,dbl))
     notes.push('double tap = '+(same(dbl,single)?'one tap':'two taps'))
     // mute
     step='mute'
     // Use a fresh decision scene so a double tap cannot leave a blocking modal.
     await open()
     const volume=()=>p.evaluate(()=>window.deskVolume?.()??null)
     if(['rh','landlord','passant'].includes(id))await p.locator('[data-a=settings]:visible').first().click()
     if(id==='gambonanza')await p.locator('[data-act=info]:visible').first().click()
     const mute=g.mute||{passant:'#sound',balatro:'[data-a="quick mute"]:visible',gambonanza:'[data-act=sound]:visible'}[id]
     const beforeMute=await volume()
     if(mute&&await maybe(p,mute,4500)){
      assert.notEqual(beforeMute,null,'missing volume probe')
      const quiet=await p.evaluate(()=>typeof window.deskVolume==='function'?window.deskVolume():null)
      assert.notEqual(quiet,beforeMute,'mute button did not toggle')
      if(quiet!==0){await p.locator(mute).first().click();assert.equal(await volume(),0)}
      await p.reload();await (g.back||g.resume)(p,g);await p.waitForTimeout(400)
      const after=await p.evaluate(()=>typeof window.deskVolume==='function'?window.deskVolume():null)
      assert.equal(after,0,'mute did not survive a reload');notes.push('mute volume 0 kept')
     }else throw Error('mute control unavailable '+mute)
     assert.deepEqual(errors,[])
     fs.writeFileSync(report,JSON.stringify({id,width,height,heap,notes,pass:true}))
     console.log('PASS',tag,'·',notes.join(' · '))
    }catch(e){failed++;console.log('FAIL',tag,'· at',step,'·',String(e.message).split('\n')[0],errors.length?'· page errors '+errors.join(' | '):'')}
    await ctx.close()
   }
  }
 }finally{await browser.close();server.kill()}
 process.exitCode=failed?1:0
})()

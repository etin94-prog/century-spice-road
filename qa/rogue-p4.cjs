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
const {games,state,maybe}=require('./scene-games.cjs')
const port=Number(process.env.SCENE_PORT||18942),base='http://127.0.0.1:'+port
const names=process.argv.slice(2).filter(a=>!a.startsWith('--'))
const sizes=(process.argv.find(a=>a.startsWith('--size='))?.slice(7)||'1366x768,390x844,844x390').split(',').map(s=>s.split('x').map(Number))
// Wall-clock fields a game stores (listed per game as `clock`) are not part of the run.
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
    const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<1000}),p=await ctx.newPage(),errors=[]
    p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(e.message))
    const open=async()=>{await p.goto(base+'/__scenes');await p.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},scene.storage);await p.goto(base+'/'+g.page);await g.resume(p,g)}
    const one=l=>l.click(),two=l=>l.dblclick({delay:40})
    try{
     // restore
     await open();const start=await state(p,g)
     step='first action';await g.first(p,g,one);await p.waitForTimeout(500);const single=await state(p,g)
     assert(!same(single,start),'the first action changed nothing')
     step='reload';await p.reload();await (g.back||g.resume)(p,g);await p.waitForTimeout(600);assert(same(await state(p,g),single),'reload changed the run')
     // hidden / shown
     await p.evaluate(()=>{for(const hidden of [true,false]){Object.defineProperty(document,'visibilityState',{value:hidden?'hidden':'visible',configurable:true});Object.defineProperty(document,'hidden',{value:hidden,configurable:true});document.dispatchEvent(new Event('visibilitychange'));dispatchEvent(new Event(hidden?'pagehide':'pageshow'))}})
     await p.waitForTimeout(400);assert(same(await state(p,g),single),'hiding the page changed the run')
     // fit
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow')
     // two separate taps, for comparison with the double tap
     let twice=single
     try{await g.first(p,g,one);await p.waitForTimeout(500);twice=await state(p,g)}catch{notes.push('second separate tap not available')}
     // double tap from the same scene
     step='double tap';await open();await g.first(p,g,two);await p.waitForTimeout(1200);const dbl=await state(p,g)
     const diff=(x,y,d=0)=>typeof x==='string'?'(text save)':Object.keys({...x,...y}).filter(k=>!same(x?.[k],y?.[k])).map(k=>x?.[k]&&y?.[k]&&typeof x[k]==='object'&&typeof y[k]==='object'&&d<3?k+'{'+diff(x[k],y[k],d+1)+'}':k+': '+JSON.stringify(x?.[k])?.slice(0,60)+' → '+JSON.stringify(y?.[k])?.slice(0,60)).join(' ; ')
     assert(same(dbl,single)||same(dbl,twice),'a double tap reached a state that neither one tap nor two taps reach · vs one tap: '+diff(single,dbl))
     notes.push('double tap = '+(same(dbl,single)?'one tap':'two taps'))
     // mute
     step='mute';if(g.mute&&await maybe(p,g.mute,2500)){
      const quiet=await p.evaluate(()=>typeof window.deskVolume==='function'?window.deskVolume():null)
      await p.reload();await (g.back||g.resume)(p,g);await p.waitForTimeout(400)
      const after=await p.evaluate(()=>typeof window.deskVolume==='function'?window.deskVolume():null)
      assert.equal(after,quiet,'mute did not survive a reload');notes.push('mute volume '+quiet+' kept')
     }else notes.push('mute control not on this screen: not checked')
     assert.deepEqual(errors,[])
     console.log('PASS',tag,'·',notes.join(' · '))
    }catch(e){failed++;console.log('FAIL',tag,'· at',step,'·',String(e.message).split('\n')[0],errors.length?'· page errors '+errors.join(' | '):'')}
    await ctx.close()
   }
  }
 }finally{await browser.close();server.kill()}
 process.exitCode=failed?1:0
})()

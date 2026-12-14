// Plays each game to its first real decision through the page and stores the save as a fixed scene.
// Everyone who opens /__scene/<game> afterwards starts from this exact state (the run's RNG state is part of the save).
// NODE_PATH must include Playwright; CHROME_BIN may point at Chrome.  node qa/scene-capture.cjs [game ...]
const {chromium}=require('playwright'),{spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {games,state}=require('./scene-games.cjs')
const port=Number(process.env.SCENE_PORT||18941),base='http://127.0.0.1:'+port,out=path.join(__dirname,'scenes')
;(async()=>{
 const server=spawn(process.execPath,[path.join(__dirname,'scene-serve.cjs'),String(port)],{env:{...process.env,SCENE_NO_OBSERVE:'1'},stdio:'ignore',windowsHide:true})
 const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 let failed=0
 try{
  for(let n=0;n<80;n++){try{if((await fetch(base+'/__scenes')).ok)break}catch{}await new Promise(r=>setTimeout(r,250))}
  fs.mkdirSync(out,{recursive:true})
  for(const id of process.argv.slice(2).length?process.argv.slice(2):Object.keys(games)){
   const g=games[id];assert(g,'unknown game '+id)
   const p=await browser.newPage({viewport:{width:1366,height:768}});p.setDefaultTimeout(60000)
   try{
    await p.goto(base+'/'+g.page);await g.start(p,g)
    await p.waitForTimeout(800)
    assert(await state(p,g),'no saved run')
    const storage=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>!/wallet|account-sync|trail/.test(k)).map(k=>[k,localStorage.getItem(k)]))) // the guest wallet and device id stay the tester's own
    // The scene must reopen at the same decision.
    await p.goto(base+'/__scenes');await p.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,s[k])},storage)
    await p.goto(base+'/'+g.page);await g.resume(p,g)
    fs.writeFileSync(path.join(out,id+'.json'),JSON.stringify({game:id,page:g.page,task:g.task,captured:new Date().toISOString().slice(0,10),storage},null,1))
    console.log('PASS scene',id,Object.keys(storage).join(' '))
   }catch(e){failed++;console.log('FAIL scene',id,String(e.message).split('\n')[0])}
   await p.close()
  }
 }finally{await browser.close();server.kill()}
 process.exitCode=failed?1:0
})()

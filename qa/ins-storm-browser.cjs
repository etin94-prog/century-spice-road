// Replay recorded choices on enabled UI controls in a clean offline Chromium
// context. Only the seed clock and animation delays are controlled. Storage
// is read to check outcomes, never initialized, edited or rolled back here.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url')
const {createHash}=require('node:crypto')
const runs=JSON.parse(fs.readFileSync(path.join(__dirname,'ins-victories.json')))
// --set holdout2 replays the second independent sample (qa/ins-holdout2.mjs).
const second=process.argv.includes('holdout2')
const proof=path.resolve(__dirname,'../docs/ins-storm-proof')
const out=second?path.join(proof,'holdout2'):proof
const file=path.resolve(__dirname,'../inscryption-local.html')
async function main(){
 const winsOnly=process.argv.includes('--wins')
 const sample=winsOnly||process.argv.includes('--sample')
 const data=sample?JSON.parse(fs.readFileSync(path.join(proof,second?'new-holdout2.json':runs.at(-1).policy+'-holdout.json'))):null
 const traces=second?JSON.parse(fs.readFileSync(path.join(proof,'new-holdout2-wins.json'))):[runs.at(-1)]
 const lead=traces[0]
 const player=sample?(await import('./ins-storm.mjs')).run:null
 const browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage({offline:true,viewport:{width:1440,height:960}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('board.inscryption.v1'))?.g)
 const click=a=>page.locator('[data-a="'+a+'"]:visible:enabled').first().click({force:true})
 let capture=true
 const shot=name=>capture&&page.screenshot({path:path.join(out,name+'.png'),fullPage:true})
 try{
  fs.mkdirSync(out,{recursive:true})
  if(!process.env.INS_REALTIME)await page.addInitScript(()=>{
   // Execute each scheduled combat animation in FIFO order, without wall-clock waits.
   const later=window.setTimeout.bind(window),cancel=window.clearTimeout.bind(window)
   const timers=new Map();let id=0
   window.setTimeout=(fn,ms,...args)=>{
    if(![45,85,320].includes(ms))return later(fn,ms,...args)
    timers.set(--id,()=>fn(...args));return id
   }
   window.clearTimeout=k=>timers.delete(k)||cancel(k)
   window.advanceAnimation=()=>{
    const entry=timers.entries().next().value
    if(!entry)throw Error('No queued animation')
    timers.delete(entry[0]);entry[1]()
   }
  })
  await page.goto(pathToFileURL(file).href)
  assert.equal(await state(),undefined)
  await click('sound')
  const report={sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex'),runs:[]}
  assert.equal(runs.length,13)
  const drawLog=[]
  if(sample){
   const bytes=fs.readFileSync(path.join(__dirname,second?'ins-holdout2.json':'ins-holdout.json'))
   assert.equal(createHash('sha256').update(bytes).digest('hex'),data.seedList)
   assert.equal(report.sha256,data.bundle)
   assert.deepEqual(data.attempts.map(a=>a.seed),JSON.parse(bytes).slice(0,data.attempts.length))
   assert.equal(data.attempts.find(x=>x.screen==='challengeWon').seed,lead.seed)
  }
  const schedule=sample?[...runs.slice(0,12),...data.attempts.filter(x=>!winsOnly||x.screen==='challengeWon')]:runs
  for(const entry of schedule){
   const sampled=sample&&!entry.buttons
   const loss=sampled&&entry.screen==='challengeLost'
   const run=sampled?player(entry.seed,await state(),data.width,false,false,undefined,data.policy).trace:entry
   if(sampled)assert.equal(run.buttons.length,entry.inputs)
   const known=traces.find(x=>x.seed===entry.seed)
   if(sampled&&!loss&&known)assert.deepEqual(run,known)
   const storm=run.level===13
   capture=!sample||run.seed===lead.seed
   if(!loss)console.log('starting',run.level)
   await page.evaluate(({level,flags})=>{
    for(const a of [...(level>1?['home']:[]),'challenges','noFlags',...flags.map(k=>'flag '+k)]){
     const button=[...document.querySelectorAll('[data-a]:enabled')].find(x=>x.dataset.a===a&&x.getClientRects().length)
     if(!button)throw Error('Missing menu control '+a)
     button.click()
    }
   },{level:run.level,flags:run.flags})
   if(storm&&!loss&&run.seed===lead.seed)await shot('01-skulls')
   await page.evaluate(seed=>{Date.now=()=>seed},run.seed)
   await click('beginMod '+run.deck)
   const start=await state()
   assert.ok(start.ranked);assert.equal(start.startLevel,run.level)
   assert.deepEqual(start.challenges,run.flags)
   const fights=[],seen=new Set(),steps=[]
   let offset=0
   while(offset<run.buttons.length){
    const part=await page.evaluate(async ({buttons,offset,storm,seen})=>{
     const read=()=>JSON.parse(localStorage.getItem('board.inscryption.v1')).g
     const fights=[],steps=[]
     for(let j=offset;j<buttons.length;j++){
      const action=buttons[j],root=document.querySelector('dialog[open]')||document
      const button=[...root.querySelectorAll('[data-a]:enabled')].find(x=>x.dataset.a===action&&(!storm||x.getClientRects().length))
      if(!button)throw Error('Missing enabled control #'+j+' '+action+' on '+read().screen+' '+root.innerText.slice(0,220))
      if(storm)steps.push([j+1,action,button.innerText.replace(/\s+/g,' ').trim()])
      button.click()
      let g=read()
      for(let n=0;g.b?.stage==='attack'&&!g.b.trade&&!g.b.pending?.length&&!g.b.aiming;n++){
       if(n>3000)throw Error('Attack stalled at '+j)
       if(window.advanceAnimation)window.advanceAnimation()
       else await new Promise(r=>setTimeout(r,5))
       g=read()
      }
      const b=g.b
      if(!b)continue
      if(b.result)fights.push({zone:g.zone,enemy:b.royal?'royal':b.script,phase:b.phase,turn:b.turn,scale:b.scale,outcome:b.result})
      if(storm&&b.boss&&!seen.includes(g.zone+'-'+b.phase))return {offset:j+1,phase:g.zone+'-'+b.phase,fights,steps}
     }
     return {offset:buttons.length,fights,steps}
    },{buttons:run.buttons,offset,storm:storm&&!loss,seen:[...seen]})
    offset=part.offset;fights.push(...part.fights);steps.push(...part.steps)
    if(part.phase){
     seen.add(part.phase)
     const g=await state(),b=g.b
     if(g.zone<3&&b.phase===2){
      assert.ok([...b.foe,...b.q].every(c=>c?.id==='bear'&&c.s.includes('leap')))
      await shot('0'+(2+g.zone)+'-bears')
     }
     if(b.royal&&b.phase===3){
      assert.equal(b.foe[0]?.id,'limoncello');assert.equal(b.foe[0].hp,80)
      await shot('05-ship')
     }
    }
   }
   const end=await state()
   if(sampled){
    assert.equal(end.screen,entry.screen)
    assert.equal(fights.length,entry.fights)
    assert.deepEqual(fights.map(x=>x.outcome),run.battles.map(x=>x.outcome))
    drawLog.push({seed:run.seed,screen:end.screen,inputs:run.buttons.length,fights:fights.length})
    if(drawLog.length%25===0)console.log('browser sample',drawLog.length)
   }
   if(loss)continue
   assert.equal(end.screen,'challengeWon')
   assert.equal(end.profile.level,Math.min(13,run.level+1))
   assert.equal(fights.length,run.battles.length)
   report.runs.push({level:run.level,seed:run.seed,inputs:run.buttons.length,fights})
   console.log('won',run.level,run.seed,run.buttons.length)
   if(storm){
    assert.equal(run.flags.length,15);assert.equal(end.profile.best,250)
    assert.ok(end.profile.storm);assert.ok(end.profile.royal)
    assert.equal(seen.size,9);assert.ok(fights.every(x=>x.outcome==='win'))
    await page.reload();await click('resume')
    assert.ok((await state()).profile.storm)
    await shot('06-victory')
    report.saved=(await state()).profile
    if(capture)fs.writeFileSync(path.join(out,'moves.md'),'# 해골 폭풍 · 시드 '+run.seed+' 입력 기록\n\n괄호 속 열과 카드 번호는 0부터 셉니다.\n\n'+steps.map(([n,a,s])=>n+'. '+s+' ('+a+')').join('\n')+'\n')
   }
  }
  assert.deepEqual(errors,[])
  if(sample)fs.writeFileSync(path.join(out,winsOnly?'browser-wins.json':'browser-sample.json'),JSON.stringify({sha256:report.sha256,seedList:data.seedList,attempts:drawLog},null,2)+'\n')
  else fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2)+'\n')
 }catch(e){const g=await state();console.error(g?.startLevel,g?.screen,g?.step,g?.b?.stage,errors);throw e}
 finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

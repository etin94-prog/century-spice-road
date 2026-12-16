// E7-P4b: each of the 14 boss IDs shows its own portrait, and a different one at half health or below;
// the stage is told it is a boss fight and whether the run was won or lost (the shared stage turns that
// into the entrance and win/lose phrases). Foe charms stay readable in the equipment list.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8088/'
const bosses=['manager','bouncer','alucard','ceo','dracon','celeb','pit','director','chief','hope','despair','apathy','anxiety','landlord']
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [w,h] of [[390,844],[844,390]]){
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:true});p.setDefaultTimeout(45000)
  const errors=[];p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{window.__scenes=[];const hook=()=>{if(window.RogueStage?.scene&&!window.RogueStage.__hooked){const s=window.RogueStage.scene.bind(window.RogueStage);window.RogueStage.scene=(...a)=>{window.__scenes.push(a);return s(...a)};window.RogueStage.__hooked=true}};setInterval(hook,5);document.addEventListener('DOMContentLoaded',hook)})
  const click=a=>p.locator('[data-a="'+a+'"]').first().click()
  await p.goto(url+'gamblers.html');await click('new');await click('begin');await click('pick')
  await p.waitForSelector('[data-a=hit]:enabled')
  const faces=new Set(),rows=[]
  const regions=await p.evaluate(async()=>{const w=await import('./dng-world.mjs');return Object.fromEntries(Object.entries(w.floors).map(([r,f])=>[f[3],r]))})
  for(const id of bosses){
   const pair=[]
   for(const hurt of [false,true]){
    await p.evaluate(([id,hurt,region])=>{const k='__dng-v2:',e=JSON.parse(localStorage.getItem(k)),g=e.data.run,q=g.b.sides[1];q.id=id;q.max=100;q.hp=hurt?50:51;if(region)g.region=region;localStorage.setItem(k,JSON.stringify(e))},[id,hurt,regions[id]||null])
    await p.reload();await click('resume');await p.waitForSelector('.side');await p.waitForTimeout(80)
    const face=await p.evaluate(()=>{const el=document.querySelectorAll('.side .portrait .face, .side .portrait [class*=face]');const f=[...el].at(0);return f?(f.style.background||f.style.backgroundImage+f.style.backgroundPosition||f.outerHTML.slice(0,200)):''})
    const scene=await p.evaluate(()=>window.__scenes.at(-1))
    assert(face,w+' '+id+': no portrait');pair.push(face);faces.add(face)
    assert.equal(scene[1],hurt,w+' '+id+': stage half-health flag');if(regions[id])assert.equal(scene[2],true,w+' '+id+': stage boss flag')
   }
   assert.notEqual(pair[0],pair[1],w+' '+id+': same portrait above and below half health');rows.push(id)
  }
  assert.equal(faces.size,bosses.length*2,w+': portraits shared between bosses')
  // A real loss reaches the stage as outcome −1: one health left, stand on a low total until the foe wins a round.
  await p.evaluate(()=>{const k='__dng-v2:',e=JSON.parse(localStorage.getItem(k)),a=e.data.run.b.sides[0];a.hp=1;a.shield=0;a.charms=a.charms.filter(c=>c!=='ankh');e.data.run.charms=a.charms;localStorage.setItem(k,JSON.stringify(e))})
  await p.reload();await click('resume')
  for(let n=0;n<200;n++){
   const g=await p.evaluate(()=>JSON.parse(localStorage.getItem('__dng-v2:')).data.run)
   if(g.phase!=='battle')break
   if(g.b.result){await click('next');continue}
   if(g.b.turn||g.b.pending){await p.waitForTimeout(150);if(g.b.pending)await p.locator('[data-a=target]').first().click();continue}
   await click('stand')
  }
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('__dng-v2:')).data.run.phase),'lost',w+': run did not end in a loss')
  assert.equal((await p.evaluate(()=>window.__scenes.at(-1)))[3],-1,w+': stage outcome for a loss')
  assert.deepEqual(errors,[]);console.log(w,'14 bosses × 2 portraits distinct, half-health and boss flags, loss outcome passed');await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

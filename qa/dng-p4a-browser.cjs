// E7-P4a/P3b in the browser (local server): the hidden reward card stays out of the page (text, titles,
// labels) until it is revealed, a reload right after picking a reward keeps exactly one new card, and the
// battle record shows each settlement as damage → shield → health, matching the saved record.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8088/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [w,h] of [[390,844],[844,390]]){
  const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:true})
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(45000)
  await p.addInitScript(()=>{const random=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?a.fill(2):random(a)})
  const click=a=>p.locator('[data-a="'+a+'"]').first().click()
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('__dng-v2:')).data.run)
  const page=()=>p.evaluate(()=>document.body.innerText+' '+[...document.querySelectorAll('*')].flatMap(e=>[e.title,e.getAttribute('aria-label')||'']).join(' '))
  await p.goto(url+'gamblers.html');await click('new');await click('begin');await click('pick')
  let records=0
  for(let step=0;step<240;step++){
   const g=await state()
   if(g.phase!=='battle')break
   if(g.b.result){
    if(!records&&g.b.history?.at(-1)?.sides[0].hit?.dmg){
     // The record view lists the newest round first; its line must match the saved numbers.
     const x=g.b.history.at(-1).sides[0].hit
     await click('log');const line=await p.locator('[data-hit]').first().textContent()
     assert.match(line,new RegExp('^피해 '+x.dmg+' → '),w+': '+line);assert.match(line,new RegExp('♥ '+Math.max(0,x.hp[0])+'→'+Math.max(0,x.hp[1])))
     await click('close');records++
    }
    await click('next');continue
   }
   if(g.b.turn){await p.waitForTimeout(170);continue}
   const a=g.b.sides[0],sum=a.table.reduce((n,c)=>n+c.v,0)
   await click(sum+(sum<=11&&a.table.some(c=>c.ace)?10:0)<17?'hit':'stand')
  }
  const g=await state();assert.equal(g.phase,'reward',w+': reached reward')
  const hidden=g.offers[3]
  assert(hidden&&!g.charms.includes('bird'),w+': no hidden reward to check')
  {
   const text=await page()
   assert(!text.includes(hidden.name),w+': hidden reward '+hidden.name+' shown before reveal')
   await p.reload();await click('resume');assert(!(await page()).includes(hidden.name),w+': hidden reward shown after reload')
  }
  const same=c=>JSON.stringify(c)===JSON.stringify(g.offers[0]),before=g.deck.filter(same).length
  await p.locator('[data-a="pick"][data-i="0"]').first().click();await p.reload();await click('resume')
  const after=await state()
  assert.equal(after.deck.length,g.deck.length+1,w+': deck after pick + reload');assert.equal(after.deck.filter(same).length,before+1)
  assert.notEqual(after.phase,'reward')
  assert(records>0,w+': no settlement record checked')
  assert.deepEqual(errors,[]);console.log(w,'hidden reward, pick + reload, settlement record passed');await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

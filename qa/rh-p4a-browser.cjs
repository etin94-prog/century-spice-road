// E8-P4a/P3b in the page: an unpaired card selection cancels cleanly, a same-month choice survives
// a reload, and the report separates a forced Go from an optional Go with its real difference.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url')
;(async()=>{
 const G=await import('../dist/rh-game.mjs'),b=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
 try{
 for(const [w,h] of [[390,844],[844,390]]){
  const page=await b.newPage({viewport:{width:w,height:h},reducedMotion:'reduce'}),errors=[]
  page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL(path.resolve(__dirname,'../roguehanafuda-local.html')).href)
  const click=a=>page.locator('[data-a="'+a+'"]:visible').first().click()
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('roguehanafuda-v1')))
  const load=async p=>{await page.evaluate(p=>localStorage.setItem('roguehanafuda-v1',JSON.stringify(p)),p);await page.reload();await page.waitForSelector('#panel,.hand')}
  // 1. An unpaired card needs a second tap; Escape or another card cancels without changing the run.
  const p=G.profile(),r=G.start(p,1,4)
  r.hand=[{id:1,n:0},{id:5,n:20}];r.field=[{id:2,n:9}];r.stock=[{id:3,n:30},{id:22,n:33},{id:23,n:37}]
  await load(p)
  const before=JSON.stringify((await state()).run)
  await click('play:1');assert.equal(await page.locator('[data-a="play:1"].selected').count(),1,'first tap selects '+w)
  await page.keyboard.press('Escape');assert.equal(await page.locator('.selected[data-a^="play:"]').count(),0,'Escape cancels '+w)
  await click('play:1');await click('play:5');assert.equal(await page.locator('[data-a="play:5"].selected').count(),1,'other card moves the selection '+w)
  assert.equal(JSON.stringify((await state()).run),before,'selection changed the run '+w)
  // 2. Two field cards of the same month: the choice survives a reload with the same options.
  r.hand=[{id:1,n:0},{id:5,n:20}];r.field=[{id:2,n:1},{id:4,n:2},{id:6,n:9}];r.stock=[{id:3,n:30},{id:22,n:33},{id:23,n:37}];r.phase='hand'
  await load(p);await click('play:1')
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('roguehanafuda-v1')).run.phase==='choose')
  const choosing=(await state()).run
  await page.reload();await page.waitForSelector('[data-a^="pick:"]')
  assert.deepEqual((await state()).run.pending,choosing.pending,'choice changed on reload '+w)
  assert.equal(await page.locator('[data-a^="pick:"]:visible').count(),2,'two options after reload '+w)
  await click('pick:4');await page.waitForFunction(()=>!['choose','resolve'].includes(JSON.parse(localStorage.getItem('roguehanafuda-v1')).run.phase))
  const after=(await state()).run,won=after.won.map(c=>c.id);assert.ok(won.includes(1)&&won.includes(4)&&!won.includes(2),'picked card taken once '+w)
  // 3. Report review lines.
  const report=(go,first,total,income,nagari)=>{const q=G.profile(),s=G.start(q,0,9);s.round=3;s.go=go;s.phase='report';s.prev=first.total
   s.report={paid:!nagari,win:false,nagari,total,income,interest:0,petals:0,xp:20,coupon:false,forfeited:0,payout:{},first};return q}
  await load(report(2,{total:1,pay:false,coupon:false,gold:0},0,0,true))
  const forced=await page.locator('.goReview').innerText();assert.match(forced,/강제 고 · 첫 득점 1점이 집세 \d+점에 모자라/)
  await page.screenshot({path:path.join(process.env.RH_SHOTS||require('os').tmpdir(),'rh-forced-'+w+'.png')})
  await load(report(1,{total:6,pay:true,coupon:false,gold:9},0,0,true))
  const optional=await page.locator('.goReview').innerText();assert.match(optional,/자발 고 · 첫 득점에서 스톱했다면 6점·9냥 → 실제 0점·0냥 \(-6점 · -9냥\)/)
  await page.screenshot({path:path.join(process.env.RH_SHOTS||require('os').tmpdir(),'rh-optional-'+w+'.png')})
  await load(report(1,{total:6,pay:true,coupon:false,gold:9},14,15,false))
  assert.match(await page.locator('.goReview').innerText(),/\(\+8점 · \+6냥\)/)
  await load(report(0,{total:6,pay:true,coupon:false,gold:9},6,9,false));assert.equal(await page.locator('.goReview').count(),0,'no review without Go')
  assert.deepEqual(errors,[]);await page.close();console.log(w+'x'+h,'cancel, same-month choice reload, Go review OK')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:8217/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,768],[390,844],[320,640],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<1000})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  // Allow a slow, busy machine (parallel QA runs) to finish rendering after reloads.
  p.setDefaultTimeout(60000)
  const click=a=>p.locator('[data-a="'+a+'"]').first().click({timeout:45000})
  const check=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,document.querySelector('dialog[open]')?.scrollWidth>document.querySelector('dialog[open]')?.clientWidth]),[false,false])
  const shot=async name=>{if(process.env.DNG_SHOTS)await p.screenshot({path:process.env.DNG_SHOTS+'/'+name+width+'.png',fullPage:true})}
  // Seed 2: the scripted hit-below-17 play wins the first bartender fight. The seed is
  // tied to the RNG stream, so a change to encounter pools can shift which seeds win.
  await p.addInitScript(()=>{const random=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?a.fill(2):random(a)})
  await p.goto(url+'index.html#roguelike')
  // Find the shelf link by address: other roguelikes are added to the same shelf.
  const link=p.locator('#roguelike a[href="gamblers.html"]')
  assert.equal(await link.count(),1)
  await link.click();await p.waitForSelector('[data-a=new]');await check();await shot('home')
  await click('collection');await p.fill('#lookup','메모리');await p.getByText(/메모리 카드 · 8/).first().waitFor();await check();await click('close')
  await click('help');await check();await click('close');await click('new');await check();await click('begin')
  await click('pick');await click('foeDeck');await check();await click('close');await click('log');await click('close')
  await p.waitForSelector('[data-a=hit]:enabled');await check();await shot('battle')
  assert.match(await p.locator('.controls .hint').innerText(),/여유/)
  await click('log');assert.match(await p.locator('[data-round-guide]').innerText(),/실드.*체력[\s\S]*손패행/)
  const gap=(await p.locator('[data-shield-gap]').innerText()).match(/기본 피해 (\d+)점 · 실드로 (\d+)점 흡수 · 체력 손실 (\d+)점/)
  assert(gap&&+gap[1]===+gap[2]+ +gap[3])
  await click('close')
  // On a landscape phone the felt, actions and hand must fit without vertical scrolling.
  if(width>height&&height<=560)assert.ok(await p.evaluate(()=>document.documentElement.scrollHeight<=innerHeight+1),'landscape battle overflows the screen height')
  await click('hit');await p.waitForSelector('[data-a=stand]:enabled')
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('__dng-v2:')).data.run)
  const before=await state()
  await p.reload();await click('resume');assert.deepEqual(await state(),before)
  await click('deck');await check();await click('close')
  for(let step=0;step<180;step++){
   const g=await state()
   if(g.phase!=='battle')break
   if(g.b.result){await click('next');continue}
   if(g.b.turn){await p.waitForTimeout(170);continue}
   const a=g.b.sides[0],sum=a.table.reduce((n,c)=>n+c.v,0)
   await click(sum+(sum<=11&&a.table.some(c=>c.ace)?10:0)<17?'hit':'stand')
  }
  assert.equal((await state()).phase,'reward');await check();await shot('reward')
  await click('reveal');await click('pick');assert.equal((await state()).phase,'fight')
  const fork=await state();assert.equal(fork.options.length,2);assert.equal(fork.path[4],'chip')
  await p.reload();await click('resume');assert.deepEqual(await state(),fork);await check()
  await click('home');await click('new');assert.equal(await p.locator('[data-a=deckPick]:enabled').count(),4)
  await click('close');await p.locator('header a').click()
  assert.ok(p.url().endsWith('#roguelike'));assert.deepEqual(errors,[])
  console.log(width,'passed');await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

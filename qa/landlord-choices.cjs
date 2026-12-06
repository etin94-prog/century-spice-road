const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(__dirname,process.argv[2]||'../landlord-local.html')).href
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,768],[390,844],[320,640],[820,650]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<800})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(6000)
  const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
  const run=()=>p.evaluate(()=>JSON.parse(localStorage['landlord-run-v1']).run)
  const shot=name=>process.env.LL_SHOTS&&p.screenshot({path:path.join(process.env.LL_SHOTS,'landlord-'+name+width+'.png'),fullPage:true})
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('.offer,dialog[open]')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className)),[])
  await p.goto(url);await click('new');await click('start')
  await click('spin');await p.waitForSelector('.offer',{timeout:15000})
  for(const [kind,offers] of Object.entries({symbol:['sun','milk','cow'],item:['pizzaCat','fruitBasket','gear'],ess:['blackCat','pizzaCat','anthro']})){
   await p.evaluate(({kind,offers})=>{
    const key='landlord-run-v1',data=JSON.parse(localStorage[key]),g=data.run
    if(kind==='symbol')for(const k of ['flower','cat','bee'])g.bag.push({k,id:++g.serial,age:0,plus:0,hits:0})
    Object.assign(g,{essOK:true,phase:kind,offers,current:{kind}})
    localStorage[key]=JSON.stringify(data)
   },{kind,offers})
   await p.reload();await click('resume');await fits()
   const before=await run(),first=p.locator('.offer').first()
   assert.match(await first.locator('.partner').first().innerText(),/2개/)
   if(kind==='ess')assert.equal(await p.locator('.needed .sprite').count(),1)
   if(kind==='symbol'&&width===1366){
    await first.hover();assert.equal(await p.locator('.partnerGlow').count(),1)
   }
   await shot(kind==='symbol'?'choice':kind)
   await first.locator('.inspect').click()
   await p.waitForSelector('dialog[open] .guideHero')
   await fits();await shot('detail-'+kind)
   await p.locator('.guideActions [data-a=close]').click()
   assert.deepEqual(await run(),before)
   await first.locator('.inspect').click()
   await p.locator('.guideActions [data-a=choose]').click()
   const g=await run()
   assert.equal((kind==='symbol'?g.bag.map(s=>s.k):kind==='item'?g.items:g.ess.map(e=>e.k)).filter(k=>k===offers[0]).length,1)
  }
  await p.evaluate(()=>{
   const key='landlord-run-v1',data=JSON.parse(localStorage[key])
   Object.assign(data.run,{phase:'symbol',current:{kind:'symbol'},offers:['cat','egg','bee','sun','rain','milk','cow','flower']})
   localStorage[key]=JSON.stringify(data)
  })
  await p.reload();await click('resume');await fits()
  await p.locator('.inspect').last().click()
  await p.keyboard.press('1')
  assert.equal((await run()).offers.length,8)
  await p.keyboard.press('Escape');await p.keyboard.press('2')
  assert.equal((await run()).bag.at(-1).k,'egg')
  assert.deepEqual(errors,[])
  console.log(width,'choice checks passed')
  await p.close()
 }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

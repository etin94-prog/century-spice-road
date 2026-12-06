const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),{pathToFileURL}=require('node:url')
const url=pathToFileURL(path.resolve(__dirname,process.argv[2]||'../landlord-local.html')).href
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const width of [1366,390,320]){
  const p=await b.newPage({viewport:{width,height:width===1366?850:800},hasTouch:width<800})
  p.setDefaultTimeout(7000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const by=(a,v)=>p.locator('[data-a="'+a+'"]'+(v===undefined?'':'[data-v="'+v+'"]')+':visible').first()
  const click=(a,v)=>by(a,v).click()
  const state=()=>p.evaluate(()=>localStorage['landlord-run-v1'])
  const fits=async()=>assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('dialog[open],.atlasTile')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.className)),[])
  const shot=n=>process.env.LL_SHOTS&&p.screenshot({path:path.join(process.env.LL_SHOTS,'landlord-'+n+width+'.png')})
  await p.goto(url);await click('book')
  await p.fill('#search','고양이')
  await click('related','symbol/cat');await fits()
  assert.match(await p.locator('.guideHero').innerText(),/미보유/)
  assert.equal(await p.locator('dialog [data-a=choose]').count(),0)
  await click('related','symbol/milk');await click('backLink');await click('backLink')
  assert.equal(await p.inputValue('#search'),'고양이')
  await click('close');await click('new');await click('start')
  await p.evaluate(()=>{
   const key='landlord-run-v1',data=JSON.parse(localStorage[key]),g=data.run
   for(const k of ['milk','cow','cat','bee','sun'])g.bag.push({k,id:++g.serial,age:0,plus:0,hits:0})
   g.items=['pizzaCat','blackCat'];g.since={pizzaCat:0,blackCat:0};g.off=['blackCat']
   g.ess=[{k:'luckyCat',age:1}];g.perks=['pizzaCat'];g.essOK=true
   data.seen.push('rain');localStorage[key]=JSON.stringify(data)
  })
  await p.reload();await click('resume')
  const saved=await state()
  await click('bag');await fits();await shot('inventory')
  await click('detail','3');await fits();await shot('synergy')
  assert.match(await p.locator('.guideHero').innerText(),/보유 2개/)
  assert.match(await by('related','symbol/milk').innerText(),/보유 1개/)
  assert.match(await by('related','item/blackCat').innerText(),/꺼짐/)
  assert.match(await by('related','ess/pizzaCat').innerText(),/영구 적용/)
  await click('linkFilter','ess');await click('related','ess/luckyCat')
  assert.match(await p.locator('.guideStatus').innerText(),/2 \/ 3/)
  await click('backLink');await click('backLink')
  await p.locator('dialog [data-a=bag][data-v=items]').click()
  await click('essInfo','luckyCat');await fits();await click('backLink')
  await p.locator('dialog [data-a=item][data-v=pizzaCat]').click()
  await fits();await click('close')
  await click('book');await click('tab','symbol');await click('stockFilter','held')
  await fits();await shot('catalog')
  assert.equal(await p.locator('#entries .missing').count(),0)
  await click('stockFilter','missing');await p.fill('#search','비')
  assert.match(await by('related','symbol/rain').innerText(),/획득 기록 있음/)
  await click('related','symbol/rain');await click('backLink')
  assert.equal(await p.inputValue('#search'),'비')
  await click('tab','item');await click('stockFilter','held');await click('related','item/pizzaCat')
  assert.equal(await p.locator('dialog [data-a=toggle]').count(),0)
  await click('close');assert.equal(await state(),saved)
  assert.deepEqual(errors,[])
  console.log(width,'collection passed')
  await p.close()
 }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})

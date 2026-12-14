const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=process.env.INS_URL||'http://127.0.0.1:8198/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,768],[390,844],[320,640],[844,390]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<900})
  page.setDefaultTimeout(20000)
  const errors=[]
  if(process.env.INS_FILES)await page.route('**/*',async route=>{
   const u=new URL(route.request().url()),path=require('node:path'),root=path.resolve(__dirname,'../dist')
   const file=path.resolve(root,'.'+decodeURIComponent(u.pathname))
   if(u.origin!==new URL(url).origin||!file.startsWith(root+path.sep)||!require('node:fs').existsSync(file))return route.abort()
   await route.fulfill({path:file,...(file.endsWith('.mjs')?{contentType:'text/javascript'}:{})})
  })
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400&&r.url().includes('/ins'))errors.push(r.url())})
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('__inscryption-v2:')).data.g)
  const click=a=>page.locator('[data-a="'+a+'"]:enabled').first().click()
  async function shot(k){
   const dims=await page.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])
   console.log(width,k,dims)
   assert.ok(dims[0]<=width)
   if(process.env.INS_SHOTS)await page.screenshot({path:process.env.INS_SHOTS+'/'+width+'-'+k+'.png',fullPage:true})
  }
  await page.goto(url+'index.html#roguelike')
  await page.click('#tab-roguelike')
  assert.equal(await page.locator('#roguelike nav a[href="inscryption.html"]').count(),1)
  await page.click('a[href="inscryption.html"]')
  await page.waitForSelector('.cover');await shot('title')
  const assisted=width===390
  if(assisted)await page.check('#squirrelAid')
  await click('start');await shot('map')
  assert.equal(!!(await state()).squirrelAid,assisted)
  await click('fullMap')
  assert.equal(await page.locator('.map .node').count(),(await state()).rows.flat().length)
  await shot('full map');await click('fullMap')
  await click('cabin');await page.fill('#code','273');await click('safe')
  assert.ok((await state()).meta.safe);await click('close')
  await click('visit 0');await click('choose 0');await click('visit 0')
  if((await state()).screen==='event')await click('leave')
  await click('visit 0');await shot('battle')
  const firstBattle=(await state()).b
  if(assisted)assert.equal(firstBattle.hand.at(-1).id,'sq')
  assert((await page.locator('.scale small').textContent()).includes('패배까지 '+(5+firstBattle.scale)+'점'))
  await click('hand 0');await click('slot me 0')
  let g=await state(),i=g.b.hand.findIndex(x=>x.cost==='b1')
  if(i<0){await click('item 0');i=(await state()).b.hand.findIndex(x=>x.id==='sq')}
  await click('hand '+i)
  if((await state()).b.hand[i].cost==='b1'){
   assert.match(await page.locator('.commands span').first().textContent(),/피 0\/1/)
   await click('slot me 0')
   assert.match(await page.locator('.commands span').first().textContent(),/피 1\/1/)
   assert.equal(await page.locator('.board .marked').count(),1)
   await click('slot me 0');assert.equal((await state()).b.bones,1)
  }
  else await click('slot me 1')
  await click('bell');await page.reload();await click('resume')
  await page.waitForSelector('[data-a="draw side"]:enabled')
  await click('draw side');assert.equal((await state()).b.turn,2)
  await click('help');await click('close');await click('deck');await click('close')
  await shot('turn2');assert.deepEqual(errors,[])
  await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

// Each run uses a fresh profile and serves only the local game files.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const root=path.resolve(__dirname,'../dist')
const selectors={
 balatro:'[data-a="help"]',landlord:'[data-a="guide"]',cloverpit:'[data-a="open"][data-k="guide"]',
 gambonanza:'[data-act="guide"]',passant:'[data-a="help"]',inscryption:'[data-a="help"]',
 gamblers:'[data-a="help"]',roguehanafuda:'[data-a="help"]',guseulbi:'[data-act="help"]'
}
const cases=Object.keys(selectors)
const mixed=process.argv.includes('--bundles')
const args=process.argv.slice(2).filter(x=>x!=='--bundles')
async function verify(browser,name){
 const offline=mixed&&!['guseulbi','cloverpit'].includes(name)
 const page=await browser.newPage({offline,viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 page.setDefaultTimeout(60000)
 await page.addInitScript(()=>{
  const start=OscillatorNode.prototype.start
  window.notes=0
  OscillatorNode.prototype.start=function(...args){window.notes++;return start.apply(this,args)}
 })
 const errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 if(!offline)await page.route('**/*',route=>{
  const url=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(url.pathname))
  if(url.origin!=='http://table.test'||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort()
  return route.fulfill({path:file,...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})})
 })
 try{
  const url=offline?require('node:url').pathToFileURL(path.join(root,'..',name+'-local.html')).href:'http://table.test/'+name+'.html'
  await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000})
  assert.equal(await page.evaluate(()=>typeof window.rogueReview),'function')
  await page.locator(selectors[name]+':visible').first().click()
  const lesson=page.locator('rogue-lesson[data-game="'+name+'"]:visible').first()
  await lesson.locator('summary').first().click()
  const buttons=lesson.locator('section button'),answer=cases.indexOf(name)%2
  await page.evaluate(()=>{window.lessonVolume=()=>0;window.notes=0})
  await buttons.nth(1-answer).tap()
  assert.equal(await page.evaluate(()=>window.notes),0,'muted cue')
  await page.evaluate(()=>{window.lessonVolume=()=>1})
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),'false')
  await buttons.nth(answer).press('Enter')
  assert.equal(await page.evaluate(()=>window.notes),2,'two-note confirmation')
  assert(await buttons.nth(answer).evaluate(el=>el.getBoundingClientRect().height>=44))
  assert.equal(await lesson.locator('output').getAttribute('data-ok'),'true')
  await lesson.locator('summary').nth(1).click()
  const slider=lesson.locator('input')
  await page.evaluate(()=>{window.lessonInputs=0;document.addEventListener('input',()=>window.lessonInputs++)})
  await slider.press('Home')
  const min=await lesson.locator('article strong').allTextContents()
  await slider.press('End')
  assert.notDeepEqual(await lesson.locator('article strong').allTextContents(),min)
  assert.equal(await page.evaluate(()=>window.lessonInputs),0,'practice input reached game')
  assert(await lesson.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.setViewportSize({width:844,height:390})
  await page.waitForTimeout(200)
  assert(await lesson.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'rotated content width')
  assert.deepEqual(errors,[])
  console.log('PASS',name,offline?'offline':'web')
 }catch(e){console.error('FAIL',name,errors,e.message.slice(0,500));process.exitCode=1}
 finally{await page.close()}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{for(const name of args.length?args:cases){assert(cases.includes(name));await verify(browser,name)}}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

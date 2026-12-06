const {chromium}=require('playwright'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url'),path=require('node:path')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage({offline:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{const random=crypto.getRandomValues.bind(crypto);crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?a.fill(1):random(a)})
  await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/gamblers.html')).href)
  const click=a=>page.locator('[data-a="'+a+'"]').first().click({timeout:30000})
  await click('new');await click('begin');await click('pick');await click('hit')
  await page.reload();await click('resume');await click('deck')
  assert.ok(await page.locator('dialog[open]').count())
  assert.ok(page.url().endsWith('gamblers-local.html'))
  assert.deepEqual(errors,[])
  console.log('Offline start, draw, reload and resume passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

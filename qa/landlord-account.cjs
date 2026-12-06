// Only run against the local Firebase Auth and Realtime Database emulators.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const port=process.env.QA_HTTP_PORT||'8274'
process.env.QA_HTTP_PORT=port
require('./serve.cjs')
const url=page=>'http://127.0.0.1:'+port+'/'+page+'.html?emulator'
const user='집'+Date.now().toString(36).slice(-8),pw='test-secret'
const click=(p,a)=>p.locator('[data-a="'+a+'"]:visible').first().click()
const local=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('__landlord-v2:'+Wallet.name)))
const cloud=p=>p.evaluate(()=>Wallet.loadRecord('landlord-v2'))
async function synced(p){
 await p.waitForFunction(()=>{
  if(typeof Wallet==='undefined')return false
  const e=JSON.parse(localStorage.getItem('__landlord-v2:'+Wallet.name))
  return Wallet.name&&e?.rev&&e.rev===e.base&&document.body.textContent.includes('서버 저장 완료')
 })
}
async function sign(p,method,name=user){
 await p.evaluate(([method,name,pw])=>Wallet[method](name,pw),[method,name,pw]).catch(e=>{
  if(!/context was destroyed|navigation/.test(e.message))throw e
 })
 await p.waitForFunction(name=>typeof Wallet!=='undefined'&&Wallet.name===name,name)
}
async function main(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const a=await b.newPage(),c=await b.newPage({viewport:{width:390,height:844}})
  for(const p of [a,c]){
   p.setDefaultTimeout(45000)
   if(process.env.LL_ISOLATED)await p.route('**/wallet.js*',async route=>{
    const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../dist/wallet.js'),'utf8')
    await route.fulfill({contentType:'text/javascript',body:source.replaceAll('9099','19099').replaceAll('9000','19000')})
   })
   p.on('pageerror',e=>console.error('page',e.stack))
   p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
   p.on('requestfailed',r=>{if(r.url().includes('gstatic'))console.error(r.failure())})
  }
  await a.goto(url('landlord'));await click(a,'accountPanel');await click(a,'account')
  await a.click('#walletClose')
  await click(a,'new');await click(a,'start');await click(a,'spin')
  await a.waitForSelector('.offer');await click(a,'home')
  const guest=(await local(a)).data
  assert.equal(guest.run.phase,'symbol')
  await sign(a,'register');await synced(a)
  assert.deepEqual((await cloud(a)).data,guest)
  console.log('guest promoted with pending draft')
  await c.goto(url('index'));await sign(c,'login')
  await c.goto(url('landlord'));await synced(c)
  assert.deepEqual((await local(c)).data,guest)
  await click(c,'resume');await click(c,'choose');await click(c,'home');await synced(c)
  const after=(await cloud(c)).data
  assert.equal(after.run.bag.length,6)
  await a.reload();await synced(a);assert.deepEqual((await local(a)).data,after)
  console.log('second device, collection, RNG and complete run round trip')
  await sign(a,'logout','');await a.waitForSelector('[data-a=new]')
  assert.equal(await local(a),null)
  await sign(a,'register',user+'b');await a.waitForSelector('[data-a=new]')
  assert.equal(await local(a),null)
  assert.equal(await cloud(a),null)
  await sign(a,'logout','');await a.waitForSelector('[data-a=new]')
  await sign(a,'login');await synced(a);assert.deepEqual((await local(a)).data,after)
  console.log('logout, other account isolation and return passed')
  await a.context().setOffline(true)
  await click(a,'settings');await click(a,'mute');await click(a,'close')
  await click(c,'settings');await click(c,'fast');await click(c,'close');await synced(c)
  const remote=(await cloud(c)).data
  await a.context().setOffline(false)
  await a.waitForSelector('.saveConflict')
  await a.locator('[data-a=resolveSave][data-v=remote]').click()
  await synced(a);assert.deepEqual((await local(a)).data,remote)
  await click(a,'accountPanel');await a.waitForSelector('[data-a=restoreSave]')
  console.log('conflict selection and backup passed')
  await c.goto(url('index'));await sign(c,'logout','');await sign(c,'register',user+'c')
  await c.evaluate(data=>Wallet.saveRecord('sync-landlord-run',{keys:{'landlord-run-v1':{v:JSON.stringify(data),at:Date.now()}}}),after)
  await c.goto(url('landlord'));await synced(c)
  assert.deepEqual((await cloud(c)).data,after)
  console.log('legacy cloud import passed')
  // Simulate closing immediately after a large local write. The lobby
  // must finish the upload and a clean browser must recover every field.
  await c.evaluate(()=>{
   const key='__landlord-v2:'+Wallet.name,entry=JSON.parse(localStorage[key])
   entry.rev='pending-large';entry.data.run.log=['긴 정산 기록'.repeat(40000)]
   localStorage[key]=JSON.stringify(entry)
  })
  await c.goto(url('index'))
  await c.waitForFunction(()=>JSON.parse(localStorage['__landlord-v2:'+Wallet.name])?.base==='pending-large')
  assert((await cloud(c)).data.gzip)
  const fresh=await b.newPage()
  if(process.env.LL_ISOLATED)await fresh.route('**/wallet.js*',async route=>{
   const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../dist/wallet.js'),'utf8')
   await route.fulfill({contentType:'text/javascript',body:source.replaceAll('9099','19099').replaceAll('9000','19000')})
  })
  await fresh.goto(url('index'));await sign(fresh,'login',user+'c')
  await fresh.goto(url('landlord'));await synced(fresh)
  assert.deepEqual((await local(fresh)).data,(await local(c)).data)
  console.log('pending lobby upload and compressed save round trip passed')
 }finally{await b.close()}
}
main().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)})

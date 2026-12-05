// Run with the local Auth and RTDB emulators. Never create an account in production.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=new URL(process.env.GAME_URL||'http://127.0.0.1:8088/')
assert.equal(base.hostname,'127.0.0.1')
const url=path=>new URL(path+'?emulator',base).href
const name='런'+Date.now().toString(36).slice(-7),pw='test-secret'
const click=(p,a)=>p.locator('[data-a="'+a+'"]:visible').first().click()
const local=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('__balatro-v2:'+Wallet.name)))
const cloud=p=>p.evaluate(()=>Wallet.loadRecord('balatro-v2'))
const synced=p=>p.waitForFunction(()=>{
 const x=JSON.parse(localStorage.getItem('__balatro-v2:'+Wallet.name))
 return x&&x.rev===x.base&&document.body.textContent.includes('서버 저장 완료')
})
async function lobby(p){await p.goto(url('index.html'));await p.evaluate(()=>Wallet.ready)}
async function game(p){await p.goto(url('balatro.html'));await p.waitForSelector('.hero')}
const login=(p,n=name)=>p.evaluate(([n,pw])=>Wallet.login(n,pw),[n,pw])
const register=(p,n=name)=>p.evaluate(([n,pw])=>Wallet.register(n,pw),[n,pw])
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const errors=[]
  const a=await b.newPage(),c=await b.newPage({viewport:{width:390,height:844}})
  for(const p of [a,c]){
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   p.on('requestfailed',r=>{if(r.url().includes('gstatic'))console.log(r.failure(),r.url())})
   p.setDefaultTimeout(22000)
  }
  await game(a)
  await click(a,'options');await click(a,'account');await a.click('#walletClose')
  await click(a,'setup');await click(a,'new');await click(a,'begin')
  await click(a,'select '+(await local(a)).data.run.hand[0])
  await click(a,'options');await click(a,'opt quiet');await click(a,'home')
  const guest=(await local(a)).data
  await lobby(a);await register(a);await game(a);await synced(a)
  assert.deepEqual((await cloud(a)).data,guest)
  await lobby(c);await login(c);await game(c);await synced(c)
  assert.deepEqual((await local(c)).data,guest)
  await click(c,'continue');await click(c,'discard');await click(c,'options');await synced(c)
  const after=(await cloud(c)).data
  assert.equal(await c.evaluate(async n=>Wallet.compareRecord('balatro-v2',n,'stale',{rev:'wrong'}),name),false)
  assert.notDeepEqual(after.run.hand,guest.run.hand)
  assert.ok(after.stats.progress.unlocked.includes('joker/throwback'))
  await game(a);await a.waitForFunction(()=>document.querySelector('[data-a=continue]')&&JSON.parse(localStorage.getItem('__balatro-v2:'+Wallet.name)).data.sel.length===0)
  await synced(a);assert.deepEqual((await local(a)).data,after)
  console.log('guest migration, second device, exact hand, settings, unlocks and return passed')
  await a.context().setOffline(true)
  await click(a,'continue');await click(a,'select '+after.run.hand[0])
  await click(c,'opt contrast');await synced(c)
  await a.context().setOffline(false)
  await click(a,'remoteSave')
  await synced(a)
  assert.equal((await local(a)).data.options.contrast,true)
  await click(a,'options');await click(a,'backup');await click(a,'restore');await synced(a)
  assert.deepEqual((await cloud(a)).data.sel,[after.run.hand[0]])
  console.log('offline divergence, explicit server choice and local recovery passed')
  await lobby(a);await a.evaluate(()=>Wallet.logout());await game(a)
  assert.equal(await local(a),null)
  await lobby(a);await register(a,name+'b');await game(a)
  assert.equal(await local(a),null);assert.equal(await cloud(a),null)
  await a.evaluate(stats=>Wallet.saveRecord('sync-bt-balatro',{keys:{'bt-balatro-1-stats':{v:JSON.stringify(stats)}}}),guest.stats)
  await game(a);await synced(a)
  assert.deepEqual((await cloud(a)).data.stats,guest.stats)
  await lobby(a);await a.evaluate(()=>Wallet.logout());await login(a);await game(a);await synced(a)
  assert.deepEqual((await local(a)).data.sel,[after.run.hand[0]])
  console.log('logout, account isolation, legacy server migration and re-login passed')
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

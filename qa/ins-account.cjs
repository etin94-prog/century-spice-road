// Only run against the local Auth + Realtime Database emulators.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=new URL(process.env.GAME_URL||'http://127.0.0.1:8198/')
assert.equal(base.hostname,'127.0.0.1')
const url=new URL('inscryption.html?emulator',base).href
const name='잉'+Date.now().toString(36).slice(-7),pw='local-test-123'
const click=(p,a)=>p.locator('[data-a="'+a+'"]:visible:enabled').first().click()
const local=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('__inscryption-v2:'+Wallet.name))?.data)
const cloud=p=>p.evaluate(()=>Wallet.loadRecord('inscryption-v2').then(x=>x?.data))
const synced=p=>p.waitForFunction(()=>document.querySelector('#insAccount')?.textContent.includes('서버 저장 완료'))
async function sign(p,mode,n=name){
 await click(p,mode)
 await p.fill('#walletName',n);await p.fill('#walletPass',pw)
 await p.click('#walletForm button[type=submit]:visible')
 await p.waitForFunction(n=>typeof Wallet!=='undefined'&&Wallet.name===n&&document.querySelector('#insAccount')?.textContent.includes(n),n)
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const a=await browser.newPage(),b=await browser.newPage({viewport:{width:390,height:844}})
  const errors=[]
  for(const p of [a,b]){
   p.setDefaultTimeout(25000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('requestfailed',r=>{if(r.url().includes('gstatic'))console.log(r.failure())})
   await p.goto(url);await p.waitForSelector('#insAccount')
  }
  await click(a,'start');await click(a,'visit 0');await click(a,'choose 0');await click(a,'home')
  await click(a,'challenges');await click(a,'beginMod 0');await click(a,'home')
  const guest=await local(a)
  assert.equal(guest.story.step,1);assert.equal(guest.g.startLevel,1)
  await sign(a,'register');await synced(a);assert.deepEqual(await cloud(a),guest)
  await sign(b,'account');await synced(b);assert.deepEqual(await local(b),guest)
  await click(b,'resume');await click(b,'visit 0');await click(b,'choose 0');await click(b,'home')
  await synced(b);const changed=await cloud(b);assert.notDeepEqual(changed,guest)
  await a.reload();await synced(a);assert.deepEqual(await local(a),changed)
  console.log('guest, story, ranked challenge, second device and exact return passed')
  await a.context().setOffline(true);await click(a,'sound')
  const offline=await local(a)
  await click(b,'story');await synced(b);const remote=await cloud(b)
  await a.context().setOffline(false);await click(a,'remoteSave');await synced(a)
  assert.deepEqual(await local(a),remote)
  await a.locator('#insAccount summary').click();await a.locator('[data-a^="restore "]').first().click()
  await synced(a);assert.deepEqual(await cloud(a),offline)
  console.log('offline divergence, server choice and backup recovery passed')
  await a.evaluate(()=>{void Wallet.logout()});await a.waitForSelector('[data-a="register"]')
  assert.equal(await local(a),undefined)
  await sign(a,'register',name+'b');assert.equal(await local(a),undefined)
  await a.evaluate(()=>{void Wallet.logout()});await a.waitForSelector('[data-a="register"]')
  await sign(a,'account');await synced(a);assert.deepEqual(await local(a),offline)
  console.log('logout, separate account, re-login passed')
  const c=await browser.newPage();await c.goto(url)
  await c.evaluate(data=>localStorage.setItem('board.inscryption.v1',JSON.stringify(data)),guest)
  await c.reload();await c.waitForSelector('[data-a="resume"]');assert.deepEqual(await local(c),guest)
  await sign(c,'register',name+'c');await synced(c);assert.deepEqual(await cloud(c),guest)
  console.log('legacy browser migration passed')
  // Test an older generic cloud record containing a real board and both modes.
  // This fixture tests transport only. The independent storm run earns its save.
  const G=await import('../dist/ins-game.mjs'),B=await import('../dist/ins-battle.mjs')
  const story=G.fresh(71);B.fight(story)
  const modSave=G.challenge(72,3,[],0,require('../docs/ins-storm-proof/results.json').saved,true)
  B.fight(modSave)
  const both={g:story,modSave,quiet:true,fast:true}
  const d=await browser.newPage();await d.goto(url);await sign(d,'register',name+'d')
  await d.waitForFunction(()=>document.querySelector('#insAccount')?.textContent.includes('첫 플레이'))
  await d.evaluate(data=>Wallet.saveRecord('sync-board-inscryption',{keys:{'board.inscryption.v1':{at:1,v:JSON.stringify(data)}}}),both)
  await d.goto(new URL('index.html?emulator#roguelike',base).href)
  // waitForFunction treats an async predicate's Promise as truthy and returns at once,
  // so poll the server read here and await each result before deciding.
  for(const start=Date.now();!await d.evaluate(async()=>typeof Wallet!=='undefined'&&!!(await Wallet.loadRecord('inscryption-v2'))?.rev);await d.waitForTimeout(200))
   if(Date.now()-start>30000)throw Error('Inscryption save never reached the server from the lobby')
  await d.goto(url);await synced(d)
  assert.deepEqual(await local(d),JSON.parse(JSON.stringify(both)))
  await click(d,'resume');await click(d,'home');await click(d,'challenges')
  assert.match(await d.locator('#book').innerText(),/해골 폭풍 달성/)
  await click(d,'resumeMod')
  assert.equal((await local(d)).g.b.turn,1)
  assert.deepEqual(errors,[])
  console.log('lobby migration, both battle boards, 250 points and unlocks passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

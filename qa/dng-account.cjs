// Requires local Firebase Auth/Database emulators with the repository rules.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const base=new URL(process.env.GAME_URL||'http://127.0.0.1:18764/')
assert.equal(base.hostname,'127.0.0.1')
const url=(file='gamblers.html')=>new URL(file+'?emulator',base).href
const name='dg'+Date.now().toString(36).slice(-7),pw='test-secret'
const click=(p,a)=>p.locator('[data-a="'+a+'"]:visible').first().click()
const local=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('__dng-v2:'+Wallet.name))?.data??null)
const remote=p=>p.evaluate(async()=>{
 const wire=await Wallet.loadRecord('dng-v2')
 return wire?(await (await import('./dng-save.mjs')).decode(wire)).data:null
})
async function ready(p){
 await p.waitForFunction(()=>document.querySelector('#account')?.textContent.includes('서버 저장 완료')&&!document.querySelector('#game').inert)
 assert.deepEqual(await local(p),await remote(p))
}
async function sign(p,mode,id=name){
 console.log(mode,id===name?'original':'other')
 await click(p,'account')
 if(mode==='register')await p.click('#walletSwitch')
 await p.fill('#walletName',id);await p.fill('#walletPass',pw)
 await p.click('#walletForm button[type=submit]:visible')
 await p.waitForFunction(id=>document.querySelector('#account')?.textContent.includes(id+' · 계정'),id)
}
async function logout(p){
 console.log('signing out')
 await click(p,'account');await p.click('#walletOut')
 await p.waitForFunction(()=>document.querySelector('#account')?.textContent.includes('게스트'))
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),errors=[]
 try{
  const a=await b.newPage(),c=await b.newPage({viewport:{width:390,height:844}})
  for(const p of [a,c]){
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   p.setDefaultTimeout(30000)
   await p.route('**/firebase-config.json',r=>r.abort())
   await p.goto(url())
  }
  await click(a,'new');await click(a,'begin');await click(a,'pick');await click(a,'hit')
  await a.waitForFunction(()=>document.querySelector('[data-a=stand]:enabled'))
  await click(a,'sound')
  const guest=await local(a)
  assert.ok(guest.run.b.sides[0].table.length)
  await sign(a,'register');await ready(a);assert.deepEqual(await remote(a),guest)
  await sign(c,'login');await ready(c);assert.deepEqual(await local(c),guest)
  await click(c,'resume');await click(c,'sound');await ready(c)
  const changed=await remote(c)
  assert.notEqual(changed.sound,guest.sound)
  console.log('Guest import and exact cross-device battle restore passed')
  await logout(a);assert.equal(await local(a),null)
  await sign(a,'register',name+'b')
  await a.waitForFunction(()=>!document.querySelector('#game').inert)
  assert.equal(await local(a),null);assert.equal(await remote(a),null)
  assert.equal(await a.locator('[data-a=resume]').count(),0)
  await logout(a);await sign(a,'login');await ready(a)
  assert.deepEqual(await local(a),changed)
  console.log('Logout, account isolation and newer server revision on return passed')
  await a.context().setOffline(true);await click(a,'sound')
  const offline=await local(a)
  await click(c,'home');await click(c,'new');await click(c,'begin');await ready(c)
  const other=await remote(c)
  await a.context().setOffline(false);await click(a,'sync')
  await click(a,'remoteSave');await ready(a);assert.deepEqual(await local(a),other)
  await click(a,'backups');await click(a,'restore');await ready(a)
  assert.deepEqual(await remote(a),offline)
  console.log('Offline conflict selection and previous turn recovery passed')
  await a.evaluate(()=>document.querySelector('[data-a=sound]').click())
  const final=await local(a)
  await a.goto(url('index.html'))
  // The predicate must be synchronous: Playwright treats a returned Promise as
  // truthy and would read the server before the lobby finished its flush.
  await a.waitForFunction(()=>{const x=JSON.parse(localStorage.getItem('__dng-v2:'+Wallet.name));return !!x&&x.base===x.rev})
  assert.deepEqual(await remote(a),final)
  await a.goto(url());await ready(a);await logout(a)
  await a.goto(url('index.html'))
  await a.evaluate(async ([id,pw,data])=>{
   await Wallet.register(id,pw)
   await Wallet.saveRecord('sync-dng-run',{keys:{'dng-run-v1':{v:JSON.stringify(data)}}})
  },[name+'v',pw,final])
  await a.goto(url());await ready(a);assert.deepEqual(await local(a),final)
  console.log('Immediate return to lobby and legacy server migration passed')
  await logout(a)
  const large=structuredClone(final)
  large.run.log=Array(9000).fill('저장 크기 검사 · 모험 기록을 그대로 보존합니다.')
  await a.evaluate(([id,data])=>{
   localStorage.setItem('__table-saves:'+id,JSON.stringify({'dng-run-v1':{at:1,v:JSON.stringify(data)}}))
  },[name+'p',large])
  await sign(a,'register',name+'p');await ready(a)
  assert.equal(await a.evaluate(async()=>!!(await Wallet.loadRecord('dng-v2')).gzip),true)
  assert.deepEqual(await local(a),large)
  await a.evaluate(()=>{
   document.querySelector('[data-a=sound]').click()
   document.querySelector('[data-a=account]').click()
   document.querySelector('#walletOut').click()
  })
  await a.waitForFunction(()=>document.querySelector('#account')?.textContent.includes('게스트'))
  await logout(c);await sign(c,'login',name+'p');await ready(c)
  large.sound=!large.sound
  assert.deepEqual(await local(c),large)
  console.log('Parked account, compressed large save and immediate logout passed')
  assert.deepEqual(errors,[])
 }catch(e){console.error(e);throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

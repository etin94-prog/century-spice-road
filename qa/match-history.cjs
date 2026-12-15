'use strict';
// Run inside firebase emulators:exec --only auth,database --project demo-century
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {randomUUID}=require('node:crypto');
assert.ok(process.env.FIREBASE_DATABASE_EMULATOR_HOST&&process.env.FIREBASE_AUTH_EMULATOR_HOST);
process.env.QA_HTTP_PORT||='18195';
require('./serve.cjs');
const url='http://127.0.0.1:'+process.env.QA_HTTP_PORT+'/blackjack.html?emulator';
const ids=['century','splendor','catan','blackjack','poker','hula','tichu','gostop'];
const login=['qa'+Date.now().toString(36),randomUUID()];
async function run(){
 const browser=await chromium.launch({channel:process.env.QA_CHANNEL||undefined}),errors=[];
 try{
  async function device(method,credentials=login){
   const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
   page.setDefaultTimeout(12000);
   page.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.message)});
   page.on('requestfailed',r=>{if(r.url().includes('gstatic'))console.log(r.failure())});
   await page.goto(url,{waitUntil:'domcontentloaded'});
   await page.evaluate(async([method,credentials])=>{await Wallet.ready;await Wallet[method](...credentials)},[method,credentials]);
   await page.waitForFunction(name=>Wallet.name===name,credentials[0]);
   return page;
  }
  const a=await device('register'),b=await device('login');
  console.log('Independent logins OK');
  const send=(page,id,seq,result='win',friend=false)=>page.evaluate(async({id,seq,result,friend})=>{
   const ctx={game:{historyId:'game'+seq},points:seq,n:2,friend,peers:['friend#2']};
   for(const r of [null,result,result])TableNotes.update(id,2,'round'+seq,'tip',r,'Hell',ctx);
   await MatchHistory.sync(id);
  },{id,seq,result,friend});
  const get=(page,id)=>page.evaluate(id=>MatchHistory.sync(id),id);
  for(const id of ids){
   await send(a,id,1);
   const s=await get(b,id);
   assert.equal(s.groups.all.win,1,id);
   assert.equal(s.groups['level/Hell'].high,1);
   assert.equal(s.groups['mode/2'].win,1);
   assert.equal(s.last.length,1);
  }
  console.log('8 cross-device reads OK');
  // A queued result that predates a reset must not restore erased statistics.
  const stale=await b.evaluate(()=>{
   const key='__matches.v1.'+Wallet.name+'.blackjack';
   return [key+'.pending.stale',{...JSON.parse(localStorage.getItem(key)).last[0],id:'stale'}];
  });
  await Promise.all([send(a,'poker',2),send(b,'poker',3)]);
  await Promise.all([send(a,'poker',4,'loss',true),send(b,'poker',4,'loss',true)]);
  const s=await get(a,'poker');
  assert.equal(s.groups.all.record,3);
  assert.equal(s.groups['peer/friend#2'].loss,1);
  assert.equal(s.groups.all.loss,1);
  assert.equal(s.groups['type/AI'].win,3);
  assert.equal(s.last.length,4);
  await a.evaluate(async()=>{
   for(let i=2;i<=23;i++){
    const ctx={game:{historyId:'hand'+i},n:2,points:i};
    for(const r of [null,'win'])TableNotes.update('blackjack',2,'round'+i,'tip',r,'Hard',ctx);
   }
   await MatchHistory.sync('blackjack');
  });
  const c=await device('login');
  const recent=await get(c,'blackjack');
  assert.equal(recent.last.length,20);
  assert.equal(recent.groups.all.win,23);
  assert.equal(recent.groups.all.high,23);
  assert.equal(recent.groups.all.record,23);
  console.log('Concurrent results, duplicate suppression and new device OK');
  await c.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());Wallet.open()});
  await c.locator('.mhOpen').tap();
  const panel=c.locator('#matchHistory');
  await panel.locator('.mhReset:enabled').waitFor();
  assert.equal(await panel.locator('.mhRow').count(),20);
  for(const button of await panel.locator('.mhTabs button').all()){
   await button.tap();
   assert.ok(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  }
  const chips=await c.evaluate(()=>Wallet.chips);
  c.once('dialog',d=>d.accept());
  await panel.locator('.mhReset').tap();
  await c.waitForFunction(()=>document.querySelector('.mhTotal').textContent.startsWith('0'));
  assert.equal(await c.evaluate(()=>Wallet.chips),chips);
  await b.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),stale);
  await send(b,'blackjack',1);
  assert.equal((await get(a,'blackjack')).last.length,0);
  assert.equal((await get(c,'poker')).last.length,4);
  const other=await device('register',['qb'+login[0].slice(2),randomUUID()]);
  assert.equal((await get(other,'poker')).last.length,0);
  await other.evaluate(async()=>{
   await Wallet.saveRecord('sync-table-notes',{keys:{'table-notes.v1.hula.3':{v:JSON.stringify({win:4,loss:3,record:2})}}},Wallet.name);
  });
  assert.equal((await get(other,'hula')).groups.all.win,4);
  assert.equal((await get(other,'hula')).groups.all.loss,3);
  await other.evaluate(()=>MatchHistory.sync('hula',true));
  assert.ok(!(await get(other,'hula')).groups.all);
  assert.deepEqual(errors,[]);
  console.log('Touch, isolated reset, no replay, chips and account isolation OK');
 }finally{await browser.close()}
}
run().then(()=>process.exit(0),e=>{console.error(e);process.exit(1)});

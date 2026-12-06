// The account settings gear in 로그 화투: guest sees 로그인 / 새 아이디 만들기, a signed-in player sees
// 로그아웃 and a reset of the open game's records. The account server is faked in the page
// (wallet.js is served with in-memory record functions), so no Firebase is needed:
//   node qa/serve.cjs &   (or any static server on dist/)
//   GAME_URL=http://127.0.0.1:8742/ node qa/account-settings.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8088/';
const walletSource=fs.readFileSync(path.join(__dirname,'../dist/wallet.js'),'utf8');
// Records live in localStorage under __fake-server so they survive reloads.
const fake=`
;(()=>{const K='__fake-server',all=()=>JSON.parse(localStorage.getItem(K)||'{}'),put=v=>localStorage.setItem(K,JSON.stringify(v));
const rev=e=>{try{return JSON.parse(e.data).rev||'damaged'}catch{return 'damaged'}};
Wallet.loadRecord=async n=>{if(!Wallet.name)return null;const e=all()[n];return e?JSON.parse(e.data):null};
Wallet.loadRecords=async()=>{if(!Wallet.name)return null;const o={};for(const[n,e]of Object.entries(all()))o[n]=JSON.parse(e.data);return o};
Wallet.saveRecord=async(n,v,owner)=>{if(!Wallet.name||owner&&owner!==Wallet.name)return false;const a=all();a[n]={data:JSON.stringify(v),at:Date.now()};put(a);return true};
Wallet.compareRecord=async(n,owner,expected,v)=>{const a=all(),e=a[n];if(e&&rev(e)!==expected||!e&&expected!==null)return false;a[n]={data:JSON.stringify(v),at:Date.now()};put(a);return true};
})();`;
const signedIn={chips:1000,base:1000,name:'설정검사',token:'a'.repeat(64),guest:1000,pending:null,device:'0123456789abcdef',moving:'',epoch:''};

async function open(browser,page,{signed=true,setup}={}){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await context.route(/\/wallet\.js(\?|$)/,route=>route.fulfill({contentType:'text/javascript',body:walletSource+fake}));
  await context.addInitScript(([w,signed,setup])=>{
    if(sessionStorage.getItem('qa-seeded'))return;
    sessionStorage.setItem('qa-seeded','1');
    if(signed)localStorage.setItem('worldwide-wallet-v1',JSON.stringify(w));
    for(const [k,v] of Object.entries(setup||{}))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  },[signedIn,signed,setup||{}]);
  const p=await context.newPage();
  p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));
  p.on('dialog',d=>d.accept());
  p.on('console',m=>{if(/RESET/.test(m.text()))console.log(page,m.text())});
  await p.goto(new URL(page,base).href);
  await p.waitForSelector('#acctGear,[data-account-settings]',{state:'attached'}).catch(e=>{throw Error(page+': no gear')});
  return p;
}
const shown=(p,id)=>p.evaluate(id=>{const e=document.getElementById(id);return !!e&&!e.closest('[hidden]')&&getComputedStyle(e).display!=='none'},id);
const server=(p,name)=>p.evaluate(n=>{const e=JSON.parse(localStorage.getItem('__fake-server')||'{}')[n];return e?JSON.parse(e.data):null},name);
async function until(p,fn,arg,ms=15000){const end=Date.now()+ms;while(Date.now()<end){if(await p.evaluate(fn,arg).catch(()=>false))return;await p.waitForTimeout(200);}throw Error('timed out: '+fn);}

(async()=>{
  const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chrome'});
  try{
    // Guest: login buttons, no logout, no reset.
    let p=await open(browser,'roguehanafuda.html',{signed:false});
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    assert.ok(await shown(p,'acctLogin'));assert.ok(await shown(p,'acctJoin'));
    assert.ok(!await shown(p,'acctLogout'));assert.ok(!await shown(p,'acctReset'));
    await p.click('#acctLogin');
    assert.equal(await p.evaluate(()=>document.getElementById('walletDialog')?.open&&document.getElementById('walletDialog').dataset.mode),'login');
    console.log('guest: login and new-ID buttons, login opens the sign-in form');
    await p.context().close();

    // A module game with its own revisioned record: 로그 화투 starts over, volume kept.
    const saved={rev:'seed1',at:1,data:{xp:0,awards:[],stats:{},petals:77,volume:33,run:null}};
    p=await open(browser,'roguehanafuda.html',{setup:{'__fake-server':{'roguehanafuda-v2':{data:JSON.stringify(saved),at:1}}}});
    await until(p,()=>/서버 저장 완료/.test(document.querySelector('#save-status span')?.textContent||''),null,20000);
    assert.equal((await server(p,'roguehanafuda-v2')).data.petals,77);
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    assert.match(await p.textContent('#acctReset'),/로그 화투/);
    await Promise.all([p.waitForNavigation(),p.click('#acctReset')]);
    await p.waitForSelector('#acctGear,[data-account-settings]',{state:'attached'});
    await until(p,()=>/서버 저장 완료/.test(document.querySelector('#save-status span')?.textContent||''),null,20000);
    const rh=await server(p,'roguehanafuda-v2');
    assert.equal(rh.data.petals,0);assert.equal(rh.data.volume,33);
    assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('__roguehanafuda-reset:설정검사')).data.petals===77));
    console.log('roguehanafuda: record reset on server (petals 77 → 0), volume kept, backup on device');

    // Logout from the dialog returns to the guest view.
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    await Promise.all([p.waitForNavigation().catch(()=>{}),p.click('#acctLogout')]);
    await p.waitForSelector('#acctGear,[data-account-settings]',{state:'attached'});
    assert.equal(await p.evaluate(()=>Wallet.name),'');
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    assert.ok(await shown(p,'acctLogin'));assert.ok(!await shown(p,'acctLogout'));
    console.log('logout: back to guest, login button shown');
    assert.deepEqual(p.errors,[]);
    await p.context().close();

    // Other games do not load the settings.
    for(const page of ['index.html','catan.html','balatro.html']){
      const c=await browser.newContext();const q=await c.newPage();await q.goto(new URL(page,base).href);await q.waitForTimeout(2500);
      assert.equal(await q.evaluate(()=>!!document.getElementById('acctGear')||typeof AccountSettings!=='undefined'),false,page);
      await c.close();
    }
    console.log('other games: no settings gear');
    console.log('account-settings: all checks passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

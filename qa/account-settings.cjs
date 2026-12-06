// The common settings gear: guest sees 로그인 / 새 아이디 만들기, a signed-in player sees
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
    let p=await open(browser,'index.html',{signed:false});
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    assert.ok(await shown(p,'acctLogin'));assert.ok(await shown(p,'acctJoin'));
    assert.ok(!await shown(p,'acctLogout'));assert.ok(!await shown(p,'acctReset'));
    await p.click('#acctLogin');
    assert.equal(await p.evaluate(()=>document.getElementById('walletDialog')?.open&&document.getElementById('walletDialog').dataset.mode),'login');
    console.log('guest: login and new-ID buttons, login opens the sign-in form');
    await p.context().close();

    // Signed in on the hub: logout, no game section.
    p=await open(browser,'index.html');
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    assert.ok(await shown(p,'acctLogout'));assert.ok(!await shown(p,'acctLogin'));assert.ok(!await shown(p,'acctGame'));
    console.log('hub signed in: logout shown, no game reset');
    await p.context().close();

    // A localStorage game: Catan's table is removed here and on the server; theme stays.
    p=await open(browser,'catan.html',{setup:{'catan-table-v1':{turn:9},'board-theme-catan':'cept'}});
    await until(p,()=>!AccountSync.pending.length&&JSON.parse(localStorage.getItem('__fake-server')||'{}')['sync-catan-table']);
    await p.click('#acctGear,[data-account-settings] >> nth=0');
    assert.match(await p.textContent('#acctReset'),/카탄/);
    await Promise.all([p.waitForNavigation(),p.click('#acctReset')]);
    await p.waitForSelector('#acctGear,[data-account-settings]',{state:'attached'});
    assert.equal(await p.evaluate(()=>localStorage.getItem('catan-table-v1')),null);
    assert.equal(await p.evaluate(()=>localStorage.getItem('board-theme-catan')),'cept');
    assert.equal((await server(p,'sync-catan-table')).keys['catan-table-v1'].v,null);
    console.log('catan: table cleared on device and server, theme kept');
    await p.context().close();

    // Blackjack with a hand in play refuses, so the stake is not lost.
    p=await open(browser,'blackjack.html',{setup:{'worldwide-blackjack-v1':{phase:'play',base:100}}});
    await p.click('#acctGear,[data-account-settings] >> nth=0');await p.click('#acctReset');
    await until(p,()=>/칩이 걸려/.test(document.getElementById('acctNote').textContent));
    assert.ok(await p.evaluate(()=>localStorage.getItem('worldwide-blackjack-v1')));
    console.log('blackjack: refused while a hand holds chips');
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

    // Pages that host many games find the open game's keys.
    for(const [page,yes,no] of [
      ['world-table.html?game=4',['ww-save-v1:4','ww-stats-v1:4:2'],['ww-save-v1:41','ww-level-v1:4']],
      ['second.html?game=7',['second-table-v1-7','second-table-v1-7-2026-12-06-best'],['second-table-v1-70','second-duo-7']],
      ['card-table.html?game=hula',['worldwide-hula-v1'],['worldwide-holdem-v1']],
      ['expedition.html?combo=13',['century-expedition-v1-13'],['century-expedition-v1-3']],
    ]){
      console.log(' ',page);p=await open(browser,page);
      const ok=await p.evaluate(([yes,no])=>{const g=AccountSettings.game;return !!g&&yes.every(k=>g.keys.test(k))&&!no.some(k=>g.keys.test(k))},[yes,no]);
      assert.ok(ok,page);
      await p.context().close();
    }
    console.log('multi-game pages: reset target found');

    // Every module game with its own record registers a reset that lands on the server.
    for(const [page,record,title] of [['balatro.html','balatro-v2','발라트로'],['landlord.html','landlord-v2','집주인'],['passant.html','passant-v2','Passant'],
      ['gambonanza.html','gambonanza-v1','감보난자'],['gamblers.html','dng-v2','Gamblers'],['inscryption.html','inscryption-v2','인스크립션']]){
      p=await open(browser,page);
      await until(p,t=>AccountSettings.game?.title.includes(t),title);
      const end=Date.now()+20000;let done=false;
      while(!done&&Date.now()<end){
        done=await Promise.all([p.waitForNavigation({timeout:3000}).then(()=>true,()=>false),p.evaluate(()=>AccountSettings.game.reset()).catch(()=>false)]).then(([nav,ok])=>nav||ok);
        if(!done)await p.waitForTimeout(500);
      }
      assert.ok(done,page+' reset');
      await p.waitForSelector('#acctGear,[data-account-settings]',{state:'attached'});
      await until(p,r=>JSON.parse(localStorage.getItem('__fake-server')||'{}')[r],record);
      assert.deepEqual(p.errors,[],page);
      console.log('  '+page+': reset reached '+record);
      await p.context().close();
    }

    // Culdcept: progress keys go, card books stay, the PS2 record is replaced with a fresh profile.
    p=await open(browser,'cept-new.html',{setup:{'cept-new-vault':{x:1},'cept-new-clear-3':'1','cept-book-v1':{deck:1},'__fake-server':{'cept-ps2':{data:JSON.stringify({cleared:['a'],wins:5}),at:1}}}});
    await until(p,()=>AccountSettings.game?.title==='NEW 컬드셉트');
    await Promise.all([p.waitForNavigation({timeout:20000}),p.evaluate(()=>AccountSettings.game.reset().then(ok=>{if(!ok)throw Error('refused')}).catch(e=>{console.log('RESET '+e.message);throw e}).then(()=>location.reload()))]);
    await p.waitForSelector('#acctGear,[data-account-settings]',{state:'attached'});
    assert.equal(await p.evaluate(()=>localStorage.getItem('cept-new-clear-3')),null);
    assert.ok(await p.evaluate(()=>localStorage.getItem('cept-book-v1')));
    assert.equal((await server(p,'cept-ps2')).wins,0);
    console.log('culdcept: travels cleared, books kept, PS2 record fresh');
    console.log('account-settings: all checks passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

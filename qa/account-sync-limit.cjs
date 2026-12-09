// Account sync limits and CloverPit's synced save, without Firebase:
//   node qa/serve.cjs &
//   NODE_PATH=<playwright> CHROME_BIN=<chrome> node qa/account-sync-limit.cjs
// 1. A group record over the server limit never drops entries that came from the server
//    (another device's save); this device's big value moves to its own sync-x-… record,
//    or stays on this device with a note in the account window until it fits again.
// 2. Normal-sized saves keep the plain {v:1,keys} group record.
// 3. CloverPit's board.cloverpit.v1 goes up as sync-board-cloverpit, and a pulled save
//    replaces the run in memory (a later save does not write the old run back).
// 4. wallet.js reads Rogue Hanafuda (and any record passed {save:true}) over the HTTPS
//    fallback and reports an unreadable one as {damaged:true}; other records use realtime get.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8088/';
const walletSource=fs.readFileSync(path.join(__dirname,'../dist/wallet.js'),'utf8');
const fake=`
;(()=>{const K='__fake-server',all=()=>JSON.parse(localStorage.getItem(K)||'{}'),put=v=>localStorage.setItem(K,JSON.stringify(v));
Wallet.loadRecord=async n=>{if(!Wallet.name)return null;const e=all()[n];return e?JSON.parse(e.data):null};
Wallet.loadRecords=async()=>{if(!Wallet.name)return null;const o={};for(const[n,e]of Object.entries(all()))o[n]=JSON.parse(e.data);return o};
Wallet.saveRecord=async(n,v,owner)=>{if(!Wallet.name||owner&&owner!==Wallet.name)return false;const data=JSON.stringify(v);if(data.length>200000)throw Error('rules: data over 200000');const a=all();a[n]={data,at:Date.now()};put(a);return true};
})();`;
const token='b'.repeat(64);
const signedIn={chips:1000,base:1000,name:'한도검사',token,guest:1000,pending:null,device:'0123456789abcdef',moving:'',epoch:''};
const server=(p,name)=>p.evaluate(n=>{const e=JSON.parse(localStorage.getItem('__fake-server')||'{}')[n];return e?JSON.parse(e.data):null},name);
const records=p=>p.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('__fake-server')||'{}')));
async function until(p,fn,arg,ms=15000){const end=Date.now()+ms;while(Date.now()<end){if(await p.evaluate(fn,arg).catch(()=>false))return;await p.waitForTimeout(200);}throw Error('timed out: '+fn);}

async function fakePage(browser,setup){
  const context=await browser.newContext({viewport:{width:1366,height:768}});
  await context.route(/gstatic\.com/,route=>route.abort());
  await context.route(/\/wallet\.js(\?|$)/,route=>route.fulfill({contentType:'text/javascript',body:walletSource+fake}));
  await context.addInitScript(([w,setup])=>{
    if(sessionStorage.getItem('qa-seeded'))return;
    sessionStorage.setItem('qa-seeded','1');
    localStorage.setItem('worldwide-wallet-v1',JSON.stringify(w));
    for(const [k,v] of Object.entries(setup))localStorage.setItem(k,typeof v==='string'?v:JSON.stringify(v));
  },[signedIn,setup]);
  const p=await context.newPage();
  p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));
  await p.goto(new URL('cloverpit.html',base).href);
  await p.waitForFunction(()=>typeof AccountSync==='object'&&AccountSync&&typeof Pit==='object');
  await p.evaluate(()=>AccountSync.ready);
  return p;
}

(async()=>{
  const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chrome',executablePath:process.env.CHROME_BIN||undefined});
  try{
    // Another device already left a 120 kB value in the group.
    const other='o'.repeat(120000);
    const p=await fakePage(browser,{'__fake-server':{'sync-qa-big':{data:JSON.stringify({v:1,keys:{'qa-big-other':{v:other,at:1000}}}),at:1}}});

    // CloverPit's own key is tracked and goes up in its group.
    assert.equal(await p.evaluate(()=>AccountSync.recordOf('board.cloverpit.v1')),'sync-board-cloverpit');
    await until(p,()=>!!JSON.parse(localStorage.getItem('__fake-server')||'{}')['sync-board-cloverpit']);
    assert.equal(typeof (await server(p,'sync-board-cloverpit')).keys['board.cloverpit.v1'].v,'string');
    console.log('cloverpit: board.cloverpit.v1 synced as sync-board-cloverpit');

    // This device writes 100 kB: together over the limit. The server-origin value stays.
    await p.evaluate(async()=>{localStorage.setItem('qa-big-mine','m'.repeat(100000));await AccountSync.push();});
    let group=await server(p,'sync-qa-big');
    assert.ok(group.keys['qa-big-other']?.v===other,'server-origin oversized entry must not be deleted');
    assert.equal(group.keys['qa-big-mine'],undefined);
    const own=(await records(p)).filter(n=>n.startsWith('sync-x-'));
    assert.equal(own.length,1);
    assert.equal((await server(p,own[0])).keys['qa-big-mine'].v.length,100000);
    assert.deepEqual(await p.evaluate(()=>AccountSync.kept),[]);
    console.log('limit: server-origin 120 kB entry kept; local 100 kB value moved to',own[0]);

    // A second push changes nothing (no ping-pong) and does not rewrite the moved record.
    const ownAt=await p.evaluate(n=>JSON.parse(localStorage.getItem('__fake-server'))[n].at,own[0]);
    await p.evaluate(async()=>{await AccountSync.pull();await AccountSync.push();});
    group=await server(p,'sync-qa-big');
    assert.ok(group.keys['qa-big-other']?.v===other,'server-origin entry kept');
    assert.equal(await p.evaluate(n=>JSON.parse(localStorage.getItem('__fake-server'))[n].at,own[0]),ownAt);
    console.log('limit: pull + push again leaves both records as they were');

    // A value too big even for its own record stays here, and the account window says so.
    await p.evaluate(async()=>{localStorage.setItem('qa-big-huge','h'.repeat(195000));await AccountSync.push();});
    group=await server(p,'sync-qa-big');
    assert.ok(group.keys['qa-big-other']?.v===other,'server-origin entry kept');
    assert.equal(group.keys['qa-big-huge'],undefined);
    assert.deepEqual(await p.evaluate(()=>AccountSync.kept),['qa-big-huge']);
    await p.evaluate(()=>Wallet.open());
    await p.waitForSelector('#acctSyncNote:visible');
    assert.match(await p.textContent('#acctSyncNote'),/이 기기에만 저장/);
    assert.match(await p.textContent('#acctSyncNote'),/qa-big-huge/);
    console.log('limit: 195 kB value kept on device; note shown:',await p.textContent('#acctSyncNote'));

    // The note survives a reload and stays until the condition clears.
    await p.reload();
    await p.waitForFunction(()=>typeof AccountSync==='object'&&AccountSync);
    await p.evaluate(()=>AccountSync.ready);
    await p.evaluate(()=>Wallet.open());
    await p.waitForSelector('#acctSyncNote:visible');
    await p.evaluate(async()=>{localStorage.removeItem('qa-big-huge');await AccountSync.push();});
    assert.deepEqual(await p.evaluate(()=>AccountSync.kept),[]);
    await until(p,()=>document.getElementById('acctSyncNote').hidden);
    await p.evaluate(()=>document.getElementById('walletDialog').close());
    console.log('limit: note kept across reload, cleared once the big value is gone');

    // Another device updates the moved value in its own record: pull brings it here.
    await p.evaluate(n=>{const a=JSON.parse(localStorage.getItem('__fake-server'));a[n]={data:JSON.stringify({v:1,keys:{'qa-big-mine':{v:'n'.repeat(100000),at:Date.now()+60000}}}),at:Date.now()};localStorage.setItem('__fake-server',JSON.stringify(a));},own[0]);
    await p.evaluate(()=>AccountSync.pull());
    assert.equal(await p.evaluate(()=>localStorage.getItem('qa-big-mine').slice(0,3)),'nnn');
    console.log('limit: a newer value in the sync-x record is pulled');

    // Normal-sized saves: the same plain group record as before.
    await p.evaluate(async()=>{localStorage.setItem('qa-small-a','x');await AccountSync.push();});
    const small=await server(p,'sync-qa-small');
    assert.deepEqual(Object.keys(small),['v','keys']);
    assert.equal(small.v,1);assert.deepEqual(Object.keys(small.keys),['qa-small-a']);assert.equal(small.keys['qa-small-a'].v,'x');
    assert.equal((await records(p)).filter(n=>n.startsWith('sync-x-')).length,1);
    console.log('normal: small save stored as {v:1,keys} in its group only');

    // CloverPit: a save from another device replaces the run in memory.
    await p.evaluate(()=>{
      const st=Pit.start();st.cash=4321n;
      const a=JSON.parse(localStorage.getItem('__fake-server'));
      a['sync-board-cloverpit']={data:JSON.stringify({v:1,keys:{'board.cloverpit.v1':{v:Pit.encode(st),at:Date.now()+120000}}}),at:Date.now()};
      localStorage.setItem('__fake-server',JSON.stringify(a));
    });
    await p.evaluate(()=>AccountSync.pull());
    assert.equal(JSON.parse(await p.evaluate(()=>localStorage.getItem('board.cloverpit.v1'))).cash,'4321n');
    // A later save from the page (sound toggle) writes the adopted run, not the old one.
    await p.locator('button:visible[data-a="sound"]').first().click();
    const after=JSON.parse(await p.evaluate(()=>localStorage.getItem('board.cloverpit.v1')));
    assert.equal(after.cash,'4321n');assert.equal(after.sound,false);
    console.log('cloverpit: pulled save adopted in place (cash 4321), next save keeps it');

    // The menu offers the account window.
    await p.locator('button:visible[data-a="open"][data-k="menu"]').first().click();
    await p.locator('dialog[open] button[data-a="account"]').click();
    assert.equal(await p.evaluate(()=>document.getElementById('walletDialog')?.open),true);
    console.log('cloverpit: menu opens the account window');
    assert.deepEqual(p.errors,[]);
    await p.context().close();

    // wallet.js transport choice, with Firebase modules faked in the page.
    const context=await browser.newContext();
    const hits=[];
    const mod=body=>route=>route.fulfill({contentType:'text/javascript',body});
    await context.route(/firebasejs\/.*firebase-app\.js/,mod('export const getApps=()=>[];export const initializeApp=c=>({c});'));
    await context.route(/firebasejs\/.*firebase-auth\.js/,mod(`const user={uid:'qa-uid',getIdToken:async()=>'qa-token'};
      export const getAuth=()=>({currentUser:user,emulatorConfig:null,authStateReady:async()=>{}});
      export const connectAuthEmulator=()=>{};export const signInAnonymously=async()=>({user});`));
    await context.route(/firebasejs\/.*firebase-database\.js/,mod(`
      const tree=globalThis.__fakeTree={};
      const at=p=>p.split('/').reduce((o,k)=>o==null?o:o[k],tree);
      const snap=v=>({exists:()=>v!=null,val:()=>v??null});
      export const getDatabase=()=>({});export const connectDatabaseEmulator=()=>{};
      export const ref=(_,p)=>p;export const serverTimestamp=()=>Date.now();
      export const get=async p=>{(globalThis.__realtime||=[]).push(p);if(p.startsWith('walletAccess/'))return snap(true);if(p==='.info/connected')return snap(true);return snap(at(p));};
      export const onValue=(p,f)=>f(snap(0));
      export const update=async()=>{};
      export const runTransaction=async(p,f)=>({committed:true,snapshot:snap(f(at(p)))});`));
    await context.route(/\/firebase-config\.json/,route=>route.fulfill({contentType:'application/json',body:JSON.stringify({apiKey:'x',projectId:'qa',databaseURL:'https://qa-fake-rtdb.example'})}));
    await context.route(/qa-fake-rtdb\.example/,route=>{
      const u=new URL(route.request().url());hits.push(u.pathname);
      const body=u.pathname.endsWith('/roguehanafuda-v2.json')?{data:'{broken',at:1}:u.pathname.endsWith('/sync-roguehanafuda-v1.json')?{data:JSON.stringify({v:1,keys:{}}),at:1}:null;
      route.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(body)});
    });
    await context.route(/\/qa-wallet\.html$/,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><script src="wallet.js"></script>'}));
    await context.addInitScript(w=>localStorage.setItem('worldwide-wallet-v1',JSON.stringify(w)),signedIn);
    const w=await context.newPage();
    await w.goto(new URL('qa-wallet.html',base).href);
    await w.waitForFunction(()=>typeof Wallet==='object');
    const rh=await w.evaluate(()=>Wallet.loadRecord('roguehanafuda-v2'));
    assert.equal(rh?.damaged,true,'a corrupt Rogue Hanafuda record is reported as damaged');
    assert.ok(hits.some(h=>h.endsWith('/accountData/'+token+'/roguehanafuda-v2.json')),'Rogue Hanafuda read over the HTTPS fallback');
    assert.deepEqual(await w.evaluate(()=>Wallet.loadRecord('sync-roguehanafuda-v1')),{v:1,keys:{}});
    assert.ok(hits.some(h=>h.endsWith('/sync-roguehanafuda-v1.json')));
    const before=hits.length;
    assert.equal(await w.evaluate(()=>Wallet.loadRecord('qa-new-game-v1',{save:true})),null);
    assert.equal(hits.length,before+1,'{save:true} uses the HTTPS fallback');
    await w.evaluate(()=>Wallet.loadRecord('sync-catan-table'));
    assert.equal(hits.length,before+1,'other records stay on realtime get');
    assert.ok(await w.evaluate(()=>globalThis.__realtime.includes('accountData/'+'b'.repeat(64)+'/sync-catan-table')));
    console.log('wallet: roguehanafuda-v2 / sync-roguehanafuda-v1 / {save:true} use the HTTPS fallback; damaged reported; others realtime');
    await context.close();
    console.log('account-sync-limit: OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

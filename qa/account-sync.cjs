// Every game's saved data follows the site ID, against the Firebase emulators:
//   node qa/serve.cjs &
//   firebase emulators:exec --only auth,database --project demo-century "node qa/account-sync.cjs"
// A guest's saves move into a new ID; another phone logging in with the ID gets them; a save made
// there comes back to the first phone; the newer write wins per key; a money table's hand stays local.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.GAME_URL||'http://127.0.0.1:8088/';
const name='동기'+Date.now().toString(36).slice(-6),secret='qa-'+Math.random().toString(36).slice(2,10);
const url=page=>new URL(page+(page.includes('?')?'&':'?')+'emulator',base).href;

async function phone(browser,page='index.html'){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const p=await context.newPage();
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url(page));
  await p.waitForFunction(()=>typeof AccountSync==='object'&&AccountSync);
  p.errors=errors;
  return p;
}
// Polls in Node: an async predicate in page.waitForFunction would count its promise as true at once.
async function until(p,fn,arg,ms=20000){const end=Date.now()+ms;while(Date.now()<end){if(await p.evaluate(fn,arg).catch(()=>false))return;await new Promise(r=>setTimeout(r,250));}throw Error('timed out: '+fn);}
const value=(p,key)=>p.evaluate(k=>localStorage.getItem(k),key);
const server=(p,record)=>p.evaluate(r=>Wallet.loadRecord(r),record);

(async()=>{
  const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chromium',executablePath:process.env.CHROME_BIN||undefined});
  try{
    // A guest plays Catan and Splendor on the first phone, and has a blackjack hand open.
    const first=await phone(browser);
    await first.evaluate(()=>{
      localStorage.setItem('catan-table-v1',JSON.stringify({turn:7,who:'guest'}));
      localStorage.setItem('splendor-solo-v1',JSON.stringify({best:15}));
      localStorage.setItem('worldwide-blackjack-v1',JSON.stringify({phase:'play',base:100}));
    });
    assert.equal(await first.evaluate(()=>AccountSync.recordOf('catan-table-v1')),'sync-catan-table');
    assert.equal(await first.evaluate(()=>AccountSync.tracked('worldwide-blackjack-v1')),false);

    // Making an ID takes those saves to the server.
    await first.evaluate(([n,p])=>Wallet.register(n,p),[name,secret]);
    await until(first,async()=>{const r=await Wallet.loadRecord('sync-catan-table');return r?.keys?.['catan-table-v1']?.v?.includes('"turn":7');});
    await until(first,async()=>!!(await Wallet.loadRecord('sync-splendor-solo'))?.keys?.['splendor-solo-v1']);
    assert.equal(await server(first,'sync-worldwide-blackjack'),null,'a hand in play is not synced');

    // A game page on the same phone: a save there goes up too.
    await first.goto(url('vegas.html'));
    await first.waitForFunction(()=>typeof AccountSync==='object'&&Wallet.name);
    await first.evaluate(()=>AccountSync.ready);
    await first.evaluate(()=>localStorage.setItem('vegas-solo-v1',JSON.stringify({rounds:4})));
    await until(first,async()=>!!(await Wallet.loadRecord('sync-vegas-solo'))?.keys?.['vegas-solo-v1']);

    // Another phone logs in at the board game table and gets every game's save.
    const second=await phone(browser);
    await second.evaluate(()=>localStorage.setItem('catan-table-v1',JSON.stringify({turn:1,who:'old'})));
    // That phone's own older Catan save was written before; the account's is newer and wins.
    await second.evaluate(()=>{const m=JSON.parse(localStorage.getItem('account-sync-v1'));m['catan-table-v1'].at=1;localStorage.setItem('account-sync-v1',JSON.stringify(m));});
    await second.evaluate(([n,p])=>Wallet.login(n,p),[name,secret]);
    await second.waitForFunction(()=>localStorage.getItem('vegas-solo-v1')&&localStorage.getItem('catan-table-v1')?.includes('"turn":7'),null,{timeout:20000});
    assert.equal(await value(second,'splendor-solo-v1'),JSON.stringify({best:15}));
    assert.equal(await value(second,'worldwide-blackjack-v1'),null);

    // A move made on the second phone reaches the first one.
    await second.evaluate(()=>localStorage.setItem('catan-table-v1',JSON.stringify({turn:8,who:'second'})));
    await until(second,async()=>(await Wallet.loadRecord('sync-catan-table'))?.keys?.['catan-table-v1']?.v?.includes('"turn":8'));
    // The game page had not been touched yet, so it reloads itself with the newer save.
    await first.evaluate(()=>AccountSync.pull()).catch(()=>{/* the page reloads */});
    await until(first,()=>/"turn":8/.test(localStorage.getItem('catan-table-v1')||'')&&typeof AccountSync==='object');
    // Only the changed key moved: the first phone's Vegas save is untouched.
    assert.equal(await value(first,'vegas-solo-v1'),JSON.stringify({rounds:4}));

    // A save deleted on one phone is deleted on the other.
    await second.evaluate(()=>localStorage.removeItem('splendor-solo-v1'));
    await until(second,async()=>(await Wallet.loadRecord('sync-splendor-solo'))?.keys?.['splendor-solo-v1']?.v===null);
    await first.goto(url('index.html'));
    await first.waitForFunction(()=>typeof AccountSync==='object'&&Wallet.name);
    await first.evaluate(()=>AccountSync.ready);
    await first.waitForFunction(()=>localStorage.getItem('splendor-solo-v1')===null,null,{timeout:20000});

    // A different ID on the same browser must never inherit the previous
    // player's local saves. Return to the original ID and check its shelf.
    await first.evaluate(()=>Wallet.logout());
    assert.equal(await value(first,'vegas-solo-v1'),null);
    await first.evaluate(([n,p])=>Wallet.register(n+'b',p),[name,secret]);
    await first.evaluate(()=>AccountSync.pull());
    assert.equal(await value(first,'catan-table-v1'),null);
    await first.evaluate(()=>localStorage.setItem('vegas-solo-v1',JSON.stringify({rounds:99})));
    await first.evaluate(()=>Wallet.logout());
    await first.evaluate(([n,p])=>Wallet.login(n,p),[name,secret]);
    assert.equal(await value(first,'vegas-solo-v1'),JSON.stringify({rounds:4}));
    assert.deepEqual([...first.errors,...second.errors],[]);
    console.log('account sync: guest saves moved into a new ID, restored on another phone, newer write wins, deletes follow, money hands stay local');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

// PS2 story kept with the site ID, against the Firebase emulators:
//   The test serves its own loopback page unless GAME_URL is set.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/cept-ps2-account.cjs"
// A new guest is dealt a starter book; a new ID takes that story to the server; another phone
// signing in with the ID gets the same cards, chapters and story book.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
let base=process.env.GAME_URL;
const name='셉'+Date.now().toString(36).slice(-6),secret='qa-'+Math.random().toString(36).slice(2,10);

async function phone(browser){
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const page=await context.newPage();
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(new URL('cept.html?emulator',base).href);
  await page.waitForFunction(()=>typeof Wallet==='object'&&typeof ps2Profile==='object'&&ps2Profile?.starterSaved);
  page.errors=errors;
  return page;
}
// Polls in Node: an async predicate in page.waitForFunction would count its promise as true at once.
async function until(p,fn,arg,ms=20000){const end=Date.now()+ms;while(Date.now()<end){if(await p.evaluate(fn,arg).catch(()=>false))return;await new Promise(r=>setTimeout(r,250));}throw Error('timed out: '+fn);}
const profile=page=>page.evaluate(()=>({account:ps2Account(),starter:ps2Profile.starter,cleared:ps2Profile.cleared,cards:ps2Profile.cards,storyBook:ps2Profile.storyBook}));

(async()=>{
  let server;
  const browser=await chromium.launch({channel:process.env.QA_CHANNEL||'chromium',executablePath:process.env.CHROME_BIN||undefined});
  try{
    if(!base){
      const dir=require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'cept-account-'));
      server=require('../cept-server.cjs').createServer(dir);
      await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
      base='http://127.0.0.1:'+server.address().port+'/';
    }
    // A new guest gets one of the two original starter books, and it is the story book.
    const first=await phone(browser);
    const guest=await profile(first);
    assert.equal(guest.account,'');assert.ok(['fire','water'].includes(guest.starter));
    assert.equal(Object.values(guest.cards).reduce((a,b)=>a+b,0),50);
    assert.equal(guest.storyBook.length,50);
    assert.match(await first.textContent('#ps2StoryPanel'),/게스트 · 이 기기에만 저장/);
    assert.ok(!(await first.locator('#ps2StoryPanel button',{hasText:'스토리 북 편집'}).isDisabled()));
    // A story book with a card the guest does not own is refused at the start of a chapter.
    const refused=await first.evaluate(()=>{const book=CepterPS2Progress.storyBook(C,ps2Profile).slice();book[0]=C.cards.findIndex(c=>C.combo.key(c)==='dragon');
      try{CepterPS2Progress.start(C,ps2Profile,1,book);return '';}catch(e){return e.message;}});
    assert.match(refused,/보유하지 않은 카드/);

    // The guest makes an ID: the story moves with it to the server.
    await first.evaluate(([n,p])=>Wallet.register(n,p),[name,secret]);
    // The wallet name changes before syncPS2Account finishes reading the
    // server. Don't write a chapter into the temporary, empty profile.
    await first.waitForFunction(n=>ps2Account()===n&&ps2Synced===n,name);
    assert.equal((await profile(first)).starter,guest.starter,'the starter survived registration before the first save');
    await first.evaluate(()=>savePS2Profile({...ps2Profile,cleared:[1],cards:{...ps2Profile.cards,dragon:1},updatedAt:Date.now()}));
    await until(first,async()=>{const r=await Wallet.loadRecord('cept-ps2');return r?.cleared?.includes(1)&&r.cards.dragon===1;});
    const mine=await profile(first);
    assert.equal(mine.starter,guest.starter,'the guest starter moved into the ID');
    assert.match(await first.textContent('#ps2StoryPanel'),new RegExp('계정 · '+name+' · 서버 저장'));

    // Another phone signs in with the ID and continues the same story.
    const second=await phone(browser);
    await second.evaluate(([n,p])=>Wallet.login(n,p),[name,secret]);
    await second.waitForFunction(()=>ps2Profile.cleared.includes(1)&&ps2Profile.cards.dragon===1,null,{timeout:20000});
    const there=await profile(second);
    assert.equal(there.starter,mine.starter);assert.deepEqual(there.storyBook,mine.storyBook);assert.deepEqual(there.cards,mine.cards);

    // A book edited there from owned cards becomes the story book on the server too.
    const edited=await second.evaluate(()=>{const book=CepterPS2Progress.storyBook(C,ps2Profile).slice();book[0]=C.cards.findIndex(c=>C.combo.key(c)==='dragon');return [ps2StoryBookSaved(book),book.map(id=>C.combo.key(C.cards[id]))];});
    assert.match(edited[0],/스토리 북으로도 저장/);
    await until(first,async keys=>JSON.stringify((await Wallet.loadRecord('cept-ps2'))?.storyBook)===JSON.stringify(keys),edited[1]);

    // Signing out goes back to this phone's own guest story.
    await second.evaluate(()=>Wallet.logout());
    await second.waitForFunction(()=>ps2Account()===''&&!ps2Profile.cleared.includes(1));
    assert.deepEqual([...first.errors,...second.errors],[]);
    console.log('PS2 story account: starter dealt, moved into a new ID, restored on another phone, story book synced');
  }finally{await browser.close();server?.close();}
})().catch(error=>{console.error(error);process.exit(1);});

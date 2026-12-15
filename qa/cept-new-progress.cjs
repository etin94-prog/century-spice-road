// The expedition between matches: charts, seeded dice, the day's route, rewards, the cepter's own book, the question
// before a match in progress is replaced, the next chapter after a win, and the brief playing of a computer's turn.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
const W=require('../dist/cept-new-world.js'),books=require('../dist/cept-new-books.json');
const study=require('../dist/cept-new-field-study.json');

// Charts: the castle is land 1, both forts exist, no road ends blind, every land is reached, warps come in pairs,
// and no two chapters share a shape.
{
  const shapes=new Set();
  for(let i=0;i<14;i++){
    const m=W.board(i,'ps2'),label=(i+1)+'장 ';
    assert.equal(m.types[0],'성',label+'castle first');
    assert(!m.forts.includes(-1)&&m.forts[0]!==m.forts[1],label+'two forts');
    assert(m.links.every(l=>l.length>=2),label+'no dead end');
    const seen=new Set([0]),queue=[0];while(queue.length)for(const n of m.links[queue.pop()])if(!seen.has(n)){seen.add(n);queue.push(n);}
    assert.equal(seen.size,m.position.length,label+'connected');
    for(const [a,b] of Object.entries(m.transit||{})){assert.equal(m.transit[b],+a,label+'warp pair');assert.equal(m.types[a],'전송진');}
    assert(m.device&&typeof m.device==='string',label+'device named');
    assert([0,1,2,3].every(e=>m.types.includes(e)),label+'all four elements');
    shapes.add(m.position.map(String).sort().join(';'));
  }
  assert.equal(shapes.size,14,'fourteen different shapes');
  const revolt=W.board(3,'revolt');assert.deepEqual(revolt.checkpoints,[0,...revolt.forts]);
  console.log('charts: 14 shapes, castle first, two forts, no dead end, connected, warps paired');
}

// The duels pay a trailing cepter's lap a share of the gap to the rival, shown on its own line; later chapters do not.
{
  const C=require('../dist/cept-engine').createEdition('ps2');W.install(C);
  assert.deepEqual([C.maps['new-1'].catchUp,C.maps['new-4'].catchUpCap,C.maps['new-5'].catchUp],[.5,1000,undefined]);
  const deck=books.find(b=>b.versions.ps2).versions.ps2.deck,random=Math.random;let seen=null;
  for(let seed=1;seed<40&&!seen;seed++){
    let r=seed;Math.random=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);
    const g=C.start(2,1,0,'new-1',deck,deck,1,'duel',30);g.players[0].ai=true;let last=0;
    for(let n=0;n<10000&&g.phase!=='over'&&!seen;n++){
      const totals=g.players.map((_,i)=>C.total(g,i));C.play(g,C.ai(g));
      const e=g.lapEvent;if(!e||e.sequence===last)continue;last=e.sequence;
      if(e.catchUp){seen={e,before:totals};}
    }
  }
  Math.random=random;
  assert(seen,'a trailing cepter met the catch-up bonus');
  const {e,before}=seen,gap=before[1-e.seat]-before[e.seat];
  assert(gap>0&&e.catchUp%10===0&&e.catchUp<=Math.min(1000,gap*.5),'catch-up is half the gap, in tens, at most 1000G');
  console.log('duels: the lap of a trailing cepter pays half the gap to the rival (+'+e.catchUp+'G)');
}

(async()=>{
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  const sample=books.find(b=>b.versions.ps2).id;
  const hex=()=>require('node:crypto').randomBytes(16).toString('hex');
  const match=(extra={})=>root+'/cept.html?'+new URLSearchParams({mode:'new',edition:'ps2',stage:'0',level:'1',book:sample,run:hex(),...extra});
  // Plays the whole match with the computers' judgement and shows the result.
  const finish=page=>page.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();s.players[0].ai=true;
    for(let n=0;s.phase!=='over'&&n<10000;n++)C.play(s,C.ai(s));if(s.phase!=='over')throw Error('unfinished');
    s.players[0].ai=false;pending=false;save();render();});
  const openResult=async page=>{const box=page.locator('#buttons .voyage-reward');await box.waitFor({state:'attached'});
    if(!await box.isVisible()&&await page.locator('#matchActionsToggle').isVisible())await page.locator('#matchActionsToggle').tap();await box.waitFor();};
  try{
    const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));

    // Seeded dice: the same match and the same moves meet the same dice, and the page's own Math.random is untouched.
    await page.goto(match());await page.locator('#mapRoll').waitFor();
    const dice=await page.evaluate(()=>{
      clearTimeout(timer);const first=structuredClone(s),real=Math.random;
      const run=()=>{const log=[];s.players[0].ai=true;for(let n=0;n<160&&s.phase!=='over';n++){C.play(s,C.ai(s));log.push([s.turn,s.phase,s.die,s.players.map(p=>p.cash).join('/')].join(':'));}return log;};
      const a=run();s=structuredClone(first);const b=run();s=structuredClone(first);s.players[0].ai=false;render();clearTimeout(timer);
      return {same:JSON.stringify(a)===JSON.stringify(b),steps:a.length,rolls:new Set(a.map(x=>x.split(':')[2])).size,
        seed:Number.isInteger(first.newVoyage.seed)&&Number.isInteger(first.newVoyage.rng)&&Number.isInteger(first.newVoyage.aiRng),native:Math.random===real&&/native code/.test(String(Math.random))};
    });
    assert.deepEqual(dice,{same:true,steps:dice.steps,rolls:dice.rolls,seed:true,native:true});assert(dice.steps>=30&&dice.rolls>=4,'the match runs and the dice vary');
    console.log('seeded dice: '+dice.steps+' moves replayed from the same match give the same dice and cash');

    // A computer's turn away from the reader's lands is brief; one that comes to the reader's land is not. The
    // option is on by default in the expedition and is remembered.
    const brief=await page.evaluate(()=>{
      const at=s.tiles.findIndex(t=>typeof t.type==='number'),keep=structuredClone(s);
      s.turn=1;s.phase='land';s.players[1].pos=at;s.tiles[at].owner=-1;const away=briefTurn(1);
      Object.assign(s.tiles[at],{owner:0,level:1,unit:{id:s.players[0].hand[0],hp:10}});const mine=briefTurn(1);
      const human=briefTurn(0);s=keep;
      return {away,mine,human,box:document.getElementById('briefRivalsChoice').checked};
    });
    assert.deepEqual(brief,{away:true,mine:false,human:false,box:true});
    await page.evaluate(()=>{const box=document.getElementById('briefRivalsChoice');box.checked=false;box.dispatchEvent(new Event('change'));});
    assert.equal(await page.evaluate(()=>[briefTurn(1),localStorage.getItem('cept-brief-rivals')].join()),'false,0');
    await page.evaluate(()=>{const box=document.getElementById('briefRivalsChoice');box.checked=true;box.dispatchEvent(new Event('change'));});
    assert.match(await page.locator('.match-speed').innerText(),/보통|느림|빠름/);
    console.log('brief turns: on for a computer away from the reader, off on the reader\'s land; the pace button names its pace');

    // Rewards: the offer is fixed with the match, a pick goes to the vault, and the picks are counted.
    await finish(page);await openResult(page);
    const offer=await page.evaluate(()=>({offers:s.newVoyage.reward.offers.slice(),picks:s.newVoyage.reward.picks,won:C.outcome(s).winners[0]===0,claimed:!!s.newVoyage.claimed?.[0]}));
    if(!offer.won&&await page.locator('#buttons .voyage-clue').count())assert(await page.evaluate(()=>document.querySelector('#buttons').firstElementChild.classList.contains('voyage-clue')),'the clue stands first after a loss');
    assert.equal(offer.picks,(offer.won?2:1)+Number(offer.claimed));assert.equal(offer.offers.length,offer.picks+2);
    assert.equal(await page.locator('.reward-card').count(),offer.offers.length);
    const small=await page.locator('.reward-card').evaluateAll(list=>list.map(b=>b.getBoundingClientRect()).filter(r=>r.width<44||r.height<44).length);
    assert.equal(small,0,'reward cards are thumb-sized');
    const before=await page.evaluate(()=>NewVault.owned('ps2'));
    await page.locator('.reward-card').first().tap();
    assert.equal(await page.locator('.reward-card.taken').count(),1);
    const won=offer.offers[0],after=await page.evaluate(()=>NewVault.owned('ps2'));
    assert.equal(after[won],(before[won]||0)+1,'the picked card is owned');
    for(let n=1;n<offer.picks;n++)await page.locator('.reward-card:not(.taken):enabled').first().tap();
    assert.equal(await page.locator('.reward-card:enabled').count(),0,'no pick is left');
    assert.match(await page.locator('.voyage-reward h3').innerText(),/획득/);
    await page.reload();await openResult(page);
    assert.deepEqual(await page.evaluate(()=>s.newVoyage.reward.offers),offer.offers,'the offer survives a reload');
    assert.equal(await page.locator('.reward-card.taken').count(),offer.picks);
    console.log('rewards: '+offer.offers.length+' offered, '+offer.picks+' picked into the vault, kept across a reload');

    // The own book: one card out, the won card in, saved; the hub offers it and the match plays it.
    await page.getByRole('button',{name:'내 북 편집',exact:true}).tap();
    const editor=page.locator('#ownBookEdit');await editor.waitFor();
    const size=await page.evaluate(()=>C.bookSize);
    assert.match(await editor.locator('.book-status').innerText(),new RegExp('북 '+size+' / '+size+'장'));
    assert.equal(await editor.locator('.book-row').evaluateAll(list=>list.filter(b=>b.getBoundingClientRect().height<44).length),0);
    await editor.locator('.book-list').first().locator('.book-row').first().tap();
    assert.match(await editor.locator('.book-status').innerText(),new RegExp('북 '+(size-1)+' / '+size));
    assert(await editor.locator('button.primary').isDisabled(),'an incomplete book is not saved');
    await editor.locator('.book-list').nth(1).locator('.book-row[data-card="'+won+'"]').tap();
    assert(await editor.locator('button.primary').isEnabled());
    await editor.locator('button.primary').tap();assert.match(await editor.locator('.book-status').innerText(),/저장했습니다/);
    assert(await page.evaluate(id=>NewVault.book('ps2').includes(id)&&NewVault.covers('ps2',NewVault.book('ps2')),won));
    await editor.locator('.book-close').tap();await editor.waitFor({state:'detached'});
    // Open the same edition that earned the reward, independent of the recommended deck.
    await page.goto(root+'/cept-new.html?level=1&origin=ps2');await page.waitForFunction(()=>window.NewHub?.state.ready);
    await page.locator('.isle[data-stage="0"]').tap();await page.locator('#launch:enabled').waitFor();
    // The back button closes the card and stays on the chart.
    await page.goBack();await page.waitForFunction(()=>!document.getElementById('sheet').open);
    assert.match(page.url(),/cept-new\.html/);
    await page.locator('.isle[data-stage="0"]').tap();await page.locator('#launch:enabled').waitFor();
    const own=page.locator('#ownBookSlot .own-book');await own.waitFor();
    assert.match(await own.innerText(),/전리품 \d+장/);
    await own.tap();assert.equal(await own.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#picks .deck[aria-pressed="true"]').count(),0);
    await page.locator('#launch').tap();await page.locator('#mapRoll').waitFor();
    assert.match(page.url(),/book=own/);
    assert(await page.evaluate(id=>s.newVoyage.book==='own'&&s.players[0].template.includes(id),won),'the match plays the own book');
    console.log('own book: edited by touch, saved, offered on the hub and played');

    // A match in progress is not replaced without asking.
    const running=await page.evaluate(()=>s.newVoyage.run);
    await page.goto(match());
    const ask=page.locator('#notice.voyage-ask');await ask.waitFor();
    assert.equal(await ask.locator('button').count(),2);
    await ask.getByRole('button',{name:'하던 대국 이어하기'}).tap();await page.locator('#mapRoll').waitFor();
    assert.equal(await page.evaluate(()=>s.newVoyage.run),running);
    await page.goto(match());await ask.waitFor();
    await ask.getByRole('button',{name:'새로 출전'}).tap();await page.locator('#mapRoll').waitFor();
    assert.notEqual(await page.evaluate(()=>s.newVoyage.run),running);
    console.log('a match in progress: asked before it is replaced, resumed or replaced as chosen');

    // After a win the next chapter is one touch away and opens on the hub.
    // A redraw of an unchanged board keeps every tile, seat and log line; a change to one land replaces that tile alone.
    const kept=await page.evaluate(async()=>{
      clearTimeout(timer);render();await new Promise(q=>requestAnimationFrame(()=>requestAnimationFrame(q)));clearTimeout(timer);render();clearTimeout(timer);
      const all=()=>[...document.querySelectorAll('#map .tile,#seats>.seat,#log>li')],first=all();render();clearTimeout(timer);const second=all();
      const same=first.length===second.length&&first.every((n,k)=>n===second[k]);
      const tiles=[...document.querySelectorAll('#map .tile')],at=s.tiles.findIndex((t,i)=>typeof t.type==='number'&&t.owner<0&&s.players.every(p=>p.pos!==i)),type=s.tiles[at].type;
      s.tiles[at].type=(type+1)%4;render();clearTimeout(timer);
      const changed=[...document.querySelectorAll('#map .tile')].flatMap((n,k)=>n===tiles[k]?[]:[k]);
      s.tiles[at].type=type;render();clearTimeout(timer);return {same,at,changed};
    });
    assert(kept.same,'an unchanged table is left as it is');assert.deepEqual(kept.changed,[kept.at]);
    const keysBefore=await page.evaluate(()=>NewVault.keys());
    await page.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();s.winner=0;s.phase='over';pending=false;save();render();});
    const next=page.locator('#buttons .voyage-next');await next.waitFor({state:'attached'});
    if(!await next.isVisible()&&await page.locator('#matchActionsToggle').isVisible())await page.locator('#matchActionsToggle').tap();
    assert.match(await next.innerText(),/다음 장으로 · 2장 밀물의 봉인/);
    assert.equal(await page.evaluate(()=>localStorage.getItem('cept-new-clear-1')),'1');
    // The spoils of a win: the beaten cepters' decks are owned, and one key each for winning, first clear and earning any new badges.
    const spoils=await page.evaluate(()=>({keys:NewVault.keys(),given:s.newVoyage.spoils.keys,first:!!s.newVoyage.firstClear,badges:s.newVoyage.result.badges,decks:s.newVoyage.rivalBooks.every(r=>NewVault.hasDeck(r.id)),line:document.querySelector('#buttons .voyage-spoils')?.textContent||''}));
    assert.ok(Array.isArray(spoils.badges));
    assert.equal(spoils.given,1+Number(spoils.first)+Number(spoils.badges.length>0));assert.equal(spoils.keys,keysBefore+spoils.given);assert(spoils.decks,'the rivals\' decks are owned');
    assert.match(spoils.line,new RegExp('열쇠 \\+'+spoils.given+' \\(보유 '+spoils.keys+'개\\)'));
    await page.reload();await page.locator('#buttons .voyage-spoils').waitFor({state:'attached'});
    assert.equal(await page.evaluate(()=>NewVault.keys()),spoils.keys,'a reload gives no second key');
    // The same match shown again, in another tab or after its save was lost, pays nothing more; a cepter leaving with
    // spoils unchosen is asked first.
    assert.equal(await page.evaluate(()=>{delete s.newVoyage.spoils;save();render();return NewVault.keys();}),spoils.keys,'one payment for one match');
    await next.tap();await page.locator('.voyage-leave').waitFor();await page.locator('.voyage-leave button').last().tap();
    await page.waitForFunction(()=>window.NewHub?.state.ready&&document.getElementById('sheet').open);
    assert.match(page.url(),/cept-new\.html\?level=1&stage=1/);
    assert.match(await page.locator('#sheetTitle').innerText(),/밀물의 봉인/);
    assert.match(await page.locator('#terrain').innerText(),/^지도 · 물 여울 · 4라운드마다 밀물/);
    console.log('next chapter: one touch from the result to the next chapter\'s card');
    await context.close();

    // Faults: a medal record that cannot be read does not close the way on; a drawing that fails once, a computer's
    // move that is refused and a computer that throws do not stop the match.
    {
      const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const p=await c.newPage();await p.addInitScript(()=>{if(!localStorage.getItem('cept-new-seals-1-0')){localStorage.setItem('cept-new-seals-1-0','null');localStorage.setItem('cept-new-stamps-1-0','{}');}});
      await p.goto(match());await p.waitForFunction(()=>s&&!document.getElementById('game').hidden);
      const go=async(name,prepare)=>{
        const before=await p.evaluate(prepare);
        await p.waitForFunction(n=>(s.logSequence||0)+s.round*1000+(s.lastMove?.sequence||0)>n||s.phase==='over',before,{timeout:30000}).catch(()=>{throw Error('stopped: '+name);});
      };
      const at="const at=(s.logSequence||0)+s.round*1000+(s.lastMove?.sequence||0);clearTimeout(timer);s.players[0].ai=true;pending=false;fastPlay=true;";
      await go('draw','(()=>{'+at+'const real=C.chain;let left=1;C.chain=(...a)=>{if(left-->0)throw Error("test fault");return real(...a);};render();return at;})()');
      await go('refused','(()=>{'+at+'const real=C.ai;let left=1;C.ai=(...a)=>left-->0?["nosuch"]:real(...a);render();return at;})()');
      await go('throws','(()=>{'+at+'const real=C.ai;let left=1;C.ai=(...a)=>{if(left-->0)throw Error("test fault");return real(...a);};render();return at;})()');
      await p.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();delete s.battle;s.players[0].ai=false;s.winner=0;s.phase='over';pending=false;save();render();});
      assert.equal(await p.evaluate(()=>localStorage.getItem('cept-new-clear-1')),'1','the way on is kept first');
      await c.close();console.log('faults: one failed drawing, a refused and a failed choice, unreadable medals');
      // The collection: a newer or damaged entry is set aside, a file carries everything, and a bad file changes nothing.
      const d=await browser.newContext(),q=await d.newPage();await q.goto(root+'/cept-new.html');await q.waitForFunction(()=>window.NewHub?.state.ready);
      assert.deepEqual(await q.evaluate(()=>{
        NewVault.addKeys(3);const text=NewVault.exportText();localStorage.setItem('cept-new-clear-1','5');
        const bad=[NewVault.importText('x'),NewVault.importText('{"game":"new-culdcept","v":1,"entries":{"other":"1"}}')],kept=localStorage.getItem('cept-new-clear-1');
        const good=NewVault.importText(text),back=[NewVault.keys(),localStorage.getItem('cept-new-clear-1')];
        localStorage.setItem('cept-new-vault','{"v":2,"keys":9}');NewVault.keys();
        localStorage.setItem('cept-new-vault','{"v":1,"editions":{"ps2":{}}}');
        return {bad,kept,good,back,aside:localStorage.getItem('cept-new-vault-backup'),cards:NewVault.summary('ps2').kinds};
      }),{bad:[false,false],kept:'5',good:true,back:[3,null],aside:'{"v":2,"keys":9}',cards:0});
      await d.close();console.log('collection: backup, file out and in, damaged entries');
    }

    // A deck not yet owned is not played from a typed address, unless it is lent for the chapter.
    {
      const fresh=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const tab=await fresh.newPage();tab.on('pageerror',e=>errors.push(e.message));
      const recommended=W.recommendations(books,0,study,'ps2').map(({book})=>book.id);
      const starters=new Set(['ps2','dc','saturn','ps1','saga','3ds','revolt','begins'].map(e=>books.find(b=>b.versions[e]).id));
      const locked=books.find(b=>b.versions.ps2&&!starters.has(b.id)&&!recommended.includes(b.id)).id;
      for(const loan of [{},{loan:'1',origin:'ps2'}]){
        await tab.goto(match({book:locked,...loan}));
        await tab.getByText('아직 얻지 못한 덱입니다',{exact:false}).waitFor();
        assert.equal(await tab.locator('#mapRoll').isVisible(),false);
      }
      const lent=recommended.find(id=>!starters.has(id));
      assert(lent,'chapter one has a recommendation that requires a loan');
      await tab.goto(match({book:lent,loan:'1',origin:'ps2'}));await tab.locator('#mapRoll').waitFor();
      assert.equal(await tab.evaluate(()=>s.newVoyage.book),lent);
      // A match kept from an older chart is put away with a word, and the hub offers no resuming of it.
      await tab.evaluate(()=>{localStorage.setItem('cept-new-clear-1','5');});
      await tab.goto(match({stage:'3',fresh:'1'}));
      const ask=tab.locator('#notice.voyage-ask');await ask.waitFor();await ask.getByRole('button',{name:'새로 출전'}).tap();await tab.locator('#mapRoll').waitFor();
      await tab.evaluate(id=>{
        const oldKey='cept-new-match-ps2',old=JSON.parse(localStorage.getItem(oldKey));
        // Chapter 4 saved 21 cells on the old chart and 18 on the current one.
        old.newVoyage={stage:3,level:1,book:id};old.mapId='new-4';
        old.tiles=Array.from({length:21},(_,i)=>old.tiles[i%old.tiles.length]);
        localStorage.setItem(oldKey,JSON.stringify(old));
        localStorage.setItem('cept-new-last','ps2');
        localStorage.setItem('cept-new-vault',JSON.stringify({v:1,editions:{},decks:{},keys:2,adopted:true}));
      },locked);
      await tab.goto(root+'/cept-new.html');await tab.waitForFunction(()=>window.NewHub?.state.ready);
      assert.equal(await tab.locator('#resume').isVisible(),false,'the hub does not offer an old chart\'s match');
      await tab.goto(root+'/cept.html?mode=new&edition=ps2&resume=1');
      await tab.getByText('지도가 새로 그려져',{exact:false}).waitFor();
      assert.deepEqual(await tab.evaluate(id=>({
        old:localStorage.getItem('cept-new-match-ps2'),owns:NewVault.hasDeck(id),keys:NewVault.keys()
      }),locked),{old:null,owns:true,keys:2});
      await fresh.close();
      // A device that keeps nothing still starts a match.
      const sealed=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      await sealed.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError');};});
      const closed=await sealed.newPage();closed.on('pageerror',e=>errors.push(e.message));
      await closed.goto(match());await closed.locator('#mapRoll').waitFor();
      assert.equal(await closed.evaluate(()=>s.newVoyage.stage),0);
      await sealed.close();
      console.log('locks and safeguards: an unowned deck is refused unless lent, an old chart\'s match is put away, blocked storage still plays');
    }
    // Four seats keep their full money figures on a narrow, upright screen.
    {
      const phone=await browser.newContext({viewport:{width:320,height:568},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      await phone.addInitScript(()=>localStorage.setItem('cept-new-clear-1','11'));
      const tab=await phone.newPage();tab.on('pageerror',e=>errors.push(e.message));
      await tab.goto(match({stage:'11'}));
      await tab.locator('#mapRoll').waitFor();
      await tab.evaluate(()=>{s.players.forEach((p,i)=>{p.cash=18500+i*50;});render();});
      const measure=()=>tab.evaluate(async()=>{
        await document.fonts.ready;
        return [...document.querySelectorAll('.seat :is(.seat-cash,.seat-wealth)')].map(node=>{
          const text=document.createRange();text.selectNodeContents(node);
          const rank=node.closest('.seat').querySelector('.seat-rank').getBoundingClientRect();
          const bounds=text.getBoundingClientRect();
          const clear=bounds.bottom<=rank.top||bounds.top>=rank.bottom||bounds.right<=rank.left;
          return {text:node.textContent,size:parseFloat(getComputedStyle(node).fontSize),scroll:node.scrollWidth,width:node.clientWidth,clear};
        });
      });
      const standard=await measure();
      const wideFont=await tab.addStyleTag({content:'#matchHud .seat :is(.seat-cash,.seat-wealth){font-family:monospace;letter-spacing:.04em}'});
      const wider=await measure();
      await wideFont.evaluate(style=>style.remove());
      for(const hud of [standard,wider]){
        assert.equal(hud.length,8);
        assert(hud.every(({size,scroll,width,clear})=>size>=12&&scroll<=width+1&&clear),
          'four cash and total figures fit at 320px: '+JSON.stringify(hud));
      }
      await tab.locator('#mapRoll').tap();
      await tab.waitForFunction(()=>s.die>0);
      await phone.close();
    }
    // The day's route: the same chapter, deck and dice for two visitors, and the result is kept for the day.
    const opening=[];
    for(let visit=0;visit<2;visit++){
      const fresh=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const tab=await fresh.newPage();tab.on('pageerror',e=>errors.push(e.message));
      await tab.goto(root+'/cept-new.html');await tab.waitForFunction(()=>window.NewHub?.state.ready);
      const daily=tab.locator('#daily');assert.equal(await daily.getAttribute('data-state'),'new');
      const box=await daily.boundingBox();assert(box.width>=44&&box.height>=44);
      const plan=await tab.evaluate(()=>NewVault.dailyPlan());
      if(visit===0){
        const picked=W.dailyBook(books,plan,study),other=books.find(b=>b.versions.ps2&&b.id!==picked).id;
        await tab.goto(match({stage:plan.stage,level:plan.level,book:other,daily:plan.date}));
        await tab.getByText('오늘의 항로에서 지정한 덱과 항로로 출전하세요.').waitFor();
        await tab.goto(root+'/cept-new.html');await tab.waitForFunction(()=>window.NewHub?.state.ready);
      }
      await daily.tap();
      await tab.waitForURL('**/cept.html?**',{timeout:90000,waitUntil:'domcontentloaded'});
      await tab.locator('#mapRoll').waitFor({timeout:90000});
      assert.match(tab.url(),new RegExp('daily='+plan.date));
      opening.push(await tab.evaluate(plan=>{clearTimeout(timer);if(s.newVoyage.stage!==plan.stage||s.newVoyage.daily!==plan.date)throw Error('not the day\'s route');
        const log=[s.newVoyage.book,s.newVoyage.seed,s.players.map(p=>p.hand.join('.')).join('|')];s.players[0].ai=true;
        for(let n=0;n<60&&s.phase!=='over';n++){C.play(s,C.ai(s));log.push(s.die);}s.players[0].ai=false;return JSON.stringify(log);},plan));
      if(visit===1){
        await finish(tab);await tab.locator('#buttons .voyage-reward').waitFor({state:'attached'});
        const kept=await tab.evaluate(()=>NewVault.dailyResult());assert(kept&&kept.tries===1&&typeof kept.won==='boolean');
        await openResult(tab);
        await tab.getByRole('button',{name:'카드 교체 후 재도전'}).tap();
        if(await tab.locator('.voyage-leave').count())await tab.getByRole('button',{name:'그냥 떠나기'}).tap();
        const edit=tab.locator('#voyageEdit');
        await edit.getByRole('button',{name:'1장 교체'}).tap();
        await edit.getByRole('button',{name:'이 덱으로 정식 재도전'}).tap();
        await tab.waitForFunction(()=>s.phase!=='over'&&!s.newVoyage.daily);
        assert.equal(await tab.evaluate(()=>NewVault.dailyResult().tries),1);
        await tab.goto(root+'/cept-new.html');await tab.waitForFunction(()=>window.NewHub?.state.ready);
        assert.match(await tab.locator('#daily').getAttribute('data-state'),/won|lost/);
      }
      await fresh.close();
    }
    assert.equal(opening[0],opening[1],'two visitors meet the same deck, hands and dice');
    console.log('the day\'s route: same chapter, deck and dice for everyone; the result is kept for the day');
    assert.deepEqual(errors,[]);
    console.log('NEW progress OK');
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

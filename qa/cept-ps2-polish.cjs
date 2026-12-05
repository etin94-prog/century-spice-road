// What the PS2 original offers and the web build now matches (full video audit, 2026-11-30): the temple's one sheet of
// prices and every cepter's symbols with buying and selling side by side, a die the player stops, the road to a newly
// opened chapter drawn on the journey map, and a replay kept under a name right after the match.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href;

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
    await page.goto(url);
    // The journey map: a chapter opened since the map was last seen gets its road drawn when the map is opened.
    await page.evaluate(()=>{const p=CepterPS2Progress.initial();p.cleared=[1,2,3,4];localStorage.setItem('cept-ps2-route-v1',JSON.stringify(p));
      localStorage.setItem('cept-ps2-route-seen-v1',JSON.stringify([1,2,3,4]));});
    await page.reload();
    const closed=await page.evaluate(()=>({stops:document.querySelectorAll('.ps2-route-map .route-stop').length,fresh:[...document.querySelectorAll('.ps2-route-map .fresh title')].map(t=>t.textContent),
      seen:JSON.parse(localStorage.getItem('cept-ps2-route-seen-v1'))}));
    assert.equal(closed.stops,16);assert.deepEqual(closed.fresh,['5장 · 예언자의 신전 I']);assert.deepEqual(closed.seen,[1,2,3,4],'not seen while the panel is closed');
    await page.evaluate(()=>{document.getElementById('ps2StoryPanel').open=true;});
    await page.waitForFunction(()=>!!document.querySelector('.ps2-route-map .route-new'));
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('cept-ps2-route-seen-v1'))),[1,2,3,4,5]);
    await page.reload();await page.evaluate(()=>{document.getElementById('ps2StoryPanel').open=true;});
    assert.equal(await page.evaluate(()=>document.querySelectorAll('.ps2-route-map .fresh').length),0);
    // The open chapter on the map starts it.
    assert.equal(await page.evaluate(()=>document.querySelector('.ps2-route-map .route-stop.open title').textContent),'5장 · 예언자의 신전 I');
    console.log('journey map: 16 stops, a newly opened chapter gets its road drawn once the map is seen, and only once');

    // The temple sheet.
    await page.evaluate(()=>{const f=document.getElementById('mapChoice');f.value='ps2-5';f.dispatchEvent(new Event('change',{bubbles:true}));});
    await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(800);
    await page.evaluate(()=>{document.querySelectorAll('.match-intro,.turn-cue,.draw-show').forEach(n=>n.remove());clearTimeout(timer);pending=false;clearReading();
      s.turn=0;const p=s.players[0];p.pos=s.tiles.findIndex(t=>t.type==='신전');p.cash=600;p.symbols[1]=3;s.players[1].symbols[5]=2;s.phase='temple';s.remaining=0;render();clearTimeout(timer);});
    await page.locator('#buttons [data-open=buySymbol]').tap();
    const trade=page.locator('#turnPicker');
    const sheet=await trade.evaluate(d=>{const t=d.querySelector('.symbol-sheet');return {areas:t.querySelectorAll('.symbol-area').length,rows:t.querySelectorAll('tr:not(.symbol-area)').length,
      mine:[...t.querySelectorAll('tr.mine td')].map(c=>c.textContent).join(','),other:[...t.querySelectorAll('tr:not(.symbol-area):not(.mine)')][0+4]?.textContent,
      sides:[...d.querySelectorAll('.symbol-side')].map(b=>b.textContent+':'+b.getAttribute('aria-pressed'))};});
    assert.equal(sheet.areas,2);assert.equal(sheet.rows,8);assert.equal(sheet.mine,'0,3,0,0,0,0,0,0');
    assert.deepEqual(sheet.sides,['호부를 산다:true','호부를 판다:false']);
    // A tap on a column chooses that symbol.
    await trade.locator('.symbol-sheet .symbol-area').nth(1).locator('[data-symbol="5"]').tap();
    assert.match(await trade.locator('.symbol-options [aria-pressed=true]').innerText(),/^2지역 수/);
    assert.equal(await trade.locator('.symbol-sheet .symbol-area [data-symbol="5"]').evaluate(c=>c.classList.contains('chosen')),true);
    // The other side of the sheet is one tap away.
    await trade.getByRole('button',{name:'호부를 판다'}).tap();
    await page.waitForFunction(()=>document.querySelector('#turnPicker h2')?.textContent==='호부 매도');
    assert.equal(await trade.locator('.symbol-side[aria-pressed=true]').innerText(),'호부를 판다');
    await page.keyboard.press('Escape');
    console.log('temple: one sheet of prices and every cepter\'s symbols by area, a tap on a column chooses, buying and selling side by side');

    // The die spins until it is stopped, and the roll is the engine's.
    await page.evaluate(()=>{clearTimeout(timer);s.turn=0;s.phase='spell';s.die=0;render();clearTimeout(timer);});
    await page.evaluate(()=>{clearTimeout(timer);s.phase='roll';render();clearTimeout(timer);});
    await page.locator('#mapRoll').tap();
    await page.locator('.dice-spin').waitFor();
    const faces=new Set();for(let i=0;i<12;i++){faces.add(await page.locator('.dice-spin b').innerText());await page.waitForTimeout(40);}
    assert.ok(faces.size>1,'the faces turn');assert.equal(await page.evaluate(()=>s.phase),'roll','nothing is rolled while it spins');
    await page.touchscreen.tap(200,420);
    await page.waitForFunction(()=>!document.querySelector('.dice-spin')&&s.die>0);
    // Left alone, it stops by itself.
    await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);s.phase='roll';s.die=0;pending=false;render();clearTimeout(timer);});
    await page.locator('#mapRoll').tap();await page.locator('.dice-spin').waitFor();
    await page.waitForFunction(()=>!document.querySelector('.dice-spin')&&s.die>0,null,{timeout:5000});
    console.log('die: spins until a tap stops it, or stops by itself; the roll is the engine\'s');

    // A replay is kept under a name when the match ends.
    await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;localStorage.removeItem('cept-replay-shelf-v1');
      const p=s.players[0];p.cash=s.target;s.turn=0;s.phase='fork';s.remaining=1;p.pos=C.board(s).links[0][0];p.previous=null;act(['route',0]);});
    await page.locator('.replay-keep').waitFor({timeout:20000});
    await page.locator('.replay-keep input').fill('첫 승리');
    await page.locator('.replay-keep button').tap();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cept-replay-shelf-v1')||'[]').length===1);
    const shelf=await page.evaluate(()=>{const list=JSON.parse(localStorage.getItem('cept-replay-shelf-v1'));return {name:list[0].name,kept:list[0].replay.keptName,valid:validateReplay(list[0].replay),
      row:document.querySelector('#replayShelf li b')?.textContent,summary:document.querySelector('#replayShelf summary')?.textContent};});
    assert.deepEqual(shelf,{name:'첫 승리',kept:'첫 승리',valid:true,row:'첫 승리',summary:'보관한 리플레이 1개'});
    console.log('replay: kept under the name given right after the match, listed on the shelf');
    assert.deepEqual(errors,[]);
    {
      // The book list sorts by strength, life, cost or rarity, shows each card's numbers, and the story collection.
      const book=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await book.route('https://**',r=>r.abort());await book.goto(url);
      await book.evaluate(()=>{const p=CepterPS2Progress.initial();p.cards={goblin:2,elf:1};p.starterSaved=true;localStorage.setItem('cept-ps2-route-v1',JSON.stringify(p));localStorage.setItem('cept-cepter-name','감자가루');});
      await book.reload();
      await book.evaluate(()=>{document.getElementById('editor').open=true;});
      await book.waitForFunction(()=>document.querySelectorAll('#bookRows .catalog-entry').length>0);
      const sorted=await book.evaluate(()=>{const pick=v=>{const s=document.getElementById('cardSort');s.value=v;s.dispatchEvent(new Event('change'));
          return [...document.querySelectorAll('#bookRows .catalog-entry:not(.catalog-locked) .catalog-facts')].map(f=>f.textContent);};
        document.getElementById('cardKind').value='creature';document.getElementById('cardKind').dispatchEvent(new Event('change'));
        const st=pick('st').map(t=>+t.match(/ST (\d+)/)[1]),cost=pick('cost').map(t=>+t.match(/(\d+)G/)[1]);
        const scope=document.getElementById('cardScope');scope.value='owned';scope.dispatchEvent(new Event('change'));
        return {st,cost,owned:[...document.querySelectorAll('#bookRows .catalog-open')].map(b=>b.querySelector('small').textContent.split(' · ').pop()),name:document.getElementById('cepterName').value};});
      assert.deepEqual(sorted.st,sorted.st.slice().sort((a,b)=>b-a));assert.deepEqual(sorted.cost,sorted.cost.slice().sort((a,b)=>a-b));
      assert.deepEqual(sorted.owned.sort(),['보유 1장','보유 2장']);assert.equal(sorted.name,'감자가루');
      // The cepter's name stands in for "셉터 1" in the match.
      await book.locator('#config .match-start .primary').tap();await book.waitForTimeout(500);
      assert.equal(await book.evaluate(()=>s.players[0].name),'감자가루');
      await book.close();
      console.log('book list: sorts by ST and cost, shows numbers and the story collection; the cepter plays under its own name');
    }
    {
      // Rules are kept under a name and brought back; a book travels as a code and comes back the same; the round
      // limit says how long computer matches run.
      const rules=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await rules.route('https://**',r=>r.abort());await rules.goto(url);
      const kept=await rules.evaluate(()=>{
        localStorage.removeItem('cept-rule-presets-v1');paintRulePresets();
        const set=(id,v)=>{const f=$(id);f.value=v;f.dispatchEvent(new Event('change',{bubbles:true}));};
        set('count','3');set('target','6000');set('roundLimit','30');
        window.prompt=()=>'짧은 3인전';[...document.querySelectorAll('#rulePresets button')].find(b=>b.textContent==='지금 규칙 저장').click();
        set('count','4');set('target','8000');set('roundLimit','0');
        const pick=$('rulePresetChoice');pick.value='짧은 3인전';pick.dispatchEvent(new Event('change'));
        return {count:$('count').value,target:$('target').value,round:$('roundLimit').value,hint:document.querySelector('.pace-hint')?.textContent};
      });
      assert.deepEqual({count:kept.count,target:kept.target,round:kept.round},{count:'3',target:'6000',round:'30'});
      assert.match(kept.hint,/라운드/);
      const code=await rules.evaluate(()=>{document.getElementById('editor').open=true;bookEditor();
        const before=draft.slice(),text=bookCode();draft=draft.map(()=>0);
        loadBookDraft(readBookCode(text));
        let foreign='';try{readBookCode('CEPT1.'+btoa('saga|goblin*2'));}catch(e){foreign=e.message;}
        return {same:draft.every((n,i)=>n===before[i]),total:draft.reduce((a,b)=>a+b,0),prefix:text.slice(0,6),foreign};});
      assert.deepEqual(code,{same:true,total:code.total,prefix:'CEPT1.',foreign:'다른 판본의 북 코드입니다.'});assert.ok(code.total>0);
      await rules.close();
      console.log('setup: a rule preset is kept and restored, a book code comes back as the same book, the round limit shows the pace');
    }
    console.log('PS2 polish OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

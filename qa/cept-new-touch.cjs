const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
(async()=>{
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    const editions=['ps2','dc','ps1','saturn','saga','3ds','revolt','begins'];
    for(const [i,edition] of editions.entries()){
      const [width,height]=[[320,568],[844,390],[390,844],[740,360]][i%4];
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',err=>errors.push(err.message));
      // On a slow machine the folded menu may still be on its way in or out: it is pressed only while it stays, and looked at again.
      const reveal=async target=>{for(const until=Date.now()+20000;!await target.isVisible()&&Date.now()<until;await page.waitForTimeout(60)){
        const fold=page.locator('#matchActionsToggle[aria-expanded=false]');if(await fold.isVisible())await fold.tap({timeout:600}).catch(()=>{});}};
      await page.goto(root+'/cept-new.html');
      await page.waitForFunction(()=>window.NewHub?.state.ready);
      assert.equal(await page.locator('select').count(),0);
      // 항해도 → 섬 → 출전 카드
      const isle=page.locator('.isle.is-next'),spot=await isle.boundingBox();
      assert(spot.width>=44&&spot.height>=44&&spot.y>=0&&spot.y+spot.height<=height,'첫 화면에서 닿는 섬');
      await isle.tap();await page.locator('#launch:enabled').waitFor();
      await page.locator('#editionChips .edition-chip[data-edition="'+edition+'"]').tap();
      assert.equal(await page.evaluate(()=>NewHub.state.edition),edition);
      const summary=page.getByText('모의전에서 관찰된 운용',{exact:true});
      const hit=await summary.boundingBox();assert(hit.height>=44);console.log(edition,width,height,'summary height',hit.height);
      await summary.tap();assert.match(await page.locator('#fieldStats').innerText(),/8회/);await summary.tap();
      // 덱 찾기: 없는 검색어는 출전을 막고, 지우면 다시 열린다
      await page.locator('#findDeck').tap();
      await page.locator('#search').fill('없는덱_0123');assert(await page.locator('#launch').isDisabled());
      assert.match(await page.locator('#finderStatus').innerText(),/조건에 맞는 덱이 없습니다/);
      await page.locator('#search').fill('');await page.locator('#finderClose').tap();
      assert.equal(await page.locator('#picks .deck[data-kind="rec"]').count(),3);
      await page.locator('#picks .deck[data-kind="rec"]').last().tap();
      assert.equal(await page.locator('#picks .deck[data-kind="rec"]').last().getAttribute('aria-pressed'),'true');
      const book=await page.evaluate(()=>NewHub.state.book);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const go=await page.locator('#launch').boundingBox();assert(go.height>=48&&go.y+go.height<=height+.5,'출전 버튼이 화면 안');
      await page.locator('#launch').tap();await page.locator('#mapRoll').waitFor();
      const initial=()=>page.evaluate(()=>[s.newVoyage.seed,s.newVoyage.rng,s.newVoyage.aiRng,s.players.map(p=>[p.cash,p.hand,p.book])]);
      const before=await initial();
      await page.locator('#mapRoll').tap();
      await page.waitForFunction(()=>s.die>0||s.lastMove);
      const direction=page.locator('#map [data-direction]:visible,#map [data-route]:visible,.route-arrow:visible').first();
      if(await page.evaluate(()=>['fork','direction'].includes(s.phase)))await direction.tap();
      await page.locator('#matchMenu > summary').tap();await page.getByRole('button',{name:'원정 지도',exact:true}).tap();await page.locator('#resume').tap();await page.locator('#map .tile').first().waitFor();
      await page.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();s.players[0].ai=true;for(let n=0;s.phase!=='over'&&n<10000;n++)C.play(s,C.ai(s));if(s.phase!=='over')throw Error('Unfinished replay simulation: '+s.phase);s.players[0].ai=false;pending=false;save();render();});
      const review=page.getByText('대국 복기 · 승부처',{exact:true});
      await review.waitFor({state:'attached'});await reveal(review);
      await review.tap();assert.match(await review.locator('..').innerText(),/목표 마력/);
      const saved=await page.evaluate(()=>localStorage.getItem(storage));
      await page.locator('[data-repeat-opening]').tap();
      await page.waitForFunction(()=>s.newVoyage.practice?.full);
      assert.deepEqual(await initial(),before);
      await page.evaluate(()=>{clearTimeout(timer);s.players[0].ai=true;for(let n=0;s.phase!=='over'&&n<10000;n++)C.play(s,C.ai(s));s.players[0].ai=false;pending=false;save();render();});
      assert.equal(await page.evaluate(()=>localStorage.getItem(storage)),saved);
      const back=page.getByRole('button',{name:'정식 대국 결과로'});
      await reveal(back);
      await back.tap();
      const other=page.getByRole('button',{name:'다른 전략으로 재도전'});
      await reveal(other);
      await other.tap();
      // Spoils still to be chosen are asked about before leaving.
      if(await page.locator('.voyage-leave').count())await page.locator('.voyage-leave button').last().tap();
      await page.locator('#picks .deck[data-kind="rec"]').first().waitFor();
      assert(await page.locator('#sheet').evaluate(dialog=>dialog.open));
      assert.equal(await page.locator('#editionChips .edition-chip[aria-pressed="true"]').getAttribute('data-edition'),edition);
      const offered=await page.locator('#picks .deck').evaluateAll(cards=>cards.map(card=>card.dataset.book));
      assert.equal(offered.length,3);assert(!offered.includes(book),'재도전 추천에서 직전 덱 제외');
      if(edition==='ps2'){
        await page.locator('#launch').tap();
        await page.waitForURL('**/cept.html?**');
        const replace=page.getByRole('button',{name:'새로 출전',exact:true}),roll=page.locator('#mapRoll:visible');
        await roll.or(replace).first().waitFor();
        if(await replace.isVisible())await replace.tap();
        await roll.waitFor();
        assert(offered.includes(await page.evaluate(()=>s.newVoyage.book)),'a recommended retry starts a match');
      }
      assert.deepEqual(errors,[]);await page.close();
    }
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1});

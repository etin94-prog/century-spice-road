// Story panels of the other editions in the browser (cept-edition-story.js + cept-campaign.js):
// a new cepter gets the starter book and a hidden catalog, chapter 1 starts and a win opens the next
// chapter and keeps the reward; Saga's chapter 17 opens both routes; Begins sells packs for coins.
// node qa/cept-edition-story-browser.cjs
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://**',route=>route.abort());
    const base=pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href;
    const panel=page.locator('#ps2StoryPanel');
    const win=()=>page.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      const player=s.players[0];
      s.turn=0;s.phase='fork';s.remaining=1;player.pos=C.board(s).links[0][0];player.previous=null;player.cash=s.target;
      act(['route',0]);
    });
    for(const [edition,first,second] of [['saga','산타나 마을','콜로세움'],['3ds','듀난','돔우드'],['ps1',null,null],['begins',null,null]]){
      await page.goto(base+'?edition='+edition);
      if(edition==='3ds'){
        assert.equal(await page.locator('#mapChoice option').count(),6);
        assert.equal(await page.locator('[aria-label="2012 지도 자료"] option').count(),41);
        assert.match(await page.locator('#handheldMapScope').textContent(),/창작 지도 6개.*원작 지도 41개/);
      }
      if(edition==='saga'){
        await page.selectOption('#roundLimit','40');
        assert.match(await page.locator('.pace-hint').first().textContent(),/60라운드/);
        await page.selectOption('#roundLimit','60');
        assert.match(await page.locator('.pace-hint').first().textContent(),/성으로/);
      }
      const profile=await page.evaluate(()=>editionProfile);
      assert.ok(profile.starterSaved,edition+' starter dealt');
      const owned=Object.values(profile.cards).reduce((a,b)=>a+b,0);
      assert.ok(owned>=40,edition+' starter cards '+owned);
      await panel.locator('summary').first().tap();
      assert.equal(await panel.locator('[data-edition-chapter="2"]').isDisabled(),true,edition+' chapter 2 locked');
      await panel.locator('[data-edition-chapter="1"]').tap();
      await page.waitForFunction(()=>s?.editionStory?.stage===1);
      await win();
      if(first)await page.getByRole('button',{name:'다음 스토리 · '+second}).waitFor();
      else await page.getByRole('button',{name:/^다음 스토리 · /}).first().waitFor();
      const record=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),'cept-story-v1-'+edition);
      assert.deepEqual(record.cleared,[1],edition+' cleared');
      assert.ok(Object.values(record.cards).reduce((a,b)=>a+b,0)>owned,edition+' reward kept');
      await page.reload();
      assert.deepEqual(await page.evaluate(()=>editionProfile.cleared),[1],edition+' survives reload');
      console.log(edition.padEnd(7),'starter '+owned+' cards, chapter 1 won, reward kept, chapter 2 open');
    }
    // Saga: clearing chapter 17 offers both routes.
    await page.goto(base+'?edition=saga');
    await page.evaluate(()=>{editionProfile={...editionProfile,cleared:Array.from({length:16},(_,i)=>i+1)};saveEditionProfile(editionProfile);});
    await panel.locator('summary').first().tap();
    await panel.locator('[data-edition-chapter="17"]').tap();
    await page.waitForFunction(()=>s?.editionStory?.stage===17);
    await win();
    await page.getByRole('button',{name:'다음 스토리 · A · 카르가드'}).waitFor();
    await page.getByRole('button',{name:'다음 스토리 · B · 바시스크'}).waitFor();
    console.log('saga    chapter 17 opens routes A and B');
    // Begins: a pack opens with its chapter and costs coins.
    await page.goto(base+'?edition=begins');
    await page.evaluate(()=>{editionProfile={...editionProfile,cleared:Array.from({length:16},(_,i)=>i+1),gp:100000};saveEditionProfile(editionProfile);s=null;});
    const before=await page.evaluate(()=>Object.values(editionProfile.cards).reduce((a,b)=>a+b,0));
    const pack=panel.locator('[data-edition-pack="0"]');
    await panel.locator('summary').first().tap();
    if(!await pack.isVisible())await panel.locator('details summary').filter({hasText:/카드 숍/}).first().tap();
    await pack.tap();
    await page.waitForFunction(n=>Object.values(editionProfile.cards).reduce((a,b)=>a+b,0)>n,before);
    assert.ok(await page.evaluate(()=>editionProfile.gp<100000),'coins spent');
    const receipt=await page.evaluate(()=>editionProfile.recent);
    assert.deepEqual(await page.evaluate(()=>rewardNames({reward:['fighter','fighter'],fresh:['fighter']}).map(n=>n.includes('신규'))),[true,false]);
    await panel.locator('details summary').filter({hasText:/스토리 칭호/}).first().tap();
    await page.selectOption('#beginsTitle','chapter16');
    await page.reload();
    assert.equal(await page.locator('#beginsTitle').inputValue(),'chapter16');
    assert.deepEqual(await page.evaluate(()=>editionProfile.recent),receipt);
    console.log('begins  pack, new cards and story title survived reload');
    // Saturn is not a game of its own: an old Saturn link opens the PS1 Expansion, NEW Culdcept keeps its Saturn decks.
    await page.goto(base+'?edition=saturn');
    assert.equal(await page.evaluate(()=>C.edition),'ps1');
    assert.match(await page.locator('#editionRedirect').innerText(),/PS1/);
    const saved=await page.evaluate(()=>[storage,editionStoryKey,localStorage.getItem(editionStoryKey)]);
    assert.equal(saved[0],'cept-local-v1-ps1');
    assert.deepEqual(JSON.parse(saved[2]).cleared,[1]);
    assert.equal(await page.locator('#editionChoice option[value=saturn]').count(),0);
    await page.goto(base+'?mode=new&edition=saturn&stage=0&level=1&preload=0');
    assert.equal(await page.evaluate(()=>C.edition),'saturn');
    assert.deepEqual(await page.evaluate(key=>[storage,editionStoryKey,localStorage.getItem(key)],saved[1]),['cept-new-match-saturn','cept-story-v1-saturn',saved[2]]);
    console.log('saturn  old links open PS1, NEW Culdcept keeps Saturn decks');
    assert.deepEqual(errors,[]);
    console.log('edition story browser: starters, chapter wins, Saga routes and Begins packs OK');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});

const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',route=>route.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
    await page.locator('#ps2StoryPanel > summary').tap();
    const cut=page.locator('.ps2-cutscene'),skip=cut.locator('.story-skip');
    for(const stage of [1,2,3,4,5,7,6,8,9,10,11,13,12,14,15,16]){
      if(stage===1)await page.locator('[data-ps2-chapter="1"]').tap();
      else{
        const title=await page.evaluate(id=>CepterPS2Scenes.chapters[id][0],stage);
        await page.getByRole('button',{name:'다음 스토리 · '+title,exact:true}).tap();
      }
      if(stage===14)await page.locator('#ps2StoryAlly [data-ally="selena"]').tap();
      await cut.waitFor();assert.ok(await cut.locator('.story-box p').textContent());
      if(stage===1){
        await page.reload();await page.locator('#resume').tap();await cut.waitFor();
        await cut.locator('.story-box').tap();assert.match(await cut.locator('.story-box').innerText(),/현상금/);
      }
      await skip.tap();
      if(stage===3){
        await page.evaluate(()=>{
          const t=s.tiles.findIndex(t=>t.type==='점술관'),p=s.players[0];
          p.pos=C.board(s).links[t][0];p.previous=null;s.remaining=1;s.phase='fork';act(['route',t]);
        });
        const skipFortune=page.getByRole('button',{name:'뽑지 않는다',exact:true});
        await skipFortune.waitFor();assert.match(await page.locator('#hint').innerText(),/남은 카드 \d+장/);
        for(const text of ['크리처 점','아이템 점','스펠 점'])assert.equal(await page.getByRole('button',{name:text,exact:true}).count(),1);
        await skipFortune.tap();
        assert.equal(await page.evaluate(()=>s.phase),'land');
      }
      if(stage===15)assert.match(await page.evaluate(()=>s.players[2].name),/Selena/);
      // Finish through the normal castle action, leaving the match engine and results UI intact.
      await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
        const p=s.players[0],castle=C.board(s).castles.at(-1);
        p.pos=C.board(s).links[castle][0];p.previous=null;p.cash=s.target;
        Object.assign(s,{turn:0,phase:'fork',remaining:1});act(['route',castle]);
      });
      await cut.waitFor();
      if(stage===16){
        const lines=[];
        while(await cut.count()){lines.push(await cut.locator('.story-box p').innerText());await cut.locator('.story-box').tap();}
        assert.match(lines.join(' '),/솔티스.*이 세계.*오미야 소프트.*컬드라/);
      }else await skip.tap();
      if(stage===11){
        await page.locator('#ps2StoryAlly[open]').waitFor();
        await page.reload();await page.locator('#resume').tap();
        await page.getByRole('button',{name:'여행 동료 선택',exact:true}).last().tap();
        await page.locator('#ps2StoryAlly [data-ally="leo"]').tap();
        assert.equal(await page.evaluate(()=>ps2Profile.companion),'leo');
      }
    }
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(ps2ProfileKey)).cleared.length),16);
    assert.deepEqual(errors,[]);console.log('844x390 touch: every chapter entry and victory, saved companion selection, fortune skip, both late routes, ending and epilogue passed');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

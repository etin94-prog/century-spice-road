const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://**',request=>request.abort());
    await page.clock.install();
    await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
    const chapters=page.locator('#campaignPanel article button');
    assert.equal(await chapters.count(),5);
    assert.ok(await chapters.nth(1).isDisabled());
    await page.selectOption('#inputLimit','15');
    await chapters.first().tap();
    // The chapter opens with its scene: narration first, then the rival, who steps forward. It can be skipped.
    const scene=page.locator('.story-scene');
    assert.match(await scene.locator('header').innerText(),/1장[\s\S]*길을 잇는 사람/);
    assert.equal(await scene.locator('.story-cast figure').count(),2);
    assert.equal(await scene.locator('.story-box b').innerText(),'');
    assert.ok(await page.evaluate(()=>document.getElementById('game').hidden));
    await scene.locator('.story-box').tap();
    assert.equal(await scene.locator('.story-box b').innerText(),'도선사 모린');
    assert.deepEqual(await scene.locator('.story-cast figure').evaluateAll(list=>list.map(n=>n.classList.contains('speaking'))),[false,true]);
    await scene.locator('.story-skip').tap();
    assert.equal(await scene.count(),0);
    await page.locator('.input-clock').waitFor();
    assert.match(await page.locator('.input-clock').innerText(),/입력 1[45]초/);
    await page.clock.fastForward(15300);
    assert.deepEqual(await page.evaluate(()=>s.replay.steps.map(f=>[f.action,f.timeout])),[['roll',true]]);
    {
      // During play a rival speaks once about what happens on the board, without taking a touch meant for it.
      const spoken=await page.evaluate(()=>{
        const land=s.tiles.findIndex(t=>typeof t.type==='number'),id=C.cards.findIndex(c=>c&&c.kind==='creature');
        // The pawn is still walking from the timed-out roll; the board is settled first.
        cancelMapEffect();stopWalk();clearTimeout(timer);
        // The rival may already have spoken while the clock ran; the line is asked for afresh.
        s.campaign.said={};storyBarks.length=0;clearTimeout(storyBarkTimer);storyBarkTimer=0;document.querySelector('.story-bark')?.remove();
        Object.assign(s.tiles[land],{owner:1,level:1,unit:{id,hp:C.cards[id].hp}});render();
        const bark=document.querySelector('.story-bark'),first=bark&&[bark.querySelector('b').textContent,getComputedStyle(bark).pointerEvents];
        render();
        return {first,said:Object.keys(s.campaign.said),queued:storyBarks.length};
      });
      assert.deepEqual(spoken.first,['도선사 모린','none']);assert.ok(spoken.said.includes('land:1'));assert.equal(spoken.queued,0);
    }
    for(let i=0;i<5;i++){
      await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const p=s.players[0];s.turn=0;s.phase='fork';s.remaining=1;
        p.pos=C.board(s).links[0][0];p.previous=null;p.cash=s.target;delete s.deadlineAt;
        act(['route',0]);
      });
      await page.waitForFunction(expected=>campaignProgress===expected,i+1);
      // The chapter closes with a scene of its own, shown once.
      await page.locator('.story-scene').waitFor();
      if(i===0)assert.equal(await page.locator('.story-scene .story-box b').innerText(),'도선사 모린');
      await page.locator('.story-skip').tap();
      assert.equal(await page.evaluate(()=>{render();return document.querySelectorAll('.story-scene,.story-bark').length;}),0);
      if(i===0){
        await page.getByRole('button',{name:'전체 경기 리플레이'}).tap();
        const replay=page.locator('.replay-screen');
        await replay.getByRole('button',{name:'다음',exact:true}).tap();
        assert.match(await replay.locator('p').first().innerText(),/시간 초과/);
        await replay.getByRole('button',{name:'다음',exact:true}).tap();
        assert.ok(await replay.locator('.replay-tile.on-route').count()>0);
        const downloaded=page.waitForEvent('download');
        await replay.getByRole('button',{name:'파일 저장',exact:true}).tap();
        assert.equal((await downloaded).suggestedFilename(),'cept-replay-classic.json');
        await replay.getByRole('button',{name:'닫기',exact:true}).tap();
      }
      if(i<4){
        await page.getByRole('button',{name:'다음 장',exact:true}).tap();
        assert.match(await page.locator('.story-scene header').innerText(),new RegExp((i+2)+'장'));
        await page.locator('.story-skip').tap();
      }
    }
    assert.match(await page.locator('.campaign-notice').innerText(),/캠페인 완료/);
    const saved=await page.evaluate(()=>JSON.stringify(s.replay));
    await page.reload();
    assert.equal(await page.locator('#campaignMaps option').count(),3);
    assert.match(await page.locator('#campaignPanel').innerText(),/모든 장 완료/);
    await page.locator('#replayLobby input').setInputFiles({name:'replay.json',mimeType:'application/json',buffer:Buffer.from(saved)});
    assert.match(await page.locator('.replay-screen h2').innerText(),/등불 군도/);
    assert.deepEqual(errors,[]);
    console.log('Campaign lock and all five chapter completions, timeout and replay download/import on mobile OK');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

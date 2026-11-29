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
    const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href;
    await page.goto(url);
    const panel=page.locator('#ps2StoryPanel');
    await panel.locator('summary').first().tap();
    assert.equal(await panel.locator('[data-ps2-chapter="2"]').isDisabled(),true);
    await panel.locator('[data-ps2-chapter="1"]').tap();
    await page.waitForFunction(()=>s?.ps2Story?.stage===1);
    await page.locator('.ps2-cutscene .story-skip').tap();
    await page.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      const player=s.players[0];
      s.turn=0;s.phase='fork';s.remaining=1;player.pos=C.board(s).links[0][0];player.previous=null;player.cash=s.target;
      act(['route',0]);
    });
    await page.locator('.ps2-cutscene .story-skip').tap();
    await page.getByRole('button',{name:'다음 스토리 · 도므우드'}).waitFor();
    await page.getByRole('button',{name:'다음 스토리 · 말세스부르크'}).waitFor();
    const record=await page.evaluate(()=>JSON.parse(localStorage.getItem(ps2ProfileKey)));
    assert.deepEqual(record.cleared,[1]);
    assert.ok(record.medals.includes(41),'the completed early match awards the quick win medal');
    await page.reload();
    assert.equal(await page.evaluate(()=>ps2Profile.wins),1);
    await page.evaluate(()=>{
      ps2Profile={...CepterPS2Progress.initial(),cleared:CepterPS2Progress.stages().slice(0,13)};
      localStorage.setItem(ps2ProfileKey,JSON.stringify(ps2Profile));
      s=null;save();paintPS2Story();
    });
    await panel.locator('summary').first().tap();
    await panel.locator('[data-ps2-chapter="14"]').tap();
    await page.getByRole('button',{name:'레오 · 공격'}).tap();
    await page.waitForFunction(()=>s?.ps2Story?.ally==='leo');
    await page.locator('.ps2-cutscene .story-skip').tap();
    await page.evaluate(()=>{clearTimeout(timer);s.phase='over';s.winner=1;save();render();});
    await page.reload();
    await page.locator('#resume').tap();
    await page.locator('.ps2-cutscene .story-skip').tap();
    await page.getByRole('button',{name:'같은 편성으로 다시 도전'}).tap();
    assert.match(await page.evaluate(()=>s.players[2].name),/Leo/);
    assert.deepEqual(errors,[]);
    console.log('PS2 story browser: locked stage, two branch buttons, persisted medal, Quanze reload and Leo retry OK');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

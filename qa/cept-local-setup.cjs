const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+'?edition=ps2');
    await page.locator('#bookChoice').selectOption('intro');
    await page.locator('#count').selectOption('2');
    await page.locator('#humans').selectOption('1');
    const settings=page.locator('.local-match-options');
    await settings.locator('summary').tap();
    await settings.getByLabel('상대 이름').fill('테스트 상대');
    await settings.getByLabel('AI 성향').selectOption('builder');
    await settings.getByRole('button',{name:'현재 선택 북으로 상대 저장'}).tap();
    await settings.getByRole('button',{name:'현재 선택 북을 연습 북에 복사'}).tap();
    let choice=settings.getByLabel('대전 형식');
    await choice.selectOption('varied');
    await page.locator('#config .match-start .primary').tap();
    assert.match(await page.locator('#notice').innerText(),/대전 형식에 맞지 않습니다/);
    await choice.selectOption('open');
    await page.locator('#config .match-start .primary').tap();
    await page.waitForFunction(()=>s?.players[1]?.aiStyle==='builder');
    assert.equal(await page.evaluate(()=>s.players[1].name),'테스트 상대');
    assert.deepEqual(await page.evaluate(()=>s.players[0].template),await page.evaluate(()=>s.players[1].template));
    await page.reload();
    await settings.locator('summary').tap();
    assert.ok(await settings.getByLabel('AI 상대').locator('option',{hasText:'테스트 상대'}).count());
    assert.ok(await settings.getByLabel('저장한 연습 북으로 대전').isEnabled());
    await page.evaluate(()=>{
      ps2Profile.cards.fighter=2;ps2Profile.medals=[1,2,3,4,5];paintPS2Story();
    });
    const panel=page.locator('#ps2StoryPanel');
    await panel.locator('summary').first().tap();
    // A cepter who already holds a starter book owns more kinds than the fighter set above.
    const binder=panel.getByText(/^카드 보관함 · \d+종$/);
    assert.ok(Number((await binder.innerText()).match(/\d+/)[0])>=1);
    await binder.tap();
    assert.match(await panel.getByText(/파이터.*2장|Fighter.*2장/i).first().innerText(),/2장/);
    await panel.getByText('자체 아트 갤러리',{exact:true}).tap();
    await page.getByLabel('전투 배경 작품').selectOption('fire-ps2');
    await page.waitForFunction(()=>[...document.querySelectorAll('#ps2StoryPanel img')].some(img=>img.complete&&img.naturalWidth>0));
    await panel.getByText('보유 메달 · 해금 E 카드 0장',{exact:true}).tap();
    const unlocked=panel.getByRole('button',{name:'물빛 테라스 대전 설정'});
    assert.equal(await unlocked.isEnabled(),true);
    await unlocked.tap();
    assert.equal(await page.locator('#mapChoice').inputValue(),'medal-terraces');
    assert.ok(await page.locator('#mapChoice option[value=medal-terraces]').count());
    assert.deepEqual(errors,[]);
    console.log('Custom roster, format rejection, independent book, learned cards, medal map and gallery all passed on touch');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

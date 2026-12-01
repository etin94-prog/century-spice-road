const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
(async()=>{
  const server=createServer(process.env.TEMP);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const root='http://127.0.0.1:'+server.address().port;
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    const editions=['ps2','dc','ps1','saturn','saga','3ds','revolt','begins'];
    for(const [i,edition] of editions.entries()){
      const [width,height]=[[320,568],[844,390],[390,844],[740,360]][i%4];
      const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',err=>errors.push(err.message));
      await page.goto(root+'/cept-new.html');
      await page.locator('#launch:enabled').waitFor();
      await page.selectOption('#origin',edition);
      const summary=page.getByText('모의전에서 관찰된 운용',{exact:true});
      const hit=await summary.boundingBox();assert(hit.height>=44);console.log(edition,width,height,'summary height',hit.height);
      await summary.tap();assert.match(await page.locator('#fieldStats').innerText(),/8회/);await summary.tap();
      await page.locator('#search').fill('없는덱_0123');assert(await page.locator('#launch').isDisabled());
      await page.locator('#search').fill('');await page.locator('#recommend').tap();
      assert.equal(await page.locator('#picks button').count(),3);
      await page.locator('#picks button').last().tap();
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.locator('#launch').tap();await page.locator('#mapRoll').tap();
      await page.waitForFunction(()=>s.die>0||s.lastMove);
      const direction=page.locator('#map [data-direction]:visible,#map [data-route]:visible,.route-arrow:visible').first();
      if(await page.evaluate(()=>['fork','direction'].includes(s.phase)))await direction.tap();
      await page.locator('#matchMenu > summary').tap();await page.getByRole('button',{name:'원정 지도',exact:true}).tap();await page.locator('#resume').tap();await page.locator('#map .tile').first().waitFor();
      await page.evaluate(()=>{clearTimeout(timer);cancelMapEffect();stopWalk();s.players[0].ai=true;for(let n=0;s.phase!=='over'&&n<10000;n++)C.play(s,C.ai(s));if(s.phase!=='over')throw Error('Unfinished replay simulation: '+s.phase);s.players[0].ai=false;pending=false;save();render();});
      const review=page.getByText('대국 복기 · 승부처',{exact:true});
      await review.waitFor({state:'attached'});if(!await review.isVisible()&&await page.locator('#matchActionsToggle').isVisible())await page.locator('#matchActionsToggle').tap();
      await review.tap();assert.match(await review.locator('..').innerText(),/목표 마력/);
      await page.getByRole('button',{name:'다른 전략으로 재도전'}).tap();
      await page.locator('#picks button').first().waitFor();assert.equal(await page.locator('#origin').inputValue(),edition);
      assert.deepEqual(errors,[]);await page.close();
    }
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1});

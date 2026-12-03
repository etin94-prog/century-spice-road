// A file that does not come, or never finishes coming, is told of with a way to open the page again; a page that came
// whole shows nothing.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
(async()=>{
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const root='http://127.0.0.1:'+server.address().port,book=require('../dist/cept-new-books.json').find(b=>b.versions.ps2).id;
  const url=root+'/cept.html?mode=new&edition=ps2&stage=0&level=0&run=a&book='+book;
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
  try{
    const open=async()=>{const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});return context.newPage();};
    for(const file of ['cept-engine.js','cept-new-match.js','cept-hud.css']){
      const page=await open();let fail=true;await page.route('**/'+file+'*',r=>fail?r.abort():r.continue());await page.goto(url);
      const guard=page.locator('#loadGuard');await guard.waitFor();assert.match(await guard.innerText(),/받지 못했습니다/);
      const again=guard.getByRole('button',{name:'다시 열기'});assert((await again.boundingBox()).height>=48);
      fail=false;await again.tap();await page.locator('#mapRoll').waitFor();assert.equal(await guard.count(),0,file);
      await page.context().close();
    }
    {
      const page=await open();let held;await page.route('**/cept-engine.js*',r=>{held=r;});page.goto(url).catch(()=>{});
      const guard=page.locator('#loadGuard');await guard.waitFor({timeout:25000});assert.match(await guard.innerText(),/오래 걸리고/);
      await held.continue();await page.locator('#mapRoll').waitFor();assert.equal(await guard.count(),0,'the late file came');
      await page.context().close();
    }
    {
      const page=await open();let fail=true;await page.route('**/cept-new-books.json*',r=>fail?r.abort():r.continue());await page.goto(url);
      await page.getByText('덱 정보를 받지 못했습니다').waitFor();fail=false;
      await page.getByRole('button',{name:'다시 열기'}).tap();await page.locator('#mapRoll').waitFor();
      await page.context().close();
    }
    console.log('load guard OK');
  }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exit(1);});

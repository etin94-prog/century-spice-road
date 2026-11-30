// The frame watch: ?perf=1 shows the panel and gives a report to send; ?lite=1 turns the light mode on and ?lite=0
// keeps it off for good.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
    const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
    url.searchParams.set('perf','1');await page.goto(url.href);
    await page.locator('#config .match-start .primary').tap();await page.waitForTimeout(1500);
    const panel=await page.evaluate(()=>({shown:!!document.querySelector('.perf-panel'),fps:document.querySelector('.perf-panel b')?.textContent,report:window.ceptPerf.report().split('\n')[0],frames:window.ceptPerf.record.frames}));
    assert.equal(panel.shown,true);assert.match(panel.fps,/fps$/);assert.equal(panel.report,'컬드셉트 성능 기록');assert.ok(panel.frames>10);
    url.searchParams.delete('perf');url.searchParams.set('lite','1');await page.goto(url.href);
    assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('cept-lite')),true);
    url.searchParams.set('lite','0');await page.goto(url.href);
    assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('cept-lite')||localStorage.getItem('cept-lite-off')!=='1'),false);
    assert.deepEqual(errors,[]);
    console.log('Perf panel: frame watch, report and light mode switches OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

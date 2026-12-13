const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname,'../dist');
global.window={};
require('../dist/lesson-texts.js');
require('../dist/table-scenes.js');
const scenes = Object.keys(window.lessonTexts).filter(k=>/^(ww-|second-|blackjack$|poker$)/.test(k));
assert.deepEqual(Object.keys(window.tableScenes).sort(),scenes.sort());
(async()=>{
  const {games} = await import('../dist/salon-core.mjs');
  const browser = await chromium.launch({channel:process.env.QA_CHANNEL||'msedge'});
  try {
    const errors=[];
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    page.setDefaultTimeout(4000);
    page.on('pageerror',e=>{console.error(e);errors.push(page.url()+' '+e.stack)});
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      const file=path.resolve(root,'.'+url.pathname);
      if(url.hostname!=='localhost'||!file.startsWith(root+path.sep))return route.abort();
      return route.fulfill({path:file}).catch(()=>route.abort());
    });
    async function shot(name){
      if(process.env.STUDIO_SHOTS) await page.screenshot({path:path.join(process.env.STUDIO_SHOTS,name+'.png')});
    }
    async function checkClip(){
      await page.locator('.film-clip').click();
      await page.waitForFunction(()=>document.querySelector('.clip-player video')?.currentTime>0);
      await page.locator('.clip-player button').click();
      await page.waitForSelector('.clip-player',{state:'detached'});
    }
    for(const [file,key,button] of [['world-table','ww-15','#guide'],['second','second-29','#rules']]){
      await page.goto('http://localhost/'+file+'.html?game='+key.split('-')[1],{waitUntil:'domcontentloaded'});
      await page.locator(button).click();
      await checkClip();
      await page.locator('.film-open').click();
      await page.locator('.film-controls button').first().click();
      await shot(file);
      await page.locator('.film-controls button').nth(1).click();
      await page.locator('.film-board button:not(.cue)').first().click();
      assert.match(await page.locator('.table-film output').textContent(),/금색/);
      while(await page.locator('.film-board .cue').count()) await page.locator('.film-board .cue').click();
      await page.locator('.film-controls button').last().click();
      await page.waitForSelector('.lesson-card');
      await shot(file+'-live');
      await page.evaluate(async prefix=>{
        const pending=[];
        for(const [key,scene] of Object.entries(tableScenes)){
          if(!key.startsWith(prefix)) continue;
          showTableScene(key,()=>{});
          const d=[...document.querySelectorAll('.table-film')].at(-1);
          d.querySelector('.film-controls button:nth-child(2)').click();
          for(const step of scene.steps) if(!step.result) d.querySelector('.cue').click();
          if(d.querySelector('.cue')) throw Error(key);
          pending.push(d);
        }
        await new Promise(resolve=>setTimeout(resolve,2400));
        for(const d of pending){
          if(!d.querySelector('output').textContent.includes('잘했어요')) throw Error(d.outerHTML);
          d.querySelector('header button').click();
        }
      },key.split('-')[0]);
      if (file==='world-table') {
        await page.evaluate(()=>showTableScene('ww-33',()=>{}));
        await page.locator('.film-controls button').nth(1).click();
        const ball=await page.locator('.film-board .slide').boundingBox();
        await page.mouse.move(ball.x+20,ball.y+20);
        await page.mouse.down();
        await page.mouse.move(ball.x+20,ball.y+20-ball.height,{steps:6});
        await page.mouse.up();
        await page.waitForSelector('.table-film output:has-text("잘했어요")');
        await page.locator('.table-film header button').click();
      }
      await page.setViewportSize({width:844,height:390});
    }
    if(process.env.FILMS_ONLY) {
      await page.setViewportSize({width:360,height:740});
      await page.goto('http://localhost/salon.html?game=azul',{waitUntil:'domcontentloaded'});
      await page.locator('#help').click();
      await checkClip();
      assert.deepEqual(errors,[]);
      return;
    }
    await page.setViewportSize({width:360,height:740});
    await page.addInitScript(()=>{
      const schedule=window.setTimeout;
      window.setTimeout=(fn,ms,...args)=>schedule(fn,ms===1600?350:ms,...args);
    });
    for(const [id] of [...games,['go']].reverse()){
      console.log(id);
      await page.goto('http://localhost/salon.html?game='+id,{waitUntil:'domcontentloaded'});
      await page.locator('#help').click();
      if(id==='azul') await checkClip();
      await page.locator('#learn').click();
      await page.getByText('▶ 시범',{exact:true}).click();
      if(id==='azul')await shot('azul');
      await page.waitForSelector('#lesson[data-preview-result=true]',{timeout:9000});
      await page.getByText('직접 해보기',{exact:true}).click();
      if(id==='comet-vault')await shot('dice');
      await page.locator('.play-area [data-goal]').first().evaluate(el=>el.click());
      await page.waitForSelector('#lesson[data-state=right]');
      if(['tidal-garden','lantern-blocks','ceramic-echo','coral-terraces'].includes(id)){
        await page.locator('#lesson .lesson-next').click();
        await page.getByText('▶ 시범',{exact:true}).click();
        await page.waitForSelector('#lesson[data-preview-result=true]');
        await page.getByText('직접 해보기',{exact:true}).click();
        await page.locator('.play-area [data-goal]').first().evaluate(el=>el.click());
        await page.waitForSelector('#lesson[data-state=right]');
      }
      await page.getByText('그만하기',{exact:true}).click();
      assert.equal(await page.locator('#lesson').isVisible(),false);
      if(errors.length) throw Error(errors.join('\n'));
    }
    console.log('All scenes and salon tables passed.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});

// Run from the repository with Playwright and Chrome available. CEPT_PACE_SECONDS defaults to 60.
// CEPT_PACE_CHAPTER (5 or 12) selects one of the two runs. CEPT_PACE_VIEW can point at a baseline cept-view.js.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
const books=require('../dist/cept-new-books.json');
const seconds=Number(process.env.CEPT_PACE_SECONDS??60);
assert(Number.isFinite(seconds)&&seconds>=10,'use at least ten seconds per run');
const stageChoices=[[5,390,844,1],[12,320,568,4]];
const scenarios=stageChoices.filter(([chapter])=>!process.env.CEPT_PACE_CHAPTER||chapter===Number(process.env.CEPT_PACE_CHAPTER));
assert(scenarios.length,'CEPT_PACE_CHAPTER must be 5 or 12');
const seed=176028;
const median=values=>{
  if(!values.length)return null;
  const ordered=values.slice().sort((a,b)=>a-b),middle=Math.floor(ordered.length/2);
  return Math.round((ordered[middle]+ordered[Math.floor((ordered.length-1)/2)])/2);
};

(async()=>{
  const server=createServer(process.env.TEMP||process.env.TMPDIR||'/tmp');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  try{
    const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
    try{
      for(const [chapter,width,height,cpu] of scenarios){
        const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:1});
        const errors=[];page.on('pageerror',error=>errors.push(error.message));
        if(process.env.CEPT_PACE_VIEW)await page.route('**/cept-view.js*',route=>
          route.fulfill({path:process.env.CEPT_PACE_VIEW,contentType:'application/javascript'}));
        await page.addInitScript(({stage,seed})=>{
          localStorage.setItem('cept-new-clear-1',String(stage));
          const original=crypto.getRandomValues.bind(crypto);
          crypto.getRandomValues=values=>{
            if(values instanceof Uint32Array&&values.length===1){values[0]=seed;return values;}
            return original(values);
          };
        },{stage:chapter-1,seed});
        const query=new URLSearchParams({mode:'new',edition:'ps2',stage:chapter-1,level:1,
          book:books.find(book=>book.versions.ps2).id,run:'pace-'+chapter,lite:'0'});
        await page.goto('http://127.0.0.1:'+server.address().port+'/cept.html?'+query);
        try{
          await page.locator('#game').waitFor({timeout:12000});
          await page.waitForFunction(()=>!document.querySelector('.turn-cue'),{},{timeout:8000});
        }catch(error){
          throw Error(JSON.stringify({notice:await page.locator('#notice').textContent(),errors}),{cause:error});
        }
        assert.equal(await page.locator('#seats .seat').count(),chapter===5?3:4);
        if(cpu>1){
          const session=await page.context().newCDPSession(page);
          await session.send('Emulation.setCPUThrottlingRate',{rate:cpu});
        }
        const sample=await page.evaluate(async seconds=>{
          const frames=[],rivalWaits=[],readyWaits=[],seats=[...document.querySelectorAll('#seats .seat')];
          const hud=seats.map(seat=>['.seat-cash','.seat-wealth'].map(selector=>{
            const number=seat.querySelector(selector);
            return {fontSize:parseFloat(getComputedStyle(number).fontSize),fits:number.scrollWidth<=number.clientWidth+1};
          }));
          const redraws=[];
          for(let i=0;i<20;i++){
            await new Promise(resolve=>requestAnimationFrame(resolve));
            const start=performance.now();render();redraws.push(performance.now()-start);
          }
          const start=performance.now(),end=start+seconds*1000;
          let last=start,rivalSince=null,readySince=null,actions=0,steps=0,rollReachable=null;
          while(performance.now()<end&&s.phase!=='over'){
            const now=await new Promise(resolve=>requestAnimationFrame(resolve));
            const walking=!!activeWalk||!!mapPlayback,game=document.getElementById('game');
            if(!s.battle&&!walking&&!document.querySelector('.turn-cue,.draw-show,.dice-spin'))frames.push(now-last);
            last=now;
            if(s.turn!==0)rivalSince??=now;
            else if(rivalSince!==null){rivalWaits.push(now-rivalSince);readySince=rivalSince;rivalSince=null;}
            if(C.actor(s)!==0||walking||game.inert||document.querySelector('.turn-cue,.draw-show,.dice-spin,.lap-bonus'))continue;
            if(s.turn===0&&readySince!==null){readyWaits.push(now-readySince);readySince=null;}
            if(++steps%4!==0)continue;
            const choice=voyageSeeded(s.newVoyage,'aiRng',()=>C.ai(s));
            if(choice?.[0]==='roll'&&!mapRoll.hidden){
              const box=mapRoll.getBoundingClientRect();
              const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
              if(mapRoll.contains(hit)){rollReachable=true;mapRoll.click();actions++;}
            }else if(choice&&localAction(choice,false))actions++;
          }
          clearTimeout(timer);
          return {frames,rivalWaits,readyWaits,redraws,round:s.round,actions,hud,rollReachable,over:s.phase==='over'};
        },seconds);
        assert.deepEqual(errors,[]);
        assert(sample.frames.length>30&&sample.actions>0,'collects active map frames and plays actions');
        if(chapter===5)assert(sample.rivalWaits.length>0,'at least one rival cycle completes');
        assert(sample.hud.flat().every(number=>number.fontSize>=12&&number.fits),'cash and total fit at 12px or more');
        assert.equal(sample.rollReachable,true,'the roll control is exposed and reachable');
        console.log(JSON.stringify({
          chapter,viewport:width+'×'+height,seconds,cpu,seed,round:sample.round,actions:sample.actions,
          mapFrames:sample.frames.length,framesWithin50Ms:sample.frames.filter(ms=>ms<=50).length,
          mapFramesWithin50Pct:+(100*sample.frames.filter(ms=>ms<=50).length/sample.frames.length).toFixed(2),
          redrawMedianMs:median(sample.redraws),rivalWaits:sample.rivalWaits.length,rivalWaitMedianMs:median(sample.rivalWaits),
          nextInputMedianMs:median(sample.readyWaits),hud:sample.hud,over:sample.over
        }));
        await page.close();
      }
    }finally{await browser.close();}
  }finally{server.close();}
})().catch(error=>{console.error(error);process.exitCode=1});

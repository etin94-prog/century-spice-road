// The roll button is held to shake the dice and let go to throw them: nothing is rolled before that, they stop on the
// engine's number, and let go beside the button they are kept. In every edition, upright, turned and by keyboard.
//   node qa/cept-dice.cjs [shots folder or -] [editions, as in ps2,dc]
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
(async()=>{
  const shots=process.argv[2]!=='-'&&process.argv[2],only=process.argv[3]?.split(',');if(shots)fs.mkdirSync(shots,{recursive:true});
  const server=createServer(fs.mkdtempSync(path.join(os.tmpdir(),'cept-dice-')));
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined}),errors=[];
  const base='http://127.0.0.1:'+server.address().port+'/cept.html?edition=';
  const snap=(page,name)=>shots?page.screenshot({path:path.join(shots,name+'.png')}):null;
  try{
    const check=async([edition,width,height])=>{
      const page=await browser.newPage({viewport:{width,height},hasTouch:true});page.setDefaultTimeout(20000);
      page.on('pageerror',e=>errors.push(edition+': '+e.message));
      try{
      await page.goto(base+edition);
      await page.evaluate(()=>{s=C.start(2,1,8000);enter();clearTimeout(timer);});
      const ready=()=>page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);clearReading();document.querySelectorAll('.draw-show,.match-intro,.turn-cue').forEach(n=>n.remove());
        const p=s.players[0];Object.assign(s,{turn:0,phase:'roll',die:0,drawEvent:null,remaining:0,lastMove:null});p.hand=p.hand.slice(0,5);pending=false;render();clearTimeout(timer);
      });
      await ready();
      const key=page.locator('#mapRoll');await key.waitFor();
      const at=async()=>{const b=await key.boundingBox();return [b.x+b.width/2,b.y+b.height/2];};
      // Held: they shake, and nothing is rolled however long it takes.
      let [x,y]=await at();await page.mouse.move(x,y);await page.mouse.down();
      await page.waitForFunction(()=>DiceKit.shaking);await page.waitForTimeout(500);
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.die,CeptDice.held]),['roll',0,true],edition+': nothing is rolled while it is held');
      const dice=await page.locator('.cept-dice .vdHand .vd').count();assert.equal(dice,edition==='revolt'?2:1);
      await snap(page,edition+'-held');
      // Let go beside it: kept, and it can be taken again.
      await page.mouse.move(x>width/2?x-200:x+200,y>height/2?y-200:y+200);await page.mouse.up();
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.die,CeptDice.busy,DiceKit.shaking]),['roll',0,false,false]);
      // Pressed with the hand unfolded: it folds and the key moves from under the finger, which is a roll all the same.
      await page.evaluate(()=>{handPanel.open=true;});await page.waitForTimeout(300);
      [x,y]=await at();await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(250);await page.mouse.up();
      assert(await page.evaluate(()=>s.die>0),edition+': rolled with the hand unfolded');
      // The click that ends the press reaches nothing that lies under the key.
      await ready();await page.evaluate(()=>{window.under=[];document.addEventListener('click',e=>under.push(e.target.id||e.target.className),true);});
      await key.tap();await page.waitForTimeout(450);
      assert.deepEqual(await page.evaluate(()=>[s.die>0,inspect,under]),[true,-1,[]],edition+': the touch ends at the key');
      await ready();
      [x,y]=await at();await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(250);
      await page.evaluate(()=>{
        window.seen=[];CeptDice.linger=()=>2500; // long enough to be looked at on a busy machine
        const roll=DiceKit.roll;DiceKit.roll=o=>{seen.push({ms:o.ms,from:o.from?.length,at:performance.now()});return roll(o);};
      });
      await page.mouse.up();
      await page.waitForFunction(()=>mapPlayback?.rolling);await page.waitForTimeout(450);await snap(page,edition+'-rolling');
      await page.locator('.cept-dice.settled').waitFor();await snap(page,edition+'-still');
      const end=await page.evaluate(()=>({n:seen.length,ms:seen[0].ms,from:seen[0].from,took:performance.now()-seen[0].at,label:document.querySelector('.cept-dice .roll-result').textContent,die:s.die,
        faces:s.mapEffect.faces,shown:[...document.querySelectorAll('.cept-dice .vdSpot')].length,pane:!!document.querySelector('.vdFly')}));
      assert.equal(end.n,1,'one throw');assert.equal(end.from,dice,'thrown from the hand');assert.equal(end.label,'이동 '+end.die+'칸');
      assert.ok(end.ms>=1600&&end.ms<=2200,edition+': '+end.ms+' ms');assert.ok(end.took>=end.ms*.95,'it is seen to its end');assert.equal(end.shown,end.faces.length);assert.equal(end.pane,false);
      await page.waitForFunction(()=>!mapPlayback&&!CeptDice.busy&&!document.querySelector('.cept-dice'));
      assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#game .table')).visibility),'visible');
      console.log(edition,width+'x'+height,'held, kept, thrown:',end.label,Math.round(end.took)+' ms');
      if(edition==='ps2'){
        // A short touch and the keyboard roll as well, once.
        for(const press of [()=>key.tap(),()=>key.press('Enter')]){
          await ready();await page.evaluate(()=>{seen.length=0;});await press();
          await page.locator('.cept-dice.settled').waitFor();assert.equal(await page.evaluate(()=>seen.length),1);await page.waitForFunction(()=>!mapPlayback);
        }
        // A tap on the rolling dice lays them down.
        await ready();await key.tap();await page.locator('.vdFly').waitFor();await page.waitForTimeout(150);const cut=Date.now();await page.touchscreen.tap(195,300);
        await page.locator('.cept-dice.settled').waitFor();assert.ok(Date.now()-cut<700);
        // Another effect in the same move: the dice fall first, then it is shown.
        await ready();const order=await page.evaluate(async()=>{
          const shown=[],play=C.play;C.play=(state,a)=>{const ok=play(state,a);if(a[0]==='roll')state.mapEffect={sequence:state.mapEffect.sequence+1,type:'coin',label:'통행료',tile:0,source:0};return ok;};
          CeptDice.hold();letDiceGo(mapRoll.rollAction);
          for(let i=0;i<400&&shown.length<2;i++){const now=document.querySelector('.map-effect')?.className;if(now&&now!==shown.at(-1))shown.push(now);await new Promise(ok=>setTimeout(ok,20));}
          C.play=play;return [shown,CeptDice.busy];
        });
        assert.deepEqual(order,[['map-effect roll','map-effect coin'],false]);
        // The engine rolls something the dice do not usually show; and the page turned on its side.
        await page.evaluate(()=>{cancelMapEffect();stopWalk();clearTimeout(timer);document.documentElement.classList.add('cept-wide');});await ready();
        await page.evaluate(()=>{s.players[0].status='haste';s.fly=true;render();});await page.waitForTimeout(700);
        [x,y]=await at();await page.mouse.move(x,y);assert.equal(await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[x,y]),'mapRoll');await page.mouse.down();await page.waitForTimeout(300);await snap(page,'turned-held');await page.mouse.up();
        await page.waitForFunction(()=>mapPlayback?.rolling);await page.waitForTimeout(450);await snap(page,'turned-rolling');
        await page.locator('.cept-dice.settled').waitFor();await snap(page,'turned-still');
        assert.equal(await page.locator('.cept-dice .vdSpot').count(),2);
        assert.ok(await page.evaluate(()=>{const a=document.querySelector('.cept-dice').getBoundingClientRect();return [...document.querySelectorAll('.cept-dice .vdSpot')].every(n=>{const r=n.getBoundingClientRect();return r.left>=a.left-2&&r.right<=a.right+2&&r.top>=a.top-2&&r.bottom<=a.bottom+2;});}));
        console.log('short touch, keyboard, a tap to finish, two dice beyond six, turned page');
      }
      }catch(e){
        await snap(page,edition+'-failed');
        throw Error(edition+': '+e.message+'\n'+JSON.stringify(await page.evaluate(()=>({phase:s?.phase,die:s?.die,effect:s?.mapEffect,seenMapEffect,busy:CeptDice.busy,held:CeptDice.held,waiting:CeptDice.waiting,settling,playing:!!mapPlayback,walk:!!activeWalk})).catch(()=>null)));
      }
      await page.close();
    };
    const list=[['ps2',390,844],['dc',844,390],['ps1',390,844],['saga',1280,720],['3ds',390,844],['revolt',390,844],['begins',390,844]].filter(row=>!only||only.includes(row[0]));
    await Promise.all([1,2].map(async()=>{while(list.length)await check(list.shift());}));
    assert.deepEqual(errors,[]);console.log('OK');
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});

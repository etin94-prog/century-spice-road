const assert=require('node:assert/strict'),{chromium}=require('playwright');
const books=require('../dist/cept-new-books.json');
const base=process.env.CEPT_BASE||'http://127.0.0.1:8099/';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required']});
 try{
 // CEPT_EFFECT_SAMPLES="begins:390x844,dc:844x390" checks other decks and orientations than the two kept in CI.
 const samples=process.env.CEPT_EFFECT_SAMPLES?process.env.CEPT_EFFECT_SAMPLES.split(',').map(x=>{const [edition,size]=x.split(':'),[w,h]=size.split('x').map(Number);return [edition,w,h];}):[['begins',844,390],['ps2',390,844]];
 for(const [edition,width,height] of samples){
   const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'no-preference'});
   page.setDefaultTimeout(90000);
   const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   await page.route('https://**',r=>r.abort());
   const book=books.find(b=>b.versions[edition]).id;
   await page.goto(base+'cept.html?lite=0&mode=new&stage=0&level=1&edition='+edition+'&book='+book+'&run=0123456789abcdef0123456789abcdef',{waitUntil:'domcontentloaded'});
   await page.locator('#mapRoll').waitFor();
   const mix=await page.evaluate(async()=>{
     clearTimeout(timer);
     const tile=s.tiles.findIndex(t=>C.territoryType(t.type)),id=C.cards.findIndex(c=>!c.unlisted&&c.kind==='creature'&&c.st>=40);
     const guard={id,hp:1},land=s.tiles[tile],before={...land};
     const field=expeditionScore(s);
     const measure=hp=>{
       Object.assign(land,{owner:1,level:1,unit:{...guard,hp}});
       s.battle={inv:id,at:tile};return expeditionScore(s);
     };
     const push=measure(1),peril=measure(300);
     s.turn=1;
     Object.assign(land,{owner:0,unit:{id,hp:1}});
     s.battle={inv:id,at:tile};
     if(expeditionScore(s)!=='voyage-peril')throw Error('weak player defense should sound dangerous');
     s.turn=0;
     delete s.battle;Object.assign(land,before);
     const cash=s.players[0].cash;s.players[0].cash=s.target;const race=expeditionScore(s);
     s.players[0].cash=cash;finalLap=false;
     const saved=musicChoice.value;musicChoice.value='field-1';syncStageMusic();const manual=musicScene;musicChoice.value=saved;
     $('effectsOn').checked=true;$('effectVolume').value=100;
     await unlockSound();setLevels();
     const waitForAudio=async seconds=>{
       const target=soundContext.currentTime+seconds,limit=performance.now()+30000;
       while(soundContext.currentTime<target){
         if(performance.now()>limit)throw Error('Audio clock stopped at '+soundContext.currentTime);
         await new Promise(r=>setTimeout(r,40));
       }
     };
     // Measure PCM at the effects bus before re-enabling it. Encoded media
     // recorders can omit trailing silence or deliver a delayed final packet.
     const analyser=soundContext.createAnalyser();
     analyser.fftSize=8192;
     effectBus.connect(analyser);
     const samples=new Float32Array(analyser.fftSize);
     async function measurePeak(seconds){
       let high=0;
       const stop=soundContext.currentTime+seconds;
       while(soundContext.currentTime<stop){
         await waitForAudio(.04);
         analyser.getFloatTimeDomainData(samples);
         for(const n of samples)high=Math.max(high,Math.abs(n));
       }
       return high;
     }
     await waitForAudio(.12);
     const levels=[];
     for(const name of ['tableRoll','card','bite','block','reflect','comeback']){
       playEffect(name);levels.push(await measurePeak(.35));
     }
     $('effectsOn').checked=false;$('effectsOn').dispatchEvent(new Event('input'));
     await waitForAudio(.35);playEffect('critical');
     const silent=await measurePeak(.38),gain=effectBus.gain.value;
     effectBus.disconnect(analyser);
     $('effectsOn').checked=true;setLevels();
     return {field,push,peril,race,manual,peak:Math.max(...levels),silent,gain,levels};
   });
   console.log(edition,mix);assert.deepEqual([mix.field,mix.push,mix.peril,mix.race,mix.manual],['field','voyage-push','voyage-peril','voyage-race','fixed:field-1']);
   assert.equal(mix.gain,0);assert(mix.peak>.005&&mix.peak<1&&mix.silent<.001);
   const check=await page.evaluate(()=>{
     clearTimeout(timer);pending=false;stopWalk();cancelMapEffect();
     const at=s.tiles.findIndex(t=>C.territoryType(t.type));
     const unit=e=>C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&c.kind==='creature'&&c.element===e&&c.st>=30);
     const types=[];
     for(let e=0;e<4;e++){
       Object.assign(s.tiles[at],{owner:0,type:e,level:4,unit:{id:unit(e),hp:40}});
       render();presentMapEffect({sequence:300+e,type:'summon',tile:at,label:'소환'});
       types.push(document.querySelector('.map-effect .map-fx-anchor')?.dataset.affinity);
       cancelMapEffect();
     }
     const rim=!!document.querySelector('#map .citadel-rim.high');
     const inv=unit(0);
     Object.assign(s.tiles[at],{owner:1,type:3,level:1,unit:{id:unit(2),hp:10}});
     s.players[0].pos=at;s.phase='attack';s.battle={at,inv,atkItem:null,defItem:null};
     s.players[0].hand=[];s.players[1].hand=[];s.players[1].ai=false;
     if(!C.play(s,['bare'])||!C.play(s,['bare']))throw Error('battle failed');
     s.battle.strikes[0].critical=true;
     window.seenVisual=new Set();
     new MutationObserver(records=>records.forEach(r=>r.addedNodes.forEach(n=>{
       if(n.classList?.contains('duel-embodied'))seenVisual.add('figure');
     }))).observe(document.querySelector('#center'),{subtree:true,childList:true});
     render();return {types,rim};
   });
   console.log(edition,check);assert(check.rim);assert.deepEqual(check.types,['fire','water','earth','wind']);
   await page.waitForFunction(()=>seenVisual.has('figure')&&document.querySelector('.battle-stage[data-phase=complete]'));
   assert(await page.evaluate(()=>{
     document.documentElement.classList.add('cept-lite');
     const disabled=!voyageMotion(s);
     document.documentElement.classList.remove('cept-lite');
     return disabled;
   }));
   await page.emulateMedia({reducedMotion:'reduce'});
   assert(await page.evaluate(()=>{
     cancelMapEffect();const tile=s.tiles.findIndex(t=>t.unit);
     presentMapEffect({sequence:600,type:'summon',tile,label:'소환'});
     const quiet=!document.querySelector('.crest-spark');cancelMapEffect();return quiet;
   }));
   assert.deepEqual(errors,[]);
   console.log(edition,width,height,'battle figure, complete, reduced motion OK');await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});

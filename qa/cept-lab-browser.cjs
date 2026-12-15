const {chromium}=require('playwright'),assert=require('node:assert/strict');
const server=require('../cept-server.cjs').createServer(require('fs').mkdtempSync(require('os').tmpdir()+'/cept-lab-'));
(async()=>{
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 const base='http://127.0.0.1:'+server.address().port+'/cept.html?lab=1&edition=';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN});
 try{
 const editions=process.argv.slice(2);if(!editions.length)editions.push('ps2','saturn','dc','ps1','revolt','begins','saga','3ds');
 const cool=require('./cept-capacity.cjs');
 for(const [i,ed] of editions.entries()){
 cool();
 const viewport=i%2?{width:844,height:390}:{width:390,height:844};
 const p=await browser.newPage({viewport,hasTouch:true,isMobile:true});
 p.setDefaultTimeout(9500);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(ed,e.stack)});
 await p.route('https://**',r=>r.abort());
 await p.goto(base+ed+(process.env.LAB_NEW?'&mode=new':''));
 assert.equal(await p.evaluate(()=>C.edition),ed);
 if(process.env.LAB_SEQUENCE){
   const root=process.env.LAB_SEQUENCE;
   await p.selectOption('#labSpeed','normal');
   await p.selectOption('#lab-attacker',String(await p.evaluate(()=>C.cards.findIndex(c=>c&&C.combo.key(c)==='giantrat'))));
   await p.tap('#labPlay');
   const stage=p.locator('.battle-stage');
   await stage.waitFor();
   const duration=await p.evaluate(()=>battleReplayDuration(s.battle)),start=Date.now();
   for(let f=0;f<8;f++){
     await p.waitForTimeout(Math.max(0,start+Math.round(duration*f/7)-Date.now()));
     await stage.screenshot({path:root+'/'+ed+'-'+f+'.png',timeout:16000});
   }
   await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled);
   assert.match(await p.locator('#labMessage').innerText(),/화면 일치/);
   await p.reload();
 }
 if(process.env.LAB_GALLERY){
   await p.tap('#labGallery summary');
   await p.locator('#labStage img').nth(1).waitFor({state:'visible'});
   assert.equal(await p.locator('#labStage img').count(),2);
   await p.tap('#labForward');
   assert.equal(await p.locator('#labFrame').inputValue(),'1');
   await p.tap('#labImpact');
   assert.ok(Number(await p.locator('#labFrame').inputValue())>1);
   await p.fill('#labMemo','강타 확인');
   await p.tap('#labFlag');
   assert.equal(await p.locator('#labFlagged option').count(),2);
   await p.locator('#labStage').evaluate(e=>e.scrollIntoView({block:'center'}));
   if(process.env.LAB_CAPTURE)await p.locator('#labStage').screenshot({path:process.env.LAB_CAPTURE+'/gallery-'+ed+'.png'});
   await p.tap('#labUnflag');
   await p.tap('#labGallery summary');
 }
 const original=await p.evaluate(()=>localStorage.getItem(storage));
 await p.selectOption('#labSpeed',process.env.LAB_NORMAL?'normal':'turbo');
 if(process.env.LAB_AUDIO){
   await p.evaluate(()=>{
     window.impacts=[];window.peak=0;
     document.addEventListener('cept-impact',e=>impacts.push(e.detail));
     document.addEventListener('touchend',()=>{
       const meter=soundContext.createAnalyser();meter.fftSize=8192;
       const mute=soundContext.createGain();mute.gain.value=0;
       effectBus.connect(meter).connect(mute).connect(soundContext.destination);
       window.samples=0;
       const buf=new Float32Array(meter.fftSize);
       window.meterTimer=setInterval(()=>{
         window.samples++;meter.getFloatTimeDomainData(buf);
         for(const v of buf)peak=Math.max(peak,Math.abs(v));
       },30);
     },{capture:true,once:true});
   });
   await p.tap('#labFight');
   await p.waitForFunction(()=>soundContext?.currentTime>.1,null,{timeout:20000});
   await p.evaluate(()=>window.peak=0);
 }
 await p.tap('#labPlay');
 await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled);
 const status=await p.locator('#labMessage').innerText();
 console.log(ed,status);
 if(process.env.LAB_CAPTURE)await p.screenshot({path:process.env.LAB_CAPTURE+'/'+ed+'.png'});
 assert.match(status,/화면 일치/);
 assert.equal(await p.locator('.battle-stage:visible').count(),1);
 if(process.env.LAB_AUDIO){
   const obs=await p.evaluate(()=>({samples:window.samples,hidden:document.hidden,gain:effectBus?.gain.value,time:soundContext?.currentTime,peak,impacts,n:s.battle.strikes.length,state:soundContext?.state}));
   console.log('effects',ed,obs.impacts.length,obs.state,obs.peak,obs.samples,obs.hidden,obs.gain,obs.time);
   assert.equal(obs.impacts.length,obs.n);
   assert.ok(obs.peak>0&&obs.state==='running');
   assert.ok(obs.peak<1,'effect bus over full scale');
   await p.evaluate(()=>clearInterval(window.meterTimer));
   if(process.env.LAB_TIMING){
     const samples=await p.evaluate(async()=>{
       const meter=soundContext.createAnalyser();meter.fftSize=512;
       const silent=soundContext.createGain();silent.gain.value=0;
       effectBus.connect(meter).connect(silent).connect(soundContext.destination);
       const values=new Float32Array(meter.fftSize),times=[];
       for(const name of ['hit','critical','block','reflect','heal','revive','step']){
         await new Promise(ok=>setTimeout(ok,750));
         const start=soundContext.currentTime;
         playEffect(name);
         let ms=null;
         for(let n=0;n<70;n++){
           meter.getFloatTimeDomainData(values);
           if(values.some(x=>Math.abs(x)>.001)){ms=Math.round((soundContext.currentTime-start)*1000);break}
           await new Promise(ok=>setTimeout(ok,4));
         }
         times.push({name,ms});
       }
       effectBus.disconnect(meter);meter.disconnect();silent.disconnect();
       return times;
     });
     console.log('onset ms',ed,JSON.stringify(samples));
     assert.ok(samples.every(x=>x.ms!=null&&x.ms<=80));
   }

 }
 if(process.env.LAB_LAYOUT){
   for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[740,360],[844,390],[932,430],[1024,768],[1280,800],[1920,1080]]){
     await p.setViewportSize({width,height});
     await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));
     const bad=await p.evaluate(()=>{
       const panel=document.querySelector('.lab-panel'),box=panel.getBoundingClientRect();
       const list=[...document.querySelectorAll('.lab-bar button,.lab-bar select,#labEdition,.duel-card,.lab-panel select')];
       return list.filter(e=>{
         const r=e.getBoundingClientRect();
         return r.width>0&&(r.x< -1||r.right>innerWidth+1||r.width<30||
           (!panel.contains(e)&&(r.y< -1||r.bottom>innerHeight+1||r.bottom>box.top+1&&r.right>box.left+1)));
       }).map(e=>e.id||e.className);
     });
     if(bad.length){console.log('layout',width,height,bad);process.exitCode=1}
   }
   console.log('10 viewports checked',ed);
   await p.setViewportSize(viewport);
 }
 if(process.env.LAB_TRANSITIONS){
   await p.selectOption('#labSpeed','normal');
   await p.tap('#labPlay');
   await p.locator('.battle-skip').tap();
   await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled);
   assert.equal(await p.locator('.battle-stage[data-skipped="1"]').count(),1);
   const hp=await p.locator('.actual-hp').allTextContents();
   await p.emulateMedia({reducedMotion:'reduce'});
   await p.tap('#labPlay');
   await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled);
   assert.deepEqual(await p.locator('.actual-hp').allTextContents(),hp);
   await p.waitForTimeout(400);
   assert.equal(await p.locator('.battle-stage[data-phase="complete"]').count(),1);
   assert.equal(await p.locator('.duel-damage,.duel-flash,.battle-skip').count(),0);
   await p.emulateMedia({reducedMotion:'no-preference'});
   await p.selectOption('#labSpeed','turbo');
   console.log('skip + reduce',ed,hp);
 }
 if(process.env.LAB_PROBE){
   await p.tap('#labProof summary');
   await p.selectOption('#labAbility',String(await p.evaluate(()=>C.cards.findIndex(c=>c&&C.combo.key(c)==='longsword'))));
   assert.equal(await p.locator('#labEvidence a').count(),2);
   for(const i of [0,1]){
     await p.locator('#labEvidence a').nth(i).tap();
     await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled);
     assert.equal(await p.evaluate(()=>s.battle.attackST),i?40:70);
   }
   await p.selectOption('#labFilter','open');
   assert.match(await p.locator('#labEvidence').innerText(),/미등록/);
   await p.tap('#labProof summary');
 }
 if(process.env.LAB_SPECIAL){
   await p.locator('#labCards button').first().tap();
   await p.locator('#cardDialog').waitFor({state:'visible'});
   await p.tap('#closeCard');
   for(const k of ed==='ps2'?['critical','reflect','block','heal','revive','chain']:['saturn','ps1','saga'].includes(ed)?['miss']:[]){
     await p.selectOption('#labTrigger',k);await p.tap('#labFind');
     await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled,null,{timeout:30000});
     const message=await p.locator('#labMessage').innerText();
     console.log(k,message);
     assert.match(message,/화면 일치/);
     const b=await p.evaluate(()=>s.battle);
     assert.ok(b.strikes.some((t,i)=>k==='critical'?t.critical:k==='revive'?t.hp.some((hp,j)=>!hp&&b.finalHP[j]>0):
       k==='chain'?i>0&&b.strikes[i-1].side===t.side:t.effect===k),k);
   }
 }
 await p.tap('#labCast');
 assert.equal(await p.locator('#labScope').inputValue(),'spell');
 const id=await p.evaluate(()=>C.cards.findIndex(c=>c&&!c.unlisted&&!c.catalogOnly&&C.combo.key(c)==='holyword6'));
 if(id>=0)await p.selectOption('#lab-spell',String(id));
 await p.tap('#labPlay');
 await p.waitForFunction(()=>!document.querySelector('#labPlay').disabled);
 console.log(ed,await p.locator('#labMessage').innerText());
 assert.match(await p.locator('#labMessage').innerText(),/화면 일치/);
 if(process.env.LAB_AUDIT){
   await p.emulateMedia({reducedMotion:'reduce'});
   const count=await p.evaluate(()=>{
     cancelMapEffect();
     const L=createCeptLab(C,typeof NewWorld!=='undefined');
     window.auditJobs=[...L.cases('all')];
     return auditJobs.length;
   });
   const rows=[];
   for(let i=0;i<count;i+=20){
     const group=await p.evaluate(first=>{
       const L=createCeptLab(C,typeof NewWorld!=='undefined');
       return auditJobs.slice(first,first+20).map(x=>{
         const row={config:x,cardNames:[x.attacker,x.left,x.defender,x.right,x.spell].map(id=>id==null?null:C.cards[id].name)};
         try{
           cancelMapEffect();const center=$('center');
           center.firstElementChild?.battleFx?.stop();center.replaceChildren();
           let r=L.run(x);
           if(r.status==='blocked'){
             row.initialReason=r.reason;
             for(const id of L.creatures.slice(0,24)){
               const y=x.spell!=null?{...x,left:L.items[0],right:L.items[1],defender:id,level:5,terrain:id%4}:
                 x.left!=null?{...x,attacker:id}:{...x,defender:id};
               const retry=L.run(y);
               if(retry.status==='blocked')continue;
               r=retry;row.config=y;
               row.cardNames=[y.attacker,y.left,y.defender,y.right,y.spell].map(i=>i==null?null:C.cards[i].name);break;
             }
           }
           row.status=r.status;row.reason=r.reason;
           if(!r.game)return row;
           s=r.game;
           if(r.battle){
             $('map').closest('.atlas').classList.add('in-battle');
             center.classList.remove('turn-status');renderBattle(center,s);
             const hp=r.battle.settled?.hp??r.battle.finalHP;
             const labels=[...center.querySelectorAll('.actual-hp')].map(n=>n.textContent);
             const faces=[...center.querySelectorAll('.duel-card')];
             row.trace=r.battle.strikes.map(a=>a.critical?'critical':a.effect);
             if(!hp.every((v,j)=>labels[j]==='HP '+v)||center.querySelectorAll('.voyage-battle-recap li').length!==r.battle.strikes.length||
               faces.length!==2||faces.some(f=>f.offsetWidth<30||f.offsetHeight<30))throw Error('battle layout or result mismatch');
             row.status='frame';
           }else{
             map();seenMapEffect=-1;
             const e=r.events[0].event;row.trace=e?.type;
             if(!e||!presentMapEffect(e)||!document.querySelector('#game .map-effect'))throw Error('map effect absent');
             row.status='map';cancelMapEffect();
           }
         }catch(e){row.status='error';row.reason=e.message}
         return row;
       })
     },i);
     rows.push(...group);
     await p.waitForTimeout(65);
   }
   require('fs').writeFileSync(process.env.LAB_AUDIT+'/'+ed+'.json',JSON.stringify(rows));
   console.log('Reduced motion',ed,rows.length,rows.filter(r=>r.status==='frame').length,rows.filter(r=>r.status==='map').length,rows.filter(r=>r.status==='blocked').length,'errors',rows.filter(r=>r.status==='error').length);
   if(rows.some(r=>r.status==='error'))process.exitCode=1;
 }
 assert.equal(await p.evaluate(()=>localStorage.getItem(storage)),original);
 assert.deepEqual(errors,[]);await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
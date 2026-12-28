// Before a match, its cards and stage are fetched behind a short "preparing" screen (cept-preload.js), and the
// device keeps them (cept-sw.js): the screen shows progress and can be skipped when the network is slow, the match
// opens with the hand's faces already drawn, ?preload=0 opens at once, a second visit takes every picture from the
// device and opens without the wait (only the hand and the board first, the rest behind the open table), and an
// offline visit still opens the table and starts a match.
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');

const sent={};
const serve=()=>new Promise(ok=>{const root=path.resolve(__dirname,'../dist'),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.mp3':'audio/mpeg'};
  const server=http.createServer((q,r)=>{const file=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!file.startsWith(root)){r.writeHead(403);r.end();return;}
    fs.readFile(file,(e,d)=>{if(e){r.writeHead(404);r.end();return;}const type=types[path.extname(file)]||'application/octet-stream',name=path.basename(file);
      // Files are served as GitHub Pages serves them (pieces, a 10-minute cache and a tag that turns a recheck into
      // "not modified"), and the bytes sent of each file are counted.
      const tag='"'+d.length+'-'+fs.statSync(file).mtimeMs+'"',headers={'cache-control':'max-age=600',etag:tag};
      if(q.headers['if-none-match']===tag){r.writeHead(304,headers);r.end();return;}
      const range=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||'');
      if(range&&range[1]!==''){const start=+range[1],end=range[2]===''?d.length-1:Math.min(d.length-1,+range[2]);sent[name]=(sent[name]||0)+end-start+1;
        r.writeHead(206,{...headers,'content-type':type,'accept-ranges':'bytes','content-range':'bytes '+start+'-'+end+'/'+d.length,'content-length':end-start+1});r.end(d.subarray(start,end+1));return;}
      sent[name]=(sent[name]||0)+d.length;r.writeHead(200,{...headers,'content-type':type,'accept-ranges':'bytes','content-length':d.length});r.end(d);});});
  server.listen(0,'127.0.0.1',()=>ok(server));});
const shown=page=>page.evaluate(()=>!document.getElementById('game').hidden);
const waitShown=async(page,ms=30000)=>{const end=Date.now()+ms;while(Date.now()<end){if(await shown(page))return true;await page.waitForTimeout(100);}return false;};

(async()=>{
  const server=await serve(),base='http://127.0.0.1:'+server.address().port+'/cept.html';
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    // The preparing screen, its progress, and a hand whose faces are drawn when the table opens.
    {
      const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('**/art/**',async r=>{await new Promise(ok=>setTimeout(ok,120));await r.continue();});
      await page.goto(base+'?preload=1');
      // A reader on the setup screen: the service worker is looking after the page by the time the match starts.
      await page.evaluate(()=>navigator.serviceWorker.controller||new Promise(ok=>navigator.serviceWorker.addEventListener('controllerchange',ok,{once:true})));
      await page.locator('#config .match-start .primary').tap();
      await page.locator('.match-preload').waitFor({timeout:5000});
      const screen=await page.evaluate(()=>({title:document.querySelector('.match-preload b').textContent,count:document.querySelector('.match-preload small').textContent,jobs:ceptPreload.jobs(s),hidden:document.getElementById('game').hidden}));
      assert.equal(screen.title,'대국 준비');assert.match(screen.count,/^\d+ \/ \d+$/);assert.ok(screen.jobs>=50,'the match has its books, stage and walkers to fetch ('+screen.jobs+')');
      assert.equal(screen.hidden,true,'the table waits behind the screen');
      assert.ok(await waitShown(page),'the match opens when everything is fetched');
      assert.equal(await page.evaluate(()=>!!document.querySelector('.match-preload')),false,'the screen is gone');
      assert.equal(await page.evaluate(()=>ceptPreload.last.quick),false,'a first visit fetches everything before the match');
      const hand=await page.evaluate(()=>[...document.querySelectorAll('#handPeek img.card-face')].map(img=>img.complete&&img.naturalWidth>0));
      assert.ok(hand.length&&hand.every(Boolean),'the hand opens with every face drawn '+JSON.stringify(hand));
      assert.equal(await page.evaluate(()=>!!navigator.serviceWorker.controller||navigator.serviceWorker.ready.then(()=>true)),true,'the device keeps the files');
      // The creatures' spoken names come with the match, and the background music follows behind the open table.
      // The page has a track a moment before the device has finished writing it down, so the last one is given that time.
      const sound=await page.evaluate(async()=>{const tracks=await ceptPreload.last.music;const store=await caches.open('cept-art-v1');let kept=[];
        for(let n=0;n<50;n++){kept=(await store.keys()).map(r=>new URL(r.url).pathname.split('/art/')[1]);if(kept.filter(f=>/^cept-ps2-(field|battle)-\d\.mp3$/.test(f)).length>=tracks)break;await new Promise(ok=>setTimeout(ok,200));}
        return {tracks,music:kept.filter(f=>/^cept-ps2-(field|battle)-\d\.mp3$/.test(f)).length,voices:kept.filter(f=>/^cept-name-\d+\.mp3$/.test(f)).length};});
      assert.ok(sound.tracks===6&&sound.music===6&&sound.voices>=3,'the music and the names are kept on the device '+JSON.stringify(sound));
      // Each track came over the network once: the track the player started was kept from that same download.
      const playing=await page.evaluate(()=>{const a=document.getElementById('soundtrack');return {src:a.currentSrc.split('/art/')[1]||'',paused:a.paused,time:a.currentTime,ready:a.readyState,error:a.error?.code||0,status:document.getElementById('audioStatus').textContent};}),played=playing.src;
      assert.ok(!playing.error&&!playing.status,'the started track has no error '+JSON.stringify(playing));
      const dir=path.resolve(__dirname,'../dist/art');
      const twice=Object.entries(sent).filter(([f])=>/^cept-ps2-(field|battle)-\d\.mp3$/.test(f)).filter(([f,n])=>n>fs.statSync(path.join(dir,f)).size*1.05).map(([f,n])=>f+' '+n+'/'+fs.statSync(path.join(dir,f)).size);
      assert.ok(played,'a track is playing');assert.deepEqual(twice,[],'no track was fetched twice (playing '+played+')');
      // A second visit takes every picture from the device.
      await page.waitForTimeout(800);
      const again=await context.newPage();again.on('dialog',d=>d.accept());
      await again.goto(base+'?preload=1');await again.locator('#config .match-start .primary').tap();
      assert.ok(await waitShown(again),'the second visit opens');
      const quick=await again.evaluate(()=>({quick:ceptPreload.last.quick,ms:ceptPreload.last.ms,hand:[...document.querySelectorAll('#handPeek img.card-face')].map(img=>img.complete&&img.naturalWidth>0)}));
      assert.ok(quick.quick&&quick.hand.length&&quick.hand.every(Boolean),'with every file on the device, the match opens with the hand drawn '+JSON.stringify(quick));
      await again.evaluate(()=>ceptPreload.last.idle);
      const from=await again.evaluate(()=>{const art=performance.getEntriesByType('resource').filter(e=>e.name.includes('/art/'));return {art:art.length,device:art.filter(e=>e.workerStart>0).length,controlled:!!navigator.serviceWorker.controller};});
      assert.ok(from.controlled&&from.art>20&&from.device===from.art,'the second visit takes its pictures from the device '+JSON.stringify(from));
      // Offline, the table still opens and a match starts.
      await context.setOffline(true);
      const offline=await context.newPage();offline.on('dialog',d=>d.accept());
      await offline.goto(base+'?preload=1');await offline.locator('#config .match-start .primary').tap();
      assert.ok(await waitShown(offline),'offline, a match still opens');
      // Offline, the music still plays: the device answers the player's pieces of a kept track.
      const offSound=await offline.evaluate(async()=>{const r=await fetch('art/cept-ps2-field-2.mp3',{headers:{range:'bytes=100-199'}});const piece=(await r.arrayBuffer()).byteLength;
        const player=new Audio('art/cept-ps2-battle-1.mp3');const ready=await Promise.race([new Promise(ok=>player.oncanplaythrough=()=>ok(true)),new Promise(ok=>player.onerror=()=>ok(false)),new Promise(ok=>setTimeout(()=>ok(false),5000))]);
        return {status:r.status,piece,range:r.headers.get('content-range'),ready,duration:Math.round(player.duration)};});
      assert.ok(offSound.status===206&&offSound.piece===100&&/^bytes 100-199\/\d+$/.test(offSound.range)&&offSound.ready&&offSound.duration>10,'offline, a kept track plays '+JSON.stringify(offSound));
      await context.setOffline(false);
      assert.deepEqual(errors,[]);
      console.log('the preparing screen counts its '+screen.jobs+' files, the hand opens drawn, the names and '+sound.music+' tracks are kept, a second visit and an offline visit (with music) use the device');
      await context.close();
    }
    // An edition whose faces are drawn (no picture files) keeps the drawn faces on the device: the next match puts
    // them back instead of drawing them again, and a card whose printed values changed is drawn afresh.
    {
      const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await context.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>{const draw=window.cardFrame;window.drawnFaces=0;window.cardFrame=function(id,...rest){const before=cardFrameCache.size;const src=draw.call(this,id,...rest);if(cardFrameCache.size>before)drawnFaces++;return src;};});});
      const visit=async before=>{const page=await context.newPage();page.on('dialog',d=>d.accept());const errors=[];page.on('pageerror',e=>errors.push(e.message));
        await page.goto(base+'?preload=1&edition=revolt');if(before)await page.evaluate(before);await page.locator('#config .match-start .primary').tap();
        assert.ok(await waitShown(page),'the match opens');
        const seen=await page.evaluate(async()=>({drawn:drawnFaces,restored:ceptPreload.last.restored,faces:Object.fromEntries([...cardFrameCache].slice(0,6))}));
        await page.evaluate(()=>ceptPreload.last.idle);await page.waitForTimeout(1800);
        seen.stored=await page.evaluate(()=>ceptPreload.storedFrames());seen.after=await page.evaluate(()=>drawnFaces);
        assert.deepEqual(errors,[]);await page.close();return seen;};
      const first=await visit();
      assert.ok(first.drawn>=10&&first.restored===0&&first.stored>=first.drawn,'the first match draws its faces and keeps them '+JSON.stringify({drawn:first.drawn,stored:first.stored}));
      const second=await visit();
      assert.ok(second.restored>=first.drawn&&second.after===0,'the next match puts the kept faces back and draws none '+JSON.stringify({restored:second.restored,drawn:second.after}));
      for(const [key,src] of Object.entries(first.faces))if(key in second.faces)assert.equal(second.faces[key],src,'a kept face is the face that was drawn ('+key+')');
      const changed=await visit(()=>{for(const card of Cepter.cards)if(card)card.cost+=1;});
      assert.ok(changed.restored===0&&changed.drawn>=10,'cards with new printed values are drawn afresh '+JSON.stringify({restored:changed.restored,drawn:changed.drawn}));
      console.log('an edition of drawn faces keeps '+first.stored+' of them, and the next match draws none of '+second.restored+' again');
      await context.close();
    }
    // A match started before the service worker looks after the page: the track already playing came from the
    // network and is not fetched a second time behind the table.
    {
      for(const k of Object.keys(sent))delete sent[k];
      const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      const page=await context.newPage();
      await page.goto(base+'?preload=1');
      const early=await page.evaluate(()=>!navigator.serviceWorker.controller);
      await page.locator('#config .match-start .primary').tap();
      assert.ok(await waitShown(page),'the match opens');
      const left=await page.evaluate(async()=>({tracks:await ceptPreload.last.music,steered:ceptPreload.last.steered,playing:document.getElementById('soundtrack').currentSrc.split('/art/')[1]||''}));
      const dir=path.resolve(__dirname,'../dist/art');
      const twice=Object.entries(sent).filter(([f])=>/^cept-ps2-(field|battle)-\d\.mp3$/.test(f)).filter(([f,n])=>n>fs.statSync(path.join(dir,f)).size*1.05).map(([f,n])=>f+' '+n);
      assert.deepEqual(twice,[],'an early start fetches no track twice '+JSON.stringify({early,...left}));
      if(!left.steered&&left.playing)assert.equal(left.tracks,5,'the playing track is left for the next visit '+JSON.stringify(left));
      console.log('an early start '+(left.steered?'':'(before the service worker) ')+'fetches no track twice');
      await context.close();
    }
    // A slow network: the screen can be skipped, and the match opens at once.
    {
      const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const page=await context.newPage();
      await page.route('**/art/**',async r=>{await new Promise(ok=>setTimeout(ok,6000));await r.continue().catch(()=>{});});
      await page.goto(base+'?preload=1');await page.locator('#config .match-start .primary').tap();
      const skip=page.locator('.match-preload button');await skip.waitFor({state:'visible',timeout:6000});
      await skip.tap();
      assert.ok(await waitShown(page,2000),'skipping opens the match');
      console.log('a slow network can be skipped');
      await context.close();
    }
    // ?preload=0 opens the match at once.
    {
      const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
      const page=await context.newPage();
      await page.goto(base+'?preload=0');await page.locator('#config .match-start .primary').tap();
      await page.waitForTimeout(150);
      assert.deepEqual([await page.evaluate(()=>!!document.querySelector('.match-preload')),await shown(page)],[false,true],'?preload=0 opens at once');
      console.log('?preload=0 opens at once');
      await context.close();
    }
  }finally{await browser.close();server.close();}
  console.log('Preload OK');
})().catch(e=>{console.error(e);process.exit(1);});

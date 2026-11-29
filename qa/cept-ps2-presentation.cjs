const assert=require('node:assert/strict');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {mkdtempSync,rmSync}=require('node:fs');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');

async function verify(){
  const directory=mkdtempSync(join(tmpdir(),'cept-ps2-presentation-'));
  const server=createServer(directory);
  let browser;
  try{
    await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
    const base='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined,args:['--autoplay-policy=no-user-gesture-required']});
    const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('https://**',route=>route.abort());
    await page.goto(base+'/cept.html?edition=ps2');
    const checked=await page.evaluate(async()=>{
      const art=await Promise.all([0,1,2].map(async kind=>{
        const image=new Image();
        image.src=CepterBattleArt.ps2Backdrops[kind];
        await image.decode();
        return image.naturalWidth;
      }));
      const musicContext=new OfflineAudioContext(2,44100,44100);
      const tracks=await Promise.all(['field-1','battle-1'].map(async key=>{
        const response=await fetch('art/cept-ps2-'+key+'.mp3');
        if(!response.ok)throw Error(key+' returned HTTP '+response.status);
        const music=await musicContext.decodeAudioData(await response.arrayBuffer());
        return [music.numberOfChannels,music.duration];
      }));
      soundContext=new OfflineAudioContext(1,24000,48000);
      effectBus=soundContext.createGain();
      effectBus.connect(soundContext.destination);
      effectTone('square',.01,830,180,.20,.18);
      const wave=(await soundContext.startRendering()).getChannelData(0);
      let peak=0;
      for(const sample of wave)peak=Math.max(peak,Math.abs(sample));
      soundContext=undefined;
      effectBus=undefined;
      return {art,tracks,peak,tail:wave.at(-1)};
    });
    assert.deepEqual(checked.art,[1440,1440,1440]);
    assert.ok(checked.tracks.every(([channels,duration])=>channels===2&&duration>35));
    assert.ok(checked.peak>.03&&checked.peak<.4);
    assert.equal(checked.tail,0);

    await page.evaluate(()=>{
      const realEffect=playEffect;
      window.testCues=[];
      playEffect=cue=>{window.testCues.push(cue);realEffect(cue);};
      $('musicOn').checked=false;
      $('stageMusic').checked=false;
      const id=key=>C.cards.findIndex(card=>C.combo.key(card)===key&&!card.unlisted);
      s=C.start(2,2,5000,Object.keys(C.maps)[0]);
      const at=s.tiles.findIndex(tile=>tile.type===2);
      Object.assign(s.tiles[at],{owner:1,level:1,unit:{id:id('wallofstone'),hp:20}});
      s.players[0].pos=at;
      s.phase='attack';
      s.battle={at,inv:id('fighter'),atkItem:null,defItem:null};
      $('setup').hidden=true;
      $('game').hidden=false;
      renderBattle($('center'),s);
      renderBattle($('center'),s);
    });
    const backdrop=page.locator('.duel-backdrop');
    assert.match(await backdrop.evaluate(node=>node.style.backgroundImage),/land-earth-ps2\.webp/);
    assert.deepEqual(await page.evaluate(()=>window.testCues),['battleStart']);
    await page.evaluate(()=>{
      $('musicOn').checked=true;
      $('stageMusic').checked=true;
      syncStageMusic();
    });
    await page.waitForFunction(()=>/cept-ps2-battle-[123]\.mp3/.test(document.querySelector('audio').currentSrc));
    assert.deepEqual(errors,[]);
    console.log('PS2 mobile: arena assets, stereo decoding, shaped cue and battle entry with automatic BGM disabled passed');
  }finally{
    await browser?.close();
    await new Promise(resolve=>server.close(resolve));
    rmSync(directory,{recursive:true,force:true});
  }
}
verify().catch(error=>{console.error(error);process.exitCode=1;});

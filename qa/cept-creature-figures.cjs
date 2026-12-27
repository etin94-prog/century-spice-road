const assert=require('node:assert/strict');
const {join}=require('node:path');
const {tmpdir}=require('node:os');
const {mkdtempSync,rmSync}=require('node:fs');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');

async function verify(){
  const dir=mkdtempSync(join(tmpdir(),'cept-creature-figures-'));
  const server=createServer(dir);
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const base='http://127.0.0.1:'+server.address().port;
  let browser;
  try{
    browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
    for(const edition of ['ps2','ps1','dc','saga','3ds','revolt','begins']){
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.route('https://**',route=>route.abort());
      await page.goto(base+'/cept.html?edition='+edition);
      const coverage=await page.evaluate(async()=>{
        const catalog=C.cards.flatMap((card,id)=>card.kind==='creature'&&card.catalog&&!card.unlisted?[id]:[]);
        const dedicated=catalog.filter(id=>creatureMiniature(C.cards[id]).source==='redrawn');
        const figures=await Promise.all(dedicated.map(async id=>{
          const image=creatureFigure(id);
          await image.decode();
          if(image.dataset.creature!==C.combo.key(C.cards[id])||image.dataset.model!=='redrawn'||image.naturalWidth<80)return false;
          const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
          const ctx=canvas.getContext('2d');
          ctx.drawImage(image,0,0);
          const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
          let opaque=0,clear=0;
          for(let k=3;k<pixels.length;k+=4){if(pixels[k]===0)clear++;else if(pixels[k]>=220)opaque++;}
          return opaque>pixels.length/28&&clear>pixels.length/100;
        }));
        const drawn=dedicated.find(id=>C.cards[id].editionArt||C.cards[id].hasArt===false);
        if(drawn!=null){
          const face=cardSeal(drawn),src=creatureMiniature(C.cards[drawn]).src;
          await cardPortraits.get(src);
          // A card without a kept print shows its own illustration, or its standing model when it has none.
          if(!['illustration','miniature'].includes(face.dataset.cardArt)||!face.src.startsWith('data:image/'))throw Error('Card portrait did not use its illustration or standing model: '+face.dataset.cardArt);
        }
        // Every other catalogued creature has a miniature of its own too; none shares a shape or is drawn by code.
        const others=catalog.filter(id=>!dedicated.includes(id)),shared=[];
        const files=new Map();
        for(const id of catalog){const src=creatureMiniature(C.cards[id]).src,key=C.combo.key(C.cards[id]);if(files.has(src)&&files.get(src)!==key)shared.push(src);files.set(src,key);}
        const images=[];
        for(let k=0;k<others.length;k+=24)images.push(...await Promise.all(others.slice(k,k+24).map(async id=>{
          const image=creatureFigure(id);
          await image.decode().catch(()=>{});
          return image.dataset.model!=='procedural'&&image.naturalWidth>=80?null:C.combo.key(C.cards[id]);
        })));
        const stages=await Promise.all(Object.values(CepterBattleArt.backdrops).map(async src=>{
          const image=new Image();image.src=src;await image.decode();return image.naturalWidth;
        }));
        return {catalog:catalog.length,redrawn:dedicated.length,figures:figures.every(Boolean),
          others:others.length,missing:images.filter(Boolean),shared,ready:stages.every(width=>width===1440)};
      });
      // An edition whose creatures all have their own edition figures has no redrawn ones left to count.
      assert.ok(coverage.figures&&(coverage.redrawn>0||coverage.others===coverage.catalog)&&coverage.ready,edition);
      assert.deepEqual([coverage.missing,coverage.shared],[[],[]],edition);
      console.log(edition,coverage.redrawn+coverage.others+'/'+coverage.catalog,'dedicated transparent figures decoded');
      if(edition!=='ps2'){
        assert.deepEqual(errors,[],edition);
        await page.close();
        continue;
      }
      await page.locator('#config .match-start .primary').tap();
      await page.locator('#map .tile').first().waitFor({state:'attached'});
      const summon=await page.evaluate(()=>{
        clearTimeout(timer);cancelMapEffect();stopWalk();pending=false;
        s=C.start(2,2,5000,Object.keys(C.maps)[0]);
        const at=s.tiles.findIndex(t=>t.type===2),fighter=C.cards.findIndex(c=>C.combo.key(c)==='fighter');
        Object.assign(s.players[0],{pos:at,cash:1500,hand:[fighter]});
        s.phase='land';
        if(!C.play(s,['summon',0]))throw Error('Summon unavailable');
        seenMapEffect=0;render();
        const rise=document.querySelector('.map-fx-figure[data-creature=fighter]');
        return {at,reveal:rise?.getAttribute('src'),source:rise?.dataset.model};
      });
      const summoned=page.locator('#map .tile').nth(summon.at).locator('img.summoned[data-creature=fighter]');
      // The fighter's figure is the one drawn for this edition's own card when there is one, else the redrawn standing model.
      assert.ok(['edition','redrawn'].includes(summon.source),'summoned figure model: '+summon.source);
      await page.locator('.map-effect').waitFor({state:'detached'});
      await summoned.waitFor({state:'visible'});
      assert.equal(await summoned.getAttribute('src'),summon.reveal);
      // The owner's frame lies on the ground: it never runs across the creature.
      assert.ok(await summoned.evaluate(img=>+getComputedStyle(img).zIndex>+getComputedStyle(img.closest('.tile').querySelector('.owner-ring')).zIndex),'the creature stands in front of the frame');
      // A summoned creature is never a still picture, and it stands in the middle of its land once the cepter has left it.
      const stood=await page.evaluate(at=>{
        const look=()=>{const tile=document.querySelectorAll('#map .tile')[at],img=tile.querySelector('.summoned'),box=tile.getBoundingClientRect();
          return {moves:img.getAnimations().some(a=>a.playState==='running'&&a.effect.getKeyframes().length>2),left:parseFloat(getComputedStyle(img).left)/tile.offsetWidth};};
        const shared=look();s.players[0].pos=(at+1)%s.tiles.length;map();const alone=look();s.players[0].pos=at;map();return {shared,alone};
      },summon.at);
      assert.ok(stood.shared.moves&&stood.alone.moves,JSON.stringify(stood));
      assert.ok(Math.abs(stood.alone.left-.5)<.02&&stood.shared.left<.4,JSON.stringify(stood));
      for(const [name,style,critical] of [['fighter','lunge',false],['wolf','bite',false],['phoenix','pounce',false],['hydra','cast',false],['archer','cast',false],['firegiant','slam',true]]){
        if(name==='hydra')await page.setViewportSize({width:844,height:390});
        const declared=await page.evaluate(({name,critical})=>{
          clearTimeout(timer);cancelMapEffect();stopWalk();pending=false;
          const id=key=>C.cards.findIndex(c=>C.combo.key(c)===key&&!c.unlisted);
          s=C.start(2,2,5000,Object.keys(C.maps)[0]);
          const at=s.tiles.findIndex(t=>t.type===2),attack=id(name),defense=id(critical?'lizardman':'wallofstone');
          s.players[0].pos=at;
          Object.assign(s.tiles[at],{owner:1,level:1,unit:{id:defense,hp:12}});
          s.phase='attack';s.battle={at,inv:attack,atkItem:null,defItem:null};
          if(!C.play(s,['bare'])||!C.play(s,['bare']))throw Error('Battle unavailable');
          const seen={sprite:null,arrow:null,critical:false};
          window.figuresSeen=seen;
          const observer=new MutationObserver(records=>{
            for(const record of records)for(const node of record.addedNodes){
              if(node.matches?.('.duel-embodied'))seen.sprite=node.dataset.creature;
              if(node.matches?.('.duel-arrow'))seen.arrow=node.classList.contains('stuck')&&record.target.matches('.duel-side.defender .duel-card')?'stuck':seen.arrow||'flying';
              if(node.matches?.('.duel-critical-badge'))seen.critical=true;
            }
          });
          observer.observe(document.getElementById('center'),{childList:true,subtree:true});
          s.mapEffect=null;battlePaceControl.value='normal';render();
          return !!s.battle.strikes.find(strike=>strike.side===0)?.critical;
        },{name,critical});
        assert.equal(declared,critical,name+' engine critical result');
        await page.waitForFunction(style=>document.querySelector('.battle-stage')?.dataset.attack===style,style);
        await page.locator('.battle-stage[data-phase=complete]').waitFor();
        assert.equal(await page.evaluate(()=>window.figuresSeen.critical),critical,name);
        // The cards stay on their sides: no figure is thrown at the enemy, and an archer's arrow ends up in the enemy's card.
        assert.deepEqual(await page.evaluate(()=>[window.figuresSeen.sprite,window.figuresSeen.arrow]),[null,name==='archer'?'stuck':null],name);
      }
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.evaluate(()=>{const stage=document.querySelector('.battle-stage');stage.remove();render();});
      await page.locator('.battle-stage[data-phase=complete]').waitFor();
      assert.equal(await page.locator('.duel-embodied,.duel-critical-badge').count(),0);
      assert.deepEqual(errors,[]);
      console.log('PS2 summon, six strikes without thrown figures, an arrow that sticks, engine-proven critical and reduced motion passed');
      await page.close();
    }
  }finally{
    await browser?.close();
    await new Promise(resolve=>server.close(resolve));
    rmSync(dir,{recursive:true,force:true});
  }
}
verify().catch(error=>{console.error(error);process.exitCode=1;});

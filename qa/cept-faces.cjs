// Every card of every edition has a face of its own, and a board without a picture lies on scenery.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    for(const edition of ['ps2','dc','ps1','3ds','saga','revolt','begins']){
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+(edition==='ps2'?'':'?edition='+edition));
      const faces=await page.evaluate(async()=>{
        const listed=C.cards.flatMap((c,id)=>c&&!c.unlisted?[id]:[]);
        const drawn=listed.filter(id=>C.cards[id].editionArt||C.cards[id].hasArt===false||id<13);
        const seen=new Map(),shapes=new Set();
        let wrong=0;
        for(const id of drawn){
          const card=C.cards[id],key=C.combo.key(card)||card.name;
          if(card.kind!=='creature')shapes.add(CepterCardPaint.shapeFor(card,key));
          const src=cardFrame(id,cardAppearance(card));
          if(!src.startsWith('data:image/jpeg'))wrong++;
          seen.set(src,(seen.get(src)||0)+1);
        }
        // A face taken through the hand's own path is an image of the drawn frame.
        const framed=drawn.find(id=>C.cards[id].kind!=='creature'||creatureMiniature(C.cards[id]).source==='procedural');
        const img=framed==null?null:cardSeal(framed);
        if(img)await img.decode();
        return {listed:listed.length,drawn:drawn.length,distinct:seen.size,wrong,shapes:shapes.size,
          width:img?.naturalWidth,art:img?.dataset.cardArt,queued:cardFaceQueue.length};
      });
      assert.equal(faces.wrong,0,edition);
      // No two drawn cards share a face: each prints its own name and values over its own picture.
      assert.equal(faces.distinct,faces.drawn,edition);
      // Begins seals its own 552px woodblock picture; every other edition prints onto the 320px frame.
      if(faces.width&&edition==='begins')assert.equal(faces.width,552,edition);
      else if(faces.width){assert.equal(faces.width,320,edition);assert.equal(faces.art,'frame',edition);}
      if(faces.drawn>90)assert.ok(faces.shapes>=20,edition+' item and spell shapes '+faces.shapes);
      // A long list is drawn over the following frames, behind plain faces of each card's colour.
      const lazy=await page.evaluate(async()=>{
        cardFrameCache.clear();
        const ids=C.cards.flatMap((c,id)=>c&&!c.unlisted&&(c.editionArt||c.hasArt===false||id<13)?[id]:[]).slice(0,120);
        const made=ids.map(id=>cardSeal(id));
        const waiting=made.filter(img=>!img.src.startsWith('data:image/jpeg')).length;
        for(let i=0;i<600&&cardFaceQueue.length;i++)await new Promise(requestAnimationFrame);
        // A card given its own illustration (the four Saturn-only creatures) shows that picture instead of a drawn frame.
        const pictured=made.filter(img=>img.dataset.cardArt==='illustration');
        await Promise.all(pictured.map(img=>img.decode().catch(()=>{})));
        return {count:made.length,waiting,left:cardFaceQueue.length,pictured:pictured.length,
          ready:made.filter(img=>img.src.startsWith('data:image/jpeg')||img.dataset.cardArt==='illustration'&&img.complete&&img.naturalWidth>0).length};
      });
      assert.equal(lazy.left,0,edition);assert.equal(lazy.ready,lazy.count,edition);
      // Saturn is not a game of its own any more (plain Saturn links open the PS1 Expansion).
      // A painted picture registered for a card takes the place of the drawn one.
      const painted=await page.evaluate(async()=>{
        const id=C.cards.findIndex((c,i)=>c&&!c.unlisted&&(c.editionArt||c.hasArt===false||i<13));
        if(id<0)return null;
        const key=C.combo.key(C.cards[id])||C.cards[id].name,canvas=document.createElement('canvas');
        canvas.width=768;canvas.height=672;canvas.getContext('2d').fillRect(0,0,768,672);
        const picture=new Image();picture.src=canvas.toDataURL();await picture.decode();
        CepterCardArt.add(key);cardPortraits.set(key,Promise.resolve(picture));
        const img=cardSeal(id);await new Promise(r=>setTimeout(r,50));
        const again=cardSeal(id);
        return [img.dataset.cardArt,again.dataset.cardArt,img.src===again.src,img.src!==cardFrame(id,cardAppearance(C.cards[id]))];
      });
      // Begins draws every card as its own woodblock illustration, which stays in front of a painted picture.
      const seal=edition==='begins'?'illustration':'painted';
      if(painted)assert.deepEqual(painted,[seal,seal,true,true],edition);
      await page.locator('#config .match-start .primary').tap();
      await page.waitForFunction(()=>typeof s==='object'&&s&&document.querySelector('#map .tile'));
      const board=await page.evaluate(()=>{
        const root=document.getElementById('map'),m=C.board(s),scenery=root.querySelector('.map-scenery');
        return {stage:!!m.stage,tiles:s.tiles.length,ordered:s.tiles.every((_,i)=>root.children[i].classList.contains('tile')),
          scenery:!!scenery,last:scenery===root.lastElementChild,wide:scenery?scenery.getBoundingClientRect().width>root.getBoundingClientRect().width:null,
          marked:root.classList.contains('has-scenery'),garden:root.classList.contains('begins-garden')&&document.getElementById('mapViewport').style.getPropertyValue('--begins-garden'),around:document.getElementById('mapViewport').style.getPropertyValue('--scenery-around')};
      });
      assert.ok(board.ordered,edition);
      // A board with a picture of its own keeps it; any other lies on scenery that reaches past its edges.
      assert.equal(board.scenery,!board.stage,edition);assert.equal(board.marked,!board.stage,edition);
      // A Begins garden picture, where drawn, lies under the board in place of the scenery.
      if(board.scenery&&!board.garden){assert.ok(board.last&&board.wide,edition);assert.match(board.around,/^#[0-9a-f]{6}$/,edition);}
      assert.deepEqual(errors,[],edition);
      console.log(edition+': '+faces.drawn+' of '+faces.listed+' faces drawn, '+faces.shapes+' item and spell shapes, '+(board.scenery?'scenery under the board':'board picture kept'));
      await page.close();
    }
    console.log('Card faces and board scenery OK');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

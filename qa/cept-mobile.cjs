const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs');
const os=require('node:os');
const {chromium}=require('playwright');

// Touch regression on the real map, then inject three lands for a predictable bill.
async function checkMapTools(browser){
  for(const [width,height] of [[320,568],[390,844],[740,360],[844,390]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
    await page.selectOption('#count','4');
    await page.locator('#config .match-start .primary').tap();
    const picker=page.locator('.shared-picker');
    for(const seat of [1,2,3]){
      await picker.tap({timeout:15000});
      await page.locator('.shared-choices [data-seat="'+seat+'"]').tap();
      assert.equal(await page.locator('#seatDialog').getAttribute('data-seat'),String(seat));
      await page.locator('#seatDialog form button').tap();
    }
    const card=page.locator('#handPeek .peek-card').first();
    for(const type of ['visibilitychange','resize','pointercancel']){
      const started=await card.evaluate((c,type)=>{
        c.dispatchEvent(new PointerEvent('pointerdown',{isPrimary:true,bubbles:true,button:0}));
        const held=!!cardHold;
        (type==='resize'?window:document).dispatchEvent(new Event(type));
        return [held,!!cardHold];
      },type);
      assert.deepEqual(started,[true,false],type+' should cancel the pending card hold');
    }
    await page.setViewportSize({width:height,height:width});
    await page.setViewportSize({width,height});
    await page.waitForTimeout(350);
    const b=await card.boundingBox(),touch=await page.context().newCDPSession(page);
    const overlaps=await page.evaluate(()=>{
      const failures=[];
      const visible=sel=>Array.from(document.querySelectorAll(sel)).filter(el=>el.offsetWidth);
      const hits=(a,b)=>a.right>b.left+1&&a.left<b.right-1&&a.bottom>b.top+1&&a.top<b.bottom-1;
      const cards=visible('#handPeek .peek-card');
      if(!cards.length||s.players.length!==4)failures.push('fixture');
      for(const el of visible('.seat-cash,.seat-wealth')){
        const r=el.getBoundingClientRect(),rank=el.closest('.seat')?.querySelector('.seat-rank');
        const range=document.createRange();range.selectNodeContents(el.lastChild);
        const n=range.getBoundingClientRect(),badge=rank?.getBoundingClientRect();
        if(n.right>Math.min(innerWidth,r.right)+1||n.left<Math.max(0,r.left)-1||rank?.offsetWidth&&hits(n,badge))failures.push([el.className,el.textContent,n.left,n.right,r.left,r.right,badge?.left]);
      }
      for(const [i,c] of cards.entries()){
        const r=c.getBoundingClientRect();
        if(r.bottom>innerHeight+1||r.top<0||cards.slice(i+1).some(o=>hits(r,o.getBoundingClientRect())))failures.push('card '+i);
      }
      return failures;
    });
    assert.deepEqual(overlaps,[],width+' seats and hand');
    const before=await page.evaluate(()=>JSON.stringify(s.players[0].hand));
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});
    await page.locator('#cardDialog[open]').waitFor({timeout:4000});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.locator('#closeCard').tap();
    assert.equal(await page.evaluate(()=>JSON.stringify(s.players[0].hand)),before);
    await page.evaluate(()=>{
      const lands=s.tiles.filter(t=>C.territoryType(t.type));
      const id=C.cards.findIndex(c=>c.kind==='creature'&&!c.unlisted&&!c.catalogOnly);
      s.players[0].cash=50;
      lands.slice(0,3).forEach((t,i)=>Object.assign(t,{type:0,owner:i===0?1:0,level:i===0?5:1,unit:{id,hp:C.cards[id].hp}}));
      render();
    });
    await page.locator('#mapViews summary').tap();
    await page.locator('.strategy-open').tap();
    assert.equal(await page.locator('.strategy-land').count(),3);
    assert.equal(await page.locator('.strategy-land[data-risk=debt]').count(),1);
    await page.locator('.strategy-land').first().tap();
    assert(await page.evaluate(()=>inspect>=0));
    assert.deepEqual(errors,[]);
    await page.emulateMedia({reducedMotion:'no-preference'});
    const clicks=await page.evaluate(async()=>{
      const old=act;let count=0;
      act=()=>{count++};
      try{
        fastPlay=false;spinThenRoll(['roll']);spinThenRoll(['roll']);
        await new Promise(ok=>setTimeout(ok,700));
        return count;
      }finally{act=old;cancelSpin?.()}
    });
    assert.equal(clicks,1,'one roll after repeated input');
    console.log(width,height,'seats 2-4, hold for details, risk and land focus OK');
    await page.close();
  }
}

// ALL-01/02/15. Keep one origin, tab and storage for the entire round trip.
async function checkEditionSaves(browser){
  const {createServer}=require('../cept-server.cjs');
  const server=createServer(fs.mkdtempSync(path.join(os.tmpdir(),'cept-saves-')));
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,'127.0.0.1',ok));
  const root='http://127.0.0.1:'+server.address().port+'/cept.html?edition=';
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  try{
    const errors=[],states=new Map();
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('https://**',r=>r.abort());
    const snapshot=()=>page.evaluate(()=>({
      edition:C.edition,key:storage,map:s.mapId,round:s.round,turn:s.turn,tiles:s.tiles,
      players:s.players.map(p=>[p.pos,p.cash,p.hand,p.book,p.template]),
      catalog:C.cards.map(c=>c&&C.combo.key(c)),maps:Object.keys(C.maps)
    }));
    for(const edition of ['ps2','saga','revolt','begins','ps1','dc','3ds']){
      await page.goto(root+edition);
      assert.equal(await page.evaluate(()=>C.edition),edition);
      assert.equal(await page.evaluate(()=>!!s),false,edition+' inherited a save');
      await page.locator('#config .match-start .primary').tap();
      await page.locator('#map .tile').first().waitFor({state:'attached'});
      await page.evaluate(()=>{
        clearTimeout(timer);
        for(let i=0;i<500&&s.round===1;i++){
          if(!C.play(s,C.ai(s)))throw Error(s.phase);
        }
        if(s.round!==2)throw Error('incomplete first round');
        save();
      });
      const expected=await snapshot();
      states.set(edition,expected);
      await page.reload();
      assert.deepEqual(await snapshot(),expected,edition+' reload');
    }
    assert.equal(new Set([...states.values()].map(x=>x.key)).size,states.size);
    for(const [edition,expected] of [...states].reverse()){
      await page.goto(root+edition);
      assert.deepEqual(await snapshot(),expected,edition+' return');
    }
    await page.goto(root+'saturn');
    assert.deepEqual(await snapshot(),states.get('ps1'));
    await page.evaluate(()=>{
      const value=JSON.parse(localStorage.getItem(storage));
      delete value.edition;
      localStorage.setItem(storage,JSON.stringify(value));
    });
    await page.reload();
    assert.deepEqual(await snapshot(),states.get('ps1'),'legacy save with no edition');
    await page.evaluate(()=>{
      const value=JSON.parse(localStorage.getItem(storage));
      value.edition='dc';
      localStorage.setItem(storage,JSON.stringify(value));
    });
    await page.reload();
    assert.equal(await page.evaluate(()=>!!s),false,'foreign edition inside current save slot');
    assert.deepEqual(errors,[]);
    console.log('7 standalone editions: one round, reload, same-tab return, Saturn alias and foreign save guard OK');
  }finally{await page.close();server.close();}
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{
    if(!process.argv.includes('--saves-only'))await checkMapTools(browser);
    if(process.argv.includes('--tools-only'))return;
    await checkEditionSaves(browser);
    if(process.argv.includes('--saves-only'))return;
    for(const [edition,width,height] of [['ps2',320,568],['ps2',360,740],['ps1',390,844],['dc',844,390],['ps1',740,360]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
      url.searchParams.set('edition',edition);await page.goto(url.href);
      await page.locator('#editor summary').tap();
      await page.waitForFunction(()=>document.querySelectorAll('.catalog-entry').length===24);
      await page.tap('#nextCards');assert.match(await page.locator('#cardResults').innerText(),/25–48/);
      await page.selectOption('#cardScope','deck');assert.ok(await page.locator('.catalog-entry').count()>0);
      let holyWord;
      if(edition==='ps2'&&width===320){
        holyWord=await page.evaluate(()=>{
          const id=C.cards.findIndex(c=>!c.catalogOnly&&c.effect==='word1');
          return {id,name:C.cards[id].name};
        });
        await page.selectOption('#cardScope','usable');
        await page.locator('#cardSearch').fill(holyWord.name);
        await page.locator('.catalog-open').filter({hasText:holyWord.name}).tap();
        const ability=page.locator('#catalogAbility');
        assert.match(await ability.innerText(),/고정값은 1입니다/);
        holyWord.text=await ability.evaluate(p=>p.firstChild.textContent.trim());
        await page.locator('#closeCard').tap();
      }
      await page.locator('#editor summary').tap();
      await page.locator('#config .match-start .primary').tap();
      if(holyWord){
        const opening=await page.evaluate(id=>{
          const p=s.players[0],previous={hand:p.hand,cash:p.cash};
          p.hand=[id,C.cards.findIndex(c=>c.effect==='word6')];
          p.cash=Math.max(p.cash,200);render();return previous;
        },holyWord.id);
        await page.locator('#seats .seat').first().tap();
        await page.locator('#hand .card').first().tap();
        assert.equal(await page.locator('#detail > span').first().innerText(),holyWord.text);
        await page.locator('#map .pawn-action').tap();
        await page.locator('[data-open=cast]').tap();
        const spellChoice=page.locator('#turnPicker');
        await spellChoice.locator('.turn-picker-card').first().tap();
        assert.equal(await spellChoice.locator('.turn-picker-detail > span').first().innerText(),holyWord.text);
        await spellChoice.getByRole('button',{name:'닫기',exact:true}).tap();
        await spellChoice.waitFor({state:'detached'});
        await page.evaluate(previous=>{
          Object.assign(s.players[0],previous);
          focusCard=-1;render();setActionMenu(false);
        },opening);
      }
      const soundButton=page.locator('#openSound'),sound=page.locator('#musicPanel');
      assert.ok((await soundButton.boundingBox()).width>=44);
      await soundButton.tap();
      assert.ok(await sound.isVisible());
      for(const slider of await sound.locator('input[type=range]').all())assert.ok((await slider.boundingBox()).height>=44);
      await page.waitForFunction(()=>audio.currentTime>0&&!audio.paused&&(C.edition==='ps2'?/\/cept-ps2-field-[1-3]\.mp3$/:/\/cept-field-[1-3]\.mp3$/).test(audio.currentSrc));
      await page.evaluate(()=>{
        const play=playEffect,create=soundContext.createOscillator.bind(soundContext);
        window.testEffectCues=[];
        window.testEffectStarts=0;
        playEffect=name=>{window.testEffectCues.push(name);play(name);};
        soundContext.createOscillator=()=>{
          const oscillator=create(),start=oscillator.start.bind(oscillator);
          oscillator.start=when=>{start(when);window.testEffectStarts++;};
          return oscillator;
        };
      });
      const effectsSwitch=sound.locator('#effectsOn');
      await effectsSwitch.tap();
      await page.waitForFunction(()=>effectBus.gain.value<.001);
      await effectsSwitch.tap();
      await page.waitForFunction(()=>window.testEffectCues.includes('card')&&window.testEffectStarts>0);
      assert.ok(await effectsSwitch.isChecked());
      await page.waitForFunction(()=>Math.abs(effectBus.gain.value-(Number($('effectVolume').value)/100)**1.4)<.001);
      const effectSlider=await sound.locator('#effectVolume').boundingBox();
      await page.touchscreen.tap(effectSlider.x+effectSlider.width*.3,effectSlider.y+effectSlider.height/2);
      await page.waitForFunction(()=>Math.abs(effectBus.gain.value-(Number($('effectVolume').value)/100)**1.4)<.001);
      const volume=await page.evaluate(()=>({
        input:Number($('effectVolume').value),gain:effectBus.gain.value,
        saved:JSON.parse(localStorage.getItem(audioKey)).effectVolume
      }));
      assert.ok(volume.input>10&&volume.input<45);
      assert.ok(Math.abs(volume.gain-(volume.input/100)**1.4)<.001);
      assert.equal(volume.saved,volume.input);
      await sound.getByText('배경음악',{exact:true}).tap();
      assert.equal(await page.evaluate(()=>audio.paused&&audio.muted),true);
      await sound.getByText('배경음악',{exact:true}).tap();
      await page.waitForFunction(()=>audio.currentTime>0&&!audio.paused);
      await sound.getByRole('button',{name:'닫기'}).tap();
      assert.equal(await sound.isVisible(),false);
      await page.locator('#seats .seat').first().tap();
      assert.ok(await page.locator('#handPanel').evaluate(panel=>panel.open));
      await page.locator('#handSeatInfo').tap();
      assert.match(await page.locator('#seatStats').innerText(),/이번 주회 남은 요새/);
      // The dialog also lays that cepter's hand open; one card's panel can be read before closing.
      assert.ok(await page.locator('#seatHand .seat-card').count()>0);
      await page.locator('#seatHand .seat-card').first().tap();
      assert.match(await page.locator('#seatHand .card-info').innerText(),/G/);
      await page.locator('#seatDialog form button').tap();
      await page.locator('#seats .seat').first().tap();
      assert.equal(await page.locator('#handPanel').evaluate(panel=>panel.open),false);
      const hand=page.locator('#handPanel summary');
      const metrics=await page.evaluate(()=>({
        hand:document.querySelector('#handPanel summary').getBoundingClientRect().bottom,
        roll:document.querySelector('[data-action=roll]').getBoundingClientRect().bottom,
        width:document.documentElement.scrollWidth
      }));
      assert.ok(metrics.width<=width,edition+' overflow '+JSON.stringify(metrics));
      assert.ok(metrics.hand<=height&&metrics.roll<=height,edition+' controls '+JSON.stringify(metrics));
      await page.setViewportSize({width:height,height:width});
      await page.waitForFunction(expected=>{
        const roll=document.querySelector('#mapRoll').getBoundingClientRect();
        return innerHeight===expected&&roll.height>0&&roll.top>=0&&roll.bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth;
      },width,{timeout:3000});
      await page.setViewportSize({width,height});
      await hand.tap();
      await page.locator('#mapRoll').tap({trial:true});
      await page.locator('#hand .card').last().tap();await page.getByRole('button',{name:'카드 상세',exact:true}).tap();
      assert.ok(await page.locator('#cardDialog').isVisible());await page.click('#closeCard');await hand.tap();
      await page.tap('#mapViews summary');await page.tap('#mapViews [data-zoom="2.8"]');
      await page.tap('#mapViews summary');await page.tap('#mapHome');
      await page.evaluate(()=>{s.players[0].word=1;});
      // The character rolls at once when rolling is the only choice; otherwise it opens its action menu.
      const onlyRoll=await page.evaluate(()=>C.choices(s).length===1);
      await page.locator('#map .pawn-action').tap();
      if(!onlyRoll){
        assert.equal(await page.locator('#matchActionsToggle').getAttribute('aria-expanded'),'true');
        assert.ok(await page.locator('#buttons [data-action],#buttons [data-open]').first().isVisible());
        await page.locator('#mapRoll').tap();
      }
      const arrow=page.locator('.route-arrow').first();
      await arrow.waitFor();
      const at=await page.evaluate(()=>C.routePreview(s,C.choices(s)[0]).at);
      await arrow.tap();await page.waitForFunction(expected=>s.players[0].pos===expected,at);
      await page.locator('#game:not([inert])').waitFor();
      assert.ok(await page.evaluate(()=>window.testEffectCues.includes('roll')));
      const expected=await page.evaluate(()=>{
        const p=s.players[0],map=C.board(s);
        const at=s.tiles.findIndex(t=>typeof t.type==='number'),tile=s.tiles[at];
        const id=C.presets.fire.find(id=>C.cards[id].kind==='creature');
        Object.assign(tile,{owner:0,unit:{id,hp:C.cards[id].hp},level:1});
        p.pos=at;p.cash=3000;s.visited=[at];s.turn=0;s.phase='land';s.battle=null;pending=false;render();
        const choice=C.choices(s).filter(a=>a[0]==='level').at(-1);
        return {cost:C.levelCost(tile,choice[2]),tile:at,level:choice[2]};
      });
      await page.locator('[data-open=level]').tap();
      const levels=page.locator('#turnPicker');
      await levels.locator('.turn-picker-cards button').last().tap();
      assert.ok((await levels.locator('.turn-picker-detail').innerText()).includes('잔액 '+(3000-expected.cost)+'G'));
      await levels.locator('.primary').tap();
      assert.equal(await page.evaluate(at=>s.tiles[at].level,expected.tile),expected.level);
      if(edition==='ps2'){
        await page.evaluate(()=>{
          cancelMapEffect();stopWalk();clearTimeout(timer);
          s=C.start(4,4,5000,'ps2-35');pending=false;
          Object.assign(s.players[0],{pos:C.board(s).links[17][0],previous:null,cash:25,hand:[]});
          s.phase='fork';s.remaining=1;C.play(s,['route',17]);seenMove=s.lastMove.sequence;render();
        });
        await page.locator('[data-open=buyCard]').tap();
        const shelf=page.locator('#turnPicker .turn-picker-cards button'),buy=page.locator('#turnPicker > .primary');
        assert.equal(await shelf.count(),4);
        await shelf.nth(1).tap();assert.equal(await buy.isDisabled(),true);
        assert.match(await buy.innerText(),/35G 부족/);
        await shelf.nth(3).tap();assert.equal(await buy.isDisabled(),false);
        assert.match(await buy.innerText(),/25G에 구매 · 잔액 0G/);
        assert.ok((await buy.boundingBox()).height>=44);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
        await buy.tap();
        assert.deepEqual(await page.evaluate(()=>[s.turn,s.players[0].cash,s.players[0].hand.map(id=>C.combo.key(C.cards[id]))]),[1,0,['watershield']]);
        await page.evaluate(()=>{
          cancelMapEffect();stopWalk();clearTimeout(timer);
          s=C.start(4,4,5000,'ps2-1',C.presets.fire,C.presets.fire,0,'teams');pending=false;
          const id=C.cards.findIndex(c=>C.combo.key(c)==='goblin');
          for(let i=0;i<4;i++)Object.assign(s.tiles[i+1],{owner:i,unit:{id,hp:20}});
          s.players[0].hand=[C.cards.findIndex(c=>c.effect==='bolt')];render();
        });
        await page.locator('#matchActionsToggle').tap();
        await page.tap('button[data-action=cast]');
        // A land is picked on the map: both targets are marked there, and the list waits folded behind the line that says so.
        await page.locator('.pick-banner [data-pick=list]').waitFor();
        assert.match(await page.locator('.pick-banner').innerText(),/빛나는 칸 2곳 중 대상을 누르세요/);
        assert.equal(await page.locator('#map .tile.targetable .pick-mark').count(),2);
        await page.locator('.pick-banner [data-pick=list]').tap();
        const options=page.locator('button[data-action=targetLand]');
        await options.first().waitFor();assert.equal(await options.count(),2);
        assert.match(await options.nth(1).innerText(),/적 영지.*셉터 4.*HP 20\/30 → 0.*격파/);
        assert.ok((await options.nth(1).boundingBox()).height>=44);
        await options.nth(1).tap();
        assert.equal(await page.evaluate(()=>s.tiles[4].unit),null);
        const wanted=await page.evaluate(()=>{
          cancelMapEffect();stopWalk();clearTimeout(timer);
          s=C.start(2,2,5000,'ps2-1');pending=false;
          const find=n=>C.cards.findIndex(c=>C.combo.key(c)===n),p=s.players[0];
          p.hand=[find('foresight')];p.book=['goblin','skeleton','fate','manna','banshee','holygrail'].map(find);
          render();return find('fate');
        });
        await page.locator('#matchActionsToggle').tap();
        await page.tap('button[data-action=cast]');
        const draw=page.locator('[data-open=foresightCard]');
        await draw.waitFor();await draw.tap();
        const picker=page.locator('#turnPicker');
        assert.equal(await picker.locator('.turn-picker-card .card-face').count(),6);
        await picker.locator('.turn-picker-card').nth(3).tap();
        await picker.getByRole('button',{name:'북에서 가져올 카드 확정'}).tap();
        assert.deepEqual(await page.evaluate(()=>[s.phase,s.players[0].hand,s.players[0].book.length]),['roll',[wanted],5]);
      }
      await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const game=C.start(2,2,4000,C.edition==='ps2'?'ps2-1':C.edition+'-1',C.presets.fire);
        const at=game.tiles.findIndex(t=>t.type===0),inv=C.presets.fire.find(id=>C.cards[id].kind==='creature');
        const guard=C.presets.fire.find(id=>C.cards[id].kind==='creature'&&C.cards[id].element===0);
        Object.assign(game.tiles[at],{owner:1,level:2,unit:{id:guard,hp:C.cards[guard].hp}});
        game.players[0].pos=at;game.battle={at,inv,atkItem:null,defItem:null};game.phase='attack';
        s=game;pending=false;render();
      });
      assert.match(await page.locator('.battle-caption').innerText(),/지형 HP \+20/);
      await page.waitForFunction(()=>audio.currentTime>0&&!audio.paused&&(C.edition==='ps2'?/\/cept-ps2-battle-[1-3]\.mp3$/:/\/cept-battle-[1-3]\.mp3$/).test(audio.currentSrc));
      await page.locator('[data-action=bare]').tap();
      await page.getByRole('button',{name:'내 차례 확인'}).tap();
      await page.locator('[data-action=bare]').tap();await page.locator('.battle-log summary').tap();
      assert.match(await page.locator('.battle-outcome').innerText(),/수비 성공|침략 승리|양측 격파|영지 비움/);
      assert.ok(await page.locator('.battle-log ol li').count()>0);
      assert.ok(await page.evaluate(()=>window.testEffectCues.some(name=>/^battle(Win|Loss|Draw)$/.test(name))));
      if(edition==='ps2'&&width===320){
        await page.setViewportSize({width:844,height:390});
        await page.evaluate(()=>{
          cancelMapEffect();stopWalk();clearTimeout(timer);
          s=C.start(4,4,5000,'ps2-1');pending=false;
          const p=s.players[0],find=n=>C.cards.findIndex(c=>C.combo.key(c)===n);
          const lands=s.tiles.flatMap((t,i)=>typeof t.type==='number'?[i]:[]).slice(0,4);
          lands.forEach((at,i)=>{s.tiles[at].owner=i===3?1:0;s.tiles[at].unit={id:find('goblin'),hp:30};});
          p.pos=lands[3];p.cash=3000;p.hand=['goblin','fighter','knight'].map(find);
          s.phase='land';s.visited=lands;render();
        });
        const layout=await page.evaluate(()=>{
          const elements=[...document.querySelectorAll('#buttons button,#buttons select')];
          const boxes=elements.filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());
          return {controls:boxes.length,overlap:boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)),
            overflow:document.documentElement.scrollWidth>innerWidth};
        });
        assert.ok(layout.controls>=4);assert.equal(layout.overlap,false);assert.equal(layout.overflow,false);
        // The action menu opens beside the cepter without covering it. Nothing is a drop-down; long lists open a sheet.
        const menu=await page.evaluate(()=>{
          const box=e=>e.getBoundingClientRect(),panel=box(document.querySelector('.match-actions')),pawn=box(document.querySelector('#map .pawn-action'));
          return {selects:document.querySelectorAll('#buttons select').length,openers:document.querySelectorAll('#buttons [data-open]').length,
            covered:pawn.left<panel.right&&pawn.right>panel.left&&pawn.top<panel.bottom&&pawn.bottom>panel.top,rects:[pawn,panel].map(b=>[b.left,b.top,b.right,b.bottom].map(Math.round)),inspect,phase:s.phase,expanded:document.querySelector('#matchActionsToggle').getAttribute('aria-expanded'),
            inside:panel.left>=0&&panel.right<=innerWidth&&panel.top>=0&&panel.bottom<=innerHeight};
        });
        assert.equal(menu.selects,0);assert.ok(menu.openers>=2,JSON.stringify(menu));
        assert.equal(menu.covered,false,JSON.stringify(menu));assert.equal(menu.inside,true,JSON.stringify(menu));
        await page.locator('#map .pawn-action').tap();
        assert.equal(await page.locator('#buttons').isVisible(),false);
        await page.locator('#map .pawn-action').tap();
        await page.locator('[data-open=invade]').tap();
        const sheet=page.locator('#turnPicker');
        await sheet.locator('.turn-picker-card').first().tap();
        const confirm=await sheet.locator('.primary').boundingBox();
        assert.ok(confirm.y>=0&&confirm.y+confirm.height<=390,'choice sheet confirm '+JSON.stringify(confirm));
        assert.match(await sheet.locator('.turn-picker-detail').innerText(),/통행료.*장비 전 공격력 \d+ \/ 방어 HP \d+/);
        await page.touchscreen.tap(422,20);
        await sheet.waitFor({state:'detached'});
        // A hand card opens a bubble above itself with the actions for that card.
        await page.locator('#seats .seat').first().tap();
        await page.locator('#hand .card').first().tap();
        const bubble=page.locator('#detail.card-popup');
        assert.ok(await bubble.getByRole('button',{name:'영지 침략',exact:true}).isVisible());
        assert.ok(await page.evaluate(()=>{
          const box=document.querySelector('#detail').getBoundingClientRect(),tray=document.querySelector('#handPanel').getBoundingClientRect();
          // On this wide, short screen the bubble holds the whole card panel, so it stands beside the tray.
          return box.top>=0&&box.bottom<=innerHeight&&box.left>=0&&box.right<=innerWidth&&(box.bottom<=tray.top||box.right<=tray.left);
        }),'card bubble stays on screen and clear of the tray');
        assert.match(await bubble.locator('.card-info').innerText(),/ST[\s\S]*HP[\s\S]*G/);
        await page.touchscreen.tap(330,110);
        await page.waitForFunction(()=>!document.querySelector('#detail').childElementCount);
        await page.locator('#seats .seat').first().tap();
        assert.equal(await page.locator('#handPanel').evaluate(panel=>panel.open),false);
        const tracks=await page.evaluate(()=>{
          const first=currentTrack;
          audio.dispatchEvent(new Event('ended'));return [first,currentTrack,audio.loop];
        });
        assert.notEqual(tracks[0],tracks[1]);assert.equal(tracks[2],false);
      }
      assert.deepEqual(errors,[]);
      console.log(edition,width+'x'+height,'hand / roll bottom',Math.round(metrics.hand),Math.round(metrics.roll));
      await page.close();
    }
    const gateUrl=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
    gateUrl.searchParams.set('edition','revolt');
    for(const [width,height] of [[320,568],[375,812],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await page.route('https://**',r=>r.abort());
      await page.goto(gateUrl.href);
      await page.selectOption('#mapChoice','revolt-1');
      await page.locator('#config .match-start .primary').tap();
      await page.evaluate(()=>{
        const player=s.players[0];
        player.hand=[C.cards.findIndex(c=>c.effect==='remission')];
        player.cash=500;
        render();
      });
      const cast=page.locator('#buttons [data-action=cast]');
      if(!await cast.isVisible())await page.locator('#matchActionsToggle').tap();
      await cast.tap();
      await page.getByRole('button',{name:/^6번 북쪽 게이트/}).tap();
      await page.locator('#center button.primary').tap();
      assert.deepEqual(await page.evaluate(()=>s.players[0].flags),[5]);
      assert.equal(await page.locator('#mapViewport').evaluate(el=>el.classList.contains('pannable')),true);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      console.log('revolt',width+'x'+height,'gate tap and camera restoration OK');
      await page.close();
    }
    for(const [edition,count,width,height,mapId,archivePath] of [
      ['saga',43,844,390,'saga-1','story/colosseum-3'],
      ['revolt',109,320,568,'revolt-1','story/metro-bridge'],
      ['begins',25,320,568,'begins-4','story/academy-yard']
    ]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await page.route('https://**',r=>r.abort());
      const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
      url.searchParams.set('edition',edition);
      await page.goto(url.href);
      await page.getByText('판본 자료',{exact:true}).tap();
      await page.getByText('원작 지도 자료 · '+count+'개',{exact:true}).tap();
      const pick=page.getByLabel('원작 지도 자료'),select=page.getByRole('button',{name:'대전 지도로 선택'});
      assert.equal(await pick.locator('option').count(),count);
      const [archive,playable]=await page.evaluate(({mapId,archivePath})=>{
        const rows=CepterModernMapArchive[C.edition],prefix='https://culdcept.club/maps/'+C.edition+'/';
        return [rows.findIndex(([path])=>path===archivePath),rows.findIndex(([path])=>prefix+path===C.maps[mapId].source)];
      },{mapId,archivePath});
      await pick.selectOption(String(archive));
      assert.equal(await select.count(),0);
      assert.ok((await page.getByRole('link',{name:'지도 원문'}).getAttribute('href')).endsWith(archivePath));
      await pick.selectOption(String(playable));
      await select.tap();
      assert.equal(await page.locator('#mapChoice').inputValue(),mapId);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      console.log(edition,width+'x'+height,count+' original map entries and reachable match selection OK');
      await page.close();
    }
    const beginsUrl=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
    beginsUrl.searchParams.set('edition','begins');
    for(const [width,height] of [[320,568],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.goto(beginsUrl.href);
      const tower=await page.evaluate(()=>{
        // Begins has its own story collection now: the shield must be owned to show in the catalog.
        if(typeof editionProfile==='object'&&editionProfile)saveEditionProfile({...editionProfile,cards:{...editionProfile.cards,towershield:1}});
        const id=C.cards.findIndex(c=>!c.catalogOnly&&C.combo.key(c)==='towershield');
        return {id,name:C.cards[id].name};
      });
      await page.locator('#editor summary').tap();
      await page.selectOption('#cardScope','usable');
      await page.locator('#cardSearch').fill(tower.name);
      await page.locator('.catalog-open').getByText(tower.name,{exact:true}).tap();
      const summary=await page.locator('#catalogAbility').evaluate(p=>p.firstChild.textContent);
      assert.match(summary,/일반 공격과 두루마리 피해를 절반/);
      await page.locator('#closeCard').tap();
      await page.locator('#editor summary').tap();
      await page.locator('#config .match-start .primary').tap();
      await page.evaluate(defense=>{
        const id=name=>C.cards.findIndex(c=>!c.catalogOnly&&C.combo.key(c)===name);
        const at=1,unit=id('fighter'),enemy=id('goblin');
        s=C.start(2,2,5000,'begins-1');pending=false;
        Object.assign(s.tiles[at],{owner:0,type:'무속성',unit:{id:unit,hp:C.cards[unit].hp}});
        s.turn=1;s.players[1].pos=at;s.players[0].cash=1000;
        s.players[0].hand=[defense,id('magicshield')];
        s.phase='defend';s.battle={at,inv:enemy,atkItem:id('nuclearfusion'),defItem:null};
        render();
      },tower.id);
      await page.locator('[data-open=equip]').tap();
      const picker=page.locator('#turnPicker');
      await picker.locator('.turn-picker-card').filter({hasText:tower.name}).tap();
      assert.equal(await picker.locator('.turn-picker-detail > span').first().innerText(),summary);
      const confirm=await picker.locator('.primary').boundingBox();
      assert.ok(confirm.y>=0&&confirm.y+confirm.height<=height);
      await picker.locator('.primary').tap();
      await page.waitForFunction(()=>s.phase==='result');
      assert.equal(await page.evaluate(()=>s.battle.startHP[1]-s.battle.strikes[0].hp[1]),25);
      const expected=await page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
        s=C.start(2,2,5000,'begins-1');
        const here=s.tiles.findIndex(t=>typeof t.type==='number');
        const id=C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='goblin');
        const spell=C.cards.findIndex(c=>!c.unlisted&&c.effect==='revoltlandtransfer');
        const p=s.players[0];p.cash=1000;p.hand=[spell];
        Object.assign(s.tiles[here],{owner:0,level:3,unit:{id,hp:30}});
        render();
        return {here,cash:1000-C.cards[spell].cost+Math.floor(C.value(s,s.tiles[here])*.8)};
      });
      await page.locator('#matchActionsToggle').tap();
      await page.locator('#buttons button[data-action=cast]').tap();
      await page.locator('.pick-banner [data-pick=list]').tap();
      await page.locator('#buttons button[data-action=targetLand]').tap();
      assert.deepEqual(await page.evaluate(at=>[s.tiles[at].owner,s.players[0].cash],expected.here),[-1,expected.cash]);
      assert.deepEqual(errors,[]);
      console.log('begins',width+'x'+height,'Korean armor, scroll damage and 80 percent land liquidation by touch OK');
      await page.close();
    }
    {
      const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cept-mobile-odds-'));
      const server=require('../cept-server.cjs').createServer(tmp);
      await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
      const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      try{
        await page.route('https://**',r=>r.abort());
        await page.goto('http://127.0.0.1:'+server.address().port+'/cept.html?edition=begins');
        await page.selectOption('#mapChoice','begins-original-moontrade');
        await page.selectOption('#count','2');
        await page.selectOption('#humans','1');
        await page.selectOption('#roundLimit','25');
        await page.locator('#estimateDeck').tap();
        await page.getByRole('status').filter({hasText:/완주 320\/320판/}).waitFor({timeout:90000});
        assert.ok(await page.locator('#estimateDeck').isEnabled());
        console.log('Begins mobile matchup estimator completed all 320 shrine-map matches');
      }finally{
        await page.close();
        await new Promise(resolve=>server.close(resolve));
        fs.rmdirSync(tmp);
      }
    }
    for(const [width,height] of [[320,568],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await page.route('https://**',r=>r.abort());
      await page.goto(beginsUrl.href);
      await page.selectOption('#mapChoice','begins-original-ford');
      await page.selectOption('#count','2');
      await page.selectOption('#humans','1');
      await page.selectOption('#roundLimit','25');
      await page.locator('#suddenDeath').check();
      await page.locator('#config .match-start .primary').tap();
      await page.evaluate(()=>{
        const at=20,from=C.board(s).links[at][0],p=s.players[0];
        Object.assign(p,{pos:from,previous:C.board(s).links[from].find(i=>i!==at),word:1,cash:600});
        s.phase='roll';
        // Choose the fixed-magic event for the mobile result assertion.
        Math.random=()=>.105;
        render();
      });
      await page.locator('#mapRoll').tap();
      const arrow=page.getByRole('button',{name:/· 21번 칸 쪽$/});
      await arrow.waitFor();
      assert.equal(await page.locator('#matchActionsToggle').getAttribute('aria-expanded'),'false');
      await arrow.tap({timeout:8000});
      await page.waitForFunction(()=>s.shrineNotice?.includes('작은 행운'));
      assert.deepEqual(await page.evaluate(()=>[s.roundLimit,s.suddenDeath,s.players[0].cash]),[25,true,800]);
      assert.match(await page.locator('#center').innerText(),/성소 · 작은 행운 · \+200G/);
      console.log('begins',width+'x'+height,'25 rounds and reachable shrine direction arrow by touch OK');
      const enterTemple=()=>page.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
        s=C.start(2,2,5000,'begins-original-ford');
        Object.assign(s,{phase:'fork',remaining:1,visited:[]});
        Object.assign(s.players[0],{pos:16,previous:0,cash:100});
        C.play(s,['route',17]);render();
      });
      const trade=page.locator('#turnPicker');
      await enterTemple();
      await page.locator('#buttons [data-open=buySymbol]').tap();
      await trade.getByRole('button',{name:/1지역 풍/}).tap();
      await trade.getByRole('button',{name:'수량 1장 늘리기'}).tap();
      assert.equal(await trade.locator('.symbol-count').innerText(),'2장');
      await trade.getByRole('button',{name:'지도 보기',exact:true}).tap();
      await trade.waitFor({state:'detached'});
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.players[0].cash]),['temple',100]);
      await page.locator('#mapViews summary').tap();
      await page.locator('#mapViews [data-zoom="1"]').tap();
      await page.getByRole('button',{name:/^18번 신전/}).tap();
      assert.match(await page.locator('#center').innerText(),/18번 칸.*신전/s);
      await page.locator('#symbolMapReturn').tap();
      assert.equal(await trade.locator('.symbol-options [aria-pressed=true]').innerText(),'1지역 풍\n장당 10G');
      assert.equal(await trade.locator('.symbol-count').innerText(),'2장');
      await trade.locator(':scope > .primary').tap();
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.players[0].cash,s.players[0].symbols[3]]),['land',80,2]);

      await enterTemple();
      await page.locator('#buttons [data-open=buySymbol]').tap();
      await trade.getByRole('button',{name:'지도 보기',exact:true}).tap();
      await page.locator('#symbolMapReturn').waitFor();
      await page.evaluate(()=>{s.phase='land';render();});
      await page.locator('#symbolMapReturn').waitFor({state:'hidden'});
      assert.deepEqual(await page.evaluate(()=>[s.players[0].cash,s.players[0].symbols[3]]),[100,0]);
      console.log('begins',width+'x'+height,'temple trade survives map inspection and rejects a stale turn');
      await page.close();
    }
    for(const [width,height] of [[320,568],[375,812],[844,390]]){
      const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.route('https://**',r=>r.abort());
      await page.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
      await page.locator('#config .match-start .primary').tap();
      const temple=()=>page.evaluate(()=>{
        s=C.start(2,2,5000,'market');pending=false;
        const p=s.players[0];p.pos=s.tiles.findIndex(t=>t.type==='신전');
        p.cash=75;p.symbols[2]=4;s.prices[2]=12;s.prices[5]=23;
        s.phase='temple';s.remaining=0;render();
      });
      const trades=page.locator('#turnPicker'),confirm=trades.locator(':scope > .primary');
      await temple();
      assert.equal(await page.locator('#buttons select').count(),0);
      await page.locator('[data-open=buySymbol]').tap();
      await trades.getByRole('button',{name:/동부 수/}).tap();
      assert.equal(await trades.locator('.symbol-count').innerText(),'1장');
      await trades.getByRole('button',{name:'수량 1장 늘리기'}).tap();
      assert.equal(await trades.locator('.symbol-amount').innerText(),'지불 46G');
      assert.equal(await trades.locator('.symbol-result').innerText(),'거래 후 마력 29G · 보유 2장');
      await trades.getByRole('button',{name:'최대 수량 선택'}).tap();
      assert.equal(await trades.locator('.symbol-count').innerText(),'3장');
      assert.equal(await trades.getByRole('button',{name:'수량 1장 늘리기'}).isDisabled(),true);
      const touch=await trades.evaluate(dialog=>[...dialog.querySelectorAll('button')].map(b=>b.getBoundingClientRect()).every(r=>r.width>=44&&r.height>=44));
      assert.equal(touch,true);
      const bounds=await confirm.boundingBox();
      assert.ok(bounds.y>=0&&bounds.y+bounds.height<=height);
      await page.keyboard.press('Escape');await trades.waitFor({state:'detached'});
      assert.deepEqual(await page.evaluate(()=>[s.players[0].cash,s.players[0].symbols[5]]),[75,0]);
      const opener=page.locator('[data-open=buySymbol]');
      assert.equal(await opener.evaluate(b=>b===document.activeElement),true);
      await opener.tap();await trades.getByRole('button',{name:/동부 수/}).tap();
      await trades.getByRole('button',{name:'최대 수량 선택'}).tap();
      await confirm.tap();
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.players[0].cash,s.players[0].symbols[5]]),['land',6,3]);
      await temple();await page.locator('[data-open=sellSymbol]').tap();
      await trades.getByRole('button',{name:'수량 1장 늘리기'}).tap();
      assert.equal(await trades.locator('.symbol-amount').innerText(),'수령 24G');
      await trades.getByRole('button',{name:'지도 보기',exact:true}).tap();
      await page.locator('#symbolMapReturn').tap();
      assert.equal(await trades.locator('.symbol-count').innerText(),'2장');
      await confirm.tap();
      assert.deepEqual(await page.evaluate(()=>[s.players[0].cash,s.players[0].symbols[2]]),[99,2]);
      await page.evaluate(()=>{
        s.phase='sell';s.debtor=0;s.debtResume='land';
        s.players[0].cash=-25;s.players[0].symbols[2]=4;s.prices[2]=10;render();
      });
      await page.locator('[data-open=liquidate]').tap();
      await trades.getByRole('button',{name:'최대 수량 선택'}).tap();
      assert.equal(await trades.locator('.symbol-result').innerText(),'거래 후 마력 5G · 보유 1장');
      await confirm.tap();
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.players[0].cash,s.players[0].symbols[2]]),['land',5,1]);
      const [firstSale,finalSale,debt]=await page.evaluate(()=>{
        const tiles=s.tiles.filter(t=>Number.isInteger(t.type)).slice(0,2);
        for(const tile of tiles){tile.owner=0;tile.unit={id:0,hp:40};}
        const [first,second]=tiles.map(tile=>C.debtSaleValue(s,tile));
        Object.assign(s,{phase:'sell',debtor:0,debtResume:'land'});
        s.players[0].cash=5-first-second;
        render();
        return [first,second,second-5];
      });
      assert.ok(firstSale>0);
      const sales=page.locator('#buttons button[data-action=sell]');
      const debtPreview=sales.filter({hasText:'매각 후 잔액 '+(-debt)+'G · 남은 부채 '+debt+'G'}).first();
      await debtPreview.tap();
      assert.equal(await page.evaluate(()=>s.players[0].cash),-debt);
      assert.ok(finalSale>debt);
      const finalPreview=sales.filter({hasText:'매각 후 잔액 5G'});
      await finalPreview.tap();
      assert.deepEqual(await page.evaluate(()=>[s.phase,s.players[0].cash]),['land',5]);
      await temple();
      await page.locator('[data-open=buySymbol]').tap();
      await page.evaluate(()=>{s.phase='land';});
      await confirm.tap();
      await trades.waitFor({state:'detached'});
      assert.equal(await page.evaluate(()=>s.players[0].cash),75);
      assert.deepEqual(errors,[]);
      console.log('ps2 '+width+'x'+height+': mobile symbol buy, sell, debt liquidation, focus and stale confirmation OK');
      await page.close();
    }
    const sagaPage=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const sagaUrl=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
    sagaUrl.searchParams.set('edition','saga');
    await sagaPage.route('https://**',r=>r.abort());
    await sagaPage.goto(sagaUrl.href);
    await sagaPage.selectOption('#bookChoice','sagaTicomunKill');
    await sagaPage.selectOption('#aiChoice','sagaTicomunChallenge');
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/티코문 · 처단/);
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/티코문 · 결투/);
    await sagaPage.selectOption('#bookChoice','sagaGottliebKill');
    await sagaPage.selectOption('#aiChoice','sagaGottliebSlaves');
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/고틀리프 · 섬멸/);
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/고틀리프 · 포로/);
    await sagaPage.selectOption('#bookChoice','sagaBorivalFire');
    await sagaPage.selectOption('#aiChoice','sagaZenethDragon');
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/보리발 · 화염/);
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/제네스 · 용의 눈/);
    await sagaPage.selectOption('#aiChoice','sagaRilaraRobbery');
    await sagaPage.selectOption('#bookChoice','sagaRilaraPlunder');
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/리라라 · 약탈/);
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/리라라 · 습격/);
    await sagaPage.selectOption('#bookChoice','sagaStarterWater');
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/수·풍 초기 북/);
    assert.equal(await sagaPage.locator('#aiChoice option[value=sagaStarterFire]').count(),1);
    await sagaPage.selectOption('#bookChoice','sagaImmediate');
    assert.match(await sagaPage.locator('#deckMatchNames').innerText(),/즉시·연속 주문 북/);
    assert.equal(await sagaPage.locator('#aiChoice option[value=sagaAffinity]').count(),1);
    await sagaPage.selectOption('#mapChoice','saga-original-eveningstar');
    assert.match(await sagaPage.locator('#stagePreview figcaption').innerText(),/42칸 · 3지역 · 요새 3곳/);
    const fourAreas=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try{
      await fourAreas.route('https://**',r=>r.abort());
      await fourAreas.goto(sagaUrl.href);
      await fourAreas.selectOption('#humans','1');
      await fourAreas.selectOption('#mapChoice','saga-original-four-beacons');
      assert.match(await fourAreas.locator('#stagePreview figcaption').innerText(),/56칸 · 4지역 · 요새 4곳/);
      await fourAreas.locator('#config .match-start .primary').tap();
      await fourAreas.evaluate(()=>{
        const spell=C.cards.findIndex(c=>!c.unlisted&&c.effect==='manna');
        s.players[0].hand=[spell];
        render();
      });
      await fourAreas.locator('#matchActionsToggle[aria-expanded=false]').waitFor();
      await fourAreas.locator('#mapViews summary').tap();
      await fourAreas.locator('#mapViews [data-zoom="1"]').tap();
      const portal=fourAreas.getByRole('button',{name:/^11번 전송진/});
      assert.equal(await portal.locator('.tile-compact').innerText(),'11');
      assert.equal(await portal.locator('.tile-name').isVisible(),false);
      await portal.tap();
      assert.match(await fourAreas.locator('#center').innerText(),/1지역.*전송진.*43번/s);
      await fourAreas.locator('#mapRoll').tap({trial:true});
      await fourAreas.locator('#mapViews summary').tap();
      await fourAreas.locator('#mapViews [data-zoom="2.8"]').tap();
      assert.match(await portal.locator('.tile-name').innerText(),/11 · 전송진/);
      assert.equal(await portal.locator('.tile-compact').isVisible(),false);
      await fourAreas.setViewportSize({width:844,height:390});
      await fourAreas.locator('#mapViews summary').tap();
      assert.equal(await fourAreas.locator('#matchActionsToggle').isVisible(),false);
      await fourAreas.locator('#mapViews [data-zoom="1"]').tap();
      assert.equal(await portal.locator('.tile-compact').isVisible(),true);
    }finally{await fourAreas.close();}
    await sagaPage.selectOption('#mapChoice','saga-original-crosswind');
    assert.match(await sagaPage.locator('#stagePreview figcaption').innerText(),/32칸 · 2지역 · 요새 3곳/);
    await sagaPage.locator('#config .match-start .primary').tap();
    assert.equal(await sagaPage.locator('#map .tile').count(),32);
    await sagaPage.locator('#mapViews summary').tap();
    await sagaPage.locator('#mapViews [data-zoom="1"]').tap();
    await sagaPage.getByRole('button',{name:/^8번 강제 전송진/}).tap();
    assert.match(await sagaPage.locator('#center').innerText(),/1지역.*강제 전송진.*통과하거나 멈추면 19번으로 이동/s);
    await sagaPage.evaluate(()=>{
      s.phase='fork';s.remaining=2;s.visited=[];
      Object.assign(s.players[0],{pos:6,previous:5});inspect=-1;render();
    });
    await sagaPage.locator('#matchActionsToggle[aria-expanded=false]').tap();
    // The choices are numbered from one, and the arrows on the board carry the same numbers.
    const ways=await sagaPage.evaluate(()=>[[...document.querySelectorAll('.route-option strong')].map(b=>b.textContent),[...document.querySelectorAll('.route-arrow')].map(b=>b.textContent+'번 방향')]);
    assert.ok(ways[0].length);assert.deepEqual(ways[0],ways[0].map((_,i)=>i+1+'번 방향'));assert.deepEqual(ways[1],ways[0]);
    await sagaPage.locator('.route-option[data-to="8"]').tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.players[0].pos,s.remaining,s.phase]),[18,1,'fork']);
    await sagaPage.locator('#game:not([inert])').waitFor();
    await sagaPage.evaluate(()=>{
      s=C.start(2,2,5000,'saga-original-crosswind');pending=false;inspect=-1;
      const p=s.players[0];p.pos=1;p.cash=1000;
      p.hand=[C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='minotaur')];
      s.phase='land';render();
    });
    const summon=sagaPage.locator('#buttons [data-action=summon]');
    assert.match(await summon.innerText(),/모프 → 화/);
    await summon.tap();
    assert.equal(await sagaPage.evaluate(()=>s.tiles[1].type),0);
    await sagaPage.evaluate(()=>{
      s=C.start(2,2,5000,'saga-original-crosswind');pending=false;inspect=-1;
      const id=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name),p=s.players[0];
      Object.assign(p,{pos:10,previous:9,hand:[id('goblin'),id('goblin')],book:[id('minotaur')]});
      s.phase='fork';s.remaining=1;render();
    });
    await sagaPage.locator('#matchActionsToggle[aria-expanded=false]').tap();
    const fountain=sagaPage.locator('.route-option[data-to="12"]');
    assert.match(await fountain.innerText(),/분수.*손패 교체/);
    await fountain.tap();
    await sagaPage.locator('#game:not([inert])').waitFor();
    assert.match(await sagaPage.locator('#center').innerText(),/분수 · 손패 2장 교체 · 1장 뽑음/);
    assert.deepEqual(await sagaPage.evaluate(()=>s.players[0].hand.map(id=>C.combo.key(C.cards[id]))),['minotaur']);
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      s=C.start(2,2,5000,'saga-original-crosswind');
      const card=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
      s.players[0].cash=500;s.players[0].hand=['zap','holyword8'].map(card);
      Object.assign(s.tiles[1],{owner:1,unit:{id:card('goblin'),hp:30}});
      render();
    });
    await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('[data-open=cast]').tap();
    const sagaPicker=sagaPage.locator('#turnPicker');
    await sagaPicker.locator('.turn-picker-card').filter({hasText:await sagaPage.evaluate(()=>C.cards.find(c=>!c.unlisted&&C.combo.key(c)==='zap').name)}).tap();
    assert.match(await sagaPicker.locator('.turn-picker-detail').innerText(),/이 차례에 주문을 더 쓸 수 있습니다/);
    await sagaPicker.locator('.primary').tap();
    await sagaPage.locator('.pick-banner [data-pick=list]').tap();
    await sagaPage.locator('#buttons [data-action=targetLand]').tap();
    await sagaPage.waitForFunction(()=>document.getElementById('hint').textContent.includes('연속 주문 사용 가능'));
    assert.deepEqual(await sagaPage.evaluate(()=>[s.phase,s.turn,s.tiles[1].unit.hp]),['spell',0,20]);
    await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons [data-action=cast]').tap();
    await sagaPage.locator('#buttons [data-action=targetPlayer]').first().tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.phase,s.turn,s.players[0].word]),['roll',0,8]);
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      s=C.start(2,2,5000,'saga-original-crosswind');
      const card=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
      s.players[0].cash=500;s.players[0].hand=Array(5).fill(card('goblin')).concat(card('windofhope'));
      s.players[0].book=[];
      render();
    });
    await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons button[data-action=cast]').tap();
    // Over the limit the card is discarded from the hand itself: a tap lifts it and the bar above discards it.
    await sagaPage.locator('#handPeek.discarding .peek-card').first().tap();
    await sagaPage.locator('.discard-bar [data-discard=confirm]').tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.phase,s.players[0].hand.length,s.players[0].book.length]),['roll',6,48]);
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      const card=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
      s.phase='spell';s.players[0].hand=[card('gift')];
      s.players[1].hand=Array(6).fill(card('goblin'));
      render();
    });
    await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons [data-action=cast]').tap();
    await sagaPage.locator('#buttons [data-action=targetPlayer]').nth(1).tap();
    await sagaPage.getByRole('button',{name:'셉터 2 · 내 차례 확인'}).tap();
    // Over the limit the card is discarded from the hand itself: a tap lifts it and the bar above discards it.
    await sagaPage.locator('#handPeek.discarding .peek-card').first().tap();
    await sagaPage.locator('.discard-bar [data-discard=confirm]').tap();
    await sagaPage.getByRole('button',{name:'셉터 1 · 내 차례 확인'}).tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.phase,s.turn,s.players[1].hand.length]),['roll',0,6]);
    const immediateTile=await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      const unit=C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='barbarian');
      const tile=s.tiles.findIndex(t=>typeof t.type==='number');
      s.phase='land';s.players[0].pos=tile;s.players[0].hand=[unit];
      s.players[0].cash=C.cards[unit].cost+s.tiles[tile].base;
      render();
      return tile;
    });
    await sagaPage.locator('#buttons [data-action=summon]').tap();
    await sagaPage.waitForFunction(()=>document.getElementById('hint').textContent.includes('즉시 능력'));
    assert.equal(await sagaPage.locator('#buttons [data-open=exchange],#buttons [data-action=exchange]').count(),0);
    await sagaPage.locator('#buttons [data-action=level]').tap();
    assert.equal(await sagaPage.evaluate(tile=>s.tiles[tile].level,immediateTile),2);
    assert.equal(await sagaPage.evaluate(()=>s.immediateAt),undefined);
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
      const unit=C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='creepingflame');
      Object.assign(s.tiles[2],{type:2,owner:0,unit:{id:unit,hp:50}});
      Object.assign(s.tiles[3],{type:0,owner:-1,unit:null});
      s.turn=0;s.phase='land';s.visited=[2,3];
      Object.assign(s.players[0],{cash:90,pos:3,hand:[]});
      inspect=-1;render();
    });
    await sagaPage.locator('#buttons [data-action=ability]').tap();
    const target=sagaPage.locator('#map .tile.targetable[aria-label^="4번 "]');
    assert.match(await target.getAttribute('aria-label'),/이동할 영지/);
    await target.locator('.pawn-action[data-seat="0"]').tap();
    await sagaPage.locator('#center .primary').tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.tiles[2].owner,C.combo.key(C.cards[s.tiles[3].unit.id])]),[-1,'creepingflame']);
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
      s.turn=0;s.phase='spell';
      s.players[0].hand=[C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='toughsong')];
      s.players[0].cash=400;render();
    });
    if(!await sagaPage.locator('#buttons [data-action=cast]').isVisible())await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons [data-action=cast]').tap();
    await sagaPage.locator('#buttons [data-action=targetPlayer]').nth(1).tap();
    assert.equal(await sagaPage.evaluate(()=>s.players[1].status),'toughsong');
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
      const id=n=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===n);
      s.turn=0;s.phase='spell';s.players[0].hand=[id('capture')];s.players[0].cash=500;
      s.players[1].hand=['goblin','mace','longsword','magicbolt'].map(id);render();
    });
    if(!await sagaPage.locator('#buttons [data-action=cast]').isVisible())await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons [data-action=cast]').tap();
    await sagaPage.locator('#buttons [data-action=targetPlayer]').tap();
    await sagaPage.locator('#buttons [data-open=stealCard]').tap();
    assert.equal(await sagaPage.locator('#turnPicker .turn-picker-card').count(),2);
    await sagaPage.locator('#turnPicker .turn-picker-card').first().tap();
    await sagaPage.locator('#turnPicker .primary').tap();
    assert.deepEqual(await sagaPage.evaluate(()=>s.players[0].hand.map(id=>C.combo.key(C.cards[id]))),['mace']);
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
      const unit=C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='hellpyron');
      Object.assign(s.tiles[3],{type:0,owner:0,unit:{id:unit,hp:60}});
      Object.assign(s,{turn:0,phase:'land',visited:[3],destroyedCount:3});
      Object.assign(s.players[0],{cash:500,pos:3,hand:[]});render();
    });
    if(!await sagaPage.locator('#buttons [data-action=ability]').isVisible())await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons [data-action=ability]').tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.players[0].cash,s.destroyedCount]),[620,0]);
    console.log('saga 844x390: Hell Pyron territory command pays 150G for 30G and resets defeats');
    await sagaPage.evaluate(()=>{
      cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
      const id=n=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===n);
      Object.assign(s.tiles[3],{type:1,owner:0,unit:{id:id('lamia'),hp:40}});
      Object.assign(s.tiles[4],{type:0,owner:1,unit:{id:id('goblin'),hp:30}});
      Object.assign(s,{turn:0,phase:'land',visited:[3]});
      Object.assign(s.players[0],{cash:500,pos:3,hand:[]});render();
    });
    if(!await sagaPage.locator('#buttons [data-action=ability]').isVisible())await sagaPage.locator('#matchActionsToggle').tap();
    await sagaPage.locator('#buttons [data-action=ability]').tap();
    await sagaPage.locator('.pick-banner [data-pick=list]').tap();
    await sagaPage.locator('#buttons [data-action=abilityLand]').filter({hasText:'5번'}).tap();
    assert.deepEqual(await sagaPage.evaluate(()=>[s.players[0].cash,s.tiles[4].unit.st]),[460,0]);
    console.log('saga 844x390: Lamia weakens a chosen creature by touch');
    console.log('saga 844x390: Doublecast, book redraw, Gift hand privacy, Immediate and occupied target touch OK');
    console.log('saga 844x390: two-area board, mandatory portal, morph summon and Fountain redraw by touch OK');
    await sagaPage.close();
    const trapPage=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    const trapUrl=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
    trapUrl.searchParams.set('edition','revolt');
    await trapPage.route('https://**',r=>r.abort());
    await trapPage.goto(trapUrl.href);
    await trapPage.selectOption('#mapChoice','revolt-original-trapway');
    await trapPage.locator('#config .match-start .primary').tap();
    assert.equal(await trapPage.locator('#map .tile').count(),19);
    await trapPage.evaluate(()=>{
      Object.assign(s.players[0],{pos:2,previous:1,cash:303});
      Object.assign(s,{phase:'fork',die:6,rollSum:6,remaining:1});
      render();
    });
    await trapPage.locator('#matchActionsToggle[aria-expanded=false]').tap();
    const trapRoute=trapPage.locator('.route-option[data-to="17"]');
    assert.match(await trapRoute.innerText(),/트랩 −60G/);
    await trapRoute.tap();
    await trapPage.locator('#game:not([inert])').waitFor();
    assert.match(await trapPage.locator('#center').innerText(),/마력 트랩 −60G · 이 칸 적립 60G/);
    assert.equal(await trapPage.getByRole('button',{name:/^17번 마력 트랩 · 적립 60G/}).count(),1);
    assert.deepEqual(await trapPage.evaluate(()=>[s.players[0].cash,s.tiles[16].trapMagic]),[243,60]);
    console.log('revolt 844x390: trap path loss, post-move notice and tile pot balance by touch OK');
    await trapPage.close();
    for(const [width,height] of [[320,568],[844,390]]){
      const towerPage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await towerPage.route('https://**',r=>r.abort());
      await towerPage.goto(trapUrl.href);
      await towerPage.selectOption('#mapChoice','revolt-original-watchpost');
      await towerPage.locator('#config .match-start .primary').tap();
      await towerPage.evaluate(()=>{
        const goblin=C.cards.findIndex(c=>C.combo.key(c)==='goblin'&&!c.catalogOnly);
        Object.assign(s,{phase:'fork',die:1,rollSum:1,remaining:1});
        Object.assign(s.players[0],{pos:17,previous:16,cash:600,hand:[goblin]});
        render();
      });
      await towerPage.locator('#matchActionsToggle[aria-expanded=false]').tap();
      const towerRoute=towerPage.locator('.route-option[data-to="19"]');
      assert.match(await towerRoute.innerText(),/사령탑.*원격 소환/);
      await towerRoute.tap();
      await towerPage.locator('[data-action=towerAim]').tap();
      assert.match(await towerPage.locator('#center').innerText(),/목표 영지를 터치/);
      await towerPage.locator('#map .tile').nth(8).tap();
      await towerPage.locator('#handPeek .peek-card.ready').first().tap();
      assert.match(await towerPage.locator('#center').innerText(),/9번 영지/);
      assert.ok(await towerPage.locator('#map .tile').nth(8).evaluate(tile=>tile.classList.contains('chosen')));
      await towerPage.locator('#detail').getByRole('button',{name:'크리처 소환'}).tap();
      assert.deepEqual(await towerPage.evaluate(()=>[s.players[0].pos,s.tiles[8].owner,s.tiles[8].unit.fatigued]),[18,0,true]);
      console.log('revolt '+width+'x'+height+': tower route, highlighted target, and illustrated hand summon by touch OK');
      await towerPage.close();
    }
    for(const [width,height] of [[320,568],[844,390]]){
      const switchPage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await switchPage.route('https://**',r=>r.abort());
      await switchPage.goto(trapUrl.href);
      await switchPage.selectOption('#mapChoice','revolt-original-switchyard');
      await switchPage.locator('#config .match-start .primary').tap();
      await switchPage.evaluate(()=>{
        Object.assign(s,{phase:'fork',die:1,rollSum:1,remaining:1});
        Object.assign(s.players[0],{pos:0,previous:15,dir:1});
        render();
      });
      await switchPage.locator('#matchActionsToggle[aria-expanded=false]').tap();
      const route=switchPage.locator('.route-option[data-to="2"]');
      assert.match(await route.innerText(),/분기 스위치.*3번/);
      await route.tap();
      assert.match(await switchPage.locator('#center').innerText(),/분기 스위치.*변경/);
      assert.match(await switchPage.locator('[data-action=switchFlip]').innerText(),/17번/);
      await switchPage.locator('[data-action=switchFlip]').tap();
      assert.equal(await switchPage.getByRole('button',{name:/^2번 분기 스위치 · 17번 방향 · 4라운드/}).count(),1);
      assert.equal(await switchPage.getByRole('button',{name:/^8번 분기 스위치 · 21번 방향 · 4라운드/}).count(),1);
      assert.equal(await switchPage.evaluate(()=>s.phase),'land');
      console.log('revolt '+width+'x'+height+': switch preview, manual flip and synchronized route signs by touch OK');
      await switchPage.close();
    }
    for(const [width,height] of [[320,568],[844,390]]){
      const gemPage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await gemPage.route('https://**',r=>r.abort());
      await gemPage.goto(trapUrl.href);
      await gemPage.selectOption('#mapChoice','revolt-original-gem-route');
      await gemPage.locator('#config .match-start .primary').tap();
      await gemPage.evaluate(()=>{
        Object.assign(s,{phase:'fork',die:2,rollSum:2,remaining:2});
        Object.assign(s.players[0],{pos:8,previous:7,cash:600});
        s.prices[0]=55;s.players[1].symbols[0]=2;
        render();
      });
      await gemPage.locator('#matchActionsToggle[aria-expanded=false]').tap();
      const route=gemPage.locator('.route-option[data-to="10"]');
      assert.match(await route.innerText(),/속성석 거래 후 1칸/);
      await route.tap();
      await gemPage.locator('[data-open=stealGem]').tap();
      const trade=gemPage.locator('#turnPicker[open]');
      await trade.getByRole('button',{name:'최대 수량 선택'}).tap();
      assert.match(await trade.locator('.symbol-amount').innerText(),/지불 164G · 상대 수령 110G/);
      assert.match(await trade.locator('.symbol-result').innerText(),/거래 후 마력 436G · 보유 2개 · 시세 55G/);
      await trade.getByRole('button',{name:'상대 보유분 매입 확정'}).tap();
      assert.deepEqual(await gemPage.evaluate(()=>[s.players[0].pos,s.players[0].cash,s.players[0].symbols[0],s.players[1].symbols[0]]),[10,436,2,0]);
      console.log('revolt '+width+'x'+height+': gem store pause, trade quote, opponent payout and resume by touch OK');
      await gemPage.close();
    }
    for(const [width,height] of [[320,568],[844,390]]){
      const circlePage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await circlePage.route('https://**',r=>r.abort());
      await circlePage.goto(trapUrl.href);
      await circlePage.selectOption('#mapChoice','revolt-original-circle-court');
      await circlePage.locator('#config .match-start .primary').tap();
      await circlePage.evaluate(()=>{
        const id=name=>C.cards.findIndex(c=>!c.catalogOnly&&!c.unlisted&&C.combo.key(c)===name);
        Object.assign(s,{phase:'fork',die:1,rollSum:1,remaining:1,circlePools:[[id('manna')],[id('magicbolt')]]});
        Object.assign(s.players[0],{pos:2,previous:1,cash:600});
        render();
      });
      await circlePage.locator('#matchActionsToggle[aria-expanded=false]').tap();
      const route=circlePage.locator('.route-option[data-to="20"]');
      assert.match(await route.innerText(),/마법진.*무료/);
      await route.tap();
      await circlePage.locator('[data-open=circleCast]').tap();
      const picker=circlePage.locator('#turnPicker[open]');
      assert.deepEqual(await picker.locator('.turn-picker-card .card-cost').allTextContents(),['0G','0G']);
      await picker.locator('.turn-picker-card').first().tap();
      await picker.getByRole('button',{name:'마법진 주문 확정'}).tap();
      assert.deepEqual(await circlePage.evaluate(()=>[s.phase,s.players[0].pos,s.players[0].cash]),['land',19,650]);
      assert.equal(await circlePage.locator('#mapRoll').isHidden(),true);
      console.log('revolt '+width+'x'+height+': Spell Circle illustrated free choice and post-movement resume by touch OK');
      await circlePage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
        s=C.start(2,2,5000,'revolt-original-circle-court');
        const id=name=>C.cards.findIndex(c=>!c.catalogOnly&&!c.unlisted&&C.combo.key(c)===name);
        Object.assign(s.players[0],{pos:2,hand:['goblin','shininggeyser','magicbolt'].map(id),cash:180});
        Object.assign(s.tiles[2],{owner:0,unit:{id:id('fighter'),hp:40}});
        Object.assign(s.tiles[3],{owner:1,unit:{id:id('fighter'),hp:40}});
        render();
      });
      await circlePage.locator('#matchActionsToggle[aria-expanded=false]').tap();
      await circlePage.locator('[data-open=cast]').tap();
      await picker.locator('.turn-picker-card').first().tap();
      await picker.locator('.primary').tap();
      await circlePage.locator('[data-open=sacrifice]').tap();
      await picker.locator('.turn-picker-card').nth(1).tap();
      await picker.locator('.primary').tap();
      const target=circlePage.getByRole('button',{name:/^4번 .* 대상 영지$/});
      await target.waitFor();
      assert.equal(await circlePage.locator('#matchActionsToggle').getAttribute('aria-expanded'),'false');
      await target.tap();
      assert.match(await circlePage.locator('#center').innerText(),/예상 HP 40 → 0 · 격파/);
      await circlePage.locator('#center button.primary').tap();
      await circlePage.waitForFunction(()=>s.mapEffect?.label==='−40 HP · 격파');
      assert.deepEqual(await circlePage.evaluate(()=>[s.tiles[2].unit.hp,s.tiles[3].owner,s.players[0].cash]),[40,-1,80]);
      console.log('revolt '+width+'x'+height+': Shining Geyser synthesis, visible tile and damage preview by touch OK');
      await circlePage.close();
    }
    for(const [width,height] of [[320,568],[844,390]]){
      const evoPage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await evoPage.route('https://**',r=>r.abort());
      await evoPage.goto(trapUrl.href);
      await evoPage.selectOption('#count','2');
      await evoPage.selectOption('#humans','2');
      // The edition's story collection hides cards not owned: own every card for this book-editor check.
      await evoPage.evaluate(()=>{if(typeof editionProfile==='object'&&editionProfile)saveEditionProfile({...editionProfile,cards:Object.fromEntries(C.cards.flatMap(c=>c?.catalog&&C.combo.key(c)?[[C.combo.key(c),4]]:[]))});});
      await evoPage.locator('#editor summary').first().tap();
      const ordinary=await evoPage.evaluate(()=>C.cards[C.presets.intro[0]].name);
      await evoPage.locator('#cardSearch').fill(ordinary);
      const quantity=evoPage.getByLabel(ordinary+' 수량',{exact:true});
      const prior=Number(await quantity.inputValue());
      assert.ok(prior>0);
      await quantity.selectOption(String(prior-1));
      const workshop=evoPage.locator('.evo-workshop');
      await workshop.locator('summary').tap();
      await workshop.getByLabel('성장 파츠',{exact:true}).selectOption('stUp');
      await workshop.getByRole('button',{name:'성장 파츠 적용'}).tap();
      assert.match(await workshop.locator('.evo-stats').innerText(),/AGE 0 · SP 1 · ST 30 · HP 30 · 10G/);
      assert.equal(await workshop.getByLabel('능력 파츠',{exact:true}).locator('option:not([disabled])').count(),1);
      await workshop.getByRole('button',{name:'북에 넣기'}).tap();
      await evoPage.evaluate(()=>{
        evoProfile.recipes[1]=Array.from({length:3}).reduce(C.evo.won,C.evo.fresh());
        renderEvoEditor();
      });
      await workshop.getByRole('button',{name:'드래곤 2',exact:true}).tap();
      await workshop.getByLabel('능력 파츠',{exact:true}).selectOption('33');
      await workshop.getByRole('button',{name:'능력 파츠 적용'}).tap();
      assert.deepEqual(await evoPage.evaluate(()=>evoProfile.recipes[1].abilities),[33]);
      await evoPage.locator('#storeBook').tap();
      await evoPage.reload();
      assert.ok(await evoPage.evaluate(()=>customBook.length===50&&C.cards[customBook.find(id=>C.cards[id]?.evo)].st===30));
      await evoPage.selectOption('#bookChoice','custom');
      await evoPage.selectOption('#count','2');await evoPage.selectOption('#humans','2');
      await evoPage.selectOption('#mapChoice','revolt-original-gem-route');
      await evoPage.locator('#config .match-start .primary').tap();
      await evoPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
        const dragon=s.players[0].template.find(id=>C.cards[id]?.evo);
        s.phase='land';s.players[0].pos=3;s.players[0].hand=[dragon];
        render();
      });
      await evoPage.locator('[data-action=summon]').tap();
      assert.equal(await evoPage.evaluate(()=>C.cards[s.tiles[3].unit.id].st),30);
      await evoPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
        Object.assign(s,{phase:'land',roundLimit:20,round:20,turn:1});
        s.players[0].cash=4000;s.players[1].cash=300;s.players[1].pos=0;render();
      });
      await evoPage.locator('[data-action=pass]').tap();
      assert.match(await evoPage.locator('#buttons').innerText(),/에보 드래곤 1 · AGE \+1 · SP \+5/);
      await evoPage.reload();
      await evoPage.locator('#resume').tap();
      assert.deepEqual(await evoPage.evaluate(()=>[evoProfile.recipes[0].age,evoProfile.recipes[0].sp,evoProfile.rewarded.length]),[1,6,1]);
      assert.equal(await evoPage.evaluate(()=>C.cards[customBook.find(id=>C.cards[id]?.evo)].evoAge),1);
      assert.ok(await evoPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await evoPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
        const book=C.presets.intro.slice();
        book.splice(-2,2,C.evo.encode(C.evo.fresh(),0),C.evo.encode(C.evo.fresh(),1));
        s=C.start(4,4,5000,'revolt-original-gem-route',book,book,0,'teams');
        C.setOpeningBook(s,2,book);
        s.phase='land';s.turn=2;s.players[2].cash=s.tiles[3].base;
        Object.assign(s.tiles[3],{owner:0,unit:{id:book.at(-1),hp:30}});
        render();
      });
      assert.match(await evoPage.locator('#hint').innerText(),/동맹 한도로 에보 2장/);
      await evoPage.locator('#buttons [data-action=level]').tap();
      assert.deepEqual(await evoPage.evaluate(()=>[s.tiles[3].owner,s.tiles[3].level,s.tiles[3].unit.fatigued]),[0,2,true]);
      await evoPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;
        s.phase='spell';s.turn=2;s.players[2].cash=100;
        const card=name=>C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)===name);
        Object.assign(s.tiles[3],{owner:0,unit:{id:C.evo.encode(evoProfile.recipes[1],1),hp:30}});
        Object.assign(s.tiles[5],{owner:1,unit:{id:card('fate'),hp:25}});
        render();
      });
      await evoPage.locator('#matchActionsToggle').tap();
      await evoPage.locator('#buttons button[data-action=secretArt]').tap();
      await evoPage.locator('#map .tile.targetable').tap();
      if(await evoPage.evaluate(()=>s.phase==='secretTarget')){
        await evoPage.getByRole('button',{name:'6번 · 대상 영지 확정'}).tap();
      }
      assert.deepEqual(await evoPage.evaluate(()=>[s.phase,s.tiles[5].unit.hp,s.players[2].cash,s.tiles[3].unit.fatigued]),['roll',15,80,true]);
      await evoPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);pending=false;inspect=-1;
        s.phase='spell';s.players[2].cash=100;
        s.players[2].hand=[C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='darkworld')];
        render();
      });
      await evoPage.locator('#matchActionsToggle').tap();
      await evoPage.locator('#buttons button[data-action=cast]').tap();
      const worldChip=evoPage.locator('#center .chain-notice').filter({hasText:'다크 월드 · 6라운드'});
      await worldChip.waitFor();
      assert.match(await worldChip.getAttribute('aria-label'),/크리처는 주문·비술의 대상/);
      assert.equal(await evoPage.evaluate(()=>C.combo.activeWorld(s)),'darkworld');
      console.log('revolt '+width+'x'+height+': world curse with turn counter on map OK');
      console.log('revolt '+width+'x'+height+': Secret Art selected before roll with mobile map target OK');
      console.log('revolt '+width+'x'+height+': Evo training, 50-card book, summon, save one-time victory reward, alliance limit and allied land upgrade by touch OK');
      await evoPage.close();
    }
    for(const [width,height] of [[320,568],[844,390]]){
      const handheldPage=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      await handheldPage.route('https://**',r=>r.abort());
      const url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html'));
      url.searchParams.set('edition','3ds');
      await handheldPage.goto(url.href);
      assert.equal(await handheldPage.locator('#editionChoice').inputValue(),'3ds');
      await handheldPage.getByText('판본 자료',{exact:true}).tap();
      await handheldPage.getByText('원작 지도 수치 · 41개',{exact:true}).tap();
      const archive=handheldPage.getByLabel('2012 지도 자료');
      assert.equal(await archive.locator('option').count(),41);
      assert.match(await archive.locator('..').innerText(),/최대 주사위 6.*목표 6000G/);
      await handheldPage.getByText('판본 자료',{exact:true}).tap();
      await handheldPage.selectOption('#mapChoice','3ds-original-bend');
      await handheldPage.locator('#config .match-start .primary').tap();
      assert.equal(await handheldPage.locator('#map .tile').count(),20);
      assert.match(await handheldPage.locator('#round').innerText(),/6000G/);
      await handheldPage.locator('#mapRoll').tap();
      await handheldPage.locator('#game:not([inert])').waitFor();
      assert.equal(await handheldPage.evaluate(()=>s.mapEffect.faces.length),1);
      assert.ok(await handheldPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await handheldPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const id=name=>C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&C.combo.key(c)===name);
        s=C.start(2,2,6000,'3ds-original-bend');s.phase='attack';s.players[0].pos=3;
        s.players[0].hand=[id('powercrown'),id('battleaxe')];s.players[1].hand=[id('countershield'),id('battleaxe')];
        s.battle={at:3,inv:id('minotaur'),atkItem:null,defItem:null};
        Object.assign(s.tiles[3],{type:1,owner:1,unit:{id:id('minotaur'),hp:40}});
        pending=false;render();
      });
      for(const seat of [0,1]){
        if(seat)await handheldPage.getByRole('button',{name:'내 차례 확인'}).tap();
        await handheldPage.locator('[data-kind=equip] button').tap();
        const picker=handheldPage.locator('#turnPicker');
        await picker.locator('.turn-picker-card').first().tap();
        await picker.locator('.primary').tap();
      }
      await handheldPage.locator('.battle-log summary').tap();
      assert.match(await handheldPage.locator('.battle-log').innerText(),/설욕.*그레이트 포실/);
      assert.match(await handheldPage.locator('.battle-outcome').innerText(),/수비 성공/);
      assert.ok(await handheldPage.evaluate(()=>s.battle.noToll&&s.battle.strikes[0].effect==='reflect'));
      await handheldPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const id=name=>C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&C.combo.key(c)===name);
        s=C.start(2,2,6000,'3ds-original-bend');s.phase='land';
        Object.assign(s.tiles[8],{owner:0,unit:{id:id('metalbug'),hp:40}});
        Object.assign(s.tiles[3],{owner:1,unit:{id:id('minotaur'),hp:39}});
        pending=false;render();
      });
      await handheldPage.locator('[data-action=ability]').tap();
      await handheldPage.locator('.pick-banner [data-pick=list]').tap();
      await handheldPage.locator('[data-action=abilityLand]').tap();
      assert.deepEqual(await handheldPage.evaluate(()=>[s.tiles[8].owner,s.tiles[3].owner]),[-1,-1]);
      await handheldPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const id=C.cards.findIndex(c=>!c.unlisted&&C.combo.key(c)==='minotaur');
        s=C.start(4,4,6000,'3ds-original-bend',undefined,undefined,0,'teams');
        s.phase='land';s.players[0].pos=8;s.players[0].cash=s.tiles[8].base;
        Object.assign(s.tiles[8],{owner:2,unit:{id,hp:40}});
        pending=false;render();
      });
      await handheldPage.locator('#buttons [data-action=level]').tap();
      assert.deepEqual(await handheldPage.evaluate(()=>[s.tiles[8].owner,s.tiles[8].level,s.players[0].cash]),[2,2,0]);
      await handheldPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const id=name=>C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&C.combo.key(c)===name);
        s=C.start(2,2,6000,'3ds-original-bend');s.phase='land';
        Object.assign(s.tiles[8],{owner:0,unit:{id:id('sleipnir'),hp:40}});
        Object.assign(s.tiles[7],{type:0,owner:0,unit:{id:id('minotaur'),hp:40}});
        Object.assign(s.tiles[5],{type:1,owner:1,unit:{id:id('goblin'),hp:30}});
        pending=false;render();
      });
      await handheldPage.locator('#buttons [data-action=ability]').tap();
      await handheldPage.locator('#map .tile').nth(7).tap();
      await handheldPage.locator('#center').getByRole('button',{name:'8번 · 대상 영지 확정'}).tap();
      await handheldPage.locator('#map .tile').nth(5).tap();
      await handheldPage.locator('#center').getByRole('button',{name:'6번 · 이동할 영지 확정'}).tap();
      await handheldPage.locator('[data-action=bare]').tap();
      await handheldPage.getByRole('button',{name:'내 차례 확인'}).tap();
      await handheldPage.locator('[data-action=bare]').tap();
      await handheldPage.getByRole('button',{name:'내 차례 확인'}).tap();
      assert.match(await handheldPage.locator('.battle-outcome').innerText(),/침략 승리/);
      await handheldPage.locator('[data-action=continue]').tap();
      assert.deepEqual(await handheldPage.evaluate(()=>[s.phase,s.turn,s.tiles[5].owner,s.players[0].cash]),['spell',1,0,140]);
      await handheldPage.evaluate(()=>{
        cancelMapEffect();stopWalk();clearTimeout(timer);
        const id=name=>C.cards.findIndex(c=>!c.unlisted&&!c.catalogOnly&&C.combo.key(c)===name);
        s=C.start(2,2,6000,'3ds-original-bend');s.phase='attack';s.players[0].pos=3;
        s.players[0].hand=[];s.players[1].hand=[id('holygrail')];s.players[1].cash=100;
        s.battle={at:3,inv:id('minotaur'),atkItem:null,defItem:null};
        Object.assign(s.tiles[3],{type:1,owner:1,unit:{id:id('minotaur'),hp:40}});
        pending=false;render();
      });
      await handheldPage.locator('[data-action=bare]').tap();
      await handheldPage.getByRole('button',{name:'내 차례 확인'}).tap();
      await handheldPage.locator('[data-action=equip]').tap();
      await handheldPage.getByRole('button',{name:'내 차례 확인'}).tap();
      await handheldPage.locator('.battle-log summary').tap();
      assert.match(await handheldPage.locator('.battle-log').innerText(),/피해 무효.*마력 −120G/);
      await handheldPage.locator('[data-action=continue]').tap();
      assert.deepEqual(await handheldPage.evaluate(()=>[s.phase,C.actor(s)]),['sell',1]);
      console.log('3ds 2012 '+width+'x'+height+': independent edition, 41-map archive, single die, Power Crown, Metal Bug, allied land upgrade Sleipnir invasion and Holy Grail debt by touch OK');
      await handheldPage.close();
    }
    const archerPage=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    await archerPage.route('https://**',r=>r.abort());
    await archerPage.goto(pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href);
    const archer=await archerPage.evaluate(()=>{
      const id=C.cards.findIndex(c=>C.combo.key(c)==='archer');
      // A fresh guest is dealt a starter; Archer is won here so its catalog entry is shown.
      if(typeof ps2Profile==='object'&&ps2Profile)ps2Profile.cards={...ps2Profile.cards,archer:1};
      return {id,name:C.cards[id].name};
    });
    await archerPage.locator('#editor summary').tap();
    await archerPage.selectOption('#cardScope','usable');
    await archerPage.locator('#cardSearch').fill(archer.name);
    await archerPage.locator('.catalog-open').getByText(archer.name,{exact:true}).tap();
    const archerDetail=await archerPage.locator('#catalogAbility').evaluate(p=>p.firstChild.textContent);
    assert.match(archerDetail,/영지 능력 30G.*적 크리처.*10 피해/);
    await archerPage.locator('#closeCard').tap();
    await archerPage.locator('#editor summary').tap();
    await archerPage.locator('#config .match-start .primary').tap();
    await archerPage.evaluate(id=>{
      s=C.start(2,2,5000,'classic');pending=false;
      const goblin=C.cards.findIndex(c=>C.combo.key(c)==='goblin');
      s.phase='land';s.players[0].pos=0;s.players[0].cash=1000;
      Object.assign(s.tiles[1],{owner:0,type:3,unit:{id,hp:C.cards[id].hp}});
      Object.assign(s.tiles[2],{owner:1,type:3,unit:{id:goblin,hp:30}});
      render();
    },archer.id);
    const ability=archerPage.locator('[data-action=ability]');
    assert.equal(await ability.locator('.decision-preview').innerText(),archerDetail);
    await ability.tap();
    await archerPage.locator('.pick-banner [data-pick=list]').tap();
    await archerPage.locator('[data-action=abilityLand]').tap();
    assert.deepEqual(await archerPage.evaluate(()=>[s.players[0].cash,s.tiles[2].unit.hp]),[970,20]);
    console.log('ps2 844x390: Korean Archer description and territory command cost and damage OK');
    await archerPage.close();
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});

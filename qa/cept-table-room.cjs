// One shared screen and four phones, on the Firebase emulator: the PC opens the room without a seat, four phones join,
// decisions are made by touch on the phones, a phone reloads in the middle, and the match is played to its end.
//   firebase emulators:exec --only auth,database --project demo-century "node qa/cept-table-room.cjs [shots folder] [touched decisions] [--motion] [--ai | --phones=1..4] [--edition=ps2|dc|ps1|saga|3ds|revolt|begins]"
// --ai: two phones, the other two seats played by the computer.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {chromium}=require('playwright');
const {createServer}=require('../cept-server.cjs');
(async()=>{
  const shots=process.argv[2]&&process.argv[2]!=='-'?process.argv[2]:null,touches=+(process.argv[3]||45),motion=process.argv.includes('--motion')?'no-preference':'reduce';let people=+(process.argv.find(a=>a.startsWith('--phones='))?.slice(9)||(process.argv.includes('--ai')?2:4)),secrets=0,computer=0,landTurns=0,slowest=0,landHands=0;
  const edition=process.argv.find(a=>a.startsWith('--edition='))?.slice(10)||'ps2';
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'cept-table-qa-')),server=createServer(dir);
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined}),errors=[];
  const watch=(page,name)=>{page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(name+': '+e.message));};
  try{
    await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
    const base='http://127.0.0.1:'+server.address().port+'/cept.html?emulator=1&edition='+edition;
    const pc=await (await browser.newContext({viewport:{width:1920,height:1080},reducedMotion:motion})).newPage();watch(pc,'table');
    await pc.goto(base);await pc.locator('#openTable:visible').waitFor();
    await pc.selectOption('#roundLimit','20');await pc.locator('#openTable').click();
    assert.equal(await pc.locator('.tv-sheet [data-phones]').count(),4);await pc.locator('.tv-sheet [data-phones="'+people+'"]').click();
    let board=await (await pc.waitForSelector('iframe')).contentFrame();
    await board.locator('.table-join .table-seat').first().waitFor();
    assert.equal(await board.locator('.table-seat').count(),people);
    const invite=await board.locator('.table-join button').getAttribute('data-url');
    if(shots)await pc.screenshot({path:path.join(shots,'table-lobby.png')});
    const sizes=[[390,844],[360,740],[844,390],[412,915]],phones=[];
    {
      // On a phone the button first says that this device would become the board, and opens nothing by itself.
      const page=await (await browser.newContext({viewport:{width:360,height:740},screen:{width:360,height:740},isMobile:true,hasTouch:true})).newPage();watch(page,'lobby phone');
      await page.goto(base);await page.locator('#openTable:visible').tap();await page.getByText('TV 모드는 컴퓨터에서 여세요').waitFor();
      assert.equal(await page.locator('.tv-seats').isVisible(),false);if(shots)await page.screenshot({path:path.join(shots,'phone-tv-notice.png')});
      await page.getByRole('button',{name:'닫기',exact:true}).tap();await page.locator('.tv-sheet').waitFor({state:'detached'});await page.context().close();
    }
    for(const [i,[width,height]] of sizes.slice(0,people).entries()){
      const page=await (await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:motion})).newPage();watch(page,'phone '+i);
      await page.goto(invite);await page.getByLabel('내 이름').fill('선수'+(i+1));
      await page.getByRole('button',{name:'이 북으로 참가'}).tap();
      if(i<people-1)await page.getByText('번 자리에 앉았습니다',{exact:false}).waitFor();
      phones.push(page);
      if(i===0){await board.locator('.table-seat.joined').waitFor();assert.equal(await board.locator('.table-seat.joined').textContent(),'선수1');}
    }
    await Promise.all(phones.map(p=>p.waitForFunction(()=>room?.started&&document.getElementById('pad'))));
    await board.waitForFunction(()=>room?.started&&!document.getElementById('game').hidden);
    const bySeat=[];for(const p of phones)bySeat[await p.evaluate(()=>room.seat)]=p;
    assert.equal(bySeat.filter(Boolean).length,people);
    assert.deepEqual(await board.evaluate(()=>s.players.slice(0,+room.names?.length||9).map(p=>[p.name,p.ai]).filter(p=>!p[1])),[1,2,3,4].slice(0,people).map(n=>['선수'+n,false]));
    assert.equal(await board.evaluate(()=>room.seat),-1);
    assert.deepEqual(await Promise.all([board,...phones].map(p=>p.evaluate(()=>C.edition))),[board,...phones].map(()=>edition));
    // Nobody presses anything on the shared screen, and yet it must sound: the press on "TV 모드" is enough.
    await board.waitForFunction(()=>typeof soundContext!=='undefined'&&soundContext?.state==='running',null,{timeout:8000}).catch(async()=>{throw Error('no sound on the shared screen: '+await board.evaluate(()=>String(soundContext?.state)));});
    // The phones show no board, and none of them may read the whole room or another seat.
    for(const p of phones)assert.equal(await p.locator('#game').isVisible(),false);
    assert.deepEqual(await bySeat[0].evaluate(async()=>{
      const {getDatabase,ref,get}=await import('https://www.gstatic.com/firebasejs/13.0.0/firebase-database.js');
      return Promise.all(['/state','/views/s1','/views/s0'].map(p=>get(ref(getDatabase(),'ceptRooms/'+room.id+p)).then(()=>true,()=>false)));
    }),[false,false,true]);

    // Counts the walks that a new state would cut short on the shared screen.
    const spy=()=>board.evaluate(()=>{window.cuts=0;window.jumps=0;const paint=applyRoom;applyRoom=data=>{if(data.game&&room?.started&&data.revision>room.revision+1)window.jumps++;if(activeWalk&&data.revision>room.revision)window.cuts++;return paint(data);};});
    // What the battles send to the speakers, measured behind the effect volume.
    const heard={battles:0,peak:0},listen=()=>board.evaluate(()=>{
      const ear=soundContext.createAnalyser(),wave=new Float32Array(ear.fftSize);effectBus.connect(ear);window.heard={battles:0,peak:0};
      const play=playEffect;playEffect=name=>{play(name);if(s.battle)window.heard.battles++;};
      setInterval(()=>{if(!s?.battle)return;ear.getFloatTimeDomainData(wave);for(const v of wave)window.heard.peak=Math.max(window.heard.peak,Math.abs(v));},15);
    }),hear=async()=>{const h=await board.evaluate(()=>window.heard);heard.battles+=h.battles;heard.peak=Math.max(heard.peak,h.peak);};
    await spy();await listen();let cuts=0;
    // The controller fills the phone and turns sideways, also where the browser cannot turn the page itself.
    {
      const p=phones[0],inside=()=>{const r=document.getElementById('pad').getBoundingClientRect(),buttons=[...document.querySelectorAll('.pad-tools button')].map(b=>b.getBoundingClientRect());
        return [document.getElementById('pad').className,Math.round(r.left),Math.round(r.top),Math.round(r.right-innerWidth),Math.round(r.bottom-innerHeight),buttons.length,buttons.every(b=>Math.min(b.width,b.height)>=43.5&&b.left>=0&&b.top>=0&&b.right<=innerWidth&&b.bottom<=innerHeight)];};
      if(shots)await p.screenshot({path:path.join(shots,'phone-upright.png')});
      await p.locator('.pad-tools #full').tap();await p.waitForFunction(()=>!!document.fullscreenElement);
      assert.deepEqual((await p.evaluate(inside)),['pad',0,0,0,0,3,true]);
      await p.locator('.pad-tools #wide').tap();await p.waitForFunction(()=>document.getElementById('pad').classList.contains('across'));
      assert.deepEqual((await p.evaluate(inside)).slice(1),[0,0,0,0,3,true]);
      if(shots)await p.screenshot({path:path.join(shots,'phone-turned.png')});
    }
    // Nobody gets round the seats: a stranger cannot sit down in a full room, rename a cepter or turn the room into
    // an ordinary one, nor act for another phone. (The PC that opened the room runs the match, as in every online room.)
    const attempt=(page,tail,value)=>page.evaluate(async([tail,value])=>{
      const {getDatabase,ref,set}=await import('https://www.gstatic.com/firebasejs/13.0.0/firebase-database.js');
      const {getAuth}=await import('https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js');
      return set(ref(getDatabase(),'ceptRooms/'+room.id+tail),value==='uid'?getAuth().currentUser.uid:value).then(()=>'allowed',()=>'refused');
    },[tail,value]);
    for(const [page,tail,value] of [[bySeat[people-1],'/seats/s0','uid'],[bySeat[people-1],'/seats/s'+people,'uid'],[bySeat[people-1],'/names/s0','가짜'],[bySeat[people-1],'/meta/table',false],...(people>1?[[bySeat[1],'/pending',{seat:0,revision:0,action:'["roll"]'}]]:[])])
      assert.equal(await attempt(page,tail,value),'refused',tail+' by another phone');
    const seen={},kinds=new Set();let decisions=0,small=0;
    const snap=async(name,p)=>{if(shots&&!seen[name]){seen[name]=1;await p.screenshot({path:path.join(shots,'phone-'+name+'.png')});await pc.screenshot({path:path.join(shots,'table-'+name+'.png')});}};
    while(decisions<4000){
      const [phase,actor,rev]=await board.evaluate(()=>[s.phase,C.actor(s),room.revision]);
      if(phase==='over')break;
      if(!bySeat[actor]){
        // A computer cepter moves one step at a time, so its walks and battles are seen; later ones are hurried here.
        if(++computer>25&&!await board.evaluate(()=>!!activeWalk))await board.evaluate(()=>{CepterCloudRoom.computerTurn();});
        await board.waitForFunction(n=>room.revision>n,rev,{polling:20});
        continue;
      }
      if(phase==='defend'){
        // The invader's item stays unknown to the room until the defender has chosen.
        assert.deepEqual(await board.evaluate(()=>[s.battle.atkItem??null,s.players[s.turn].hand.length&&s.players[s.turn].hand.some(id=>id!=null&&C.cards[id])||false,document.body.innerText.match(/.{0,40}undefined.{0,20}/)?.[0]||false]),[null,false,false]);secrets++;
      }
      const p=bySeat[actor];await p.waitForFunction(n=>room.revision===n&&!room.busy,rev,{polling:20});
      const lands=await p.evaluate(()=>room.choices.filter(a=>padLandKinds.includes(a[0])).map(a=>a[1]).sort((a,b)=>a-b).filter((n,i,all)=>n!==all[i-1]));
      if(lands.length){
        // The shared screen lights exactly the lands the phone lists, each with the phone's number.
        landTurns++;const lit=()=>[...document.querySelectorAll('#map.table-picking>.tile')].flatMap((t,n)=>t.classList.contains('targetable')?[n]:[]).join(),from=Date.now();
        try{await board.waitForFunction('('+lit+')()==='+JSON.stringify(lands.join()),null,{polling:20,timeout:15000});}
        catch{assert.equal(await board.evaluate(lit),lands.join(),'lit lands at '+phase+' '+JSON.stringify(await board.evaluate(()=>[s.phase,room.revision,room.choices.length,!!activeWalk,!!pending])));}
        assert.equal(await board.evaluate(()=>[...document.querySelectorAll('.table-number')].map(n=>n.textContent-1).join()),lands.join(),'numbers on the lit lands');
        slowest=Math.max(slowest,Date.now()-from);
      }
      const byHand=decisions<touches||!kinds.has(phase)||lands.length&&landHands++<4;decisions++;
      if(!byHand){
        await p.evaluate(()=>{let plan=null;try{plan=C.ai(s);}catch{/* A phone does not know the books, which some answers are weighed by. */}const pick=room.choices.find(a=>JSON.stringify(a)===JSON.stringify(plan))||room.choices[0];roomAction(pick);});
      }else{
        kinds.add(phase);
        await p.waitForFunction(()=>Date.now()>padWaitUntil&&document.querySelector('.pad-head.my-turn'),null,{polling:30}).catch(async e=>{throw Error('the phone never came to its turn at '+[phase,actor,rev]+' '+await board.evaluate(()=>JSON.stringify([s.phase,C.actor(s),room.revision,s.log?.slice(-6)]))+' '+await p.evaluate(()=>JSON.stringify([padWaitUntil-Date.now(),s.phase,C.actor(s),room.seat,room.busy,room.revision,document.querySelector('.pad-state')?.textContent])),{cause:e});});
        // The other phones offer nothing to press meanwhile.
        for(const q of bySeat)if(q!==p)assert.equal(await q.locator('.pad-action').count(),0,phase+': only the cepter to act has buttons');
        await snap(phase,p);
        if(phase==='direction'||phase==='fork'){
          // The ways are numbered from one, alike on the arrows of the shared screen and on the phone.
          const count=await p.evaluate(()=>room.choices.length),want=Array.from({length:count},(_,i)=>i+1+'번 방향');
          assert.deepEqual(await p.locator('.pad-action.route b').allTextContents(),want);
          await board.waitForFunction(n=>[...document.querySelectorAll('.route-arrow')].map(b=>b.textContent).join()===Array.from({length:n},(_,i)=>i+1).join(),count,{timeout:8000});
          if(shots&&count>1&&!seen.ways){seen.ways=1;await pc.waitForTimeout(1800);await pc.screenshot({path:path.join(shots,'table-ways.png')});}
        }
        if(shots&&lands.length&&!seen.glow){await pc.waitForTimeout(1500);seen.glow=1;await pc.screenshot({path:path.join(shots,'table-glow.png')});await p.screenshot({path:path.join(shots,'phone-glow.png')});}
        const [action,at]=await p.evaluate(()=>{let plan=null;try{plan=C.ai(s);}catch{/* A phone does not know the books, which some answers are weighed by. */}const pick=room.choices.find(a=>JSON.stringify(a)===JSON.stringify(plan))||room.choices[0];
          return [pick,room.choices.filter(a=>a[0]===pick[0]).indexOf(pick)];});
        const kind=action[0];
        if(await p.evaluate(k=>padHandKinds.includes(k),kind)){
          await p.locator('.pad-card').nth(action[1]).tap();
          if(kind==='summon'||kind==='cast'||kind==='equip')await snap('card-'+kind,p);
          await p.locator('.pad-uses [data-action="'+kind+'"]').first().tap();
        }else if(kind==='roll'&&!seen.held){
          // The key is held: the dice shake in both places, and nothing is rolled. Let go beside it they are kept; let go
          // on it they are thrown on both screens with the same number.
          seen.held=1;
          const key=p.locator('.pad-action[data-action=roll]'),box=await key.boundingBox(),touch=await p.context().newCDPSession(p),x=box.x+box.width/2,y=box.y+box.height/2;
          const finger=(type,px,py)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:px==null?[]:[{x:px,y:py}]}),shaking=()=>CeptDice.held&&DiceKit.shaking;
          // The news comes while the shared screen still shows something else: the dice come up after that.
          await board.evaluate(()=>{if(mapPlayback)return;const mine=mapPlayback={layer:document.createElement('i')};setTimeout(()=>{if(mapPlayback===mine)mapPlayback=null;},900);});
          await finger('touchStart',x,y);await Promise.all([p,board].map(q=>q.waitForFunction(shaking,null,{timeout:6000})));
          await pc.waitForTimeout(300);if(shots){await p.screenshot({path:path.join(shots,'phone-dice-held.png')});await pc.screenshot({path:path.join(shots,'table-dice-held.png')});}
          await finger('touchMove',x,y-220);await finger('touchEnd');
          await Promise.all([p,board].map(q=>q.waitForFunction(()=>!CeptDice.busy,null,{timeout:6000})));
          assert.equal(await board.evaluate(()=>room.revision),rev,'nothing was rolled');
          for(const q of [p,board])await q.evaluate(()=>{const roll=CeptDice.roll;window.thrown=null;CeptDice.roll=(event,ms)=>{window.thrown??={label:event.label,ms,held:CeptDice.busy};return roll(event,ms);};});
          await finger('touchStart',x,y);await board.waitForFunction(shaking,null,{timeout:6000});await finger('touchEnd');
          const [mine,theirs]=await Promise.all([p,board].map(async q=>{await q.waitForFunction(()=>window.thrown,null,{timeout:8000});return q.evaluate(()=>window.thrown);}));
          assert.deepEqual(mine,theirs);assert.equal(mine.held,true,'thrown out of the hand');
          if(shots){await pc.waitForTimeout(500);await p.screenshot({path:path.join(shots,'phone-dice-rolling.png')});await pc.screenshot({path:path.join(shots,'table-dice-rolling.png')});await p.locator('.cept-dice.settled').waitFor({timeout:6000});await p.screenshot({path:path.join(shots,'phone-dice-still.png')});await pc.screenshot({path:path.join(shots,'table-dice-still.png')});}
          console.log('dice: held, kept and thrown from a phone, alike on both screens · '+mine.label+' · '+mine.ms+' ms');
        }else if(await p.evaluate(k=>padLandKinds.includes(k),kind)){
          await p.locator('.pad-tile').nth(action[1]).click();await snap('land-chosen',p);
          await p.locator('.pad-commands>.pad-action.primary').tap();
        }else{
          const fold=p.locator('.fold[data-open="'+kind+'"][aria-expanded=false]');if(await fold.count()){await fold.tap();await snap('list-'+kind,p);}
          // A long list asks first what it is about, then how many.
          const [part,trade]=await p.evaluate(a=>[padPartOf(a),padTrades.includes(a[0])],action),heads=p.locator('.part');
          if(await heads.count()){
            const head=p.locator('.part[data-part="'+part+'"][aria-expanded=false]');if(await head.count())await head.tap();
            if(trade)for(let n=1;n<action[2];n++)await p.getByRole('button',{name:'하나 늘리기'}).tap();
            await snap('part-'+kind,p);
          }
          const nth=await heads.count()?await p.evaluate(a=>padTrades.includes(a[0])?0:room.choices.filter(b=>b[0]===a[0]&&padPartOf(b)===padPartOf(a)).findIndex(b=>JSON.stringify(b)===JSON.stringify(a)),action):at;
          const button=p.locator('.pad-commands [data-action="'+kind+'"]').nth(nth),box=await button.boundingBox();
          if(!box||box.height<44)small++;
          await button.tap();
        }
      }
      try{await board.waitForFunction(n=>room.revision>n,rev,{polling:20});}
      catch(e){throw Error('stuck at '+phase+' '+await p.evaluate(()=>JSON.stringify(room.choices).slice(0,300)+document.getElementById('notice').textContent),{cause:e});}
      if(decisions===12){
        // A phone that reloads and a board window that reloads both come back to the same match.
        const last=people>1?1:0,again=bySeat[last];await again.reload();await again.waitForFunction(seat=>room?.started&&room.seat===seat&&document.getElementById('pad'),last);
        cuts+=await board.evaluate(()=>window.cuts);await hear();
        // Leaving is asked about: by the button in the match, and by the browser when the window is reloaded or closed.
        await board.locator('#matchMenu summary').click();await board.getByRole('button',{name:'대국에서 나가기'}).click();
        await board.getByText('대국에서 나갈까요?').waitFor();if(shots)await pc.screenshot({path:path.join(shots,'table-leave.png')});
        await board.getByRole('button',{name:'계속하기'}).click();await board.locator('.leave-sheet').waitFor({state:'detached'});
        assert.ok(await board.evaluate(()=>room.started&&!document.getElementById('game').hidden));
        let asked=0;const answer=d=>{if(d.type()==='beforeunload')asked++;d.accept().catch(()=>{});};pc.on('dialog',answer);
        await pc.reload();assert.equal(asked,1,'a reload is asked about');
        // Left for good by mistake, the match is one press away.
        board=await (await pc.waitForSelector('iframe')).contentFrame();await board.waitForFunction(()=>typeof room!=='undefined'&&room?.started);
        await board.locator('#matchMenu summary').click();await board.getByRole('button',{name:'대국에서 나가기'}).click();await board.locator('.leave-sheet').getByRole('button',{name:'나가기',exact:true}).click();
        await pc.locator('#openTable:visible').waitFor();assert.equal(asked,1,'and only once');
        await pc.locator('#openTable').click();await pc.locator('.tv-sheet [data-again]').click();
        const next=await (await pc.waitForSelector('iframe')).contentFrame();
        await next.waitForFunction(()=>typeof room!=='undefined'&&room?.started&&!document.getElementById('game').hidden);
        board=next;
        await board.waitForFunction(()=>soundContext?.state==='running');await spy();await listen();
      }
    }
    assert.ok(decisions<4000);
    const totals=()=>[s.phase,s.winner,...s.players.map((_,i)=>C.total(s,i))],final=await board.evaluate(totals);
    await Promise.all(phones.map(p=>p.waitForFunction(()=>s.phase==='over')));
    for(const p of phones){assert.deepEqual(await p.evaluate(totals),final);assert.equal(await p.locator('.pad-standings li').count(),4);}
    if(shots){await phones[0].screenshot({path:path.join(shots,'phone-over.png')});await pc.waitForTimeout(1500);await pc.screenshot({path:path.join(shots,'table-over.png')});}
    await hear();if(heard.battles)assert.ok(heard.peak>.01,'battles are heard on the shared screen: '+JSON.stringify(heard));
    assert.equal(await board.evaluate(()=>localStorage.getItem('cept-tv-room')),null,'a finished match is not offered again');
    assert.equal(await board.evaluate(()=>window.jumps),0,'the shared screen shows every move, one at a time');
    cuts+=await board.evaluate(()=>window.cuts);assert.equal(cuts,0,'a phone never cuts short a walk on the shared screen');
    assert.equal(small,0,'every button is at least 44 px high');assert.deepEqual(errors,[]);
    console.log(edition,'shared screen +',people,'phones OK:',decisions,'decisions,',[...kinds].join(' '),'by touch,',landTurns,'land choices matched within '+slowest+' ms; result',final.join(' '),'· hidden items',secrets,'· computer turns',computer,'· walks cut short',cuts,'· battle sounds',heard.battles,'peak',heard.peak.toFixed(3));
  }finally{await browser.close();await new Promise(ok=>server.close(ok));fs.rmSync(dir,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exit(1);});

// The phone at a TV table, upright, sideways, small and turned by the page itself: whatever is being decided, every
// card of the hand and every answer lies on the screen without scrolling, also with a card open or a land picked.
// The shared screen, while it waits for its phones, plays one battle unseen and unheard and then clears it away.
const assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const page_url=pathToFileURL(path.resolve(__dirname,'../dist/cept.html')).href+'?edition=ps2';
async function open(browser,options){
  const page=await browser.newPage(options),errors=[];page.on('pageerror',e=>errors.push(e.message));await page.route('https://**',r=>r.abort());
  await page.goto(page_url);await page.locator('#config .match-start .primary').waitFor();return {page,errors};
}
async function padLayout(browser){
  let shown=0;
  await Promise.all([[360,740,false],[844,390,false],[667,320,false],[375,667,true]].map(async([width,height,turned])=>{
    const {page,errors}=await open(browser,{viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'}),name=width+'x'+height+(turned?' turned':'');
    await page.evaluate(turned=>{
      let a=777;Math.random=()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296;};
      window.deal=()=>{s=C.start(4,2,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),selectedAiLevel(),'auto',20);};deal();
      if(turned)document.documentElement.classList.add('cept-wide');
      document.body.classList.add('cept-pad');$('lobby').hidden=true;$('game').hidden=false;
      window.sit=()=>{room={id:'x'.repeat(32),seat:0,pad:true,started:true,busy:false,revision:(room?.revision||0)+1,choices:C.actor(s)===0?C.choices(s):[],recoverable:[]};padWaitUntil=0;render();};
      // Plays on until the phone's cepter faces what is wanted.
      window.reach=want=>{for(let k=0;k<9000;k++){
        if(s.phase==='over')deal();
        if(C.actor(s)===0&&s.round>2&&(want==='lands'?C.choices(s).filter(a=>padLandKinds.includes(a[0])).length>1:s.phase===want)){sit();return true;}
        const plan=C.ai(s)||C.choices(s)[0];if(!C.play(s,plan))C.play(s,C.choices(s)[0]);
      }return false;};
    },turned);
    const check=async what=>{
      const out=await page.evaluate(()=>['.pad-card','.pad-commands>.pad-action','.pad-group>.pad-action','.pad-uses button','.pad-tools button'].flatMap(q=>[...document.querySelectorAll(q)].flatMap(n=>{
        const r=n.getBoundingClientRect();if(!r.width)return [];
        const hit=[[.5,.5],[.15,.2],[.85,.8]].every(([x,y])=>{const e=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return e&&n.contains(e);});
        return hit?[]:[q+' '+n.textContent.slice(0,20)];
      })));
      assert.deepEqual(out,[],name+', '+what+': out of reach');shown++;
    };
    for(const want of ['spell','land','attack','lands']){
      assert.ok(await page.evaluate(w=>reach(w),want),name+': reaches '+want);await check(want);
      if(want==='land'||want==='attack')assert.ok(await page.locator('.pad-situation').textContent(),want+' says what it is about');
      if(want==='lands'){
        await page.evaluate(()=>document.querySelector('.pad-tile.open').dispatchEvent(new MouseEvent('click')));
        assert.equal(await page.locator('.pad-commands>.pad-action.primary').count(),1);await check('a picked land');
      }else{
        await page.locator('.pad-card').first().tap();assert.equal(await page.locator('.pad-card-sheet').count(),1);await check(want+' with a card open');
      }
    }
    assert.equal(await page.locator('#wide').isVisible(),turned||width<height,name+': the sideways button only where it does something');
    assert.deepEqual(errors,[]);await page.close();
  }));
  {
    const {page,errors}=await open(browser,{viewport:{width:1100,height:619}});
    await page.evaluate(()=>{window.sounds=0;const play=soundEffect;soundEffect=name=>{sounds++;play(name);};applyRoom({id:'a'.repeat(32),seat:-1,table:true,revision:0,needed:2,joined:0,names:[],recoverable:[]});});
    await page.locator('.table-warmup .duel-card').first().waitFor({state:'attached'});
    assert.ok(await page.evaluate(()=>document.querySelector('.table-warmup .duel-card').offsetWidth>100&&+getComputedStyle(document.querySelector('.table-warmup')).opacity<.01),'drawn at its size, and not seen');
    await page.locator('.table-warmup').waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>sounds),0,'and not heard');
    // The states of the match that follow are taken one after another.
    assert.deepEqual(await page.evaluate(()=>[1,2].map(revision=>{
      const game=C.start(4,2,+$('target').value,$('mapChoice').value,chosenBook(),chosenAiBook(),selectedAiLevel(),'auto',20);game.round=revision+1;
      applyRoom({id:'a'.repeat(32),seat:-1,table:true,revision,choices:[],game});return s.round;
    })),[2,3]);assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Phone at a TV table OK:',shown,'screens with every card and answer in reach; the first battle is drawn ahead unseen');
}
module.exports=padLayout;
if(require.main===module)(async()=>{
  const {chromium}=require('playwright'),browser=await chromium.launch({executablePath:process.env.CHROME_BIN||undefined});
  try{await padLayout(browser);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});

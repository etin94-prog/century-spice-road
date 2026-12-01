const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const apple=process.argv.includes('--webkit');
 const browser=await (apple?webkit:chromium).launch(apple?{}:{channel:'msedge'});
 try{
  const p=await browser.newPage({viewport:{width:740,height:360},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const base=process.env.GAME_URL||'http://127.0.0.1:8287/';
  for(const id of [5,6]){
   await p.goto(base+'second.html?game='+id);
   await p.locator('#cardFull').tap();
   const touch=async selector=>p.locator(selector).first().tap();
   for(let round=1;round<=7;round++){
    if(id===5){
     if(round===1){await p.reload();await p.locator('#surface button').first().waitFor({timeout:25000});}
     else await touch('#moves button');
     assert.equal(await p.locator('#surface .back').count(),16);
     for(let i=0;i<2;i++)await touch('#surface button.legal');
    }else{
     const swing=round===1;
     await p.getByRole('button',{name:swing?'스윙 20과 1':'하이 20',exact:true}).tap();
     for(let lane=0;lane<(swing?2:1);lane++){
      for(let step=0;step<7;step++){
       const buttons=step%2?p.locator('.pick-pop button').filter({hasText:/^[+−÷]$/}):p.locator('#surface button.legal');
       await (lane?buttons.last():buttons.first()).tap();
      }
      await p.getByRole('button',{name:'수식 확정',exact:true}).tap();
     }
    }
    assert.equal(await p.locator('#ledger li').count(),round);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await p.getByRole('button',{name:round===7?'최종 결과':'다음 라운드',exact:true}).tap();
   }
   await p.getByRole('button',{name:'다시 플레이'}).waitFor();
  }
  assert.deepEqual(errors,[]);console.log('Passed both full mobile poker matches, timed hide and swing',apple?'WebKit':'Chromium');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
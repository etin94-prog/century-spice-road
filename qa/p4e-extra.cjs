module.exports=async(page,t,x,wait,tag)=>{
 if(tag==='p4d-library'){
   const id=Number(t.key.slice(7)),key='second-table-v1-'+id;
   await page.evaluate(async({id,key})=>{
     const {newGame,move,legal}=await import('./second-engine.js?v=p4d');
     const {freshLog,record}=await import('./second-replay.mjs?v=p4e');
     const state=newGame(id,undefined,'Medium'),log=freshLog(state);
     for(let i=0;i<12&&!state.end;i++){
       const m=legal(state)[0],actor=state.turn;move(state,m);
       state.lastMove={actor,label:m.label||m.key,cells:[]};record(log,m,state);
       if(i>1&&!state.turn)break;
     }
     localStorage.setItem(key,JSON.stringify({state,log,history:[]}));
   },{id,key});
   const library=async()=>{
     await page.reload({waitUntil:'load'});
     await page.locator('#tableAngle').tap();
     await page.locator('.replay-library summary').tap();
   };
   await library();
   await page.locator('#keepReplay').tap();
   await page.locator('#keepReplay').tap();
   x.once=await page.locator('.replay-library section div').count();
   await page.evaluate(k=>localStorage.removeItem(k),key);
   await library();
   const snapshot=()=>page.evaluate(k=>[localStorage.getItem(k),document.getElementById('surface').innerText],key);
   const before=await snapshot();
   await page.locator('.replay-library select').selectOption('700');
   await page.locator('.replay-library section button').first().tap();
   const bar=page.locator('.match-replay');
   await bar.locator('button').nth(1).tap();await wait(930);
   x.step=await bar.locator('input').inputValue();
   await bar.locator('button').last().tap();await wait(180);
   x.restore=JSON.stringify(before)===JSON.stringify(await snapshot());
   await page.locator('#tableAngle').tap();
   page.once('dialog',d=>d.accept());
   await page.locator('.replay-library section button').last().tap();
   x.deleted=await page.locator('.replay-library section div').count()===0;
   return;
 }
 await page.setViewportSize({width:568,height:320});
 await wait(300);
 x.demo=await page.evaluate(async key=>{
   const panel=()=>document.querySelector('dialog.table-film');
   const pause=ms=>new Promise(r=>setTimeout(r,ms));
   window.showTableScene(key,()=>{});
   await pause(330);
   const d=panel(),finger=d.querySelector('.lesson-fingertip'),cue=d.querySelector('.cue');
   const a=finger.getBoundingClientRect(),b=cue.getBoundingClientRect();
   const dist=Math.round(Math.hypot(a.x+a.width/2-b.x-b.width/2,a.y+a.height/2-b.y-b.height/2));
   const active=!!finger.getAnimations().length;
   const button=name=>[...d.querySelectorAll('button')].find(e=>e.textContent===name);
   button('혼자 풀기').click();
   const blind=!d.querySelector('.lesson-fingertip')&&!d.querySelector('.cue');
   const cells=d.querySelectorAll('.film-board button'),step=window.tableScenes[key].steps[0];
   cells[(step.tap+1)%15].click();
   const hint=d.querySelector('p').textContent;
   d.close();return {dist,blind,active,hint}
 },t.key)
}

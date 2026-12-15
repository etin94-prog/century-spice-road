module.exports=async(page,t,x,wait)=>{
 const id=Number(t.key.split('-')[1]);
 await page.setViewportSize({width:844,height:390});await wait(200);
 const key='second-table-v1-'+id;
 if([1,2,23,32].includes(id)){
   for(let i=0;i<5;i++){
     const el=page.locator('#surface button.legal:enabled, .pick-pop button:enabled').first();
     if(!await el.isVisible())break;
     await el.click({timeout:2200});await wait(270)
   }
   await wait(1300);
   x.live=await page.evaluate(key=>JSON.parse(localStorage.getItem(key))?.log?.turns?.map(t=>t.lastMove.actor),key)
 }
 if(!x.live?.length){
   await page.evaluate(async({id,key})=>{
     const {legal,newGame,move}=await import('./second-engine.js?v=p4c');
     const {freshLog,record}=await import('./second-replay.mjs?v=p4d');
     const state=newGame(id,undefined,'Medium'),log=freshLog(state);
     for(let i=0;i<12&&!state.end;i++){
       const options=legal(state),m=options[0],actor=state.turn;
       move(state,m);state.lastMove={actor,label:m.label||m.key,cells:[]};record(log,m,state);
       if(i>1&&!state.turn)break
     }
     localStorage.setItem(key,JSON.stringify({state,log,history:[]}))
   },{id,key});
   x.seeded=true
 }
 await page.reload({waitUntil:'load'});await page.waitForSelector('#matchReplay',{state:'attached'});
 await wait(350);
 const snapshot=()=>page.evaluate(key=>({save:localStorage.getItem(key),surface:document.getElementById('surface').innerText}),key);
 const before=await snapshot();
 await page.evaluate(()=>{document.getElementById('tableAngle').click();document.getElementById('matchReplay').click()});
 const d=page.locator('.match-replay');
 await d.waitFor({timeout:2100});
 x.initial=await d.locator('output').innerText();
 await d.locator('button').nth(2).tap({timeout:2400});await wait(180);
 x.one=await d.locator('input').inputValue();
 await d.locator('button').first().tap({timeout:2400});
 await d.locator('button').nth(1).tap({timeout:2400});await wait(1450);
 x.auto=await d.locator('input').inputValue();
 await d.locator('input').evaluate(el=>{el.value=el.max;el.dispatchEvent(new Event('input'))});
 x.last=await d.locator('output').innerText();
 if([1,2,18,32].includes(id))await page.screenshot({path:'qa-results/studio142/p4d-browser/'+t.key+'.jpg',quality:80});
 await d.locator('button').last().tap({timeout:2400});await wait(200);
 const after=await snapshot();x.saveSame=before.save===after.save;x.viewSame=before.surface===after.surface;
}

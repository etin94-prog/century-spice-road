module.exports=async(page,t,x,wait)=>{
 await page.setViewportSize({width:844,height:390});await wait(310);
 const pos=await page.evaluate(()=>{
   window.soundChecks=[];
   const original=cardAudio.cue;
   cardAudio.cue=function(k,o,...a){
     if(/^(pickup|travel|skid|contact|swish|seat|deny|echo)/.test(k))soundChecks.push([k,o?.gain,o?.rate]);
     return original.call(this,k,o,...a)
   };
   for(const e of document.querySelectorAll('main :is(#board,#surface,#moves) button:enabled:not([aria-disabled=true]):not([data-why])')){
     const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
     if(r.width>10&&r.height>10&&e.contains(document.elementFromPoint(x,y))&&!e.closest('.opt-key,[hidden]')&&(!document.querySelector('#surface button.cell.legal')||e.matches('.cell.legal')))return {x,y}
   }
 });
 if(pos){
   const {x:a,y:b}=pos;
   await page.mouse.move(a,b);await page.mouse.down();await page.mouse.move(a+20,b+3,{steps:4});
   await page.mouse.move(a,b,{steps:4});await page.mouse.up();await wait(470);
   x.physical=await page.evaluate(()=>({clean:!document.querySelector('[data-pushed],[data-grip],.sculpt-trace,.piece-contact'),sounds:window.soundChecks.slice()}))
 }
 x.tutorial=await page.evaluate(key=>{
   window.showTableScene(key,()=>{});
   const d=document.querySelector('dialog.table-film'),cells=[...d.querySelectorAll('.film-board button')];
   const steps=window.tableScenes[key].steps;
   const click=label=>[...d.querySelectorAll('button')].find(el=>el.textContent===label).click();
   click('혼자 풀기');
   cells[(steps[0].tap+1)%15].click();
   const why=d.querySelector('p').textContent,revealed=cells[steps[0].tap].classList.contains('cue');
   cells[steps[0].tap].click();
   const progressed=d.querySelector('strong').textContent;
   click('틀린 수 복습');
   const retry=d.querySelector('strong').textContent;
   d.close();return {why,revealed,progressed,retry}
 },t.key)
}

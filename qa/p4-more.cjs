const inspect=require('./p4-links.cjs');
module.exports=async(page,t,x,wait)=>{
 x.frames=[];
 const capture=async()=>{await wait(180);x.frames.push(await page.evaluate(inspect))};
 await page.setViewportSize({width:844,height:390});await capture();
 // Keep the original classes in each observation. Only drive normal UI controls.
 x.large=await page.evaluate(()=>{
   const opener=document.querySelector('#largeActions');
   if(!opener)return {error:'no large menu'};
   document.getElementById('tableAngle').click();opener.click();
   const panel=document.querySelector('.large-actions');
   const options=[...panel.querySelectorAll('section button')],first=options[0];
   const min=options.length?Math.min(...options.map(b=>Math.min(b.offsetWidth,b.offsetHeight))):null;
   const confirm=panel.querySelector(':scope > button'),disabled=confirm.disabled;
   first?.click();
   const armed=first?!confirm.disabled:null;
   panel.close();
   return {min,count:options.length,disabled,armed}
 });
 await wait(80);
 const click=async selector=>{
   const el=page.locator(selector).first();
   if(!await el.isVisible())return false;
   await el.click({timeout:3000});return true
 };
 if(t.key==='salon-tea-train'){await click('#actions button.move');await wait(750);await capture()}
 if(t.key==='ww-3'){await click('.roll');await wait(1300);await capture()}
 if(t.key==='ww-34'){
   await page.getByRole('button',{name:'던지기',exact:true}).first().click({timeout:3000});await wait(1300);await capture()
 }
 if(/^second-(2[1-9]|30)$/.test(t.key)){
   await click('#surface button.cell.legal');await wait(200);
   const choice=page.locator('.pick-pop button');
   if(await choice.count())await choice.last().click({timeout:3000});
   await wait(720);await capture()
 }
 if(t.key==='second-5'){await wait(4500);await capture()}
 if(t.key==='salon-santorini'){
   for(let i=0;i<2;i++){await click('#board button.piece:enabled');await capture()}
 }
 if(['ww-25','ww-26','salon-tidal-garden','salon-lantern-blocks','salon-ceramic-echo','salon-coral-terraces','salon-tea-train','salon-red','salon-sale','salon-museum-auction','salon-signal-court','salon-monsoon-regatta'].includes(t.key)){
   const need=require('../qa-results/p4/inventory.json').rows.find(g=>g.key===t.key).observed.filter(z=>z.evidence.includes('미확정'));
   for(let n=0;n<7&&need.some(o=>!x.frames.some(f=>f[o.selector]));n++){
     await page.reload({waitUntil:'load'});await require('./relief-lib.cjs').startGame(page,t);await capture()
   }
 }
 const review=page.locator('.review-tools button');
 if(!await review.count())throw Error('review missing');
 const toggle=()=>page.evaluate(()=>document.querySelector('.review-tools button').click());
 await toggle();
 const point=await page.evaluate(()=>{
   const candidates=document.querySelectorAll('main :is(#board,#surface,#moves,#actions,#table,.keys,#hands,#dice,#tray) :is(button:enabled,.legal,.arena,.piece,.playing,.cell,.model),main #action');
   for(const e of candidates){
     const b=e.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
     if(b.width>0&&b.height>0&&e.contains(document.elementFromPoint(x,y))&&!e.closest('.opt-key,dialog,[hidden]'))return {x,y}
   }
 });
 if(point){
   await page.mouse.click(point.x,point.y);await wait(510);
   await capture();
   x.review=await page.evaluate(async()=>{
     const [toggle,show,clear]=document.querySelectorAll('.review-tools button');
     if(show.disabled)return {captured:false};
     show.click();
     const d=document.querySelector('.review-film');
     const captured=d.open&&!!d.querySelector('.film-board b'),tiles=d.querySelectorAll('.film-board i').length;
     const play=d.querySelector('footer button:nth-child(2)');play.click();
     const played=play.textContent==='정지';play.click();d.close();clear.click();toggle.click();
     return {captured,tiles,played,cleared:show.disabled&&clear.disabled}
   })
 }
 x.learning=await page.evaluate(()=>{
   return !!window.showTableScene
 });
 if(x.learning)x.demo=await page.evaluate(key=>{
   if(!window.tableScenes?.[key]||!window.lessonTexts?.[key])return null;
   window.showTableScene(key,()=>{});
   const film=document.querySelector('dialog.table-film');
   if(!film)return null;
   const result={steps:window.tableScenes[key].steps.length,marked:0,drawn:0};
   try{
     const advance=[...film.querySelectorAll('button')].find(el=>el.textContent==='다음 수');
     for(let i=0;i<=result.steps;i++){
       for(const piece of film.querySelectorAll('.film-board [data-mesh-lesson]')){
         result.marked++;
         if(getComputedStyle(piece).backgroundImage.includes('data:image/png'))result.drawn++
       }
       if(i<result.steps)advance?.click()
     }
   }finally{film.close()}
   return result
 },t.key);
};

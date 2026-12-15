module.exports=async(page,t,x,wait)=>{
 await page.setViewportSize({width:844,height:390});
 await wait(250);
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

 if(!point)throw Error('no input');
 const {x:a,y:b}=point;
 await page.mouse.move(a,b);await page.mouse.down();
 await page.mouse.move(a+16,b-20,{steps:4});
 await page.mouse.move(a+35,b+12,{steps:4});await page.mouse.up();
 await wait(570);
 x.drag=await page.evaluate(async()=>{
   const [toggle,show,clear]=document.querySelectorAll('.review-tools button');
   show.click();const d=document.querySelector('.review-film');
   const track=d.querySelector('.film-board b')?.getAnimations().map(a=>a.effect.getKeyframes().length)||[];
   const play=d.querySelector('footer button:nth-child(2)');play.click();
   await new Promise(ok=>setTimeout(ok,1150));
   const after=d.querySelector('output').textContent.includes('입력 뒤');
   const tiles=d.querySelectorAll('.film-board i').length;
   d.close();clear.click();toggle.click();
   return {track,after,tiles,cleared:show.disabled}
 })
};

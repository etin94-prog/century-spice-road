module.exports=async(page,t,x,wait)=>{
 x.hands=[];
 if(t.key==='ww-20'){
   for(let i=0;i<5;i++){
     if(i){await page.reload({waitUntil:'domcontentloaded'});await require('./relief-lib.cjs').startGame(page,t)}
     await wait(420);
     const small=await page.evaluate(()=>[...document.querySelectorAll('main button:enabled,main select,main a[href],main [role=button]')].flatMap(e=>{
       const b=e.getBoundingClientRect();
       return b.width&&b.height&&Math.min(b.width,b.height)<43.9&&b.y+b.height/2<innerHeight&&b.x+b.width/2<innerWidth&&!e.closest('dialog,[hidden]')?[[e.id,e.className,e.parentElement.className,b.width,b.height,e.title]]:[]
     }));
     x.hands.push(small);
     if(small.length)await page.screenshot({path:'qa-results/studio142/p4d-hana/mj.jpg',quality:82})
   }
   return
 }
 for(const [width,height] of [[844,390],[667,375],[568,320]]){
   await page.setViewportSize({width,height});await wait(600);
   const hand=await page.evaluate(()=>{
     const cards=[...document.querySelectorAll('.hana-hand button.hana-card:enabled')];
     const data=cards.map(el=>{
       const box=el.getBoundingClientRect();
       const visible=()=>el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
       return {x:Math.round(box.x+box.width/2),y:Math.round(box.y+box.height/2),height:Math.round(box.height),width:Math.round(box.width),visible:visible(),bottom:Math.round(box.bottom)}
     });
     const field=[...document.querySelectorAll('.hana-field .hana-card')].map(el=>{
       const b=el.getBoundingClientRect();
       return [Math.round(b.width),Math.round(b.bottom),el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))]
     });
     return {data,field}
   });
   x.hands.push({width,...hand});
   await page.screenshot({path:'qa-results/studio142/p4d-hana/'+width+'.jpg',quality:86});
 }
 const last=page.locator('.hana-hand button.hana-card:enabled').last();
 await last.evaluate(el=>{window.hit=0;el.addEventListener('click',()=>window.hit++,true)});
 const point=x.hands.at(-1).data.at(-1);
 await page.touchscreen.tap(point.x,point.y);await wait(450);
 x.hit=await page.evaluate(()=>window.hit)
}

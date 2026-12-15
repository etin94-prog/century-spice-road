module.exports=async(page,t,x,wait,out)=>{
 x.lanes=[];
 for(const [width,height] of [[568,320],[667,375],[844,390],[390,844],[360,640],[320,568]]){
   await page.setViewportSize({width,height});await wait(440);
   const record=await page.evaluate(()=>{
     const rect=e=>e.getBoundingClientRect(),well=rect(document.querySelector('.ballwell'));
     const keys=[...document.querySelectorAll('.sixball-aim .drop')];
     return keys.map((e,i)=>{
       const r=rect(e),hit=(x,y)=>e.contains(document.elementFromPoint(x,y));
       const overlap=[...document.querySelectorAll('.sixball-tools button,.sixball-precise button,.sixball-precise select')].some(k=>{
         const b=rect(k);return b.width&&b.height&&b.right>r.left&&b.left<r.right&&b.bottom>r.top&&b.top<r.bottom
       });
       return [Math.round(r.width),Math.round(r.height),Math.round(r.bottom),hit(r.x+r.width/2,r.y+r.height/2),hit(well.x+8+(well.width-16)*(i+1)/7,well.y+well.height*.52),overlap]
     })
   });
   x.lanes.push({width,record});await page.screenshot({path:out+'/'+width+'.jpg',quality:80})
 }
}
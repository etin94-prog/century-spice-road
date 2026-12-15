// Re-check every viewport with small on-screen controls. Never click through to external links.
module.exports=async(page,t,x,wait)=>{
 x.views=[];
 let point;
 for(const [w,h] of [[390,844],[568,320],[844,390]]){
   await page.setViewportSize({width:w,height:h});await wait(280);
   const v=await page.evaluate(()=>{
     const rect=b=>b.getBoundingClientRect(),el=document.getElementById('largeActions');
     document.getElementById('tableAngle').click();el.click();
     const d=document.querySelector('.large-actions');
     const items=()=>Array.from(d.querySelectorAll('section button'));
     const buttons=items(),mapped=!!d.querySelector('.plan'),n=buttons.length;
     const bounds=buttons.map(rect);
     const small=bounds.some(b=>b.width<44||b.height<44);
     const overlap=bounds.some((a,i)=>bounds.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top));
     const reachable=b=>{
       b.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
       const r=rect(b);
       return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
     };
     const blocked=buttons.filter(b=>!reachable(b)).length;
     const confirm=d.querySelector(':scope > button');
     let ok=confirm.disabled;
     if(n){
       buttons[n-1].click();ok=ok&&!confirm.disabled&&reachable(confirm);
       if(mapped){const flip=d.querySelector('.switch-plan');flip.click();ok=ok&&items().length===n&&confirm.disabled;flip.click()}
     }
     const clipped=rect(d).width>innerWidth||rect(d).height>innerHeight||d.scrollWidth>d.clientWidth+1;
     d.close();return {n,mapped,small,overlap,blocked,ok,clipped}
   });
   x.views.push({w,...v});
   if(v.n&&(!point||v.mapped))point=[w,h]
 }
 if(!point)return;
 await page.setViewportSize({width:point[0],height:point[1]});await wait(290);
 await page.evaluate(()=>{
   document.getElementById('tableAngle').click();document.getElementById('largeActions').click();
   window.hits=0;
   document.addEventListener('click',e=>{if(e.target.closest('main button')&&!e.target.closest('dialog'))window.hits++},true);
 });
 const d=page.locator('.large-actions');
 await d.locator('section button').last().tap({timeout:2600});
 x.before=await page.evaluate(()=>window.hits);
 await page.screenshot({path:'qa-results/studio142/p4c-map/'+t.key+'.jpg',quality:76});
 await d.locator(':scope > button').tap({timeout:2300});
 x.after=await page.evaluate(()=>window.hits);
};

module.exports=async(page,t,x,wait,out)=>{
 x.test=[];
 for(const [w,h] of [[390,844],[568,320],[844,390]]){
  await page.setViewportSize({width:w,height:h});await wait(t.key==='ww-30'?1200:410);
  if(w===568)await page.screenshot({path:out+'/'+t.key+'.jpg',quality:78});
  const result=await page.evaluate(async()=>{
   const cells=[...document.querySelectorAll('main button:enabled,main a[href],main select,main [role="button"]')].filter(el=>el.offsetWidth&&!el.closest('[hidden],dialog,[inert],.ai-tray')&&getComputedStyle(el).visibility!=='hidden');
   const board=cells.filter(el=>el.closest('#surface,#board,#moves,#actions,#controls'));
   const stats={count:cells.length,board:board.length,small:[],off:[],overflow:document.documentElement.scrollWidth-innerWidth};
   const hit=el=>{
    const r=el.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;
    return el.contains(document.elementFromPoint(cx,cy))
   };
   for(const el of cells){
    const r=el.getBoundingClientRect(),n=Math.min(r.width,r.height);
    if(n<43.9&&stats.small.length<3)stats.small.push([el.className,Math.round(n*10)/10,el.parentElement.className]);
   }
   stats.visible=board.filter(hit).length;
   for(const el of (document.querySelector('[data-reach-row]')?board:new Set([board[0],board[Math.floor(board.length/2)],board.at(-1)]))){
    if(!el)continue;
    if(!hit(el)){
      el.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    }
    if(!hit(el))stats.off.push([el.className,el.parentElement.className,el.getBoundingClientRect().toJSON(),el.closest('[data-scroll-board]')?.scrollTop,document.elementFromPoint(el.getBoundingClientRect().x+el.getBoundingClientRect().width/2,el.getBoundingClientRect().y+el.getBoundingClientRect().height/2)?.outerHTML.slice(0,110)]);
   }
   stats.scrollers=document.querySelectorAll('[data-scroll-board]').length;
   stats.min=board.length?Math.min(...board.map(el=>{const b=el.getBoundingClientRect();return Math.min(b.width,b.height)})):null;
   stats.toggle=!!document.querySelector('.board-size');
   return stats
  });
  x.test.push({w,...result})
  const nav=page.locator('.board-map canvas');
  if(await nav.isVisible()){
   const pt=await nav.boundingBox();
   const read=()=>page.evaluate(()=>{const e=document.querySelector('[data-scroll-board]');return [e.scrollLeft,e.scrollTop]});
   const before=await read();
   await page.touchscreen.tap(pt.x+8,pt.y+8);await wait(180);
   x.test.at(-1).map={before,after:await read()};
  }
 }
 if(t.key==='second-46'){
    const toggle=page.locator('.mark-mode'),cell=page.locator('#surface .cell:enabled').first();
    await toggle.tap({timeout:3500});
    await cell.tap({timeout:3500});
    x.marked=await cell.evaluate(e=>[e.hasAttribute('data-excluded'),window.meshImages.get(getComputedStyle(e,'::after').backgroundImage.split('"')[1])]);
    await cell.tap({timeout:3500});x.cleared=await cell.evaluate(e=>!e.hasAttribute('data-excluded'));
    await toggle.tap({timeout:3500});
 }
 const tap=await page.evaluate(()=>{
   for(const el of document.querySelectorAll('#surface button:enabled,#board button:enabled,#moves button:enabled')){
     if(el.closest('dialog,.opt-key,[data-why],[hidden],[aria-disabled=true]'))continue;
     const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
     if(!r.width||!el.contains(document.elementFromPoint(x,y)))continue;
     if(el.matches('.animal-tile:not(.movable-tile)'))continue;
     window.hits={down:0,click:0,up:0};
     window.tapNode=el;window.tapBefore=el.getAttribute('aria-label');
     el.addEventListener('pointerup',()=>hits.up++,true);
     el.addEventListener('pointerdown',()=>hits.down++,true);
     el.addEventListener('click',()=>hits.click++,true);
     return {x,y,name:el.className}
   }
 });
 if(tap){
   await page.touchscreen.tap(tap.x,tap.y);await wait(300);
   x.tap={...tap,...await page.evaluate(()=>({...window.hits,changed:window.tapNode.getAttribute('aria-label')!==window.tapBefore}))};
 }
}
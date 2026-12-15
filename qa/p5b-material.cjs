// Executed in the game page, never in the model viewer. Record public faces only.
module.exports=function inspectMaterials(){
 const out=new Set([...window.boardSprites].map(k=>k+' arena.drawImage'));
 for(const e of document.querySelectorAll('main :is(#score,#stage,#board,#surface,#table,#actions,#moves,#dice,.keys,.balance-model,.bet-rail,.tray,.phrase-staff) *')){
   if(e.closest('dialog,[inert],[hidden]'))continue;
   const b=e.getBoundingClientRect();
   if(!b.width||!b.height||b.right<=0||b.bottom<=0||b.left>=innerWidth||b.top>=innerHeight)continue;
   let left=Math.max(0,b.left),top=Math.max(0,b.top),right=Math.min(innerWidth,b.right),bottom=Math.min(innerHeight,b.bottom);
   for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){
     const st=getComputedStyle(a);
     if(st.display==='contents')continue;
     if(st.opacity==='0'||st.visibility==='hidden'){right=-1;break}
     if(st.overflowX==='visible'&&st.overflowY==='visible')continue;
     const c=a.getBoundingClientRect();
     if(st.overflowX!=='visible'){left=Math.max(left,c.left);right=Math.min(right,c.right)}
     if(st.overflowY!=='visible'){top=Math.max(top,c.top);bottom=Math.min(bottom,c.bottom)}
   }
   if(right<=left||bottom<=top)continue;
   const names=[...e.classList].join('.'),object=e.dataset.object||e.dataset.part||'';
   let face='';
   if(e.matches('.season-face')&&e.dataset.mark)face=/^\d+$/.test(e.dataset.mark)?'number':'action';
   if(e.matches('.mah-tile:not(.mj-back)')){
     const q=(e.getAttribute('aria-label')||'')+e.textContent;
     face=(/赤/.test(q)?'aka-':'')+(/萬|만수/.test(q)?'man':/筒|통수/.test(q)?'pinzu':/索|삭수/.test(q)?'sou':/[東南西北白發中]/.test(q)?'honor':'');
   }
   if(e.matches('.card')&&!e.closest('.back,.card-back')){
     const rank=e.querySelector('.corner')?.textContent||'';
     face=/^[JQK]/.test(rank)?'court':/^(?:10|[2-9A])/.test(rank)?'pip':'';
   }
   if(e.dataset.cage&&e.style.cssText.includes('--cage-')&&getComputedStyle(e,'::after').borderStyle==='solid')face='cage-border';
   if(e.matches('.rule-stack')&&Number(e.dataset.stack)>0)face='discard-count';
   if(e.matches('.playing')){
     const label=e.querySelector('small')?.textContent;
     if(label==='이번 상금')face='reward';
     if(label==='내 뒷면')face='reverse-face';
   }
   const info=[names,object,face].filter(Boolean).join(' ');
   if(!info&&!e.matches('img,canvas,h3'))continue;
   const found=new Set();
   if(e.dataset.playMesh)found.add('canvas/'+e.dataset.playMesh);
   for(const part of [null,'::before','::after']){
     const css=getComputedStyle(e,part);
     if(css.opacity==='0'||css.visibility==='hidden'||part&&css.content==='none')continue;
     for(const m of [css.backgroundImage,css.content,css.borderImageSource].join(' ').matchAll(/url\("([^"]+)"\)/g)){
       const image=window.meshImages.get(m[1]);
       if(image)found.add(image);
     }
   }
   if(found.size)for(const image of found)out.add(image+' '+info);
   else if(info)out.add('dom '+info);
 }
 return [...out]
}

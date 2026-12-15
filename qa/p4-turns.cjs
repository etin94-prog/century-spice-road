// Sample local play controls only. DOM changes are not proof of legal moves.
const inspect=require('./p4-links.cjs');
module.exports=async(page,t,x,wait)=>{
 await page.setViewportSize({width:844,height:390});
 await wait(290);
 x.snapshots=[];x.taps=[];x.changes=0;
 const snap=async()=>{
   x.snapshots.push(await page.evaluate(inspect));
   if(!x.roles)x.roles={};
   const batch=await page.evaluate(()=>{
     const seen={};
     for(const e of document.querySelectorAll('main :is(.cell,.move,.piece,.bulb)')){
       if(!e.offsetWidth||e.closest('dialog,[hidden],.back,.card-back,[data-hidden=true]'))continue;
       const k=e.localName+'.'+[...e.classList].slice(0,3).join('.');
       if(seen[k])continue;
       seen[k]={part:e.dataset.part||e.dataset.object||'',button:e.matches('button'),children:[...e.children].map(c=>c.className).slice(0,3),label:(e.getAttribute('aria-label')||e.title||e.innerText||'').slice(0,50)}
     }
     return seen
   });
   Object.assign(x.roles,batch)
 };
 await snap();
 if(t.key==='piano'||t.key==='second-40'){
   const sample=()=>page.evaluate(()=>({notes:window.noteEvents||0,lamps:[...document.querySelectorAll('#surface .sculpt')].map(el=>el.dataset.lathe)}));
   await page.evaluate(()=>{
     if(!document.querySelector('.keys'))return;
     const original=OscillatorNode.prototype.start;
     OscillatorNode.prototype.start=function(...args){window.noteEvents=(window.noteEvents||0)+1;return original.apply(this,args)}
   });
   x.feedbackCheck=[await sample()];
   const target=page.locator(t.key==='piano'?'.keys button[data-note="0"]':'#surface .cell.legal').first();
   await target.tap({timeout:2400});await wait(350);x.feedbackCheck.push(await sample());
 }
 const expanded=process.argv[2]==='p4d-detail';
 for(let i=0;i<(expanded?22:10);i++){
   const tap=await page.evaluate(i=>{
     const selectors=['.pick-pop button','#actions button.move','#moves button.move','#surface button.legal','#board button.legal','#board button.piece','#surface button.cell','#surface button.playing','#moves button','#board button','#surface button','.keys button','#action'];
     const picks=new Map();
     for(const [index,sel] of selectors.entries())for(const el of document.querySelectorAll(sel)){
       if(picks.has(el)||!el.matches('button:enabled')||el.closest('dialog,[hidden],.opt-key,.ai-tray,[aria-disabled=true]')||/나가기|대국 기록|친구|새 게임|다시 시작|새 판|설정|공유/.test(el.textContent))continue;
       const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
       if(r.width<2||r.height<2||!el.contains(document.elementFromPoint(x,y)))continue;
       picks.set(el,{x,y,index,kind:el.className.slice(0,60)})
     }
     if(!picks.size)return null;
     const a=[...picks.values()],first=a[0].index;
     const pool=a.filter(o=>o.index===first);
     const tap=document.querySelector('.dots')?pool[0]:pool[(i*7+Math.floor(i/2))%pool.length];
     const text=()=>[...document.querySelectorAll('#surface,#board,#moves,#actions,#status')].map(n=>n.innerText+'|'+Array.from(n.querySelectorAll('button')).map(b=>b.className+b.disabled).join(',')).join('/');
     const before=text();window.turnChanged=()=>text()!==before;
     return tap;
   },i);
   if(!tap){await wait(340);continue}
   await page.mouse.click(tap.x,tap.y);x.taps.push(tap.kind);
   await wait(255);
   if(await page.evaluate(()=>window.turnChanged?.()))x.changes++;
   if(expanded||[2,6].includes(i))await snap()
 }
 await wait(360);await snap();
 x.details=await page.evaluate(()=>{
   const get=sel=>[...document.querySelectorAll(sel)].map(el=>{
     const images=[null,'::before','::after'].flatMap(p=>[...getComputedStyle(el,p).backgroundImage.matchAll(/url\("([^"]+)"\)/g)].map(m=>window.meshImages.get(m[1]))).filter(Boolean);
     return [el.className,images];
   });
   return {barriers:get('[data-lathe=barrier]'),dice:get('#board [data-pips]'),floor:get('#board [data-label="바닥"] .piece'),stones:get('body[data-game=go] #board .grid :is(.t3,.t4)')}
 });
 x.plan=await page.evaluate(()=>{
   const open=document.getElementById('largeActions');if(!open||document.querySelector('dialog[open]'))return null;
   document.getElementById('tableAngle').click();open.click();
   const d=document.querySelector('.large-actions'),boxes=[...d.querySelectorAll('.plan button,.plan i')].map(el=>el.getBoundingClientRect());
   const result={buttons:d.querySelectorAll('.plan button').length,markers:d.querySelectorAll('.plan i').length,
     overlap:boxes.some((a,i)=>boxes.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))};
   d.close();return result
 });
 if(['ww-2','ww-6','ww-29','second-32'].includes(t.key)){
   x.lesson=await page.evaluate(key=>{
     window.showTableScene(key,()=>{});
     const d=document.querySelector('dialog.table-film');
     const next=[...d.querySelectorAll('button')].find(el=>el.textContent==='다음 수');
     const counts=[];
     const steps=window.tableScenes[key].steps;
     for(let n=0;n<=steps.length;n++){
       counts.push([...d.querySelectorAll('[data-mesh-lesson]')].filter(el=>getComputedStyle(el).backgroundImage.includes('data:image/png')).length);
       if(n<steps.length)next.click()
     }
     d.close();return counts
   },t.key)
 }
};

const inspect=require('./p4-links.cjs');
exports.fixture=async key=>{
 if(key==='second-1'){
   const {newGame,legal,move,faces}=await import('../dist/second-engine.js?v=p4c');
   for(let g=0;g<12;g++){
     const s=newGame(1,undefined,'Medium');
     for(let i=0;i<60&&!s.end;i++){
       const o=legal(s);move(s,o[(31*i+g*13)%o.length]);
       if(!s.turn&&!s.end&&faces(s).some(f=>f.cls.startsWith('wall-t wall-l')&&!f.text))return ['second-table-v1-1',{state:s,history:[]}]
     }
   }
   throw Error('wall fixture not found')
 }
 if(key==='salon-six'){
   const {state}=await import('../dist/salon-core.mjs');
   const {engines}=await import('../dist/salon-room-engine.mjs');
   for(let i=0;i<500;i++){
     const s=state('six',2);
     engines.six(s);
     if(s.hands[0][0]!==1)continue;
     for(let j=0;j<2;j++)engines.six(s).moves[0].run();
     if(s.queue&&s.p===0)return ['salon-v1-six',s]
   }
   throw Error('six fixture not found')
 }
 return null
};
exports.test=async(page,t,x,wait)=>{
 await page.setViewportSize({width:844,height:390});await wait(440);
 x.roles={};x.snapshots=[];
 const sel={'second-1':'button.cell.wall-t.wall-l','salon-six':'button.move.t0','ww-24':'button.piece'}[t.key];
 for(let n=0;n<30;n++){
   const result=await page.evaluate(sel=>{
     const e=Array.from(document.querySelectorAll('main '+sel)).find(el=>el.getClientRects().length&&el.localName+'.'+[...el.classList].slice(0,3).join('.')===sel);
     if(e)return {label:e.getAttribute('aria-label')||e.title||e.innerText,children:[...e.children].map(c=>c.className)};
     if(sel==='button.piece'){
       const card=document.querySelector('button.count-pick:enabled')||document.querySelector('button.pres-group.movable:enabled')||document.querySelector('#surface button.primary:enabled');
       card?.click()
     }
   },sel);
   if(result){x.roles[sel]=result;x.snapshots.push(await page.evaluate(inspect));return}
   await wait(425)
 }
 throw Error('missing '+sel)
};

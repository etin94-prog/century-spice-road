// A press is a preview only. The engine remains the sole owner of click/drag.
(() => {
 const root=document.documentElement;
 if(root.dataset.shelf==='second-piano'){
   document.querySelector('#demoNotes')?.after(window.tableClip('piano'));
 }else if(root.dataset.shelf==='vegas'){
   const modal=document.querySelector('#modal');
   const mount=()=>{
     if(modal.open&&modal.querySelector('#title')?.textContent==='플레이 방법'&&!modal.querySelector('.film-clip'))
       modal.querySelector('#body').prepend(window.tableClip('vegas'));
   };
   new MutationObserver(mount).observe(modal,{attributes:true,childList:true,subtree:true});
   mount();
 }
 const scope='main :is(#surface,.play-area,#casinos,#action,#table,#dice,.keys,#tray,#board,.felt,#moves,#actions,#controls,.hand)';
 const target='button:not(:disabled),[role="button"],[data-move],.key,.movable';
 const lens=document.createElement('div');
 lens.className='craft-lens';lens.hidden=true;lens.setAttribute('aria-hidden','true');
 document.body.append(lens);
 let held,timer;
 function release(){
   if(!held)return;
   clearTimeout(timer);
   held.removeAttribute('data-holding');
   document.querySelectorAll('[data-forecast]').forEach(x=>delete x.dataset.forecast);
   lens.hidden=true;lens.replaceChildren();held=null
 }
 function show(el){
   if(held!==el||!el.isConnected||document.querySelector('.finger-preview'))return release();
   let rect=el.getBoundingClientRect();
   const detail={marks:[],message:''};
   el.dispatchEvent(new CustomEvent('table-preview',{detail,bubbles:true}));
   const profile=window.tableRelief;
   if(profile){
     const name=document.createElement('small');name.textContent=profile.label;
     lens.append(name);
     if(!detail.message)detail.message=profile.tip;
   }
   for(const mark of detail.marks)if(mark)mark.dataset.forecast='';
   const title=el.getAttribute('aria-label')||el.title||el.dataset.craftLabel||el.innerText?.trim();
   const icon=el.querySelector('img,svg');
   if(icon){
     const clone=icon.cloneNode(true);
     clone.removeAttribute('id');clone.removeAttribute('style');lens.append(clone)
   }
   if(!icon){
     const face=el.querySelector('.sculpt,.piece-art,.model,.stone,.hand-card,.pawnModel,.cut-gem,.worker,.garden-token,.ring,.salon-accessory')||el;
     const image=getComputedStyle(face).backgroundImage;
     if(image.includes('url(')){
       const faceCopy=document.createElement('i');faceCopy.className='facet';faceCopy.style.backgroundImage=image;lens.append(faceCopy)
     }
   }
   if(title){const strong=document.createElement('strong');strong.textContent=title;lens.append(strong)}
   if(detail.message){const line=document.createElement('span');line.textContent=detail.message;lens.append(line)}
   if(!lens.childElementCount)return;
   const parent=document.fullscreenElement||document.body;
   if(lens.parentElement!==parent)parent.append(lens);
   lens.hidden=false;
   lens.style.left=Math.max(6,Math.min(innerWidth-lens.offsetWidth-6,rect.left+rect.width/2-lens.offsetWidth/2))+'px';
   lens.style.top=(rect.top>lens.offsetHeight+22?rect.top-lens.offsetHeight-16:Math.max(6,Math.min(innerHeight-lens.offsetHeight-6,rect.bottom+16)))+'px';
 }
 document.addEventListener('pointerdown',e=>{
   release();
   if(!e.isPrimary||e.button!==0||e.target.closest('dialog'))return;
   const el=e.target.closest(target);
   if(!el||!el.closest(scope))return;
   held=el;el.dataset.holding='';
   timer=setTimeout(()=>show(el),235)
 },{capture:true,passive:true});
 for(const name of ['pointerup','pointercancel','scroll','visibilitychange','dragstart','blur'])window.addEventListener(name,e=>{if(name!=='blur'||e.target===window)release()},true);
 document.addEventListener('pointermove',e=>{
   if(held&&!held.contains(document.elementFromPoint(e.clientX,e.clientY)))release()
 },{passive:true});
})();

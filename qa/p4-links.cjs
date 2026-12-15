// The baseline stays fixed. Match the same first three classes used by snapshot().
function inspect(){
 const found={},root=document.querySelector('main');
 const cache=new WeakMap();
 function check(el){
   if(cache.has(el))return cache.get(el);
   const hits=[],art=[];
   const rect=el.getBoundingClientRect();
   if(rect.width&&rect.height){
     if(el.dataset.playMesh)hits.push('canvas/'+el.dataset.playMesh);
     for(const pseudo of [null,'::before','::after']){
       const css=getComputedStyle(el,pseudo);
       if(css.visibility==='hidden'||css.opacity==='0'||pseudo&&css.content==='none')continue;
       for(const m of (css.backgroundImage+' '+css.borderImageSource+' '+css.maskImage+' '+css.content).matchAll(/url\("([^"]+)"\)/g)){
         const k=window.meshImages.get(m[1]);if(k)hits.push(k+(pseudo||''));
         else art.push(m[1].split('/art/').at(-1).slice(0,75))
       }
     }
   }
   const v={hits,art};cache.set(el,v);return v
 }
 for(const e of root.querySelectorAll('.piece,.cell,.playing,.hand-card,.move,.heap-choice,.casino,.animal-tile,.arena,.rider,.model,.sculpt,.pawnModel,.garden-token,.glass-hit,.die,.domino,.heap-token,.component-wall,.tower,.bulb,.boat-art,.cut-gem,.sim-vertex,.vegas-held,.vegas-bill,.row,.deck,.pile,.stock,.card-back,.mah-tile,.keys button,.stack,.tray-stone,.point,.hand,.sculpt.fallen,.component-painted,.tally,.chip,.pit,.wall,.flag,.peg,.key,.rail,.lineMap,.pawn,.ball,.slot')){
   const b=e.getBoundingClientRect();if(!b.width||!b.height||e.closest('[hidden],dialog'))continue;
   const selector=e.localName+'.'+[...e.classList].slice(0,3).join('.');
   const {hits,art}=check(e),sub=[],children=[];
   for(const c of e.querySelectorAll('*')){
     const v=check(c);if(v.hits.length)sub.push(...v.hits);
     if(c.parentElement===e)children.push(c.localName+'.'+c.classList[0])
   }
   const info={self:[...new Set(hits)],sub:[...new Set(sub)],art:[...new Set(art)],children:[...new Set(children)],part:e.dataset.part||e.dataset.object||'',size:[Math.round(b.width),Math.round(b.height)]};
   const a=found[selector]??=[];if(!a.some(t=>JSON.stringify(t)===JSON.stringify(info)))a.push(info)
 }
 return found
}
module.exports=inspect;

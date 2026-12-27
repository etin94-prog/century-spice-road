'use strict';
// Loaded by the tables that have TV mode, before their own view.
// The shared screen of TV mode (board-tv.html).
const bigScreen=()=>document.documentElement.hasAttribute('data-tv');
// On the shared screen only what changed is built again: a whole new table in the middle of a flight costs frames.
function paint(box,html){
  if(!bigScreen()){box.innerHTML=html;return;}
  const next=document.createElement('template');next.innerHTML=html;
  const sync=(old,fresh)=>[...fresh.childNodes].forEach((node,j)=>{
    const now=old.childNodes[j],row=node.classList?.contains('row');
    if(row&&now?.classList?.contains('row')&&now.childNodes.length===node.childNodes.length){sync(now,node);return;}
    const print=node.outerHTML??node.data;
    if(now?.printed===print)return;
    if(row)node.childNodes.forEach(c=>{c.printed=c.outerHTML??c.data;});
    node.printed=print;
    if(now)now.replaceWith(node);else old.append(node);
  });
  while(box.childNodes.length>next.content.childNodes.length)box.lastChild.remove();
  sync(box,next.content);
}

// Tells the player when a file of the page did not come, or is very late, instead of leaving a half-made page.
// It is the first script of the page and needs nothing else.
(function(){
  let box=null,late=false;
  function show(text){
    if(!document.body){document.addEventListener('DOMContentLoaded',()=>show(text),{once:true});return;}
    if(!box){
      box=document.createElement('div');box.id='loadGuard';box.setAttribute('role','alert');
      box.style.cssText='position:fixed;z-index:99;left:50%;bottom:24px;transform:translateX(-50%);box-sizing:border-box;width:min(92vw,26rem);padding:14px;border:1px solid #ff9d8a;border-radius:14px;background:#2a1414;color:#fff0e6;font:600 15px/1.45 system-ui';
      const words=document.createElement('p');words.style.margin='0 0 8px';box.append(words);
      for(const [label,run] of [['다시 열기',()=>location.reload()],['닫기',hide]]){
        const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=run;
        b.style.cssText='min-height:48px;margin-right:8px;padding:0 14px';box.append(b);
      }
      document.body.append(box);
    }
    box.firstChild.textContent=text;
  }
  function hide(){box?.remove();box=null;}
  addEventListener('error',event=>{
    const node=event.target,file=node?.localName==='script'?node.src:node?.localName==='link'&&node.rel==='stylesheet'?node.href:'';
    if(!file||!file.startsWith(location.origin))return;
    late=false;show('게임 파일을 일부 받지 못했습니다. 연결을 확인하고 다시 여세요. 저장한 대국은 그대로입니다.');
  },true);
  const timer=setTimeout(()=>{late=true;show('게임 파일을 받는 데 오래 걸리고 있습니다. 저장한 대국은 그대로입니다.');},15000);
  document.addEventListener('DOMContentLoaded',()=>{clearTimeout(timer);if(late)hide();});
})();

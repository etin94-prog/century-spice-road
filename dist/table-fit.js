(() => {
  for (const dialog of document.querySelectorAll('dialog:is(#guide,#help,#dialog,#modal)')) {
    const close = document.createElement('button');
    close.className='quick-close';
    close.type='button';
    close.textContent='닫기';
    close.onclick=()=>dialog.close('close');
    new MutationObserver(()=>{
      if(dialog.open && (dialog.id!=="modal" || dialog.querySelector("#title")?.textContent==="플레이 방법") && !dialog.querySelector('#confirm:not([hidden])')) {
        dialog.prepend(close);
        dialog.scrollTop=0;
      } else close.remove();
    }).observe(dialog,{attributes:true,attributeFilter:['open']});
  }
})();
document.querySelector('#modal #body')?.addEventListener('click',e=>{
  if(e.target.id!=='vegasDemo')return;
  const tray=document.querySelector('#demoRoll');
  const hint=document.createElement('p'),slot=document.createElement('div');
  slot.textContent='③ 카지노  ';
  hint.textContent='③을 눌러 같은 눈 두 개를 함께 놓으세요.';
  tray.replaceChildren(hint,slot);
  cardAudio.cue('roll');
  const dice=[3,5,3,1].map(face=>{
    const die=document.createElement('button');
    die.textContent='⚀⚁⚂⚃⚄⚅'[face-1];
    die.setAttribute('aria-label',face+' 눈');
    die.style.cssText='font-size:34px;min-width:46px;min-height:46px';
    die.onclick=()=>{
      if(face!==3){hint.textContent='이번에는 ③ 두 개를 찾아보세요.';return}
      for(const d of dice){
        if(d.textContent===die.textContent){
          const from=d.getBoundingClientRect();
          slot.append(d);
          const to=d.getBoundingClientRect();
          if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
            d.animate([{translate:(from.x-to.x)+'px '+(from.y-to.y)+'px'},{translate:'0 0'}],{duration:480});
        }
        d.disabled=true;
      }
      cardAudio.cue('chipStack');
      hint.textContent='③ 두 개를 배치했어요. 다음 차례에 남은 두 개를 다시 굴리세요.';
    };
    tray.append(die);return die;
  });
});

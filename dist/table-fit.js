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
      const quiz=document.createElement('section');
      quiz.className='tie-quiz';
      quiz.innerHTML='<p>정산 연습 · 내 주사위 2개, 파랑 2개, 노랑 1개입니다. 가장 큰 지폐를 누가 받나요?</p><button>나</button><button>파랑</button><button>노랑</button><output aria-live="polite"></output>';
      const answer=quiz.querySelector('output');let hinted=false;
      quiz.querySelectorAll('button').forEach((b,i)=>{
        b.type='button';b.style.cssText='min-height:44px;min-width:52px;margin:4px';
        b.onclick=()=>{
          if(i!==2){hinted=true;answer.textContent='같은 개수로 동점인 두 사람을 빼고 다시 골라 보세요.';cardAudio.cue('tick');return}
          quiz.querySelectorAll('button').forEach(c=>c.disabled=true);
          window.studioSession?.complete(!hinted);
          answer.textContent='정답! 두 명이 함께 제외되어 1개만 놓은 노랑이 가장 큰 지폐를 받아요.';
          cardAudio.cue('chipStack')
        }
      });
      tray.append(quiz);
    };
    tray.append(die);return die;
  });
});

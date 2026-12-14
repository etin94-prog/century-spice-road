(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Keep the optional recordings off the initial download path.
  window.tableClip = key => {
    if (!/^(salon-[a-z0-9-]+|ww-\d+|second-\d+|blackjack|poker|vegas|piano)$/.test(key)) return null;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'film-clip';
    button.textContent = '첫 수 영상 보기';
    button.onclick = () => {
      const dialog = document.createElement('dialog');
      dialog.className = 'clip-player';
      dialog.innerHTML = '<video controls playsinline muted aria-label="첫 수 자막 영상"></video><button type="button">닫기</button>';
      document.body.append(dialog);
      const video = dialog.querySelector('video');
      video.src = 'art/tutorial-'+key+'.mp4?v=lesson4';
      const speed=document.createElement('button');
      speed.textContent='천천히 보기';
      speed.onclick=()=>{
        video.playbackRate=video.playbackRate===1?.65:1;
        speed.textContent=video.playbackRate===1?'천천히 보기':'기본 속도로';
      };
      const back=document.createElement('button');
      back.textContent='3초 전으로';
      back.onclick=()=>{video.currentTime=Math.max(0,video.currentTime-3)};
      const loop=document.createElement('button'),tip=document.createElement('p');
      tip.className='clip-tip';
      const predict=document.createElement('button');
      predict.type='button';predict.textContent='다음 수 맞혀 보기';
      let predictAt=null;
      predict.onclick=()=>{
        if(from!==null)loop.click();
        if(predictAt!==null){predictAt=null;predict.textContent='다음 수 맞혀 보기';return}
        video.currentTime=0;predictAt=Math.max(.55,video.duration*.37);
        predict.textContent='자동 멈춤 취소';resume();
      };
      predict.disabled=true;
      video.addEventListener('loadedmetadata',()=>{predict.disabled=!Number.isFinite(video.duration)});
      video.addEventListener('timeupdate',()=>{
        if(predictAt===null||video.currentTime<predictAt)return;
        video.pause();predictAt=null;predict.textContent='다음 수 맞혀 보기';
        tip.textContent='어떤 행동이 이어질까요? 재생해서 확인하세요.';
      });
      video.addEventListener('playing',()=>{tip.textContent=window.tableRelief?.tip||window.lessonTexts?.[key]?.[0]||'다음 수를 살펴보세요.'});
      tip.textContent=window.tableRelief?.tip||window.lessonTexts?.[key]?.[0]||'먼저 움직이는 구성품을 살펴보세요.';
      loop.textContent='이 구간 반복';
      loop.disabled=true;
      loop.setAttribute('aria-pressed','false');
      let from=null,to=0;
      const resume=()=>video.play().catch(()=>{tip.textContent='재생 버튼을 눌러 이어 보세요.'});
      video.onloadedmetadata=()=>{loop.disabled=!Number.isFinite(video.duration)||!video.duration};
      loop.onclick=()=>{
        if(from===null){
          predictAt=null;predict.textContent='다음 수 맞혀 보기';
          from=Math.max(0,Math.min(video.currentTime-1,video.duration-3));
          to=Math.min(video.duration,from+3);
          video.currentTime=from;
          resume();
        }else from=null;
        loop.setAttribute('aria-pressed',String(from!==null));
        loop.textContent=from===null?'이 구간 반복':'반복 해제';
      };
      const rewind=()=>{
        if(from!==null&&!video.seeking&&(video.ended||video.currentTime>=to||video.currentTime<from-.05)){
          video.currentTime=from;
          if(video.ended||video.paused)resume();
        }
      };
      video.ontimeupdate=rewind;
      video.addEventListener('ended',rewind);
      video.onerror=()=>{tip.textContent='영상을 불러오지 못했어요. 닫고 판 위에서 연습해 보세요.'};
      back.addEventListener('click',()=>{if(from!==null)loop.click()});
      dialog.append(speed,back,loop,predict,tip);
      dialog.setAttribute('aria-label','첫 수 영상');
      dialog.querySelector('button').onclick = () => dialog.close();
      dialog.onclose = () => { from=null;video.pause();video.removeAttribute('src');video.load();dialog.remove(); };
      dialog.showModal();
      const learn = document.querySelector("#learn:not([hidden])");
      if (learn || (window.tableScenes?.[key] && window.lessonTexts?.[key])) {
        const demo=document.createElement('button');
        demo.textContent='한 수씩 따라 보기';
        demo.onclick=()=>{dialog.close();if(learn)return learn.click();window.showTableScene(key,()=>document.querySelector('dialog[open]')?.close())};
        dialog.append(demo);
        video.onended=()=>{if(from===null)demo.focus()};
      }
      video.play().catch(()=>{});
    };
    return button;
  };

  window.showTableScene = (key, begin) => {
    const {start, steps} = window.tableScenes[key];
    const [goal, act] = window.lessonTexts[key];
    const panel = document.createElement('dialog');
    panel.className = 'table-film';
    panel.setAttribute('aria-label','동작 시범');
    panel.innerHTML = `<header><strong></strong><button aria-label="시범 닫기">닫기</button></header>
      <p></p><div class="film-board"></div><output aria-live="polite"></output>
      <div class="film-controls"><button>일시정지</button><button>따라 하기</button><button>실전으로</button></div>`;
    const board = panel.querySelector('.film-board'), caption = panel.querySelector('output');
    const [close, play, tryIt, live] = panel.querySelectorAll('button');
    const title = panel.querySelector('strong'), summary = panel.querySelector('p');
    const draggable = /^(ww-(33|35|36|37|38|41|44|45|48)|second-35)$/.test(key);
    let drag,guide,challenge=false,misses=0,reveal=false;
    const quiz=document.createElement('button');
    quiz.type='button';quiz.className='film-quiz';quiz.textContent='혼자 풀기';
    quiz.onclick=()=>{challenge=true;misses=0;reset(true)};
    tryIt.after(quiz);
    const notebook=window.studioSession;
    let retryAt=notebook?.snapshot().revisit??-1,reviewing=false,noted=false;
    const retry=document.createElement('button');
    retry.type='button';retry.className='studio-revisit';retry.textContent='틀린 수 복습';
    retry.onclick=()=>{
      if(!steps[retryAt]||steps[retryAt].result)return;
      seek(retryAt);challenge=true;practice=true;paused=false;misses=0;noted=false;reviewing=true;cue()
    };
    quiz.after(retry);
    const pace=document.createElement('button');
    pace.type='button';pace.textContent='천천히 보기';pace.setAttribute('aria-pressed','false');
    let slow=false;
    pace.onclick=()=>{slow=!slow;pace.textContent=slow?'기본 속도':'천천히 보기';pace.setAttribute('aria-pressed',String(slow));cue()};
    play.after(pace);

    function demonstrate(){
      const step=steps[index],cell=cells[step?.tap];
      if(!cell||!practice||step.result)return;
      if(challenge){misses++;retryAt=index;notebook?.flag(index);reveal=true;cue()}
      guide?.cancel();
      const dest=cells[Number(cell.dataset.to)];
      caption.textContent=(Math.floor(step.tap/5)+1)+'행 '+(step.tap%5+1)+'열'+(dest?'에서 점선까지 밀기':'을 눌러 보세요')+' · '+step.caption;
      if(reduced.matches)return;
      if(dest&&cell.firstChild){
        const r=cell.getBoundingClientRect(),to=dest.getBoundingClientRect();
        guide=cell.firstChild.animate([{translate:'0 0'},{translate:(to.x-r.x)+'px '+(to.y-r.y)+'px',offset:.68},{translate:'0 0'}],{duration:1100,easing:'ease-in-out'});
      }else guide=cell.animate([{boxShadow:'inset 0 0 0 5px #ffd972'},{boxShadow:'inset 0 0 0 1px #ffd972'}],{duration:480,iterations:2});
    }
    function clearDrag() {
      if (drag) drag.piece.style.translate = '';
      drag = null;
    }
    const cells = Array.from({length:15}, (_,i) => {
      const cell = document.createElement('button');
      cell.onpointerdown = e => {
        guide?.cancel();
        if (!cell.classList.contains('slide') || !practice || !e.isPrimary) return;
        const to = cells[Number(cell.dataset.to)].getBoundingClientRect();
        const from = cell.getBoundingClientRect();
        drag = {id:e.pointerId, piece:cell.firstChild, x:e.clientX, y:e.clientY,
          dx:to.x-from.x, dy:to.y-from.y};
        cell.setPointerCapture(e.pointerId);
      };
      cell.onpointermove = e => {
        if (drag?.id!==e.pointerId) return;
        const {dx,dy,x,y,piece} = drag;
        const t = Math.max(0,Math.min(1,((e.clientX-x)*dx+(e.clientY-y)*dy)/(dx*dx+dy*dy)));
        if (!reduced.matches) piece.style.translate = dx*t+'px '+dy*t+'px';
      };
      cell.onpointercancel = cell.onlostpointercapture = clearDrag;
      cell.onpointerup = e => {
        if (drag?.id!==e.pointerId) return;
        const {dx,dy,x,y} = drag;
        clearDrag();
        if (Math.hypot(e.clientX-x,e.clientY-y)<8) return;
        // The subsequent compatibility click must not also perform the next beat.
        cell.addEventListener('click',event=>event.stopImmediatePropagation(),{capture:true,once:true,signal:AbortSignal.timeout(400)});
        if (((e.clientX-x)*dx+(e.clientY-y)*dy) > .4*(dx*dx+dy*dy)) advance();
        else demonstrate();
      };
      cell.onclick = () => {
        if (!practice || index >= steps.length || steps[index].result) return;
        if (i !== steps[index].tap) {
          window.tableStepSound?.(false);
          demonstrate();
          return;
        }
        advance();
      };
      board.append(cell);
      return cell;
    });
    const colors = {R:'빨강',B:'파랑',K:'검정',W:'흰색',Y:'노랑',G:'초록','?':'뒷면'};
    function update(change) {
      for (const item of change.split(' ')) {
        if (item.includes('>')) {
          const [a,b] = item.split('>').map(Number), piece = cells[a].firstChild;
          const from = cells[a].getBoundingClientRect(), to = cells[b].getBoundingClientRect();
          cells[b].replaceChildren(piece);
          if (!reduced.matches) piece.animate([
            {transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale(1.1)'},
            {transform:'none'}], {duration:480,easing:'ease-out'});
        } else {
          const [pos,value] = item.split(':');
          const cell = cells[pos];
          cell.replaceChildren();
          if (!value) continue;
          const piece = document.createElement('span');
          piece.dataset.ink = value;
          piece.textContent = colors[value] ? '' : value;
          const die = '⚀⚁⚂⚃⚄⚅'.indexOf(value);
          if (die >= 0) {
            piece.style.background = 'center/contain no-repeat url(art/coach-die-'+(die+1)+'.webp)';
            piece.style.color = 'transparent';
          }
          cell.append(piece);
        }
      }
    }
    let index, timer, practice, paused;
    function seek(position) {
      challenge=false;reveal=false;
      clearTimeout(timer);
      paused=true;
      practice=false;
      cells.forEach(c=>c.replaceChildren());
      update(start);
      index=0;
      while(index<position) update(steps[index++].change);
      cue();
    }
    const previous=document.createElement('button'), next=document.createElement('button');
    previous.textContent='이전 수';next.textContent='다음 수';
    previous.onclick=()=>seek(index-1);
    next.onclick=()=>seek(index+1);
    play.before(previous); play.after(next);
    function cue() {
      retry.hidden=retryAt<0||!steps[retryAt]||!!steps[retryAt].result||index===retryAt&&challenge&&!reveal;
      pace.hidden=!!practice;
      previous.disabled=index===0;
      next.disabled=index===steps.length;
      clearTimeout(timer);
      guide?.cancel();clearDrag();
      const step = steps[index];
      const hiddenHint=challenge&&practice&&!reveal&&!step?.result;
      quiz.textContent=challenge?'다시 도전':'혼자 풀기';
      const slide = draggable && step && !step.result && step.change.split(' ').find(item=>item.startsWith(step.tap+'>'));
      const destination = slide ? Number(slide.split('>')[1]) : -1;
      title.textContent = step ? (step.result?'결과':challenge?'혼자 풀기':practice?'따라 하기':'동작 시범')+'  '+(index+1)+' / '+steps.length : '시범 끝 · 실전 준비';
      summary.textContent = step ? goal : act;
      cells.forEach((cell,i) => {
        const ink = cell.firstChild?.dataset.ink;
        cell.disabled = !practice || !step || !!step.result;
        cell.classList.toggle('cue',!hiddenHint&&step?.tap===i && !step.result);
        cell.classList.toggle('slide',!hiddenHint&&destination>=0 && step.tap===i);
        cell.classList.toggle('landing',!hiddenHint&&i===destination);
        cell.dataset.to = destination;
        cell.setAttribute('aria-label', (Math.floor(i/5)+1)+'행 '+(i%5+1)+'열 '+(colors[ink]||ink||'빈칸')+(!hiddenHint&&step?.tap===i?' · 여기':''));
      });
      caption.textContent = step ? step.caption + (practice && slide?' · 점선 쪽으로 밀기':'') :
        (practice?'잘했어요! 이제 실제 판에서 해 보세요.':'따라 하기를 누르면 직접 짚어 볼 수 있어요.');
      play.textContent = !step || practice ? '다시 보기' : paused ? '계속 보기' : '일시정지';
      if(challenge&&practice){
        if(!step)caption.textContent=misses?'도움 '+misses+'회 · 다시 도전해 보세요.':'도움 없이 마쳤어요. 실전에서 한 수 두어 보세요.';
        else if(hiddenHint)caption.textContent=act;
        if(!step&&!noted){
          noted=true;
          if(!reviewing){
            const run=notebook?.complete(misses===0);
            if(!misses){retryAt=-1;retry.hidden=true;if(run)caption.textContent+=' · 연속 '+run+'회'}
          }else if(!misses){
            notebook?.flag(-1);retryAt=-1;retry.hidden=true;
            caption.textContent='복습 성공! 처음부터 혼자 풀어 보세요.'
          }
        }
      }
      tryIt.textContent = practice&&!challenge ? '처음부터' : '따라 하기';
      if (step && (!practice || step.result) && !paused)
        timer = setTimeout(advance,(slow?1.65:1)*(step.result?950:Math.min(5300,Math.max(1750,step.caption.length*85+700))));
    }
    function advance() {
      reveal=false;
      window.tableStepSound?.(true,steps[index].change.includes('>'),!practice);
      update(steps[index++].change);
      cue();
    }
    function reset(manual) {
      reviewing=noted=false;practice = manual;reveal=false;if(!manual)challenge=false;
      paused = false;
      index = 0;
      cells.forEach(c => c.replaceChildren());
      update(start);
      cue();
    }
    play.onclick = () => {
      if (practice || index===steps.length) return reset(false);
      paused = !paused;
      cue();
    };
    tryIt.onclick = () => {challenge=false;reset(true)};
    close.onclick = () => panel.close();
    live.onclick = () => { panel.close(); begin(); };
    const suspend=()=>{if(document.hidden&&!practice){paused=true;cue()}};
    document.addEventListener('visibilitychange',suspend);
    panel.onclose = () => { document.removeEventListener('visibilitychange',suspend);guide?.cancel();clearTimeout(timer); panel.remove(); };
    document.body.append(panel);
    reset(false);
    panel.showModal();
  };
})();

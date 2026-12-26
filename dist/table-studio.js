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
      video.src = 'art/tutorial-'+key+'.mp4?v=p7-4';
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
      // Pause hint timing during a manual scrub and keep its text synchronized.
      video.addEventListener('seeking',()=>{
        if(predictAt!==null&&video.currentTime>predictAt+.35){
          predictAt=null;predict.textContent='다음 수 맞혀 보기';
        }
      });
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
    const help=document.createElement('button');
    help.type='button';help.className='film-hint';help.textContent='힌트 보기';
    help.onclick=()=>{
      if(!challenge||!practice||!steps[index]||steps[index].result)return;
      demonstrate(null);
      if(!reasons[key]?.[index])summary.textContent=goal;
    };
    caption.setAttribute('aria-live','polite');
    pace.onclick=()=>{slow=!slow;pace.textContent=slow?'기본 속도':'천천히 보기';pace.setAttribute('aria-pressed',String(slow));cue()};
    play.after(pace,help);

    const reasons={
      'ww-7':['지금은 빨간 돌 두 개 사이의 빈 육각형을 찾으세요.','다음 돌은 이미 놓인 빨간 돌과 변을 맞대야 길이 이어져요.'],
      'ww-10':['검은 돌 네 개가 이어진 가로줄의 오른쪽 끝이 비어 있어요.'],
      'ww-12':['도착점보다 먼저 왼쪽 아래의 빨간 구슬을 고르세요.','가운데 파란 구슬을 뛰어넘어 같은 방향의 빈자리에 착지하세요.'],
      'ww-30':['가운데는 이미 공개된 패예요. 고리의 왼쪽 위 뒷면을 선택해 보세요.'],
      'ww-47':['맨 아래 빨간 공 네 개 옆으로 두 개가 떨어질 열을 찾으세요.'],
      'second-19':['한 개도 뺄 수 있지만 이번에는 두 번째 핀부터 두 개를 빼 볼게요.','첫 핀 바로 오른쪽에 붙은 핀을 고르세요.'],
      'second-20':['한 개만 남은 핀은 뺄 수 없어요. 연달아 있는 두 핀 중 왼쪽부터 짚으세요.','사이에 빈자리가 있으면 한 쌍으로 뺄 수 없어요.'],
      'second-27':['가로로 놓인 두 표시 옆을 짚어 위험한 줄을 먼저 확인해요.','셋이 이어진 판은 닫혀요. 마지막 남은 판(판3)을 닫는 쪽이 지니 그 판을 짚어 확인해요.'],
      'second-28':['앞선 두 돌과 띄우지 말고 바로 옆으로 이어 보세요.'],
      'ww-2':['세 변이 이미 채워져 있어요. 마지막 빈 변을 찾으세요.'],
      'ww-6':['세 번째 검은 돌을 놓으면 한 줄이 완성돼요.','지금은 이동이 아니라 흰 돌 하나를 빼는 차례예요.'],
      'ww-8':['뛰어넘을 수 있는 내 말부터 선택하세요.','상대 말을 넘어 대각선의 빈칸에 도착해야 해요.'],
      'ww-29':['먼저 덱에서 패를 공개하세요.','숫자 3은 왼쪽에서 세 번째 칸이에요.','새로 뒤집은 2를 놓을 위치를 찾으세요.'],
      'second-32':['빈칸을 누르기 전에 내 말부터 선택하세요.','이동은 직선 또는 대각선이에요. 이번에는 표시된 칸으로 가세요.','한 번 이동한 뒤에는 도착한 자리에서 빈칸을 봉쇄해야 해요.']
    };
    function demonstrate(wrong,dragMiss=false){
      const step=steps[index],cell=cells[step?.tap];
      if(!cell||!practice||step.result)return;
      if(challenge){misses++;retryAt=index;notebook?.flag(index);reveal=true;cue()}
      guide?.cancel();
      const dest=cells[Number(cell.dataset.to)];
      const why=dragMiss?'이동 방향을 따라 점선 칸 쪽으로 더 밀어 보세요.':reasons[key]?.[index];
      summary.textContent=why||((wrong?.firstChild?'누른 말':'누른 칸')+'은 이번 시범의 선택과 달라요.');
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
        const a=e.clientX-x,b=e.clientY-y,d2=dx*dx+dy*dy;
        const progress=(a*dx+b*dy)/d2,lateral=Math.abs(a*dy-b*dx)/Math.sqrt(d2);
        if(progress>.4&&progress<1.65&&lateral<=Math.max(22,cell.offsetWidth*.62))advance();
        else{window.tableStepSound?.(false);demonstrate(cell,true)}
      };
      cell.onclick = () => {
        if (!practice || index >= steps.length || steps[index].result) return;
        if (i !== steps[index].tap) {
          window.tableStepSound?.(false);
          demonstrate(cell);
          return;
        }
        advance();
      };
      board.append(cell);
      return cell;
    });
    const colors = {R:'빨강',B:'파랑',K:'검정',W:'흰색',Y:'노랑',G:'초록','?':'뒷면'};
    function update(change,animate=false) {
      for (const item of change.split(' ')) {
        if (item.includes('>')) {
          const [a,b] = item.split('>').map(Number), piece = cells[a].firstChild;
          const from = cells[a].getBoundingClientRect(), to = cells[b].getBoundingClientRect();
          cells[b].replaceChildren(piece);
          if (animate&&!reduced.matches) piece.animate([
            {transform:'translate('+(from.x-to.x)+'px,'+(from.y-to.y)+'px) scale(1.1)'},
            {transform:'translate('+((from.x-to.x)*.48)+'px,'+((from.y-to.y)*.48-10)+'px) scale(1.14)',offset:.5},
            {transform:'none'}], {duration:slow?920:560,easing:'ease-in-out'});
        } else {
          const [pos,value] = item.split(':');
          const cell = cells[pos];
          cell.replaceChildren();
          if(animate&&!reduced.matches)cell.animate([{boxShadow:'inset 0 0 0 3px #ffcf68'},{boxShadow:'inset 0 0 0 0 transparent'}],{duration:slow?1100:730});
          if (!value) continue;
          const piece = document.createElement('span');
          piece.dataset.ink = value;
          piece.textContent = colors[value] ? '' : value;
          const die = '⚀⚁⚂⚃⚄⚅'.indexOf(value);
          if (die >= 0) {
            piece.style.background = 'center/contain no-repeat url(art/coach-die-'+(die+1)+'.webp)';
            piece.style.color = 'transparent';
          }
          const face=window.tableLessonFace?.(value);
          if(face){
            piece.style.setProperty('background','transparent '+face+' center/contain no-repeat','important');
            piece.style.boxShadow='none';piece.style.borderRadius='0';
            piece.style.filter='drop-shadow(0 2px 2px #140a0870)';
            piece.dataset.meshLesson='1';
            if(['개','토끼','◎','핀','━','┃','♙','♟','♞','♛'].includes(value)){
              piece.style.color='transparent';piece.style.textShadow='none'
            }else if(!colors[value]&&die<0){
              piece.style.color=/[♥♦]/.test(value)?'#a21b24':'#291906';
              piece.style.textShadow='0 1px 1px #fff9';
              piece.style.fontSize=value.length>2?'12px':'clamp(12px,3.5vw,17px)'
            }
          }
          cell.append(piece);
          if(animate&&!reduced.matches)piece.animate([{transform:'translateY(-12px) scale(1.18)',opacity:.25},{transform:'scale(.96)',offset:.82},{transform:'none',opacity:1}],{duration:slow?760:450});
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
    next.onclick=()=>{
      if(practice)return seek(index+1);
      if(index>=steps.length)return;
      clearTimeout(timer);paused=true;advance();
    };
    play.before(previous); play.after(next);
    const rehearse=document.createElement('button');
    rehearse.type='button';rehearse.textContent='이 수 연습';
    rehearse.onclick=()=>{
      if(challenge)return;
      let pos=Math.min(index,steps.length-1);
      while(pos>=0&&steps[pos].result)pos--;
      if(pos<0)return;
      seek(pos);
      reviewing=noted=false;practice=true;paused=false;misses=0;cue();
    };
    live.before(rehearse);
    // Demonstrate the next press or drag without intercepting input or giving
    // away the answer during an unassisted attempt.
    const cursor=document.createElement('i');
    cursor.setAttribute('aria-hidden','true');
    cursor.className='lesson-fingertip';
    Object.assign(cursor.style,{position:'fixed',width:'24px',height:'24px',zIndex:8,
      pointerEvents:'none',border:'2px solid #fff6ca',borderRadius:'50%',background:'#ffcc5966',
      boxShadow:'0 1px 5px #42260899,0 0 0 3px #ffc44b80',display:'none'});
    let preview,frame;
    function previewStep(){
      cancelAnimationFrame(frame);preview?.cancel();cursor.remove();
      if(!panel.open||practice||reduced.matches||!steps[index]||steps[index].result)return;
      frame=requestAnimationFrame(()=>{
        if(!panel.open||!steps[index])return;
        const step=steps[index],start=cells[step.tap],to=step.change.split(' ').find(t=>t.startsWith(step.tap+'>'));
        const a=start.getBoundingClientRect(),b=to?cells[+to.split('>')[1]].getBoundingClientRect():a;
        panel.append(cursor);
        cursor.style.display='block';
        cursor.style.left=(a.x+a.width/2-12)+'px';cursor.style.top=(a.y+a.height/2-12)+'px';
        const placed=cursor.getBoundingClientRect();
        cursor.style.left=(a.x+a.width/2-placed.width/2-(placed.left-parseFloat(cursor.style.left)))+'px';
        cursor.style.top=(a.y+a.height/2-placed.height/2-(placed.top-parseFloat(cursor.style.top)))+'px';
        const delta=(b.x-a.x)+'px '+(b.y-a.y)+'px';
        preview=cursor.animate([{opacity:0,scale:1.65,translate:'0px 9px'},
          {opacity:1,scale:.85,translate:'0px 0px',offset:.28},
          {opacity:.92,scale:1,translate:delta,offset:.73},
          {opacity:0,scale:1.55,translate:delta}],{duration:slow?1590:1080,iterations:2,easing:'ease-in-out',fill:'both'});
      })
    }
    function cue() {
      retry.hidden=retryAt<0||!steps[retryAt]||!!steps[retryAt].result||index===retryAt&&challenge&&!reveal;
      pace.hidden=!!practice;
      help.hidden=!challenge||!practice||reveal||!steps[index]||!!steps[index].result;
      rehearse.hidden=challenge||practice;
      title.style.setProperty('--step-progress',(100*Math.min(steps.length,index+1)/steps.length)+'%');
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
        cell.dataset.to = hiddenHint ? -1 : destination;
        cell.setAttribute('aria-label', (Math.floor(i/5)+1)+'행 '+(i%5+1)+'열 '+(colors[ink]||ink||'빈칸')+(!hiddenHint&&step?.tap===i?' · 여기':''));
      });
      caption.textContent = step ? step.caption + (practice && slide?' · 점선 쪽으로 밀기':'') :
        (practice?'잘했어요! 이제 실제 판에서 해 보세요.':'따라 하기를 누르면 직접 짚어 볼 수 있어요.');
      play.textContent = !step || practice ? '다시 보기' : paused ? '계속 보기' : '일시정지';
      if(practice&&!challenge&&step&&!step.result){
        const coord=n=>(Math.floor(n/5)+1)+'행 '+(n%5+1)+'열';
        const direction=destination>=0?coord(step.tap)+' → '+coord(destination):coord(step.tap)+' 누르기';
        summary.textContent=direction+' · '+goal;
      }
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
      previewStep();
      tryIt.textContent = practice&&!challenge ? '처음부터' : '따라 하기';
      if (step && (!practice || step.result) && !paused)
        timer = setTimeout(advance,(slow?1.65:1)*(step.result?950:Math.min(5300,Math.max(1750,step.caption.length*85+700))));
    }
    function advance() {
      if(!steps[index])return;
      reveal=false;
      window.tableStepSound?.(true,steps[index].change.includes('>'),!practice);
      update(steps[index++].change,true);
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
    window.addEventListener('resize',previewStep);
    panel.addEventListener('scroll',previewStep,{passive:true});
    panel.onclose = () => { window.removeEventListener('resize',previewStep);cancelAnimationFrame(frame);preview?.cancel();document.removeEventListener('visibilitychange',suspend);guide?.cancel();clearTimeout(timer); panel.remove(); };
    document.body.append(panel);
    reset(false);
    panel.showModal();previewStep();
  };
})();

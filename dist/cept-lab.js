// No normal turn loop, save, or room actions in this view.
(()=>{
  if(pageQuery?.get('lab')!=='1'){
    const link=el('a','카드 연출 실험실','lab-link');
    link.href='cept.html?lab=1&edition='+C.edition;
    $('lobby').querySelector('.intro').append(link);return;
  }
  const voyage=typeof NewWorld!=='undefined',L=createCeptLab(C,voyage);
  const names={ps2:'PS2',saturn:'새턴',ps1:'PS1',dc:'DC',saga:'사가','3ds':'3DS',revolt:'리볼트',begins:'비긴즈'};
  const root=el('section',null,'lab-shell');
  document.title='카드 연출 실험실 · '+names[C.edition];
  document.body.classList.add('lab-mode');
  root.innerHTML=`<header><a href="cept.html">← 대전</a><strong>카드 연출 실험실</strong><select id="labEdition" aria-label="판본"></select></header>
    <div class="lab-screen"><div id="labEmpty">카드를 선택한 뒤 재생하세요</div></div>
    <div class="lab-bar"><button id="labPlay">▶ 재생</button><button id="labNext">다음</button><select id="labSpeed" aria-label="전투 속도"></select><button id="labStop" hidden>정지</button></div>
    <section class="lab-panel">
      <output id="labMessage" role="status"></output>
      <div id="labCards"></div>
      <div class="lab-tabs"><button id="labFight">카드 전투</button><button id="labCast">지도 주문</button></div>
      <div id="labFields"></div>
      <div class="lab-examples" id="labExamples"><select id="labTrigger" aria-label="특수 연출"><option value="critical">강타</option><option value="reflect">반사</option><option value="block">무효</option><option value="miss">회피</option><option value="heal">흡수</option><option value="revive">부활</option><option value="chain">연속 공격</option></select><button id="labFind">발동 예시 찾기</button></div>
      <div class="lab-settings"><label>영지<select id="labTerrain"></select></label><label>레벨<select id="labLevel"></select></label><label>시드<input id="labSeed" type="number" min="0" max="4294967295" value="42"></label></div>
      <div class="lab-pair"><button id="labSwap">공수 교대</button><button id="labCopy">링크 복사</button></div>
      <details id="labGallery"><summary>연출 갤러리 · 모션 비교</summary>
        <p>현재 침략 카드와 장비의 동작을 60fps 기준으로 비교합니다. 피해 판정과 파티클은 위의 실제 재생에서 확인하세요.</p>
        <div id="labStage"></div><output id="labFrameLabel"></output>
        <input type="range" min="0" max="60" value="0" id="labFrame" aria-label="동작 프레임">
        <div class="lab-pair"><button id="labBack">−1</button><button id="labPreview">재생</button><button id="labForward">+1</button></div>
        <div class="lab-pair"><select id="labRate" aria-label="모션 속도"><option>0.25</option><option>0.5</option><option selected>1</option><option>2</option></select><button id="labImpact">최대 이동</button><button id="labSound">타격음</button></div>
        <select id="labTwins" aria-label="같은 동작 후보"></select>
        <label>검토 메모<input id="labMemo" maxlength="160" placeholder="예: 강타 순간 얼굴 가림"></label>
        <div class="lab-pair"><button id="labFlag">수정 후보 저장</button><button id="labUnflag">해제</button></div>
        <select id="labFlagged" aria-label="수정 후보"></select>
      </details>
      <details id="labProof"><summary>카드별 발동 근거</summary>
        <select id="labFilter" aria-label="검사 상태"><option value="ready">발동·대조 검사</option><option value="open">기대값 미등록</option><option value="all">전체 카드</option></select>
        <select id="labAbility" aria-label="능력별 카드"></select><div id="labEvidence"></div>
      </details>
      <details open><summary>판정 기록</summary><ol id="labLog"></ol></details>
      <details><summary>조합별 연속 검사</summary>
        <p>현재 조건을 고정하고 선택한 슬롯을 한 장씩 바꿉니다. 화면 판정은 최종 HP와 타격 수 또는 지도 효과 표시를 대조합니다.</p>
        <select id="labScope" aria-label="연속 검사 범위"></select>
        <div class="lab-pair"><button id="labBatch">연속 재생</button><button id="labExport">기록 저장</button></div>
        <div id="labCounts"></div><div id="labRows"></div>
      </details>
      <p>실험용 대국 · 마력 9,000G · 배치 조건을 생략하고 장비 제한은 적용합니다. 주문은 상대 영지·셉터 우선으로 자동 선택합니다. 두 번째 주문은 실험용 연속 시전으로, 일반 턴 제한은 적용하지 않습니다.</p>
    </section>`;
  document.body.append(root);
  const missItems=L.items.filter(i=>C.cards[i].scrollCharm||C.edition==='saga'&&L.key(i)==='blasterray');
  if(!missItems.length)$('labTrigger').querySelector('[value=miss]').remove();
  else $('labTrigger').querySelector('[value=miss]').textContent='빗나감';
  const game=$('game'),center=$('center');
  root.querySelector('.lab-screen').append(game);
  game.hidden=true;
  $('labSpeed').innerHTML=battlePaceControl.innerHTML;
  $('labSpeed').value=battlePaceControl.value;
  $('labSpeed').onchange=()=>{battlePaceControl.value=$('labSpeed').value};
  for(const [id,label] of Object.entries(names))for(const mode of ['','new-'])
    $('labEdition').add(new Option((mode?'NEW · ':'')+label,mode+id));
  $('labEdition').value=(voyage?'new-':'')+C.edition;
  $('labEdition').onchange=()=>{
    const value=$('labEdition').value;
    location.assign('cept.html?lab=1&edition='+value.replace('new-','')+(value.startsWith('new-')?'&mode=new':''));
  };
  root.querySelector('header a').href=voyage?'cept-new.html':'cept.html?edition='+C.edition;
  C.elements.slice(0,4).forEach((e,i)=>$('labTerrain').add(new Option(e,i)));
  for(let i=1;i<=5;i++)$('labLevel').add(new Option('Lv.'+i,i));
  const slots={attacker:['침략',L.creatures],left:['공격 장비',L.items],defender:['수비',L.creatures],right:['방어 장비',L.items],spell:['주문',L.spells],second:['후속 주문',L.spells]};
  const fields={},inputs={};
  const cardName=id=>id==null?'없음':C.cards[id].name;
  const urlState={...L.defaults};
  for(const k of Object.keys(urlState)){
    if(!pageQuery.has(k))continue;
    const id=Number(pageQuery.get(k));
    if(Number.isInteger(id)&&(slots[k]?slots[k][1].includes(id):k==='level'?id>=1&&id<=5:k==='terrain'?id>=0&&id<=3:id>=0&&id<=4294967295))urlState[k]=id;
  }
  let magic=urlState.spell!=null,runId=0,busy=false;
  const records=[];
  function setFields(x){
    for(const k of Object.keys(slots)){
      const id=x[k]??(k==='spell'?L.spells[0]:null);
      inputs[k].value=id==null?'':id;
    }
    $('labTerrain').value=x.terrain;$('labLevel').value=x.level;$('labSeed').value=x.seed;
    setMode(x.spell!=null);
  }
  function read(){
    const x={};
    for(const k of Object.keys(slots))x[k]=fields[k].hidden||inputs[k].value===''?null:Number(inputs[k].value);
    return {...x,terrain:+$('labTerrain').value,level:+$('labLevel').value,seed:Number($('labSeed').value)>>>0};
  }
  function address(x){
    const url=new URL('cept.html',location.href);
    url.searchParams.set('lab','1');url.searchParams.set('edition',C.edition);
    if(voyage)url.searchParams.set('mode','new');
    for(const [k,v] of Object.entries(x))if(v!=null)url.searchParams.set(k,v);
    return url.href;
  }
  function setMode(value){
    const switching=magic!==value;magic=value;$('labExamples').hidden=magic;
    $('labCast').setAttribute('aria-pressed',String(magic));$('labFight').setAttribute('aria-pressed',String(!magic));
    fields.second.hidden=fields.spell.hidden=!magic;
    const scope=$('labScope'),prior=switching?"":scope.value;scope.replaceChildren();
    for(const [k,[label,list]] of Object.entries(slots))if(!fields[k].hidden)scope.add(new Option(label+' 교체 · '+list.length+'장',k));
    scope.value=[...scope.options].some(o=>o.value===prior)?prior:magic?'spell':'attacker';
    preview();
  }
  function preview(){
    const x=read(),tray=$('labCards');tray.replaceChildren();
    for(const k of (magic?['spell','second','attacker','defender']:['attacker','left','defender','right'])){
      if(x[k]==null)continue;
      const label=slots[k][0]+' · '+cardName(x[k]);
      const card=btn('',()=>showCatalogCard(C.cards[x[k]],x[k]));card.title=label;
      const face=cardSeal(x[k]);face.alt=label;card.append(face);tray.append(card);
    }
    if(gallery.open&&reviewKey!==JSON.stringify(x))galleryView();
    history.replaceState(null,'',address(x));
  }
  for(const [k,[label,list]] of Object.entries(slots)){
    const field=el('label',label),select=el('select');
    select.id='lab-'+k;fields[k]=field;inputs[k]=select;
    if(['left','right','second'].includes(k))select.add(new Option('없음',''));
    for(const i of list){
      const c=C.cards[i],alias=c.catalog?.name;
      select.add(new Option(c.name+(alias&&alias!==c.name?' · '+alias:''),i));
    }
    field.append(select);$('labFields').append(field);
  }
  // Separate from the live renderer: this preview never changes a battle or a saved match.
  const gallery=$('labGallery'),range=$('labFrame'),motion=CepterBattleMotion;
  let scrub=[],frameId,peak=0,maxFrame=0,reviewKey,flags={};
  const flagKey='cept-lab-review-v1:'+C.edition+':'+Number(voyage);
  try{flags=JSON.parse(localStorage.getItem(flagKey))||{}}catch{}
  function showFrame(n){
    range.value=Math.min(maxFrame,Math.max(0,n));
    for(const anim of scrub)anim.currentTime=Number(range.value)*1000/60;
    $('labFrameLabel').textContent=range.value+' / '+maxFrame+' 프레임';
  }
  function halt(){cancelAnimationFrame(frameId);frameId=null;$('labPreview').textContent='재생'}
  function choices(){
    const flagged=$('labFlagged');flagged.replaceChildren(new Option('수정 후보 '+Object.keys(flags).length+'개',''));
    for(const [k,v] of Object.entries(flags))flagged.add(new Option(cardName(v.x.attacker)+' · '+v.note,k));
    $('labMemo').value=flags[reviewKey]?.note||'';
  }
  function galleryView(){
    halt();scrub.forEach(a=>a.cancel());scrub=[];
    if(!gallery.open)return;
    const x=read(),stage=$('labStage'),twins=$('labTwins');stage.replaceChildren();
    reviewKey=JSON.stringify(x);choices();
    let biggest=-1;maxFrame=0;
    const normal=motion.resolve(C,x.attacker,x.left);
    for(const critical of [false,true]){
      const m=critical?motion.resolve(C,x.attacker,x.left,{critical:true}):normal;
      const box=el('div'),img=cardSeal(x.attacker);
      box.append(img,el('small',(critical?'강타':'일반')+' · '+m.fx));stage.append(box);
      const length=m.motion.durationMs;
      maxFrame=Math.max(maxFrame,Math.ceil(length*.06));
      const frames=m.motion.keyframes.map(k=>{
        if(!critical&&k.dx>biggest){biggest=k.dx;peak=Math.round(k.offset*length*.06)}
        return {offset:k.offset,transform:'perspective(480px) translate('+k.dx*65+'%,'+(k.tyPct+k.dy*50)+'%) rotate('+k.rot+'deg) rotateY('+k.rotY+'deg) scale('+k.sx+','+k.sy+')'};
      });
      const anim=img.animate(frames,{duration:length,fill:'both'});anim.pause();scrub.push(anim);
      if(critical){
        const at=Math.max(.05,Math.min(.95,peak/(length*.06)));
        const accent=img.animate([{filter:'none',offset:0},{filter:'none',offset:at-.05},
          {filter:'brightness(1.35) drop-shadow(0 0 9px #ffae4d)',offset:at},{filter:'none',offset:Math.min(1,at+.24)}],
          {duration:length,fill:'both'});accent.pause();scrub.push(accent);
      }
    }
    range.max=maxFrame;showFrame(0);
    twins.replaceChildren(new Option('같은 동작·효과 후보',''));
    for(const i of L.creatures)if(i!==x.attacker){
      const m=motion.resolve(C,i,x.left);
      if(m.motionName===normal.motionName&&m.fx===normal.fx)twins.add(new Option(cardName(i),i));
    }
    twins.options[0].text+=' '+(twins.length-1)+'개';
    $('labSound').onclick=()=>playEffect(normal.sound?.impact||'hit');
  }
  gallery.ontoggle=galleryView;
  range.oninput=()=>{halt();showFrame(+range.value)};
  $('labImpact').onclick=()=>{halt();showFrame(peak)};
  for(const [key,step] of [['labBack',-1],['labForward',1]])$(key).onclick=()=>{halt();showFrame(+range.value+step)};
  $('labPreview').onclick=()=>{
    if(frameId){halt();return}
    const start=performance.now(),offset=+range.value===maxFrame?0:+range.value;
    $('labPreview').textContent='정지';
    function advance(t){
      const n=Math.floor((t-start)*.06*Number($('labRate').value))+offset;
      showFrame(n);if(n<maxFrame)frameId=requestAnimationFrame(advance);else halt();
    }
    frameId=requestAnimationFrame(advance);
  };
  $('labTwins').onchange=e=>{if(e.target.value)setFields({...read(),attacker:+e.target.value})};
  $('labFlagged').onchange=e=>{if(e.target.value)setFields(flags[e.target.value].x)};
  for(const id of ['labFlag','labUnflag'])$(id).onclick=()=>{
    if(id==='labFlag')flags[reviewKey]={x:read(),note:$('labMemo').value};else delete flags[reviewKey];
    try{localStorage.setItem(flagKey,JSON.stringify(flags));choices();message('검토 목록 갱신')}catch{message('브라우저 저장소를 확인하세요')}
  };
  setFields(urlState);
  root.querySelector('.lab-panel').addEventListener('change',e=>{if(e.target.id!=='labScope')preview()});
  $('labFight').onclick=()=>setMode(false);$('labCast').onclick=()=>setMode(true);
  $('labSwap').onclick=()=>{const x=read();setFields({...x,attacker:x.defender,defender:x.attacker,left:x.right,right:x.left})};
  const message=text=>$('labMessage').textContent=text;
  $('labCopy').onclick=async()=>{try{await navigator.clipboard.writeText(address(read()));message('조합 링크 복사 완료')}catch{prompt('조합 링크',address(read()))}};
  const wait=ms=>new Promise(ok=>setTimeout(ok,ms));
  const tags={pass:'화면 일치',blocked:'조건 미충족',error:'오류','no-cue':'효과 없음',skip:'결과만 확인'};
  function clear(){
    clearTimeout(timer);cancelMapEffect();stopWalk();
    center.firstElementChild?.battleFx?.stop();center.replaceChildren();game.hidden=true;
    $('labEmpty').hidden=false;
  }
  function stop(){
    runId++;busy=false;clear();message('재생 중지');lock(false);
  }
  function lock(on){
    $('labStop').hidden=!on;
    for(const control of root.querySelectorAll('.lab-panel select,.lab-panel input,.lab-panel button,.lab-bar button:not(#labStop),#labEdition'))control.disabled=on;
  }
  function log(text){$('labLog').append(el('li',text))}
  function record(x,status,detail,trace){
    records.push({edition:C.edition,voyage,config:x,status,detail,trace,url:address(x)});
    const row=el('a',tags[status]+' · '+(x.spell!=null?[x.spell,x.second]:[x.attacker,x.left,x.defender,x.right]).filter(id=>id!=null).map(cardName).join(' / '));
    row.href=address(x);row.dataset.status=status;
    row.onclick=e=>{e.preventDefault();if(!busy){setFields(x);launch([x])}};
    const list=$('labRows');list.prepend(row);if(list.children.length>100)list.lastChild.remove();
    $('labCounts').textContent=Object.entries(tags).map(([k,v])=>v+' '+records.filter(r=>r.status===k).length).join(' · ');
    message(tags[status]+' · '+detail);
  }
  async function play(x,token,order){
    clear();$('labLog').replaceChildren();
    message(order+'재생 중');
    const result=L.run(x);
    if(!result.game){log(result.reason);record(x,result.status,result.reason,[]);return}
    s=result.game;game.hidden=false;$('labEmpty').hidden=true;
    const trace=[];
    if(result.battle){
      const b=result.battle;
      log('교전 시작 · ST '+b.attackST+' / '+b.defendST+' · HP '+b.startHP.join(' / '));
      for(const line of b.lines)log(line);
      for(const [i,strike] of b.strikes.entries()){
        const text=(i+1)+' · '+(strike.side?'수비':'침략')+' '+strikeSignal(strike).label+' · HP '+strike.hp.join(' / ');
        log(text);trace.push({side:strike.side,critical:strike.critical,effect:strike.effect,hp:strike.hp,notes:strike.notes});
      }
      $('map').closest('.atlas').classList.add('in-battle');
      center.classList.remove('turn-status');
      const cues=[];
      const observe=e=>cues.push(e.detail);
      center.addEventListener('cept-impact',observe);
      try{renderBattle(center,s);
      const stage=center.querySelector('.battle-stage');
      const deadline=performance.now()+Math.max(18000,battleReplayDuration(b)+10000);
      while(stage.dataset.phase!=='complete'){
        if(token!==runId)return;
        if(performance.now()>deadline)throw Error('전투 연출 시간 초과');
        await wait(80);
      }
      const actual=[...stage.querySelectorAll('.actual-hp')].map(n=>n.textContent);
      const hp=b.settled?.hp??b.finalHP;
      const faces=[...stage.querySelectorAll('.duel-card')];
      const visible=faces.length===2&&faces.every(f=>f.offsetWidth>30&&f.offsetHeight>30);
      const matches=visible&&actual.length===2&&hp.every((v,i)=>actual[i]==='HP '+v)&&stage.querySelectorAll('.voyage-battle-recap li').length===b.strikes.length;
      const short=stage.dataset.skipped||!motionOK();
      const aligned=cues.length===trace.length&&cues.every((c,i)=>c.index===i&&c.kind===strikeSignal(b.strikes[i]).kind);
      for(const cue of cues){
        trace[cue.index].impact=cue;
        log((cue.instant?'즉시 결과':'타격 '+(cue.index+1))+' · '+cue.label+' · '+(cue.target?'수비':'침략')+' HP '+(cue.delta>0?'+':'')+cue.delta+' · 음향 신호 '+cue.cue);
      }
      record(x,matches?(short?'skip':aligned?'pass':'error'):'error',(!short&&!aligned?'타격 신호 불일치 · ':'')+b.lines.at(-1)+' · HP '+hp.join(' / '),trace);
      }finally{center.removeEventListener('cept-impact',observe)}
    }else{
      let ok=true;
      for(const {id,event,scene} of result.events){
        if(token!==runId)return;
        s=scene;seenMapEffect=-1;map();
        const shown=!!event&&presentMapEffect(event)&&!!document.querySelector('#game .map-effect');
        ok=ok&&shown;
        trace.push({id,type:event?.type,tile:event?.tile,shown});
        log(cardName(id)+' · '+(event?.label||event?.type||'지도 효과 없음'));
        if(shown)await wait(1450);
      }
      if(token===runId)record(x,ok?'pass':result.status==='no-cue'?'no-cue':'error',trace.map(e=>cardName(e.id)).join(' → '),trace);
    }
  }
  async function launch(jobs){
    if(busy)return;
    busy=true;const token=++runId;lock(true);
    try{
      for(const [i,x] of jobs.entries()){
        if(token!==runId)break;
        setFields(x);lock(true);
        try{await play(x,token,jobs.length>1?(i+1)+' / '+jobs.length+' · ':'')}
        catch(e){if(token===runId)record(x,'error',e.message,[])}
        if(jobs.length>1)await wait(550);
      }
    }finally{if(token===runId){busy=false;lock(false)}}
  }
  $('labFind').onclick=async()=>{
    if(busy)return;
    const token=++runId,k=$('labTrigger').value,x=read();
    busy=true;lock(true);clear();
    let sample;
    try{
      const hits=b=>b.strikes.some((t,i)=>k==='critical'?t.critical:k==='revive'?t.hp.some((v,n)=>v===0&&b.finalHP[n]>0):
        k==='chain'?i>0&&t.side===b.strikes[i-1].side:t.effect===k);
      // Try one change at a time first, then other matchups using a repeatable stream.
      let z=x.seed;
      const pick=list=>list[(z=Math.imul(z,1664525)+1013904223>>>0)%list.length];
      const single=k==='miss'?L.creatures.map((attacker,i)=>({...x,attacker,left:missItems[i%missItems.length],right:null,seed:i})):
        [...L.cases('all',x)].filter(a=>a.spell==null).concat(L.creatures.map(defender=>({...x,defender})));
      for(let i=0;i<2200&&token===runId;i++){
        if(i%16===0){message('발동 조건 찾는 중 · '+i);await wait(24);if(token!==runId)return}
        const candidate=single[i]||{...x,attacker:pick(L.creatures),defender:pick(L.creatures),left:i%2?pick(L.items):null,right:i%3?pick(L.items):null,seed:i};
        const b=L.run(candidate).battle;
        if(b&&hits(b)){sample=candidate;break}
      }
    }finally{if(token===runId){busy=false;lock(false)}}
    if(token!==runId)return;
    if(sample)launch([sample]);else message('2,200개 후보에서 찾지 못했습니다. 영지나 시드를 바꿔 보세요.');
  };
  $('labPlay').onclick=()=>launch([read()]);
  $('labStop').onclick=stop;
  $('labNext').onclick=()=>{
    const x=read(),k=$('labScope').value,list=slots[k][1];
    x[k]=list[(list.indexOf(x[k])+1)%list.length];launch([x]);
  };
  $('labBatch').onclick=()=>{
    const x=read(),k=$('labScope').value;
    launch(slots[k][1].map(id=>({...x,[k]:id})));
  };
  $('labExport').onclick=()=>{
    const a=document.createElement('a');a.download='cept-lab-'+C.edition+'.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:'application/json'}));
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  const index=L.all.map(L.profile),list=$('labAbility'),filter=$('labFilter');
  function showAbility(){
    const card=index.find(c=>c.id===Number(list.value)),body=$('labEvidence');
    body.replaceChildren();
    if(!card)return;
    body.append(el('p',card.ability||'별도 능력 문구 없음'));
    if(!card.probes.length){
      body.append(el('p','독립 기대값 미등록 · 사용 가능 여부와 실제 능력 발동은 별개입니다.'));
      body.append(btn('카드로 실험',()=>{
        const x={...L.defaults};
        if(card.kind==='creature')x.attacker=card.id;
        else if(card.kind==='spell')x.spell=card.id;
        else x.left=card.id;
        launch([x]);
      }));
    }
    for(const probe of card.probes){
      body.append(el('strong',probe.label));
      probe.tests.forEach((_,i)=>{
        const t=L.inspect(probe,i);
        const title=(i?'대조':'발동')+' · '+(t.status==='pass'?'일치':t.status==='blocked'?'조건 미충족':'확인 필요');
        body.append(el('p',title+' · 기대 '+t.expected+' / 실제 '+(t.actual??t.reason??'없음')));
        const link=el('a',(i?'대조':'발동')+' 재생 ↗','lab-link');link.href=address(t.config);
        link.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();if(!busy)launch([t.config])}};
        body.append(link);
      });
    }
  }
  function refreshIndex(){
    list.replaceChildren();
    for(const c of index)if(filter.value==='all'||(filter.value==='ready')===!!c.probes.length)
      list.add(new Option(c.name+' · '+(c.probes.length?'검사 '+c.probes.length:'기대값 미등록'),c.id));
    showAbility();
  }
  list.onchange=showAbility;filter.onchange=refreshIndex;refreshIndex();
  message('대전 저장과 분리된 연습 화면');
})();

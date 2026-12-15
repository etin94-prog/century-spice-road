const CepterCampaign=(()=>{
  const chapters=[
    {title:'길을 잇는 사람',map:'classic',seats:2,goal:3000,rounds:20,skill:0,rivals:['도선사 모린'],
      briefing:'봉인된 항로를 열 열쇠는 두 요새에 흩어져 있다. 순환로를 익혀 첫 원정을 완주한다.'},
    {title:'유리여울의 약속',map:'campaign-reef',seats:2,goal:4000,rounds:30,skill:1,rivals:['여울지기 렌'],
      briefing:'여울 양쪽을 관리하는 렌과 겨룬다. 물길을 먼저 확보하면 귀환에 여유가 생긴다.'},
    {title:'서로 다른 장부',map:'market',seats:3,goal:5000,rounds:30,skill:1,rivals:['조합장 베라','감정사 토린'],
      briefing:'두 상단이 같은 신전에 도착했다. 호부와 영지 중 어디에 마력을 묶을지 결정한다.'},
    {title:'감시령의 판결',map:'campaign-watch',seats:4,goal:6000,rounds:40,skill:2,rivals:['감시관 에다','선봉장 룬','파수꾼 세아'],
      briefing:'감시령을 가로지르는 길이 열렸다. 갈림길이 많은 지도에서 세 명을 제치고 등불 봉인을 얻는다.'},
    {title:'등불을 되찾는 날',map:'campaign-lantern',seats:4,goal:7000,rounds:40,skill:3,rivals:['항로관 라온','개척자 이브','불씨지기 아린'],
      briefing:'군도 중심 신전에 모든 항로가 모인다. 마지막 대전에서 승리해 등불을 다시 밝힌다.'},
  ];
  function start(engine,index,book,options){
    const chapter=chapters[index];
    const game=engine.start(chapter.seats,1,chapter.goal,chapter.map,book,index<2?engine.presets.intro:engine.presets.fire,chapter.skill,'duel',chapter.rounds);
    game.campaign={chapter:index};
    chapter.rivals.forEach((name,i)=>{game.players[i+1].name=name;});
    return engine.configureMatch(game,options);
  }
  function complete(progress,game){
    if(game.phase!=='over'||game.winner!==0||game.leaders?.length>1)return progress;
    const next=game.campaign.chapter+1;
    return next===progress+1&&next<=chapters.length?next:progress;
  }
  return {chapters,start,complete};
})();
if(typeof module!=='undefined')module.exports=CepterCampaign;

const campaignSaveKey='cept-lantern-campaign-v1';
let campaignProgress=0;
if(typeof document!=='undefined'&&C.edition==='ps2'){
  try{
    const progress=Number(localStorage.getItem(campaignSaveKey));
    if(Number.isInteger(progress)&&progress>=0&&progress<=CepterCampaign.chapters.length)campaignProgress=progress;
  }catch{/* A private browser can still play the campaign in the current tab. */}
  paintCampaign();
}
function paintCampaign(){
  const panel=$('campaignPanel'),story=CepterCampaign.chapters;
  panel.hidden=false;
  panel.replaceChildren(el('h2','등불 항로 캠페인'),el('p',campaignProgress===story.length?'모든 장 완료':campaignProgress+' / '+story.length+'장 완료'));
  const list=el('div',null,'campaign-chapters');
  story.forEach((chapter,index)=>{
    const available=index<=campaignProgress;
    const play=btn((index+1)+'장 · '+chapter.title+(!available?' · 잠김':index<campaignProgress?' · 재도전':''),()=>startCampaignChapter(index),
      index===campaignProgress?'primary':'');
    play.disabled=!available;
    const card=el('article');
    card.append(play,el('p',chapter.briefing),el('small',chapter.seats+'인 · 목표 '+chapter.goal+'G · '+chapter.rounds+'라운드'));
    list.append(card);
  });
  panel.append(list);
  document.getElementById('campaignMaps')?.remove();
  const group=el('optgroup');group.id='campaignMaps';group.label='캠페인 해금 지도';
  const chosen=$('mapChoice').value;
  for(const chapter of story.slice(0,campaignProgress))if(chapter.map.startsWith('campaign-'))
    group.append(new Option(C.maps[chapter.map].name,chapter.map));
  if(group.children.length)$('mapChoice').append(group);
  if(chosen)$('mapChoice').value=chosen;
}
function startCampaignChapter(index,retryBook){
  if(room||index>campaignProgress)return;
  if(s?.phase!=='over'&&s&&!confirm('진행 중인 대국을 캠페인으로 바꿀까요?'))return;
  const begin=()=>{s=CepterCampaign.start(C,index,retryBook||chosenBook(),matchOptions());save();enter();};
  // A chapter opens with its scene; playing the same chapter again goes straight to the board.
  if(retryBook||!campaignTalkLines[index])begin();else campaignScene(index,campaignTalkLines[index].open,begin);
}
function campaignResult(controls,game){
  const index=game.campaign.chapter,chapter=CepterCampaign.chapters[index];
  if(!chapter)return;
  const before=campaignProgress;
  campaignProgress=CepterCampaign.complete(before,game);
  if(before!==campaignProgress){
    try{localStorage.setItem(campaignSaveKey,String(campaignProgress));}catch{/* The current tab retains progress. */}
    paintCampaign();
  }
  const verdict=C.outcome(game),won=verdict.winners.includes(0);
  const final=index===CepterCampaign.chapters.length-1;
  const message=won?(final?'항로의 마지막 등불을 밝혔다. 캠페인 완료!':chapter.title+' 완료 · 다음 장 해금'):chapter.title+(verdict.tie?' · 공동 1위는 완료로 인정되지 않습니다.':'')+' · 다시 도전할 수 있습니다.';
  controls.append(el('p',message,'campaign-notice'));
  if(won&&chapter.map.startsWith('campaign-'))controls.append(el('p',C.maps[chapter.map].name+' 자유 대전 해금'));
  if(won&&!final)controls.append(btn('다음 장',()=>startCampaignChapter(index+1),'primary'));
  controls.append(btn('이 장 다시 하기',()=>startCampaignChapter(index,game.players[0].template)));
}

// The campaign's own story is told in three places: a scene before a chapter begins, a line from a rival when
// something happens on the board, and a scene when the chapter is decided. A speaker is a seat (0 is the
// player), or null for narration.
const campaignTalkLines=[
  {open:[[null,'봉인된 항로의 첫 섬. 두 요새 사이로 낡은 순환로가 이어져 있다.'],[1,'처음 보는 얼굴이네. 등불 항로를 다시 열겠다는 사람이 너야?'],
      [0,'열쇠가 두 요새에 흩어져 있다고 들었습니다.'],[1,'맞아. 다만 길은 걸어 본 사람에게만 열려. 요새 둘을 돌아 성으로 돌아오는 것, 그게 한 바퀴야.'],
      [1,'내가 길잡이 삼아 같이 돌아 줄게. 봐주지는 않을 거야.']],
    win:[[1,'좋은 걸음이었어. 길이 널 기억할 거야.'],[0,'다음 섬으로 가는 물길은 어디입니까?'],[1,'유리여울. 그곳을 지키는 렌은 나보다 훨씬 깐깐해.']],
    lose:[[1,'서두르지 마. 길은 도망가지 않아.'],[null,'순환로를 다시 익히고 재도전하자.']],
    say:[{land:'영지는 먼저 밟은 사람의 것이야. 통행료 잊지 마.',took:'미안, 이 땅은 내가 맡을게.',lost:'어라, 제법인데? 그 땅은 네 거야.',held:'그 정도로는 안 넘어가.',failed:'쳇, 단단하네.',
      near:'목표가 코앞이야. 성까지만 가면 돼.',mine:'첫 영지구나. 레벨을 올리면 통행료도 오른다는 것만 기억해.',lap:'한 바퀴 완주. 성에 닿으면 보너스가 들어와.',worry:'벌써 그만큼 모았어? 서둘러야겠네.'}]},
  {open:[[null,'물이 유리처럼 맑은 여울. 양쪽 기슭에 초소가 서 있다.'],[1,'모린이 보낸 사람인가. 여울은 약속을 지키는 자만 건넌다.'],[0,'어떤 약속입니까?'],
      [1,'물길을 어지럽히지 않겠다는 약속. 말로는 누구나 하지. 판 위에서 증명해.'],[1,'물의 땅을 먼저 잇는 쪽이 귀환도 빠르다. 시작하지.']],
    win:[[1,'…약속을 지켰군. 여울을 건너도 좋다.'],[1,'다음은 쌍문 신전이다. 거긴 칼보다 장부가 무섭다.']],
    lose:[[1,'물길은 서두르는 자를 삼킨다.'],[null,'같은 속성의 땅을 먼저 이어 연쇄를 만들어 보자.']],
    say:[{land:'이 기슭은 내가 지킨다.',took:'여울은 주인을 가린다.',lost:'…받아들이지. 지금은.',held:'물은 밀어도 제자리로 돌아온다.',failed:'단단한 둑이군.',
      near:'귀환만 남았다.',mine:'발을 디뎠군. 같은 속성을 이으면 가치가 오른다.',lap:'한 바퀴. 호흡이 나쁘지 않다.',worry:'생각보다 빠르군.'}]},
  {open:[[null,'쌍문 신전. 두 상단의 깃발이 같은 문 앞에 걸려 있다.'],[1,'어머, 손님이 한 분 더. 호부 시세는 보고 오셨나요?'],[2,'영지 값은 제가 매깁니다. 감정은 틀린 적이 없어요.'],
      [0,'호부와 영지, 어느 쪽이 이깁니까?'],[1,'그걸 알면 장사가 아니죠.'],[2,'장부는 끝에 가서 맞춰 보면 압니다.']],
    win:[[1,'장부가 깔끔하네요. 졌어요.'],[2,'감정 결과, 당신 쪽이 더 무겁습니다.'],[1,'감시령으로 가신다고요? 거긴 흥정이 안 통해요.']],
    lose:[[2,'숫자는 거짓말을 하지 않습니다.'],[null,'호부와 영지에 마력을 어떻게 나눌지 다시 생각해 보자.']],
    say:[{land:'좋은 자리는 먼저 사는 거예요.',took:'매입 완료. 감사합니다.',lost:'어머, 비싸게 가져가셨네요.',held:'그 값으로는 못 팔아요.',failed:'흥정 실패네요.',
      near:'결산이 가까워요.',mine:'첫 매입이군요. 호부도 잊지 마세요.',lap:'한 바퀴 도셨네요. 배당은 받으셨나요?',worry:'시세가 당신 쪽으로 기울었어요.'},
      {land:'감정가대로 받겠습니다.',took:'저평가된 땅이었습니다.',lost:'…재감정이 필요하군요.',held:'감정가 미달입니다.',failed:'계산이 어긋났습니다.',near:'결산서를 준비하지요.'}]},
  {open:[[null,'감시령. 갈림길마다 등불 대신 감시탑이 서 있다.'],[1,'허가 없이 넘은 자인가. 이 길의 판결은 내가 내린다.'],[2,'말이 길어, 에다! 먼저 달려서 먼저 차지하면 그만이지.'],
      [3,'…갈림길이 많아요. 길을 잘못 들면 돌아오기 어렵습니다.'],[0,'등불 봉인을 받으러 왔습니다.'],[1,'세 사람을 모두 제치면, 봉인은 네 것이다.']],
    win:[[1,'판결한다. 등불 봉인은 이 자의 것이다.'],[2,'하, 다음엔 내가 앞선다!'],[3,'…군도 중심 신전까지, 길이 열렸어요.']],
    lose:[[1,'판결은 내려졌다. 다시 오너라.'],[null,'갈림길에서 어느 쪽으로 돌지 먼저 정해 두자.']],
    say:[{land:'이 구역은 감시 대상이다.',took:'압류한다.',lost:'…기록해 두겠다.',held:'기각.',failed:'증거가 모자랐나.',
      near:'판결이 임박했다.',mine:'영지를 얻었군. 지키지 못하면 의미 없다.',lap:'한 바퀴. 기록에 남겼다.',worry:'예상보다 빠르다. 경계를 높여라.'},
      {land:'여긴 내 자리!',took:'뚫었다!',lost:'크윽, 다음엔 안 진다!',held:'그걸로 뚫릴 줄 알았어?',failed:'젠장, 벽이네!',near:'이제 달리기만 하면 돼!'},
      {land:'…자리를 잡았어요.',took:'…틈이 보였어요.',lost:'…다시 지킬게요.',held:'…지켰어요.',failed:'…단단하네요.',near:'…거의 다 왔어요.'}]},
  {open:[[null,'군도 중심 신전. 모든 항로가 이곳의 꺼진 등불 아래로 모인다.'],[1,'항로관 라온이다. 여기까지 온 이는 오랜만이군.'],[2,'봉인을 다 모았다고? 재밌네, 나도 끼워 줘!'],
      [3,'불씨는 아직 살아 있어요. 다만 아무에게나 건넬 수는 없습니다.'],[0,'등불을 다시 밝히러 왔습니다.'],[1,'그렇다면 마지막 대전이다. 항로 전체를 걸고.']],
    win:[[3,'불씨를 받으세요. 당신 걸음이 길을 이었습니다.'],[1,'등불 항로, 재개를 선언한다.'],[null,'꺼졌던 등불이 하나씩 켜지고, 군도의 밤바다에 길이 다시 떠올랐다.']],
    lose:[[1,'항로는 아직 닫혀 있다.'],[null,'여기까지 온 길을 믿고 다시 도전하자.']],
    say:[{land:'항로의 거점을 확보했다.',took:'이 거점은 접수한다.',lost:'좋은 판단이군.',held:'항로는 쉽게 넘겨주지 않는다.',failed:'방비가 훌륭하군.',
      near:'귀항 준비.',mine:'거점을 얻었군. 항로는 이어야 힘이 된다.',lap:'한 바퀴 완주. 마지막까지 그 호흡으로.',worry:'등불이 그대를 향하고 있군.'},
      {land:'새 땅 발견!',took:'여긴 이제 내 지도에 올릴게!',lost:'아야, 내 땅!',held:'개척지는 못 내줘!',failed:'이 길은 막혔네!',near:'목적지가 보인다!'},
      {land:'이곳에 불씨를 둘게요.',took:'불씨가 옮겨 붙었네요.',lost:'…따뜻하게 써 주세요.',held:'불씨는 꺼지지 않아요.',failed:'바람이 거세네요.',near:'곧 등불에 닿아요.'}]}
];
// A scene: the speakers stand in a row, the one speaking steps forward, and a touch moves to the next line.
function campaignScene(index,lines,done){
  const chapter=CepterCampaign.chapters[index];
  storyScene({sub:'등불 항로 · '+(index+1)+'장',title:chapter.title,cast:['나',...chapter.rivals]},lines,done);
}
function storyScene(info,lines,done){
  document.querySelector('.story-scene')?.remove();
  const cast=info.cast;
  const scene=el('div',null,'story-scene');scene.setAttribute('role','dialog');scene.setAttribute('aria-label',info.title+' 대화');scene.tabIndex=0;
  if(info.backdrop){scene.classList.add('ps2-cutscene');scene.style.setProperty('--scene-map','url("'+info.backdrop+'")');}
  const head=el('header');head.append(el('small',info.sub),el('b',info.title));
  const stage=el('div',null,'story-cast');
  const actors=cast.map((name,seat)=>{
    const actor=el('figure');actor.style.setProperty('--seat',colors[seat]);
    actor.append(figure(seat,name),el('figcaption',name));stage.append(actor);return actor;
  });
  const box=el('div',null,'story-box'),who=el('b'),text=el('p'),more=el('i','▼');box.setAttribute('aria-live','polite');more.setAttribute('aria-hidden','true');
  box.append(who,text,more);
  let at=-1,typing=0,whole='',closed=false;
  const finish=()=>{if(closed)return;closed=true;clearInterval(typing);scene.remove();done?.();};
  const skip=btn('건너뛰기',finish,'story-skip');
  scene.append(head,stage,box,skip);
  const next=()=>{
    if(typing){clearInterval(typing);typing=0;text.textContent=whole;return;}
    if(++at>=lines.length){finish();return;}
    const [speaker,line]=lines[at];whole=line;
    actors.forEach((actor,seat)=>actor.classList.toggle('speaking',seat===speaker));
    who.textContent=speaker==null?'':cast[speaker];who.style.color=speaker==null?'':colors[speaker];
    box.classList.toggle('narration',speaker==null);box.classList.toggle('last',at===lines.length-1);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){text.textContent=line;return;}
    // The line is written out a few letters at a time; a touch shows the rest at once.
    let shown=0;text.textContent='';
    typing=setInterval(()=>{shown+=2;text.textContent=line.slice(0,shown);if(shown>=line.length){clearInterval(typing);typing=0;}},30);
  };
  scene.onclick=e=>{if(!e.target.closest('.story-skip'))next();};
  scene.onkeydown=e=>{if(e.key==='Escape')finish();else if(e.key==='Enter'||e.key===' '){e.preventDefault();next();}};
  document.body.append(scene);scene.focus();next();
}
// The sixteen story maps are told with a cast and lines of this game's own: six cepters who travel the same
// road as the player and meet again from land to land. Their lines go by as plates that never stop the play.
const storyRivals=[
  {name:'하란',hello:'어이, 순례자! 이 땅은 내가 먼저 찜했어. 따라올 수 있으면 따라와 봐.',win:'쳇, 오늘은 네가 빨랐어. 다음 땅에서 보자고!',lose:'하하, 순례는 아직 멀었네!',
    say:{land:'좋아, 여기부터 내 구역!',took:'비켜, 이 땅은 내 거다!',lost:'으악, 내 땅! 두고 봐!',held:'어림없지!',failed:'단단하잖아, 젠장!',near:'골이 코앞이다, 전력 질주!',
      mine:'오, 첫 영지? 지키는 게 진짜 실력이야.',lap:'한 바퀴 돌았다고 우쭐하지 마!',worry:'야, 너무 빨리 모으는 거 아냐?'}},
  {name:'미렐',hello:'기록관 미렐입니다. 이 땅의 대전을 기록하러 왔어요. 물론, 이기는 쪽으로요.',win:'훌륭한 운영이었습니다. 기록에 남기겠어요.',lose:'기록에 따르면, 준비가 조금 부족했군요.',
    say:{land:'거점 확보. 기록합니다.',took:'이 영지는 제가 관리하겠습니다.',lost:'…예상 밖이군요. 수정하겠습니다.',held:'계산대로입니다.',failed:'변수가 있었네요.',near:'목표치에 근접했습니다.',
      mine:'첫 영지군요. 연쇄를 노려 보세요.',lap:'한 바퀴 완주, 확인했습니다.',worry:'당신의 총마력이 위험 수위네요.'}},
  {name:'도르크',hello:'크하하! 용병 도르크다. 통행료는 넉넉히 준비했겠지?',win:'졌다, 졌어! 다음 땅에서 다시 붙자!',lose:'크하하, 수업료라고 생각해라!',
    say:{land:'여기에 진을 친다!',took:'이 땅은 접수했다!',lost:'허, 제법이군!',held:'이 정도론 안 뚫려!',failed:'어이쿠, 튼튼하구먼!',near:'거의 다 왔다, 밀어붙여!',
      mine:'영지를 얻었군. 좋은 크리처를 세워 둬라!',lap:'한 바퀴라, 다리는 괜찮나?',worry:'이런, 네 주머니가 너무 무거워졌는데?'}},
  {name:'세린',hello:'세린이라고 해요. 당신의 북, 세 수 앞까지는 읽었어요.',win:'…네 수 앞을 두셨군요. 인정해요.',lose:'읽은 대로였어요.',
    say:{land:'포석 하나.',took:'비어 있던 수였어요.',lost:'…그 수는 못 읽었네요.',held:'읽고 있었어요.',failed:'한 수 모자랐군요.',near:'마무리 수순이에요.',
      mine:'첫 수를 두셨네요. 다음 수도 생각하셨나요?',lap:'한 바퀴. 흐름은 나쁘지 않네요.',worry:'판이 당신 쪽으로 기울고 있어요.'}},
  {name:'카일',hello:'안녕하세요! 신참 카일이에요. 잘 부탁… 아니, 안 봐줄 거예요!',win:'우와, 역시 대단해요! 다음엔 꼭 이길게요!',lose:'이, 이겼다! 정말 이겼어요!',
    say:{land:'해냈다, 내 영지!',took:'죄송해요, 이 땅 가져갈게요!',lost:'앗, 제 영지가…!',held:'지켰어요! 봤죠?',failed:'으, 안 통하네요…',near:'조금만 더 가면 돼요!',
      mine:'첫 영지 축하해요! 저도 질 수 없죠!',lap:'벌써 한 바퀴예요? 빠르다!',worry:'어, 어느새 그렇게 모았어요?'}},
  {name:'베스',hello:'행상 베스야. 땅도 물건이지, 싸게 사서 비싸게 받는 거야.',win:'손해 보는 장사였네. 다음 거래를 기대하지.',lose:'이문이 쏠쏠하군. 고마워.',
    say:{land:'좋은 매물이군.',took:'이 땅, 내가 인수하지.',lost:'비싼 값을 치렀네…',held:'그 값엔 안 팔아.',failed:'흥정이 깨졌군.',near:'결산이 눈앞이야.',
      mine:'첫 매입인가. 통행료 장사는 입지가 전부야.',lap:'한 바퀴 돌았으면 수금도 했겠지?',worry:'자네 장부가 너무 두꺼워졌어.'}}
];
// A cepter the map itself seats keeps its name and speaks plainly; one on the player's side speaks as an ally.
const storyKeeper={hello:'이 땅의 대전은 우리가 맡는다. 각오는 되었나.',win:'…훌륭했다. 길을 내주지.',lose:'아직 이르다. 다시 오라.',
  say:{land:'거점을 세운다.',took:'이 영지는 우리가 거둔다.',lost:'…받아 두지.',held:'물러서지 않는다.',failed:'견고하군.',near:'끝이 보인다.',mine:'영지를 얻었군. 지킬 수 있겠나.',lap:'한 바퀴. 아직 갈 길이 멀다.',worry:'빠르군. 막아야겠다.'}};
const storyAllyVoice={hello:'이번 대전은 같은 편이에요. 제 영지에서는 통행료 걱정 마세요.',say:{land:'이 땅은 제가 맡을게요.',near:'우리 편이 앞서고 있어요. 조금만 더!'}};
// What each land is like, from what stands on its board.
const storyStages=[null,
  ['순례의 첫 땅. 성과 남쪽 요새 하나를 잇는 짧은 길이다.','네 속성의 땅이 고르게 놓였다. 요새를 찍고 성으로 돌아오는 법부터 익히자.'],
  ['숲이 깊은 땅. 동서 두 요새 사이, 길목마다 성소가 서 있다.','길이 길어진 만큼 어느 땅을 먼저 잡을지가 중요하다.'],
  ['성벽에 둘러싸인 도시. 남북 요새 사이에 점술관이 둘 있다.','점술관에 멈추면 북에서 원하는 종류의 카드를 뽑는다.'],
  ['높은 산의 땅. 다리 둘이 두 지역을 잇는다.','다리를 건너야 다른 지역으로 간다. 어느 지역에 영지를 모을지 정하자.'],
  ['요새가 넷, 다리가 넷, 그리고 신전이 하나.','신전에서는 호부를 사고판다. 영지와 호부, 마력을 어디에 묶을지 고르자.'],
  ['다리 넷이 길을 가르고, 무속성 땅이 군데군데 섞여 있다.','무속성 땅은 속성을 바꾸는 값이 싸다. 원하는 속성으로 바꿔 연쇄에 넣자.'],
  ['전송진 여섯과 복합 영지 열둘이 얽힌 땅.','전송진은 밟는 순간 다른 곳으로 보낸다. 어디로 이어지는지 먼저 봐 두자.'],
  ['다시 신전의 땅. 신전이 둘, 전송진이 둘이다.','길이 복잡해졌다. 호부 시세와 귀환 길을 함께 살피자.'],
  ['첫째 관문. 성이 둘이고 무속성 땅이 열둘이다.','성이 둘이라 귀환이 빠르다. 목표를 먼저 채운 쪽이 유리하다.'],
  ['둘째 관문. 속성마다 여덟 땅씩 넉넉하다.','연쇄를 길게 잇기 좋다. 신전의 호부도 잊지 말자.'],
  ['셋째 관문. 세 지역이 다리 넷으로 이어진다.','지역마다 호부가 따로 있다. 어느 지역에 힘을 실을지 먼저 정하자.'],
  ['연구소의 땅. 영지 스물넷이 모두 무속성이다.','지형의 도움이 없으니 크리처와 아이템의 힘이 그대로 드러난다.'],
  ['쉰여덟 칸의 긴 길.','한 바퀴가 길다. 요새를 도는 순서와 레벨업할 때를 아끼자.'],
  ['화와 수의 땅이 열넷씩, 세 지역에 걸쳐 있다.','많은 속성을 먼저 잇는 쪽이 판을 쥔다.'],
  ['전송진과 다리가 두 지역을 오간다. 목표는 일만.','긴 대전이다. 초반 영지보다 후반 통행료를 준비하자.'],
  ['순례의 끝. 네 지역, 예순네 칸.','지금까지 익힌 모든 것을 여기서 쓴다. 목표는 일만이천.']
];
const storyReplies=['한 수 배우겠습니다.','길은 걸어 봐야 알죠.','끝까지 가 보겠습니다.'];
// The story of a match on a story map, or null where there is none: the page's own edition, the map's own goal,
// and one player at the first seat.
function storyStageTalk(game){
  if(game?.ps2Story)return null;
  if(C.edition!=='ps2'||!game?.mapGoal||game.campaign||typeof room!=='undefined'&&room)return null;
  const board=C.board(game),stage=board.stage,lines=storyStages[stage];
  if(!board.storyGoal||!lines||game.players[0].ai||game.players.filter(p=>!p.ai).length!==1)return null;
  const voice=seat=>game.teams&&game.teams[seat]===game.teams[0]?storyAllyVoice:game.storyCast?storyKeeper:storyRivals[(stage-1+(seat-1)*2)%storyRivals.length];
  const seats=game.players.map((_,seat)=>seat).slice(1),lead=seats.find(seat=>voice(seat)!==storyAllyVoice)??1,ally=seats.find(seat=>voice(seat)===storyAllyVoice);
  const next=C.maps['ps2-'+(stage+1)];
  return {
    said:game.storyTalk||(game.storyTalk={}),
    info:{sub:'스토리 · '+stage+' / 16',title:board.name,cast:game.players.map((p,seat)=>seat?p.name.split(' · ')[0]:'나')},
    // The six travellers take the seats the map leaves unnamed.
    seat(){for(const seat of seats)if(/^AI \d+$/.test(game.players[seat].name)&&voice(seat).name)game.players[seat].name=voice(seat).name;},
    script:{
      open:[[null,lines[0]],[null,game.teams?'둘씩 편을 갈라 싸운다. 같은 편의 영지에서는 통행료를 내지 않는다.':lines[1]],[lead,voice(lead).hello],
        ...(ally!=null?[[ally,storyAllyVoice.hello]]:[]),[0,storyReplies[stage%storyReplies.length]]],
      win:[[lead,voice(lead).win],[null,next&&stage<16?'다음 땅은 '+next.name+'. 길이 열렸다.':'열여섯 땅의 순례가 끝났다. 북은 두꺼워졌고, 길은 모두 이어졌다.']],
      lose:[[lead,voice(lead).lose],[null,'북을 다듬고 다시 도전하자.']],
      say:seats.map(seat=>voice(seat).say)
    }
  };
}
// The lines of the match being played: a campaign chapter's, or a story map's.
function matchTalk(game){
  if(game.newVoyage){
    const script=typeof NewTalk!=='undefined'&&!game.players[0].ai?NewTalk.script(game):null;
    return script?{said:game.newVoyage.said||(game.newVoyage.said={}),script,scenes:false,seat(){}}:null;
  }
  if(game.campaign){
    const index=game.campaign.chapter,script=campaignTalkLines[index],chapter=CepterCampaign.chapters[index];
    return script?{said:game.campaign.said||(game.campaign.said={}),script,scenes:true,
      info:{sub:'등불 항로 · '+(index+1)+'장',title:chapter.title,cast:['나',...chapter.rivals]}}:null;
  }
  return storyStageTalk(game);
}
// A line during play: a small plate under the status line that goes by itself and never takes a touch meant
// for the board. A line with no speaker is narration.
const storyBarks=[];let storyBarkTimer=0,talkGame=null,talkAfterBattle=null;
function queueStoryBark(seat,line){
  storyBarks.push([seat,line]);
  if(!storyBarkTimer&&!document.querySelector('.story-bark'))nextStoryBark();
}
function nextStoryBark(){
  clearTimeout(storyBarkTimer);storyBarkTimer=0;
  document.querySelector('.story-bark')?.remove();
  if(!storyBarks.length||typeof s!=='object'||!s||talkGame!==s)return;
  // A plate waits its turn while the opening notice or a drawn card holds the screen.
  if(document.querySelector('.match-intro,.draw-show,.story-scene,.victory-show,.lap-bonus,.goal-reached')||pending){storyBarkTimer=setTimeout(nextStoryBark,500);return;}
  const [seat,line]=storyBarks.shift(),bark=el('div',null,'story-bark'+(seat==null?' narration':'')),words=el('span');bark.setAttribute('role','status');
  if(seat==null)words.append(el('span',line));
  else{
    bark.style.setProperty('--seat',colors[seat]);
    const speaker=s.newVoyage&&seat&&typeof NewTalk!=='undefined'?NewTalk.cast[seat]:null;
    words.append(el('b',speaker?speaker.title+' '+speaker.name:seat?s.players[seat].name.split(' · ')[0]:'나'),el('span',line));bark.append(figure(seat,''));
  }
  bark.append(words);viewport.append(bark);if(typeof fitStoryBark==='function')fitStoryBark();
  storyBarkTimer=setTimeout(nextStoryBark,Math.max(2600,1500+line.length*75)*(typeof paceFactor==='number'?Math.max(1,paceFactor):1));
}
function campaignTalk(){
  const talk=typeof s==='object'&&s&&!room?matchTalk(s):null;
  if(!talk||talkGame!==s){
    storyBarks.length=0;talkAfterBattle=null;clearTimeout(storyBarkTimer);storyBarkTimer=0;
    document.querySelector('.story-bark')?.remove();
    talkGame=talk?s:null;
  }
  if(!talk)return;
  const {said,script}=talk;
  // Each kind of line is said once by each rival in a match.
  const say=(seat,kind)=>{
    const line=script.say[seat-1]?.[kind],key=kind+':'+seat;
    if(!line||said[key])return;
    said[key]=1;queueStoryBark(seat,line);
  };
  if(s.phase==='over'){
    if(!said.end){
      said.end=1;storyBarks.length=0;clearTimeout(storyBarkTimer);storyBarkTimer=0;document.querySelector('.story-bark')?.remove();
      const verdict=C.outcome(s),lines=verdict.winners.includes(0)&&!verdict.tie?script.win:script.lose;
      // A chapter closes with a scene; a story map with the same lines going by.
      if(talk.scenes)storyScene(talk.info,lines);else for(const [seat,line] of lines)queueStoryBark(seat,line);
    }
    return;
  }
  if(pending)return;
  // A story map opens with its lines once the match is on the board, and its unnamed seats take their names.
  if(!talk.scenes&&!said.open){
    said.open=1;
    if(s.round===1&&!s.lastMove&&!s.log.length&&!s.battle){
      talk.seat();
      for(const [seat,line] of talk.script.open)queueStoryBark(seat,line);
      return true;
    }
  }
  if(s.battle){
    // What a rival says about a battle waits until the battle has been watched.
    if(s.phase==='result'){
      const attacker=s.battle.attackerSeat??s.turn,defender=s.battle.defenderSeat,taken=(s.battle.lines||[]).some(line=>line.includes('침략 성공'));
      talkAfterBattle=attacker===0&&defender>0?[defender,taken?'lost':'held']:attacker>0&&defender===0?[attacker,taken?'took':'failed']:null;
    }
    return;
  }
  if(talkAfterBattle){say(...talkAfterBattle);talkAfterBattle=null;}
  // A toll that is the dearest so far is remarked on by whoever took it from the reader or paid it to the reader.
  const toll=s.newVoyage?.review?.toll;
  if(toll&&toll.amount>=150){
    const key=toll.round+':'+toll.at+':'+toll.amount;
    if(said.tollKey!==key){said.tollKey=key;if(toll.payer===0&&toll.owner>0)say(toll.owner,'toll');else if(toll.owner===0&&toll.payer>0)say(toll.payer,'paid');}
  }
  const holds=seat=>s.tiles.some(t=>t.owner===seat&&t.unit);
  for(let seat=1;seat<s.players.length;seat++){
    if(holds(seat))say(seat,'land');
    if(C.total(s,seat)>=s.target*.7)say(seat,'near');
  }
  if(holds(0))say(1,'mine');
  if(s.players[0].lap>=1)say(1,'lap');
  if(C.total(s,0)>=s.target*.7)say(1,'worry');
}

const ps2ProfileKey='cept-ps2-route-v1';
let ps2Profile;
// With the site ID (the same one the card tables use) the story is also kept on the server
// at accountData/<token>/cept-ps2, and this device keeps that ID's copy apart from the guest's.
const ps2Account=()=>typeof Wallet!=='undefined'&&Wallet.name?Wallet.name:'';
const ps2StorageKey=(name=ps2Account())=>name?ps2ProfileKey+':'+name:ps2ProfileKey;
function cleanPS2Profile(stored){
  if(!Array.isArray(stored?.cleared)||!stored.played||!Array.isArray(stored.medals))return null;
  // Each part of a damaged profile that is not what it should be gives way to the fresh one.
  const fresh=CepterPS2Progress.initial(),same=(a,b)=>Array.isArray(a)===Array.isArray(b)&&typeof a===typeof b&&(a!=null||b==null);
  const kept=Object.fromEntries(Object.entries(stored).filter(([k,v])=>!(k in fresh)||fresh[k]==null||same(v,fresh[k])));
  return {...fresh,...kept,medals:stored.medals.filter(n=>CepterArchive.medals[n-1])};
}
function readPS2Profile(name){
  try{return cleanPS2Profile(JSON.parse(localStorage.getItem(ps2StorageKey(name))));}catch{return null;}
}
function loadPS2Profile(){ps2Profile=readPS2Profile(ps2Account())||CepterPS2Progress.initial();}
// A new cepter is dealt one of the two original starter books, as in the PS2 game.
function ensurePS2Starter(){
  if(ps2Profile.starterSaved)return false;
  ps2Profile=CepterPS2Progress.begin(C,ps2Profile,CepterArchive);
  return true;
}
let ps2AccountName=null;
// The ID whose server record this page has read. Until then nothing is uploaded: a failed read must not let
// this device's progress overwrite what other devices saved under the same ID.
let ps2Synced='',ps2Retry=null;
async function syncPS2Account(){
  const name=ps2Account();ps2AccountName=name;ps2Synced='';
  loadPS2Profile();
  if(name){
    try{
      const remote=cleanPS2Profile(await Wallet.loadRecord('cept-ps2',{save:true}));
      if(ps2Account()!==name)return;
      // A new ID takes over the progress this device made as a guest, like the chips do.
      const base=remote||readPS2Profile(name)?ps2Profile:readPS2Profile('')||ps2Profile;
      ps2Profile=CepterPS2Progress.merge(remote?ps2Profile:base,remote);
      ps2Synced=name;
    }catch{$('notice').textContent='계정의 스토리 기록을 불러오지 못했습니다. 이 기기에 저장하고, 서버와 다시 연결되면 합쳐서 올립니다.';}
  }
  const dealt=ensurePS2Starter();
  if(dealt)$('notice').textContent='초기 북 · '+(ps2Profile.starter==='fire'?'화·지 속성 북':'수·풍 속성 북')+'을 받았습니다. 스토리 북 편집에서 보유 카드로 바꿀 수 있습니다.';
  savePS2Profile(ps2Profile);
}
// The book the story starts with: the one chosen if every card is owned, otherwise the saved story book.
function ps2StoryBookFor(preferred){
  if(preferred&&C.validBook(preferred)&&!CepterPS2Progress.missing(C,ps2Profile,preferred).length)return preferred;
  const saved=CepterPS2Progress.storyBook(C,ps2Profile);
  if(saved&&preferred)$('notice').textContent='고른 북에 보유하지 않은 카드가 있어 저장된 스토리 북으로 시작합니다.';
  return saved||preferred;
}
// Called when the book editor stores a book: one made of owned cards becomes the story book.
function ps2StoryBookSaved(book){
  if(C.edition!=='ps2'||!ps2Profile?.starterSaved)return '';
  if(CepterPS2Progress.missing(C,ps2Profile,book).length)return ' · 보유하지 않은 카드가 있어 스토리 북으로는 저장하지 않았습니다';
  savePS2Profile({...ps2Profile,storyBook:book.map(id=>C.combo.key(C.cards[id])),updatedAt:Date.now()});
  return ' · 스토리 북으로도 저장';
}
function editPS2StoryBook(){
  const book=CepterPS2Progress.storyBook(C,ps2Profile);if(!book)return;
  lobby();loadBookDraft(book);const editor=$('editor');editor.open=true;editor.scrollIntoView({block:'center'});
  $('notice').textContent='스토리 북을 불러왔습니다. 보유 카드로만 바꾼 뒤 북 저장을 누르세요.';
}
function paintPS2Story(){
  const panel=$('ps2StoryPanel');
  panel.hidden=false;
  const heading=el('summary','PS2 스토리 진행 · '+ps2Profile.cleared.length+'/16장 완료 · 메달 '+ps2Profile.medals.length+'/'+CepterPS2Progress.supportedMedals.length);
  const choices=el('div',null,'campaign-chapters');
  if(ps2Profile.awaitingCompanion)choices.append(btn('여행 동료 선택',()=>choosePS2Ally(11),'primary'));
  for(const stage of CepterPS2Scenes.order){
    const available=CepterPS2Progress.canStart(ps2Profile,stage),cleared=ps2Profile.cleared.includes(stage);
    const article=el('article'),name=CepterPS2Scenes.chapters[stage][0];
    const label=CepterPS2Scenes.number(stage)+'장 · '+name+(available?cleared?' · 재도전':'':' · 잠김');
    const launch=btn(label,()=>openPS2Story(stage),available&&!cleared?'primary':null);
    launch.disabled=!available;launch.dataset.ps2Chapter=stage;
    article.append(launch);choices.append(article);
  }
  const earned=el('details'),list=el('ul');
  earned.append(el('summary','보유 메달 · 해금 E 카드 '+ps2Profile.extra.length+'장'),list);
  for(const [index,[name,condition]] of CepterArchive.medals.entries()){
    const item=el('li'),medal=el('details');
    medal.append(el('summary',name+(ps2Profile.medals.includes(index+1)?' · 획득':' · 미획득')),el('p',condition));
    item.append(medal);list.append(item);
  }
  if(!ps2Profile.medals.length)list.append(el('li','획득한 메달이 없습니다.'));
  const collection=Object.values(ps2Profile.cards).reduce((sum,n)=>sum+n,ps2Profile.extra.length);
  earned.append(el('p','수집 '+collection+'장'));
  if(ps2Profile.extra.length){
    const names=ps2Profile.extra.map(key=>C.cards.find(card=>C.combo.key(card)===key)?.name||key);
    earned.append(el('p','해금한 E 카드 · '+names.join(' · ')));
  }
  const challenges=el('details'),challengeButtons=el('div',null,'campaign-chapters');
  challenges.append(el('summary','메달 도전 대전'),challengeButtons);
  for(const [key,trial] of Object.entries(CepterPS2Progress.trials)){
    const challenge=btn(trial.title,()=>startPS2Trial(key));
    challenge.disabled=!CepterPS2Progress.canStart(ps2Profile,trial.stage);
    challengeButtons.append(challenge);
  }
  const mapId='medal-terraces',unlocked=ps2Profile.medals.length>=5;
  const launch=btn('물빛 테라스 대전 설정',()=>{
    if(!unlocked)return;
    $('mapChoice').value=mapId;$('mapChoice').dispatchEvent(new Event('change',{bubbles:true}));
    $('config').scrollIntoView({block:'center'});
  });
  launch.disabled=!unlocked;
  const arena=el('p',unlocked?'창작 전장 해금 완료':'메달 5개로 창작 전장 해금');
  earned.append(arena,launch);
  if(unlocked&&![...$('mapChoice').options].some(option=>option.value===mapId))$('mapChoice').add(new Option(C.maps[mapId].name,mapId));
  const account=el('div',null,'campaign-chapters'),who=ps2Account();
  const accountButton=btn(who?'계정 · '+who+' · 서버 저장':'게스트 · 이 기기에만 저장 · 아이디 만들기',()=>Wallet.open());
  const storyBookButton=btn('스토리 북 편집',editPS2StoryBook);storyBookButton.disabled=!CepterPS2Progress.storyBook(C,ps2Profile);
  if(typeof Wallet!=='undefined')account.append(accountButton);
  account.append(storyBookButton);
  panel.replaceChildren(heading,account,ps2RouteMap(),choices,earned,challenges,collectionBinder(),artGallery());
}
function collectionBinder(){
  const panel=el('details'),query=el('input'),list=el('ul');
  query.type='search';query.placeholder='보유 카드 이름 검색';query.setAttribute('aria-label',query.placeholder);
  const owned=C.cards.filter(card=>{
    const key=C.combo.key(card);
    return card.catalog&&!card.unlisted&&(ps2Profile.cards[key]>0||ps2Profile.extra.includes(key));
  });
  function refresh(){
    const term=query.value.trim().toLowerCase();
    const cards=owned.filter(card=>card.name.toLowerCase().includes(term));
    list.replaceChildren(...cards.map(card=>{
      const key=C.combo.key(card),count=ps2Profile.cards[key]||(ps2Profile.extra.includes(key)?1:0);
      const row=el('li'),details=el('details');
      details.append(el('summary',card.name+' · '+count+'장'),cardInfo(card,null));
      row.append(details);return row;
    }));
    if(!cards.length)list.append(el('li',term?'검색 결과가 없습니다.':'스토리 대전에서 카드를 획득하면 여기에 표시됩니다.'));
  }
  query.oninput=refresh;
  panel.ontoggle=()=>{if(panel.open)refresh();};
  panel.append(el('summary','카드 보관함 · '+owned.length+'종'),query,list);
  return panel;
}
function artGallery(){
  const panel=el('details'),choice=el('select'),image=el('img'),caption=el('p');
  const works={
    'earth-ps2':['단층 협곡','계단처럼 꺾인 바위층으로 지면의 깊이를 표현했습니다.'],
    'fire-ps2':['용암 고원','뜨거운 지평선과 어두운 전경으로 전투 카드를 강조했습니다.'],
    'water-ps2':['파도의 만','잔잔한 물과 낮은 안개로 장비 연출이 잘 보이도록 했습니다.']
  };
  for(const [id,[name]] of Object.entries(works))choice.add(new Option(name,id));
  choice.setAttribute('aria-label','전투 배경 작품');
  image.loading='lazy';image.width=480;
  choice.onchange=()=>{
    const [name,description]=works[choice.value];
    image.src='art/cept-battle/land-'+choice.value+'.webp';image.alt=name;caption.textContent=description;
  };
  panel.ontoggle=()=>{if(panel.open&&!image.hasAttribute('src'))choice.onchange();};
  panel.append(el('summary','자체 아트 갤러리'),choice,image,caption,
    btn('등불 항로 도입 다시 보기',()=>campaignScene(0,campaignTalkLines[0].open)));
  return panel;
}
// The route of the journey on a map of this build's own drawing: chapters along a winding road, the road walked so far,
// and, when a chapter opens, the road drawn on to it with a marker travelling along, as the original's world map does.
const ps2RouteSeenKey='cept-ps2-route-seen-v1';
const ps2RoutePoints=[[18,150],[52,118],[44,72],[86,48],[118,86],[150,124],[136,170],[178,188],[214,156],[204,108],[236,70],
  [276,44],[300,90],[278,136],[314,172],[344,128]];
function ps2RouteMap(){
  const order=CepterPS2Scenes.order,ns='http://www.w3.org/2000/svg';
  const make=(tag,attrs={})=>{const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);return node;};
  const svg=make('svg',{viewBox:'0 0 362 212',class:'ps2-route-map',role:'group','aria-label':'여정 지도'});
  const at=stage=>ps2RoutePoints[order.indexOf(stage)];
  const path=points=>points.map((p,i)=>(i?'L':'M')+p[0]+' '+p[1]).join(' ');
  svg.append(make('path',{d:path(order.map(at)),class:'route-road'}));
  const open=order.filter(stage=>CepterPS2Progress.canStart(ps2Profile,stage)||ps2Profile.cleared.includes(stage));
  let seen=[];try{const kept=JSON.parse(localStorage.getItem(ps2RouteSeenKey)||'[]');if(Array.isArray(kept))seen=kept;}catch{}
  const fresh=open.filter(stage=>!seen.includes(stage)&&stage!==order[0]);
  const reached=order.slice(0,Math.max(...open.map(stage=>order.indexOf(stage)))+1);
  const walked=make('path',{d:path(reached.map(at)),class:'route-walked'});svg.append(walked);
  for(const [index,stage] of order.entries()){
    const [x,y]=at(stage),cleared=ps2Profile.cleared.includes(stage),available=CepterPS2Progress.canStart(ps2Profile,stage);
    const node=make('g',{class:'route-stop'+(cleared?' cleared':available?' open':' locked')+(fresh.includes(stage)?' fresh':''),transform:'translate('+x+' '+y+')'});
    node.append(make('circle',{r:9}));
    const label=make('text',{y:3.6});label.textContent=CepterPS2Scenes.number(stage);node.append(label);
    const title=make('title');title.textContent=CepterPS2Scenes.number(stage)+'장 · '+CepterPS2Scenes.chapters[stage][0]+(cleared?' · 완료':available?'':' · 잠김');node.append(title);
    if(available){node.setAttribute('tabindex','0');node.setAttribute('role','button');node.addEventListener('click',()=>openPS2Story(stage));
      node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openPS2Story(stage);}});}
    svg.append(node);
  }
  // The road to a chapter opened since the map was last seen is drawn on, and a marker walks it, once the map is open
  // to be seen; until then the new chapter is not counted as seen.
  const panel=$('ps2StoryPanel'),play=()=>{
  try{localStorage.setItem(ps2RouteSeenKey,JSON.stringify(open));}catch{}
  if(fresh.length&&!calmMotion()){
    const last=fresh.map(stage=>order.indexOf(stage)).sort((a,b)=>a-b)[0],from=Math.max(0,last-1),leg=reached.slice(from).map(at);
    const road=make('path',{d:path(leg),class:'route-new'});svg.append(road);
    const marker=make('circle',{r:5,class:'route-marker'});svg.append(marker);
    requestAnimationFrame(()=>{
      const length=road.getTotalLength?.()||0;if(!length)return;
      road.style.strokeDasharray=length;road.animate([{strokeDashoffset:length},{strokeDashoffset:0}],{duration:1400,easing:'ease-in-out',fill:'both'});
      const steps=24,frames=[...Array(steps+1)].map((_,i)=>{const p=road.getPointAtLength(length*i/steps);return {transform:'translate('+p.x+'px,'+p.y+'px)'};});
      marker.animate(frames,{duration:1400,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>marker.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}).onfinish=()=>marker.remove();
    });
  }
  };
  if(!panel||panel.tagName!=='DETAILS'||panel.open)requestAnimationFrame(play);
  else{const opened=()=>{if(!panel.open||!svg.isConnected)return;panel.removeEventListener('toggle',opened);play();};panel.addEventListener('toggle',opened);}
  return svg;
}
function openPS2Story(stage){
  if(room||!CepterPS2Progress.canStart(ps2Profile,stage))return;
  if(s&&s.phase!=='over'&&!confirm('진행 중인 대국을 스토리 대국으로 바꿀까요?'))return;
  if(stage!==14){startPS2Story(stage);return;}
  choosePS2Ally(stage);
}
function choosePS2Ally(stage){
  const dialog=$('ps2StoryAlly');
  document.body.append(dialog);
  $('ps2StoryAllyTitle').textContent=stage===11?'크레이토스 우승 · 여행 동료 선택':'콴제 · 함께 싸울 동료 선택';
  for(const button of dialog.querySelectorAll('[data-ally]'))button.onclick=()=>{
    dialog.close();
    const ally=button.dataset.ally;
    if(stage===14){startPS2Story(stage,ally);return;}
    const profile=CepterPS2Progress.chooseCompanion(ps2Profile,ally);
    if(profile){savePS2Profile(profile);if(s&&!$('game').hidden)render();}
  };
  dialog.showModal();
  if(stage===14)dialog.querySelector('[data-ally="'+(ps2Profile.companion==='leo'?'leo':'selena')+'"]').focus();
}
function startPS2Story(stage,ally,previous=null){
  const book=previous?.players[0].template||ps2StoryBookFor(chosenBook()),options=previous?{...previous,recordReplay:true}:matchOptions();
  try{s=applyCepterName(CepterPS2Progress.start(C,ps2Profile,stage,book,options,ally,previous?.ps2Story));}
  catch(error){$('notice').textContent=error.message;return;}
  save();enter();
}
function startPS2Trial(key,previous=null){
  if(room||s&&s.phase!=='over'&&!confirm('진행 중인 대국을 메달 도전으로 바꿀까요?'))return;
  try{s=CepterPS2Progress.startTrial(C,ps2Profile,key,previous?.players[0].template||ps2StoryBookFor(chosenBook()),matchOptions());}
  catch(error){$('notice').textContent=error.message;return;}
  save();enter();
}
function ps2Scene(game,phase,done){
  const scene=CepterPS2Scenes.scene(game,phase,C.board(game));
  storyScene(scene.info,scene.lines,done);
}
function savePS2Profile(profile){
  ps2Profile=profile;
  try{localStorage.setItem(ps2StorageKey(),JSON.stringify(profile));}
  catch{$('notice').textContent='스토리 진행을 저장할 수 없어 이 창에서만 유지됩니다.';}
  const name=ps2Account();
  if(name&&ps2Synced===name)Wallet.saveRecord('cept-ps2',profile).catch(()=>{$('notice').textContent='스토리 기록을 서버에 저장하지 못했습니다. 이 기기에는 저장되어 있고 다음 저장 때 다시 올립니다.';});
  else if(name)retryPS2Upload(name);
  paintPS2Story();
}
// The server record was never read: read it now, merge it in, and only then upload.
function retryPS2Upload(name){
  if(ps2Retry)return;
  ps2Retry=(async()=>{
    try{
      const remote=cleanPS2Profile(await Wallet.loadRecord('cept-ps2',{save:true}));
      if(ps2Account()!==name||ps2Synced===name)return;
      ps2Profile=CepterPS2Progress.merge(ps2Profile,remote);
      try{localStorage.setItem(ps2StorageKey(name),JSON.stringify(ps2Profile));}catch{}
      ps2Synced=name;
      await Wallet.saveRecord('cept-ps2',ps2Profile);
      if(/스토리 기록(을|과)/.test($('notice').textContent))$('notice').textContent='계정의 스토리 기록과 다시 연결해 합쳐 저장했습니다.';
      paintPS2Story();
    }catch{$('notice').textContent='계정의 스토리 기록과 아직 연결하지 못했습니다. 이 기기에는 저장되어 있고 다음 저장 때 다시 시도합니다.';}
    finally{ps2Retry=null;}
  })();
}
function ps2StoryResult(controls,game){
  const story=game.ps2Story;
  const updated=CepterPS2Progress.finish(C,ps2Profile,game);
  if(updated)savePS2Profile(updated);
  const won=C.outcome(game).winners.includes(0),next=CepterPS2Progress.next(ps2Profile);
  const message=story.trial?(won?'메달 도전 승리':'메달 도전 종료'):won?(story.stage===16?'PS2 스토리 여정 완료':CepterPS2Scenes.number(story.stage)+'장 클리어'):'같은 편성으로 다시 도전할 수 있습니다.';
  controls.append(el('p',message,'campaign-notice'));
  const recent=ps2Profile.recent?.id===story.id?ps2Profile.recent:null;
  for(const id of recent?.medals||[])controls.append(el('p','메달 획득 · '+CepterArchive.medals[id-1][0],'chain-notice'));
  for(const key of recent?.extra||[]){
    const card=C.cards.find(card=>C.combo.key(card)===key);
    if(card)controls.append(el('p','E 카드 해금 · '+card.name,'chain-notice'));
  }
  if(story.trial){
    controls.append(btn('메달 도전 다시 하기',()=>startPS2Trial(story.trial,game)));
    return;
  }
  if(!story.closed&&!document.querySelector('.ps2-cutscene'))ps2Scene(game,won?'win':'loss',()=>{
    story.closed=true;save();
    if(ps2Profile.awaitingCompanion)choosePS2Ally(11);
  });
  if(ps2Profile.awaitingCompanion)controls.append(btn('여행 동료 선택',()=>choosePS2Ally(11),'primary'));
  if(won&&story.stage===1&&recent?.first){
    const guide=el('details'),openBook=btn('북 편집 열기',()=>{
      lobby();const editor=$('editor');editor.open=true;editor.scrollIntoView({block:'center'});
    });
    guide.append(el('summary','고리건의 북 편집 설명 듣기'),el('p','사용할 북은 50장입니다. 크리처로 영지를 확보하고, 아이템으로 전투를 보강하세요. 주문은 이동과 마력을 조절합니다. 편집을 저장한 뒤 다음 장을 고르세요.'),openBook);
    controls.append(guide);
  }
  if(won&&story.stage===16)controls.append(btn('에필로그 마치고 타이틀로',lobby));
  if(won)for(const stage of next)
    controls.append(btn('다음 스토리 · '+CepterPS2Scenes.chapters[stage][0],()=>openPS2Story(stage),'primary'));
  if(!won)controls.append(btn('같은 편성으로 다시 도전',()=>startPS2Story(story.stage,story.ally,game),'primary'));
}
if(typeof document!=='undefined'&&C.edition==='ps2'){
  loadPS2Profile();paintPS2Story();
  syncPS2Account();
  // Signing in or out from the account dialog switches to that ID's story.
  if(typeof Wallet!=='undefined')Wallet.onChange(()=>{if(ps2Account()!==ps2AccountName)syncPS2Account();});
}
// ---- Story and collection for the other editions (CepterEditionStory), one save per edition ----
const editionStoryKey=typeof C==='undefined'?'':'cept-story-v1-'+C.edition;
let editionProfile=null;
// The story collection of this page's edition, whichever it is: the book editor hides and limits cards with it.
function storyProfile(){return C.edition==='ps2'?(typeof ps2Profile==='undefined'?null:ps2Profile):editionProfile;}
const editionTitles={ps1:'컬드셉트 익스팬션',saturn:'컬드셉트 · 새턴',dc:'컬드셉트 세컨드',['3ds']:'컬드셉트 3DS',saga:'컬드셉트 사가',revolt:'컬드셉트 리볼트',begins:'컬드셉트 비긴즈'};
function loadEditionProfile(){
  let stored=null;try{stored=JSON.parse(localStorage.getItem(editionStoryKey));}catch{}
  const fresh=CepterEditionStory.initial();
  editionProfile=stored&&Array.isArray(stored.cleared)&&stored.cards&&typeof stored.cards==='object'?{...fresh,...stored}:fresh;
}
function saveEditionProfile(profile){
  editionProfile=profile;
  try{localStorage.setItem(editionStoryKey,JSON.stringify(profile));}catch{$('notice').textContent='스토리 진행을 저장할 수 없어 이 창에서만 유지됩니다.';}
  paintEditionStory();
}
function editionStoryBookFor(preferred){
  if(preferred&&C.validBook(preferred)&&!CepterEditionStory.missing(C,editionProfile,preferred).length)return preferred;
  const saved=CepterEditionStory.storyBook(C,editionProfile);
  if(saved&&preferred)$('notice').textContent='고른 북에 보유하지 않은 카드가 있어 저장된 스토리 북으로 시작합니다.';
  return saved||preferred;
}
function editionStoryBookSaved(book){
  if(!editionProfile?.starterSaved)return '';
  if(CepterEditionStory.missing(C,editionProfile,book).length)return ' · 보유하지 않은 카드가 있어 스토리 북으로는 저장하지 않았습니다';
  saveEditionProfile({...editionProfile,storyBook:book.map(id=>C.combo.key(C.cards[id])),updatedAt:Date.now()});
  return ' · 스토리 북으로도 저장';
}
function editEditionStoryBook(){
  const book=CepterEditionStory.storyBook(C,editionProfile);if(!book)return;
  lobby();loadBookDraft(book);const editor=$('editor');editor.open=true;editor.scrollIntoView({block:'center'});
  $('notice').textContent='스토리 북을 불러왔습니다. 보유 카드로만 바꾼 뒤 북 저장을 누르세요.';
}
function paintEditionStory(){
  const panel=$('ps2StoryPanel');if(!panel)return;
  const info=CepterEditionStory.data[C.edition],total=info.stages.length;
  panel.hidden=false;
  const heading=el('summary',(editionTitles[C.edition]||C.edition)+' 스토리 · '+editionProfile.cleared.length+'/'+total+'장 완료');
  const account=el('div',null,'campaign-chapters'),who=typeof Wallet!=='undefined'?Wallet.name:'';
  if(typeof Wallet!=='undefined')account.append(btn(who?'계정 · '+who+' · 서버 저장':'게스트 · 이 기기에만 저장 · 아이디 만들기',()=>Wallet.open()));
  const edit=btn('스토리 북 편집',editEditionStoryBook);edit.disabled=!CepterEditionStory.storyBook(C,editionProfile);account.append(edit);
  const choices=el('div',null,'campaign-chapters');
  info.stages.forEach((stage,i)=>{
    const n=i+1,available=CepterEditionStory.canStart(C.edition,editionProfile,n),cleared=editionProfile.cleared.includes(n);
    const label=n+'장 · '+stage.title+(available?cleared?' · 재도전':'':' · 잠김');
    const launch=btn(label,()=>startEditionStory(n),available&&!cleared?'primary':null);
    launch.disabled=!available;launch.dataset.editionChapter=n;
    const article=el('article');article.append(launch);
    if(stage.note)article.append(el('small',stage.note));
    choices.append(article);
  });
  const notes=el('details');
  notes.append(el('summary','이 판본의 스토리 자료'),el('p',info.source||''));
  panel.replaceChildren(heading,account,choices,...editionShop(),editionCollection(),notes);
  if(C.edition==='begins'){
    const rows=CepterEditionStory.titles(C,editionProfile),active=rows.find(r=>r.open&&r.id===editionProfile.title);
    const box=el('details'),select=el('select'),list=el('ul');
    select.id='beginsTitle';select.setAttribute('aria-label','스토리 칭호');
    select.add(new Option('표시 안 함',''));
    for(const row of rows){
      if(row.open)select.add(new Option(row.name,row.id));
      list.append(el('li',(row.open?'획득':'잠김')+' · '+row.name+' · '+row.goal));
    }
    select.value=active?.id||'';
    select.onchange=()=>saveEditionProfile({...editionProfile,title:select.value,updatedAt:Date.now()});
    box.append(el('summary','스토리 칭호 · '+rows.filter(r=>r.open).length+'/'+rows.length+(active?' · '+active.name:'')),select,list);
    panel.insertBefore(box,choices);
  }
}
// The card shop of editions that sell packs (Begins coins, Revolt Gp): packs open with the chapters.
function rewardNames(recent){
  const fresh=new Set(recent.fresh||[]);
  return recent.reward.map(k=>(fresh.delete(k)?'［신규］':'')+(C.cards.find(card=>!card.unlisted&&C.combo.key(card)===k)?.name||k));
}
function editionShop(){
  const packs=CepterEditionStory.packs(C.edition);if(!packs.length)return [];
  const info=CepterEditionStory.data[C.edition],panel=el('details'),list=el('div',null,'campaign-chapters'),result=el('p',null,'chain-notice');
  panel.append(el('summary','카드 숍 · '+(editionProfile.gp||0).toLocaleString('ko-KR')+' '+info.currency),list,result);
  if(editionProfile.recent?.pack!=null)result.textContent=rewardNames(editionProfile.recent).join(' · ');
  packs.forEach((pack,index)=>{
    const open=CepterEditionStory.packOpen(C.edition,editionProfile,pack);
    const buy=btn(pack.name+' · '+pack.price.toLocaleString('ko-KR')+' '+info.currency+(open?'':' · '+pack.unlock+'장 클리어 후'),()=>{
      try{const updated=CepterEditionStory.buy(C,editionProfile,index);saveEditionProfile(updated);
        const names=rewardNames(updated.recent);
        $('notice').textContent=pack.name+' · '+names.join(' · ');}
      catch(error){$('notice').textContent=error.message;}
    });
    buy.disabled=!open||(editionProfile.gp||0)<pack.price;buy.dataset.editionPack=index;list.append(buy);
  });
  return [panel];
}
function editionCollection(){
  const panel=el('details'),list=el('ul');
  const owned=C.cards.filter(card=>card.catalog&&!card.unlisted&&editionProfile.cards[C.combo.key(card)]>0);
  panel.ontoggle=()=>{if(!panel.open)return;list.replaceChildren(...owned.map(card=>{
    const row=el('li'),details=el('details');details.append(el('summary',card.name+' · '+editionProfile.cards[C.combo.key(card)]+'장'),cardInfo(card,null));row.append(details);return row;}));};
  const catalog=C.cards.filter(card=>card.catalog&&!card.unlisted&&!card.generatedOnly).length;
  panel.append(el('summary','카드 보관함 · '+owned.length+'/'+catalog+'종'),list);
  return panel;
}
function startEditionStory(n,previous=null){
  if(room||!CepterEditionStory.canStart(C.edition,editionProfile,n))return;
  if(!previous&&s&&s.phase!=='over'&&!confirm('진행 중인 대국을 스토리 대국으로 바꿀까요?'))return;
  const book=previous?.players[0].template||editionStoryBookFor(chosenBook()),options=previous?{...previous,recordReplay:true}:matchOptions();
  try{s=applyCepterName(CepterEditionStory.start(C,editionProfile,n,book,options));}
  catch(error){$('notice').textContent=error.message;return;}
  const title=CepterEditionStory.titles(C,editionProfile).find(r=>r.open&&r.id===editionProfile.title);
  if(title)s.editionStory.title=title.name;
  save();enter();
}
function editionStoryResult(controls,game){
  const tag=game.editionStory,updated=CepterEditionStory.finish(C,editionProfile,game);
  if(updated)saveEditionProfile(updated);
  const won=C.outcome(game).winners.includes(0),info=CepterEditionStory.data[C.edition],total=info.stages.length;
  controls.append(el('p',won?(tag.stage===total?(editionTitles[C.edition]||'')+' 스토리 완료':tag.stage+'장 클리어'):'같은 북으로 다시 도전할 수 있습니다.','campaign-notice'));
  const recent=editionProfile.recent?.id===tag.id?editionProfile.recent:null;
  if(tag.title)controls.append(el('p','스토리 칭호 · '+tag.title,'chain-notice'));
  if(updated&&C.outcome(game).winners.includes(0)&&CepterEditionStory.data[C.edition].stages[tag.stage-1].reward?.gp)controls.append(el('p',CepterEditionStory.data[C.edition].currency+' 획득 · 보유 '+(editionProfile.gp||0).toLocaleString('ko-KR'),'chain-notice'));
  if(recent?.reward?.length){
    const names=rewardNames(recent);
    controls.append(el('p','보상 카드 · '+names.join(' · '),'chain-notice'));
  }
  if(won)for(const n of CepterEditionStory.next(C.edition,editionProfile))controls.append(btn('다음 스토리 · '+info.stages[n-1].title,()=>startEditionStory(n),'primary'));
  if(!won)controls.append(btn('같은 북으로 다시 도전',()=>startEditionStory(tag.stage,game),'primary'));
}
if(typeof document!=='undefined'&&typeof CepterEditionStory!=='undefined'&&CepterEditionStory.has(C.edition)){
  loadEditionProfile();
  if(!editionProfile.starterSaved){
    try{editionProfile=CepterEditionStory.begin(C,editionProfile);saveEditionProfile(editionProfile);
      // Not over an online room's first screen, where the notice would sit on the hand.
      if(!new URLSearchParams(location.search).has('ceptRoom'))$('notice').textContent='초기 북을 받았습니다. 스토리 북 편집에서 보유 카드로 바꿀 수 있습니다.';}
    catch(error){$('notice').textContent=error.message;}
  }
  paintEditionStory();
  // The save follows the site ID: when account-sync brings a newer copy, read it again.
  addEventListener('accountsync',event=>{if(event.detail.changed.includes(editionStoryKey)){loadEditionProfile();paintEditionStory();}});
}

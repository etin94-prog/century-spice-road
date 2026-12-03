// What the three rivals of the expedition say. Each has a voice of its own; the lines that open and close a match
// belong to the chapter, and the lines during play are said once each in a match.
const NewTalk=(()=>{
  const cast=[null,
    {name:'나린',title:'항로지기',trait:'길과 물때를 재는 꼼꼼한 길잡이'},
    {name:'도겸',title:'봉화 수호자',trait:'말수 적고 물러서지 않는 파수꾼'},
    {name:'세라',title:'군도 제독',trait:'판을 크게 보는 배짱 좋은 제독'}
  ];
  // One line from the first rival for each chapter, then what it says when the reader wins and when the reader loses.
  const chapters=[
    ['등대가 꺼진 지 사흘째야. 먼저 한 바퀴 도는 쪽이 불을 켜자.','불이 켜졌네. 다음 물길은 네가 앞장서.','서두르지 마. 등대는 다시 켤 수 있어.'],
    ['여울은 네 라운드마다 드러나. 그 땅을 쥐는 쪽이 유리하지.','물때를 읽었구나. 봉인이 풀렸어.','여울을 비워 둔 게 컸어. 다시 재 봐.'],
    ['재 밑에서 뿌리가 자라고 있어. 여기서는 작은 땅도 커져.','정원이 다시 푸르러지겠네.','뿌리길을 먼저 이은 쪽이 이겼을 뿐이야.'],
    ['고개에는 돌풍이 불어. 돌아서는 순간을 조심해.','바람을 등에 업었네. 따라갈 수가 없었어.','바람이 네 편이 아니었던 거야.'],
    ['수로를 지나려면 통행료를 내야지. 길드의 규칙이야.','길드장도 인정할 거야. 지나가.','수로는 한 칸 차이로 값이 달라져.'],
    ['관문은 하나뿐이야. 쥔 사람이 값을 정하지.','관문이 열렸어. 네가 연 거야.','관문을 내주면 양쪽 길을 다 잃어.'],
    ['두 숲이 서로를 부르고 있어. 한쪽만 들어선 안 돼.','두 숲이 모두 너를 따르는구나.','한 숲에만 머물렀지. 다음에는 건너가 봐.'],
    ['상선은 호부를 가진 사람에게만 값을 쳐 줘.','좋은 거래였어. 배는 네 깃발을 달 거야.','호부를 비운 채 바다로 나가면 손해야.'],
    ['폭풍의 눈에 들어가면 조용해. 자리는 많지 않아.','폭풍이 물러갔어. 네가 버텼구나.','눈 밖에서 오래 버티기는 어려웠지.'],
    ['균열의 장은 모자란 사람에게 열려. 얼마나 쓸지 잘 생각해.','마지막 시장은 네 차지야.','쓸 때와 모을 때가 엇갈렸네.'],
    ['성채의 포는 큰 땅부터 겨눠. 쌓기만 해서는 안 돼.','포성이 멎었어. 성채를 넘겼다.','높이 쌓은 땅일수록 지킬 사람이 필요해.'],
    ['봉화 넷을 다 밝히려면 네 속성이 모두 있어야 해.','네 봉화가 모두 탔어. 멀리서도 보이겠네.','꺼진 봉화가 하나 남아 있었어.'],
    ['해협에는 유빙이 떠다녀. 물길을 쥐면 값은 커지지.','해협을 건넜구나. 이제 왕좌만 남았어.','물길을 건너기 직전이 가장 위험해.'],
    ['왕좌는 앞선 사람에게 나누라고 해. 마지막까지 모르는 거야.','새벽이 왔어. 군도는 다시 이어졌다.','왕좌 앞에서는 한 걸음이 길지.']
  ];
  const seconds={2:['도겸','길을 막겠다. 정면으로 와라.'],3:['세라','셋이 붙어야 바다가 시끄럽지. 시작하자고!']};
  const say=[
    {land:['여기, 첫 표지를 세울게.','물때가 좋아. 여기로 정했어.'],took:['이 길은 내가 이을게.','지도를 고쳐 그려야겠네.'],lost:['그 땅을 놓치다니.','표지가 뽑혔네. 기억해 둘게.'],
      held:['그 정도 파도로는 안 무너져.','재 봤던 대로야.'],failed:['물길이 막혔네.','다른 길을 찾아야겠어.'],near:['등대가 보여. 거의 다 왔어.','한 바퀴만 더 돌면 돼.'],
      mine:['첫 영지구나. 옆 땅까지 이어 봐.','좋은 자리를 골랐네.'],lap:['한 바퀴 돌았네. 발걸음이 좋아.','벌써 한 바퀴라니.'],worry:['너무 앞서가는데?','이대로면 따라잡을 수 없겠어.'],
      toll:['통행료는 물길을 고치는 데 쓸게.','이 길은 값이 나가.'],paid:['꽤 비싼 길이었어.','다음에는 돌아가야겠네.']},
    {land:['여기서부터 지킨다.','봉화를 세웠다.'],took:['이 자리는 내가 맡는다.','물러나라.'],lost:['…불이 꺼졌군.','되찾겠다.'],
      held:['넘지 못한다.','아직 타고 있다.'],failed:['단단하군.','다음에 뚫는다.'],near:['마지막 봉화만 남았다.','끝이 보인다.'],
      mine:['지킬 수 있겠나.','수비대를 남겨 둬라.'],lap:['한 바퀴. 나쁘지 않다.','쉬지 않는군.'],worry:['네 불이 너무 밝다.','여기서 막아야겠군.'],
      toll:['지나간 값이다.','성벽은 공짜가 아니다.'],paid:['받아 둬라.','…값을 치렀다.']},
    {land:['닻을 내려라! 여기가 좋겠어.','이 섬은 우리 함대가 접수한다!'],took:['깃발을 바꿔 달아!','항구째로 가져간다!'],lost:['허, 배짱 좋은데?','한 척 잃었군. 아직 많아!'],
      held:['그걸로 우리 배가 가라앉겠어?','하하, 다음 파도를 보내 봐!'],failed:['이런, 암초였나.','돛을 돌려! 다시 온다.'],near:['전 함대, 왕좌로!','승전보를 준비해 둬!'],
      mine:['작은 섬 하나로 시작하는 거지. 나도 그랬어.','오, 닻을 내렸군!'],lap:['항해가 순조롭네, 동료!','한 바퀴라니, 노 젓는 솜씨가 좋아.'],worry:['저 배를 세워! 너무 빨라!','네 창고가 우리 함대보다 크잖아?'],
      toll:['입항료 고마워!','금화 소리는 언제 들어도 좋군.'],paid:['크윽, 바가지야!','내 금고가 울고 있어.']}
  ];
  function script(game){
    const v=game?.newVoyage;if(!v||v.practice||!chapters[v.stage])return null;
    const pick=list=>list[(v.stage+v.level)%list.length],rivals=game.players.length-1;
    return {open:[[1,chapters[v.stage][0]],...(seconds[rivals]?[[rivals,seconds[rivals][1]]]:[])],win:[],lose:[],
      say:Array.from({length:rivals},(_,k)=>Object.fromEntries(Object.entries(say[k]).map(([kind,lines])=>[kind,pick(lines)])))};
  }
  // The closing word of a match: the rival that won it, or the first rival when the reader won.
  function closing(game,winner){
    const v=game.newVoyage,seat=winner>0?winner:1;
    if(winner===0)return {seat:1,line:chapters[v.stage][1]};
    return {seat,line:seat===1?chapters[v.stage][2]:seat===2?'여기까지다. 다시 와라.':'좋은 승부였어! 다음 항해에서 또 붙자고.'};
  }
  return {cast,chapters,script,closing,say};
})();
if(typeof module!=='undefined')module.exports=NewTalk;

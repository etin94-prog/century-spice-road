
'use strict';
const $=k=>document.getElementById(k);
const C=Cepter,colors=['#fa9c80','#85c9ff','#e3c367','#a9d6a4'],storage=typeof NewWorld!=='undefined'?'cept-new-match-'+C.edition:'cept-local-v1'+(C.edition==='ps2'?'':'-'+C.edition);
// Each edition rolls its own dice (cept-hud.css, "Edition dice").
document.documentElement.dataset.ceptEdition=C.edition;
if(C.edition==='revolt'){
  const rules=document.querySelectorAll('#matchRules p');
  rules[0].textContent='턴 시작에 마력을 받고 카드 한 장을 뽑습니다. 주문 한 장이나 크리처 비술 하나를 쓴 뒤 주사위를 굴립니다. 손패가 6장을 넘으면 턴이 끝날 때 버립니다.';
  rules[1].textContent='지나가지 않은 내 영지에도 명령할 수 있습니다. 소환하거나 명령한 크리처는 피로해집니다. 게이트에 멈추거나 한 주를 완주하면 내 크리처의 피로가 풀립니다.';
  document.querySelector('#matchRules').append(Object.assign(document.createElement('p'),{textContent:'동맹에서는 피로하지 않은 아군 영지에 명령할 수 있습니다. 팀당 에보 카드 2장까지 출전하며, 초과분은 기본 크리처로 교체됩니다.'}));
  rules[2].textContent='방향이 다른 게이트를 모두 지나면 한 주를 완주합니다. 총마력이 목표에 도달한 뒤 어느 게이트든 지나면 승리합니다.';
}
if(C.edition==='3ds'){
  const rules=document.querySelector('#matchRules');
  rules.append(Object.assign(document.createElement('p'),{textContent:'2대2 동맹전에서는 아군 영지의 레벨을 올리거나 크리처를 교체·이동할 수 있습니다. 아군 영지로는 침략할 수 없으며 아군 크리처로 적 영지를 침략할 때는 그 크리처의 주인이 장비를 고릅니다.'}));
}
if(C.edition==='ps1'&&new URLSearchParams(location.search).get('edition')==='saturn'){
  const hint=document.createElement('p');
  hint.id='editionRedirect';
  hint.textContent='이전 새턴 링크는 PS1 익스팬션으로 열립니다. 새턴 덱은 NEW 컬드셉트에서 사용할 수 있습니다.';
  $('editionChoice').closest('label').after(hint);
}
$('editionChoice').value=C.edition;$('editionChoice').onchange=e=>location.assign(location.pathname+'?edition='+e.target.value);
const labels={sacrificeCancel:'추가 비용 취소',endDetentionTurn:'투옥 · 턴 마치기',leaveFortune:'뽑지 않는다',fatePeekDone:'북 확인 완료',runeCard:'사용할 주문 효과',lemuresCard:'교환할 크리처',secretArt:'비술',secretLand:'대상 영지',secretPlayer:'대상 셉터',secretCancel:'선택 취소',circleCast:'마법진 주문',circleSkip:'주문 없이 계속',buyGem:'속성석 매수',sellGem:'속성석 매도',stealGem:'상대 보유분 매입',leaveGem:'거래 건너뛰기',switchKeep:'방향 유지',switchFlip:'방향 변경',towerAim:'사령탑 사용',towerTo:'목표 영지',towerCancel:'뒤로',wormDiscard:'파괴할 손패',suppressCard:'모두 제거할 주문',sacrifice:'추가 비용으로 버릴 카드',ability:'영지 능력',abilityPlayer:'대상 셉터',abilityLand:'대상 영지',teleTo:'이동할 영지',eraseDraw:'파괴할 북 위치',comboArea:'효과 적용 지역',totem:'토템을 바쳐 마력 획득',plagueArea:'독을 부여할 지역',fortuneDraw:'카드 종류 선택',route:'갈림길 선택',leaveTemple:'거래 종료',buySymbol:'호부 매수',sellSymbol:'호부 매도',liquidate:'호부 처분',targetPlayer:'대상 셉터',targetLand:'대상 영지',breakCard:'파괴할 카드',fizzle:'대상 없음',cast:'주문 사용',roll:'주사위 굴리기',direction:'이동 방향',summon:'크리처 소환',invade:'영지 침략',pay:'통행료 지불',level:'영지 레벨업',element:'속성 변경',exchange:'크리처 교체',transfer:'크리처 이동',pass:'행동 마치기',bare:'아이템 없이 전투',equip:'아이템 사용',continue:'전투 결과 확인',sell:'영지 처분',discard:'카드 버리기'};
const hints={detained:'다른 셉터의 짝수 주사위를 기다립니다.',runeHand:'비용 없이 효과를 사용할 손패의 단일 즉시 주문을 고르세요.',lemuresHand:'교환할 상대 크리처 카드를 고르세요.',secretTarget:'지도에서 비술을 적용할 영지를 누르세요.',spellCircle:'제시된 주문 중 한 장을 비용 없이 사용할 수 있습니다.',gemStore:'속성석을 거래하거나 이동을 계속하세요.',pathSwitch:'분기 스위치의 방향을 유지하거나 바꾸세요.',towerTarget:'지도에서 빈 영지나 침략할 적 영지를 누르세요.',towerDeploy:'하단 손패에서 사용할 크리처를 고르세요.',bookWorm:'북 웜으로 파괴할 상대 손패를 선택하세요.',squeeze:'파괴할 손패 한 장을 선택하세요. 그 셉터는 150G를 받습니다.',suppression:'대상 손패에서 제거할 주문을 선택하세요.',sacrifice:'추가 비용으로 버릴 카드를 선택하세요.',territoryTarget:'영지 능력의 대상을 선택하세요.',teleMove:'이동할 칸을 선택하세요.',mindseeker:'북 맨 위에서 몇 번째 카드를 파괴할지 선택하세요.',fortune:'북에서 뽑을 카드의 종류를 선택하세요.',fork:'지도에서 이동할 방향의 화살표를 누르세요.',temple:'지역과 속성을 골라 호부를 거래하거나 지나가세요.',spellTarget:'주문을 적용할 대상을 고르세요.',shatter:'선택한 셉터의 아이템이나 주문 한 장을 파괴하세요.',spell:'주문을 한 장 쓰거나 주사위를 굴리세요.',roll:'주문 효과가 준비됐습니다. 주사위를 굴리세요.',direction:'지도에서 출발할 방향의 화살표를 누르세요.',land:'도착한 칸의 행동 또는 영지 명령을 선택하세요.',attack:'침략자가 사용할 아이템을 고르세요.',defend:'방어자가 사용할 아이템을 고르세요.',result:'전투 결과를 확인하세요.',sell:'통행료를 충당할 영지를 선택하세요.',discard:'손패가 6장이 될 때까지 버릴 카드를 고르세요.'};
Object.assign(labels,C.spellActions);Object.assign(hints,C.spellHints);
if(C.edition==='revolt')hints.spell='주문이나 크리처 비술을 쓰거나 주사위를 굴리세요.';
labels.shrineChoice='성소 효과 선택';hints.shrineChoice='성소에서 받을 효과를 고르세요.';
let room=null,customBook=null,draft=[],draftEvos=[],s=null,pending=false,timer,focusCard=-1,inspect=-1;
// Who made the last move, and whether a computer's turn is played briefly (null: on in the expedition, off elsewhere).
let lastActor=-1,briefRivals=null,ceptRevealHands=false;
try{ceptRevealHands=localStorage.getItem('cept-reveal-hands')==='1';}catch{}
try{const kept=localStorage.getItem('cept-brief-rivals');if(kept==='1'||kept==='0')briefRivals=kept==='1';}catch{}
const briefWanted=()=>!!s&&!room&&(briefRivals??!!s.newVoyage);
// A computer's own moving about: its plate, its draw, its steps.
function briefOn(seat){return briefWanted()&&seat>=0&&C.isComputer(s,seat);}
// The pauses of a computer's turn. A turn that has come to the reader's land, and every battle, keeps the chosen
// pace, so what happens to the reader is never hurried past.
function briefTurn(seat=s?C.actor(s):-1){
  if(!briefOn(seat)||s.battle)return false;
  const tile=s.tiles[s.players[seat].pos];
  return !(['land','attack','defend','result'].includes(s.phase)&&tile&&tile.owner>=0&&tile.owner!==seat&&!C.isComputer(s,tile.owner));
}
// A battle between two computers is replayed at about half its length.
function briefBattle(){
  const b=s?.battle;if(!b||!briefWanted())return false;
  const attacker=b.attackerSeat??s.turn,defender=s.tiles[b.at]?.owner;
  return C.isComputer(s,attacker)&&(defender==null||defender<0||C.isComputer(s,defender));
}
labels.leaveShop='구매하지 않고 나가기';
hints.shop='이 상점에서 카드 한 장을 살 수 있습니다. 카드를 고르면 효과와 구매 후 잔액을 볼 수 있습니다.';
function el(tag,text,cls){const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;}
function btn(text,fn,cls){const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;}
function save(){
  if(pageQuery?.get('lab')==='1')return;
  if(room||s?.newVoyage?.practice)return;
  try{localStorage.setItem(storage,JSON.stringify(s));}
  catch{
    try{
      const {replay,...match}=s;localStorage.setItem(storage,JSON.stringify(match));
      $('notice').textContent='저장 공간이 부족해 대국만 저장했습니다. 리플레이는 결과 화면에서 파일로 저장할 수 있습니다.';
    }catch{$('notice').textContent='저장 공간을 사용할 수 없어 이번 대국은 현재 창에서만 진행됩니다.';}
  }
}
let obsoleteVoyage=null;
try{
  const raw=pageQuery?.get('lab')==='1'?null:localStorage.getItem(storage);
  if(raw){
    const saved=JSON.parse(raw),voyage=typeof NewWorld!=='undefined'&&NewWorld.sound(saved);
    // Legacy saves can omit edition. Never decode another edition's card IDs here.
    if(saved.edition!=null&&saved.edition!==C.edition)throw Error();
    if(saved.version!==1||![2,3,4].includes(saved.players?.length)||!Array.isArray(saved.tiles)||(saved.newVoyage&&!voyage))throw Error();
    if(voyage&&NewWorld.obsoleteChart(saved))obsoleteVoyage=saved.newVoyage;
    else if(C.board(saved)?.types.length===saved.tiles.length&&(saved.phase==='over'||C.choices(saved).length))s=saved;
    else throw Error();
  }
}catch{$('notice').textContent='저장한 대국을 읽을 수 없습니다.';}
function seats(){
  const count=+$('count').value,humans=$('humans'),prior=+humans.value||1;
  humans.replaceChildren();
  for(let i=1;i<=count;i++)humans.add(new Option(i+'명 · AI '+(count-i)+'명',i));
  humans.value=Math.min(prior,count);
  const alliance=$('alliance');
  for(const option of alliance.querySelectorAll('[value^="teams"]'))option.disabled=count!==4;
  if(count!==4&&alliance.value.startsWith('teams'))alliance.value='auto';
  updateSeatBooks();
}
const modernBookNames=C.edition==='3ds'?
  {intro:'지속성 영지 확장 북',fire:'설욕·이동 침략 북',stronghold:'수속성 방어·견제 북',handheldFourElements:'사속성 균형 북',handheldFusion:'지원·합체 북',handheldSwarm:'고블린·선제 북',handheldTerritory:'영지 수비·확장 북',
    handheldStarterFireEarth:'화·지 초기 북',handheldStarterWaterAir:'수·풍 초기 북',handheldStarterFireAir:'화·풍 초기 북',handheldStarterWaterEarth:'수·지 초기 북',
    ...Object.fromEntries(Cepter2012PlayerBooks.map(([group,name,source])=>['handheld-'+source,group+' · '+name]))}:
  {intro:'균형 북',fire:'공격 북',stronghold:'방어 북',...(C.edition==='revolt'?{revoltAliciaEntry:'알리시아 · 입단 시험',revoltGenSerious:'겐 · 진심',revoltYumaFellowship:'유마 · 동료',revoltYumaResolve:'유마 · 결의',revoltYumaBonds:'유마 · 유대',revoltSomniaSerenity:'솜니아 · 평온',revoltTenetBelief:'테넷 · 신념',revoltTenetPraise:'테넷 · 찬사',revoltAliciaFreedom:'알리시아 · 자유',revoltTenetPoverty:'테넷 · 빈곤',revoltGoliganServant:'골리건 · 시종',revoltZenethPower:'제네스 · 힘',revoltYumaLove:'유마 · 사랑',revoltHypnaPetrify:'히프나 · 석화',revoltMoriAnnoying:'모리 · 교란',revoltSomniaScripture:'솜니아 · 경전',revoltMoriCrazy:'모리 · 광기',revoltHypnaBewitch:'히프나 · 현혹',revoltTerrormireFireClaw:'테러마이어 · 화염 발톱',revoltGoliganSuppression:'골리건 · 제압',revoltTerrormireFireStorm:'테러마이어 · 화염 폭풍',revoltMemenLame:'메멘 · 시시한 속임수',revoltZenethInvasion:'제네스 · 침략',revoltKranissResurrection:'크라니스 · 부활'}:{}),...(C.edition==='begins'?{beginsArtAssault:'금술 침략 북',beginsTidalGuard:'수·지 수비 북',beginsStarterFireEarth:'카무르 · 화·지 초기 북',beginsStarterWaterAir:'카무르 · 수·풍 초기 북',beginsVeramiSeaWind:'베라미 · 바다에 부는 바람',beginsIsharaFirst:'이샤라 · 선착',beginsGanzBeast:'간츠 · 야수의 힘',beginsGanzInstinct:'간츠 · 야생의 본능',beginsGanzGiantBeasts:'간츠 · 거대 야수의 습격',beginsTindalosFreeWind:'틴달로스 · 자유롭게 부는 바람',beginsNajaranMistral:'나자란 · 미스트랄 비긴즈',beginsPopoloDragon:'포포로 · 강한 드래곤',beginsSteamdrillPierce:'스팀드릴 · 삼중 관통',
    ...Object.fromEntries(CepterBeginsPlayerBooks.map(([author,name,source])=>['begins-'+source,author+' · '+name]))}:{}),...(C.edition==='saga'?{sagaStarterWater:'수·풍 초기 북',sagaStarterFire:'화·지 초기 북',sagaRilaraPlunder:'리라라 · 약탈',sagaRilaraRobbery:'리라라 · 습격',
    sagaGottliebKill:'고틀리프 · 섬멸',sagaGottliebSlaves:'고틀리프 · 포로',
    sagaBorivalFire:'보리발 · 화염',sagaZenethDragon:'제네스 · 용의 눈',
    sagaTicomunKill:'티코문 · 처단',sagaTicomunChallenge:'티코문 · 결투',sagaRilaraExploit:'리라라 · 강탈',sagaBorivalHellFire:'보리발 · 지옥불',sagaRilaraConspire:'리라라 · 모략',sagaRilaraFierce:'리라라 · 맹공',sagaKoenigStar:'쾨니히 · STAR',sagaTraderMoney:'상인 · MONEY!',sagaGuilderTwins:'길더와 루블 · 쌍둥이',sagaImmediate:'즉시·연속 주문 북',sagaAffinity:'화·지 조건 주문 북',
    ...Object.fromEntries(CepterSagaPlayerBooks.map(([author,name,source,,variant])=>['saga-'+source+variant,author+' · '+name]))}:{})};
if(C.edition==='revolt')for(const [character,name,source] of CepterRevoltBookArchive){
  const id='revolt-'+source;
  if(C.presets[id])modernBookNames[id]=character+' · '+name;
}
const classicBookNames={legacyControl:'이동·마력 제어 북',legacyFusion:'배틀 기어 합체 북',legacyGear:'전투 장비 북',legacyGuard:'크리처 방어 북',legacyCourt:'화·지 전투 지원 북',legacyEvolution:'반사·변신 북',legacyTides:'수 영지 공략 북',legacyShape:'변신 전술 북',legacyMachines:'초기판 기어 합체 북',legacyCurses:'석화·저주 전술 북',legacyWorkshop:'장비 제련 전술 북',legacyFireTribute:'화 속성 마력 전술 북',legacyEarthDefense:'지 속성 방어·성장 북',legacySiege:'영지 공성 전술 북'};
function addOpeningBookOptions(select){
  select.add(new Option('방장과 같은 북','host'));
  for(const [key,template] of Object.entries(C.presets)){
    if(C.validBook(template))select.add(new Option(C.presets.stronghold?modernBookNames[key]:key==='intro'?'기본 북':key==='fire'?'화·지 북':classicBookNames[key]||key,key));
  }
  if(customBook)select.add(new Option('이 기기의 저장 북','custom'));
}
const openingBook=key=>key==='custom'?customBook:C.presets[key];
function updateSeatBooks(){
  const fields=$('localSeatBookFields'),previous=[...fields.querySelectorAll('select')].map(select=>select.value);
  const humans=+$('humans').value;
  $('localSeatBooks').hidden=humans<2;
  fields.replaceChildren();
  for(let seat=1;seat<humans;seat++){
    const label=el('label',(seat+1)+'번 좌석'),select=el('select');
    addOpeningBookOptions(select);select.value=previous[seat-1]||'host';
    label.append(select);fields.append(label);
  }
}
let seenMove=0,activeWalk=null;
function resetScroll(){document.querySelector('main').scrollTop=0;window.scrollTo(0,0);}
function setMatchChrome(active){
  const screenButtons=['full','wide','setup'].map($);
  (active?$('matchScreenControls'):$('lobbyScreenControls')).append(...screenButtons);
  const sound=$('openSound');
  (active?$('matchSound'):$('lobbyScreenControls')).append(sound);
  sound.textContent=active?'♪':'소리';
  sound.setAttribute('aria-label','소리');
  $('siteHeader').hidden=active;
  $('libraryHome').hidden=active;
  $('matchMenu').open=false;
}
function setupMatchInfo(){
  const menu=$('matchMenu'),dialog=$('matchInfo'),body=$('matchInfoBody');
  for(const button of menu.querySelectorAll('[data-match-info]')){
    button.onclick=()=>{
      const panel=$(button.dataset.matchInfo),previous=panel.parentElement,wasOpen=panel.open;
      $('matchInfoTitle').textContent=panel.querySelector('summary').textContent;
      menu.open=false;panel.open=true;body.append(panel);
      dialog.addEventListener('close',()=>{
        previous.append(panel);panel.open=wasOpen;menu.querySelector('summary').focus();
      },{once:true});
      dialog.showModal();
    };
  }
  $('closeMatchInfo').onclick=()=>dialog.close();
}
setupMatchInfo();
// The action menu opens beside the active cepter. The choice to fold it lasts for the current decision.
const actionMenu=$('buttons').closest('aside'),actionToggle=$('matchActionsToggle');
const handPeek=el('div',null,'hand-peek');handPeek.id='handPeek';handPeek.setAttribute('aria-label','손패 미리보기');
$('mapViewport').append(handPeek);
// The open hand has its own way out.
const handClose=btn('✕',()=>{handPanel.open=false;});handClose.id='handClose';handClose.setAttribute('aria-label','손패 닫기');
$('handSeatInfo').before(handClose);
let menuState={game:null,key:'',open:false};
// Commands a cepter gives a land, read from the map: the lands that can take one glow, a tap on one lists its
// commands, and a creature's move is aimed by tapping where it should go.
const territoryKinds=['level','element','exchange','transfer','ability','totem'];
let landCommands=new Map(),landMoves=new Map(),moveSource=-1;
// Letters for the forts or gates of the board, lit once the cepter has passed them this lap.
function checkpointSymbol(name){
  return /북/.test(name)?'N':/남/.test(name)?'S':/동/.test(name)?'E':/서/.test(name)?'W':/해/.test(name)?'☀':/달/.test(name)?'☾':/별/.test(name)?'★':/산/.test(name)?'▲':'◆';
}
function checkpointMarks(seat){
  const m=C.board(s),points=m.checkpoints||m.forts||[];
  if(!points.length)return null;
  const row=el('span',null,'seat-forts'),p=s.players[seat];
  const letter=at=>checkpointSymbol(m.gateNames?.[m.gates?.[at]]||s.tiles[at]?.type||'');
  for(const at of points){const mark=el('i',letter(at));if(p.flags.includes(at))mark.className='on';row.append(mark);}
  row.setAttribute('aria-label','요새 '+p.flags.filter(at=>points.includes(at)).length+'/'+points.length);
  return row;
}
function setActionMenu(open){
  menuState.open=open;
  actionToggle.setAttribute('aria-expanded',String(open));
  actionToggle.setAttribute('aria-label',open?'행동 메뉴 접기':'행동 메뉴 열기');
  focusMapTile(cameraTile);
}
actionToggle.onclick=()=>setActionMenu(actionToggle.getAttribute('aria-expanded')!=='true');
function lobby(){
  if(room){leaveRoom();return;}
  cancelMapEffect();stopWalk();
  // Leaving a table ends what was still being shown on it. (The page's first lobby has no table yet.)
  if(!$('game').hidden){
    clearReading();cancelSpin?.();
    for(const node of document.querySelectorAll('.draw-show,.match-intro,.turn-cue'))node.remove();
    document.querySelector('.battle-stage')?.battleFx?.stop();
  }
  clearTimeout(timer);$('lobby').hidden=false;$('game').hidden=true;keepAwake();$('setup').hidden=true;setMatchChrome(false);
  $('resume').hidden=!s;$('resume').textContent=s?.phase==='over'?'저장한 대국 결과':'저장한 대국 계속';
  resetScroll();
}
function handoff(){return !room&&s.phase!=='over'&&!C.isComputer(s,C.actor(s))&&s.players.filter(p=>!p.ai).length>1;}
function enter(){
  // A served page first fetches what the match will show (cept-preload.js), then comes back here.
  if(!room?.pad&&typeof prepareMatch==='function'&&prepareMatch(s,enter))return;
  if(!room&&s.ps2Story?.opening&&s.phase!=='over'){
    delete s.deadlineAt;
    ps2Scene(s,'opening',()=>{s.ps2Story.opening=false;save();enter();});return;
  }
  seenActionSound=s.actionSound?.sequence||0;cancelMapEffect();seenMapEffect=s.mapEffect?.sequence||0;stopWalk();
  seenMove=s.lastMove?.sequence||0;pending=handoff();focusCard=inspect=-1;
  if(!room?.pad&&typeof CepterBattleFx!=='undefined')CepterBattleFx.preload();
  $('lobby').hidden=true;$('game').hidden=false;keepAwake();$('setup').hidden=false;setMatchChrome(true);
  if(room){$('setup').textContent='나가기';$('setup').setAttribute('aria-label','대국에서 나가기');}
  if(!room&&!pending&&C.armClock(s))save();
  render();resetScroll();
}
function matchOptions(){
  return {inputSeconds:+$('inputLimit').value,suddenDeath:$('suddenDeath').checked,recordReplay:true};
}
const roundLimit=$('roundLimit'),suddenDeathField=$('suddenDeath');
if(C.edition==='begins'){
  roundLimit.add(new Option('25','25'),[...roundLimit.options].find(option=>+option.value===30));
  suddenDeathField.closest('label').lastChild.textContent=' 서든데스 · 목표 절반 도달 후 마력 고갈 시 종료';
}else{
  roundLimit.addEventListener('change',()=>{suddenDeathField.disabled=+roundLimit.value===0;});
  suddenDeathField.disabled=true;
}
$('count').onchange=seats;$('setup').onclick=lobby;$('resume').onclick=enter;
$('humans').addEventListener('change',updateSeatBooks);
$('localSeatBooks').addEventListener('toggle',()=>{if($('localSeatBooks').open)updateSeatBooks();});
// The player's cepter goes by the name the player gave it, in place of "셉터 1", in local matches and the story.
const cepterNameKey='cept-cepter-name';
function cepterName(){try{return (localStorage.getItem(cepterNameKey)||'').trim().slice(0,12);}catch{return '';}}
function applyCepterName(game){
  const name=cepterName(),p=game?.players?.[0];
  if(name&&p&&!p.ai&&/^셉터 1$/.test(p.name))p.name=name;
  return game;
}
{
  const field=el('label','셉터 이름'),input=el('input');
  input.id='cepterName';input.type='text';input.maxLength=12;input.placeholder='셉터 1';input.autocomplete='nickname';input.value=cepterName();
  input.onchange=()=>{try{const v=input.value.trim();if(v)localStorage.setItem(cepterNameKey,v);else localStorage.removeItem(cepterNameKey);}catch{}};
  field.append(input);
  const anchor=$('count')?.closest('label');
  if(anchor)anchor.before(field);
}
// Rules can be kept under a name and brought back, as the original keeps rule presets (checklist CHK-019).
const rulePresetKey='cept-rule-presets-v1'+(C.edition==='ps2'?'':'-'+C.edition);
const ruleFields=['count','humans','target','mapChoice','alliance','roundLimit','inputLimit','suddenDeath','tierChoice','aiChoice'];
function rulePresets(){try{const list=JSON.parse(localStorage.getItem(rulePresetKey)||'[]');return Array.isArray(list)?list.filter(item=>item&&typeof item==='object'&&typeof item.name==='string'):[];}catch{return [];}}
function paintRulePresets(){
  const box=$('rulePresets');if(!box)return;
  const list=rulePresets(),pick=el('select');pick.id='rulePresetChoice';pick.setAttribute('aria-label','저장한 규칙');
  pick.add(new Option(list.length?'저장한 규칙 '+list.length+'개':'저장한 규칙 없음',''));
  for(const preset of list)pick.add(new Option(preset.name,preset.name));
  pick.disabled=!list.length;
  pick.onchange=()=>{
    const preset=rulePresets().find(item=>item.name===pick.value);if(!preset)return;
    for(const id of ruleFields){const field=$(id);if(!field||!(id in preset.values))continue;
      if(field.type==='checkbox')field.checked=!!preset.values[id];
      else if([...(field.options||[])].some(option=>option.value===String(preset.values[id]))||field.tagName==='INPUT')field.value=preset.values[id];
      field.dispatchEvent(new Event('change',{bubbles:true}));}
    $('notice').textContent='「'+preset.name+'」 규칙을 불러왔습니다.';
  };
  const save=btn('지금 규칙 저장',()=>{
    const name=(prompt('규칙 이름','규칙 '+(rulePresets().length+1))||'').trim().slice(0,30);if(!name)return;
    const values={};for(const id of ruleFields){const field=$(id);if(field)values[id]=field.type==='checkbox'?field.checked:field.value;}
    const kept=rulePresets().filter(item=>item.name!==name);kept.unshift({name,values});
    try{localStorage.setItem(rulePresetKey,JSON.stringify(kept.slice(0,12)));$('notice').textContent='「'+name+'」 규칙을 저장했습니다.';}
    catch{$('notice').textContent='규칙을 저장할 공간이 없습니다.';}
    paintRulePresets();
  });
  box.replaceChildren(pick,save);
}
{
  const box=el('div',null,'rule-presets');box.id='rulePresets';
  $('roundLimit')?.closest('label')?.after(box);paintRulePresets();
  if(C.edition==='revolt'){
    const picker=$('mapChoice'),hint=el('small',null,'pace-hint');
    hint.setAttribute('aria-live','polite');
    picker.closest('label').append(hint);
    const describe=()=>{
      const map=C.maps[picker.value];
      hint.hidden=!['revolt-33','revolt-34'].includes(picker.value)||!map;
      hint.textContent=hint.hidden?'':'이 게임의 변형 지도 · 속성별 '+map.types.filter(t=>t===0).length+'칸 · 전송진 '+map.types.filter(t=>t==='전송진').length+'곳';
    };
    $('config').addEventListener('change',describe);
    describe();
  }
  // How long matches between computers run on this edition's maps, measured by simulation (checklist CHK-154).
  const pace={ps2:'AI 대국 기준 목표 도달은 보통 33~37라운드',dc:'AI 대국 기준 목표 도달은 보통 38라운드 안팎',ps1:'AI 대국은 40라운드 제한에 자주 닿습니다',saga:'목표 마력 승리를 노리면 60라운드나 제한 없음을 권장합니다.'}[C.edition];
  if(pace){
    const hint=el('small',pace,'pace-hint');
    roundLimit.closest('label').append(hint);
    if(C.edition==='saga'){
      const updatePace=()=>{
        hint.textContent=+roundLimit.value>0&&+roundLimit.value<=40
          ?'제한에 닿으면 총마력 순위로 결정됩니다. 목표 달성 후 귀환할 시간을 확보하려면 60라운드를 권장합니다.'
          :'목표 총마력에 도달하면 성으로 돌아오세요.';
      };
      $('config').addEventListener('change',updatePace);
      updatePace();
    }
  }
}
$('config').onsubmit=e=>{
  e.preventDefault();
  if(s&&s.phase!=='over'&&!confirm('진행 중인 대국을 새 대국으로 바꿀까요?'))return;
  const settings=CepterLocalSetup.preferences();
  try{
    const book=settings.practice||chosenBook();
    const cpu=settings.profile?.book||($('tierChoice').value==='same'&&!storyCastSelected()?book:chosenAiBook());
    const game=C.start(+$('count').value,+$('humans').value,+$('target').value,$('mapChoice').value,book,cpu,
      settings.profile?Math.max(1,selectedAiLevel()):selectedAiLevel(),$('alliance').value,+$('roundLimit').value);
    [...$('localSeatBookFields').querySelectorAll('select')].forEach((select,i)=>{
      const seatBook=openingBook(select.value);if(seatBook)C.setOpeningBook(game,i+1,seatBook);
    });
    CepterLocalSetup.apply(game,settings);C.configureMatch(game,matchOptions());s=game;applyCepterName(s);
  }catch(error){$('notice').textContent=error.message;return;}
  $('notice').textContent='';
  save();enter();
};
const handPanel=$('handPanel');
// The large hand opens only when asked for and goes down with every decision; it is not kept open for the next match.
try{localStorage.removeItem('cept-hand-open');}catch{}
// The battle stage keeps clear of the dock, whatever the dock holds at the moment.
if(typeof ResizeObserver!=='undefined')new ResizeObserver(([entry])=>{
  const atlas=document.querySelector('.atlas');
  if(atlas?.classList.contains('in-battle'))atlas.style.setProperty('--battle-bar',(entry.target.offsetHeight?entry.target.offsetHeight+4:8)+'px');
}).observe(document.querySelector('aside.match-actions'));
handPanel.addEventListener('toggle',()=>{
  $('seats').querySelector('[aria-controls=handPanel]')?.setAttribute('aria-expanded',String(handPanel.open));
  if(!handPanel.open&&$('detail').classList.contains('card-popup'))closeCardPopup();
  if(s&&!s.battle&&!$('game').hidden)focusMapTile(cameraTile);
});
$('hand').addEventListener('scroll',()=>placeCardPopup(),{passive:true});
seats();lobby();
// Whatever lies open over the board goes away before a decision is carried out, so its effect is seen on a clear
// board. Says whether a sheet or a hand was open; the small action menu simply goes with the press.
let aimHeld=-1;
function clearTable(){
  const game=$('game');let open=false;
  if(!s?.battle){
    if(handPanel.open){handPanel.open=false;open=true;}
    if(inspect>=0){
      // The camera stays on the land aimed at until the effect there is over.
      if($('map').classList.contains('picking'))aimHeld=inspect;
      inspect=-1;open=true;
    }
    game.classList.add('deciding');
  }
  if($('detail').classList.contains('card-popup')&&$('detail').childElementCount){closeCardPopup();open=true;}
  for(const sheet of document.querySelectorAll('#cardDialog[open],#seatDialog[open]')){sheet.close();open=true;}
  return open;
}
let settling=false;
// `closed` says that a sheet was closed by this very decision.
function act(a,closed=false){
  if(settling)return;
  const game=s,at=[s.phase,s.turn,s.round,room?.revision].join(),open=clearTable()||closed;
  const run=()=>{
    settling=false;
    // The clock or another device may have moved the match on meanwhile.
    if(s!==game||[s.phase,s.turn,s.round,room?.revision].join()!==at){render();return;}
    if(room){roomAction(a);if(!room.busy)$('game').classList.remove('deciding');return;}
    if(localAction(a,false)===false){aimHeld=-1;render();}
  };
  // One beat for the eye: what was open is gone first, then the decision plays.
  if(!open||calmMotion()){run();return;}
  settling=true;setTimeout(run,fastPlay?90:170);
}
const lastTactic=new WeakMap();
function publicTactic(action,seat){
  const [kind,x,y]=action,p=s.players[seat],here=s.towerAt??p.pos;
  if(kind==='level'){
    const t=s.tiles[x],up={...t,level:y};
    return (x+1)+'번 강화 · 통행료 '+C.toll(s,t)+' → '+C.toll(s,up)+'G';
  }
  if(kind==='summon')return (here+1)+'번 소환 · 빈 땅 확보 시도';
  if(kind==='invade')return (here+1)+'번 침략 · 상대 영지에 도전';
  if(kind==='route'||kind==='direction'){
    const reach=C.routePreview(s,action);
    return (reach.at+1)+'번 방향 · '+(reach.phase==='fork'?'다음 분기':reach.toll?'통행료 예상 '+reach.toll+'G':'예상 통행료 없음');
  }
  return '';
}
function localAction(a,timedOut){
  const before=C.actor(s),reading=C.isComputer(s,before)?s.players.find(p=>!p.ai):null,card=reading?.hand[focusCard];
  lastActor=before;
  const track=s.newVoyage&&!s.battle,started=track?performance.now():0;
  const tactic=!timedOut&&C.isComputer(s,before)?publicTactic(a,before):'';
  if(!(timedOut?C.expire(s):C.play(s,a)))return false;
  if(tactic)lastTactic.set(s,s.players[before].name+' · '+tactic);
  if(track&&s.battle){window.ceptBattleTiming?.begin(s,started);window.ceptBattleTiming?.mark('rulesReady');}
  if(timedOut)document.querySelector('#turnPicker[open]')?.close();
  pending=before!==C.actor(s)&&handoff();inspect=-1;
  if(before!==C.actor(s))focusCard=-1;
  if(pending)delete s.deadlineAt;
  if(pending||card==null||reading.hand[focusCard]!==card)focusCard=-1;
  save();render();
  return true;
}
// A computer's move. A choice that cannot be made or is refused gives way to a plain legal one, so the table goes on.
function computerMove(){
  if(document.hidden){document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('game').hidden)render();},{once:true});return;}
  const game=s;let choice=null;
  try{choice=C.ai(s);}catch(error){reportFault(error);}
  if(choice&&localAction(choice,false)!==false||s!==game)return;
  const plain=['roll','bare','pass','pay','leaveShop','leaveTemple','leaveFortune','continue','fizzle','towerCancel','switchKeep','leaveGem','circleSkip','endTurn'];
  const legal=C.choices(s),order=a=>{const k=plain.indexOf(a[0]);return k<0?plain.length:k;};
  for(const a of legal.slice().sort((x,y)=>order(x)-order(y)))if(localAction(a,false)!==false)return;
  showFault();
}
function reportFault(error){console.error(error);if(typeof reportError==='function')reportError(error);}
// Something went wrong while the table was being drawn: the match itself is kept, and the player is told what to do.
function showFault(){
  if(document.querySelector('.match-fault'))return;
  const box=el('div',null,'match-fault');box.setAttribute('role','alert');
  box.append(el('p','화면을 그리는 중 문제가 생겼습니다. 대국은 저장되어 있습니다.'),
    btn('다시 그리기',()=>{box.remove();faults=0;cancelMapEffect();stopWalk();$('game').inert=false;render();},'primary'),
    btn('새로 열기',()=>{if(s?.newVoyage&&!room)location.assign(location.pathname+'?mode=new&edition='+encodeURIComponent(C.edition)+'&resume=1');else location.reload();}));
  document.body.append(box);
}
let faults=0;
// Where the keyboard stood, so a redraw that replaces the control does not send it back to the top of the page.
let keyboardAt=null;
const placeName=node=>{
  if(!node?.closest)return null;
  if(node.classList.contains('tile'))return ['tile',[...$('map').children].indexOf(node)];
  for(const name of ['action','open','hudSeat','command','pick'])if(node.dataset[name])return [name,node.dataset[name]];
  return node.id?['id',node.id]:null;
};
document.addEventListener('focusin',e=>{
  if(!e.target.closest?.('#game'))return;
  let seen=false;try{seen=e.target.matches(':focus-visible');}catch{/* An old browser: the keyboard is not followed. */}
  keyboardAt=seen?placeName(e.target)||['other','']:null;
});
function restoreFocus(){
  if(!keyboardAt||document.activeElement&&document.activeElement!==document.body||$('game').inert)return;
  const [kind,value]=keyboardAt,attr=kind.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());
  let node=kind==='tile'?$('map').children[value]:kind==='id'?$(value):kind==='other'?null:[...$('game').querySelectorAll('[data-'+attr+']')].find(n=>n.dataset[kind]===value);
  const ready=n=>n&&!n.hidden&&!n.disabled&&n.offsetWidth&&getComputedStyle(n).visibility!=='hidden';
  if(!ready(node))node=ready(mapRoll)?mapRoll:[...$('buttons').querySelectorAll('button,select')].find(ready);
  if(ready(node))node.focus({preventScroll:true});
}
const inputClock=el('span',null,'input-clock');
inputClock.hidden=true;$('round').after(inputClock);
function tickInputClock(){
  const deadline=s?.deadlineAt,active=deadline&&!$('game').hidden&&!pending&&s.phase!=='over';
  inputClock.hidden=!active;
  if(!active)return;
  const left=Math.max(0,Math.min(s.inputSeconds||Infinity,Math.ceil((deadline-Date.now()-(room?.clockOffset||0))/1000)));
  inputClock.textContent=left?'입력 '+left+'초':'시간 초과';
  inputClock.classList.toggle('urgent',left<=5);
  if(!left&&!room)localAction(null,true);
}
setInterval(tickInputClock,250);
function selectedAiLevel(){return $('tierChoice').value==='same'?0:Number($('tierChoice').value)+1;}
function tierBooks(){
  if(C.presets.stronghold){
    // 3DS defaults use 6,048 holdout matches with rotated duel and alliance seats.
    // Begins uses 9,216 seeded four-seat matches. Revolt uses 27,648 across both deck roles.
    const order=C.edition==='3ds'?['intro','handheldStarterFireEarth','handheldStarterWaterAir']:C.edition==='begins'?['beginsStarterFireEarth','beginsGanzBeast','beginsGanzGiantBeasts']:
      C.edition==='revolt'?['revoltZenethPower','revoltYumaFellowship','revoltAliciaFreedom']:C.edition==='saga'&&C.presets.sagaAffinity&&C.presets.sagaImmediate?
      ['intro','sagaImmediate','sagaAffinity']:['intro','fire','stronghold'];
    const level=Number($('tierChoice').value),preferred=order[level];
    const key=C.presets[preferred]?preferred:'intro';
    const playerOrder=C.edition==='begins'?['beginsStarterWaterAir','beginsIsharaFirst','intro']:
      C.edition==='revolt'?['stronghold','fire','intro']:[];
    const playerKey=playerOrder[level]||'intro';
    return {name:modernBookNames[key],deck:C.presets[key],practice:true,
      player:{name:modernBookNames[playerKey],deck:C.presets[playerKey],practice:true}};
  }
  if(C.edition!=='ps2'){
    const player={name:'화·지 기반 북',deck:C.presets.fire,practice:true};
    return {name:'수·풍 기반 북',deck:C.presets.intro,practice:true,player};
  }
  const tier=CepterTierBooks[Number($('tierChoice').value)||0];
  if(typeof sourceBook!=='function')return tier;
  const find=b=>adaptedBooks.find(v=>v.name===b.name)||b;
  return {...tier,...find(tier),player:find(tier.player)};
}
function storyCastSelected(){return $('count').value==='4'&&!!C.storyAlliances[$('mapChoice').value]&&($('alliance').value==='teams'||$('alliance').value==='auto'&&$('target').value==='0')&&$('aiChoice').value==='tier'&&$('tierChoice').value!=='same';}
function chosenAiBook(){if(storyCastSelected())return $('mapChoice').value==='ps2-14'&&$('storyAlly').value==='leo'?'story-leo':'story';return $('tierChoice').value==='same'?chosenBook():(sourceBook($('aiChoice'))||tierBooks()).deck;}
function chosenBook(){if(/^(source|combo)-/.test($('bookChoice').value))return sourceBook($('bookChoice')).deck;if($('bookChoice').value==='recommend')return tierBooks().player.deck;return $('bookChoice').value==='custom'?customBook:C.presets[$('bookChoice').value];}
const bookKey='cept-book-v1'+(C.edition==='ps2'?'':'-'+C.edition);
let legacyBook=null;
try{
  const data=JSON.parse(localStorage.getItem(bookKey));
  if(C.validBook(data)){customBook=data;$('bookChoice').lastElementChild.disabled=false;}
  else if(C.validLegacyBook(data))legacyBook=data;
}catch{}
$('bookHelp').textContent='카드를 합계 '+C.bookSize+'장, 종류별 최대 4장까지 담으세요.'+(['begins','ps2'].includes(C.edition)?' E 등급은 같은 카드 한 장까지 담을 수 있습니다.':'');
const cardElements=c=>c.elements?.map(e=>C.elements[e]).join('·')||C.elements[c.element]||'무';
const catalogTypes={dual:'복합 속성',neutral:'무속성',fire:'화속성',water:'수속성',earth:'지속성',air:'풍속성',weapon:'무기',armor:'방어구',scroll:'두루마리',tool:'도구',sflash:'단일 즉시 주문',mflash:'복수 즉시 주문',senchant:'단일 지속 주문',menchant:'복수 지속 주문'};
function showCatalogCard(c,id){
  const entry=c.catalog;
  $('catalogName').textContent=entry&&entry.name!==c.name?c.name+' · '+entry.name:c.name;
  $('catalogArt').replaceChildren(cardSeal(id));
  $('catalogStats').textContent=entry?[c.elements?cardElements(c)+' 속성':entry.timing||catalogTypes[entry.category]||entry.category,entry.rarity,entry.stats].join(' · '):c.cost+'G';
  const ability=localAbility(c)||entry?.ability||stats(c);
  $('catalogAbility').textContent=c.catalogOnly?'도감 전용 · '+ability:ability;
  if(entry){
    const terms={R:'화 영지',B:'수 영지',G:'지 영지',Y:'풍 영지','+[]':'손패 1장',Fire:'화',Water:'수',Earth:'지',Air:'풍',Weapon:'무기',Armor:'방어구',Scroll:'두루마리',Tool:'도구'};
    const describe=v=>v.split(',').filter(Boolean).map(x=>terms[x]||x).join(' · ');
    const limits=[entry.additionalCost&&'소환 조건 '+describe(entry.additionalCost),entry.placement&&'배치 제한 '+describe(entry.placement),entry.equipment&&'장비 제한 '+describe(entry.equipment)].filter(Boolean);
    $('catalogStats').textContent=['No. '+entry.number,$('catalogStats').textContent,...limits].join(' · ');
  }
  if(entry?.source)$('catalogAbility').append(' · ',sourceLink(entry.source,'판본 원문'));
  $('cardDialog').showModal();
}
$('closeCard').onclick=()=>$('cardDialog').close();
function tallyBook(){
  const total=draft.reduce((a,b)=>a+b,0)+draftEvos.length;
  $('bookCount').textContent=total+' / '+C.bookSize+'장';
  // In the PS2 story the book is made of the cards the player owns; copies beyond them are counted out.
  const short=lockedCard.collection()?draft.reduce((sum,count,id)=>{const owned=count?ownedCopies(C.cards[id]):0;return sum+Math.max(0,count-(owned??count));},0):0;
  if(short)$('bookCount').textContent+=' · 스토리 보유보다 '+short+'장 많음';$('storeBook').disabled=total!==C.bookSize||draft.some((count,id)=>count>C.copyLimit(C.cards[id]));
}
const cardsPerPage=24;
let bookPage=0;
// The story collection: how many of a card the player owns in the PS2 story.
function ownedCopies(c){
  const profile=typeof storyProfile==='function'?storyProfile():null;
  if(!profile)return null;
  const key=C.combo.key(c);return (profile.cards?.[key]||0)+(profile.extra?.includes(key)?1:0);
}
// As in the original catalog, a PS2 cepter with a story collection sees a card only once it has one:
// the others are blank numbered slots that cannot be put in a book.
function lockedCard(c){
  if(!lockedCard.collection()||!c?.catalog||c.unlisted||c.generatedOnly)return false;
  return !ownedCopies(c);
}
lockedCard.collection=()=>typeof storyProfile==='function'&&!!storyProfile()?.starterSaved;
const rarityOrder={N:0,S:1,R:2,E:3};
const bookSorts={number:null,st:(a,b)=>(b.st??-1)-(a.st??-1),hp:(a,b)=>(b.hp??-1)-(a.hp??-1),cost:(a,b)=>(a.cost??0)-(b.cost??0),
  rarity:(a,b)=>(rarityOrder[b.catalog?.rarity]??-1)-(rarityOrder[a.catalog?.rarity]??-1)};
{
  const sort=el('select');sort.id='cardSort';sort.setAttribute('aria-label','정렬');
  for(const [value,label] of [['number','번호순'],['st','ST 높은 순'],['hp','HP 높은 순'],['cost','코스트 낮은 순'],['rarity','희귀도 높은 순']])sort.add(new Option(label,value));
  const field=el('label','정렬');field.append(sort);$('cardScope')?.closest('label')?.after(field);
  sort.onchange=()=>filterBook();
  if(C.edition==='ps2')$('cardScope')?.add(new Option('스토리 보유 카드','owned'));
}
function filterBook(page=0){
  const query=$('cardSearch').value.trim().toLowerCase(),scope=$('cardScope').value,kind=$('cardKind').value;
  const matches=[];
  C.cards.forEach((c,id)=>{
    if(c.unlisted||scope==='deck'&&!draft[id]||scope==='owned'&&!ownedCopies(c))return;
    if((scope==='original'&&!c.catalog)||(scope==='usable'&&(c.catalogOnly||c.generatedOnly))||(kind&&kind!==c.kind))return;
    // A blank slot is not found by its name.
    if(query&&(lockedCard(c)||![c.name,c.catalog?.name,c.catalog?.path].some(v=>v?.toLowerCase().includes(query))))return;
    matches.push(id);
  });
  const order=bookSorts[$('cardSort')?.value];
  // Blank slots keep their catalog order after the cards that are known.
  if(order)matches.sort((a,b)=>lockedCard(C.cards[a])-lockedCard(C.cards[b])||(lockedCard(C.cards[a])?0:order(C.cards[a],C.cards[b]))||a-b);
  bookPage=Math.max(0,Math.min(page,Math.ceil(matches.length/cardsPerPage)-1));
  const offset=bookPage*cardsPerPage;
  const rows=matches.slice(offset,offset+cardsPerPage).map(id=>{
    const c=C.cards[id];
    if(lockedCard(c)){
      const row=el('div',null,'catalog-entry catalog-locked'),slot=el('div',null,'catalog-open');
      slot.append(el('span','?','catalog-mark'),el('span','???','catalog-name'));slot.setAttribute('aria-label','No. '+c.catalog.number+' 미획득 카드');
      slot.append(el('small','No. '+c.catalog.number+' · 미획득','catalog-facts'));
      row.append(slot);
      // A book from before the collection rule may still hold it: it can only be taken out.
      if(draft[id]){
        const input=el('select');input.setAttribute('aria-label','No. '+c.catalog.number+' 수량');
        input.add(new Option('0장',0));const prior=new Option(draft[id]+'장 · 미보유',draft[id]);prior.disabled=true;input.add(prior);
        input.value=draft[id];input.onchange=()=>{draft[id]=+input.value;tallyBook();filterBook(bookPage);};row.append(input);
      }
      return row;
    }
    const row=el('div',null,'catalog-entry'),open=btn('',()=>showCatalogCard(c,id),'catalog-open');open.append(el('span',c.name,'catalog-name'));open.setAttribute('aria-label',c.name);
    const art=cardSeal(id);if(art.tagName==='IMG'){art.loading='lazy';art.alt='';}
    open.prepend(art);row.append(open);
    // What the original's list shows beside a card: its strength, life, cost and rarity, and how many the story owns.
    const owned=ownedCopies(c),facts=[c.kind==='creature'?'ST '+c.st+' · HP '+c.hp:null,c.cost!=null?c.cost+'G':null,c.catalog?.rarity||null,owned!=null?'보유 '+owned+'장':null].filter(Boolean);
    if(facts.length)open.append(el('small',facts.join(' · '),'catalog-facts'+(owned!=null&&draft[id]>owned?' short':'')));
    if(c.catalogOnly||c.generatedOnly){row.append(el('small',c.generatedOnly?'대전 중 생성':'도감 전용'));}
    else{
      const input=el('select');input.setAttribute('aria-label',c.name+' 수량');
      // With a story collection, no more copies than the cepter owns.
      const most=Math.min(C.copyLimit(c),lockedCard.collection()?owned??C.copyLimit(c):C.copyLimit(c));
      for(let i=0;i<=most;i++)input.add(new Option(i+'장',i));
      if(draft[id]>most){const prior=new Option(draft[id]+'장 · 수량 줄이기',draft[id]);prior.disabled=true;input.add(prior);}
      input.value=draft[id];input.onchange=()=>{draft[id]=+input.value;tallyBook();if(scope==='deck'&&!draft[id])filterBook(bookPage);};row.append(input);
    }
    return row;
  });
  $('bookRows').replaceChildren(...rows);$('bookRows').scrollTop=0;
  $('cardResults').textContent=matches.length?matches.length+'종 중 '+(offset+1)+'–'+(offset+rows.length):'조건에 맞는 카드가 없습니다.';
  if(lockedCard.collection()){
    const catalog=C.cards.filter(c=>c.catalog&&!c.unlisted&&!c.generatedOnly),known=catalog.filter(c=>!lockedCard(c)).length;
    $('cardResults').textContent+=' · 도감 '+known+'/'+catalog.length+'종 공개';
  }
  $('bookPages').hidden=matches.length<=cardsPerPage;
  $('prevCards').disabled=bookPage===0;$('nextCards').disabled=offset+rows.length>=matches.length;
}
function loadBookDraft(book){
  draft=C.cards.map((_,id)=>book.filter(n=>n===id).length);
  draftEvos=C.evo?book.filter(id=>C.cards[id]?.evo):[];
  if(C.evo)renderEvoEditor();
  filterBook();tallyBook();
}
$('cardSearch').onkeydown=e=>{if(e.key==='Enter')e.preventDefault();};
$('cardSearch').oninput=()=>filterBook();$('cardScope').onchange=()=>filterBook();$('cardKind').onchange=()=>filterBook();
$('prevCards').onclick=()=>filterBook(bookPage-1);$('nextCards').onclick=()=>filterBook(bookPage+1);
function bookEditor(){loadBookDraft(chosenBook());}
// A book travels as a short code: card keys and counts. Friends paste it to get the same book (checklist CHK-023).
function bookCode(){
  const parts=draft.flatMap((count,id)=>count?[C.combo.key(C.cards[id])+'*'+count]:[]);
  return 'CEPT1.'+btoa(unescape(encodeURIComponent(C.edition+'|'+parts.join(',')))).replace(/=+$/,'');
}
function readBookCode(code){
  const match=/^CEPT1\.([A-Za-z0-9+/]+)=*$/.exec(code.trim());if(!match)throw Error('북 코드 형식이 아닙니다.');
  const [edition,body='']=decodeURIComponent(escape(atob(match[1]))).split('|');
  if(edition!==C.edition)throw Error('다른 판본의 북 코드입니다.');
  const index=new Map(C.cards.map((c,id)=>[c&&!c.unlisted?C.combo.key(c):null,id]));const book=[];
  for(const part of body.split(',').filter(Boolean)){const [key,count]=part.split('*'),id=index.get(key);
    if(id==null||!(+count>0))throw Error('이 판본에 없는 카드가 있습니다: '+key);for(let i=0;i<+count;i++)book.push(id);}
  return book;
}
{
  const share=el('div',null,'book-code'),field=el('input');field.id='bookCodeField';field.type='text';field.setAttribute('aria-label','북 코드');field.placeholder='북 코드 붙여넣기';
  share.append(btn('북 코드 만들기',()=>{field.value=bookCode();field.select();navigator.clipboard?.writeText(field.value).then(()=>{$('notice').textContent='북 코드를 복사했습니다.';},()=>{});}),
    field,btn('코드로 불러오기',()=>{try{loadBookDraft(readBookCode(field.value));$('notice').textContent='북 코드를 불러왔습니다.';}catch(error){$('notice').textContent=error.message;}}));
  $('storeBook')?.after(share);
}
$('editor').ontoggle=()=>{if($('editor').open&&!draft.length)bookEditor();};
$('bookChoice').onchange=bookEditor;
const legacyBookButton=legacyBook?btn(legacyBook.length===50?'이전 50장 북 불러오기':'이전 저장 북 불러오기',()=>loadBookDraft(legacyBook)):null;
if(legacyBookButton)$('bookHelp').after(legacyBookButton);
$('storeBook').onclick=()=>{
  const book=[...draft.flatMap((n,id)=>Array(n).fill(id)),...draftEvos];if(!C.validBook(book))return;
  customBook=book;$('bookChoice').lastElementChild.disabled=false;$('bookChoice').value='custom';
  try{localStorage.setItem(bookKey,JSON.stringify(book));legacyBookButton?.remove();$('bookCount').textContent=C.bookSize+'장 · 북 저장 완료';}catch{$('bookCount').textContent='이번 창에서 사용할 북으로 설정했습니다.';}
  if(C.edition==='ps2'&&typeof ps2StoryBookSaved==='function')$('bookCount').textContent+=ps2StoryBookSaved(book);
  else if(typeof editionStoryBookSaved==='function'&&editionProfile)$('bookCount').textContent+=editionStoryBookSaved(book);
};
// A card whose rules are not in yet says in Korean what the card prints.
const pendingAbility={
  livinglegend:'방어형. 인접한 빈 영지를 지배합니다.',
  omnipotent:'일곱 가지 효과 중 하나를 골라 발동합니다.',
  mysticegg:'전투에 쓴 아이템에 따라 다른 크리처로 변신합니다.',
  soltis:'일곱 가지 효과 중 하나를 골라 발동합니다.',
  angrymob:'전투 중 버튼을 빠르게 눌러 ST를 올립니다. 100을 넘기면 10이 됩니다.',
  vigilante:'전투 중 버튼을 빠르게 눌러 HP를 올립니다. 100을 넘기면 10이 됩니다.'
};
function localAbility(c){
  if(c.catalogOnly&&pendingAbility[C.combo.key(c)])return pendingAbility[C.combo.key(c)]+' (규칙 준비 중)';
  if(c.kind==='spell')return describeCepterSpell(C,c);
  if(c.kind==='item')return describeCepterItem(C,c);
  return CepterCreatureText.describe(C,c);
}
function stats(c){
  if(c.kind!=='creature')return localAbility(c)||c.catalog?.ability||c.name;
  const equipment={weapon:'무기',armor:'방어구',scroll:'두루마리',tool:'도구'};
  const banned=c.ban?.map(v=>equipment[v]).filter(Boolean)||[];
  return [c.st+' ST / '+c.hp+' HP',c.landBan!=null?C.elements[c.landBan]+' 배치 불가':null,
    banned.length?banned.join('·')+' 장비 불가':null].filter(Boolean).join(' · ');
}
function opts(a,p){const [k,x,y]=a,c=C.cards[p.hand[x]];
  switch(k){
    case 'circleCast':return C.cards[x].name;
    case 'shrineChoice':return C.shrineNames[x];
    case 'soltisPower':return C.soltisOptions[x];
    case 'zeromnPower':return C.zeromnOptions[x];
    case 'intrusionCard':return C.cards[y].name;
    case 'foresightCard':case 'replaceCard':case 'mesmerCard':case 'stealCard':case 'forgeCard':case 'reformCard':case 'poisonBookCard':return C.cards[y].name;
    case 'runeCard':case 'lemuresCard':case 'clairvoyanceDone':case 'metamorphCard':return C.cards[y].name;
    case 'forfeitSymbol':{
      const qty=s.players[s.spellTarget].symbols[x];
      return symbolLabel(x)+' · '+qty+'장 → '+qty*s.prices[x]+'G';
    }
    case 'soltisArea':case 'comboArea':case 'plagueArea':return (x+1)+'지역';
    case 'prophecyKind':case 'fortuneDraw':return {creature:'크리처',item:'아이템',spell:'주문'}[x];
    case 'route':return (x+1)+'번 · '+(C.elements[s.tiles[x].type]||s.tiles[x].type);
    case 'targetLand':case 'secretLand':case 'abilityLand':case 'teleTo':case 'towerTo':{
      const tile=s.tiles[x],unit=tile.unit,board=C.board(s),gate=board.gateNames?.[board.gates[x]];
      if(gate)return (x+1)+'번 · '+gate;
      return (x+1)+'번 · '+(C.elements[tile.type]||tile.type)+' · '+(unit?C.cards[unit.id].name+' ('+(tile.owner+1)+'P)':'빈 영지');
    }
    case 'secretArt':{
      const unit=s.tiles[x].unit,card=C.cards[unit.id],art=C.secretArt(card,unit);
      return (x+1)+'번 · '+card.name+' · '+art.label+' · '+art.cost+'G';
    }
    case 'ability':case 'totem':return (x+1)+'번 · '+C.cards[s.tiles[x].unit.id].name;
    case 'eraseDraw':return '위에서 '+(x+1)+'번째'+(['saga','revolt'].includes(C.edition)&&p.peek?.ids[x]!=null?' · '+C.cards[p.peek.ids[x]].name:'');
    case 'sacrifice':return c.name;
    case 'secretPlayer':case 'abilityPlayer':case 'targetPlayer':return s.players[x].name;
    case 'wormDiscard':case 'suppressCard':case 'breakCard':return C.cards[s.players[s.spellTarget].hand[x]].name;
    case 'liquidate':case 'buySymbol':case 'sellSymbol':return symbolLabel(x)+' · '+y+'장 · '+s.prices[x]*y+'G';
    case 'direction':if(C.board(s).stage||C.board(s).graph){const exits=C.board(s).links[p.pos];return (1+(x===1?exits[0]:exits.at(-1)))+'번 칸 방향';}return x===1?'시계 방향':'반시계 방향';
    case 'cast':case 'equip':case 'discard':case 'summon':case 'invade':return c.name+' · '+C.price(p,c,s)+'G';
    case 'level':return (x+1)+'번 → Lv.'+y+' · '+C.levelCost(s.tiles[x],y,p)+'G';
    case 'exchange':return (x+1)+'번 · '+C.cards[p.hand[y]].name;
    case 'transfer':return (x+1)+'번 → '+(y+1)+'번';
    case 'element':return (x+1)+'번 → '+C.elements[y]+' · '+C.elementCost(s.tiles[x])+'G';
    case 'sell':return (x+1)+'번 · '+C.debtSaleValue(s,s.tiles[x])+'G';
    default:return labels[k];
  }
}
// StockAgent uses a 104px standing figure on its 360px battle stage.
const boardSizeObserver=new ResizeObserver(([entry])=>{
  const height=entry.contentRect.height;
  if(height>0)entry.target.parentElement.style.setProperty('--standing-height',(height*104/360)+'px');
});
boardSizeObserver.observe($('map'));
// Feet are points on the top diamond; all distances are fractions of the tile.
function pawnFoot(tileId,seat,occupants){
  // Alone a figure stands in the middle. On a land with a creature the creature stands back and the cepters in front.
  const free=[[],[[.5,.58]],[[.27,.50],[.73,.64]],[[.20,.50],[.80,.50],[.50,.80]],[[.50,.30],[.16,.54],[.84,.54],[.50,.84]]];
  const guarded=[[],[[.76,.68]],[[.18,.64],[.82,.64]],[[.12,.56],[.88,.56],[.50,.88]],[[.08,.52],[.92,.52],[.32,.84],[.70,.84]]];
  return (s.tiles[tileId].unit?guarded:free)[occupants.length][occupants.indexOf(seat)];
}
const viewport=$('mapViewport'),mapRoll=$('mapRoll'),matchHud=$('matchHud');
// While a land is being picked on the map, a line says what for, with the list and the way back beside it.
const pickBanner=el('div',null,'pick-banner');pickBanner.hidden=true;pickBanner.setAttribute('role','status');
function showPickBanner(choices,local){
  const lands=choices.filter(([kind])=>['targetLand','secretLand','abilityLand','teleTo','towerTo'].includes(kind));
  if(!local||s.battle||pending||!lands.length&&!landMoves.size){pickBanner.hidden=true;pickBanner.replaceChildren();return;}
  const cast=s.players[C.actor(s)]?.lastCast?.name,card=s.phase==='spellTarget'&&cast?C.cards.find(c=>c&&!c.unlisted&&C.combo.key(c)===cast):null;
  const what=landMoves.size?(moveSource+1)+'번 크리처':card?card.name:s.phase==='secretTarget'?'비술':s.phase==='territoryTarget'?'영지 능력':s.phase==='teleMove'?'이동':s.phase==='towerTarget'?'사령탑':'대상';
  const count=landMoves.size||lands.length,text=el('span');
  text.append(el('b',what),' · 빛나는 칸 '+count+'곳 중 '+(landMoves.size||s.phase==='teleMove'?'옮길 곳':'대상')+'을 누르세요');
  pickBanner.hidden=false;pickBanner.replaceChildren(text);
  // Above the hand at the foot, measured where the hand stands in the layout.
  pickBanner.style.bottom=handPeek.offsetHeight?Math.max(8,viewport.clientHeight-handPeek.offsetTop+8)+'px':'';
  if(lands.length){const list=btn('목록',()=>setActionMenu(true));list.dataset.pick='list';pickBanner.append(list);}
  const back=choices.find(([kind])=>/cancel$/i.test(kind));
  if(landMoves.size)pickBanner.append(btn('그만',()=>{inspect=-1;render();}));
  else if(back){const cancel=btn(labels[back[0]]||'취소',()=>act(back));cancel.dataset.pick='cancel';pickBanner.append(cancel);}
}
const symbolMapReturn=btn('호부 거래로 돌아가기',()=>currentSymbolMapTrade()?.resume(),'primary');
symbolMapReturn.id='symbolMapReturn';symbolMapReturn.hidden=true;
viewport.append(symbolMapReturn,pickBanner);
function placeHandPanel(){
  if(!s?.battle){
    if(handPanel.parentElement!==viewport)viewport.append(handPanel);
  }else if(handPanel.parentElement!==$('buttons').parentElement){
    $('buttons').after(handPanel);
  }
}
const mapViewButtons=[...$('mapViews').querySelectorAll('[data-zoom]')];
let mapZoom='1.8',cameraTile=0,targetZoom=null,pinchZoom=null,presetChosen=false;
// Screen size (options): auto, small (whole board), medium or large lands. Auto opens a wide screen at medium.
let ceptMapSize='auto';
try{const kept=localStorage.getItem('cept-map-size');if(['auto','small','medium','large'].includes(kept))ceptMapSize=kept;}catch{}
const maxMapZoom=4;
try{
  const pinched=Number(localStorage.getItem('cept-map-pinch'));
  if(pinched>0)pinchZoom=pinched;
  presetChosen=localStorage.getItem('cept-map-zoom')!=null;
}catch{}
try{
  const saved=localStorage.getItem('cept-map-zoom');
  if(mapViewButtons.some(b=>b.dataset.zoom===saved))mapZoom=saved;
}catch{}
// The map may slide until its edge meets the free area, so edge tiles never sit under a panel.
// The map may slide until its edge meets the free area. With slack it may slide further, so a tile on
// the map's edge can still sit in the middle of the free area instead of under the top bar.
function mapOffset(offset,start,end,canvas,slack=0){
  if(canvas<=end-start&&!slack)return start+(end-start-canvas)/2;
  const low=Math.min(end-canvas,start+(end-start-canvas)/2)-slack,high=Math.max(start,start+(end-start-canvas)/2)+slack;
  return Math.max(low,Math.min(high,offset));
}
let mapFree={left:0,top:0,right:0,bottom:0};
function measureMapFree(){
  const width=viewport.clientWidth,height=viewport.clientHeight;
  const free={left:0,top:matchHud.offsetHeight,right:width,bottom:height};
  const dock=document.querySelector('#game .match-actions');
  const panels=[];
  if(handPanel.parentElement===viewport&&handPanel.open)panels.push(handPanel);
  if(dock&&!dock.classList.contains('action-menu')&&dock.offsetHeight>64&&getComputedStyle(dock).visibility!=='hidden')panels.push(dock);
  for(const panel of panels){
    if(panel.offsetWidth>width*.62)free.bottom=Math.min(free.bottom,panel.offsetTop);
    else if(panel.offsetLeft<width*.3)free.left=Math.max(free.left,panel.offsetLeft+panel.offsetWidth);
    else free.right=Math.min(free.right,panel.offsetLeft);
  }
  // The line that asks for a land keeps clear of the lands it asks about.
  if(!pickBanner.hidden&&pickBanner.offsetHeight)free.bottom=Math.min(free.bottom,pickBanner.offsetTop-4);
  if(free.bottom-free.top<96)free.bottom=height;
  if(free.right-free.left<140){free.left=0;free.right=width;}
  return mapFree=free;
}
function actionMenuShown(){
  return actionMenu.classList.contains('action-menu')&&actionMenu.offsetHeight>0&&getComputedStyle(actionMenu).visibility!=='hidden';
}
// The roll button and the action menu form one stack: beside the figures when a side has room,
// otherwise under their feet, never over them.
// The roll button and the menu glide with the camera while they are on screen, but appear where they belong: a button
// that slides into place after it shows is missed by the first tap.
let stackShown={roll:false,menu:false};
function placeMapRoll(root,x,y,zoom){
  window.syncHasFlags?.();
  const pawn=root.querySelector('.pawn-action');
  actionMenu.style.maxHeight='';
  const rollShown=!mapRoll.hidden,menuShown=actionMenuShown();
  const appearing=rollShown&&!stackShown.roll||menuShown&&!stackShown.menu;
  stackShown={roll:rollShown&&!!pawn,menu:menuShown&&!!pawn};
  if(!pawn||!rollShown&&!menuShown)return;
  if(appearing){
    for(const node of [mapRoll,actionMenu])node.classList.add('no-slide');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const node of [mapRoll,actionMenu])node.classList.remove('no-slide');}));
  }
  const tile=pawn.closest('.tile');
  const tileLeft=tile.offsetLeft-tile.offsetWidth/2;
  const feetY=y+(tile.offsetTop+pawn.offsetTop)*zoom,pawnHeight=pawn.offsetHeight*zoom;
  const width=viewport.clientWidth,height=viewport.clientHeight;
  const rollWidth=rollShown?mapRoll.offsetWidth:0,rollHeight=rollShown?mapRoll.offsetHeight:0;
  const menuWidth=menuShown?actionMenu.offsetWidth:0;
  const room=height-matchHud.offsetHeight-(handPanel.parentElement===viewport?height-handPanel.offsetTop:0)-16;
  const menuHeight=menuShown?Math.min(actionMenu.offsetHeight,Math.max(96,room-(rollShown?mapRoll.offsetHeight+6:0))):0;
  const gap=rollShown&&menuShown?6:0,stackWidth=Math.max(rollWidth,menuWidth),stackHeight=rollHeight+gap+menuHeight;
  const bounds=[...tile.querySelectorAll('.pawn')].map(piece=>{
    const center=x+(tileLeft+piece.offsetLeft)*zoom;
    const half=Math.max(piece.offsetWidth/2,piece.offsetHeight*.4)*zoom;
    return [center-half,center+half];
  });
  const groupStart=Math.min(...bounds.map(([start])=>start)),groupEnd=Math.max(...bounds.map(([,end])=>end));
  const right=groupEnd+14,before=groupStart-stackWidth-14;
  // While another tile is inspected, or route arrows surround the cepter, the stack waits at the edge.
  const routeOnMap=['fork','direction'].includes(s.phase);
  const away=cameraTile!==s.players[s.turn].pos||routeOnMap||!!tile.querySelector('.time-bomb-mark'),wideView=width>height*1.1;
  // The stack keeps left of the hand rows on the right.
  const railBox=handRail.offsetWidth&&!handRail.hidden?handRail.getBoundingClientRect():null,frameLeft=viewport.getBoundingClientRect().left;
  const usable=railBox&&railBox.width?Math.min(width,railBox.left-frameLeft-6):width;
  const side=away?0:right+stackWidth+4<=usable?1:before>=4?-1:0;
  const tools=$('mapViews'),toolsHeight=tools.querySelector('summary').offsetHeight;
  const overviewControls=rollShown&&actionToggle.getAttribute('aria-expanded')!=='true'&&!viewport.classList.contains('pannable');
  const boardRight=x+root.clientWidth*zoom,boardBottom=y+root.clientHeight*zoom;
  const rightGutter=boardRight+8,leftGutter=x-stackWidth-8;
  const gutter=!overviewControls?null:rightGutter+stackWidth<=usable-4?rightGutter:leftGutter>=4?leftGutter:null;
  const anchor=away?(wideView?tools.offsetLeft-stackWidth-6:(width-stackWidth)/2):side>0?right:side<0?before:(groupStart+groupEnd-stackWidth)/2;
  const left=Math.max(4,Math.min(usable-stackWidth-4,gutter??anchor));
  const status=$('center'),underStatus=status.offsetHeight&&left<status.offsetLeft+status.offsetWidth+4?status.offsetTop+status.offsetHeight+4:0;
  const minTop=Math.max(underStatus,left+stackWidth+4>tools.offsetLeft?tools.offsetTop+toolsHeight+4:matchHud.offsetHeight+5);
  const peekTop=handPeek.offsetHeight&&left+stackWidth+4>handPeek.offsetLeft?handPeek.offsetTop-6:height-4;
  const floor=Math.min(peekTop,handPanel.parentElement===viewport&&(handPanel.open||left+stackWidth+4>handPanel.offsetLeft)?handPanel.offsetTop-6:height-4);
  const bubble=$('detail'),underBubble=bubble.classList.contains('card-popup')&&bubble.offsetHeight&&left<bubble.offsetLeft+bubble.offsetWidth&&left+stackWidth>bubble.offsetLeft;
  const maxTop=Math.max(minTop,(underBubble?Math.min(floor,bubble.offsetTop-6):floor)-stackHeight);
  const body=feetY-Math.min(45,pawnHeight*.55);
  let top=away?(wideView||routeOnMap?minTop:maxTop):side?body-(menuShown?stackHeight:rollHeight)/2:feetY+10;
  // Under the feet is full: use the space over the heads when the stack fits there.
  if(!away&&!side&&top>maxTop&&feetY-pawnHeight-8-stackHeight>=minTop)top=feetY-pawnHeight-8-stackHeight;
  if(overviewControls&&gutter==null){
    if(boardBottom+8<=maxTop)top=boardBottom+8;
    else if(y-stackHeight-8>=minTop)top=y-stackHeight-8;
  }
  top=Math.max(minTop,Math.min(maxTop,top));
  const align=size=>left+(side>0?0:side<0?stackWidth-size:(stackWidth-size)/2);
  mapRoll.style.setProperty('--roll-left',align(rollWidth)+'px');
  mapRoll.style.setProperty('--roll-top',top+'px');
  actionMenu.style.setProperty('--menu-left',align(menuWidth)+'px');
  actionMenu.style.setProperty('--menu-top',(top+rollHeight+gap)+'px');
  // The "same tile" chip keeps the top left corner; when the roll button or the menu sits there, it moves beside them.
  const chip=viewport.querySelector('.shared-picker');
  if(chip)chip.style.left=chip.style.top='';
  if(chip&&!chip.hidden&&chip.offsetWidth){
    const cl=chip.offsetLeft,ct=chip.offsetTop,cw=chip.offsetWidth,ch=chip.offsetHeight;
    if(cl<left+stackWidth&&cl+cw>left&&ct<top+stackHeight&&ct+ch>top){
      if(left+stackWidth+6+cw<=usable-4)chip.style.left=(left+stackWidth+6)+'px';
      else if(left-6-cw>=4)chip.style.left=(left-6-cw)+'px';
      else if(top-6-ch>=matchHud.offsetHeight+4)chip.style.top=(top-6-ch)+'px';
    }
  }
  // A long menu scrolls inside itself instead of leaving the screen.
  // On a short phone the space over the hand can be a few pixels too small for the last command:
  // then the menu may reach over the hand, so "end turn" is never hidden behind a scroll.
  if(menuShown){
    const fit=floor-top-rollHeight-gap,whole=actionMenu.scrollHeight;
    actionMenu.style.maxHeight=Math.max(96,whole>fit&&top+rollHeight+gap+whole<=height-4?whole:Math.min(menuHeight,fit))+'px';
  }
}
function setMapCamera(root,x,y,zoom){
  const tile=root.firstElementChild;
  // Keep names inside the narrower visible diamond on Begins boards.
  const labelWidth=root.classList.contains('begins-fitted')?84:64;
  root.classList.toggle('compact-labels',!!tile&&tile.offsetWidth*zoom<labelWidth);
  root.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
  placeMapRoll(root,x,y,zoom);
  placeLandSheet(root,x,y,zoom);
  fitStoryBark();
}
// What a touched land says stands at its left, with the button that decides always in sight.
function placeLandSheet(root,x,y,zoom){
  const sheet=$('center'),tile=root.children[inspect];
  if(!sheet.classList.contains('land-sheet')||!tile?.classList.contains('tile'))return;
  const foot=handPeek.offsetHeight&&getComputedStyle(handPeek).visibility!=='hidden'?handPeek.offsetTop:viewport.clientHeight,top=matchHud.offsetHeight+6;
  sheet.style.setProperty('--sheet-room',Math.max(130,foot-top-6)+'px');
  const width=sheet.offsetWidth,height=sheet.offsetHeight,side=x+(tile.offsetLeft-tile.offsetWidth*.55)*zoom-14;
  const middle=y+(tile.offsetTop+tile.offsetHeight*.2)*zoom;
  sheet.style.setProperty('--sheet-left',Math.max(6,side-width)+'px');
  sheet.style.setProperty('--sheet-top',Math.max(top,Math.min(foot-6-height,middle-height/2))+'px');
}
// A story line keeps clear of the roll button, the action menu and the hand rows: under what stands at its top,
// beside what reaches up into it, and never wider than the room left of the hand rows.
// During a redraw the story line is fitted once at its end, after the camera, so it does not lay the page out
// once more on its own.
let barkHeld=false,barkLate=false;
function fitStoryBark(){
  if(barkHeld){barkLate=true;return;}
  barkLate=false;
  window.syncHasFlags?.();
  const bark=viewport.querySelector('.story-bark');if(!bark)return;
  bark.style.translate='';bark.style.maxWidth='';
  const shown=node=>{if(!node||node.hidden||node.closest('[hidden]'))return null;const cs=getComputedStyle(node);if(cs.visibility==='hidden'||cs.display==='none')return null;const r=node.getBoundingClientRect();return r.width>2&&r.height>2?r:null;};
  let b=bark.getBoundingClientRect();if(!b.height)return;
  const frame=viewport.getBoundingClientRect(),rail=shown(handRail),right=(rail?rail.left:frame.right)-6;
  let dx=0,dy=0,width=Math.min(b.width,right-b.left);
  const crossing=r=>r.left<b.left+dx+width&&r.right>b.left+dx&&r.top<b.bottom+dy&&r.bottom>b.top+dy;
  for(const node of [mapRoll,actionMenuShown()?actionMenu:actionToggle]){
    const r=shown(node);if(!r||!crossing(r))continue;
    if(r.top<=b.top+dy+8)dy=r.bottom+6-b.top;
    else if(right-(r.right+8)>=200){dx=r.right+8-b.left;width=Math.min(width,right-r.right-8);}
    else dy=r.bottom+6-b.top;
  }
  // Pushed down into the hand at the foot, the line waits hidden until there is room again.
  const peek=shown(handPeek),floor=peek?peek.top-6:frame.bottom-6;
  bark.style.visibility=b.bottom+dy>floor?'hidden':'';
  if(width<b.width)bark.style.maxWidth=Math.max(160,width)+'px';
  if(dx||dy)bark.style.translate=dx+'px '+dy+'px';
}
function selectingSpellMapTarget(){
  if(C.edition==='begins'&&s?.spellEffect==='telekinesis'&&['spellTarget','teleMove'].includes(s.phase))return true;
  if(['dc','ps1','saturn','revolt','3ds'].includes(C.edition)&&s?.spellEffect==='chariot'&&['spellTarget','teleMove'].includes(s.phase))return true;
  if(C.edition==='dc'&&s?.phase==='spellTarget'&&s.spellEffect==='polymorph')return true;
  if(C.edition==='saga'&&s?.phase==='spellTarget'&&['trade','intrusion','reflection','replace','holyasylum','lunaticlight','sagapolymorph','sagaliquidform','walltransform'].includes(s.spellEffect))return true;
  if(C.edition==='revolt'&&['outrage','thrustblow'].includes(s?.spellEffect)&&['spellTarget','teleMove'].includes(s.phase))return true;
  if(C.edition==='revolt'&&s?.phase==='spellTarget'&&['asteroid','asteroidStrong','diselement','dominantgrowth','hyperactive','bountyhunt','revoltExchange','revoltTemptation'].includes(s.spellEffect))return true;
  if(C.edition==='3ds'&&s?.phase==='spellTarget'&&
    ['heal','weakness','exile','camouflage','removecurse','quintessence','landtransfer','mutation','reflection','meteor','replace','thornfetter','influence','polymorph','turntothewall'].includes(s.spellEffect))return true;
  return s?.phase==='spellTarget'&&['remission','magicalleap','shadowleap','sigiloffloat','sigilofdrain','sigilofshrink','blasttrap','energyfield','magicshelter','debility','debilitystrong','metalform','temptation','beginspolymorph','dcWallTransform'].includes(s.spellEffect);
}
function selectingSecretPlayer(){
  const unit=s?.tiles[s.secretFrom]?.unit;
  return s?.phase==='secretTarget'&&C.secretArt(C.cards[unit?.id],unit)?.player;
}
function selectingTerritoryMove(){
  return s?.secretTravel||s?.territoryMove||s?.phase==='territoryTarget'&&C.combo.key(C.cards[s.tiles[s.abilityFrom]?.unit?.id])==='sleipnir';
}
function selectingBeginsAbility(){
  return C.edition==='begins'&&s?.phase==='territoryTarget'&&(room?room.choices:C.choices(s)).some(([kind])=>kind==='abilityLand');
}
function selectingMapTarget(){return selectingSpellMapTarget()||s?.phase==='secretTarget'&&!selectingSecretPlayer()||s?.phase==='towerTarget'||selectingTerritoryMove()||selectingBeginsAbility();}
// During a redraw the camera is placed once, at its end, when everything is on the board; asking for it in the middle
// would make the browser lay the page out again after every change made so far.
let cameraDeferred=false;
// Where the lands lie on the board, with room for the figures above them, and the zoom that fills the screen with them.
function tableBoard(root,width,height,screen,picking,fit,cover){
  const tiles=[...root.children].filter(node=>node.classList.contains('tile')),first=tiles[0],half=first.offsetWidth/2;
  const xs=tiles.map(t=>t.offsetLeft),ys=tiles.map(t=>t.offsetTop);
  const left=Math.min(...xs)-half*1.3,right=Math.max(...xs)+half*1.3,top=Math.min(...ys)-half*1.45,bottom=Math.max(...ys)+first.offsetHeight*1.5;
  const all=Math.min(width/(right-left),height/(bottom-top)),land=screen/first.offsetWidth;
  const zoom=Math.max(fit,Math.min(land*.12,picking?all:Math.max(all,land*.075)))*(ceptMapSize==='large'&&!picking?1.3:1);
  const whole=zoom<=all*1.001;
  // A board that is followed fills the screen with its picture.
  return {zoom:whole?zoom:Math.max(zoom,cover),whole,width:right-left,x:(left+right)/2,y:(top+bottom)/2};
}
function focusMapTile(index){
  window.syncHasFlags?.();
  cameraTile=index;
  if(cameraDeferred||aimHeld>=0&&aimHeld===index)return;
  // Any land being picked counts, so the camera shows where the targets are and not only where the cepter stands.
  const picking=selectingMapTarget()||$('map').classList.contains('picking');
  const root=$('map'),tile=root.children[index];
  if(!tile?.classList.contains('tile')||!root.clientWidth||!viewport.clientHeight)return;
  const w=root.clientWidth,h=root.clientHeight,viewWidth=viewport.clientWidth,viewHeight=viewport.clientHeight;
  const free=measureMapFree(),freeWidth=free.right-free.left,freeHeight=free.bottom-free.top;
  if(!picking)targetZoom=null;
  const cover=Math.max(viewWidth/w,viewHeight/h),fit=Math.min(1,freeWidth/w,freeHeight/h);
  // An expedition board whose lands stay large enough to read and touch opens whole, until the player picks a view.
  const wholeBoard=!!s?.newVoyage&&!presetChosen&&!pinchZoom&&viewHeight>viewWidth&&tile.offsetWidth*fit>=60;
  const preferred=picking?(targetZoom??(selectingTerritoryMove()||inspect<0?'1':mapZoom)):wholeBoard?'1':mapZoom;
  // A pinch sets any zoom. Until the player chooses one, a wide screen opens on a broad view of the board.
  const free0=pinchZoom??(presetChosen||wholeBoard||freeWidth<=freeHeight*1.1?null:1.45);
  // A fixed screen size draws every land at one width on any board: medium is easy to tap and shows a wide stretch of
  // the board, large reads the lands' figures; small shows the whole board. On a wide screen auto means medium.
  const unit=Math.max(1,tile.offsetWidth),wideFree=freeWidth>freeHeight*1.1;
  const sizeFixed=ceptMapSize!=='auto'?ceptMapSize:wideFree&&!presetChosen&&!pinchZoom&&!wholeBoard?'medium':null;
  const sized=!picking&&!pinchZoom&&(sizeFixed==='medium'||sizeFixed==='large')?Math.max(fit,Math.min(maxMapZoom,(sizeFixed==='large'?104:68)/unit)):0;
  const custom=sized||(!picking&&sizeFixed!=='small'&&free0?Math.max(fit,Math.min(maxMapZoom,free0)):0);
  const overview=!custom&&(preferred==='1'||!picking&&sizeFixed==='small');
  // While a land is being picked, the whole board is shown unless that would leave its tiles too small to tap;
  // then it is drawn large enough for a finger and can be dragged. Choosing the whole-board view still shows it all.
  const tapWidth=overview&&picking&&targetZoom==null?Math.min(cover*1.2,40/Math.max(1,tile.offsetWidth)):0;
  const reach=tapWidth>fit*1.04;
  // The enlarged board opens on the nearest land that can be picked.
  let anchor=tile;
  if(reach&&!tile.classList.contains('targetable')){
    let nearest=Infinity;
    for(const other of root.querySelectorAll('.tile.targetable')){
      const gap=Math.hypot(other.offsetLeft-tile.offsetLeft,other.offsetTop-tile.offsetTop);
      if(gap<nearest){nearest=gap;anchor=other;}
    }
  }
  // The shared screen is watched from a distance and nothing on it is pressed: the lands fill it, not the scenery
  // around them. A board too wide for that is followed at a size that still reads; picking a land shows all of them.
  const table=room?.table&&ceptMapSize!=='small'?tableBoard(root,freeWidth,freeHeight,viewWidth,picking,fit,cover):null;
  // A land being looked at stands right of the middle, a little nearer, with its sheet at its left.
  const beside=!room?.table&&!s.battle&&inspect===index&&$('center').classList.contains('land-sheet');
  const near=beside&&picking&&targetZoom==null?Math.max(reach?tapWidth:fit,Math.min(maxMapZoom,Math.max(84,Math.min(150,viewWidth*.1))/unit)):0;
  const zoom=table?.zoom||near||custom||(reach?tapWidth:overview?fit:Math.max(Number(preferred),cover*Number(preferred)/1.8));
  viewport.classList.toggle('pannable',!overview||reach||!!near||mapScale>1);
  for(const b of mapViewButtons)b.setAttribute('aria-pressed',String(!custom&&b.dataset.zoom===preferred));
  const drawn=Math.max(fit*.5,Math.min(maxMapZoom*1.5,zoom*mapScale));
  root.style.setProperty('--camera-zoom',drawn);
  // The pawn stands above its tile, so the tile sits a little below the middle of the free area.
  // An open action menu takes the right half on a wide screen and the lower part on a tall one.
  const wide=freeWidth>freeHeight*1.1;
  const whole=overview&&!reach&&!near&&mapScale<=1,slackX=whole||w*drawn<=freeWidth?0:freeWidth*(table?.08:.45),slackY=whole||table||h*drawn<=freeHeight?0:freeHeight*.45;
  // The camera does not move when the menu opens or closes, so nothing slides under the finger.
  // A wide screen keeps the cepter left of centre and a tall one keeps it high, leaving room for the menu.
  if(table?.whole&&mapScale===1){
    draggedCenter=null;
    // Where the board leaves room, it moves clear of the hands listed on the right.
    const spare=Math.max(0,(freeWidth-table.width*drawn)/2),aside=Math.min(spare,Math.max(0,viewWidth*.2-spare));
    setMapCamera(root,free.left+freeWidth/2-aside-table.x*drawn,free.top+freeHeight/2-table.y*drawn,drawn);return;
  }
  // On the shared screen the picture may end only under the hands on the right.
  const x=Math.min(table&&w*drawn>=freeWidth?free.left:Infinity,mapOffset(free.left+freeWidth*(wide?.38:.5)-anchor.offsetLeft*drawn,free.left,free.right,w*drawn,slackX));
  const y=mapOffset(free.top+freeHeight*(wide?.56:.42)-(anchor.offsetTop+anchor.offsetHeight*.5)*drawn,free.top,free.bottom,h*drawn,slackY);
  const center=draggedCenter;
  if(beside&&!(center?.game===s&&center.at===index)){
    draggedCenter=null;
    const width=$('center').offsetWidth,at=Math.min(freeWidth-tile.offsetWidth*drawn*.5-4,Math.max(freeWidth*.56,width+24+tile.offsetWidth*drawn*.55));
    setMapCamera(root,mapOffset(free.left+at-tile.offsetLeft*drawn,free.left,free.right,w*drawn,freeWidth*.85),
      mapOffset(free.top+freeHeight*.54-(tile.offsetTop+tile.offsetHeight*.5)*drawn,free.top,free.bottom,h*drawn,freeHeight*.5),drawn);return;
  }
  if(center?.game===s&&center.at===index&&!activeWalk){
    setMapCamera(root,mapOffset(viewWidth/2-center.x*w*drawn,free.left,free.right,w*drawn,slackX),
      mapOffset(viewHeight/2-center.y*h*drawn,free.top,free.bottom,h*drawn,slackY),drawn);
  }else{draggedCenter=null;setMapCamera(root,x,y,drawn);}
}
for(const button of mapViewButtons){
  button.setAttribute('aria-pressed',String(button.dataset.zoom===mapZoom));
  button.onclick=()=>{
    $('mapViews').open=false;
    if(selectingMapTarget()){
      targetZoom=button.dataset.zoom;focusMapTile(cameraTile);return;
    }
    mapZoom=button.dataset.zoom;ceptMapSize='auto';$('mapSizeChoice').value='auto';
    try{localStorage.setItem('cept-map-size','auto');}catch{}
    for(const b of mapViewButtons)b.setAttribute('aria-pressed',String(b===button));
    pinchZoom=null;presetChosen=true;
    try{localStorage.setItem('cept-map-zoom',mapZoom);localStorage.removeItem('cept-map-pinch');}catch{}
    focusMapTile(cameraTile);
  };
}
// Store a point on the board rather than pixels in the old viewport.
let draggedCenter=null;
function rememberBoardCenter(){
  const root=$('map'),m=new DOMMatrixReadOnly(getComputedStyle(root).transform);
  if(!root.clientWidth||!root.clientHeight||!m.a)return;
  draggedCenter={game:s,at:cameraTile,x:(viewport.clientWidth/2-m.e)/m.a/root.clientWidth,
    y:(viewport.clientHeight/2-m.f)/m.a/root.clientHeight};
}
function adjustMatchHud(){
  $('game').style.setProperty('--hud-height',matchHud.offsetHeight+'px');
  focusMapTile(cameraTile);
}
// A short pulse confirms a tap on phones that support it; it follows the sound-effect switch.
document.addEventListener('click',e=>{
  if(e.isTrusted&&$('effectsOn')?.checked&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&
    e.target.closest?.('#game button,#turnPicker button,.shared-choices button,.strategy-sheet button'))navigator.vibrate?.(8);
},true);
// Sheets and drop-down menus close when the map behind them is tapped.
document.addEventListener('click',e=>{
  const target=e.target;
  if(target instanceof HTMLDialogElement&&target.open&&target.matches('#turnPicker,#seatDialog,#cardDialog,#matchInfo,#musicPanel,.strategy-sheet,.shared-choices')){
    const box=target.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)target.close();
  }
  for(const menu of [$('matchMenu'),$('mapViews')])if(menu.open&&!menu.contains(target))menu.open=false;
  // The open hand closes on a tap outside it, as a sheet does. In battle it stays, since an item is chosen from it.
  if(handPanel.open&&handPanel.parentElement===viewport&&e.isTrusted&&s&&!s.battle&&target.closest?.('#mapViewport')&&
    !target.closest('#handPanel,#detail,#handPeek,#handRail,.draw-show,#matchActionsToggle,.match-actions,.pick-banner,#mapRoll,#mapViews'))handPanel.open=false;
  const bubble=$('detail');
  if(bubble.classList.contains('card-popup')&&bubble.childElementCount&&!target.closest?.('#detail,#hand .card,.peek-card,.rail-card,dialog'))closeCardPopup();
});
// The screen stays on while a match is open.
let wakeLock=null;
async function keepAwake(){
  try{
    // A shared screen and its phones also stay lit while the others are still joining.
    if($('game').hidden&&!(room&&!room.started&&(room.table||room.pad))||document.visibilityState!=='visible'){wakeLock?.release();return;}
    if(!wakeLock&&navigator.wakeLock){wakeLock=await navigator.wakeLock.request('screen');wakeLock.addEventListener('release',()=>{wakeLock=null;});}
  }catch{/* Battery saver or an old browser: the match plays on without it. */}
}
document.addEventListener('visibilitychange',keepAwake);
// A short banner and pulse tell a player who looked away that the game is waiting for them.
let cueSeen='',turnSeen={game:null,key:''};
// The card drawn at the start of a turn turns face up over the board and drops into the hand.
// Only the seat that may see that hand is shown it; a hand-over prompt is answered first.
let seenDraw={game:null,sequence:0};
// The hand moves rather than jumps. A card just drawn waits unseen in its place until its flight from the draw
// ends there; the others slide to make room, and a card that leaves the hand lifts away.
const calmMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
let drawFlight=null,handMotion={seat:null,battle:false,phase:''};
// Every hand lies open. The hand at the foot of the screen is the reader's own; the others are listed down the
// right side, each row a cepter, and a row folds to its name.
const handRail=el('div',null,'hand-rail');handRail.id='handRail';handRail.setAttribute('aria-label','모든 셉터의 손패');
viewport.append(handRail);
let handStripSeat=null,railFolded={};
const handFlown=new Set();
// Children built aside replace a part of the screen only when they differ from what it shows, so a redraw that
// changes nothing there leaves the browser nothing to lay out or paint.
// A node as it was built: without the flag classes cept-has.js keeps on the page, which a new node does not have yet
// and which would make every node on the page look different from the same one built again.
const plainHTML=node=>node.outerHTML.replace(/ hz\d+\b/g,'');
const sameNode=(a,b)=>a.isEqualNode(b)||plainHTML(a)===plainHTML(b);
// The same words written again would still make the browser lay the line out again.
function setText(node,text){if(node.textContent!==text)node.textContent=text;}
function swapChildren(parent,nodes,patch=false){
  const now=[...parent.children];
  if(now.length!==nodes.length||now.length!==parent.childNodes.length){parent.replaceChildren(...nodes);return;}
  now.forEach((old,k)=>{if(patch)patchNode(old,nodes[k]);else if(!sameNode(old,nodes[k]))old.replaceWith(nodes[k]);});
}
// Makes a part of the screen what the one built aside is, changing only what differs, so a number that changed costs
// the browser one number. For parts whose touches are all set as onclick; a picture that differs is replaced whole.
function patchNode(old,node){
  if(old.nodeType!==node.nodeType||old.nodeName!==node.nodeName||old.nodeName==='IMG'&&!old.isEqualNode(node)){old.replaceWith(node);return;}
  if(old.nodeType!==1){if(old.data!==node.data)old.data=node.data;return;}
  const flags=/\bhz\d+\b/g,wanted=new Map([...node.attributes].map(a=>[a.name,a.value]));
  const kept=(old.getAttribute('class')||'').match(flags);
  if(kept)wanted.set('class',((wanted.get('class')||'')+' '+kept.join(' ')).trim());
  for(const a of [...old.attributes])if(!wanted.has(a.name))old.removeAttribute(a.name);
  for(const [name,value] of wanted)if(old.getAttribute(name)!==value)old.setAttribute(name,value);
  old.onclick=node.onclick;
  const now=[...old.childNodes],next=[...node.childNodes];
  now.forEach((child,k)=>{if(k<next.length)patchNode(child,next[k]);else child.remove();});
  if(next.length>now.length)old.append(...next.slice(now.length));
}
// The width of the board's frame, kept by a resize observer so a redraw does not have to ask for a layout to learn it.
let viewportWidth=viewport.clientWidth;
if(typeof ResizeObserver!=='undefined')new ResizeObserver(([entry])=>{viewportWidth=entry.contentRect.width;}).observe(viewport);
function paintHandRail(mine,openSeat,reader=mine){
  handRail.hidden=!s||!!s.battle||pending||s.phase==='over';
  if(handRail.hidden){handRail.replaceChildren();return;}
  const rows=[];
  const order=[...(s.turnOrder||s.players.keys())],seats=mine==null?order:[mine,...order.filter(seat=>seat!==mine)];
  const narrow=(viewportWidth||viewport.clientWidth)<560;
  for(const seat of seats){
    const p=s.players[seat];
    // Left to itself the reader's own row is folded, since that hand is at the foot of the screen, and on a narrow
    // screen only the cepter whose turn it is shows its cards.
    // Reveal Hands (the setting, as in Culdcept The First on Steam) keeps every rival's row open on any screen.
    const folded=railFolded[seat]??(seat===mine||!ceptRevealHands&&narrow&&seat!==s.turn);
    const row=el('section',null,'rail-row'+(seat===s.turn?' turn':'')+(folded?' folded':'')+(seat===reader?' mine':''));
    row.dataset.seat=seat;row.style.setProperty('--seat',colors[seat]);
    const head=btn('',()=>{railFolded[seat]=!folded;render();},'rail-head'),name=seat===reader?'내 손패':p.name.split(' · ')[0];
    head.append(el('i'),el('b',name),el('span',p.hand.length+'장'));
    head.setAttribute('aria-expanded',String(!folded));head.setAttribute('aria-label',name+' 손패 '+p.hand.length+'장 '+(folded?'펼치기':'접기'));
    row.append(head);
    if(!folded){
      const cards=el('div',null,'rail-cards'),count=new Map();
      p.hand.forEach((id,index)=>{
        const card=btn('',()=>{if(seat===mine){focusCard=index;render();}else openSeat(seat);},'rail-card'),face=cardSeal(id);
        const nth=count.get(id)||0;count.set(id,nth+1);card.dataset.place=id+':'+nth;
        face.alt='';card.append(face);card.setAttribute('aria-label',name+' · '+C.cards[id].name);cards.append(card);
      });
      row.append(cards);
    }
    rows.push(row);
  }
  swapChildren(handRail,rows,true);
}
const drawnPlaces=(count,seat,held)=>{
  if(seat!==handStripSeat){
    const row=handRail.querySelector('.rail-row[data-seat="'+seat+'"]'),cards=row?[...row.querySelectorAll('.rail-card')].slice(-count):[];
    return [cards,cards,row?.querySelector('.rail-head')||handRail];
  }
  const tray=handPanel.open?[...$('hand').querySelectorAll('.card')]:[],strip=[...handPeek.querySelectorAll('.peek-card')];
  // Marking the places only needs the cards, so it does not ask the browser where anything lies.
  if(held)return [null,[...tray.slice(-count),...strip.slice(-count)]];
  return [(strip.length&&handPeek.offsetWidth?strip:tray).slice(-count),[...tray.slice(-count),...strip.slice(-count)],handPeek.offsetWidth?handPeek:handPanel];
};
function holdDrawnCards(count,seat){for(const node of drawnPlaces(count,seat,true)[1])node.classList.add('arriving');}
// Where a card of a hand lies on the screen, for a card that flies from there to the board.
// Inspect a card without playing it. A scroll, a second finger or a redraw cancels the hold.
let cardHold,heldCard;
function cancelCardHold(){clearTimeout(cardHold?.timer);cardHold=null;}
document.addEventListener('pointerdown',event=>{
  cancelCardHold();heldCard=null;
  const card=event.target.closest('#hand .card[data-inspect],#handPeek .peek-card[data-inspect]');
  if(!card||!event.isPrimary||event.button!==0||pending)return;
  const id=+card.dataset.inspect,game=s;
  cardHold={x:event.clientX,y:event.clientY,timer:setTimeout(()=>{
    cancelCardHold();
    if(s!==game||pending||!card.isConnected||!card.offsetWidth||+card.dataset.inspect!==id||document.querySelector('dialog[open]'))return;
    heldCard=card;showCatalogCard(C.cards[id],id);
  },480)};
},true);
document.addEventListener('pointermove',e=>{
  if(cardHold&&Math.hypot(e.clientX-cardHold.x,e.clientY-cardHold.y)>9)cancelCardHold();
},true);
for(const type of ['pointerup','pointercancel','scroll','visibilitychange'])document.addEventListener(type,cancelCardHold,true);
for(const type of ['resize','blur','pagehide'])window.addEventListener(type,cancelCardHold);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelSpin?.()});
// A card pulled forward out of the hand and let go over the board is played: that is the decision, with nothing more
// to confirm. Let go near the hand it goes back. The hand at the foot, the open hand, the hand of the battle dock and
// the hand on a phone that serves as controller all work alike.
const playKinds=['cast','summon','invade','equip','discard','sacrifice'];
let cardDrag=null,dropped=null,dragEnded=-1e9;
const uprightPoint=e=>tableTurned()?{x:e.clientY,y:innerWidth-e.clientX}:{x:e.clientX,y:e.clientY};
// The box of an element in the directions of the table, also where the page is drawn turned on its side.
function uprightBox(node){
  const b=node.getBoundingClientRect();
  return tableTurned()?{left:b.top,top:innerWidth-b.right,width:b.height,height:b.width}:{left:b.left,top:b.top,width:b.width,height:b.height};
}
function cardUses(index){
  const seat=C.actor(s);
  if(settling||pending||s.phase==='over'||C.isComputer(s,seat)||room&&(room.busy||room.seat!==seat))return [];
  return (room?room.choices:C.choices(s)).filter(([kind,x])=>playKinds.includes(kind)&&x===index);
}
document.addEventListener('pointerdown',e=>{
  cardDrag=null;
  const card=e.target.closest?.('#hand .card,#handPeek .peek-card,.pad-hand .pad-card');
  if(!card||!e.isPrimary||e.button!==0||!s||pending||mapPlayback||activeWalk)return;
  const pad=card.matches('.pad-card'),holder=pad?room?.seat:handStripSeat;
  if(holder==null||holder!==C.actor(s)||C.isComputer(s,holder))return;
  const index=[...card.parentElement.querySelectorAll(pad?'.pad-card':'.card,.peek-card')].indexOf(card),id=s.players[holder].hand[index];
  if(id==null)return;
  const from=uprightPoint(e);
  cardDrag={pointer:e.pointerId,card,pad,index,id,holder,game:s,x:from.x,y:from.y,ghost:null,armed:false};
},true);
document.addEventListener('pointermove',e=>{
  const d=cardDrag;if(!d||d.pointer!==e.pointerId)return;
  if(s!==d.game&&!room||s.players[d.holder]?.hand[d.index]!==d.id){dropCard(false);return;}
  const now=uprightPoint(e),dx=now.x-d.x,dy=now.y-d.y;
  if(!d.ghost){
    if(Math.abs(dx)>16&&Math.abs(dx)>-dy*1.2||dy>16){cardDrag=null;return;}
    if(-dy<12)return;
    liftCard(d);
  }
  d.ghost.style.transform='translate('+dx+'px,'+dy+'px) scale(1.12) rotate('+Math.max(-9,Math.min(9,dx*.05))+'deg)';
  const armed=-dy>Math.max(56,d.box.height*.7);
  if(armed!==d.armed){d.armed=armed;d.ghost.classList.toggle('armed',armed&&d.uses.length>0);}
},true);
function liftCard(d){
  cancelCardHold();
  if(!d.pad&&!s.battle){closeCardPopup();}
  d.uses=cardUses(d.index);
  const face=d.card.querySelector('img'),home=d.pad?document.body:document.querySelector('#game .table'),frame=uprightBox(home);
  const box=d.box=uprightBox(face||d.card),ghost=d.ghost=el('div',null,'card-drag'+(d.uses.length?'':' unusable'));
  Object.assign(ghost.style,{left:box.left-frame.left+'px',top:box.top-frame.top+'px',width:box.width+'px',height:box.height+'px'});
  if(face){const copy=face.cloneNode();copy.alt='';ghost.append(copy);}
  let why='';
  if(!d.uses.length){
    const kept=focusCard;focusCard=d.index;
    try{why=handTiming(C.cards[d.id],s.players[d.holder]);}finally{focusCard=kept;}
  }
  ghost.append(el('span',d.uses.length?'놓으면 '+(d.uses.length===1?labels[d.uses[0][0]]:'선택'):why||'지금은 낼 수 없습니다'));
  ghost.setAttribute('role','status');home.append(ghost);
  // The words over a card at the edge stay on the screen.
  const words=ghost.lastChild,half=words.offsetWidth/2,middle=box.left-frame.left+box.width/2;
  words.style.marginLeft=Math.max(0,half+6-middle)-Math.max(0,middle+half+6-frame.width)+'px';
  d.card.style.opacity='.25';$('game').classList.add('card-dragging');
  if(d.uses[0]?.[0]==='equip'&&!d.pad)previewBattleEquipment(d.id);
}
// Ends the drag: the card is played when `play` is set, and goes back to the hand otherwise.
function dropCard(play){
  const d=cardDrag;cardDrag=null;if(!d?.ghost)return;
  dragEnded=performance.now();$('game').classList.remove('card-dragging');
  const {ghost,uses,card}=d,last=ghost.style.transform,drawn=uprightBox(ghost.querySelector('img')||ghost);
  if(play&&uses.length>1){ghost.remove();card.style.opacity='';if(d.pad)padCard=d.index;else focusCard=d.index;render();return;}
  if(!play||!uses.length){
    const back=()=>{ghost.remove();card.style.opacity='';};
    // A card that cannot be played says why for a moment before it goes back.
    const wait=play?900:0;
    if(calmMotion()){setTimeout(back,wait);return;}
    const motion=ghost.animate([{transform:last},{transform:'none'}],{duration:220,delay:wait,easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'});
    motion.onfinish=motion.oncancel=back;return;
  }
  const [action]=uses,kind=action[0];
  if(navigator.vibrate&&$('effectsOn')?.checked)navigator.vibrate(12);
  ghost.querySelector('span')?.remove();discardPick=-1;focusCard=-1;
  if(!d.pad&&!tableTurned())dropped={id:d.id,at:performance.now(),box:{...drawn,right:drawn.left+drawn.width,bottom:drawn.top+drawn.height},ghost};
  // The card has left the hand by the hand of the player, so it is not shown leaving once more.
  if(!d.pad&&card.dataset.place&&!calmMotion())handFlown.add(card.dataset.place);
  if(calmMotion())ghost.remove();
  else{
    const motion=ghost.animate(kind==='discard'?[{transform:last,opacity:1},{transform:last+' translateY(60%) rotate(9deg) scale(.8)',opacity:0}]:
      [{transform:last,opacity:1,filter:'brightness(1)'},{transform:last+' scale(1.25)',opacity:0,filter:'brightness(1.9)'}],{duration:320,easing:'ease-out',fill:'forwards'});
    motion.onfinish=motion.oncancel=()=>ghost.remove();
  }
  if(d.pad)padAct(action);else act(action);
}
document.addEventListener('pointerup',e=>{if(cardDrag?.pointer===e.pointerId)dropCard(cardDrag.armed);},true);
document.addEventListener('pointercancel',e=>{if(cardDrag?.pointer===e.pointerId)dropCard(false);},true);
// The browser's own dragging of a picture would take the pointer away.
document.addEventListener('dragstart',e=>{if(e.target.closest?.('.card,.peek-card,.pad-card'))e.preventDefault();});
// The press that ends a drag is not also a tap.
document.addEventListener('click',e=>{if(e.detail>0&&performance.now()-dragEnded<120){dragEnded=-1e9;e.preventDefault();e.stopImmediatePropagation();}},true);
document.addEventListener('click',e=>{
  // A release over the newly opened backdrop must not dismiss it.
  if(heldCard&&e.detail>0){e.preventDefault();e.stopImmediatePropagation();}
  heldCard=null;
},true);
function handSlotOf(id,seat){
  const slot=handSlot(id,seat),drop=dropped;
  if(!slot||!drop||drop.id!==id||performance.now()-drop.at>900)return slot;
  // A card let go over the board goes on from there.
  dropped=null;drop.ghost.remove();return {...slot,box:drop.box};
}
function handSlot(id,seat){
  const roots=seat===handStripSeat?[handPanel.open?$('hand'):null,handPeek]:[handRail.querySelector('.rail-row[data-seat="'+seat+'"]')];
  for(const root of roots){
    if(!root?.offsetWidth)continue;
    const node=[...root.querySelectorAll('[data-place]')].find(n=>n.dataset.place.startsWith(id+':')),box=(node?.querySelector('img')||node)?.getBoundingClientRect();
    if(box?.width>4)return {box,key:node.dataset.place,src:node.querySelector('img')?.src,node};
  }
  return null;
}
function handPlaces(root,selector){
  // An empty hand (always so at the foot of the shared screen) is not measured: asking would lay the whole page out.
  const places=new Map(),cards=root.querySelectorAll(selector);
  if(!cards.length)return places;
  window.syncHasFlags?.();
  if(root.offsetWidth)for(const node of cards)if(node.dataset.place)places.set(node.dataset.place,{node,box:node.getBoundingClientRect()});
  return places;
}
// While something plays on the board nothing can be pressed. The shared screen is never pressed, and making the whole
// match inert has the browser restyle all of it, twice for every effect and walk, so there it is left alone.
function holdGame(){if(!room?.table)$('game').inert=true;}
function settleHand(root,selector,before,steady,discarding){
  if(calmMotion()||!steady||!before.size||!root.offsetWidth)return;
  const now=new Set();let entered=0;
  for(const node of root.querySelectorAll(selector)){
    const key=node.dataset.place,was=before.get(key),box=node.getBoundingClientRect();now.add(key);
    if(was){
      const dx=was.box.left-box.left,dy=was.box.top-box.top;
      if(Math.abs(dx)+Math.abs(dy)>1.5)node.animate([{transform:'translate('+dx+'px,'+dy+'px)'},{transform:'none'}],{duration:300,easing:'cubic-bezier(.2,.8,.3,1)'});
    }else if(!node.classList.contains('arriving')&&entered++<2){
      node.animate([{transform:'translateY(70%) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.8,.3,1)'});
    }
  }
  // A card that flew to the board is not shown leaving again. With two copies of a card in hand the one that stays
  // takes the first place key, so the flown card is matched by its card rather than by its exact key.
  const flownCard=key=>{const card=key.split(':')[0];for(const flown of handFlown)if(flown.split(':')[0]===card){handFlown.delete(flown);return true;}return false;};
  const gone=[...before].filter(([key])=>!now.has(key)&&!flownCard(key));
  if(!gone.length||gone.length>2)return;
  // The card that left is shown once more where it lay: played, it rises and brightens; discarded, it falls away.
  const frame=viewport.getBoundingClientRect();
  for(const [,{node,box}] of gone){
    const ghost=el('div',null,'hand-ghost'),face=node.querySelector('img')?.cloneNode();
    // A card at the edge of the screen grows from that edge, so it does not leave the screen as it rises.
    ghost.style.transformOrigin=box.left<frame.left+40?'0% 100%':box.right>frame.right-40?'100% 100%':'50% 100%';
    if(!face||box.width<4)continue;
    Object.assign(ghost.style,{left:box.left-frame.left+'px',top:box.top-frame.top+'px',width:box.width+'px',height:box.height+'px'});
    ghost.append(face);viewport.append(ghost);
    const motion=ghost.animate(discarding?
      [{transform:'none',opacity:1},{transform:'translateY(90%) rotate(9deg) scale(.86)',opacity:0}]:
      [{transform:'none',opacity:1,filter:'brightness(1)'},{transform:'translateY(-64px) scale(1.5)',opacity:1,filter:'brightness(1.45)',offset:.55},{transform:'translateY(-92px) scale(1.72)',opacity:0,filter:'brightness(1.8)'}],
      {duration:discarding?380:520,easing:'cubic-bezier(.3,.7,.3,1)',fill:'forwards'});
    motion.onfinish=motion.oncancel=()=>ghost.remove();
  }
}
// The remaining steps of a move, in the top-left corner: it comes there from the middle where the dice stopped,
// and counts down as the cepter walks.
function stepCounter(total){
  if(total<1)return null;
  document.querySelector('.step-counter')?.remove();
  const box=el('div',null,'step-counter'),value=el('b',String(total));box.setAttribute('role','status');box.setAttribute('aria-label','남은 이동 '+total+'칸');
  box.append(el('i','남은 이동'),value);viewport.append(box);
  if(!calmMotion()){
    const frame=viewport.getBoundingClientRect(),own=box.getBoundingClientRect();
    box.animate([{transform:'translate('+(frame.width/2-own.left+frame.left-own.width/2)+'px,'+(frame.height*.42-own.top+frame.top)+'px) scale(2.2)',opacity:.2},
      {transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.3,1)'});
  }
  return {
    set(n){value.textContent=String(n);box.setAttribute('aria-label','남은 이동 '+n+'칸');if(!calmMotion())value.animate([{transform:'scale(1.5)',color:'#fff'},{transform:'none'}],{duration:260,easing:'ease-out'});},
    done(){if(calmMotion()){box.remove();return;}const fade=box.animate([{opacity:1},{opacity:0,transform:'translateY(-30%)'}],{duration:200,fill:'forwards'});fade.onfinish=fade.oncancel=()=>box.remove();}
  };
}
// The hand of the cepter whose turn it is rises into view as the turn begins: the reader's own at the foot of the
// screen, another cepter's in its row on the right.
let turnRaised={game:null,key:''},handTurn={game:null,key:''};
function raiseTurnHand(mine){
  if(!s||pending||s.battle||s.phase==='over')return;
  const key=s.round+':'+s.turn;
  if(turnRaised.game===matchKey()&&turnRaised.key===key)return;
  const fresh=turnRaised.game===matchKey();turnRaised={game:matchKey(),key};
  if(!fresh||calmMotion())return;
  // A card on its way in from a draw is left to its flight.
  const rows=(s.turn===handStripSeat?[...handPeek.querySelectorAll('.peek-card')]:[...handRail.querySelectorAll('.rail-row[data-seat="'+s.turn+'"] .rail-card')]).filter(card=>!card.classList.contains('arriving'));
  rows.forEach((card,n)=>card.animate([{transform:'translateY(110%)',opacity:0},{transform:'translateY(-8%)',opacity:1,offset:.7},{transform:'none',opacity:1}],
    {duration:420,delay:n*45,easing:'cubic-bezier(.2,.8,.3,1)',fill:'backwards'}));
  if(s.turn!==handStripSeat)handRail.querySelector('.rail-row[data-seat="'+s.turn+'"]')?.animate([{transform:'translateX(30%)',opacity:.3},{transform:'none',opacity:1}],{duration:360,easing:'cubic-bezier(.2,.8,.3,1)'});
}
// The discard step, as on the original: the hand is raised, a tap lifts a card, and a second button discards it.
let discardPick=-1;
const discardBar=el('div',null,'discard-bar');discardBar.hidden=true;discardBar.setAttribute('role','status');viewport.append(discardBar);
function paintDiscardBar(owner,choices){
  discardBar.replaceChildren();discardBar.hidden=!owner;
  if(!owner)return;
  const over=owner.hand.length-6,picked=discardPick>=0?C.cards[owner.hand[discardPick]]:null;
  const text=el('span');text.append(el('b','손패 '+owner.hand.length+'장'),' · '+(picked?picked.name:'버릴 카드를 고르세요')+(over>1&&!picked?' ('+over+'장)':''));
  discardBar.append(text);
  if(picked){
    const action=choices.find(a=>a[0]==='discard'&&a[1]===discardPick);
    const go=btn('버리기',()=>{const pick=discardPick;discardPick=-1;act(action||['discard',pick]);},'primary');go.dataset.discard='confirm';
    discardBar.append(go);
  }
}
// When a creature is set on a land and a chain of lands grows, an Info panel says so beside that land, as on the original.
let chainSeen={game:null,counts:new Map()};
function chainCountsNow(){
  const counts=new Map();
  s.tiles.forEach((t,n)=>{if(t.owner<0||typeof t.type!=='number')return;const links=C.chain(s,t);if(links<2)return;
    const key=[s.teams?.[t.owner]??t.owner,t.area??0,C.chainName(s,t)].join('/');
    if(!counts.has(key)||counts.get(key).links<links)counts.set(key,{links,tiles:[]});counts.get(key).tiles.push(n);});
  return counts;
}
function areaName(area){
  const m=C.board(s);if((m.areaCount||1)<2)return '';
  const spot=n=>{const [r,c]=m.position[n];return m.stage?[r,c]:[c-r,r+c];};
  const all=s.tiles.map((_,n)=>spot(n)),mine=all.filter((_,n)=>s.tiles[n].area===area);
  const mid=list=>[list.reduce((a,p)=>a+p[0],0)/list.length,list.reduce((a,p)=>a+p[1],0)/list.length];
  const [cx,cy]=mid(all),[ax,ay]=mid(mine),dx=ax-cx,dy=ay-cy;
  return (Math.abs(dx)>Math.abs(dy)?(dx>0?'동쪽':'서쪽'):(dy>0?'남쪽':'북쪽'))+'영역';
}
// Windows that are read: the chain Info, the lap bonus, the symbol price notice and the goal banner. They come one at
// a time, in the order they happened, so none covers another; a tap on the one showing closes it and brings the
// next. The draw of a new card and a computer's next action wait until they have all been read.
const readQueue=[];let reading=null;
// A match by name: a room sends its state anew with every move, so the state itself cannot stand for the match.
function matchKey(){return room?'room:'+room.id:s;}
function readWindow(box,ms,place){
  readQueue.push({box,ms,place,game:matchKey()});
  if(!reading)nextReading();
}
function nextReading(){
  let item=readQueue.shift();
  while(item&&item.game!==matchKey())item=readQueue.shift();
  reading=item||null;
  if(!item)return;
  item.place();item.box.classList.add('reading');
  const span=calmMotion()?Math.min(item.ms,2000):item.ms;item.until=Date.now()+span;
  const done=()=>{
    if(reading!==item)return;
    clearTimeout(item.timer);item.box.remove();reading=null;nextReading();
    if(!reading&&matchKey()===item.game&&!mapPlayback&&!activeWalk)render();
  };
  item.done=done;item.timer=setTimeout(done,span);
  item.box.addEventListener('pointerdown',event=>{event.stopPropagation();done();},{once:true});
}
// How long the windows still to be read will take.
function readingLeft(){
  if(!reading)return 0;
  return Math.max(0,reading.until-Date.now())+readQueue.filter(item=>item.game===matchKey()).reduce((sum,item)=>sum+item.ms,0);
}
// A new turn closes what is left of the last one.
function clearReading(){
  readQueue.length=0;
  if(reading){clearTimeout(reading.timer);reading.box.remove();reading=null;}
}
// The die spins until the player stops it, as the original's button does, or stops by itself after a while. Where it
// stops is the engine's roll, which the roll on the board then shows; the spinning faces are only the spin.
let cancelSpin=null;
// Set when the player has already seen the die stop, so the board shows the result without spinning it a second time.
let rollAlreadyShown=false;
function spinThenRoll(roll){
  if(document.hidden||cancelSpin||document.querySelector('.dice-spin'))return;
  if(s.newVoyage||calmMotion()||fastPlay){act(roll);return;}
  const sides=s.dieSides||C.board(s).die||6,spin=btn('',null,'dice-spin'),face=el('b',String(1+Math.floor(Math.random()*sides)));
  spin.setAttribute('aria-label','주사위 멈추기');spin.onclick=()=>stop();
  spin.append(el('small','주사위'),face,el('span','눌러서 멈추기','dice-hint'));viewport.append(spin);
  clearTable();$('game').classList.add('spinning');
  const tick=setInterval(()=>{face.textContent=String(1+Math.floor(Math.random()*sides));},70);
  const stop=event=>{
    if(!spin.isConnected)return;
    cancelSpin=null;
    if(event){event.preventDefault();event.stopPropagation();}
    clearInterval(tick);clearTimeout(auto);removeEventListener('pointerdown',stop,true);spin.remove();$('game').classList.remove('spinning');
    if(navigator.vibrate&&$('effectsOn')?.checked)navigator.vibrate(12);
    rollAlreadyShown=true;act(roll);
  };
  const auto=setTimeout(()=>stop(),2500);
  cancelSpin=()=>{clearInterval(tick);clearTimeout(auto);removeEventListener('pointerdown',stop,true);spin.remove();cancelSpin=null;$('game').classList.remove('spinning','deciding');};
  spin.focus({preventScroll:true});
  addEventListener('pointerdown',stop,true);
}
function presentChainInfo(){
  if(!s||s.battle||pending||mapPlayback||activeWalk)return;
  const now=chainCountsNow(),before=chainSeen.game===matchKey()?chainSeen.counts:null;
  chainSeen={game:matchKey(),counts:now};
  if(!before)return;
  let grown=null;
  for(const [key,group] of now)if(group.links>(before.get(key)?.links||0)&&(!grown||group.links>grown.links))grown={key,...group};
  if(!grown)return;
  const at=grown.tiles.includes(s.players[s.turn].pos)?s.players[s.turn].pos:grown.tiles.at(-1),tile=$('map').children[at],t=s.tiles[at];
  if(!tile)return;
  const owner=s.teams?String.fromCharCode(65+s.teams[t.owner])+'팀':s.players[t.owner].name.split(' · ')[0];
  const glyph={0:'🔥',1:'💧',2:'🌿',3:'🌪'}[t.type]||'◆';
  const info=el('div',null,'chain-info');info.setAttribute('role','status');info.style.setProperty('--seat',colors[t.owner]);
  info.append(el('small','Info.'),el('b',owner),el('span',(areaName(t.area)||C.chainName(s,t)+' 속성')+' '+glyph),el('strong',grown.links+'연쇄입니다'));
  info.style.left=(tile.offsetLeft)+'px';info.style.top=(tile.offsetTop)+'px';
  const lit=grown.tiles.slice();
  readWindow(info,calmMotion()?1800:Math.round(2400*(typeof paceFactor==='number'?Math.max(1,paceFactor*.8):1)),()=>{
  // The Info stands at the right edge of the screen, clear of the lands and the Cepters on them, and the next tap
  // anywhere closes it (the tap still does what it was for).
  info.classList.add('docked');info.style.left=info.style.top='';viewport.append(info);
  {
    // Measured against the screen, since the map's own box may be wider or taller than what shows of it.
    const rail=handRail.offsetWidth&&!handRail.hidden?handRail.getBoundingClientRect():null,w=innerWidth;
    info.style.right='8px';
    const box=info.getBoundingClientRect();
    if(rail&&box.top<rail.bottom&&box.bottom>rail.top&&box.right>rail.left)info.style.right=(w-rail.left+8)+'px';
    const close=()=>{removeEventListener('pointerdown',close,true);if(reading?.box===info)reading.done();};
    setTimeout(()=>{if(info.isConnected)addEventListener('pointerdown',close,true);},0);
  }
  if(voyageMotion(s)&&!calmMotion()){
    const from=tile.getBoundingClientRect(),frame=viewport.getBoundingClientRect();
    const points=lit.filter(i=>i!==at).slice(0,4).map(i=>$('map').children[i]?.getBoundingClientRect()).filter(Boolean);
    for(const dest of points){
      const dx=dest.left+dest.width/2-from.left-from.width/2,dy=dest.top+dest.height/2-from.top-from.height/2;
      const arc=el('i',null,'chain-thread');arc.setAttribute('aria-hidden','true');
      Object.assign(arc.style,{left:(from.left+from.width/2-frame.left)+'px',top:(from.top+from.height/2-frame.top)+'px',width:Math.hypot(dx,dy)+'px',transform:'rotate('+Math.atan2(dy,dx)+'rad)'});
      viewport.append(arc);setTimeout(()=>arc.remove(),950);
    }
  }
  for(const n of lit){const land=$('map').children[n];land?.classList.remove('chain-lit');void land?.offsetWidth;land?.classList.add('chain-lit');}
  playEffect('gain');
  });
}
// The analysis the original shows when a match ends: each cepter's total magic, round by round.
function matchGraph(game){
  const rows=Array.isArray(game.graph)?game.graph.slice():null;
  if(!rows||!rows.length)return null;
  rows.push(game.players.map((_,seat)=>C.total(game,seat)));
  const W=320,H=150,pad=[34,10,10,22],top=Math.max(game.target||0,...rows.flat())*1.05||1,n=rows.length-1||1;
  const x=k=>pad[0]+(W-pad[0]-pad[1])*k/n,y=v=>H-pad[3]-(H-pad[2]-pad[3])*v/top;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);svg.setAttribute('class','analysis-chart');svg.setAttribute('role','img');
  const add=(tag,attrs,text)=>{const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(text!=null)node.textContent=text;svg.append(node);return node;};
  for(const v of [0,Math.round(top/2/1000)*1000,game.target].filter((v,i,a)=>v!=null&&a.indexOf(v)===i)){
    add('line',{x1:pad[0],x2:W-pad[1],y1:y(v),y2:y(v),class:v===game.target?'goal':'grid'});
    add('text',{x:pad[0]-4,y:y(v)+3,'text-anchor':'end'},v>=1000?(v/1000)+'k':String(v));
  }
  const step=Math.max(1,Math.ceil(n/6));
  for(let k=0;k<=n;k+=step)add('text',{x:x(k),y:H-6,'text-anchor':'middle'},String(k+1));
  game.players.forEach((p,seat)=>{
    const points=rows.map((row,k)=>x(k).toFixed(1)+','+y(row[seat]??0).toFixed(1)).join(' ');
    add('polyline',{points,fill:'none',stroke:colors[seat],'stroke-width':2.2,'stroke-linejoin':'round'});
    const last=rows.at(-1)[seat];add('circle',{cx:x(n),cy:y(last),r:3,fill:colors[seat]});
  });
  svg.setAttribute('aria-label','라운드별 총마력 추이 · '+game.players.map((p,seat)=>p.name+' '+rows.at(-1)[seat]+'G').join(', '));
  const box=el('figure',null,'match-analysis');
  const caption=el('figcaption');caption.append(el('b','게임 분석'),el('span',game.round+'라운드 · 목표 '+game.target+'G'));
  const legend=el('div',null,'analysis-legend');
  game.players.forEach((p,seat)=>{const key=el('span',p.name.split(' · ')[0]);key.style.setProperty('--seat',colors[seat]);legend.append(key);});
  box.append(caption,svg,legend);
  return box;
}
// The lap bonus, line by line, as the original's window at the castle shows it.
let lapSeen={game:null,sequence:0};
function presentLapBonus(){
  const event=s?.lapEvent;
  if(!event||lapSeen.game===matchKey()&&lapSeen.sequence===event.sequence){if(lapSeen.game!==matchKey())lapSeen={game:matchKey(),sequence:event?.sequence||0};return;}
  const fresh=lapSeen.game===matchKey();lapSeen={game:matchKey(),sequence:event.sequence};
  if(!fresh||s.battle||pending)return;
  const box=el('div',null,'lap-bonus');box.setAttribute('role','status');box.style.setProperty('--seat',colors[event.seat]);
  const rows=[['기본',event.base],['영지 '+event.landCount+'곳',event.lands],['호부',event.symbols],...(event.catchUp?[['추격',event.catchUp]]:[]),...(event.extra?[['추가',event.extra]]:[])];
  const table=el('dl');
  for(const [label,value] of rows){table.append(el('dt',label),el('dd',(value>=0?'+':'')+value+'G'));}
  table.append(el('dt','합계','total'),el('dd',(event.total>=0?'+':'')+event.total+'G','total'));
  box.append(el('small','주회 보너스'),el('b',s.players[event.seat].name.split(' · ')[0]+' · '+event.lap+'주 완주'),table,el('span','영지 크리처 '+event.heal+' 회복','lap-heal'));
  readWindow(box,calmMotion()?2200:Math.round(3000*(typeof paceFactor==='number'?Math.max(1,paceFactor*.8):1)),()=>{viewport.append(box);playEffect('gain');});
}
// What a chapter's turning device has just done, said in a window like the lap bonus.
let deviceSeen={game:null,round:0};
function presentDevice(){
  const note=s?.newVoyage?.deviceNote;
  if(deviceSeen.game!==matchKey()){deviceSeen={game:matchKey(),round:note?.round||0};return;}
  if(!note||note.round===deviceSeen.round||s.battle||pending||s.phase==='over')return;
  deviceSeen.round=note.round;
  const [name,...lines]=note.text.split(' · '),box=el('div',null,'lap-bonus device-turn');box.setAttribute('role','status');
  box.append(el('small',note.round+'라운드'),el('b',name),...lines.map(line=>el('span',line)));
  readWindow(box,calmMotion()?2000:2400,()=>{viewport.append(box);playEffect('gain');});
}
// The moment a cepter's total reaches the goal, a banner says so and the castles glow, since a return wins.
let goalSeen={game:null,seats:new Set()};
function presentGoalReached(){
  if(!s||s.phase==='over')return;
  if(goalSeen.game!==matchKey()){goalSeen={game:matchKey(),seats:new Set(s.players.flatMap((_,seat)=>C.total(s,seat)>=s.target?[seat]:[]))};return;}
  for(const [seat,p] of s.players.entries()){
    if(goalSeen.seats.has(seat)||C.total(s,seat)<s.target)continue;
    goalSeen.seats.add(seat);
    if(s.battle||pending)continue;
    const banner=el('div',null,'goal-reached');banner.setAttribute('role','status');banner.style.setProperty('--seat',colors[seat]);
    banner.append(el('b','목표달성'),el('span',p.name.split(' · ')[0]+' · 총마력 '+C.total(s,seat)+'G · 성으로 돌아가면 승리'));
    readWindow(banner,calmMotion()?2400:3200,()=>{viewport.append(banner);playEffect('gain');});
  }
}
// When land values move the symbol prices, a short notice lists the change per element, as the original does.
let priceSeen={game:null,prices:null};
function presentSymbolPrices(){
  if(!s?.prices)return;
  const before=priceSeen.game===matchKey()?priceSeen.prices:null;priceSeen={game:matchKey(),prices:s.prices.slice()};
  if(!before||s.phase==='temple'||s.battle||pending||C.board(s).gemStore||C.edition==='revolt')return;
  const changes=s.prices.flatMap((price,k)=>price!==before[k]?[[k,before[k],price]]:[]);
  if(!changes.length)return;
  const box=el('div',null,'price-notice');box.setAttribute('role','status');box.append(el('b','호부 가치 변동'));
  const areas=(C.board(s).areaCount||1)>1;
  for(const [k,from,to] of changes.slice(0,8)){
    const row=el('span',(areas?(Math.floor(k/4)+1)+'지역 ':'')+(C.elements[k%4]||'')+' '+from+' → '+to+'G',to>from?'up':'down');box.append(row);
  }
  readWindow(box,calmMotion()?2000:2600,()=>viewport.append(box));
}
let turnCueUntil=0,drawWaitFor=null;
// The drawn card's window keeps clear of the hands: of the rows on the right and of the hand at the foot with its name.
// It takes the free width between the left edge and the rows, its Info on the left and the card just right of the
// middle, and is shrunk from its top when the free height is short; fonts differ from device to device, so it is
// measured where it stands.
// A turned or resized screen puts the windows placed for the old one back to their own sizes, and fits again.
addEventListener('resize',()=>{
  const intro=document.querySelector('.match-intro');if(intro){intro.style.maxWidth='';intro.style.left='';}
  const show=document.querySelector('.draw-show:not(.leaving)');if(show){show.style.width='';show.style.left='';fitDrawShow(show);}
});
function fitDrawShow(show){
  window.syncHasFlags?.();
  const frame=viewport.getBoundingClientRect(),rail=handRail.offsetWidth&&!handRail.hidden?handRail.getBoundingClientRect():null;
  // The hand and its name are measured where they stand in the layout, not where an animation (the hand rising as a
  // turn begins) carries them at this moment.
  const pageTop=node=>{let y=0;for(let e=node;e;e=e.offsetParent)y+=e.offsetTop;return y;};
  const foot=[handPeek,handPeek.querySelector('.peek-owner')].filter(n=>n&&n.offsetHeight).map(n=>frame.top+pageTop(n)-pageTop(viewport));
  const left=frame.left+8,right=Math.max(left+200,rail&&rail.width?Math.min(frame.right-8,rail.left-8):frame.right-8);
  const width=Math.min(show.offsetWidth,right-left);
  show.style.width=width+'px';show.style.left=((left+right)/2-frame.left)+'px';
  show.style.transformOrigin='50% 0';show.style.scale='';
  const box=show.getBoundingClientRect(),bottom=Math.min(frame.bottom-6,...foot.map(top=>top-6)),room=bottom-box.top;
  if(box.height>room&&room>0)show.style.scale=String(Math.max(.5,room/box.height));
  // Checked where it ends: a window still reaching the hand is shrunk a little more.
  const reach=show.getBoundingClientRect().bottom-bottom;
  if(reach>0.5)show.style.scale=String(Math.max(.45,(+show.style.scale||1)*(room/(room+reach))));
  // What is inside may still settle (a picture, a font), so the window is fitted again whenever its size changes.
  if(!show.fitWatch&&typeof ResizeObserver!=='undefined'){
    let last=box.height;
    show.fitWatch=new ResizeObserver(()=>{
      if(!show.isConnected){show.fitWatch.disconnect();return;}
      const height=show.offsetHeight;if(Math.abs(height-last)<1)return;last=height;fitDrawShow(show);
    });
    show.fitWatch.observe(show);
  }
}
function presentDraw(mine){
  const draw=s.drawEvent,owner=draw&&s.players[draw.seat];
  if(!draw||pending||seenDraw.game===s&&seenDraw.sequence===draw.sequence){
    // A redraw of the hand while the card is still on show keeps its place empty.
    if(drawFlight&&!drawFlight.landed&&drawFlight.show.isConnected)holdDrawnCards(drawFlight.count,drawFlight.seat);
    return;
  }
  // Windows still being read come first; the draw follows when the last closes.
  if(reading||readQueue.length)return;
  // A draw waits until the plate naming the turn begins to fade, so the two are read one after the
  // other; the place in the hand stays empty meanwhile.
  const wait=s.turn===draw.seat?turnCueUntil-Date.now():0;
  if(wait>0){
    if(owner)holdDrawnCards(draw.count,draw.seat);
    if(drawWaitFor!==draw.sequence){drawWaitFor=draw.sequence;setTimeout(()=>{if(s?.drawEvent===draw&&!pending)render();},wait+20);}
    return;
  }
  seenDraw={game:s,sequence:draw.sequence};
  document.querySelector('.draw-show')?.remove();drawFlight=null;
  if(!owner||s.turn!==draw.seat||owner.hand.length!==draw.hand||!['spell','discard'].includes(s.phase)||s.battle)return;
  // Another cepter's draw is shown smaller and for a shorter time, and goes to that cepter's row on the right.
  const ids=owner.hand.slice(-draw.count),computer=draw.seat!==mine,show=el('div',null,'draw-show'+(computer?' other':''));
  show.setAttribute('role','status');
  const row=el('div',null,'draw-cards');
  for(const id of ids){
    const card=el('div',null,'draw-card'),face=cardSeal(id);face.alt='';
    const back=el('i',null,'draw-back');
    if(typeof CepterBattleArt!=='undefined'&&CepterBattleArt.itemBack)back.style.background='url("'+CepterBattleArt.itemBack+'") center/cover';
    card.append(back,face);row.append(card);
  }
  const over=owner.hand.length-6,note=el('p'),stage=el('div',null,'draw-stage');
  note.append(el('strong',(computer?owner.name+' · ':'')+'카드를 '+ids.length+'장 뽑았습니다'));
  if(over>0)note.append(el('em','손패 '+owner.hand.length+'장 · '+over+'장을 버려야 합니다'));
  if(!computer)note.append(el('small','화면을 누르면 손패로 들어갑니다'));
  // The card stands beside its panel, as in the original, until the player has read it.
  stage.append(row,cardInfo(C.cards[ids.at(-1)],owner));
  show.append(stage,note);viewport.append(show);
  fitDrawShow(show);
  const flight=drawFlight={seat:draw.seat,count:ids.length,show,landed:false};
  holdDrawnCards(ids.length,draw.seat);
  // The card spins in from the lower left corner of the screen, face down, and turns over where it stops.
  const stand=row.getBoundingClientRect(),frame=viewport.getBoundingClientRect();
  // The start is measured on the screen; a window shrunk to fit draws its card smaller, so the start is scaled back.
  const shrink=+show.style.scale||1;
  if(stand.width){show.style.setProperty('--from-x',(frame.left-stand.right-12)/shrink+'px');show.style.setProperty('--from-y',(frame.bottom-stand.top-stand.height*.2)/shrink+'px');}
  playEffect('card');
  let left=false;
  const leave=()=>{
    if(left)return;left=true;
    removeEventListener('pointerdown',leave,true);
    const [places,,home]=drawnPlaces(ids.length,draw.seat);
    const land=()=>{
      // The hand may have been redrawn during the flight, so the places are found again.
      flight.landed=true;show.remove();
      // An earlier draw that was replaced on screen leaves the newer one's place alone.
      if(drawFlight!==flight)return;
      for(const node of document.querySelectorAll('#handPeek .arriving,#hand .arriving,#handRail .arriving')){node.classList.remove('arriving');node.classList.add('landed');}
    };
    if(!show.isConnected||calmMotion()){land();return;}
    // Each card flies in an arc to its own place in the hand and shrinks to fit it.
    show.classList.add('leaving');
    const rest=home.getBoundingClientRect();
    [...row.children].forEach((card,n)=>{
      // A card touched while it is still turning over starts its flight from where it is, measured from where it would rest.
      const turned=getComputedStyle(card).transform;card.style.animation='none';
      for(const side of card.children){side.style.animation='none';if(side.classList.contains('draw-back'))side.hidden=true;}
      const from=card.getBoundingClientRect(),to=(places[n]?.querySelector('img')||places[n])?.getBoundingClientRect();
      const target=to?.width?to:{left:rest.left+rest.width/2-20,top:rest.top+rest.height/2-25,width:40,height:50};
      const dx=target.left+target.width/2-from.left-from.width/2,dy=target.top+target.height/2-from.top-from.height/2;
      const scale=Math.max(.1,target.width/from.width),lean=dx<0?-1:1;
      // A falling curve: out to the side first, then down into the hand, where the card tucks in under its
      // neighbours with a small settle, as a card slipped back into a held hand.
      card.animate([
        {transform:turned&&turned!=='none'?turned:'translate(0,0) scale(1) rotate(0deg)',offset:0},
        {transform:'translate('+dx*.18+'px,'+dy*.04+'px) scale('+(1+(scale-1)*.15)+') rotate('+lean*6+'deg)',offset:.22},
        {transform:'translate('+dx*.7+'px,'+dy*.55+'px) scale('+(1+(scale-1)*.7)+') rotate('+lean*14+'deg)',offset:.62},
        {transform:'translate('+dx+'px,'+(dy+target.height*.18)+'px) scale('+scale*1.06+') rotate('+lean*3+'deg)',offset:.86},
        {transform:'translate('+dx+'px,'+dy+'px) scale('+scale+') rotate(0deg)',offset:1}
      ],{duration:640,delay:n*110,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    });
    setTimeout(()=>{land();playEffect('card');},640+(ids.length-1)*110);
  };
  addEventListener('pointerdown',leave,true);
  setTimeout(leave,computer?(briefOn(s.drawEvent?.seat??-1)?650:fastPlay?900:paced(1500)):fastPlay?3200:6500);
}
// Whose turn it is. The player's own turn is announced large and felt; another cepter's is a small plate in its colour.
function turnCue(label,seat){
  if(!label)return;
  // The plate of the first turn waits for the match's opening words to be read.
  if(document.querySelector('.match-intro')&&seat==null)return;
  document.querySelector('.turn-cue')?.remove();
  // Windows read during the last turn give way to the new one.
  clearReading();
  const other=seat!=null,cue=el('div',null,'turn-cue'+(other?' other':''));cue.setAttribute('aria-hidden','true');
  cue.append(el('small',s.newVoyage?(s.round===1&&!s.lastMove?'목표 '+s.target+'G':'턴 시작'):'TurnStart'),el('i',s.round+'라운드'),el('b',label));
  if(other)cue.style.setProperty('--seat',colors[seat]);
  const stay=other&&briefOn(seat)?600:fastPlay?1200:paced(1300);cue.style.animationDuration=stay+'ms';
  // The plate starts to fade at 78% of its time; a draw shown by another cepter enters then.
  turnCueUntil=s.battle?0:Date.now()+(calmMotion()?0:Math.round(stay*.72));
  $('game').append(cue);setTimeout(()=>cue.remove(),stay);
  if(!other&&$('effectsOn')?.checked)navigator.vibrate?.([18,50,18]);
}
// A new match opens with what has to be done to win it, as the guide explains it in the original.
let introSeen=null;
function presentIntro(){
  // The opening words give way once the player has rolled (a computer's roll leaves them to be read).
  if(s.battle||s.phase==='over'||!C.isComputer(s,s.turn)&&(s.lastMove?.seat===s.turn||!['spell','roll'].includes(s.phase)))document.querySelector('.match-intro')?.remove();
  if(introSeen===s||pending)return;
  introSeen=s;
  document.querySelector('.match-intro')?.remove();
  if(s.newVoyage||s.round!==1||s.lastMove||s.log.length||s.phase==='over'||s.battle)return;
  // Read first: a plate already up for the first turn steps aside.
  document.querySelector('.turn-cue:not(.other)')?.remove();turnCueUntil=0;
  const intro=el('div',null,'match-intro');intro.setAttribute('role','status');
  const seats=el('div',null,'intro-seats');
  for(const j of s.turnOrder||s.players.keys()){
    const chip=el('span',s.players[j].name+(s.teams?' · '+String.fromCharCode(65+s.teams[j])+'팀':''));
    chip.style.setProperty('--seat',colors[j]);seats.append(chip);
  }
  intro.append(el('small',C.board(s).name||'대국 시작'),el('strong','목표 총마력 '+s.target+'G'),
    el('p','총마력을 '+s.target+'G 이상 모아 가장 먼저 성으로 돌아오면 승리합니다.'+(s.roundLimit?' '+s.roundLimit+'라운드가 끝나면 총마력으로 순위를 가립니다.':'')),seats);
  $('game').append(intro);
  // It keeps clear of the hand rows on the right, and a tap puts it away.
  {
    const rail=handRail.offsetWidth&&!handRail.hidden?handRail.getBoundingClientRect():null,box=intro.getBoundingClientRect(),home=intro.offsetParent?.getBoundingClientRect();
    if(rail&&home&&box.right>rail.left-8&&box.bottom>rail.top&&box.top<rail.bottom){
      const left=home.left+8,right=rail.left-8;
      if(right-left>200){intro.style.maxWidth=(right-left)+'px';intro.style.left=((left+right)/2-home.left)+'px';}
    }
    intro.style.pointerEvents='none';    const away=()=>{intro.remove();removeEventListener('pointerdown',away,true);};
    addEventListener('pointerdown',away,true);
  }
  setTimeout(()=>intro.remove(),fastPlay?2600:4200);
}
// The match ends on a lit stage: the winner's name, then every cepter's standing.
let victorySeen=null;
function presentVictory(){
  if(s.phase!=='over'){victorySeen=null;return;}
  if(victorySeen===s)return;
  victorySeen=s;
  clearReading();
  for(const node of document.querySelectorAll('.victory-show,.turn-cue,.story-bark'))node.remove();
  const verdict=C.outcome(s),show=el('div',null,'victory-show');show.setAttribute('aria-hidden','true');
  const totals=s.players.map((p,j)=>[j,C.total(s,j)]).sort((a,b)=>Number(verdict.winners.includes(b[0]))-Number(verdict.winners.includes(a[0]))||b[1]-a[1]);
  const first=totals[0][0],viewer=room?room.seat:s.players.filter(p=>!p.ai).length===1?s.players.findIndex(p=>!p.ai):-1;
  const won=viewer>=0&&verdict.winners.includes(viewer);
  const comeback=won&&viewer===0&&s.newVoyage?.review?.comebacks>0;
  show.classList.toggle('comeback',!!comeback);
  show.classList.toggle('lost',viewer>=0&&!won&&!verdict.tie);
  show.append(el('i',null,'victory-rays'),el('small',verdict.tie?'승자 없음':viewer<0?'우승':comeback?'역전승':won?'승리':'패배'),
    el('strong',verdict.tie?'무승부':sideName(first)));
  const stage=el('div',null,'victory-cast'),list=el('ol');
  totals.forEach(([j,wealth],rank)=>{
    const row=el('li');row.style.setProperty('--seat',colors[j]);
    row.append(el('span',verdict.tie&&rank===0?'동률':rank===0?'우승':(rank+1)+'위'),el('b',s.players[j].name),el('em',wealth+'G'));list.append(row);
    const stand=el('span',null,rank===0&&!verdict.tie?'champion':'');stand.append(figure(j,s.players[j].name));stage.append(stand);
  });
  show.append(stage,list);$('game').append(show);
  setTimeout(()=>show.remove(),5200);
}
// Fast play shortens AI turns and walking; a tap on the board during an AI walk skips to the end of it.
// It also takes the steps that leave no choice: ending a turn with nothing to do, paying a toll, leaving a battle result.
// The pace has three steps. Slow and normal stretch every wait by paceFactor; fast uses its own short waits.
let gamePace='normal',fastPlay=false,paceFactor=1;
try{
  const saved=localStorage.getItem('cept-pace');
  gamePace=['slow','normal','fast'].includes(saved)?saved:localStorage.getItem('cept-fast-play')==='1'?'fast':'normal';
}catch{}
const paced=ms=>Math.round(ms*paceFactor);
const speedButton=el('button',null,'match-speed');speedButton.type='button';
function setPace(pace){
  gamePace=pace;fastPlay=pace==='fast';paceFactor=pace==='slow'?2:pace==='normal'?1.4:1;
  if(typeof battlePace!=='undefined')battlePace=pace==='slow'?1.6:pace==='normal'?1.15:1;
  try{localStorage.setItem('cept-pace',pace);localStorage.setItem('cept-fast-play',fastPlay?'1':'0');}catch{}
  const names={slow:'느리게',normal:'보통',fast:'빠르게'};
  // The mark and the word: the pace is read without pressing.
  speedButton.replaceChildren(el('i',{slow:'▷',normal:'▶',fast:'▶▶'}[pace]),el('small',{slow:'느림',normal:'보통',fast:'빠름'}[pace]));speedButton.dataset.pace=pace;
  speedButton.setAttribute('aria-pressed',String(fastPlay));
  speedButton.setAttribute('aria-label','진행 속도 · '+names[pace]+' · 누르면 바뀝니다');speedButton.title='진행 속도 · '+names[pace];
  $('paceChoice').value=pace;
}
speedButton.onclick=()=>setPace({slow:'normal',normal:'fast',fast:'slow'}[gamePace]);
$('paceChoice').onchange=e=>setPace(e.target.value);
$('briefRivalsChoice').checked=briefRivals??new URLSearchParams(location.search).get('mode')==='new';
$('mapSizeChoice').value=ceptMapSize;
$('mapSizeChoice').onchange=e=>{
  ceptMapSize=e.target.value;pinchZoom=null;
  try{localStorage.setItem('cept-map-size',ceptMapSize);localStorage.removeItem('cept-map-pinch');}catch{}
  if(s&&!$('game').hidden)focusMapTile(cameraTile);
};
$('revealHandsChoice').checked=ceptRevealHands;
$('revealHandsChoice').onchange=e=>{ceptRevealHands=e.target.checked;try{localStorage.setItem('cept-reveal-hands',ceptRevealHands?'1':'0');}catch{}if(s&&!$('game').hidden)render();};
$('briefRivalsChoice').onchange=e=>{briefRivals=e.target.checked;try{localStorage.setItem('cept-brief-rivals',briefRivals?'1':'0');}catch{}};
setPace(gamePace);$('matchSound').before(speedButton);
// The whole map can be drawn larger or smaller than the view chosen for it.
let mapScale=1;
try{const saved=Number(localStorage.getItem('cept-map-scale'));if(saved>=.6&&saved<=2)mapScale=saved;}catch{}
$('mapScale').value=Math.round(mapScale*100);$('mapScaleLevel').value=Math.round(mapScale*100)+'%';
$('mapScale').oninput=e=>{
  mapScale=Number(e.target.value)/100;$('mapScaleLevel').value=e.target.value+'%';
  try{localStorage.setItem('cept-map-scale',String(mapScale));}catch{}
  if(s&&!$('game').hidden)focusMapTile(cameraTile);
};
document.addEventListener('pointerdown',e=>{
  // The game is inert while a cepter walks, so the tap is located by its position.
  const box=viewport.getBoundingClientRect();
  if(!activeWalk||!s||!C.isComputer(s,activeWalk.seat??-1)||e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)return;
  activeWalk.animation?.finish();activeWalk.skip=true;
},true);
const matchResize=new ResizeObserver(adjustMatchHud);
matchResize.observe(viewport);matchResize.observe(matchHud);
let drag=null,ignoreMapClick=false;
viewport.addEventListener('pointerdown',e=>{
  ignoreMapClick=false;
  if(!e.isPrimary||e.button!==0||pinch||e.target.closest('#mapViews,#mapRoll,#handPanel,#handPeek,#detail,.shared-picker')||!viewport.classList.contains('pannable')||s?.battle||activeWalk||mapPlayback)return;
  const matrix=new DOMMatrixReadOnly(getComputedStyle($('map')).transform);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,tx:matrix.e,ty:matrix.f,zoom:matrix.a,started:false};
});
viewport.addEventListener('pointermove',e=>{
  if(!drag||pinch||e.pointerId!==drag.id)return;
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.started&&Math.hypot(dx,dy)<7)return;
  if(!drag.started){viewport.setPointerCapture(e.pointerId);drag.started=true;viewport.classList.add('dragging');}
  if(tableTurned())[dx,dy]=[dy,-dx];
  const map=$('map'),zoom=drag.zoom;
  const x=mapOffset(drag.tx+dx,mapFree.left,mapFree.right,map.clientWidth*zoom,(mapFree.right-mapFree.left)*.45);
  const y=mapOffset(drag.ty+dy,mapFree.top,mapFree.bottom,map.clientHeight*zoom,(mapFree.bottom-mapFree.top)*.45);
  setMapCamera(map,x,y,zoom);
});
function endDrag(e){if(drag?.id===e.pointerId){if(drag.started)rememberBoardCenter();ignoreMapClick=drag.started;drag=null;viewport.classList.remove('dragging');}}
// Two fingers zoom the board around the point between them.
const touches=new Map();let pinch=null;
// Where the page is turned on its side to give an upright phone a wide table, a point on the screen is read in
// the turned table's own directions.
const tableTurned=()=>document.documentElement.classList.contains('cept-wide')&&matchMedia('(orientation:portrait)').matches;
function pinchState(){
  const [a,b]=[...touches.values()],box=viewport.getBoundingClientRect(),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  return {d:Math.hypot(a.x-b.x,a.y-b.y),x:tableTurned()?y-box.top:x-box.left,y:tableTurned()?box.right-x:y-box.top};
}
$('game').addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!e.target.closest('.table')||s?.battle||activeWalk||mapPlayback||e.target.closest('#mapViews,#handPanel,#detail'))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size!==2)return;
  const matrix=new DOMMatrixReadOnly(getComputedStyle($('map')).transform);
  pinch={...pinchState(),tx:matrix.e,ty:matrix.f,zoom:matrix.a,now:matrix.a};
  drag=null;viewport.classList.add('dragging');
},true);
$('game').addEventListener('pointermove',e=>{
  if(!touches.has(e.pointerId))return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(!pinch||touches.size!==2)return;
  const map=$('map'),now=pinchState(),w=map.clientWidth,h=map.clientHeight;
  const fit=Math.min(1,(mapFree.right-mapFree.left)/w,(mapFree.bottom-mapFree.top)/h);
  const zoom=Math.max(fit,Math.min(maxMapZoom,pinch.zoom*now.d/pinch.d)),k=zoom/pinch.zoom;
  const loose=zoom>fit*1.02;
  const x=mapOffset(now.x-(pinch.x-pinch.tx)*k,mapFree.left,mapFree.right,w*zoom,loose?(mapFree.right-mapFree.left)*.45:0);
  const y=mapOffset(now.y-(pinch.y-pinch.ty)*k,mapFree.top,mapFree.bottom,h*zoom,loose?(mapFree.bottom-mapFree.top)*.45:0);
  pinch.now=zoom;map.style.setProperty('--camera-zoom',zoom);viewport.classList.add('pannable');
  setMapCamera(map,x,y,zoom);
},true);
function endTouch(e){
  if(!touches.delete(e.pointerId)||!pinch)return;
  rememberBoardCenter();pinchZoom=pinch.now;pinch=null;ignoreMapClick=true;viewport.classList.remove('dragging');
  for(const b of mapViewButtons)b.setAttribute('aria-pressed','false');
  try{localStorage.setItem('cept-map-pinch',String(+pinchZoom.toFixed(3)));}catch{}
  setTimeout(()=>{ignoreMapClick=false;},350);
}
$('game').addEventListener('pointerup',endTouch,true);$('game').addEventListener('pointercancel',endTouch,true);
viewport.addEventListener('pointerup',endDrag);viewport.addEventListener('pointercancel',endDrag);
viewport.addEventListener('click',e=>{if(ignoreMapClick){ignoreMapClick=false;e.preventDefault();e.stopPropagation();}},true);
const strategyButton=btn('전략 보기',showStrategy,'strategy-open');
$('mapHome').after(strategyButton);
function showStrategy(){
  $('mapViews').open=false;
  if(!s||pending||s.battle)return;
  const game=s,seat=room?.seat??s.turn;
  if(!s.players[seat])return;
  const player=s.players[seat],map=C.board(s),left=Math.max(0,s.target-C.total(s,seat));
  const box=el('dialog',null,'strategy-sheet');
  box.setAttribute('aria-label','전략 보기');
  const head=el('header');
  head.append(el('strong',player.name+' · 전략 보기'),btn('닫기',()=>box.close()));
  const flags=(map.checkpoints||map.forts||[]).filter(id=>!player.flags.includes(id));
  const route=flags.map(id=>map.gateNames?.[id]||map.types[id]).join(' · ');
  box.append(head,el('p',left?'목표까지 '+left+'G':'목표 마력 달성','goal-gap'),
    el('small',route?'남은 경유지 · '+route:map.gates?'다음 게이트 경유':'성으로 귀환'));
  const lands=s.tiles.flatMap((t,i)=>{
    if(!t.unit||t.owner<0)return [];
    const own=C.allied(s,t.owner,seat);
    const fee=own?C.toll(s,t):C.owedToll(s,t,seat);
    const high=own?fee:C.tollRange(s,t,seat)?.[1]??fee;
    return [{i,t,own,fee,high}];
  });
  for(const own of [false,true]){
    const list=lands.filter(r=>r.own===own).sort((a,b)=>b.high-a.high);
    box.append(el('h3',(own?'아군 영지 · 기본 통행료':'상대 영지 · 예상 통행료')+' ('+list.length+')'));
    for(const {i,t,high} of list){
      const line=btn('',()=>{
        box.close();
        if(s!==game||pending||s.battle||selectingMapTarget()||mapTouch?.targets?.size)return;
        draggedCenter=null;inspect=i;focusMapTile(i);render();
      },'strategy-land');
      const risk=own?'own':high>player.cash?'debt':high>0&&high>=player.cash/2?'high':'normal';
      line.dataset.risk=risk;
      const chain=C.chain(s,t);
      line.append(el('b',(i+1)+'번'),el('span',(C.elements[t.type]||t.type)+' Lv.'+t.level+(chain>1?' · '+chain+'연쇄':'')),
        el('strong',(risk==='debt'?'위험 ':risk==='high'?'주의 ':'')+tollLabel(t,own?undefined:seat)));
      box.append(line);
    }
  }
  if(lastTactic.has(s))box.append(el('h3','최근 AI 행동'),el('p',lastTactic.get(s)));
  box.onclose=()=>box.remove();document.body.append(box);box.showModal();
}
const sharedPicker=btn('같은 칸 셉터',()=>showSharedSeats(s.players[s.turn].pos),'shared-picker');
sharedPicker.hidden=true;viewport.append(sharedPicker);
function showSharedSeats(at){
  $('mapViews').open=false;
  const dialog=el('dialog',null,'shared-choices');
  dialog.setAttribute('aria-label','같은 칸 셉터 선택');
  dialog.append(el('strong',(at+1)+'번 칸 · 셉터 정보'));
  s.players.forEach((p,i)=>{
    if(p.pos!==at)return;
    const row=btn('',()=>{
      dialog.close();
      if(!s||s.players[i]?.pos!==at)return;
      seatSummary(i);$('seatDialog').dataset.seat=i;$('seatDialog').showModal();
    });
    row.dataset.seat=i;row.style.setProperty('--seat-ink',colors[i]);
    row.append(el('b',(i+1)+'P'),el('span',p.name),el('small',C.total(s,i)+'G'));dialog.append(row);
  });
  dialog.append(btn('닫기',()=>dialog.close()));
  dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();
}
$('mapHome').onclick=()=>{draggedCenter=null;$('mapViews').open=false;inspect=-1;render();};
function drawRouteArrows(actions){
  // While a way is being chosen, the hand strip lets touches through to an arrow that lies under it.
  if(actions.length)$('game').classList.add('routing');
  const root=$('map'),pos=s.players[s.turn].pos,from=root.children[pos],exits=C.board(s).links[pos],drawn=[];
  for(const action of actions){
    const [kind,value]=action;
    const dest=kind==='route'?value:value===1?exits[0]:exits.at(-1);
    const to=root.children[dest];
    const dx=(to.offsetLeft-from.offsetLeft)/root.clientWidth,dy=(to.offsetTop-from.offsetTop)/root.clientHeight;
    const angle=Math.atan2(dy*root.clientHeight,dx*root.clientWidth);
    const way=actions.indexOf(action)+1;
    const b=btn('',()=>act(action),'route-arrow');b.append(el('b',String(way)));
    const preview=C.routePreview(s,action);
    const landing=root.children[preview.at];
    if(landing){
      const pin=el('span',way+'번 '+(preview.phase==='fork'?'→ 갈림길':'도착')+(preview.toll&&preview.phase==='land'?' · '+tollLabel(s.tiles[preview.at],s.turn):''),'route-stop');
      pin.style.left=100*landing.offsetLeft/root.clientWidth+'%';pin.style.top=100*landing.offsetTop/root.clientHeight+'%';
      pin.classList.toggle('costly',!!preview.toll);drawn.push(pin);
    }
    b.setAttribute('aria-label',way+'번 방향으로 이동 · '+(dest+1)+'번 칸 쪽');
    b.setAttribute('aria-description','예상 '+(preview.at+1)+'번 칸'+(preview.toll?' · 통행료 '+preview.toll+'G':''));
    b.style.left=(100*to.offsetLeft/root.clientWidth)+'%';
    b.style.top=(100*(to.offsetTop+to.offsetHeight/2)/root.clientHeight)+'%';
    b.style.setProperty('--angle',angle+'rad');
    b.style.setProperty('--push-x',Math.cos(angle)*16+'px');
    b.style.setProperty('--push-y',Math.sin(angle)*16+'px');
    drawn.push(b);
  }
  // Put on the board together, so that measuring one way does not lay the page out again for the one before it.
  root.append(...drawn);
}
// What each tile on the board was drawn from, and the tiles something else has changed since. A tile drawn from the same
// facts and left alone is not built again. A flag class of cept-has.js is no change.
const tileFacts=new WeakMap(),touchedTiles=new WeakSet();
const withoutFlags=text=>(text||'').replace(/ ?hz\d+\b/g,'');
function noteTileChanges(records){
  for(const r of records){
    if(r.type==='attributes'&&r.attributeName==='class'&&withoutFlags(r.oldValue)===withoutFlags(r.target.getAttribute('class')))continue;
    const tile=(r.target.nodeType===1?r.target:r.target.parentElement)?.closest('.tile');
    if(tile)touchedTiles.add(tile);
  }
}
const tileWatch=new MutationObserver(noteTileChanges);
tileWatch.observe($('map'),{subtree:true,childList:true,attributes:true,attributeOldValue:true,characterData:true});
// What a touch on a tile goes by, as of the latest redraw.
const boardSkipped=typeof CSS!=='undefined'&&!!CSS.supports?.('content-visibility','hidden');
let mapTouch={targets:new Map(),exits:new Set(),canTarget:false,reviewingSymbols:false};
function map(){
  // The tiles are built aside and put on the board only when they differ from what is there: most redraws during a
  // computer's turn leave the board as it was, and an unchanged board then costs the browser no layout or paint.
  const root=$('map'),m=C.board(s),built=document.createDocumentFragment();const span=m.stage?1:m.rows+m.cols+.6;
  const half=m.stage?m.half:100/span;
  root.classList.toggle('source-map',!!m.stage);
  // A fitted board has every tile lined up with the tile painted in its picture.
  root.classList.toggle('fitted',!!(m.stage&&m.fit));
  if(['3ds','saga','revolt','begins'].includes(C.edition))root.dataset.editionBoard=C.edition;
  else delete root.dataset.editionBoard;
  root.style.setProperty('--board-art',m.stage?'url("art/cept-maps/'+m.image+'.webp")':'none');
  root.style.backgroundImage='var(--board-art)';
  root.style.setProperty('--half-tile',half+'cqw');
  root.style.aspectRatio=m.stage?'3 / 2':'100 / '+(18+.5*(m.rows+m.cols)*half);
  // A board without a picture of its own lies on painted scenery.
  const scenery=!m.stage&&typeof CepterScenery!=='undefined'?CepterScenery.forBoard(m,s.tiles.map(t=>t.type),C.edition,s.mapId):null;
  root.classList.toggle('has-scenery',!!scenery);
  const viewport=root.closest('#mapViewport');
  if(scenery)viewport.style.setProperty('--scenery-around',scenery.dataset.around);
  if(s.newVoyage&&/^new-(?:[1-9]|1[0-4])$/.test(s.mapId)){
    viewport.style.setProperty('--voyage-landscape','url("art/cept-chapters/'+s.mapId+'.webp")');
  }else viewport.style.removeProperty('--voyage-landscape');
  // Begins lies in a painted garden where one is drawn for the map (cept-begins-art.js).
  const garden=C.edition==='begins'&&!s.newVoyage&&typeof CepterBeginsArt!=='undefined'&&CepterBeginsArt.maps.has(s.mapId);
  const fittedGarden=garden&&!!CepterBeginsArt.fitted?.has(s.mapId);
  if(garden)viewport.style.setProperty('--begins-garden','url("art/cept-begins/maps/'+s.mapId+'.webp'+(fittedGarden?'?v=fit1':'')+'")');
  else viewport.style.removeProperty('--begins-garden');
  root.classList.toggle('begins-garden',garden);
  root.classList.toggle('begins-fitted',fittedGarden);
  root.closest('.atlas').classList.toggle('in-battle',!!s.battle);
  if(s.phase!=='result')root.closest('.atlas').classList.remove('board-near');
  // Under the battle stage the board is left out of the page's work altogether (content-visibility in cept.css), which
  // also takes it out of reach. Hiding it or making it inert would restyle every land as the battle opens.
  root.inert=!!s.battle&&!boardSkipped;
  const standing=s.phase==='over'?-1:s.players[s.turn].pos,reviewingSymbols=!!currentSymbolMapTrade();
  const canTarget=!pending&&!C.isComputer(s,C.actor(s))&&(!room||room.seat===C.actor(s)&&!room.busy);
  // The shared screen shows every land the phone may choose, a land to be given up among them.
  const targets=new Map(room?.table?room.choices.filter(a=>padLandKinds.includes(a[0])).map(a=>[a[1],a]):canTarget&&['spellTarget','secretTarget','territoryTarget','teleMove','towerTarget'].includes(s.phase)?
    (room?room.choices:C.choices(s)).filter(a=>['targetLand','secretLand','abilityLand','teleTo','towerTo'].includes(a[0])).map(a=>[a[1],a]):[]);
  root.classList.toggle('spell-targeting',canTarget&&selectingSpellMapTarget());
  landCommands=new Map();
  if(canTarget&&s.phase==='land'&&!s.battle&&!reviewingSymbols)for(const a of room?room.choices:C.choices(s))if(territoryKinds.includes(a[0])){
    if(!landCommands.has(a[1]))landCommands.set(a[1],[]);
    landCommands.get(a[1]).push(a);
  }
  // The land whose creature is being sent somewhere stays the source while its destinations are looked at.
  const transfers=n=>landCommands.get(n)?.filter(a=>a[0]==='transfer')||[];
  if(inspect<0||moveSource>=0&&inspect!==moveSource&&!transfers(moveSource).some(a=>a[2]===inspect))moveSource=-1;
  if(!transfers(moveSource).length)moveSource=inspect>=0&&transfers(inspect).length?inspect:-1;
  landMoves=new Map(transfers(moveSource).map(a=>[a[2],a]));
  root.classList.toggle('picking',targets.size>0||landMoves.size>0);
  // Before a roll the lands it can stop on carry the number that stops there.
  const ahead=s.newVoyage&&typeof NewGuide!=='undefined'&&canTarget&&!s.battle&&['spell','roll'].includes(s.phase)&&(room?room.choices:C.choices(s)).some(a=>a[0]==='roll')?NewGuide.reach(s,C):null;
  root.classList.toggle('table-picking',!!room?.table&&targets.size>0);
  const exits=new Set(s.phase==='fork'?(room?room.choices:C.choices(s)).filter(a=>a[0]==='route').map(a=>a[1]):[]);
  mapTouch={targets,exits,canTarget,reviewingSymbols};
  noteTileChanges(tileWatch.takeRecords());
  const present=[...root.children].filter(node=>node!==scenery),reusable=present.length>=s.tiles.length&&present.slice(0,s.tiles.length).every(node=>node.classList.contains('tile'));
  const fresh=[],moving=!document.documentElement.classList.contains('cept-lite')&&!calmMotion(),voyageStage=s.newVoyage?s.newVoyage.stage:null;
  s.tiles.forEach((t,n)=>{
    const name=m.gateNames?.[m.gates[n]]||({light:'빛의 성소',dark:'어둠의 성소'}[m.shrineKinds?.[n]])||C.elements[t.type]||t.type,owner=t.owner>=0?s.players[t.owner].name:'미점유';
    const links=C.chain(s,t),prior=s.players[s.turn].pos===n?s.players[s.turn].previous:null,switchInfo=C.pathSwitch(s,n,prior),bombRounds=C.timeBombRounds(s,t),steps=ahead?.get(n);
    const occupants=s.players.flatMap((p,i)=>p.pos===n?[i]:[]),acting=!reviewingSymbols&&canTarget&&!s.battle&&s.phase!=='over'?C.actor(s):-1;
    const due=steps&&t.unit&&t.owner>=0&&!C.allied(s,t.owner,s.turn)?tollLabel(t,s.turn):'';
    const overBudget=!!due&&C.owedToll(s,t,s.turn)>s.players[s.turn].cash;
    // One plate names a chain, on a land of it where no cepter stands, so a crowded stretch is not covered in plates.
    const members=links>=2?s.tiles.map((v,k)=>C.sameChain(t,v,s)?k:-1).filter(k=>k>=0):[],named=members.find(k=>!s.players.some(q=>q.pos===k&&!q.out))??members[0];
    const chainPeer=links>=2&&inspect>=0&&C.sameChain(t,s.tiles[inspect],s);
    // Everything the tile below is drawn from. A ring of light still running on it is drawn anew each time.
    const facts=typeof freshSummon!=='undefined'&&freshSummon?.tile===n?null:JSON.stringify([C.edition,s.mapId,m.stage,voyageStage,moving,name,owner,t.type,t.level,t.trapMagic,t.owner>=0?colors[t.owner]:'',
      t.unit?[t.unit.id,C.cards[t.unit.id].name,t.unit.fatigued,tollLabel(t)]:0,t.owner,links,links>=2?[C.chainName(s,t),C.chainRate(s,t),named===n,chainPeer]:0,
      switchInfo,bombRounds,!!m.zone?.includes(n),n===standing,steps,due,overBudget,targets.get(n)?.[0],landMoves.has(n),landCommands.has(n)&&!targets.size,n===moveSource,
      exits.has(n),n===inspect||n===s.towerAt,occupants.map(i=>[i,s.players[i].name,i===acting,i===s.turn])]);
    if(reusable&&facts&&tileFacts.get(present[n])===facts&&!touchedTiles.has(present[n])){fresh.push(present[n]);return;}
    const b=btn('',e=>{
      const {targets,exits,canTarget,reviewingSymbols}=mapTouch;
      if(occupants.length>1&&e?.target.closest('.pawn:not(.pawn-action),.voyage-occupants')&&!targets.size&&!exits.size&&!s.battle&&!pending){
        showSharedSeats(n);return;
      }
      // The whole tile under the active cepter answers for it, so a crowded tile is still easy to hit.
      const mine=!reviewingSymbols&&canTarget&&n===s.players[C.actor(s)]?.pos&&!['fork','direction'].includes(s.phase)&&!s.battle&&s.phase!=='over';
      if((e?.target.closest('.pawn-action')||mine)&&!targets.has(n)){launchPawnActions();return;}if(s.phase==='fork'&&canTarget&&exits.has(n)){act(['route',n]);return;}if(s.phase==='towerTarget'&&targets.has(n)){act(targets.get(n));return;}inspect=n;focusCard=-1;render();},'tile '+(['fire','water','earth','wind'][t.type]||'special')+(n===inspect||n===s.towerAt?' chosen':''));
    const [r,c]=m.position[n];b.style.left=((m.rows+c-r+.3)*half)+'%';
    b.style.top=(11+(r+c-2)*half*.5)+'cqw';
    if(m.stage){
      b.style.left=r+'%';b.style.top='calc('+c+'% - '+half*.5+'cqw)';
      // Crop the tile from the same 3:2 artwork that the board uses.
      b.style.setProperty('--tile-art-x',(half-r)+'cqw');
      b.style.setProperty('--tile-art-y',(half*.5-c*2/3)+'cqw');
      b.classList.toggle('altered',t.type!==m.types[n]);b.dataset.fort=m.forts.includes(n)?'true':'false';
      // The picture shows this tile itself (2), its frame in another colour (1) or nothing (0).
      if(m.fit){
        const painted=m.fit[n],land=typeof m.types[n]==='number'||m.types[n]==='무속성';
        if(painted==='0')b.classList.add('drawn');else if(painted==='1'&&land)b.classList.add('tinted');
      }
    }
    b.style.zIndex=String(m.stage?Math.round(c):2*(r+c));b.setAttribute('aria-label',(n+1)+'번 '+name+' '+owner);
    if(links>=2){
      const label=C.chainName(s,t)+' '+links+'연쇄';
      if(named===n)b.append(el('span',label+(room?.table?' ×'+C.chainRate(s,t):''),'chain-mark'));
      // The longer the chain, the deeper its owner's colour lies around each land of it.
      if(t.unit)b.dataset.chain=Math.min(5,links);
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+label+' · 영지 가치 ×'+C.chainRate(s,t));
      b.classList.toggle('chain-peer',chainPeer);
    }
    const surface=el('span',null,'tile-surface');surface.setAttribute('aria-hidden','true');
    const title=el('b',null);
    const checkpoint=m.gates?.[n]!=null||m.forts.includes(n);
    const shortName=checkpoint?checkpointSymbol(name):switchInfo?'전환':name;
    const tileName=el('span',(n+1)+' · '+name,'tile-name');
    if(checkpoint||switchInfo){
      title.classList.add('route-label');
      title.append(el('span',(n+1)+' · '+shortName,'tile-route'));
    }
    title.append(tileName);
    b.append(surface,title);
    if(s.newVoyage&&t.unit&&t.level>=3){
      const rim=el('i',null,'citadel-rim'+(t.level>=4?' high':''));
      rim.setAttribute('aria-hidden','true');b.append(rim);
    }

    let compactLabel=checkpoint?String(n+1)+shortName:String(n+1);
    if(switchInfo){
      const [toRow,toCol]=m.position[switchInfo.to];
      const right=toCol-toRow>c-r,down=toCol+toRow>c+r;
      const arrow=down?(right?'↘':'↙'):(right?'↗':'↖');
      compactLabel=arrow+(switchInfo.to+1);
      b.append(el('small',arrow+' '+(switchInfo.to+1)+'번 · '+switchInfo.rounds+'R'));
      b.setAttribute('aria-label',(n+1)+'번 '+name+' · '+(switchInfo.to+1)+'번 방향 · '+switchInfo.rounds+'라운드 후 자동 전환');
    }
    if(bombRounds){
      const label='시한폭탄 '+bombRounds+'R';
      b.append(el('small',label,'time-bomb-mark'));
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · 시한폭탄 '+bombRounds+'라운드 남음');
    }
    if(t.type==='마력 트랩'){
      compactLabel=(t.trapMagic??0)+'G';
      const stored='적립 '+compactLabel;
      b.append(el('small',stored));
      b.setAttribute('aria-label',(n+1)+'번 '+name+' · '+stored);
    }
    // A land the chapter's turning device is about carries its mark.
    if(s.newVoyage&&m.zone?.includes(n)){
      const mark=el('i',null,'device-mark');mark.setAttribute('aria-hidden','true');b.append(mark);b.classList.add('device-land');
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+NewWorld.turning[s.newVoyage.stage].name+' 영지');
    }
    if(n===standing)b.classList.add('current-step');
    if(steps){
      const step=el('i',steps.length>2?steps[0]+'–'+steps.at(-1):steps.join('·'),'step-mark'+(due&&due!=='0G'?' due':''));
      step.setAttribute('aria-hidden','true');b.append(step);
      if(overBudget){
        step.textContent='! '+step.textContent;step.classList.add('over-budget');
      }
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · 주사위 '+steps.join(', ')+'이면 도착'+(due?' · 낼 통행료 '+due:''));
    }
    // An element is told by its letter as well as by its colour.
    if(s.newVoyage&&t.unit&&typeof t.type==='number'){
      const sign=el('i',C.elements[t.type],'element-sign');sign.dataset.element=t.type;sign.setAttribute('aria-hidden','true');b.append(sign);
    }
    if(exits.has(n))b.classList.add('exit');
    if(t.unit){
      const miniature=creatureFigure(t.unit.id);miniature.classList.add('summoned');
      {
        const card=C.cards[t.unit.id],key=miniature.dataset.creature;
        const idle=s.newVoyage&&voyageIdleFile(key);
        if(idle&&moving){
          const still=miniature.src, fallback=miniature.onerror;
          miniature.classList.add('frame-idle');
          miniature.onerror=()=>{
            miniature.classList.remove('frame-idle');
            miniature.onerror=fallback;miniature.src=still;
          };
          miniature.src=idle;
        }
        b.dataset.stance=voyageIdlePose(key||C.combo.key(card)||'',card);
        b.classList.toggle('hosting',occupants.length>0);b.classList.toggle('crowded',occupants.length>1);
        if(moving){
          const heavy=card.hp>=60,air=card.element===3;
          miniature.style.setProperty('--breath-span',(heavy?3.8:air?2.25:2.9)+(t.unit.id%5)*.16+'s');
          miniature.style.setProperty('--breath-lift',air?'-5%':heavy?'-1%':'-2.5%');
          miniature.classList.add('living-figure');
        }
        b.style.setProperty('--idle-offset',-(n%11)*.31+'s');
        if(s.newVoyage){const shadow=el('i',null,'voyage-contact');shadow.setAttribute('aria-hidden','true');b.append(shadow);}
      }
      b.append(miniature);
      if(s.newVoyage&&miniature.dataset.model==='voyage-sd'&&miniature.dataset.creature==='powdereater'){
        for(const part of ['left','right']){
          const tuft=miniature.cloneNode(false);tuft.dataset.tuft=part;tuft.alt='';
          tuft.setAttribute('aria-hidden','true');b.append(tuft);
        }
      }
      // The creature a card has just become rose out of the card during the effect; a ring of light marks its land once.
      // A redraw during the ring carries it on from where it was, so it is never cut short.
      if(typeof freshSummon!=='undefined'&&freshSummon?.tile===n&&freshSummon.id===t.unit.id){
        const now=performance.now();freshSummon.at??=now;
        const past=now-freshSummon.at;
        if(past<700){const glow=el('i',null,'summon-glow');glow.setAttribute('aria-hidden','true');if(past>0)glow.style.animationDelay=-Math.round(past)+'ms';b.append(glow);}
        else freshSummon=null;
      }
    }
    if(t.unit){
      const toll=tollLabel(t),status=t.unit.fatigued?' · 피로':'';
      b.style.setProperty('--tile-owner',colors[t.owner]);
      b.classList.add('occupied');
      compactLabel=toll;
      // The land wears its owner's colour around the tile and shows its toll under the creature.
      const ring=el('span',null,'owner-ring');ring.setAttribute('aria-hidden','true');
      const fee=el('span',toll,'toll-mark');fee.setAttribute('aria-hidden','true');
      if(t.level>1)fee.append(el('i','Lv'+t.level));
      b.append(ring,fee);
      b.append(el('small',(t.owner+1)+'P · Lv.'+t.level+' · '+toll+status));
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · Lv.'+t.level+' · 통행료 '+toll+status);
    }
    if(targets.has(n)){
      b.classList.add('targetable');
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+labels[targets.get(n)[0]]);
    }
    // A land that can be picked carries a marker above it, so it is found at a glance on a busy board.
    if(targets.has(n)||landMoves.has(n)){
      const pick=el('i',null,'pick-mark');pick.setAttribute('aria-hidden','true');b.append(pick);
      if(landMoves.has(n)){b.classList.add('targetable','move-target');b.setAttribute('aria-label',b.getAttribute('aria-label')+' · 크리처 이동 가능');}
    }
    if(landCommands.has(n)&&!targets.size){
      b.classList.add('commandable');b.classList.toggle('command-source',n===moveSource);
      const mark=el('i','명령','command-mark');mark.setAttribute('aria-hidden','true');b.append(mark);
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · 영지 명령 가능');
    }
    title.append(el('span',bombRounds?bombRounds+'R':compactLabel,'tile-compact'));
    const pawns=el('div',null,'pawns');
    s.players.forEach((p,i)=>{
      if(p.pos!==n)return;
      const mark=el('span',null,'pawn');const [fx,fy]=pawnFoot(n,i,occupants);
      if(i===acting){
        mark.classList.add('pawn-action');
        mark.title=targets.has(n)?labels[targets.get(n)[0]]:p.name+' 행동';
        b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+p.name+' 위치');
      }
      mark.style.left=fx*100+'%';mark.style.top=fy*100+'%';
      if(i!==acting)mark.style.zIndex=String(1+Math.round(fy*5));
      mark.dataset.seat=i;mark.style.setProperty('--color',colors[i]);
      const model=figure(i,p.name);
      if(voyageMotion(s)){
        const still=model.src;
        model.onerror=()=>{model.onerror=null;model.src=still;};
        model.src='art/cept-voyage-idle-'+i+'.webp';
      }
      mark.append(model,el('i',(i+1)+'P'));pawns.append(mark);
    });
    if(n===s.players[s.turn].pos){
      sharedPicker.hidden=occupants.length<2||!!s.battle||pending||!!targets.size||!!exits.size||s.phase==='over';
      sharedPicker.textContent='같은 칸 '+occupants.length+'명';
    }
    if(s.newVoyage&&occupants.length>1){
      pawns.classList.add('shared-land');
      const badge=el('span',null,'voyage-occupants');
      badge.setAttribute('aria-hidden','true');

      for(const seat of occupants){
        const token=el('b',String(seat+1)+'P');token.style.setProperty('--seat-color',colors[seat]);
        token.classList.toggle('active',seat===s.turn);badge.append(token);
      }
      b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+occupants.map(i=>(i+1)+'P').join(', ')+' 위치');
      pawns.append(badge);
    }
    b.append(pawns);tileFacts.set(b,facts);fresh.push(b);
  });
  // The scenery follows the tiles, which are found by their place among the board's children.
  const keepScenery=scenery&&scenery.parentNode===root;
  if(scenery&&!keepScenery)built.append(scenery);
  // A tile that differs from the one on the board (or that an effect has left a class on) takes its place; the others
  // stay as they are, with only what a touch on them does renewed. Anything else on the board (an Info, an arrow) goes.
  if(!reusable){
    built.prepend(...fresh);if(keepScenery)built.append(scenery);root.replaceChildren(built);
  }else{
    for(const node of present.slice(fresh.length))node.remove();
    fresh.forEach((node,k)=>{const old=present[k];if(old===node)return;if(sameNode(old,node)){fresh[k]=old;old.onclick=node.onclick;tileFacts.set(old,tileFacts.get(node));touchedTiles.delete(old);}else old.replaceWith(node);});
    if(scenery&&!keepScenery)root.append(scenery);
    for(const node of [...root.children].slice(fresh.length))if(node!==scenery)node.remove();
  }
  const selection=s.tiles[inspect];
  const link=selection?.unit&&selection.owner>=0&&C.chain(s,selection)>1;
  fresh.forEach((node,i)=>{
    const t=s.tiles[i];
    node.classList.toggle('chain-peer',!!(link&&i!==inspect&&t.owner>=0&&t.unit&&
      C.allied(s,selection.owner,t.owner)&&selection.area===t.area&&C.chainName(s,t)===C.chainName(s,selection)));
  });
  // Live tile handlers share the draw scope. Don't retain earlier boards through its scratch lists.
  present.length=0;fresh.length=0;
  tileWatch.takeRecords();
  focusMapTile(inspect>=0?inspect:s.towerAt??s.players[s.turn].pos);
  const center=$('center');center.classList.toggle('market-center',s.mapId==='market'&&!s.battle);
  // Stopped on another cepter's land, a line about its creature shows by itself while the choice is on screen;
  // a tap opens the whole land panel.
  const stoppedOn=s.players[C.actor(s)]?.pos;
  const shown=inspect>=0?inspect:!s.battle&&!pending&&s.phase==='land'&&!C.isComputer(s,C.actor(s))&&(!room||room.table||room.seat===C.actor(s))&&
    s.tiles[stoppedOn]?.unit&&s.tiles[stoppedOn].owner!==C.actor(s)?stoppedOn:-1;
  center.classList.toggle('turn-status',!s.battle&&shown<0);
  center.classList.toggle('land-sheet',!s.battle&&inspect>=0);
  $('game').classList.toggle('aiming',!s.battle&&!room?.table&&(targets.size>0||landMoves.size>0));
  if(s.battle){
    renderBattle(center,s);return;
  }
  const aside=el('div');paintStatus(aside,shown,targets,m);
  if(aside.dataset.rolled!=null)center.dataset.rolled=aside.dataset.rolled;
  const parts=[...aside.childNodes];
  // What can be pressed or opened is always put there anew.
  if(parts.some(node=>node.nodeType!==1||node.matches('button,details')||node.querySelector('button,details'))||center.querySelector('button,details'))center.replaceChildren(...parts);
  else swapChildren(center,parts,true);
  if(inspect>=0)focusMapTile(inspect);
}
// The land stood on, with the creature that holds it: its element, its chain, and what an attack or the toll would meet.
function landCard(at,visitor){
  const t=s.tiles[at],u=t.unit,c=u&&C.cards[u.id],box=el('section',null,'land-card'),own=t.owner>=0,element=C.elements[t.type]||t.type;
  box.dataset.element=typeof t.type==='number'?t.type:'other';
  if(own)box.style.setProperty('--owner',colors[t.owner]);
  const words=el('div'),facts=el('div',null,'land-card-facts'),fact=(name,value,tone)=>{const n=el('span',null,tone||'');n.append(el('small',name),el('b',value));facts.append(n);};
  const head=el('p',null,'land-card-head');head.append(el('i',element,'land-element'),el('b',(at+1)+'번 영지'+(own?' Lv.'+t.level:'')),el('span',own?s.players[t.owner].name:C.elements[t.type]?'빈 땅':''));
  words.append(head);
  if(c){
    box.prepend(cardSeal(u.id));
    let ground=0;try{ground=C.battleGround(s,{at,from:null,inv:u.id,attackerSeat:-1})?.hp||0;}catch{}
    const kind=c.element==null?null:C.elements[c.element];
    words.append(el('strong',c.name+(kind?' · '+kind:'')));
    fact('ST',String(u.st??c.st));fact('HP',u.hp+'/'+(u.mhp??c.hp)+(ground?' +'+ground:''),ground?'good':'');
  }
  if(own){
    const links=C.chain(s,t);
    if(links>1)fact('연쇄',links+' ×'+C.chainRate(s,t),'good');
    if(!C.allied(s,t.owner,visitor))fact('통행료',tollLabel(t,visitor),'bad');else fact('가치',C.value(s,t)+'G');
  }
  if(facts.childNodes.length)words.append(facts);
  const skill=c&&(localAbility(c)||c.catalog?.ability);if(skill)words.append(el('p',skill,'land-card-skill'));
  box.append(words);return box;
}
// What the line or the land panel over the board says.
function paintStatus(center,shown,targets,m){
  if(s.chainNotice)center.append(el('span',s.chainNotice,'chain-notice'));
  if(s.shrineNotice)center.append(el('span',s.shrineNotice,'chain-notice'));
  const world=C.combo.worlds[C.combo.activeWorld(s)];
  if(world){
    const chip=el('span',world.name+' · '+(s.world.until-s.round)+'라운드','chain-notice');
    chip.setAttribute('aria-label',chip.textContent+' · '+world.description);chip.title=world.description;center.append(chip);
  }
  if(shown>=0&&inspect<0&&room?.table){center.append(landCard(shown,C.actor(s)));return;}
  if(shown>=0&&inspect<0){
    // Opened by itself it is one line, so it never covers the choice; a tap opens the whole panel.
    const t=s.tiles[shown],u=t.unit,c=C.cards[u.id],peek=btn('',()=>{inspect=shown;render();},'land-peek');
    const holder=el('i',s.players[t.owner]?.name||'');holder.style.background=colors[t.owner];
    peek.append(holder,el('b',c.name),el('span','ST '+(u.st??c.st)+' · HP '+u.hp+' · Lv.'+t.level+' · 통행료 '+tollLabel(t)),el('em','정보'));
    peek.setAttribute('aria-label',(shown+1)+'번 영지 '+c.name+' 정보 열기');
    center.append(peek);return;
  }
  if(shown>=0){
    const t=s.tiles[shown],u=t.unit;
    const closeInspect=btn('✕',()=>{inspect=-1;render();},'inspect-close');closeInspect.setAttribute('aria-label','칸 정보 닫기');
    center.append(closeInspect,el('small',(shown+1)+'번 칸'+(m.areaCount>1?' · '+(t.area+1)+'지역':'')),el('b',m.gateNames?.[m.gates[shown]]||({light:'빛의 성소',dark:'어둠의 성소'}[m.shrineKinds?.[shown]])||C.elements[t.type]||t.type));
    const bombRounds=C.timeBombRounds(s,t);
    if(bombRounds)center.append(el('span','시한폭탄 · '+bombRounds+'라운드 뒤 이 칸과 인접 칸의 셉터는 마력 절반을 잃습니다.','chain-notice'));
    if(u){
      const c=C.cards[u.id],effect=C.cards.find(card=>u.enchant&&C.combo.key(card)===u.enchant);
      const status=u.poisoned?'독':u.confused?'혼란':u.enchant==='paralysis'?'마비':u.enchant==='phantasm'?'판타즘':effect?.name;
      center.prepend(creatureFigure(u.id));
      const summary=el('span',[c.name,s.players[t.owner]?.name,'Lv.'+t.level,status,u.fatigued?'피로 · 영지 명령 불가':null,'ST '+(u.st??c.st),'HP '+u.hp+'/'+(u.mhp??c.hp),typeof t.type==='number'?(t.area+1)+'지역 '+C.chainName(s,t)+' · '+(C.chain(s,t)>1?C.chain(s,t)+'연쇄':'단독 영지')+' ×'+C.chainRate(s,t):'연쇄 제외','통행료 '+tollLabel(t),'가치 '+C.value(s,t)+'G'].filter(Boolean).join(' · '),'land-summary');
      // The same facts laid out as the original's land panel, with the creature that stands there.
      const sheet=el('div',null,'land-info'),line=(label,...nodes)=>{const row=el('div',null,'info-row');row.append(el('span',label,'info-label'),...nodes);sheet.append(row);};
      const holder=el('em',s.players[t.owner]?.name||'');holder.style.background=colors[t.owner];
      const pips=el('span',null,'land-level');for(let k=1;k<=5;k++)pips.append(el('i',null,k<=t.level?'on':''));
      sheet.append(el('small',s.newVoyage?'영지 정보':'LandInfo'));
      line('소유자',holder);
      line('가치',el('b',C.value(s,t)+'G'),el('span','통행료','info-label'),el('b',tollLabel(t)));
      line('레벨',pips,el('b',String(t.level)),...(typeof t.type==='number'&&C.chain(s,t)>1?[el('em',C.chain(s,t)+'연쇄 ×'+C.chainRate(s,t))]:[]));
      line(c.name,el('span','ST','land-key'),el('b',String(u.st??c.st)),el('span','HP','land-key'),el('b',u.hp+'/'+(u.mhp??c.hp)),...[status,u.fatigued?'피로':null].filter(Boolean).map(text=>el('em',text)));
      // What defending this land is worth: its terrain and its neighbours, as the original's panel shows beside the card.
      try{
        const ground=C.battleGround(s,{at:shown,from:null,inv:u.id,attackerSeat:-1});
        line('수비',el('span','지형 HP','land-key'),el('b','+'+ground.hp),el('span','인접 지원 ST','land-key'),el('b','+'+ground.defense));
      }catch{/* A board without links for this tile shows no defence line. */}
      const more=el('details',null,'land-card');more.append(el('summary','카드 정보'),cardInfo(c,null));
      sheet.append(more);summary.setAttribute('aria-hidden','true');
      center.append(summary,sheet);
    }else if(t.type==='카드 상점'){
      const stock=C.shopStock(s,shown);
      center.append(el('span',stock.length?stock.map(id=>C.cards[id].name+' '+C.shopCost(id)+'G').join(' · '):'이 맵의 상품 정보 없음'));
    }else if(t.type==='모프'){
      center.append(el('span','처음 배치한 크리처의 속성을 얻습니다. '+(['revolt','begins'].includes(C.edition)?'무속성 크리처를 배치하면 복합 영지가 됩니다. ':'')+'변한 속성은 영지가 비어도 유지됩니다.'));
    }else if(t.type==='마법진'){
      center.append(el('span','멈추면 제시된 주문 두 장 중 한 장을 0G로 사용할 수 있습니다.'));
    }else if(t.type==='보석 상점'){
      center.append(el('span',s.prices.map((price,e)=>C.elements[e]+' '+price+'G').join(' · ')));
    }else if(t.type==='분기 스위치'){
      const entry=s.players[s.turn].pos===shown?s.players[s.turn].previous:null;
      const current=C.pathSwitch(s,shown,entry),alternate=C.pathSwitch(s,shown,entry,true);
      center.append(el('span',(current.to+1)+'번 진행 · 전환 시 '+(alternate.to+1)+'번 · 자동 전환까지 '+current.rounds+'라운드'));
    }else if(t.type==='사령탑'){
      center.append(el('span','멈추면 빈 영지에 소환하거나 적 영지를 원격으로 침략할 수 있습니다.'));
    }else if(t.type==='성소'&&C.edition==='begins'){
      center.append(el('span','멈추면 성소 효과 하나가 무작위로 발동합니다.'));
    }else if(t.type==='마력 트랩'){
      center.append(el('span','적립 '+(t.trapMagic??0)+'G · 통과하거나 멈출 때 주사위 합 0–3이면 전액 획득, 4–5면 유지, 6 이상이면 보유 마력 20% 적립'));
    }else if(t.type==='분수'){
      center.append(el('span','멈추면 손패를 모두 버리고 남은 북에서 같은 수만큼 뽑습니다.'));
    }else if(['전송진','강제 전송진'].includes(t.type)){
      const destination=m.transit?.[shown];
      const when=t.type==='강제 전송진'?'통과하거나 멈추면 ':'정지 시 ';
      center.append(el('span',destination==null?'목적지 미설정 · 이동 효과 없음':when+(destination+1)+'번으로 이동'));
    }else center.append(el('span',m.transit?.[shown]!=null?(m.transit[shown]+1)+'번으로 이동':'점유 크리처 없음'));
    const giver=s.players[C.actor(s)];
    if(landMoves.has(shown)){
      // The destination of a move, picked on the map.
      const action=landMoves.get(shown),fight=t.unit&&t.owner!==C.actor(s);
      center.append(btn((action[1]+1)+'번 → '+(shown+1)+'번 '+(fight?'이동 침략':'이동')+' 확정',()=>act(action),'primary'));
    }else if(landCommands.has(shown)&&giver){
      // What can be commanded of this land, each with what it costs.
      const row=el('div',null,'land-commands'),mine=landCommands.get(shown);
      for(const kind of territoryKinds){
        const group=mine.filter(a=>a[0]===kind);
        if(!group.length)continue;
        const note=kind==='level'?'Lv.'+group[0][2]+' · '+C.levelCost(t,group[0][2],giver)+'G'+(group.length>1?'부터':''):
          kind==='element'?C.elementCost(t)+'G':kind==='exchange'?group.length+'장':kind==='transfer'?'지도에서 '+group.length+'곳':'';
        const go=kind==='transfer'?()=>{moveSource=shown;render();}:group.length===1&&['ability','totem'].includes(kind)?()=>act(group[0]):
          ()=>openTurnPicker(group.map(action=>({action,id:actionCard(action,giver),label:opts(action,giver)})),labels[kind]+' · '+(shown+1)+'번 칸');
        const b=btn('',go,kind==='level'?'primary':'');b.dataset.command=kind;
        b.append(el('span',labels[kind]));if(note)b.append(el('small',note));
        row.append(b);
      }
      center.append(row);
      if(moveSource===shown&&landMoves.size)center.append(el('span','빛나는 칸을 누르면 그곳으로 크리처를 옮깁니다.','land-commands-hint'));
    }
    if(targets.has(shown)){
      const action=targets.get(shown);
      if(action[0]==='targetLand'&&C.hasLandDamage(s.spellEffect)){
        const next=C.spellHP(s,t,s.spellEffect);
        const revival=C.spellRevival(s,t,s.spellEffect);
        center.append(el('span',revival?'예상 · '+revival+'로 부활':'예상 HP '+u.hp+' → '+next+(next===0?' · 격파':'')));
      }
      const label=s.phase==='spellTarget'&&s.spellEffect==='trade'?(s.tradeFrom==null?'교환할 내 영지':'교환할 적 영지'):
        s.phase==='spellTarget'&&['magicalleap','shadowleap'].includes(s.spellEffect)?'이동':labels[action[0]];
      center.append(btn((shown+1)+'번 · '+label+' 확정',()=>act(action),'primary'));
    }
    return;
  }
  const p=s.players[s.turn];center.append(figure(s.turn,p.name),el('small',s.phase==='over'?'대전 종료':p.name+' · '+p.lap+'주 완주'),el('b',s.phase==='over'?winLabel():s.die?'주사위 '+s.die:m.name),el('span',(m.gates?'게이트 ':'요새 ')+p.flags.length+'/'+(m.checkpoints||m.forts).length+(s.remaining?' · 남은 이동 '+s.remaining:'')));
  // Where the turn stands: spell, move, land, and battle when one is under way.
  if(s.phase!=='over'){
    const stage=s.battle?3:['land','territoryTarget','teleMove','shop','temple','fortune','sell','discard'].includes(s.phase)?2:s.die||['direction','fork'].includes(s.phase)?1:0;
    const track=el('i',null,'turn-phases');
    ['주문','이동','영지'].forEach((label,k)=>{const step=el('span',label);if(k===stage)step.className='now';else if(k<stage)step.className='done';track.append(step);});
    track.setAttribute('aria-label','차례 단계 · '+['주문','이동','영지','전투'][stage]);
    center.prepend(el('em',p.name,'turn-who'),track);
  }
  if(C.edition==='begins'&&s.phase==='spellTarget'&&s.spellEffect==='relief')
    center.lastElementChild.textContent=s.reliefFrom==null?'교환할 첫 영지를 누르세요.':'교환할 두 번째 영지를 누르세요.';
  if(C.edition==='begins'&&s.phase==='teleMove'&&s.spellEffect==='chariot')
    center.lastElementChild.textContent='두 칸 떨어진 도착 영지를 누르세요.';
  if(s.phase==='spellCircle')center.lastElementChild.textContent='마법진 · 주문 한 장 무료 사용';
  if(s.phase==='gemStore')center.lastElementChild.textContent='보석 상점 · '+(s.remaining?'거래 후 '+s.remaining+'칸 이동':'속성석 거래');
  if(s.phase==='pathSwitch')center.lastElementChild.textContent='분기 스위치 · 유지 또는 변경을 선택하세요';
  if(s.phase==='towerTarget')center.lastElementChild.textContent='사령탑 · 목표 영지를 터치하세요';
  if(s.phase==='towerDeploy')center.lastElementChild.textContent='사령탑 · '+(s.towerAt+1)+'번 영지 · 하단 손패에서 선택';
  if(selectingSpellMapTarget()&&targets.size){
    const prompt={dcWallTransform:'방어형으로 바꿀 크리처를 선택하세요',turntothewall:'방어형으로 바꿀 크리처를 선택하세요',polymorph:'변신시킬 크리처를 선택하세요',intrusion:'인트루드로 침략할 적 영지를 선택하세요',reflection:'반사를 걸 크리처를 선택하세요',replace:'교체할 크리처가 있는 영지를 선택하세요',trade:s.tradeFrom==null?'교환할 내 영지를 선택하세요':'같은 레벨의 적 영지를 선택하세요',remission:'경유할 게이트를 선택하세요',magicalleap:'이동할 칸을 선택하세요',blasttrap:'함정을 놓을 영지를 선택하세요',energyfield:'결계를 걸 영지를 선택하세요',magicshelter:'방마벽을 걸 영지를 선택하세요',metalform:'금속화할 크리처를 선택하세요',temptation:'영지 능력을 빌릴 크리처를 선택하세요',beginspolymorph:'변신시킬 크리처를 선택하세요',debility:'기본 ST를 낮출 크리처를 선택하세요',debilitystrong:'기본 ST와 최대 HP를 낮출 크리처를 선택하세요',chariot:s.phase==='teleMove'?'도착 영지를 선택하세요':'이동할 크리처를 선택하세요',telekinesis:s.phase==='teleMove'?'인접한 도착 영지를 선택하세요':'강제로 이동시킬 크리처를 선택하세요'};
    center.lastElementChild.textContent=prompt[s.spellEffect]||'비술을 새길 크리처를 선택하세요';
  }
  center.dataset.rolled=String(!!s.die||s.phase==='over');
}
function stopWalk(){
  if(!activeWalk)return;
  const {sprite,pawn,animation,counter}=activeWalk;
  counter?.done();
  activeWalk=null;
  $('map').classList.remove('walk-camera');
  animation?.cancel();
  sprite.remove();
  $('game').classList.remove('walking');
  if(pawn)pawn.style.visibility='';
  $('game').inert=false;
}

async function walkPath(move){
  const root=$('map'),tiles=[...root.querySelectorAll('.tile')];
  const pawn=root.querySelector('.pawn[data-seat="'+move.seat+'"]');
  const sprite=el('img',null,'walking-cepter');
  sprite.alt='';sprite.src=cepterWalkImage(s,move.seat);
  const walk={sprite,pawn,animation:null,seat:move.seat,game:matchKey()};
  activeWalk=walk;
  holdGame();$('game').classList.add('walking');
  const counter=stepCounter(move.path.length-1);walk.counter=counter;
  try{
    // A picture that fails gives way to the still figure; one that never arrives (a weak line) does not hold the table:
    // the board then simply shows the move.
    const inTime=()=>Promise.race([sprite.decode(),new Promise((_,no)=>setTimeout(()=>no(Error('walk picture late')),1800))]);
    try{await inTime();}
    catch{
      sprite.src='art/cept-standing-'+standingFigures[move.seat]+'.webp';
      await inTime();
    }
    if(activeWalk!==walk)return;
    root.append(sprite);
    if(pawn)pawn.style.visibility='hidden';
    root.querySelector('.current-step')?.classList.remove('current-step');
    tiles[move.path[0]].classList.add('current-step');
    // The walker stands where it starts and is carried by a transform from there, which the compositor draws without
    // laying out or repainting the board; the camera glides at the walker's pace, step for step.
    let base=null,facing='';
    const stepMs=briefOn(move.seat)||fastPlay?130:paced(200);
    root.classList.add('walk-camera');root.style.setProperty('--walk-step',stepMs+'ms');
    // What a step changes on the board is written at the start of the next one, after the camera has read the
    // layout, so each step costs one layout instead of two.
    let settled=null;
    for(let step=1;step<move.path.length;step++){
      const from=tiles[move.path[step-1]],to=tiles[move.path[step]];
      const point=(tile,[fx,fy])=>[
        tile.offsetLeft-tile.offsetWidth/2+tile.offsetWidth*fx,
        tile.offsetTop+tile.offsetHeight*fy
      ];
      const start=step===1&&pawn?[parseFloat(pawn.style.left)/100,parseFloat(pawn.style.top)/100]:[.5,.58];
      const destination=move.path[step];
      focusMapTile(destination);
      settled?.();settled=null;
      const occupants=s.players.flatMap((p,i)=>p.pos===destination?[i]:[]);
      const end=step===move.path.length-1?pawnFoot(destination,move.seat,occupants):[.5,.58];
      const [x,y]=point(from,start),[endX,endY]=point(to,end);
      sprite.style.zIndex=String(Math.max(+from.style.zIndex,+to.style.zIndex)+1);
      if(!base){base=[x,y];sprite.style.left=x+'px';sprite.style.top=y+'px';}
      if(endX!==x)facing=endX<x?' scaleX(-1)':'';
      const at=(px,py)=>'translate('+(px-base[0])+'px,'+(py-base[1])+'px)'+facing;
      const jumping=C.board(s).transit?.[move.path[step-1]]===destination||move.shrineWarp&&step===move.path.length-1;
      if(jumping&&!walk.skip){
        paintMapAccent(root,'portal',x,y,Math.max(66,from.offsetWidth));
        paintMapAccent(root,'portal',endX,endY,Math.max(66,to.offsetWidth));
      }
      playEffect(jumping?'warp':'step');
      const frames=jumping?[{transform:at(x,y),opacity:1},{transform:at(x,y),opacity:0,offset:.49},{transform:at(endX,endY),opacity:0,offset:.5},{transform:at(endX,endY),opacity:1}]:[{transform:at(x,y)},{transform:at(endX,endY)}];
      if(walk.skip)continue;
      walk.animation=sprite.animate(frames,{duration:stepMs,fill:'forwards'});
      await walk.animation.finished;
      // The walker keeps its place between steps, so nothing jumps back for a frame.
      sprite.style.transform=at(endX,endY);
      walk.animation.cancel();
      const left=move.path.length-1-step;
      settled=()=>{from.classList.remove('current-step');to.classList.add('current-step');counter?.set(left);};
    }
    settled?.();
  }catch{/* A cancelled walk or missing sprite falls back to the current board. */}
  finally{if(activeWalk===walk){stopWalk();render();}}
}

function sideName(j){return s.teams?String.fromCharCode(65+s.teams[j])+'팀':s.players[j].name;}
function winLabel(){
  const result=C.outcome(s);
  return result.winners.length?sideName(result.winners[0])+' 승리':result.tie?'공동 1위 · 승자 없음':'승자 없음';
}
// Draws the table. A fault while drawing is told of and tried again; it never leaves a computer's turn waiting for good.
function render(){
  if(pageQuery?.get('lab')==='1')return;
  if($('game').hidden){clearTimeout(timer);return;}
  try{if(room?.pad)paintPad();else paintTable();faults=0;}
  catch(error){
    reportFault(error);
    if(++faults>2)showFault();
    else{clearTimeout(timer);timer=setTimeout(()=>{if(!mapPlayback&&!activeWalk)$('game').inert=false;render();},700);}
    return;
  }
  restoreFocus();
}
function paintTable(){
  clearTimeout(timer);
  // A match on the screen has the machine to itself: a battle still being drawn ahead is dropped.
  coolTable();
  // Where the hand lies is read before anything is changed, while the browser still knows the layout: read later, it
  // would lay the whole page out once more in the middle of the drawing.
  const stripBefore=handPlaces(handPeek,'.peek-card'),trayBefore=handPanel.open?handPlaces($('hand'),'.card'):null;
  if(s?.newVoyage?.practice?.done){comparePractice();return;}
  cameraDeferred=true;barkHeld=true;
  // A redraw that ends early still places the camera and fits the story line.
  queueMicrotask(()=>{
    if(cameraDeferred){cameraDeferred=false;focusMapTile(cameraTile);}
    if(barkHeld){barkHeld=false;if(barkLate)fitStoryBark();}
  });
  mapRoll.hidden=true;
  const symbolPreview=currentSymbolMapTrade();
  symbolMapReturn.hidden=!symbolPreview;
  if(symbolPreview)symbolMapReturn.textContent=symbolPreview.label||'호부 거래로 돌아가기';
  // Only a dedicated screen can keep its own hand visible during another seat's turn.
  // A shared table screen has no reader: it shows the hand of whoever is to move.
  const reader=room?(room.table?null:room.seat):s.players.filter(q=>!q.ai).length===1?s.players.findIndex(q=>!q.ai):null;
  if(pending||C.isComputer(s,C.actor(s))||room&&room.seat!==C.actor(s)){
    $('buttons').replaceChildren();$('hint').textContent='';
    if(reader==null){
      $('hand').replaceChildren();$('detail').replaceChildren();$('handTitle').textContent='손패';handPeek.replaceChildren();
      if($('cardDialog').open)$('cardDialog').close();
    }
  }
  syncStageMusic();
  syncActionSound(s,reader!=null&&s.phase==='over'&&!C.outcome(s).winners.includes(reader));
  $('map').querySelectorAll('.route-arrow,.route-stop,.table-number').forEach(b=>b.remove());$('game').classList.remove('routing');
  // Another device may already have played on: the walk on screen is finished first, then what came next is shown.
  if(activeWalk&&activeWalk.game===matchKey()&&!document.hidden)return;
  if(presentMapEffect(s.mapEffect))return;
  const move=s.lastMove;
  if(move&&move.sequence!==seenMove){
    stopWalk();seenMove=move.sequence;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)playEffect('step');
    if(move.path.length>1&&s.players[move.seat].pos===move.path.at(-1)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      walkPath(move);return;
    }
  }
  if(activeWalk)return;
  $('game').classList.remove('deciding');aimHeld=-1;
  // A hand left open does not follow the turn to the next cepter.
  const holder=s.round+':'+s.turn;
  if(handTurn.game!==matchKey()||handTurn.key!==holder){if(handTurn.game&&!s.battle&&handPanel.open)handPanel.open=false;handTurn={game:matchKey(),key:holder};}
  const i=C.actor(s),p=s.players[i],over=s.phase==='over',local=!C.isComputer(s,i)&&!pending&&!over&&(!room||room.seat===i&&!room.busy);
  $('mapViews').hidden=!!s.battle;if(s.battle||pending||s.phase==='over'){
    sharedPicker.hidden=true;
    for(const modal of document.querySelectorAll('.strategy-sheet[open],.shared-choices[open]'))modal.close();
  }
  let mapTitle=C.board(s).name;
  if(s.newVoyage){
    const {stage,claimed}=s.newVoyage,contract=NewWorld.contracts[stage];
    const current=Math.min(contract[2],NewWorld.objective(s,0,C.board(s)));
    mapTitle+=' · '+contract[0]+' '+(claimed?.[0]?'✓':current+'/'+contract[2]);
    $('mapName').title=contract[1]+' · +'+NewWorld.reward(stage)+'G';
  }
  setText($('mapName'),mapTitle);
  const deviceLine=s.newVoyage?NewWorld.forecast(s):'';
  $('round').classList.toggle('device-now',s.newVoyage?.deviceNote?.round===s.round);
  $('round').title=s.shuffleNextRound?'다음 라운드부터 진행 순서가 바뀝니다.':s.turnOrder?.map(seat=>s.players[seat].name).join(' → ')||'';
  setText($('round'),(s.overtime||s.suddenDeathArmed?'서든데스 · ':'')+(s.roundLimit&&!s.overtime?s.round+'/'+s.roundLimit:s.round)+'라운드 · 목표 '+s.target+'G'+(deviceLine?' · '+deviceLine:''));
  setText($('gameTitle'),s.newVoyage?(s.newVoyage.practice?'승부처 연습 · ':'NEW 컬드셉트 · ')+(s.newVoyage.stage+1)+'장':$('editionChoice').selectedOptions[0].textContent);
  const handSeat=over?null:reader??(local?i:null);
  if(pending||over)handPanel.open=false;
  $('seats').style.setProperty('--seat-count',s.players.length);
  // Three or four seats take the whole width of a phone, one row below the title and the tools.
  matchHud.classList.toggle('many-seats',s.players.length>2);
  const openSeat=j=>{seatSummary(j);$('seatDialog').dataset.seat=j;$('seatDialog').showModal();};
  $('handSeatInfo').hidden=handSeat==null;
  $('handSeatInfo').onclick=()=>openSeat(handSeat);
  const seatOrder=Array.from(s.turnOrder||s.players.keys()),activeAt=Math.max(0,seatOrder.indexOf(i));
  swapChildren($('seats'),seatOrder.map((j,at)=>{
    const v=s.players[j],ownHand=j===handSeat;
    const box=btn('',()=>{if(ownHand)handPanel.open=!handPanel.open;else openSeat(j);},'seat'+(i===j?' active':'')),wealth=C.total(s,j);
    // Turns still to come, counted from the player now moving (Begins lines the panels up this way).
    box.style.setProperty('--turn-step',(at-activeAt+seatOrder.length)%seatOrder.length);
    box.dataset.hudSeat=j;
    if(ownHand){
      box.setAttribute('aria-controls','handPanel');
      box.setAttribute('aria-expanded',String(handPanel.open));
    }else box.setAttribute('aria-haspopup','dialog');
    box.setAttribute('aria-label',v.name+' · 총마력 '+wealth+'G · '+(ownHand?'손패':'셉터 정보'));
    box.style.setProperty('--color',colors[j]);box.style.setProperty('--progress',Math.max(0,Math.min(100,100*wealth/s.target))+'%');
    const name=el('b',v.name);name.title=v.name+(s.teams?' · '+String.fromCharCode(65+s.teams[j])+'팀':'');
    if(s.teams)name.append(el('em',String.fromCharCode(65+s.teams[j])+'팀','seat-team'));
    const cash=el('span',null,'seat-cash');cash.append(el('i','마력 '),v.cash+'G');
    const total=el('span',null,'seat-wealth');total.append(el('i',s.teams?'팀 총 ':'총 '),wealth+'G');
    box.append(seatFace(j,v.name),name,cash,total);
    if(wealth>=s.target)box.append(el('small','성 귀환 시 승리','castle-goal'));
    const symbols=v.symbols.reduce((a,b)=>a+b,0);if(symbols)box.append(el('small',(C.board(s).gemStore?'속성석 ':'호부 ')+symbols));
    // The original's score panel: a rank in the cepter's colour and a letter for every fort or gate passed this lap.
    const rank=el('i',String(1+s.players.filter((_,k)=>C.total(s,k)>wealth).length),'seat-rank');box.prepend(rank);
    const marks=checkpointMarks(j);if(marks)box.append(marks);
    return box;
  }),true);
  if($('seatDialog').open)seatSummary(Number($('seatDialog').dataset.seat));
  placeHandPanel();
  map();setText($('who'),over?winLabel():p.name+' 차례');
  const endSummary=s.endReason==='roundLimit'?'제한 라운드 종료':s.endReason==='suddenDeath'?'서든데스 · 마력 고갈':null;
  $('hint').textContent=over?(endSummary?endSummary+(C.outcome(s).tie?' · 총마력 동률이라 승자가 없습니다.':' · 총마력으로 순위를 결정했습니다.'):'목표 총마력을 가지고 성에 귀환했습니다.'):pending?'다음 셉터에게 기기를 건네세요.':C.isComputer(s,i)?'AI가 행동을 선택하고 있습니다.':room&&room.seat!==i?p.name+'의 입력을 기다립니다.':selectingTerritoryMove()?(s.territoryMove||s.secretTravel?'지도에서 이동할 땅을 누르세요.':'지도에서 이동시킬 내 크리처를 누르세요.'):selectingSecretPlayer()?'비술을 적용할 셉터를 고르세요.':s.phase==='spellTarget'&&s.spellEffect==='magicalleap'?'지도에서 이동할 칸을 고르세요.':s.phase==='spellTarget'&&s.spellEffect==='trade'?(s.tradeFrom==null?'교환할 내 영지를 누르세요.':'지도에서 같은 레벨의 적 영지를 누르세요.'):s.phase==='bookWorm'&&s.cloudGizmo?'대상 셉터의 손패에서 교체할 카드 한 장을 고르세요.':hints[s.phase];
  if(local&&s.immediateAt!=null)$('hint').textContent=(s.immediateAt+1)+'번 영지 · 즉시 능력으로 영지 명령을 사용할 수 있습니다.';
  if(local&&s.phase==='spell'&&s.doublecast==='ready')$('hint').textContent='연속 주문 사용 가능 · 주문을 더 쓰거나 주사위를 굴리세요.';
  if(room?.busy)$('hint').textContent='선택을 반영하고 있습니다.';
  const limited=s.players[reader??i]?.evoOpeningLimited;
  if(limited)$('hint').textContent+=' · 동맹 한도로 에보 '+limited+'장을 기본 크리처로 교체했습니다.';
  const controls=$('buttons');controls.replaceChildren();
  if(pending){
    const handover=btn('내 차례 확인',()=>{pending=false;if(C.armClock(s,Date.now(),true))save();render();},'primary');
    handover.setAttribute('aria-label',p.name+' · 내 차례 확인');controls.append(handover);
  }
  if(over){
    if((s.replay?.steps.length||s.replayAvailable)&&typeof replayResult==='function')
      replayResult(controls,s.replay,room?.id);
    if(s.newVoyage&&typeof newVoyageResult==='function')newVoyageResult(controls,s);
    if(s.campaign&&typeof campaignResult==='function')campaignResult(controls,s);
    if(!room&&s.ps2Story)ps2StoryResult(controls,s);
    if(!room&&s.editionStory&&typeof editionStoryResult==='function')editionStoryResult(controls,s);
    const verdict=C.outcome(s);
    const standings=el('ol',null,'match-standings');
    standings.setAttribute('aria-label','최종 순위');
    const totals=s.players.flatMap((p,j)=>!s.teams||s.teams.indexOf(s.teams[j])===j?[[j,C.total(s,j)]]:[]);
    const goalWinner=j=>!endSummary&&C.allied(s,j,s.winner);
    totals.sort((a,b)=>Number(goalWinner(b[0]))-Number(goalWinner(a[0]))||b[1]-a[1]);
    let rank=1;
    totals.forEach(([j,wealth],i)=>{
      if(i&&(totals[i-1][1]!==wealth||goalWinner(totals[i-1][0])))rank=i+1;
      const row=el('li');row.append(el('span',(rank===1&&verdict.tie?'공동 ':'')+rank+'위 · '+sideName(j)),el('strong',wealth+'G'));standings.append(row);
    });
    controls.append(standings);
    const analysis=matchGraph(s);if(analysis)controls.append(analysis);
    if(C.evo){
      const earned=rewardEvos(s,room);
      if(earned.length)controls.append(el('p','에보 드래곤 '+earned.map(i=>i+1).join('·')+' · AGE +1 · SP +5','chain-notice'));
    }
    if(s.reward){
      const result=el('details');result.append(el('summary','승리 보상 카드 '+s.reward.length+'장'));
      const grid=el('div',null,'archive-cards');
      for(const id of s.reward){const c=C.cards[id];grid.append(archiveCard(c.catalog.path));}
      result.append(grid);controls.append(result);
    }
    const retry=s.mapGoal&&C.board(s).storyGoal&&s.players.some(p=>!p.ai)&&!s.players.some((v,j)=>!v.ai&&verdict.winners.includes(j));
    const storyFinished=C.edition==='ps2'&&s.mapGoal&&C.board(s).stage===16&&!retry;
    if(storyFinished&&!s.ps2Story)controls.append(el('p','스토리 맵 최종전 클리어','primary story-complete'));
    const nextId=retry?s.mapId:storyFinished?null:C.edition==='ps2'?'ps2-'+(C.board(s).stage+1):C.board(s).next;
    if(!room&&!s.campaign&&!s.ps2Story&&!s.editionStory&&!s.newVoyage&&C.maps[nextId])controls.append(btn((retry?'다시 도전 · ':'다음 스테이지 · ')+C.maps[nextId].name,()=>{
      const book=s.players[0].template;
      const oldStoryBook=s.storyCast&&s.players.some(p=>p.name==='Leo · Revenge')?'story-leo':'story';
      $('mapChoice').value=nextId;
      if(s.mapGoal&&!retry){
        $('alliance').value='auto';
        showStage();lobby();return;
      }
      showStage();
      const previous=s;
      s=C.start(s.players.length,s.players.filter(v=>!v.ai).length,s.mapGoal?0:s.target,nextId,book,
        retry&&s.storyCast?oldStoryBook:s.players.find(p=>p.ai)?.template||book,s.aiLevel||0,s.alliance||'auto',s.roundLimit||0);
      for(let i=1;i<previous.players.length;i++)if(!previous.players[i].ai&&C.validBook(previous.players[i].template))
        C.setOpeningBook(s,i,previous.players[i].template);
      if(previous.localMatch)CepterLocalSetup.apply(s,previous.localMatch);
      C.configureMatch(s,{...previous,recordReplay:true});applyCepterName(s);
      save();enter();
    },'primary'));
    if(!s.newVoyage)controls.append(btn('대국 설정으로',lobby));
  }
  if(local&&p.peek&&C.edition!=='revolt')$('hint').textContent+=' · '+(p.peek.source==='fate'?'페이트':'위저드 아이')+'로 본 순서 '+p.peek.ids.map(id=>C.cards[id].name).join(' → ');
  const choices=local?(room?room.choices:C.choices(s)):[];
  if(local&&C.edition==='ps2'&&s.phase==='fortune'){
    const count=p.bookCount??p.book.length;
    $('hint').textContent='점술관 · 북에 남은 카드 '+count+'장';
    controls.append(el('p',$('hint').textContent));
    for(const [kind,label] of Object.entries({creature:'크리처 점',item:'아이템 점',spell:'스펠 점',skip:'뽑지 않는다'})){
      const action=choices.find(([k,v])=>kind==='skip'?k==='leaveFortune':k==='fortuneDraw'&&v===kind);
      const button=btn(label,()=>{if(action)act(action);});button.disabled=!action;button.dataset.action=kind==='skip'?'leaveFortune':'fortuneDraw';controls.append(button);
    }
  }
  if(local&&s.phase==='shop')shopMenu(controls,choices,p);
  const roll=choices.find(([kind])=>kind==='roll');
  // A decision that must be made opens the menu; beside a roll it waits folded until asked for.
  const mapOnly=!!symbolPreview||C.edition==='dc'&&s.phase==='spellTarget'&&['dcWallTransform','polymorph'].includes(s.spellEffect)&&choices.some(([kind])=>kind==='targetLand');
  const optional=!!roll&&choices.some(([kind])=>kind!=='roll'),anchored=choices.length>0&&!s.battle&&!mapOnly;
  actionMenu.hidden=mapOnly;
  actionMenu.classList.toggle('action-menu',anchored);
  const menuKey=[s.round,s.turn,s.phase,s.logSequence||0,room?.revision||0,optional].join(':');
  if(menuState.game!==s||menuState.key!==menuKey){
    const landTarget=choices.some(([kind])=>kind==='targetLand');
    const specialOnMap=selectingSpellMapTarget()&&(landTarget||s.phase==='teleMove');
    const beginsOnMap=C.edition==='begins'&&(
      landTarget&&['camouflage','chariot','relief','mutation','removecurse','turntothewall','replace'].includes(s.spellEffect)||
      s.spellEffect==='chariot'&&choices.some(([kind])=>kind==='teleTo')||selectingBeginsAbility()
    );
    const spellOnMap=C.hasLandDamage(s.spellEffect)&&landTarget||beginsOnMap;
    const towerOnMap=s.phase==='towerTarget'||s.phase==='towerDeploy';
    const secretOnMap=s.phase==='secretTarget'&&choices.some(([kind])=>kind==='secretLand');
    const routeOnMap=choices.some(([kind])=>kind==='route'||kind==='direction');
    // Any choice of a land is made on the map; the list stays one tap away.
    const landOnMap=choices.some(([kind])=>['targetLand','secretLand','abilityLand','teleTo'].includes(kind));
    const discardOnHand=s.phase==='discard'&&choices.some(([kind])=>kind==='discard');
    menuState={game:s,key:menuKey,open:!optional&&!specialOnMap&&!spellOnMap&&!towerOnMap&&!secretOnMap&&!routeOnMap&&!landOnMap&&!discardOnHand&&!selectingTerritoryMove()};
    if(landOnMap||discardOnHand)handPanel.open=false;
    if(routeOnMap)handPanel.open=false;
    if(towerOnMap&&choices.length)handPanel.open=false;
    if(spellOnMap||specialOnMap)handPanel.open=false;
    // A card bubble left open from reading the hand must not cover a new decision.
    if(choices.length&&$('detail').classList.contains('card-popup'))focusCard=-1;
  }
  showPickBanner(choices,local);
  actionToggle.setAttribute('aria-expanded',String(anchored&&menuState.open));
  actionToggle.setAttribute('aria-label',anchored&&menuState.open?'행동 메뉴 접기':'행동 메뉴 열기');
  if(roll){
    mapRoll.hidden=false;
    mapRoll.onclick=()=>spinThenRoll(roll);
    const worst=s.newVoyage&&typeof NewGuide!=='undefined'?NewGuide.risk(s,C):null;
    if(worst)mapRoll.dataset.risk='최고 통행료 '+worst.toll+'G';else delete mapRoll.dataset.risk;
    mapRoll.classList.toggle('risky',!!worst&&worst.toll>=s.players[s.turn].cash);
    mapRoll.setAttribute('aria-label','주사위 굴리기'+(worst?' · 닿을 수 있는 최고 통행료 '+worst.toll+'G':''));
    focusMapTile(cameraTile);
  }
  const kinds=[...new Set(choices.map(a=>a[0]))];
  for(const k of kinds){
    if(k==='buyCard'||k==='roll'||C.edition==='ps2'&&s.phase==='fortune')continue;
    const group=choices.filter(a=>a[0]===k);
    if(k==='direction'||k==='route'){drawRouteArrows(group);const routes=el('div',null,'route-options');routes.append(...group.map((a,n)=>routeOption(a,n+1)));controls.append(routes);continue;}
    if(['buySymbol','sellSymbol','liquidate','buyGem','sellGem','stealGem'].includes(k)){symbolTrade(group,p,controls);continue;}
    commandGroup(group,p,controls);
  }
  // During another cepter's turn that hand lies open on the table, as every hand does in the original.
  // As on the original, the hand of the cepter whose turn it is rises at the foot of the screen, in that cepter's
  // colour and under its name; the reader's own hand comes back with the reader's turn.
  // When the reader must act during another cepter's turn (a Saga discard over the limit, a debt sale), the reader's own hand rises instead.
  const watchSeat=!pending&&!over&&!s.battle&&!(local&&i!==s.turn)&&(room?room.seat!==s.turn:C.isComputer(s,s.turn))?s.turn:null,shownSeat=watchSeat??handSeat;
  // The shared screen lists every hand at its side, so the strip at the foot does not lie on the lands.
  handStripSeat=room?.table?null:shownSeat;
  const owner=shownSeat==null?null:s.players[shownSeat];
  for(const part of [handPanel,handPeek]){
    part.classList.toggle('watching',watchSeat!=null);
    if(watchSeat==null)part.style.removeProperty('--seat');else part.style.setProperty('--seat',colors[watchSeat]);
  }
  // Where each card of the hand lay before this redraw, so that it can slide from there.
  const steadyHand=handMotion.seat===shownSeat&&!handMotion.battle&&!s.battle&&!pending,discarding=handMotion.phase==='discard';
  // The hand at the foot is measured only when it is about to change, so an unchanged hand costs no layout.
  const trayPlaces=handPanel.open?trayBefore||handPlaces($('hand'),'.card'):new Map(),placeCount=new Map();
  let stripPlaces=new Map(),stripChanged=false;
  const placeOf=id=>{const n=placeCount.get(id)||0;placeCount.set(id,n+1);return id+':'+n;};
  const hand=$('hand'),handScroll=handPanel.open?hand.scrollLeft:0;hand.replaceChildren();setText($('handTitle'),owner?owner.name+'의 손패 · '+owner.hand.length+'장':'손패');
  setText($('handCount'),owner?String(owner.hand.length):'');
  $('detail').textContent='';
  // While a card is being chosen, the ones that cannot be used now are dimmed.
  const usable=new Set(choices.flatMap(a=>['cast','equip','summon','invade','discard','sacrifice'].includes(a[0])?[a[1]]:a[0]==='exchange'?[a[2]]:[]));
  const judging=local&&handSeat===i&&['spell','land','attack','defend','discard','sacrifice','towerDeploy'].includes(s.phase);
  if(owner){owner.hand.forEach((id,j)=>{const c=C.cards[id],b=btn('',()=>{
      focusCard=j;
      for(const [slot,card] of [...hand.querySelectorAll('.card')].entries()){
        card.classList.toggle('active',slot===j);card.setAttribute('aria-pressed',String(slot===j));
      }
      for(const select of controls.querySelectorAll('select[data-action]')){
        const options=choices.filter(a=>a[0]===select.dataset.action);
        const match=options.findIndex(a=>['cast','equip','discard','invade','summon'].includes(a[0])&&a[1]===j);
        if(match>=0){select.value=match;select.onchange();}
      }
      showHandSelection(owner,choices);
    },'card'+(j===focusCard?' active':''));const ready=choices.find(([kind,index])=>index===j&&['cast','equip','summon','invade'].includes(kind));
    const type=c.kind==='creature'?cardElements(c)+' · 크리처':c.kind==='item'?'아이템':'주문';
    const availability={cast:'주문 사용 가능',equip:'장비 가능',summon:'소환 가능',invade:'침략 가능'};
    if(ready?.[0]==='equip'){
      const preview=()=>previewBattleEquipment(p.hand[j]);
      b.addEventListener('focus',preview);b.addEventListener('pointerenter',preview);
      b.addEventListener('click',preview);
    }
    b.classList.toggle('ready',!!ready);b.classList.toggle('unusable',judging&&!usable.has(j));b.setAttribute('aria-pressed',String(j===focusCard));
    b.dataset.place=placeOf(id);b.dataset.inspect=id;
    b.append(cardSeal(id),el('span',ready?availability[ready[0]]:type,'card-type'),el('b',c.name),el('span',stats(c)),el('span',C.price(owner,c,s,!s.battle)+' G'));hand.append(b);});
    showHandSelection(owner,choices);if(handScroll)hand.scrollLeft=handScroll;
  }else hand.append(el('span',over?'대국이 끝났습니다.':'본인 차례에 표시됩니다.','muted'));
  if(owner&&typeof showHandCombos==='function')showHandCombos(hand,owner.hand);
  // The closed hand still shows the top of every card along the bottom edge; a tap opens the tray on that card.
  const strip=[];placeCount.clear();
  // Over the limit, the card to discard is chosen in the hand itself, as on the original.
  const discardHere=local&&s.phase==='discard'&&owner&&shownSeat===C.actor(s)&&!pending&&choices.some(a=>a[0]==='discard');
  if(!discardHere)discardPick=-1;else if(discardPick>=owner.hand.length)discardPick=-1;
  handPeek.classList.toggle('discarding',!!discardHere);
  paintDiscardBar(discardHere?owner:null,choices);
  // The shared screen never shows this strip, so there it is not built.
  const stripOwner=room?.table||s.battle?null:owner;
  if(stripOwner&&watchSeat!=null)strip.push(el('span',owner.name.split(' · ')[0]+'의 손패','peek-owner'));
  if(stripOwner)owner.hand.forEach((id,j)=>{
    const ready=choices.find(([kind,index])=>index===j&&['cast','equip','summon','invade'].includes(kind));
    const card=btn('',()=>{
      if(discardHere){discardPick=discardPick===j?-1:j;render();return;}
      focusCard=focusCard===j?-1:j;render();
    },'peek-card'+(j===focusCard&&!handPanel.open?' active':'')+(ready?' ready':'')+(judging&&!usable.has(j)&&!discardHere?' unusable':'')+(discardHere&&discardPick===j?' picked':''));
    card.setAttribute('aria-label',C.cards[id].name+(ready?' · '+({cast:'주문 사용 가능',equip:'장비 가능',summon:'소환 가능',invade:'침략 가능'})[ready[0]]:''));
    const face=cardSeal(id);face.alt='';card.dataset.place=placeOf(id);card.dataset.inspect=id;
    if(hand.children[j]?.classList.contains('combo-ready'))card.classList.add('combo-ready');
    card.append(face);strip.push(card);
  });
  {
    const now=handPeek.children;
    if(now.length!==strip.length||strip.some((node,k)=>!sameNode(now[k],node))){stripPlaces=stripBefore;handPeek.replaceChildren(...strip);stripChanged=true;}
  }
  placeCardPopup();
  if(local&&s.players.some(v=>v.ai)){
    const key=[s.round,s.turn,i,!!s.battle].join(':');
    if(cueSeen!==key){cueSeen=key;if(!C.isComputer(s,s.turn)||s.battle)turnCue(s.battle?'':s.turn===i?(s.phase==='spell'||s.phase==='roll'?'내 차례':''):'방어 차례');}
  }
  // Another cepter's turn is named as it begins.
  if(!pending&&!over&&!s.battle){
    const key=s.round+':'+s.turn;
    if(turnSeen.game!==matchKey()||turnSeen.key!==key){
      const fresh=turnSeen.game===matchKey();turnSeen={game:matchKey(),key};
      if(fresh&&(C.isComputer(s,s.turn)||room&&room.seat!==s.turn))turnCue(s.players[s.turn].name+'님의 턴입니다',s.turn);
    }
  }
  paintHandRail(handStripSeat,openSeat,room?.table?null:handSeat);
  presentChainInfo();presentDevice();presentLapBonus();presentGoalReached();presentSymbolPrices();
  presentDraw(handSeat);
  // A draw still waiting to be shown (behind the plate naming the turn, or windows being read) holds the roll and
  // the commands back, so the turn cannot move on before its card is seen.
  {
    const d=s.drawEvent;
    $('game').classList.toggle('draw-pending',!!d&&!(seenDraw.game===s&&seenDraw.sequence===d.sequence)&&s.turn===d.seat&&
      ['spell','discard'].includes(s.phase)&&!s.battle&&!pending&&s.players[d.seat]?.hand.length===d.hand);
  }
  raiseTurnHand(shownSeat);
  // In battle the hand is spread in the dock, and the stage keeps clear of it.
  if(s.battle){
    handPanel.dataset.before='';
    // The height the menu had on the map would cut the hand in the dock.
    actionMenu.style.maxHeight='';
    handPanel.open=!!owner&&!pending;
  }else if(handPanel.dataset.before!=null){
    handPanel.open=false;delete handPanel.dataset.before;
    document.querySelector('.atlas')?.style.removeProperty('--battle-bar');
  }
  {
    const lines=s.log.length?s.log:['아직 진행 기록이 없습니다.'],key=lines.join('\n');
    if($('log').dataset.shown!==key){$('log').dataset.shown=key;$('log').replaceChildren(...lines.map(t=>el('li',t)));}
  }
  presentIntro();presentVictory();
  // A line said now is placed together with the camera below.
  const renamed=typeof campaignTalk==='function'&&campaignTalk()===true;
  cameraDeferred=false;
  if(!s.battle)focusMapTile(cameraTile);
  // The shared screen shows the ways and lands being chosen from; the choice itself is made on the phone. They are put
  // where the lands lie, which is known once the camera has had the page laid out.
  if(room?.table&&!s.battle){
    const map=$('map'),ways=room.choices.filter(([kind])=>kind==='direction'||kind==='route');
    const marks=[...mapTouch.targets.keys()].map(n=>{
      const tile=map.children[n],mark=el('span',String(n+1),'table-number');
      mark.style.left=100*tile.offsetLeft/map.clientWidth+'%';mark.style.top=100*(tile.offsetTop+tile.offsetHeight/2)/map.clientHeight+'%';return mark;
    });
    if(ways.length)drawRouteArrows(ways);
    map.append(...marks);
  }
  // Cards that moved in the hand glide from where they were. This comes after the camera, when nothing is changed any
  // more, so the browser lays the page out once for both.
  settleHand(hand,'.card',trayPlaces,steadyHand,discarding);if(stripChanged)settleHand(handPeek,'.peek-card',stripPlaces,steadyHand,discarding);
  // Another cepter's hand slides up into view when the strip changes hands.
  if(handMotion.seat!==shownSeat&&shownSeat!=null&&handMotion.seat!=null&&!s.battle&&!pending&&handPeek.offsetWidth&&!calmMotion()){
    handPeek.animate([{transform:'translateY(70%)',opacity:0},{transform:'none',opacity:1}],{duration:280,easing:'cubic-bezier(.2,.8,.3,1)'});
  }
  handMotion={seat:pending?null:shownSeat,battle:!!s.battle,phase:s.phase};
  barkHeld=false;if(barkLate)fitStoryBark();
  if(typeof VoyageGuide!=='undefined')VoyageGuide.after(choices,local);
  // Seats that took a story name during this drawing are drawn again with it.
  if(renamed)queueMicrotask(()=>{if(talkGame===s)render();});
  if(fastPlay&&local&&!room&&choices.length===1&&['pass','pay','continue'].includes(choices[0][0])){
    const forced=choices[0];
    timer=setTimeout(()=>{if(fastPlay)act(forced);},forced[0]==='continue'?battleReplayDuration(s.battle)+1100:750);
  }
  // A computer waits while the card it drew is being shown.
  if((!room||room.table)&&!over&&C.isComputer(s,i)){
    const quick=briefTurn(i),drawStay=quick?650:fastPlay?800:paced(1500);
    timer=setTimeout(room?.table?()=>CepterCloudRoom.computerTurn():computerMove,(quick?180:fastPlay?160:paced(520))+(s.phase==='result'?battleReplayDuration(s.battle):0)+(document.querySelector('.draw-show.other')?drawStay:0)+(s.drawEvent&&seenDraw.sequence!==s.drawEvent.sequence&&s.turn===s.drawEvent.seat&&['spell','discard'].includes(s.phase)?Math.max(0,turnCueUntil-Date.now())+drawStay:0)+(quick?Math.min(600,readingLeft()):fastPlay?Math.min(1200,readingLeft()):readingLeft()));
  }
}

// A font is read from disk the first time some text needs it, and that stalls the frame that first shows it: the
// opening of the first battle, whose names, versus plate and result use weights and faces seen nowhere before, waited
// about 50 ms at a quarter of desktop speed. While the page is idle, each face its style sheets ask for is laid out once
// in a hidden line, a few per idle moment, so later frames find them already loaded.
(function warmFonts(){
  const idle=typeof requestIdleCallback==='function'?f=>requestIdleCallback(f,{timeout:5000}):f=>setTimeout(()=>f({timeRemaining:()=>10}),800);
  const faces=new Map(),body=getComputedStyle(document.body).fontFamily;
  const visit=rules=>{
    for(const rule of rules){
      const st=rule.style;
      if(st&&(st.fontFamily||st.fontWeight||st.fontStyle)){
        const face=[st.fontStyle||'normal',st.fontWeight||'400',st.fontFamily||body];
        faces.set(face.join('|'),face);
      }
      if(rule.cssRules)visit(rule.cssRules);
    }
  };
  for(const sheet of document.styleSheets){try{visit(sheet.cssRules);}catch{}}
  const queue=[...faces.values()];if(!queue.length)return;
  const host=document.createElement('div');host.setAttribute('aria-hidden','true');
  host.style.cssText='position:fixed;left:-9999px;top:0;width:200px;visibility:hidden;pointer-events:none;contain:content';
  const step=deadline=>{
    if(!host.isConnected)document.body.append(host);
    while(queue.length&&deadline.timeRemaining()>4){
      const [style,weight,family]=queue.shift(),line=document.createElement('span');
      line.style.cssText='display:block;font-size:16px';line.style.fontStyle=style;line.style.fontWeight=weight;line.style.fontFamily=family;
      line.textContent='VS 승리 셉터 12 ★ ⚔ ♥ ▲ ▼ → −';host.append(line);host.offsetWidth;
    }
    if(queue.length)idle(step);else host.remove();
  };
  idle(step);
})();

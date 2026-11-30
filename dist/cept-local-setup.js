/* Local match setup. Saved practice books and opponents are edition-specific. */
const CepterLocalSetup=(()=>{
  const storageKey='cept-local-setup-v1-'+C.edition;
  const formats={
    open:{title:'자유 구성',check:()=>true},
    varied:{title:'다양한 구성 · 카드당 최대 2장',check:cards=>cards.every(card=>cards.filter(other=>other===card).length<=2)},
    noExtra:{title:'일반 북 · E 등급 제외',check:cards=>cards.every(card=>card.catalog?.rarity!=='E')},
    spellLimit:{title:'주문 절제 · 최대 12장',check:cards=>cards.filter(card=>card.kind==='spell').length<=12},
    lowRare:{title:'희귀 카드 제한 · R/E 합산 최대 8장',check:cards=>cards.filter(card=>['R','E'].includes(card.catalog?.rarity)).length<=8},
    creatures:{title:'영지 중심 · 크리처 25장 이상',check:cards=>cards.filter(card=>card.kind==='creature').length>=25},
    gearLimit:{title:'가벼운 장비 · 아이템 최대 8장',check:cards=>cards.filter(card=>card.kind==='item').length<=8},
    noWeapons:{title:'무기 없는 대전 · 무기 제외',check:cards=>cards.every(card=>card.kind!=='item'||card.category!=='weapon')},
    lowCost:{title:'낮은 비용 · 인쇄 비용 100G 이하',check:cards=>cards.every(card=>card.cost<=100)},
    mixed:{title:'고른 구성 · 크리처·아이템·주문 각각 8장 이상',check:cards=>['creature','item','spell'].every(kind=>cards.filter(card=>card.kind===kind).length>=8)}
  };
  const styles={balanced:'균형',pressure:'침략 우선',builder:'영지 성장'};
  let stored={profiles:[],practice:null};
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null');
    if(saved){
      if(C.validBook(saved.practice))stored.practice=saved.practice;
      if(Array.isArray(saved.profiles))stored.profiles=saved.profiles.filter(p=>p&&typeof p.name==='string'&&Object.hasOwn(styles,p.style)&&C.validBook(p.book)).slice(0,10);
    }
  }catch{}
  function persist(message){
    status.textContent=message;
    try{localStorage.setItem(storageKey,JSON.stringify(stored));}
    catch{status.textContent=message+' · 이 창에서만 유지됩니다.';}
  }

  const section=el('details',null,'local-match-options');
  const format=el('select'),profiles=el('select'),name=el('input'),style=el('select'),usePractice=el('input');
  const status=el('p');status.setAttribute('role','status');
  name.maxLength=24;name.autocomplete='off';usePractice.type='checkbox';
  function field(title,input){
    const label=el('label',title+' ');label.append(input);return label;
  }
  for(const [id,entry] of Object.entries(formats))format.add(new Option(entry.title,id));
  for(const [id,label] of Object.entries(styles))style.add(new Option(label,id));
  function refresh(index=-1){
    profiles.replaceChildren(new Option('기본 AI / 새 상대 저장',''),...stored.profiles.map((p,i)=>new Option(p.name,String(i))));
    profiles.value=index<0?'':String(index);
    const profile=stored.profiles[index];
    name.value=profile?.name||'';style.value=profile?.style||'balanced';
    usePractice.disabled=!stored.practice;
  }
  profiles.onchange=()=>refresh(profiles.value===''?-1:Number(profiles.value));
  function copyBook(){
    const book=chosenBook();
    if(!C.validBook(book)){status.textContent='대국 설정에서 유효한 북을 먼저 선택하세요.';return null;}
    return book.slice();
  }
  const saveOpponent=btn('현재 선택 북으로 상대 저장',()=>{
    const label=name.value.trim(),index=profiles.value===''?-1:Number(profiles.value);
    if(!label){status.textContent='상대 이름을 입력하세요.';name.focus();return;}
    if(index<0&&stored.profiles.length===10){status.textContent='저장한 상대 10명 중 한 명을 선택해 편집하세요.';return;}
    const book=copyBook();if(!book)return;
    const slot=index<0?stored.profiles.length:index;
    stored.profiles[slot]={name:label,style:style.value,book};
    refresh(slot);persist('상대를 저장했습니다.');
  });
  const practice=btn('현재 선택 북을 연습 북에 복사',()=>{
    const book=copyBook();if(!book)return;
    stored.practice=book;usePractice.disabled=false;usePractice.checked=true;persist('연습 북을 저장했습니다.');
  });
  section.append(el('summary','커스텀 대국 · 상대와 연습 북'),field('대전 형식',format),field('AI 상대',profiles),
    field('상대 이름',name),field('AI 성향',style),saveOpponent,practice,field('저장한 연습 북으로 대전',usePractice),status);
  $('config').insertBefore(section,$('config').querySelector('.match-start'));
  refresh();

  function preferences(){
    return {format:format.value,practice:usePractice.checked?stored.practice:null,profile:profiles.value===''?null:stored.profiles[Number(profiles.value)]};
  }
  function apply(game,options){
    const rule=formats[options.format]||formats.open;
    for(const [seat,player] of game.players.entries()){
      if(!rule.check(player.template.map(id=>C.cards[id])))throw Error((seat+1)+'번 좌석 북이 대전 형식에 맞지 않습니다. '+rule.title);
      if(!player.ai||!options.profile)continue;
      player.name=options.profile.name+(game.players.filter(p=>p.ai).length>1?' '+(seat+1):'');
      player.aiStyle=options.profile.style;
    }
    game.localMatch={format:options.format,profile:options.profile?{name:options.profile.name,style:options.profile.style}:null};
  }
  return {preferences,apply};
})();

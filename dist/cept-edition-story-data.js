// Story chapters of the editions other than PS2, from the research notes of 2026-12-05
// (reports: 컬드셉트 센트럴 대조 결과 2026-12-05.md, "판본별 스토리").
// A stage: title, map (our map key), rivals [{name, book}] (an archive book name adapted to the edition,
// or the edition's preset book), teams (2-on-2: rivals are seated foe, ally, foe), goal, rounds,
// requires (stage numbers; default the stage before), reward {counts [N,S,R], categories, guaranteed, gp}.
// note: what stands in for an original map or book we do not have, or what is our own estimate.
const CepterEditionStoryData=(()=>{
  const r=(name,book)=>({name,book});
  // Totals split 6:3:1 into N/S/R where the original only gives a total (our estimate).
  const split=total=>{const n=Math.round(total*.6),s=Math.round(total*.3);return [n,s,total-n-s];};

  // ---- Culdcept Second (Dreamcast): Culdcept Central reward chart and the GameFAQs walkthroughs ----
  const ps2Books={Ryvern:'Ryvern · Conserve',Selena:'Selena · Castle Guard',Zagol:'Zagol · Beat You!',Leo:'Leo · Pursuit'};
  const dc={
    source:'스토리 16전, 맵별 보상(N/S/R과 분류 비율), 확정 카드: Culdcept Central 보상 차트, GameFAQs Brian Nii·Gene FAQ. 상대 북은 같은 인물의 PS2 북을 DC 카드로 옮긴 것. 16장 제미니는 북 자료가 없어 젬모리 북으로 대신함. 화·지 초기 북은 출처 목록이 48장이라 코볼드 2장을 더해 50장으로 맞춤(추정).',
    starters:{
      earthFire:[['Fighter',2],['Giant Rat',2],['Goblin',2],['Wolf',2],['Dragonfly',2],['Gas Cloud',2],['Minotaur',2],['Pillar of Flame',2],['Dwarf',2],['Pan',2],['Tiger Beetle',2],['Wall of Stone',2],['Woodfolk',2],['Chain Mail',2],['Freeze',1],['Mace',2],['Leather Armor',2],['Long Sword',2],['Cure',1],['Fly',2],['Holy Word 1',2],['Holy Word 6',2],['Magic Bolt',2],['Manna',2],['Shatter',2],['Kobold',2]],
      airWater:[['Fighter',2],['Goblin',2],['Skeleton',2],['Wolf',2],['Giant Amoeba',2],['King Tortoise',2],['Lizardman',2],['Marfolk',2],['Wall of Ice',2],['Giant Bat',2],['Harpy',2],['Hornet',2],['Hurricane',2],['Sprite',2],['Chain Mail',2],['Fire Bolt',1],['Leather Armor',2],['Long Sword',2],['Mace',2],['Cure',1],['Fly',2],['Holy Word 1',2],['Holy Word 6',2],['Magic Bolt',2],['Manna',2],['Shatter',2]]
    },
    stages:[
      {title:'듀난',map:'dc-1',rivals:[r('리번',ps2Books.Ryvern)],goal:5000,reward:{counts:[5,3,1],categories:{fire:22,water:19,earth:19,air:19,weapon:13,armor:8}}},
      {title:'말세스부르크',map:'dc-3',rivals:[r('세레나',ps2Books.Selena)],goal:6000,requires:[1],reward:{counts:[6,3,2],categories:{fire:15,earth:12,weapon:7,armor:7,tool:12,scroll:3,sflash:18,mflash:7,senchant:18,menchant:1}}},
      {title:'돔우드',map:'dc-2',rivals:[r('자골',ps2Books.Zagol)],goal:6000,requires:[1],reward:{counts:[6,3,2],categories:{neutral:19,fire:19,air:22,weapon:12,armor:8,tool:20}}},
      {title:'아틀라 산',map:'dc-4',rivals:[r('레오',ps2Books.Leo)],goal:8000,requires:[2,3],reward:{counts:[6,4,2],categories:{neutral:18,water:14,air:15,weapon:8,tool:14,scroll:4,sflash:18,mflash:9}}},
      {title:'매개의 신전 1',map:'dc-5',rivals:[r('루시엔','Luthien · Angel Dance'),r('리번',ps2Books.Ryvern)],goal:8000,requires:[4],reward:{counts:[6,4,2],categories:{water:18,earth:19,air:19,mflash:13,senchant:30,menchant:1}}},
      {title:'라비드',map:'dc-6',rivals:[r('피켓','Pickett · Commoners'),r('리번',ps2Books.Ryvern)],goal:8000,requires:[5],reward:{counts:[6,4,2],categories:{neutral:13,water:10,earth:12,weapon:9,armor:5,tool:12,scroll:2,sflash:16,mflash:6,senchant:14,menchant:1},guaranteed:['Rainbow Shard']}},
      {title:'두르한',map:'dc-7',rivals:[r('알다','Aldha · Meditation'),r('레오','Leo · Revenge')],goal:9000,requires:[5],reward:{counts:[6,4,2],categories:{fire:15,water:16,earth:16,sflash:21,mflash:8,senchant:23,menchant:1},guaranteed:['Erasure']}},
      {title:'매개의 신전 2',map:'dc-8',teams:true,rivals:[r('리번',ps2Books.Ryvern),r('세레나 (아군)',ps2Books.Selena),r('자골',ps2Books.Zagol)],goal:9000,requires:[6,7],reward:{counts:[7,4,2],categories:{neutral:13,fire:13,water:10,earth:12,air:12,sflash:16,mflash:6,senchant:17,menchant:1}}},
      {title:'크레이토스 1',map:'dc-9',rivals:[r('세레나','Selena · Gladiator'),r('피켓',"Pickett · I Won't Lose")],goal:9000,reward:{counts:[7,4,2],categories:{neutral:10,fire:8,water:8,earth:12,air:7,weapon:7,armor:4,tool:9,scroll:2,sflash:13,mflash:7,senchant:12,menchant:1}}},
      {title:'크레이토스 2',map:'dc-10',rivals:[r('레오','Leo · Cyclone'),r('모록','Dr. Morroc · Science')],goal:8000,reward:{counts:[7,4,2],categories:{neutral:10,fire:8,water:10,earth:9,air:8,weapon:6,armor:4,tool:10,scroll:3,sflash:12,mflash:6,senchant:13,menchant:1}}},
      {title:'크레이토스 3',map:'dc-11',rivals:[r('리번','Ryvern · Strong'),r('젬모리','Gemmory · Cruelty')],goal:9000,reward:{counts:[7,4,2],categories:{neutral:10,fire:10,water:11,earth:8,air:7,weapon:6,armor:6,tool:11,scroll:2,sflash:10,mflash:5,senchant:13,menchant:1},guaranteed:['Lance of Odin']}},
      {title:'연금술 연구소',map:'dc-12',rivals:[r('모록','Dr. Morroc · Science')],goal:9000,requires:[11],reward:{counts:[6,4,2],categories:{neutral:33,weapon:17,armor:15,tool:29,scroll:6}}},
      {title:'카자테가',map:'dc-13',rivals:[r('훨윈드','Whirlwind · Arrow'),r('리번',ps2Books.Ryvern)],goal:9000,requires:[11],note:'목표는 FAQ마다 9000/10000',reward:{counts:[8,4,2],categories:{neutral:16,air:16,weapon:10,armor:7,tool:15,scroll:4,mflash:8,senchant:24}}},
      {title:'콴제',map:'dc-14',teams:true,rivals:[r('가미긴','Gamygin · Detonation'),r('세레나 (아군)',ps2Books.Selena),r('뮬린','Mullyn · Frozen Bind')],goal:9000,requires:[12,13],note:'목표는 FAQ마다 9000/11000',reward:{counts:[8,4,2],categories:{fire:14,water:14,weapon:8,armor:7,tool:14,scroll:4,sflash:19,senchant:20}}},
      {title:'프롬스데일',map:'dc-15',teams:true,rivals:[r('발베리트','Balberit · Dragon Tamer'),r('세레나 (아군)',ps2Books.Selena),r('리번',ps2Books.Ryvern)],goal:10000,note:'목표는 FAQ마다 10000/11000',reward:{counts:[8,4,2],categories:{fire:15,water:13,earth:15,air:12,sflash:18,mflash:8,senchant:18,menchant:1}}},
      {title:'천상의 제단',map:'dc-16',rivals:[r('제미니','Gemmory · Ruin'),r('발베리트','Balberit · The Abyss')],goal:12000,reward:{counts:[9,5,2],categories:{neutral:10,fire:10,water:9,earth:9,air:9,weapon:6,armor:4,tool:9,scroll:1,sflash:12,mflash:6,senchant:14,menchant:1}}}
    ]
  };

  // ---- Culdcept Expansion (PS1): ten story maps, rivals and starter books (the Saturn original has the same story; it is not a game of its own here) ----
  const common=[['Goblin',2],['Wolf',2],['Fighter',2],['Mace',2],['Leather Armor',2],['Long Sword',1],['Wing Boots',1],['Magic Bolt',2],['Cure',2],['Shatter',2],['Mana',2],['Fly',2],['Holy Word 1',2],['Holy Word 6',2]];
  const blocks={fire:[['Kobold',2],['Minotaur',2],['Pillar of Flame',2],['Gas Cloud',2],['Dragonfly',2]],
    water:[['Marfolk',2],['King Tortoise',2],['Wall of Ice',2],['Giant Amoeba',2],['Lizardman',2]],
    earth:[['Tiger Beetle',2],['Wereboar',2],['Wall of Stone',2],['Woodfolk',2],['Dwarf',2]],
    air:[['Giant Bat',2],['Eidolon',2],['Hurricane',2],['Gremlin',2],['Harpy',2]]};
  const classicStarters={
    waterAir:[...common,...blocks.water,...blocks.air,['Hobgoblin',2],['Freeze',2]],
    airFire:[...common,...blocks.air,...blocks.fire,['Giant Spider',2],['Wind Cutter',2]],
    fireEarth:[...common,...blocks.fire,...blocks.earth,['Giant Rat',2],['Fire Bolt',2]],
    earthWater:[...common,...blocks.earth,...blocks.water,['Giant Snake',2],['Stone Hail',2]]};
  const zeneth=r('제네스','Zeneth · Ruedo');
  const classic=(prefix,keys)=>[
    {title:'로카',map:prefix+keys[0],rivals:[zeneth],goal:6000,reward:{counts:split(8)}},
    {title:'스네프',map:prefix+keys[1],rivals:[r('세바스찬과 포코포코','legacyCourt')],goal:7000,reward:{counts:split(10)}},
    {title:'카린 산',map:prefix+keys[2],rivals:[r('코테츠','legacyGear')],goal:7000,reward:{counts:split(10)}},
    {title:'고사',map:prefix+keys[3],rivals:[r('웨이든 왕','legacyGuard'),zeneth],goal:8000,reward:{counts:split(10)}},
    {title:'켈더',map:prefix+keys[4],rivals:[r('미란다','legacyTides')],goal:8000,reward:{counts:split(12)}},
    {title:'탈리오',map:prefix+keys[5],rivals:[r('오라일리','legacyMachines'),zeneth],goal:8000,reward:{counts:split(12)}},
    {title:'비스팀',map:prefix+keys[6],rivals:[r('굴드베르크','legacyFireTribute'),zeneth],goal:8000,reward:{counts:split(15)}},
    {title:'길만',map:prefix+keys[7],rivals:[r('호로비츠','legacyCurses'),zeneth],goal:10000,reward:{counts:split(15)}},
    {title:'나바스',map:prefix+keys[8],rivals:[r('벨카이르','legacyEarthDefense'),zeneth],goal:10000,reward:{counts:split(15)}},
    {title:'다크 어비스',map:prefix+keys[9],rivals:[r('발테우스','legacySiege'),zeneth],goal:12000,reward:{counts:split(15)}}];
  const classicSource=' 맵·상대·목표: GameFAQs Gene FAQ, drgs.app 공략, 일본 새턴 공략 사이트. 보상 장수는 새턴 공략의 맵별 최대 획득 수를 N/S/R 6:3:1로 나눈 추정. 상대 북은 제네스만 원작 인물 북이고 나머지는 이 판본의 북으로 대신함. 원작은 섬 지도에서 순서를 고르지만 열리는 조건을 찾지 못해 차례대로 엶.';
  const ps1={source:'초기 북 4종(무작위 1종)은 원작 구성 그대로.'+classicSource,starters:classicStarters,stages:classic('ps1-',[1,2,3,4,5,6,8,7,9,10])};

  // ---- Culdcept Begins: kamigame and appmedia chapter tables; starters as the original (our presets match) ----
  const beginsRows=[
    ['재능의 긍지','begins-4',[r('타훈트','beginsArtAssault')],6000,11],
    ['아버지의 등','begins-8',[r('루트라','beginsTidalGuard')],7000,13],
    ['선택받은 자들','begins-9',[r('타훈트','beginsArtAssault'),r('이샤라','beginsIsharaFirst')],7000,12,'원작 천공정원 대신 더블 하트'],
    ['여해적 베라미','begins-5',[r('베라미','beginsVeramiSeaWind')],8000,11],
    ['먹어 치우는 자들','begins-2',[r('스팀 드릴','beginsSteamdrillPierce')],8000,11],
    ['사냥개 틴달로스','begins-3',[r('포폴로','beginsPopoloDragon')],8000,12],
    ['아슈바타의 노래','begins-7',[r('아슈바타','beginsGanzBeast'),r('땅의 수호자','begins-1366-selenear')],8000,11],
    ['바람의 수호자','begins-6',[r('가디언 킬러','begins-1365-terrair')],8000,11],
    ['재능의 혈맥','begins-13',[r('틴달로스','beginsTindalosFreeWind'),r('바람의 수호자','beginsNajaranMistral')],8000,11,'원작 바람의 신전 대신 로터리'],
    ['배반의 시몬','begins-10',[r('엔류','begins-1363-bistair'),r('시몬','beginsGanzInstinct')],8000,10,'원작 비스테어 대신 포춘 앨리'],
    ['불의 진혼','begins-11',[r('엔류','begins-1363-bistair'),r('가디언 킬러','begins-1365-terrair')],8000,11,'원작 불의 신전 대신 홀리 해머'],
    ['왕도 결전','begins-14',[r('아그','beginsGanzGiantBeasts'),r('베라미 (아군)','beginsVeramiSeaWind'),r('샤그','begins-1343-aggroaf')],12000,10,'원작 고대 수문 대신 디 에이트',true],
    ['심연의 요격자','begins-15',[r('틴달로스','beginsTindalosFreeWind'),r('가위 여인','begins-1362-iksear')],8000,11,'원작 물의 신전 터 대신 X'],
    ['깊은 자들','begins-1',[r('미골','begins-1367-resident-evil'),r('이샤라 (아군)','beginsIsharaFirst'),r('물의 수호자','begins-1362-iksear')],12000,11,null,true],
    ['여신 각성','begins-12',[r('논데스 코어','begins-1359-brynhildr')],12000,10,'원작 보스 맵(2단계) 대신 라이브러리 대전, 30라운드 안에 12000',false,['Onyx'],30],
    ['끝에 선 자','begins-9',[r('미골','begins-1367-resident-evil'),r('타훈트 (아군)','beginsArtAssault'),r('고리건','begins-1358-raging-river-v3')],12000,10,'원작 천공정원(반파) 대신 더블 하트. 확정 카드 미골 블레싱은 우리 카드 자료에 없음',true]
  ];
  const begins={
    currency:'코인',
    source:'서장 2전은 튜토리얼이라 빼고 1~16장. 장별 지도·상대·목표·코인·카드 장수: kamigame·appmedia 장 표. 카드 장수의 N/S/R 배분, 팩 가격(리치 팩 6000 제외)과 구성은 원작 자료가 없어 추정. 원작에 없는 지도 7개와 상대 북 대부분은 이 판본의 지도·북으로 대신함(장마다 적음).',
    starters:{fireEarth:'beginsStarterFireEarth',waterAir:'beginsStarterWaterAir'},
    stages:beginsRows.map(([title,map,rivals,goal,total,note,teams,guaranteed,rounds],i)=>({title,map,rivals,goal,teams:!!teams,rounds:rounds||0,note:note||undefined,
      reward:{counts:split(total),guaranteed:guaranteed||[],gp:i<3?1500:2500}})),
    packs:[
      {name:'제1탄 비기너 팩',unlock:3,price:1000,counts:[7,2,1]},
      {name:'화·지 팩',unlock:4,price:1000,counts:[7,2,1],categories:['fire','earth']},
      {name:'수·풍 팩',unlock:4,price:1000,counts:[7,2,1],categories:['water','air']},
      {name:'제2탄 스탠더드 팩',unlock:6,price:1000,counts:[6,3,1]},
      {name:'제3탄 테크니컬 팩',unlock:8,price:1000,counts:[6,3,1]},
      {name:'마스터 팩',unlock:11,price:1000,counts:[6,3,1]},
      {name:'아이템 팩',unlock:13,price:1000,counts:[6,3,1],categories:['weapon','armor','tool','scroll']},
      {name:'스펠 팩',unlock:13,price:1000,counts:[6,3,1],categories:['spell']},
      {name:'제4탄 시크릿 팩',unlock:16,price:1000,counts:[4,4,2]},
      {name:'리치 팩',unlock:16,price:6000,counts:[0,6,4]}
    ]
  };

  // ---- Culdcept Revolt: quests 1-6 (phmpk play diary, culdcept.net blog, Culdcept Central pack guide) ----
  // Battles pay Gp (repeat clears 20% less) and cards come from packs; the pack prices and contents are the original's.
  const rv=(title,map,rivals,goal,extra={})=>({title,map,rivals,goal,...extra});
  const revoltRows=[
    rv('1-6 실전','revolt-27',[r('알리시아','revoltAliciaEntry')],7000),
    rv('2-1 실력을 보여라','revolt-25',[r('유마','revoltYumaFellowship')],7000),
    rv('2-2 운명의 날','revolt-10',[r('유마','revoltYumaResolve'),r('겐','revoltGenSerious')],7000),
    rv('3-1 고독한 자객','revolt-22',[r('나이트호크','revolt-1172-nighthawk#challenge')],8000),
    rv('3-2 나아갈 길','revolt-6',[r('테넷','revoltTenetBelief'),r('유마','revoltYumaBonds')],8000),
    rv('3-3 배회하는 처형인','revolt-19',[r('유마','revoltYumaFellowship'),r('존크스','revolt-1175-zonx#raid')],8000),
    rv('3-4 영기 도서관','revolt-33',[r('솜니아','revoltSomniaSerenity'),r('나이트호크','revolt-1172-nighthawk#honesty')],8000),
    rv('3-5 맞잡은 손','revolt-7',[r('히프나','revoltHypnaPetrify'),r('유마 (아군)','revoltYumaBonds'),r('존크스','revolt-1175-zonx#execute')],8000,{teams:true,guaranteed:['Kawahime','Healer','Waste World']}),
    rv('4-1 불꽃 속에서','revolt-3',[r('테러마이어','revoltTerrormireFireClaw')],8000,{rounds:20}),
    rv('4-2 추억의 거리','revolt-24',[r('메멘','revoltMemenLame'),r('사이크 (아군)','revolt-1174-sych#desire'),r('모리','revoltMoriAnnoying')],10000,{teams:true}),
    rv('4-3 뒷문의 싸움','revolt-16',[r('나이트호크','revolt-1172-nighthawk#duty'),r('제네스','revoltZenethPower')],8000),
    rv('4-4 뒤엉킨 기억','revolt-28',[r('히프나','revoltHypnaBewitch'),r('나이트호크','revolt-1172-nighthawk#challenge')],8000),
    rv('4-5 진격! 백작성','revolt-30',[r('테러마이어','revoltTerrormireFireStorm'),r('유마 (아군)','revoltYumaLove'),r('히프나','revoltHypnaPetrify')],10000,{teams:true,note:'원작은 아군을 유마·사이크 중에서 고름'}),
    rv('4-6 집사 랑골','revolt-1',[r('고리건','revoltGoliganServant'),r('나이트호크','revolt-1172-nighthawk#honesty')],8000),
    rv('4-7 지배자와의 대결','revolt-2',[r('테러마이어','revoltTerrormireFireStorm'),r('유마 (아군)','revoltYumaLove'),r('크라니스','revoltKranissResurrection')],10000,{teams:true,note:'원작은 아군을 유마·나이트호크 중에서 고름'}),
    rv('4-8 세계는 누구를 위해','revolt-32',[r('크라니스','revolt-1178-kraniss#bastion'),r('제네스 (아군)','revoltZenethInvasion'),r('사이크','revolt-1174-sych#breaker')],10000,{teams:true,guaranteed:['Dead Warlord','Cu Sith','Philosophy']}),
    rv('5-1 신도 습격','revolt-11',[r('파이플리','revolt-1181-fyflie#holyspear')],9000),
    rv('5-2 귀향','revolt-14',[r('파이플리','revolt-1181-fyflie#holydance'),r('올랑주','revolt-1188-olange#imthebest')],9000),
    rv('5-3 신도의 장','revolt-13',[r('파이플리','revolt-1181-fyflie#holyguard'),r('유마 (아군)','revolt-1171-yuma#hope'),r('엔디그','revolt-1184-endieg#bishop')],10000,{teams:true,note:'원작은 아군을 유마·나이트호크 중에서 고름'}),
    rv('5-4 나타난 숙적','revolt-17',[r('엔디그','revolt-1184-endieg#divinefury'),r('사이크','revolt-1174-sych#finale')],9000),
    rv('5-5 달그림자를 쫓아','revolt-20',[r('올랑주','revolt-1188-olange#myrevenge'),r('룰리에나','revolt-1185-ruliena#starrysky')],9000),
    rv('5-6 영혼의 여행','revolt-12',[r('잘리온','revolt-1190-zalion#zb01'),r('유마 (아군)','revolt-1171-yuma#truth'),r('델리온','revolt-1189-delion#db01')],10000,{teams:true}),
    rv('5-7 이세계의 왕녀','revolt-15',[r('알리시아 왕녀','revolt-1187-princess-alicia#princess')],10000),
    rv('5-8 내일을 걸고','revolt-34',[r('반신 사이크','revolt-1182-demigod-sych#apocalypse'),r('제네스','revolt-1183-zeneth#pride')],10000,{guaranteed:['Living Helm','Thunderclap','Prismatic Wand']}),
    rv('6-1 과거에서 온 사자','revolt-9',[r('파이플리','revolt-1181-fyflie#holyspear'),r('델고스','revolt-1191-delgos#bully')],10000),
    rv('6-2 신전의 수호신','revolt-21',[r('쿠프티프','revolt-1192-kputip#angrykupu')],10000),
    rv('6-3 오만한 신','revolt-26',[r('글로디스','revolt-1193-glodis#wrath')],10000),
    rv('6-4 어둠에 잠긴 세계','revolt-18',[r('하이 델고스','revolt-1194-high-delgos#royalhorde'),r('크라니스','revolt-1178-kraniss#bastion')],10000),
    rv('6-5 다시 개변','revolt-31',[r('섀도','fire'),r('글로디스','revolt-1193-glodis#power')],10000),
    rv('6-6 증오의 남매신','revolt-5',[r('파멜라','revolt-1196-pamela#allure'),r('글로디스','revolt-1193-glodis#wrath')],10000),
    rv('6-7 창세의 인연','revolt-23',[r('글로디스','revolt-1193-glodis#power'),r('유마 (아군)','revolt-1171-yuma#truth'),r('파멜라','revolt-1196-pamela#allure')],10000,{teams:true,note:'원작은 아군을 유마·테러마이어 중에서 고름'}),
    rv('6-8 사신의 유산','revolt-29',[r('리즈가프렌','revolt-1195-lizgafren#hostofruin'),r('크라니스','revolt-1178-kraniss#bastion')],10000)
  ];
  const known={'revolt-27':1,'revolt-22':1,'revolt-33':1,'revolt-16':1,'revolt-13':1};
  const revolt={
    currency:'Gp',repeatGp:.8,
    source:'퀘스트 1(튜토리얼 1-1~1-5 제외)부터 6까지 32단계. 상대와 형식: phmpk 플레이 일기·culdcept.net 블로그. 팩의 가격·N/S/R 구성·해금 단계와 확정 카드: Culdcept Central·블로그. 원작 지도 72개 중 34개만 있어 대부분의 단계는 이 판본의 다른 지도로 대신하고, 목표 G·단계별 Gp는 확인된 몇 단계 말고는 추정. 초기 북 원문은 이미지라 읽지 못해 이 판본의 공격·방어 북으로 대신함. 브리드 드래곤·프리즘 원드는 우리 카드 자료에 없어 뺌.',
    starters:{fire:'fire',stronghold:'stronghold'},
    stages:revoltRows.map(s=>({title:s.title,map:s.map,rivals:s.rivals,goal:s.goal,teams:!!s.teams,rounds:s.rounds||0,
      note:[known[s.map]?null:'원작 지도 대신 이 판본 지도',s.note].filter(Boolean).join(' · ')||undefined,
      reward:{counts:[0,0,0],guaranteed:s.guaranteed||[],gp:[0,1000,1500,2000,2600,3100,3600][+s.title[0]]}})),
    packs:[
      {name:'이코노미 팩',unlock:2,price:500,counts:[5,0,0]},
      {name:'스타터 팩',unlock:4,price:1500,counts:[6,3,1]},
      {name:'화·지 팩',unlock:6,price:800,counts:[3,2,0],categories:['fire','earth']},
      {name:'수·풍 팩',unlock:6,price:800,counts:[3,2,0],categories:['water','air']},
      {name:'아이템 팩',unlock:8,price:2500,counts:[6,3,1],categories:['weapon','armor','tool','scroll']},
      {name:'스펠 팩',unlock:8,price:2500,counts:[6,3,1],categories:['spell']},
      {name:'불 속성 팩',unlock:9,price:2500,counts:[6,3,1],categories:['fire']},
      {name:'물 속성 팩',unlock:9,price:2500,counts:[6,3,1],categories:['water']},
      {name:'땅 속성 팩',unlock:9,price:2500,counts:[6,3,1],categories:['earth']},
      {name:'바람 속성 팩',unlock:9,price:2500,counts:[6,3,1],categories:['air']},
      {name:'무속성 팩',unlock:13,price:2500,counts:[6,3,1],categories:['neutral']},
      {name:'구세의 신도 팩',unlock:16,price:3000,counts:[4,4,2]},
      {name:'리치 팩',unlock:16,price:5000,counts:[0,6,4]},
      {name:'잠든 신들 팩',unlock:24,price:3000,counts:[4,4,2]}
    ]
  };
  // ---- Culdcept Saga (Xbox 360): stages, N/S/R counts and category shares from the 3DS/Saga research notes ----
  // Maps we have keep their own key; the others stand in with one of the edition's free-play maps (noted).
  // Opponent books: the edition's story presets where the character has one, otherwise a player deck of the
  // same character or theme from the edition's deck archive (our substitute).
  const sagaCat=c=>Object.fromEntries(Object.entries(c).map(([k,v])=>[{Neutral:'neutral',Fire:'fire',Water:'water',Earth:'earth',Air:'air',Multi:'dual',Weapon:'weapon',Armor:'armor',Tool:'tool',Scroll:'scroll',SingleFlash:'sflash',MultiFlash:'mflash',SingleEnchant:'senchant',MultiEnchant:'menchant'}[k],v]));
  const sg=(title,map,rivals,goal,counts,cats,extra={})=>({title,map,rivals,goal,reward:{counts,categories:sagaCat(cats)},...extra});
  const sub=name=>({note:'원작 지도 '+name+'이(가) 없어 다른 지도로 대신함'});
  const saga={
    source:'스토리 30장(공통 1~17장, 17장 길더&루블의 질문에 따라 A 18~21장 또는 B 22~25장, 두 갈래를 모두 깬 뒤 26~30장), 장별 목표 마력과 N/S/R 수, 분류 비율: 컬드셉트 사가 공략 자료(연구 노트). 원작 지도 43개 중 17개만 있어 없는 지도는 자유 대전 지도로 대신함. 상대 북은 릴라라·쾨니히·티코문·볼리바르·갓리·길더&루블만 원작 스토리 북이고, 나머지는 같은 인물이나 비슷한 성향의 플레이어 덱으로 대신함(추정). 이 판본은 두 갈래를 한 저장에서 모두 열 수 있게 함.',
    starters:{fire:'sagaStarterFire',water:'sagaStarterWater'},
    stages:[
      sg('산타나 마을','saga-8',[r('릴라라','sagaRilaraPlunder')],5000,[5,3,1],{Fire:18,Water:18,Earth:18,Air:18,Weapon:14,Armor:14}),
      sg('콜로세움','saga-2',[r('쾨니히','sagaKoenigStar')],5000,[6,3,1],{Fire:15,Water:15,Earth:15,Air:15,Weapon:10,Armor:10,Scroll:10,Tool:10}),
      sg('콜로세움 II','saga-3',[r('폰돈','sagaImmediate')],6000,[6,3,2],{Neutral:10,Fire:10,Earth:10,Weapon:15,Armor:15,Scroll:10,Tool:10,SingleFlash:10,SingleEnchant:10}),
      sg('콜로세움 III','saga-10',[r('마르크트','sagaAffinity'),r('릴라라','sagaRilaraRobbery')],8000,[6,4,2],{Neutral:10,Water:10,Air:10,Weapon:10,Armor:10,Scroll:10,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10},sub('Colosseum III')),
      sg('알키온','saga-1',[r('티코문','sagaTicomunKill')],8000,[6,4,2],{Neutral:15,Weapon:10,Armor:10,Scroll:15,Tool:10,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10}),
      sg('멜키제키아','saga-11',[r('멜티아','saga-257-cs360-playerdecks-magma')],9000,[6,4,2],{Fire:20,Earth:20,Weapon:15,Armor:15,Scroll:15,Tool:15},sub('Melkizekiah')),
      sg('피닉시온','saga-6',[r('볼리바르','sagaBorivalFire')],9000,[6,4,2],{Fire:20,Earth:20,Weapon:15,Armor:15,Scroll:15,Tool:15}),
      sg('블루미어','saga-12',[r('크로네','saga-438-cs360-playerdecks-bluelagoon'),r('티코문','sagaTicomunChallenge')],9000,[6,4,2],{Water:20,Air:20,SingleFlash:15,MultiFlash:15,SingleEnchant:15,MultiEnchant:15},sub('Blumeer')),
      sg('바투안','saga-13',[r('원겐','saga-804-cs360-playerdecks-whirlwind'),r('드라크마','sagaTraderMoney')],9000,[6,4,2],{Water:20,Air:20,SingleFlash:15,MultiFlash:15,SingleEnchant:15,MultiEnchant:15},sub('Batuan')),
      sg('알키온 II','saga-1',[r('티코문','sagaTicomunChallenge')],9000,[6,4,2],{Neutral:16,Fire:5,Water:5,Earth:5,Air:5,Weapon:8,Armor:8,Scroll:8,Tool:8,SingleFlash:8,MultiFlash:8,SingleEnchant:8,MultiEnchant:8},{note:'알키온 II는 알키온 지도로 대신함'}),
      sg('디나르 산','saga-14',[r('드라크마','sagaTraderMoney'),r('카스토라','saga-827-cs360-playerdecks-storm')],9000,[6,4,2],{Neutral:10,Fire:14,Water:16,Earth:16,Air:14,Weapon:5,Armor:5,Scroll:10,Tool:10},sub('Dinar Mts.')),
      sg('에투메르 산','saga-5',[r('디아나','saga-236-cs360-playerdecks-diana'),r('릴라라','sagaRilaraExploit')],9000,[6,4,2],{Neutral:10,Fire:10,Water:10,Earth:10,Air:10,Multi:10,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10}),
      sg('베니스','saga-15',[r('퐁테시엘','saga-953-cs360-playerdecks-deluge'),r('릴라라','sagaRilaraConspire')],10000,[7,4,2],{Neutral:5,Water:15,Air:15,Multi:15,Weapon:10,Tool:15,SingleFlash:10,MultiEnchant:15},sub('Venice')),
      sg('카닌군','saga-4',[r('플람플뢰르','saga-840-cs360-playerdecks-firestration'),r('릴라라','sagaRilaraFierce')],10000,[7,4,2],{Neutral:5,Fire:15,Earth:15,Multi:15,Armor:10,Scroll:15,MultiFlash:15,SingleEnchant:10}),
      sg('그레이브 캐니언','saga-16',[r('디아나','saga-236-cs360-playerdecks-diana'),r('릴라라','sagaRilaraPlunder')],10000,[7,4,2],{Neutral:10,Fire:15,Water:15,Earth:15,Air:15,SingleFlash:15,SingleEnchant:15},sub('Grave Canyon')),
      sg('프로베딘','saga-7',[r('루솔레유','saga-719-cs360-playerdecks-solar'),r('드라크마','sagaTraderMoney')],10000,[7,4,2],{Neutral:5,Fire:5,Water:5,Earth:5,Air:5,Multi:15,Weapon:5,Armor:5,Scroll:5,Tool:15,SingleFlash:5,MultiFlash:10,SingleEnchant:5,MultiEnchant:10}),
      sg('크라보니아','saga-17',[r('길더&루블','sagaGuilderTwins'),r('루비아','saga-835-cs360-playerdecks-bloodyfungus')],10000,[8,4,2],{Neutral:5,Water:10,Air:10,Weapon:10,Armor:10,Tool:15,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10},sub('Cravonia')),
      sg('A · 카르가드','saga-original-crosswind',[r('에스쿠도','saga-516-cs360-playerdecks-topgun'),r('카스토라','saga-827-cs360-playerdecks-storm')],11000,[8,4,2],{Neutral:10,Fire:5,Water:5,Earth:5,Air:5,Multi:10,Weapon:15,Armor:15,Scroll:10,SingleFlash:10,MultiFlash:10},{requires:[17],...sub('Kargad')}),
      sg('A · 알키온 III','saga-1',[r('티코문','sagaTicomunKill'),r('갓리','sagaGottliebKill')],11000,[8,4,2],{Neutral:10,Fire:5,Water:5,Earth:5,Air:5,Multi:10,Scroll:10,Tool:10,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10},{note:'알키온 III은 알키온 지도로 대신함'}),
      sg('A · 오멘갈드','saga-original-eveningstar',[r('에스쿠도','saga-516-cs360-playerdecks-topgun'),r('루비아','saga-835-cs360-playerdecks-bloodyfungus')],12000,[9,4,2],{Neutral:5,Fire:10,Water:10,Earth:10,Air:10,Multi:10,Tool:5,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10},sub('Omengald')),
      sg('A · 빛의 제단','saga-original-four-beacons',[r('대사제 사피우스','saga-367-cs360-playerdecks-holywater')],13000,[9,5,2],{Neutral:8,Fire:9,Water:9,Earth:9,Air:9,Multi:8,Weapon:8,Armor:8,Scroll:8,Tool:8,SingleFlash:8,SingleEnchant:8},sub('Altar of Light')),
      sg('B · 바시스크','saga-10',[r('디르함','saga-515-cs360-playerdecks-fastcash'),r('갓리','sagaGottliebSlaves')],10000,[8,4,2],{Neutral:10,Fire:5,Water:5,Earth:5,Air:5,Multi:10,Scroll:10,Tool:10,SingleFlash:10,MultiFlash:10,SingleEnchant:10,MultiEnchant:10},{requires:[17],...sub('Basisk')}),
      sg('B · 벨리잘베르크','saga-11',[r('일빌','saga-402-cs360-playerdecks-theundead'),r('카스토라','saga-827-cs360-playerdecks-storm')],11000,[8,4,2],{Neutral:7,Fire:8,Water:8,Earth:8,Air:8,Multi:7,Weapon:7,Armor:7,Scroll:7,Tool:6,SingleFlash:7,MultiFlash:7,SingleEnchant:7,MultiEnchant:6},sub('Belizalberg')),
      sg('B · 자나도르','saga-9',[r('디르함','saga-515-cs360-playerdecks-fastcash'),r('루비아','saga-835-cs360-playerdecks-bloodyfungus')],12000,[9,4,2],{Neutral:7,Fire:8,Water:8,Earth:8,Air:8,Multi:7,Weapon:7,Armor:7,Scroll:7,Tool:6,SingleFlash:7,MultiFlash:7,SingleEnchant:7,MultiEnchant:6}),
      sg('B · 어둠의 제단','saga-12',[r('파우스티나','saga-785-cs360-playerdecks-necro')],13000,[9,5,2],{Neutral:9,Fire:9,Water:9,Earth:9,Air:9,Multi:10,Tool:9,SingleFlash:9,MultiFlash:9,SingleEnchant:9,MultiEnchant:9},sub('Altar of Darkness')),
      sg('라라사티','saga-13',[r('카스토라','saga-827-cs360-playerdecks-storm'),r('릴라라','sagaRilaraFierce')],11000,[8,4,2],{Neutral:15,Fire:5,Water:5,Earth:5,Air:5,Multi:15,Weapon:10,Armor:10,Scroll:10,SingleFlash:10,MultiFlash:10},{requires:[21,25],...sub('Lalasati')}),
      sg('일루시아','saga-14',[r('파우스티나','saga-785-cs360-playerdecks-necro'),r('루비아','saga-835-cs360-playerdecks-bloodyfungus')],11000,[8,4,2],{Fire:10,Water:10,Earth:10,Air:10,Multi:10,Weapon:10,Armor:10,Tool:10,SingleEnchant:10,MultiEnchant:10},sub('Illusia')),
      sg('유시아','saga-15',[r('에스쿠도','saga-516-cs360-playerdecks-topgun'),r('디르함','saga-515-cs360-playerdecks-fastcash')],12000,[9,4,2],{Neutral:10,Fire:10,Water:10,Earth:10,Air:10,Multi:10,Weapon:8,Armor:8,Scroll:8,MultiFlash:8,MultiEnchant:8},sub('Eusia')),
      sg('축복의 제단','saga-16',[r('대사제 사피우스','saga-367-cs360-playerdecks-holywater')],13000,[9,5,2],{Neutral:7,Fire:8,Water:8,Earth:8,Air:8,Multi:7,Weapon:7,Armor:7,Scroll:7,Tool:6,SingleFlash:7,MultiFlash:7,SingleEnchant:7,MultiEnchant:6},sub('Altar of Blessing')),
      sg('신들의 계단','saga-17',[r('고대신 발테아스','saga-546-cs360-playerdecks-armageddon')],15000,[9,5,2],{Neutral:7,Fire:8,Water:8,Earth:8,Air:8,Multi:7,Weapon:7,Armor:7,Scroll:7,Tool:6,SingleFlash:7,MultiFlash:7,SingleEnchant:7,MultiEnchant:6},sub('Stairway to the Gods'))
    ]
  };

  // ---- Culdcept (3DS, 2012): the story follows the PS2/DC chapters (Dunnan … the Heavenly Altar) ----
  // The original 42 maps are not playable here, so every chapter uses one of the edition's six original maps.
  // Reward counts and goals are from the research notes; the category shares were not found, so each
  // chapter borrows the shares of the same chapter in Culdcept Second (estimate).
  const t3=(n,title,map,rivals,goal,counts)=>({title,map,rivals,goal,note:'원작 지도 대신 창작 지도 · 보상 분류 비율은 세컨드의 같은 장을 빌림',reward:{counts,categories:dc.stages[n-1].reward.categories,...(dc.stages[n-1].reward.guaranteed?{guaranteed:dc.stages[n-1].reward.guaranteed}:{})}});
  const m3=['3ds-original-bend','3ds-original-market','3ds-original-shore','3ds-original-alder-pass','3ds-original-palm-canals','3ds-original-terraced-valleys'];
  const threeDs={
    source:'스토리 16장, 장별 상대·인원·목표 마력·N/S/R 수: 3DS 공략 자료(연구 노트). 원작 지도 42개를 쓸 수 없어 이 판본의 창작 지도 6개로 대신함. 보상 분류 비율은 자료가 없어 세컨드(DC)의 같은 장을 빌림(추정). 상대 북은 같은 인물의 PS2 북을 3DS 카드로 옮긴 것.',
    starters:{fireEarth:'handheldStarterFireEarth',waterAir:'handheldStarterWaterAir',fireAir:'handheldStarterFireAir',waterEarth:'handheldStarterWaterEarth'},
    stages:[
      t3(1,'듀난',m3[0],[r('리번',ps2Books.Ryvern)],6000,[6,3,2]),
      t3(3,'돔우드',m3[1],[r('자골',ps2Books.Zagol)],7000,[7,4,2]),
      t3(2,'말세스부르크',m3[2],[r('세레나',ps2Books.Selena)],7000,[7,4,2]),
      t3(4,'아틀라 산',m3[3],[r('레오',ps2Books.Leo)],7000,[7,4,2]),
      t3(5,'매개의 신전 1',m3[4],[r('루시엔','Luthien · Angel Dance'),r('리번',ps2Books.Ryvern)],8000,[7,4,2]),
      t3(6,'라비드',m3[5],[r('피켓','Pickett · Commoners'),r('리번',ps2Books.Ryvern)],8000,[8,4,2]),
      t3(7,'두르한',m3[0],[r('알다','Aldha · Meditation'),r('레오','Leo · Revenge')],8000,[8,4,2]),
      t3(8,'매개의 신전 2',m3[1],[r('자골',ps2Books.Zagol),r('리번',ps2Books.Ryvern)],8000,[8,4,2]),
      t3(9,'크레이토스 1',m3[2],[r('세레나','Selena · Gladiator'),r('피켓',"Pickett · I Won't Lose")],8000,[8,4,2]),
      t3(10,'크레이토스 2',m3[3],[r('모록','Dr. Morroc · Science'),r('레오','Leo · Cyclone')],8000,[8,4,2]),
      t3(11,'크레이토스 3',m3[4],[r('젬모리','Gemmory · Cruelty'),r('리번','Ryvern · Strong')],8000,[8,4,2]),
      t3(12,'연금술 연구소',m3[5],[r('모록','Dr. Morroc · Science')],7000,[7,4,2]),
      t3(13,'카자테가',m3[0],[r('훨윈드','Whirlwind · Arrow'),r('리번',ps2Books.Ryvern)],8000,[8,4,2]),
      t3(14,'콴제',m3[1],[r('가미긴','Gamygin · Detonation'),r('뮬린','Mullyn · Frozen Bind')],8000,[8,4,2]),
      t3(15,'프롬스데일',m3[2],[r('발베리트','Balberit · Dragon Tamer'),r('리번',ps2Books.Ryvern)],9000,[8,4,2]),
      t3(16,'천상의 제단',m3[3],[r('사신 발베리트','Balberit · The Abyss')],10000,[9,5,2])
    ]
  };
  return {dc,ps1,begins,revolt,saga,'3ds':threeDs};
})();
if(typeof module!=='undefined')module.exports=CepterEditionStoryData;

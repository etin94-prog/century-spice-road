// Master Data Tables for Insider Trading (Board Game Table — Card Roguelike)
// Aligned with Insider Trading v1.0–v1.5.2 (12 Card Types, 10 Characters + Limitless,
// 8 Difficulties, 65+ Cards, 25 Standard Perks + 6 Cursed Perks, 12 Pills, 16 Events).

export const TYPES = {
  bull:      { id: 'bull',      ko: '황소',   en: 'Bull',      icon: '▲', color: '#2ecc71', starter: true },
  bear:      { id: 'bear',      ko: '곰',     en: 'Bear',      icon: '▼', color: '#e74c3c', starter: true },
  investor:  { id: 'investor',  ko: '투자자', en: 'Investor',  icon: '◈', color: '#3498db', starter: false },
  system:    { id: 'system',    ko: '시스템', en: 'System',    icon: '⌘', color: '#00bcd4', starter: false },
  monkey:    { id: 'monkey',    ko: '원숭이', en: 'Monkey',    icon: '◎', color: '#f39c12', starter: false },
  bird:      { id: 'bird',      ko: '조류',   en: 'Bird',      icon: '✦', color: '#9b59b6', starter: false },
  pharma:    { id: 'pharma',    ko: '제약',   en: 'Pharma',    icon: '✚', color: '#1abc9c', starter: false },
  junk:      { id: 'junk',      ko: '정크',   en: 'Junk',      icon: '▣', color: '#95a5a6', starter: false },
  ideology:  { id: 'ideology',  ko: '이념',   en: 'Ideology',  icon: '★', color: '#e67e22', starter: false },
  tool:      { id: 'tool',      ko: '도구',   en: 'Tool',      icon: '⚒', color: '#b0bec5', starter: false },
  authority: { id: 'authority', ko: '권위',   en: 'Authority', icon: '♛', color: '#f1c40f', starter: false },
  glitch:    { id: 'glitch',    ko: '글리치', en: 'Glitch',    icon: '⚡', color: '#e040fb', starter: false },
};

export const CONNECTION_TYPES = [
  'investor', 'system', 'monkey', 'bird', 'pharma', 'junk', 'ideology', 'tool', 'authority', 'glitch'
];

export const DIFFICULTIES = [
  {
    id: 'trainee', ko: '견습생', en: 'Trainee', weeks: 6,
    targets: [1150, 1450, 1850, 2400, 3200, 4500],
    perkBase: 8, pillBase: 3, perkStep: 2, pillStep: 1, skipTokens: 10, week1Event: false,
    desc: '입문 난이도 · 6주(30일) · 특전 8토큰'
  },
  {
    id: 'intern', ko: '인턴', en: 'Intern', weeks: 6,
    targets: [1200, 1600, 2200, 3100, 4400, 6500],
    perkBase: 10, pillBase: 3, perkStep: 3, pillStep: 1, skipTokens: 10, week1Event: false,
    desc: '표준 난이도 · 6주(30일) · 특전 10토큰'
  },
  {
    id: 'junior', ko: '주니어', en: 'Junior', weeks: 8,
    targets: [1200, 1600, 2200, 3100, 4400, 6300, 8900, 12600],
    perkBase: 12, pillBase: 3, perkStep: 3, pillStep: 1, skipTokens: 10, week1Event: false,
    desc: '확장 런 · 8주(40일) · 특전 12토큰'
  },
  {
    id: 'senior', ko: '시니어', en: 'Senior', weeks: 8,
    targets: [1270, 1770, 2480, 3550, 5100, 7400, 10700, 15600],
    perkBase: 22, pillBase: 4, perkStep: 4, pillStep: 1, skipTokens: 9, week1Event: false,
    desc: '상급 · 8주(40일) · 상점가·목표 상승'
  },
  {
    id: 'director', ko: '디렉터', en: 'Director', weeks: 8,
    targets: [1280, 1800, 2540, 3650, 5300, 7650, 11200, 16600],
    perkBase: 22, pillBase: 4, perkStep: 5, pillStep: 2, skipTokens: 9, week1Event: false,
    desc: '임원급 · 8주(40일) · 강한 인플레이션'
  },
  {
    id: 'chairman', ko: '의장', en: 'Chairman', weeks: 8,
    targets: [1360, 1960, 2880, 4230, 6250, 9300, 13900, 20900],
    perkBase: 24, pillBase: 4, perkStep: 5, pillStep: 2, skipTokens: 8, week1Event: false,
    desc: '최상급 · 8주(40일) · 정교한 콤보·토큰 관리 필수'
  },
  {
    id: 'oligarch', ko: '올리가르히', en: 'Oligarch', weeks: 8,
    targets: [1390, 2080, 3150, 4800, 7350, 11200, 17200, 26000],
    perkBase: 25, pillBase: 5, perkStep: 5, pillStep: 2, skipTokens: 8, week1Event: false,
    desc: '최고 표준 난이도 · 캐릭터+ 업적 도전'
  },
  {
    id: 'oligarch_plus', ko: '올리가르히+', en: 'Oligarch+', weeks: 8,
    targets: [1490, 2310, 3610, 5720, 9030, 14400, 23100, 37300],
    perkBase: 26, pillBase: 5, perkStep: 6, pillStep: 2, skipTokens: 8, week1Event: true,
    desc: '극한 난이도 · 1주차부터 랜덤 시장 이벤트 발동'
  },
];

export const CHARACTERS = [
  {
    id: 'insider', ko: '내부자', en: 'The Insider', badge: 'IN', color: '#2ecc71',
    startTypes: ['bull', 'bear'],
    passiveName: '내부 정보',
    passiveDesc: '표준 규칙. 황소·곰 기본 덱으로 시작하며 균형 잡힌 운영에 적합합니다.',
    extraCards: ['calf', 'cub'],
  },
  {
    id: 'black_swan', ko: '블랙 스완', en: 'Black Swan', badge: 'BS', color: '#9b59b6',
    startTypes: ['bull', 'bear', 'bird'],
    passiveName: '손 안의 새 (Bird in Hand)',
    passiveDesc: '12T로 시작. 카드 선택에 표식(Marked) 카드 등장. 4장 선택마다 최대 토큰 이자 +1. 고유 카드 [블랙 스완]으로 시작.',
    extraCards: ['black_swan_u', 'dove'],
    startTokens: 12,
  },
  {
    id: 'falling_knife', ko: '폴링 나이프', en: 'Falling Knife', badge: 'FK', color: '#1abc9c',
    startTypes: ['bull', 'bear', 'tool'],
    passiveName: '칼날 강화 (Upgrade)',
    passiveDesc: '큐 조작에 전용 [강화(UPGRADE)] 버튼 추가(매일 첫 1회 무료). 지정 카드의 발동 횟수 +1 또는 효과 강화.',
    extraCards: ['knife_edge', 'chains'],
    hasUpgrade: true,
  },
  {
    id: 'ape', ko: '에이프', en: 'The Ape', badge: 'AP', color: '#f39c12',
    startTypes: ['bull', 'bear', 'monkey'],
    passiveName: '다이아몬드 핸드',
    passiveDesc: '애프터마켓 카드 드래프트가 강제가 아니며 0장 스킵이 가능합니다. 미선택 색마다 기본 목표 +22%, 이후 상자 +2T 누적.',
    extraCards: ['champ', 'monkey_biz'],
    optionalDraft: true,
  },
  {
    id: 'plutocrat', ko: '금권가', en: 'The Plutocrat', badge: 'PL', color: '#f1c40f',
    startTypes: ['bull', 'bear', 'authority'],
    passiveName: '자본 누적 · 공매도',
    passiveDesc: '월요일 현금 $1,000 리셋 없음(목표액만 차감). 건너뛰기 대신 [공매도] 상시 사용. 런 4~5주 단축. [뇌물] 카드 시작.',
    extraCards: ['bribe', 'extortion'],
    noWeeklyReset: true,
    alwaysShort: true,
  },
  {
    id: 'crowd', ko: '군중', en: 'The Crowd', badge: 'CR', color: '#e67e22',
    startTypes: ['bull', 'bear', 'ideology'],
    passiveName: '군중 심리',
    passiveDesc: '매일 무료 이동 +1회, 무료 버리기 +1회. 고유 카드 [혁명주의]로 시작.',
    extraCards: ['revolutionism', 'fanatics'],
    freeMoves: 1,
    freeDiscards: 1,
  },
  {
    id: 'flies', ko: '파리대왕', en: 'Lord of the Flies', badge: 'LF', color: '#95a5a6',
    startTypes: ['junk'],
    passiveName: '부패 (ROT)',
    passiveDesc: '황소·곰 대신 랜덤 2개 타입 + 정크 덱으로 시작. 큐 카드를 [부패(ROT)]시켜 영구 삭제하고 +2 토큰 획득.',
    extraCards: ['third_wheel', 'futures'],
    randomTwoTypes: true,
    hasRot: true,
  },
  {
    id: 'hand', ko: '더 핸드', en: 'The Hand', badge: 'HD', color: '#3498db',
    startTypes: ['bull', 'bear', 'investor'],
    passiveName: '보이지 않는 손',
    passiveDesc: '20T로 시작, 매일 무료 이동 1회. 금요일 목표액 초과 달성 시 초과 비율에 따라 추가 토큰 보너스(+3~+15). 수·금요일 큐에 투자자 2장 이상이면 연쇄 경로 발동.',
    extraCards: ['the_greedy', 'the_expert'],
    startTokens: 20, freeMoves: 1, overachieveBonus: true,
  },
  {
    id: 'big_pharma', ko: '빅 파마', en: 'Big Pharma', badge: 'BP', color: '#00e5ff',
    startTypes: ['bull', 'bear', 'pharma'],
    passiveName: '임상 독점',
    passiveDesc: '최대 알약 슬롯 +1(기본 3칸), 시작 시 랜덤 알약 1개 보유. 제약·알약 엔진 특화.',
    extraCards: ['pandemic', 'breakthrough'],
    extraPillSlots: 1,
    startRandomPill: true,
  },
  {
    id: 'computer', ko: '컴퓨터', en: 'The Computer', badge: 'AI', color: '#00bcd4',
    startTypes: ['bull', 'bear', 'system'],
    passiveName: '알고리즘 매매',
    passiveDesc: '드래프트 희귀 카드 등장 확률 2배. 시스템 카드 시작 덱으로 정밀한 재발동·레버리지 엔진 구축.',
    extraCards: ['scale_in', 'alpha'],
    rareBoost: true,
  },
  {
    id: 'limitless', ko: '리미트리스', en: 'Limitless (샌드박스)', badge: '∞', color: '#e040fb',
    startTypes: ['bull', 'bear', 'investor', 'system', 'monkey', 'bird', 'pharma', 'junk', 'ideology', 'tool', 'authority', 'glitch'],
    passiveName: '샌드박스 모드',
    passiveDesc: '12종 전체 타입 개방, 드래프트 스킵 허용, 공매도 상시 가능, 시작 토큰 20으로 자유 실험. 미선택 색마다 기본 목표 +22%, 이후 상자 +2T 누적.',
    extraCards: ['the_mirror', 'level_up'],
    optionalDraft: true,
    alwaysShort: true,
    startTokens: 20,
    sandbox: true,
  },
];

// Card definitions:
// color: 'green' (positive/setup) | 'red' (negative/risk)
// rarity: 'common' | 'uncommon' | 'rare' | 'unique'
// pct: base % price delta (e.g. +3 => +3%)
export const CARDS = [
  // --- BULL (12) ---
  { id: 'bull_0', ko: '황소: 0',   en: 'Bull 0',   type: 'bull', color: 'green', rarity: 'common', pct: 1,  desc: '주가 +1% (황소 콤보 연결용)' },
  { id: 'bull_1', ko: '황소: I',   en: 'Bull I',   type: 'bull', color: 'green', rarity: 'common', pct: 2,  desc: '주가 +2%' },
  { id: 'bull_2', ko: '황소: II',  en: 'Bull II',  type: 'bull', color: 'green', rarity: 'common', pct: 3,  desc: '주가 +3%' },
  { id: 'bull_3', ko: '황소: III', en: 'Bull III', type: 'bull', color: 'green', rarity: 'common', pct: 4,  desc: '주가 +4%' },
  { id: 'bull_4', ko: '황소: IV',  en: 'Bull IV',  type: 'bull', color: 'green', rarity: 'common', pct: 5,  desc: '주가 +5%' },
  { id: 'bull_5', ko: '황소: V',   en: 'Bull V',   type: 'bull', color: 'green', rarity: 'uncommon', pct: 7, desc: '주가 +7%' },
  { id: 'bull_6', ko: '황소: VI',  en: 'Bull VI',  type: 'bull', color: 'green', rarity: 'uncommon', pct: 9, desc: '주가 +9%' },
  { id: 'bull_8', ko: '황소: VIII',en: 'Bull VIII',type: 'bull', color: 'green', rarity: 'rare', pct: 12, desc: '주가 +12%' },
  { id: 'bull_10',ko: '황소: X',   en: 'Bull X',   type: 'bull', color: 'green', rarity: 'rare', pct: 15, desc: '주가 +15%' },
  { id: 'calf',   ko: '송아지',    en: 'Calf',     type: 'bull', color: 'green', rarity: 'uncommon', pct: 0, special: 'calf', desc: '큐의 황소 카드 1장당 주가 +1%' },
  { id: 'bull_trap', ko: '불 트랩', en: 'Bull Trap', type: 'bull', color: 'red', rarity: 'uncommon', pct: 0, special: 'bull_trap', desc: '인접한 황소 카드 1장과 자신을 덱에서 영구 삭제' },
  { id: 'bull_statue', ko: '황소 동상', en: 'Bull Statue', type: 'bull', color: 'green', rarity: 'rare', pct: 2, special: 'bull_statue', desc: '주가 +2%, 인접 카드를 숫자 황소 카드로 변환' },

  // --- BEAR (12) ---
  { id: 'bear_0', ko: '곰: 0',    en: 'Bear 0',   type: 'bear', color: 'red', rarity: 'common', pct: 0,  desc: '주가 -0% (곰 콤보 연결용)' },
  { id: 'bear_1', ko: '곰: I',    en: 'Bear I',   type: 'bear', color: 'red', rarity: 'common', pct: -1, desc: '주가 -1%' },
  { id: 'bear_2', ko: '곰: II',   en: 'Bear II',  type: 'bear', color: 'red', rarity: 'common', pct: -2, desc: '주가 -2%' },
  { id: 'bear_3', ko: '곰: III',  en: 'Bear III', type: 'bear', color: 'red', rarity: 'common', pct: -3, desc: '주가 -3%' },
  { id: 'bear_4', ko: '곰: IV',   en: 'Bear IV',  type: 'bear', color: 'red', rarity: 'common', pct: -4, desc: '주가 -4%' },
  { id: 'bear_5', ko: '곰: V',    en: 'Bear V',   type: 'bear', color: 'red', rarity: 'uncommon', pct: -5, desc: '주가 -5%' },
  { id: 'bear_6', ko: '곰: VI',   en: 'Bear VI',  type: 'bear', color: 'red', rarity: 'uncommon', pct: -6, desc: '주가 -6%' },
  { id: 'bear_8', ko: '곰: VIII', en: 'Bear VIII',type: 'bear', color: 'red', rarity: 'rare', pct: -8, desc: '주가 -8%' },
  { id: 'bear_10',ko: '곰: X',    en: 'Bear X',   type: 'bear', color: 'red', rarity: 'rare', pct: -10, desc: '주가 -10%' },
  { id: 'cub',    ko: '아기 곰',  en: 'Cub',      type: 'bear', color: 'red', rarity: 'uncommon', pct: 0, special: 'cub', desc: '큐의 곰 카드 1장당 주가 -1%' },
  { id: 'bear_trap', ko: '베어 트랩', en: 'Bear Trap', type: 'bear', color: 'green', rarity: 'uncommon', pct: 0, special: 'bear_trap', desc: '인접한 곰 카드 1장과 자신을 덱에서 영구 삭제' },
  { id: 'bear_statue', ko: '곰 동상', en: 'Bear Statue', type: 'bear', color: 'red', rarity: 'rare', pct: -2, special: 'bear_statue', desc: '주가 -2%, 인접 카드를 숫자 곰 카드로 변환' },

  // --- INVESTOR (6) ---
  { id: 'the_greedy', ko: '탐욕가', en: 'The Greedy', type: 'investor', color: 'green', rarity: 'common', pct: 5, desc: '주가 +5%' },
  { id: 'the_expert', ko: '전문가', en: 'The Expert', type: 'investor', color: 'green', rarity: 'common', pct: 5, desc: '주가 +5%' },
  { id: 'bottom_fisher', ko: '저가 매수자', en: 'Bottom Fisher', type: 'investor', color: 'green', rarity: 'uncommon', pct: 2, special: 'bottom_fisher', desc: '주가가 $50 미만이면 영구 +2% 성장' },
  { id: 'the_whale', ko: '고래', en: 'The Whale', type: 'investor', color: 'green', rarity: 'rare', pct: 4, special: 'the_whale', desc: '큐의 다른 투자자 카드를 삭제하고 영구 효과 +2%' },
  { id: 'banker', ko: '은행가', en: 'Banker', type: 'investor', color: 'green', rarity: 'rare', pct: 0, special: 'banker', desc: '토큰 +1 (주가 <$100/<$10/<$1/<$0.1마다 각 +1 추가)' },
  { id: 'the_reaper', ko: '사신', en: 'The Reaper', type: 'investor', color: 'red', rarity: 'rare', pct: 0, special: 'the_reaper', desc: '주가 >$10이면 주가를 $10으로 강제 조정하고 보유 토큰 전부 소실' },

  // --- SYSTEM (9) ---
  { id: 'scale_in', ko: '분할 매수', en: 'Scale In', type: 'system', color: 'green', rarity: 'common', pct: 1, special: 'scale_in', desc: '발동할 때마다 영구 +1% 성장' },
  { id: 'leverage_2', ko: '레버리지 2.0', en: 'Leverage 2.0', type: 'system', color: 'green', rarity: 'uncommon', pct: 2, special: 'leverage_2', desc: '주가 +2%, 현재 보유 주식 수 ×1.5 (거래 중에만)' },
  { id: 'noise', ko: '노이즈', en: 'Noise', type: 'system', color: 'red', rarity: 'common', pct: 0, special: 'noise', desc: '주가 -4% ~ +4% 무작위 변동' },
  { id: 'null_card', ko: '널 (Null)', en: 'Null', type: 'system', color: 'red', rarity: 'common', pct: 0, special: 'self_delete', desc: '효과 없음. 발동 후 덱에서 자가 삭제' },
  { id: 'reset_card', ko: '리셋', en: 'Reset', type: 'system', color: 'red', rarity: 'rare', pct: 0, special: 'reset_price', desc: '주가를 $100으로 초기화 후 자가 삭제' },
  { id: 'alpha', ko: '알파', en: 'Alpha', type: 'system', color: 'green', rarity: 'rare', pct: 1, special: 'alpha', desc: '지정 슬롯(1번→2번…)에서 발동 시 주가·토큰 영구 +1 성장' },
  { id: 'singularity', ko: '특이점', en: 'Singularity', type: 'system', color: 'red', rarity: 'rare', pct: 0, special: 'singularity', desc: '큐 전체가 시스템이면 나머지 삭제 + 랜덤 일반 특전 +2스택' },
  { id: 'repeater', ko: '리피터', en: 'Repeater', type: 'system', color: 'green', rarity: 'rare', pct: 0, special: 'repeater', desc: '왼쪽 카드 2장 재발동 (80% 확률 자가 삭제)' },
  { id: 'overcharge', ko: '오버차지', en: 'Overcharge', type: 'system', color: 'green', rarity: 'rare', pct: 0, special: 'overcharge', desc: '오른쪽 카드 발동 횟수 +2 (5회 사용 후 삭제)' },

  // --- MONKEY (9) ---
  { id: 'champ', ko: '챔프', en: 'Champ', type: 'monkey', color: 'green', rarity: 'common', pct: 0, special: 'champ', desc: '드로우 시 0%~+10% 무작위 상승' },
  { id: 'chimp', ko: '침프', en: 'Chimp', type: 'monkey', color: 'red', rarity: 'common', pct: 0, special: 'chimp', desc: '드로우 시 0%~-10% 무작위 하락' },
  { id: 'the_tribe', ko: '부족', en: 'The Tribe', type: 'monkey', color: 'green', rarity: 'uncommon', pct: 0, special: 'the_tribe', desc: '덱의 원숭이 카드 1장당 주가 +1%' },
  { id: 'monkey_biz', ko: '원숭이 장난', en: 'Monkey Business', type: 'monkey', color: 'red', rarity: 'uncommon', pct: -5, special: 'monkey_biz', desc: '주가 -5%, 큐의 다른 원숭이 카드 임시 ×1.5' },
  { id: 'trade_guru', ko: '매매 구루', en: 'Trade Guru', type: 'monkey', color: 'red', rarity: 'uncommon', pct: -5, special: 'trade_guru', desc: '주가 -5%; 인접 원숭이 삭제 시 대신 +10%' },
  { id: 'apes', ko: '유인원', en: 'Apes', type: 'monkey', color: 'red', rarity: 'rare', pct: -3, special: 'apes', desc: '주가 -3%, 왼쪽 카드를 유인원으로 복제 변환' },
  { id: 'devolution', ko: '퇴화', en: 'Devolution', type: 'monkey', color: 'green', rarity: 'rare', pct: 2, special: 'devolution', desc: '주가 +2%, 인접 비-원숭이 카드를 챔프로 변환' },
  { id: 'the_kong', ko: '더 콩', en: 'The Kong', type: 'monkey', color: 'green', rarity: 'rare', pct: 2, special: 'the_kong', desc: '큐에 Null이 없으면 큐의 다른 카드 삭제 후 효과 영구 2배' },
  { id: 'wukong', ko: '오공', en: 'Wukong', type: 'monkey', color: 'red', rarity: 'rare', pct: 0, special: 'wukong', desc: '오른쪽 카드 복제본 3장을 덱에 추가 후 자가 삭제' },

  // --- BIRD (9) ---
  { id: 'dove', ko: '비둘기', en: 'Dove', type: 'bird', color: 'green', rarity: 'common', pct: 5, desc: '주가 +5%' },
  { id: 'hawk', ko: '매', en: 'Hawk', type: 'bird', color: 'red', rarity: 'common', pct: -5, desc: '주가 -5%' },
  { id: 'early_bird', ko: '얼리 버드', en: 'Early Bird', type: 'bird', color: 'green', rarity: 'uncommon', pct: 10, special: 'early_bird', desc: '1번 슬롯일 때만 주가 +10%' },
  { id: 'sleeping_owl', ko: '잠자는 올빼미', en: 'Sleeping Owl', type: 'bird', color: 'red', rarity: 'uncommon', pct: -10, special: 'sleeping_owl', desc: '주가 -10% (1번 슬롯이면 무효)' },
  { id: 'swan', ko: '백조', en: 'Swan', type: 'bird', color: 'green', rarity: 'uncommon', pct: 10, special: 'swan', desc: '주가 +10% (1/5 확률로 흑조로 변환)' },
  { id: 'black_swan_c', ko: '흑조', en: 'Black Swan', type: 'bird', color: 'red', rarity: 'uncommon', pct: -30, special: 'black_swan_c', desc: '주가 -30% (1/3 확률로 백조로 변환)' },
  { id: 'black_swan_u', ko: '블랙 스완', en: 'BLACK SWAN', type: 'bird', color: 'red', rarity: 'unique', pct: 0, special: 'black_swan_u', desc: '토큰 -3. 모든 카드의 주가 변동 배수(BUFF) 영구 +0.03x' },
  { id: 'dinosaur', ko: '공룡', en: 'Dinosaur', type: 'bird', color: 'green', rarity: 'uncommon', pct: 0, special: 'dinosaur', desc: '보유 토큰당 주가 +0.5%, 발동 후 토큰 1/3 소실' },
  { id: 'icarus', ko: '이카루스', en: 'Icarus', type: 'bird', color: 'green', rarity: 'rare', pct: 10, special: 'icarus', desc: '보유 토큰 전부 소모, 50토큰당 효과 2배 (+10% 기본)' },
  { id: 'phoenix', ko: '불사조', en: 'Phoenix', type: 'bird', color: 'red', rarity: 'rare', pct: -5, special: 'phoenix', desc: '보유 토큰이 10 미만이면 토큰 +100 획득 후 자가 삭제' },

  // --- PHARMA (4) ---
  { id: 'breakthrough', ko: '신약 개발', en: 'Breakthrough', type: 'pharma', color: 'green', rarity: 'rare', pct: 3, special: 'breakthrough', desc: '주가 +3%, 빈 슬롯에 랜덤 희귀 알약 획득 후 자가 삭제' },
  { id: 'peak_season', ko: '성수기', en: 'Peak Season', type: 'pharma', color: 'red', rarity: 'rare', pct: -4, special: 'peak_season', desc: '보유 알약 전부 제거, 제거 1개당 토큰 +5' },
  { id: 'off_label', ko: '오프라벨', en: 'Off-Label', type: 'pharma', color: 'green', rarity: 'uncommon', pct: 2, special: 'off_label', desc: '빈 알약 슬롯을 랜덤 알약으로 채움(최대 2개)' },
  { id: 'pandemic', ko: '팬데믹', en: 'Pandemic', type: 'pharma', color: 'green', rarity: 'common', pct: 2, special: 'pandemic', desc: '보유 알약 1개당 주가 +3% 추가' },

  // --- JUNK (2) ---
  { id: 'third_wheel', ko: '꼽사리', en: 'Third Wheel', type: 'junk', color: 'green', rarity: 'rare', pct: 1, special: 'third_wheel', desc: '큐 최대 슬롯 영구 +1 (80% 확률 자가 삭제)' },
  { id: 'futures', ko: '선물 계약', en: 'Futures', type: 'junk', color: 'red', rarity: 'rare', pct: -20, special: 'half_delete', desc: '주가 -20% (50% 확률 자가 삭제)' },

  // --- IDEOLOGY (4) ---
  { id: 'reformism', ko: '개혁주의', en: 'Reformism', type: 'ideology', color: 'green', rarity: 'rare', pct: 3, special: 'reformism', desc: '버리기 10회 누적마다 랜덤 일반 특전 +1스택' },
  { id: 'humanism', ko: '인본주의', en: 'Humanism', type: 'ideology', color: 'red', rarity: 'rare', pct: -2, special: 'humanism', desc: '드로우될 때마다 토큰 +5' },
  { id: 'revolutionism', ko: '혁명주의', en: 'Revolutionism', type: 'ideology', color: 'green', rarity: 'unique', pct: 3, special: 'revolutionism', desc: '버릴 때 오늘 큐 수정 비용을 0으로 초기화(20% 자가 삭제)' },
  { id: 'fanatics', ko: '광신도', en: 'Fanatics', type: 'ideology', color: 'green', rarity: 'common', pct: 2, special: 'streak_pct', desc: '연속 플레이 일수당 주가 +1% 추가(기본 +2%)' },

  // --- TOOL (3) ---
  { id: 'chains', ko: '체인', en: 'Chains', type: 'tool', color: 'green', rarity: 'rare', pct: 1, special: 'chains', desc: '오른쪽 비-도구 카드 전부 발동 횟수 +1' },
  { id: 'factory', ko: '공장', en: 'Factory', type: 'tool', color: 'red', rarity: 'rare', pct: -3, special: 'factory', desc: '50% 확률로 [흥분제] 알약 획득' },
  { id: 'knife_edge', ko: '칼날', en: 'Knife Edge', type: 'tool', color: 'green', rarity: 'unique', pct: 4, desc: '주가 +4% (강화 시 발동 횟수 급증)' },

  // --- AUTHORITY (3) ---
  { id: 'extortion', ko: '갈취', en: 'Extortion', type: 'authority', color: 'green', rarity: 'rare', pct: 0, special: 'extortion', desc: '연속 발동 일수당 토큰 +1 (끊기면 0으로 리셋)' },
  { id: 'martial_law', ko: '계엄령', en: 'Martial Law', type: 'authority', color: 'red', rarity: 'rare', pct: -15, special: 'martial_law', desc: '주가 -15%; 10일 연속 플레이 시 랜덤 일반 특전 +1스택' },
  { id: 'bribe', ko: '뇌물', en: 'Bribe', type: 'authority', color: 'green', rarity: 'unique', pct: 0, special: 'bribe', desc: '연속 발동 일수 × $150 직접 현금 지급' },

  // --- GLITCH & DISRUPTION (10) ---
  { id: 'chaos', ko: '카오스', en: 'Chaos', type: 'glitch', color: 'red', rarity: 'uncommon', pct: -5, allTypes: true, desc: '주가 -5%. 모든 12종 카드 타입으로 취급(콤보 연결 만능)' },
  { id: 'demand_shock_c', ko: '수요 급증', en: 'Demand Shock', type: 'glitch', color: 'green', rarity: 'uncommon', pct: 7, maxUses: 3, desc: '주가 +7% (3회 발동 후 삭제)' },
  { id: 'supply_shock_c', ko: '공급 충격', en: 'Supply Shock', type: 'glitch', color: 'red', rarity: 'uncommon', pct: -7, maxUses: 3, desc: '주가 -7% (3회 발동 후 삭제)' },
  { id: 'inflation_c', ko: '인플레이션', en: 'Inflation', type: 'glitch', color: 'red', rarity: 'common', pct: 0, special: 'inflation_c', desc: '보유 토큰당 -0.5%(최대 -20%), 토큰 +1' },
  { id: 'new_normal', ko: '뉴 노멀', en: 'New Normal', type: 'glitch', color: 'red', rarity: 'uncommon', pct: -10, special: 'new_normal', desc: '주가 -10%, 발동 후 영구 +1%씩 개선' },
  { id: 'panic_buy', ko: '패닉 매수', en: 'Panic Buy', type: 'glitch', color: 'green', rarity: 'uncommon', pct: 20, special: 'half_delete', desc: '주가 +20% (50% 확률 자가 삭제)' },
  { id: 'panic_sell', ko: '패닉 매도', en: 'Panic Sell', type: 'glitch', color: 'red', rarity: 'uncommon', pct: -20, special: 'half_delete', desc: '주가 -20% (50% 확률 자가 삭제)' },
  { id: 'the_mirror', ko: '거울', en: 'The Mirror', type: 'glitch', color: 'green', rarity: 'rare', pct: 0, special: 'the_mirror', desc: '큐의 모든 카드를 오른쪽 카드 복제본으로 임시 변환' },
  { id: 'level_up', ko: '레벨 업', en: 'Level Up', type: 'glitch', color: 'green', rarity: 'rare', pct: 0, special: 'level_up', desc: '큐의 모든 카드 영구 발동 횟수 +1 (자가 삭제)' },
  // Draft extensions. Effects use the same resolution rules as the original set.
  ...[
    ['scrap','고철','junk',7,'half_delete'], ['waste','폐기물','junk',-9,'self_delete'],
    ['salvage','재활용','junk',11,'self_delete'], ['rust','녹슨 부품','junk',-6,'half_delete'],
    ['ratchet','래칫','tool',3,'streak_pct'], ['hammer','망치','tool',-8,'self_delete'],
    ['pulley','도르래','tool',5], ['vice','바이스','tool',-4],
    ['permit','허가증','authority',4], ['fine','과태료','authority',-7,'half_delete'],
    ['mandate','위임장','authority',3,'streak_pct'], ['ban','금지령','authority',-10,'self_delete'],
    ['rally','집회','ideology',3,'streak_pct'], ['dissent','반대파','ideology',-6],
    ['trial','임상 시험','pharma',9,'half_delete'], ['recall','회수 명령','pharma',-9,'self_delete'],
  ].map(([id,ko,type,pct,special]) => ({
    id,ko,en:id,type,pct,special,color:pct>0?'green':'red',rarity:special?'uncommon':'common',
    desc:'주가 '+(pct>0?'+':'')+pct+'%'+({half_delete:' · 50% 확률로 삭제',self_delete:' · 발동 후 삭제',streak_pct:' · 연속 발동 일수당 +1%'}[special]||'')
  })),
  { id: 'virus', ko: '바이러스', en: 'Virus', type: 'glitch', color: 'red', rarity: 'common', pct: -8, special: 'self_delete', desc: '주가 -8%, 발동 후 자가 삭제' },
];

export const CARDS_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

export const PERKS = [
  // Common (8)
  { id: 'antiwork', ko: '반노동', en: 'Antiwork', rarity: 'common', cursed: false, desc: '건너뛰기(SKIP) 보상 토큰 +5개 추가 획득 (예: 10T → 15T)' },
  { id: 'crowlike', ko: '까마귀 습성', en: 'Crowlike', rarity: 'common', cursed: false, desc: '조류(Bird) 카드 발동 시 1/3 확률로 토큰 +1' },
  { id: 'efficient', ko: '효율성', en: 'Efficient', rarity: 'common', cursed: false, desc: '콤보 발동 필요 장수 -1 (최소 2장)' },
  { id: 'final_sprint', ko: '파이널 스프린트', en: 'Final Sprint', rarity: 'common', cursed: false, desc: '큐 마지막 3장의 발동 횟수 +1' },
  { id: 'recycler', ko: '재활용가', en: 'Recycler', rarity: 'common', cursed: false, desc: '큐 카드가 덱에서 삭제될 때마다 시장가치(Market Value) +9%' },
  { id: 'strategist', ko: '전략가', en: 'Strategist', rarity: 'common', cursed: false, desc: '콤보가 발동할 때마다 시장가치(Market Value) +12%' },
  { id: 'runners_up', ko: '준우승', en: 'Runners Up', rarity: 'common', cursed: false, desc: '큐 2번째 카드가 발동할 때마다 토큰 +1' },
  { id: 'the_short', ko: '더 숏', en: 'The Short', rarity: 'common', cursed: false, desc: '큐의 첫 번째 레드 카드 발동 횟수 +1' },

  // Uncommon (6)
  { id: 'feeder', ko: '피더', en: 'Feeder', rarity: 'uncommon', cursed: false, desc: '황소·곰 카드 발동 시 20%(1/5) 확률로 1회 더 발동 (카드당 최대 +5회)' },
  { id: 'fomo', ko: '포모 (FOMO)', en: 'FOMO', rarity: 'uncommon', cursed: false, desc: '단일 틱 +5% 이상 상승 시 현금 부족해도 1주 추가 매수' },
  { id: 'hostile_takeover', ko: '적대적 인수', en: 'Hostile Takeover', rarity: 'uncommon', cursed: false, desc: '큐에 제약 카드가 1장뿐이면 발동 후 삭제 + 빈 슬롯에 랜덤 알약' },
  { id: 'poacher', ko: '밀렵꾼', en: 'Poacher', rarity: 'uncommon', cursed: false, desc: '황소·곰 카드 발동 시 1/5 확률로 덱에서 삭제(덱 압축, 최소 덱 4장 유지)' },
  { id: 'risk_taker', ko: '모험가', en: 'Risk Taker', rarity: 'uncommon', cursed: false, desc: '주식 매수 시 현금 -$1,000까지 대출(레버리지) 허용' },
  { id: 'social_butterfly', ko: '인맥왕', en: 'Social Butterfly', rarity: 'uncommon', cursed: false, desc: '투자자 카드 발동마다 시장가치(Market Value) +2%' },

  // Rare (11)
  { id: 'contrarian', ko: '역발상가', en: 'Contrarian', rarity: 'rare', cursed: false, desc: '주가 하락 틱마다 스택 +1; 50스택 시 보유 토큰 2배(최대 +50) 후 소멸' },
  { id: 'gorilla_mkt', ko: '고릴라 마케팅', en: 'Gorilla Marketing', rarity: 'rare', cursed: false, desc: '매일 첫 원숭이 카드 삭제, 나머지 원숭이 효과 임시 ×2' },
  { id: 'one_trick', ko: '원 트릭 포니', en: 'One Trick Pony', rarity: 'rare', cursed: false, desc: '하루 한 카드가 5회 초과 발동 시 자신 제거 + 다른 특전 3스택 추가' },
  { id: 'pay_to_work', ko: '유료 출근', en: 'Pay To Work', rarity: 'rare', cursed: false, desc: '모든 카드 발동 횟수 +1; 매일 장 마감 시 토큰 -10' },
  { id: 'rapidfire', ko: '속사', en: 'Rapidfire', rarity: 'rare', cursed: false, desc: '큐 1번째 카드 발동 횟수 +3' },
  { id: 'harmony', ko: '하모니', en: 'Harmony', rarity: 'rare', cursed: false, desc: '큐에 4종 이상 타입 플레이 시 전역 배수(BUFF) 영구 +0.05x' },
  { id: 'double_down', ko: '더블 다운', en: 'Double Down', rarity: 'rare', cursed: false, desc: '대기열 맨 마지막 카드의 주가 변동(상승·하락 %)이 2배로 적용' },
  { id: 'consistent', ko: '일관성', en: 'Consistent', rarity: 'rare', cursed: false, desc: '콤보 발동 시 보너스 토큰 +3 추가' },
  { id: 'junky', ko: '약물 중독', en: 'Junky', rarity: 'rare', cursed: false, desc: '획득 시 보유 알약 자동 매도(개당 +4토큰), 알약 구매 시 토큰 +2 환급' },
  { id: 'lucky', ko: '행운아', en: 'Lucky', rarity: 'rare', cursed: false, desc: '모든 확률 발동(1/5 등) 성공률 1.5배' },
  { id: 'control_freak', ko: '통제광', en: 'Control Freak', rarity: 'rare', cursed: false, desc: '매일 무료 이동 +2회 추가' },

  // Cursed Perks (6)
  { id: 'pharmacist_plus', ko: '약사+', en: 'Pharmacist+', rarity: 'cursed', cursed: true, desc: '[저주] 최대 알약 슬롯 +3, 알약 상점 가격 +3토큰' },
  { id: 'speedrunner', ko: '스피드러너+', en: 'Speedrunner+', rarity: 'cursed', cursed: true, desc: '[저주] 즉시 현재 주차 +1 (마감 단축), 전역 BUFF +0.35x' },
  { id: 'accelerate_plus', ko: '가속+', en: 'Accelerate+', rarity: 'cursed', cursed: true, desc: '[저주] 전역 BUFF +0.50x, 매일 토큰 이자 -2' },
  { id: 'cursed_rapid', ko: '저주받은 속사+', en: 'Cursed Rapidfire+', rarity: 'cursed', cursed: true, desc: '[저주] 앞 2장 발동 +2, 매일 덱에 Null 1장 추가' },
  { id: 'seeker_plus', ko: '탐구자+', en: 'Seeker+', rarity: 'cursed', cursed: true, desc: '[저주] 상점 저주 특전 출현율 대폭 증가, 상점 특전 가격 -4토큰' },
  { id: 'annihilate_plus', ko: '섬멸+', en: 'Annihilate+', rarity: 'cursed', cursed: true, desc: '[저주] 즉시 일반 특전 전부 삭제, 삭제 1스택당 토큰 +12' },
];

export const PERKS_BY_ID = Object.fromEntries(PERKS.map(p => [p.id, p]));

export const PILLS = [
  { id: 'narcotic',      ko: '마약성 진정제', en: 'Narcotic',      rarity: 'common',   desc: '큐 앞 3장을 잠금(Lock)하여 다음 날 큐 맨 앞에 유지' },
  { id: 'stimulant',     ko: '흥분제',       en: 'Stimulant',     rarity: 'uncommon', desc: '큐 1번째 카드의 발동 횟수 영구 +2' },
  { id: 'psychedelic',   ko: '환각제',       en: 'Psychedelic',   rarity: 'rare',     desc: '다음 애프터마켓 카드 드래프트를 희귀 카드로 보장' },
  { id: 'painkiller',    ko: '진통제',       en: 'Painkiller',    rarity: 'common',   desc: '현재 주간 시장 이벤트를 즉시 다른 이벤트로 리롤' },
  { id: 'white_powder',  ko: '화이트 파우더', en: 'White Powder',  rarity: 'uncommon', desc: '큐 앞 5장을 즉시 폐기하고 덱에서 새로 5장 드로우' },
  { id: 'dewormer',      ko: '구충제',       en: 'Dewormer',      rarity: 'common',   desc: '큐의 마지막 레드(또는 선택) 카드 1장을 덱에서 영구 삭제' },
  { id: 'relaxant',      ko: '이완제',       en: 'Relaxant',      rarity: 'common',   desc: '오늘 큐 이동·버리기·강화 비용을 0으로 초기화' },
  { id: 'cocktail',      ko: '칵테일',       en: 'Cocktail',      rarity: 'rare',     desc: '비어 있는 모든 알약 슬롯을 랜덤 알약으로 채움' },
  { id: 'sleeping_pill', ko: '수면제',       en: 'Sleeping Pill', rarity: 'uncommon', desc: '현재 주가를 $100 쪽으로 절반 되돌림(가격대 복구)' },
  { id: 'poison_pill',   ko: '독약',         en: 'Poison Pill',   rarity: 'rare',     desc: '주가를 즉시 40% 하락시키고 토큰 +6 획득' },
  { id: 'ice',           ko: '아이스',       en: 'Ice',           rarity: 'rare',     desc: '오늘 모든 카드의 하락(레드) 효과를 무효화' },
  { id: 'digestive',     ko: '소화제',       en: 'Digestive',     rarity: 'common',   desc: '덱의 Null 카드를 전부 제거하고 제거 1장당 토큰 +3' },
];

export const PILLS_BY_ID = Object.fromEntries(PILLS.map(p => [p.id, p]));

export const EVENTS = [
  { id: 'pickers_market', ko: '선별 장세',   en: "Picker's Market", desc: '큐 앞 절반 카드 무효, 뒤 절반 카드 발동 횟수 +1' },
  { id: 'choices_matter', ko: '선택이 중요', en: 'Choices Matter',  desc: '애프터마켓에서 0~6장 자유 선택, 리롤 비용 +2토큰' },
  { id: 'recession',      ko: '경기 침체',   en: 'Recession',       desc: '이번 주 SKIP 불가, 대신 공매도(SHORT SELL) 활성' },
  { id: 'stampede',       ko: '폭주 장세',   en: 'Stampede',        desc: '매일 종료 시 랜덤 숫자 황소 또는 곰 카드 1장 덱에 추가' },
  { id: 'uncertainty',    ko: '불확실성',    en: 'Uncertainty',     desc: '매일 시작 시 Null 카드 2장 덱에 추가' },
  { id: 'upturn',         ko: '호황장',      en: 'Upturn',          desc: '매일 토큰 +5 지급, 대신 이번 주 목표액 +25%' },
  { id: 'oil_shock',      ko: '오일 쇼크',   en: 'Oil Shock',       desc: '레드 카드 발동 시 50% 확률로 발동 횟수 +1' },
  { id: 'black_friday',   ko: '블랙 프라이데이', en: 'Black Friday', desc: '평일 Skip -5토큰, 금요일 Skip 시 +20토큰 추가' },
  { id: 'inefficient',    ko: '비효율 시장', en: 'Inefficient',     desc: '콤보 발동 필요 장수 +2' },
  { id: 'cursed_week',    ko: '저주받은 주간', en: 'Cursed',         desc: '상점 특전 상자에서 저주 특전 출현 확률 대폭 상승' },
  { id: 'holidays',       ko: '연휴 기간',   en: 'Holidays',        desc: '이번 주 일일 카드 큐 슬롯 -2' },
  { id: 'dull_market',    ko: '침체장',      en: 'Dull Market',     desc: '이번 주 모든 카드 주가 변동 배수(BUFF) -0.25x' },
  { id: 'lockdown',       ko: '봉쇄령',      en: 'Lockdown',        desc: '매일 거래 종료 후 랜덤 3장 잠금(다음 날 큐 유지)' },
  { id: 'restructuring',  ko: '구조조정',    en: 'Restructuring',   desc: '큐의 마지막 카드가 발동 후 덱에서 자가 삭제' },
  { id: 'zero_interest',  ko: '제로 금리',   en: 'Zero-Interest',   desc: '토큰 이자 없음, 대신 매일 종료 시 토큰 +3' },
  { id: 'demand_shock_e', ko: '수요 충격',   en: 'Demand Shock',    desc: '알약 가격 +3토큰, 상점 알약 구매 시 즉시 리필' },
];

export const EVENTS_BY_ID = Object.fromEntries(EVENTS.map(e => [e.id, e]));
export const CHARS_BY_ID  = Object.fromEntries(CHARACTERS.map(c => [c.id, c]));
export const DIFFS_BY_ID  = Object.fromEntries(DIFFICULTIES.map(d => [d.id, d]));

// 주식 대난투 — 국내 증시 테마 덱빌딩 로그라이크의 데이터.
// 종목·회사 이름은 모두 가상이다. 금액 단위는 원.

export const DAYS = ['월', '화', '수', '목', '금'];
export const WEEKS = 8;
export const HAND_SIZE = 5;
export const ENERGY = 3;
export const SELL_FEE = 0.002; // 카드 없이 파는 시장가 매도의 수수료·거래세
export const PRICE_LIMIT = 0.3; // 가격제한폭 ±30%
export const INDEX_LIMIT = 0.08; // 지수 서킷브레이커 기준
export const PUSH_CAP = 0.05; // 하루 수급 효과는 5%p까지 온전하고, 넘는 부분은 절반만 먹힌다
export const REVERT = 0.4; // 내가 민 만큼의 40%는 다음 날 반대로 되돌아온다
export const STREAK_STEP = 0.25; // 같은 성향을 이어 낼 때마다 수급 효과 +25%

// 주차별 목표 총자산 (시작 자금 대비 배수)
export const WEEK_TARGETS = [1.03, 1.07, 1.14, 1.24, 1.4, 1.64, 2.01, 2.50];

// vol: 하루 변동성, beta: 지수 민감도
export const ASSETS = [
  { id: 'kospi', name: '코스피', short: '지수', sector: '시장 전체', price: 2600, vol: 0.012, beta: 1, index: true },
  { id: 'semi', name: '한빛전자', short: '반도체', sector: '반도체', price: 71000, vol: 0.026, beta: 1.3 },
  { id: 'batt', name: '누리에너지', short: '2차전지', sector: '2차전지', price: 384000, vol: 0.036, beta: 1.4 },
  { id: 'bio', name: '새봄바이오', short: '바이오', sector: '바이오', price: 92000, vol: 0.042, beta: 0.7 },
  { id: 'fin', name: '든든금융', short: '금융', sector: '금융', price: 58000, vol: 0.016, beta: 0.8 },
  { id: 'ship', name: '바다중공업', short: '조선·방산', sector: '조선·방산', price: 143000, vol: 0.03, beta: 1.0 },
  { id: 'ent', name: '별빛엔터', short: '엔터·게임', sector: '엔터·게임', price: 47000, vol: 0.034, beta: 0.9 },
];

// target: none | stock(개별 종목) | asset(지수 포함) | pos(보유 포지션)
// rarity: 0 기본, 1 흔함, 2 드묾, 3 희귀
export const CARDS = {
  split: { name: '분할 매수', cost: 1, type: 'order', target: 'stock', rarity: 0, text: '고른 종목을 현금의 20%만큼 삽니다.' },
  conviction: { name: '뚝심 매수', cost: 1, type: 'order', target: 'stock', rarity: 1, text: '고른 종목을 현금의 40%만큼 삽니다.' },
  allin: { name: '몰빵', cost: 2, type: 'order', target: 'stock', rarity: 2, text: '고른 종목을 남은 현금 전부로 삽니다.' },
  avgdown: { name: '물타기', cost: 1, type: 'order', target: 'pos', rarity: 1, text: '손실 중인 주식을 현금의 30%만큼 더 삽니다. 카드 1장을 뽑습니다.' },
  pyramid: { name: '불타기', cost: 1, type: 'order', target: 'pos', rarity: 1, text: '수익 중인 주식을 현금의 30%만큼 더 삽니다. 오늘 이 포지션의 상승 수익이 1.5배입니다.' },
  takeprofit: { name: '익절', cost: 0, type: 'order', target: 'pos', rarity: 0, text: '수익 중인 포지션을 수수료 없이 모두 팝니다. 카드 1장을 뽑습니다.' },
  cutloss: { name: '손절', cost: 0, type: 'order', target: 'pos', rarity: 0, text: '손실 중인 포지션을 수수료 없이 모두 팝니다. 주문권 +1.' },
  liquidate: { name: '전량 청산', cost: 0, type: 'order', target: 'none', rarity: 1, text: '공모주를 제외한 모든 포지션을 수수료 없이 팔고 2장을 뽑습니다. 미경과 콜 프리미엄은 반환합니다.' },
  daytrade: { name: '단타', cost: 1, type: 'order', target: 'stock', rarity: 1, text: '고른 종목을 현금의 50%만큼 삽니다. 오늘 장 마감에 자동으로 팝니다. 카드 1장을 뽑습니다.' },
  follow: { name: '수급 추종', cost: 1, type: 'order', target: 'none', rarity: 1, text: '오늘 신호가 가장 강한 종목을 현금의 30%만큼 삽니다.' },
  contrarian: { name: '역발상', cost: 1, type: 'order', target: 'none', rarity: 2, text: '어제 가장 많이 내린 종목을 현금의 30%만큼 삽니다. 오늘 이 포지션의 상승 수익이 2배입니다.' },
  sangtta: { name: '상한가 따라잡기', cost: 2, type: 'order', target: 'stock', rarity: 3, text: '고른 종목을 현금의 30%만큼 삽니다. 오늘 +8% 이상 오르면 수익이 3배, 아니면 3%를 더 잃습니다.' },

  // 수급 카드: 오늘 주가를 직접 민다. 같은 성향을 이어 내면 기세가 붙는다.
  bullpush: { name: '매수세 몰이', cost: 1, type: 'flow', target: 'stock', rarity: 0, text: '고른 종목의 오늘 등락을 +2%p 밀어 올립니다.' },
  bullherd: { name: '황소 떼', cost: 2, type: 'flow', target: 'stock', rarity: 1, text: '고른 종목의 오늘 등락을 +4%p 밀어 올립니다.' },
  theme: { name: '테마 띄우기', cost: 1, type: 'flow', target: 'stock', rarity: 1, text: '고른 종목을 +1%p 밀어 올립니다. 카드 1장을 뽑습니다.' },
  bullindex: { name: '지수 견인', cost: 1, type: 'flow', target: 'none', rarity: 1, text: '코스피를 +0.6%p 끌어올립니다. 종목들도 지수 민감도만큼 따라 오릅니다.' },
  bullarmy: { name: '황소 군단', cost: 1, type: 'flow', target: 'stock', rarity: 2, text: '덱의 황소 성향 카드(주문·ETF·파생 포함) 1장마다 고른 종목을 +0.4%p 밀어 올립니다.' },
  bulllock: { name: '상한가 굳히기', cost: 1, type: 'flow', target: 'stock', rarity: 2, text: '고른 종목을 +1%p 밀어 올립니다. 황소 기세가 3 이상이면 +4%p입니다.' },
  bullrun: { name: '불장', cost: 2, type: 'flow', target: 'none', rarity: 3, text: '모든 종목을 +1.5%p, 코스피를 +0.6%p 밀어 올립니다.' },
  bearpush: { name: '매도세 몰이', cost: 1, type: 'flow', target: 'stock', rarity: 0, text: '고른 종목의 오늘 등락을 -2%p 끌어내립니다.' },
  bearherd: { name: '곰 떼', cost: 2, type: 'flow', target: 'stock', rarity: 1, text: '고른 종목의 오늘 등락을 -4%p 끌어내립니다.' },
  rumor: { name: '악재 흘리기', cost: 1, type: 'flow', target: 'stock', rarity: 1, text: '고른 종목을 -1%p 끌어내립니다. 카드 1장을 뽑습니다.' },
  bearindex: { name: '공포 확산', cost: 1, type: 'flow', target: 'none', rarity: 1, text: '코스피를 -0.6%p 끌어내립니다. 종목들도 지수 민감도만큼 따라 내립니다.' },
  beararmy: { name: '곰 군단', cost: 1, type: 'flow', target: 'stock', rarity: 2, text: '덱의 곰 성향 카드(공매도·인버스·풋 포함) 1장마다 고른 종목을 -0.4%p 끌어내립니다.' },
  bearlock: { name: '하한가 굳히기', cost: 1, type: 'flow', target: 'stock', rarity: 2, text: '고른 종목을 -1%p 끌어내립니다. 곰 기세가 3 이상이면 -4%p입니다.' },
  bearpanic: { name: '패닉 셀', cost: 2, type: 'flow', target: 'none', rarity: 3, text: '모든 종목을 -1.5%p, 코스피를 -0.6%p 끌어내립니다.' },
  flip: { name: '반전', cost: 0, type: 'flow', target: 'asset', rarity: 2, text: '고른 종목에 오늘 쌓인 내 수급의 방향을 뒤집습니다. 기세는 끊기지 않습니다. 강화하면 뒤집으면서 1.5배로 키웁니다.' },

  chase: { name: '추격 매수세', cost: 0, type: 'flow', target: 'stock', rarity: 1, text: '오늘 이미 내 수급으로 오르고 있는 종목을 +1%p 더 밀어 올립니다.' },
  dump: { name: '물량 털기', cost: 0, type: 'flow', target: 'stock', rarity: 1, text: '오늘 이미 내 수급으로 내리고 있는 종목을 -1%p 더 끌어내립니다.' },
  buyback: { name: '자사주 매입', cost: 1, type: 'flow', target: 'none', rarity: 2, text: '내가 주식이나 신용으로 들고 있는 종목을 모두 +1%p씩 밀어 올립니다.' },
  shortreport: { name: '공매도 리포트', cost: 1, type: 'flow', target: 'none', rarity: 2, text: '내가 공매도나 풋옵션을 잡은 종목을 모두 -1%p씩 끌어내립니다. 지수는 -0.4%p.' },
  swap: { name: '손바뀜', cost: 0, type: 'flow', target: 'none', rarity: 2, text: '지금 기세의 성향을 황소↔곰으로 바꾸고 카드 1장을 뽑습니다. 쌓인 기세 수치는 그대로입니다. 강화하면 2장을 뽑습니다.' },
  hype: { name: '기세 몰이', cost: 0, type: 'manage', target: 'none', rarity: 2, exhaust: true, text: '지금 기세 +2. 소멸.' },
  dip: { name: '눌림목 매수', cost: 1, type: 'order', target: 'stock', rarity: 1, text: '어제 내린 종목만 고를 수 있습니다(첫 거래일은 아무 종목이나). 현금의 30%만큼 사고 기세가 1 더 오릅니다.' },
  halfsell: { name: '분할 매도', cost: 0, type: 'order', target: 'pos', rarity: 1, text: '고른 포지션의 절반을 수수료 없이 팝니다. 카드 1장을 뽑습니다.' },
  rollover: { name: '롤오버', cost: 0, type: 'deriv', target: 'pos', rarity: 2, text: '보유 옵션의 만기를 5거래일 미룹니다. 처음 낸 프리미엄의 30%를 현금으로 냅니다.' },
  review: { name: '복기', cost: 1, type: 'info', target: 'none', rarity: 1, text: '버린 더미에서 수급 카드 1장을 손으로 가져옵니다.' },
  reserve: { name: '예약 주문', cost: 1, type: 'manage', target: 'none', rarity: 1, text: '내일 주문권 +2.' },

  deadcat: { name: '데드캣 숏', cost: 1, type: 'deriv', target: 'stock', rarity: 1, text: '어제 오른 종목만 고를 수 있습니다(첫 거래일은 아무 종목이나). 현금의 30%로 공매도하고 기세가 1 더 오릅니다.' },
  shortday: { name: '하락 단타', cost: 1, type: 'deriv', target: 'stock', rarity: 1, text: '현금의 50%로 고른 종목을 공매도합니다. 오늘 장 마감에 자동으로 정리합니다. 카드 1장을 뽑습니다.' },
  shortadd: { name: '숏 불타기', cost: 1, type: 'deriv', target: 'pos', rarity: 1, text: '수익 중인 공매도를 현금의 30%만큼 늘립니다. 카드 1장을 뽑습니다.' },
  bearraid: { name: '공매도 급습', cost: 1, type: 'deriv', target: 'stock', rarity: 2, text: '현금의 20%로 공매도하고 그 종목을 -1.5%p 끌어내립니다.' },
  downgrade: { name: '투자의견 하향', cost: 0, type: 'flow', target: 'stock', rarity: 2, text: '고른 종목을 -1%p 끌어내리고 오늘 신호를 확정합니다.' },

  // 투자자 전용 카드: only에 적힌 투자자의 보상·상점에만 나온다.
  bigbuy: { name: '큰손 매집', cost: 2, type: 'order', target: 'stock', rarity: 2, only: 'ant', text: '현금의 40%만큼 사고 그 종목을 +2%p 밀어 올립니다.' },
  rally: { name: '랠리 선언', cost: 1, type: 'flow', target: 'none', rarity: 2, only: 'ant', text: '기세 +1. 카드 2장을 뽑습니다.' },
  bigshort: { name: '빅 쇼트', cost: 2, type: 'deriv', target: 'stock', rarity: 2, only: 'bear', text: '현금의 40%로 공매도하고 그 종목을 -2%p 끌어내립니다.' },
  fearspread: { name: '투매 전염', cost: 1, type: 'flow', target: 'none', rarity: 2, only: 'bear', text: '오늘 내 수급으로 내리고 있는 종목 하나마다 코스피를 -0.5%p 끌어내립니다.' },
  indexfund: { name: '적립식 펀드', cost: 1, type: 'etf', target: 'none', rarity: 2, only: 'value', text: '현금의 25%로 코스피 ETF를 사고 코스피를 +0.6%p 끌어올립니다.' },
  specialdiv: { name: '특별 배당', cost: 1, type: 'manage', target: 'none', rarity: 2, only: 'value', exhaust: true, text: '보유한 주식·ETF(인버스 포함) 평가액의 2%를 현금으로 받습니다. 소멸.' },
  frenzy: { name: '매수 광풍', cost: 1, type: 'flow', target: 'stock', rarity: 2, only: 'ant', text: '지금 황소 기세 1마다 고른 종목을 +0.5%p 밀어 올립니다(최대 +3%p). 기세가 쌓인 뒤에 낼수록 셉니다.' },
  collapse: { name: '지지선 붕괴', cost: 1, type: 'flow', target: 'stock', rarity: 2, only: 'bear', text: '고른 종목을 -1%p 끌어내립니다. 어제 내린 종목이면 -2.5%p입니다.' },
  defense: { name: '지수 방어', cost: 1, type: 'flow', target: 'none', rarity: 2, only: 'value', text: '코스피를 +0.2%p 끌어올립니다. 오늘 코스피 신호가 하락이면 +0.6%p입니다.' },
  bubble: { name: '거품 경고', cost: 1, type: 'flow', target: 'none', rarity: 2, only: 'value', text: '코스피를 -0.3%p 끌어내립니다. 오늘 코스피 신호가 상승이면 -0.9%p입니다.' },
  invfund: { name: '인버스 적립', cost: 1, type: 'etf', target: 'none', rarity: 2, only: 'value', text: '현금의 25%로 인버스 ETF를 사고 코스피를 -0.6%p 끌어내립니다.' },
  basis: { name: '차익 거래', cost: 1, type: 'deriv', target: 'none', rarity: 2, only: 'deriv', text: '오르는 쪽과 내리는 쪽 포지션을 함께 들고 있으면 현금의 2%를 받고 카드 1장을 뽑습니다.' },
  gamma: { name: '감마 스퀴즈', cost: 1, type: 'flow', target: 'stock', rarity: 2, only: 'deriv', text: '고른 종목을 +1%p 밀어 올립니다. 그 종목 콜옵션을 들고 있으면 +3%p.' },
  scalp: { name: '선물 스캘핑', cost: 1, type: 'deriv', target: 'none', rarity: 2, only: 'deriv', text: '현금의 10%를 증거금으로 오늘 지수 신호 방향에 10배로 겁니다. 장 마감에 자동으로 정리합니다.' },

  etf: { name: 'ETF 적립', cost: 1, type: 'etf', target: 'none', rarity: 0, text: '코스피 ETF를 현금의 25%만큼 삽니다. 지수와 똑같이 움직입니다.' },
  lev: { name: '레버리지 ETF', cost: 1, type: 'etf', target: 'none', rarity: 1, text: '현금의 25%로 지수 하루 등락의 2배를 따라가는 ETF를 삽니다.' },
  inverse: { name: '인버스 ETF', cost: 1, type: 'etf', target: 'none', rarity: 1, text: '현금의 25%로 지수와 반대로 움직이는 ETF를 삽니다.' },
  inv2: { name: '곱버스', cost: 1, type: 'etf', target: 'none', rarity: 2, text: '현금의 25%로 지수 하루 등락의 -2배를 따라가는 ETF를 삽니다.' },
  divetf: { name: '고배당 ETF', cost: 1, type: 'etf', target: 'none', rarity: 1, text: '현금의 25%를 넣습니다. 지수의 절반만 움직이고 금요일마다 3%를 분배합니다.' },
  ccetf: { name: '커버드콜 ETF', cost: 1, type: 'etf', target: 'none', rarity: 2, text: '현금의 25%를 넣습니다. 매일 0.5%를 분배하지만 지수 상승은 하루 +1%까지만 반영합니다.' },

  futlong: { name: '선물 매수', cost: 1, type: 'deriv', target: 'none', rarity: 1, text: '현금의 15%를 증거금으로 지수를 6배로 삽니다. 증거금의 80%를 잃으면 강제 청산됩니다.' },
  futshort: { name: '선물 매도', cost: 1, type: 'deriv', target: 'none', rarity: 1, text: '현금의 15%를 증거금으로 지수 하락에 6배로 겁니다. 증거금의 80%를 잃으면 강제 청산됩니다.' },
  call: { name: '콜옵션', cost: 1, type: 'deriv', target: 'asset', rarity: 1, text: '현금의 8%를 프리미엄으로 냅니다. 만기일(목)까지 오른 만큼 크게 받고, 못 오르면 프리미엄을 잃습니다.' },
  put: { name: '풋옵션', cost: 1, type: 'deriv', target: 'asset', rarity: 1, text: '현금의 8%를 프리미엄으로 냅니다. 만기일(목)까지 내린 만큼 크게 받고, 안 내리면 프리미엄을 잃습니다.' },
  straddle: { name: '스트래들', cost: 2, type: 'deriv', target: 'none', rarity: 2, text: '지수 콜옵션과 풋옵션을 현금의 5%씩 함께 삽니다. 어느 쪽이든 크게 움직이면 법니다.' },
  protput: { name: '보호 풋', cost: 0, type: 'deriv', target: 'pos', rarity: 2, text: '보유 주식·ETF와 같은 크기의 풋옵션을 삽니다. 만기 하락에 대비하고 1장을 뽑습니다.' },
  coveredcall: { name: '커버드콜', cost: 0, type: 'deriv', target: 'pos', rarity: 2, text: '보유 주식·ETF의 콜을 팔아 프리미엄을 바로 받습니다. 만기일까지 이 포지션의 상승은 하루 +1%까지입니다. 조기 매도 시 잔여분 반환. 1장을 뽑습니다.' },
  margin: { name: '신용 매수', cost: 1, type: 'deriv', target: 'stock', rarity: 2, text: '현금의 30%를 담보로 고른 종목을 2배로 삽니다. 담보의 80%를 잃으면 반대매매됩니다.' },
  short: { name: '대차 공매도', cost: 1, type: 'deriv', target: 'stock', rarity: 2, text: '현금의 30%를 담보로 고른 종목의 하루 등락과 반대로 1.2배 움직이는 포지션을 잡습니다. 내리는 날마다 불어나고, 오르면 그만큼 잃습니다.' },

  report: { name: '증권사 리포트', cost: 0, type: 'info', target: 'asset', rarity: 0, text: '고른 종목의 오늘 신호를 확정합니다. 확정된 신호는 틀리지 않습니다.' },
  news: { name: '뉴스 속보', cost: 0, type: 'info', target: 'none', rarity: 0, text: '카드 2장을 뽑습니다.' },
  overtime: { name: '장전 분석', cost: 0, type: 'info', target: 'none', rarity: 2, exhaust: true, text: '주문권 +2. 소멸.' },
  stoploss: { name: '스탑로스', cost: 0, type: 'manage', target: 'pos', rarity: 1, text: '고른 포지션의 오늘 손실을 평가액의 -2%로 막고 강제 청산도 막습니다. 옵션에는 쓸 수 없습니다.' },
  cma: { name: 'CMA 파킹', cost: 1, type: 'manage', target: 'none', rarity: 1, text: '남은 현금의 1.5%를 이자로 받습니다. 하루 한 번.' },
  payday: { name: '월급날', cost: 1, type: 'manage', target: 'none', rarity: 1, exhaust: true, text: '현금 +20만원. 소멸.' },
  ipo: { name: '공모주 청약', cost: 1, type: 'manage', target: 'none', rarity: 2, exhaust: true, text: '현금의 20%를 청약합니다. 오늘 장 마감에 상장 결과에 따라 -25% ~ +300%로 돌려받습니다. 소멸.' },
};

// 성향: 황소는 상승에, 곰은 하락에 거는 카드. 나머지는 중립.
const BULL = ['frenzy', 'defense', 'split', 'conviction', 'allin', 'avgdown', 'pyramid', 'daytrade', 'follow', 'contrarian', 'sangtta', 'etf', 'lev', 'divetf', 'ccetf', 'futlong', 'call', 'margin', 'bullpush', 'bullherd', 'theme', 'bullindex', 'bullarmy', 'bulllock', 'bullrun', 'chase', 'buyback', 'dip', 'bigbuy', 'rally', 'indexfund', 'gamma'];
const BEAR = ['bubble', 'invfund', 'collapse', 'inverse', 'inv2', 'futshort', 'put', 'short', 'bearpush', 'bearherd', 'rumor', 'bearindex', 'beararmy', 'bearlock', 'bearpanic', 'dump', 'shortreport', 'deadcat', 'shortday', 'shortadd', 'bearraid', 'downgrade', 'bigshort', 'fearspread'];
for (const id of BULL) CARDS[id].stance = 'bull';
for (const id of BEAR) CARDS[id].stance = 'bear';

// 노선 전환: 주말 상점에서 한쪽 성향 카드를 짝이 되는 반대 성향 카드로 바꾼다. 짝이 없는 카드는 그대로 남는다.
export const MIRROR = {
  bear: { bullpush: 'bearpush', bullherd: 'bearherd', theme: 'rumor', bullindex: 'bearindex', bullarmy: 'beararmy', bulllock: 'bearlock', bullrun: 'bearpanic', chase: 'dump', buyback: 'shortreport', split: 'short', conviction: 'short', margin: 'short', daytrade: 'shortday', dip: 'deadcat', pyramid: 'shortadd', etf: 'inverse', divetf: 'inverse', lev: 'inv2', indexfund: 'invfund', defense: 'bubble' },
  bull: { bearpush: 'bullpush', bearherd: 'bullherd', rumor: 'theme', bearindex: 'bullindex', beararmy: 'bullarmy', bearlock: 'bulllock', bearpanic: 'bullrun', dump: 'chase', shortreport: 'buyback', short: 'conviction', shortday: 'daytrade', deadcat: 'dip', shortadd: 'pyramid', inverse: 'etf', inv2: 'lev', invfund: 'indexfund', bubble: 'defense' },
};
export const STANCE_LABEL = { bull: '황소', bear: '곰' };

export const TYPE_LABEL = { flow: '수급', order: '주문', etf: 'ETF', deriv: '파생', info: '정보', manage: '운용' };

// 투자 원칙 (지속 효과). price: 원
export const RELICS = {
  longterm: { name: '장기 투자', price: 700000, text: '3일 이상 보유한 주식·ETF는 오른 날마다 +0.4%p를 더 법니다.' },
  diversify: { name: '분산 투자', price: 600000, text: '서로 다른 자산을 3개 이상 보유하면 그날 손실이 25% 줄어듭니다.' },
  monitors: { name: '모니터 3대', price: 900000, text: '매일 카드를 1장 더 뽑습니다.' },
  scalper: { name: '단타 본능', price: 900000, text: '주문권 +1. 대신 매일 장 마감에 현금의 0.3%를 수수료로 냅니다.' },
  flow: { name: '수급 탐지기', price: 800000, text: '신호가 맞을 확률이 15%p 올라갑니다.' },
  dividend: { name: '배당 통장', price: 700000, text: '금요일마다 주식·ETF 평가액의 1.5%를 배당으로 받습니다.' },
  isa: { name: '절세 계좌', price: 500000, text: '시장가 매도 수수료가 없어지고, 익절할 때 수익의 5%를 더 받습니다.' },
  optionpro: { name: '옵션 고수', price: 700000, text: '옵션 프리미엄이 25% 싸집니다.' },
  marginvip: { name: '증거금 우대', price: 800000, text: '선물이 7배로 움직이고, 증거금의 90%를 잃어야 강제 청산됩니다.' },
  beast: { name: '야수의 심장', price: 800000, text: '레버리지·인버스 ETF로 번 날의 수익이 25% 커집니다.' },
  safety: { name: '안전마진', price: 600000, text: '주간 목표에 3% 이내로 모자라면 한 번은 통과합니다.' },
  fear: { name: '공포에 사라', price: 600000, text: '지수가 2% 넘게 내린 다음 날은 주문권 +1.' },
  compound: { name: '복리의 마법', price: 700000, text: '주간 목표를 넘길 때마다 현금의 2%를 이자로 받습니다.' },
  bullhorn: { name: '황소의 뿔', price: 800000, text: '황소 수급 카드가 +0.3%p 더 밉니다.' },
  bearclaw: { name: '곰의 발톱', price: 800000, text: '곰 수급 카드가 -0.3%p 더 밉니다.' },
  trend: { name: '추세 추종', price: 900000, text: '기세 1단계마다 수급 효과가 +25% 대신 +40% 커집니다.' },
  longshort: { name: '롱숏 펀드', price: 700000, text: '하루에 황소 카드와 곰 카드를 모두 내면 주문권 +1.' },
  stamina: { name: '뒷심', price: 700000, text: '내가 민 주가의 다음 날 되돌림이 절반으로 줄어듭니다.' },
  purebull: { name: '순혈 황소', price: 800000, text: '덱에 곰 카드가 한 장도 없으면 매일 주문권 +1.' },
  purebear: { name: '순혈 곰', price: 800000, text: '덱에 황소 카드가 한 장도 없으면 매일 주문권 +1.' },
  thin: { name: '소수 정예', price: 700000, text: '덱이 12장 이하면 매일 카드를 1장 더 뽑습니다.' },
  thick: { name: '물량 공세', price: 700000, text: '덱이 20장 이상이면 수급 카드가 0.5%p 더 밉니다.' },
  combo: { name: '작전 설계', price: 900000, text: '주도주·투매·쌍끌이 족보의 배율이 1.5배 대신 2배가 됩니다.' },
  whale: { name: '지수 큰손', price: 900000, text: '지수를 미는 수급 카드의 효과가 2배가 됩니다.' },
  earlybird: { name: '장전 시간외', price: 700000, text: '월요일마다 주문권 +2.' },
  salary: { name: '적립식 습관', price: 500000, text: '월요일마다 현금 +10만원.' },
  onewell: { name: '한 우물', price: 800000, text: '포지션을 한 종목(또는 지수)에만 들고 있으면 그 종목을 미는 수급 카드가 0.5%p 더 밉니다.' },
  twoway: { name: '양방향 계좌', price: 800000, text: '덱에 황소 카드와 곰 카드가 각각 4장 이상이면 매일 카드를 1장 더 뽑습니다.' },
  research: { name: '리서치센터', price: 600000, text: '매일 처음 쓰는 정보 카드가 카드 1장을 더 뽑아 줍니다.' },
};

// 찬스: 한 번 쓰면 사라지는 도구. 최대 3개까지 들고, 주문권 없이 씁니다.
export const ITEM_LIMIT = 3;
export const ITEMS = {
  cashcall: { name: '긴급 자금', price: 200000, text: '오늘 주문권 +2.' },
  wire: { name: '속보 구독', price: 200000, text: '오늘 모든 종목의 신호를 확정합니다.' },
  lock: { name: '물량 잠금', price: 250000, text: '오늘 내가 민 수급은 내일 되돌아오지 않습니다.' },
  reroll: { name: '패 갈이', price: 150000, text: '손패를 모두 버리고 같은 수만큼 다시 뽑습니다.' },
  insure: { name: '손실 보험', price: 250000, text: '오늘 장 마감 손익이 마이너스면 손실의 절반을 돌려받습니다.' },
  shield: { name: '추가 증거금', price: 200000, text: '오늘은 선물·신용이 강제 청산되지 않습니다.' },
};

// 난이도: 주간 목표의 가파르기
export const DIFFICULTIES = {
  easy: { name: '입문', scale: 0.7, desc: '목표가 완만합니다. 규칙을 익히기 좋습니다.' },
  normal: { name: '표준', scale: 1, desc: '기본 난이도.' },
  hard: { name: '고수', scale: 1.4, desc: '목표가 가파릅니다. 족보와 레버리지를 써야 합니다.' },
  ...Object.fromEntries(['신호 정확도 -6%p','시장 변동성 +15%','월요일 주문권 -1','목요일 손패 -1','수급 되돌림 1.5배'].map((_,i,rules)=>
    ['master'+(i+1),{name:'명인 '+(i+1),scale:1.4,rank:i+1,desc:'고수 기준 · '+rules.slice(0,i+1).join(' · ')}])),
};

// mu: 그날 기대 등락 추가분(all = 지수), swing: 방향을 알 수 없는 충격, vol: 변동성 배수
export const EVENTS = [
  { id: 'export', title: '반도체 수출 호조', hint: '수출 통계가 예상을 웃돌았습니다. 반도체에 훈풍.', mu: { semi: 0.03 } },
  { id: 'foreign_buy', title: '외국인 순매수', hint: '외국인이 대형주를 쓸어 담고 있습니다.', mu: { all: 0.012, semi: 0.01, fin: 0.008 } },
  { id: 'foreign_sell', title: '외국인 순매도', hint: '환율이 뛰자 외국인이 빠져나갑니다.', mu: { all: -0.014, semi: -0.01 } },
  { id: 'rate', title: '금통위 금리 결정일', hint: '기준금리 발표일입니다. 방향은 뚜껑을 열어 봐야 압니다.', swing: { all: 0.018, fin: 0.02 }, vol: 1.3 },
  { id: 'earnings', title: '실적 시즌', hint: '어닝 서프라이즈와 쇼크가 엇갈립니다. 종목별로 크게 흔들립니다.', vol: 1.7 },
  { id: 'rights', title: '유상증자 공시', hint: '2차전지 대장주가 대규모 유상증자를 발표했습니다.', mu: { batt: -0.07 } },
  { id: 'theme', title: '테마주 광풍', hint: '신소재 테마에 개인 매수세가 몰립니다. 엔터·바이오가 들썩입니다.', mu: { ent: 0.035, bio: 0.03 }, vol: 1.3 },
  { id: 'trial', title: '임상 결과 발표', hint: '바이오 임상 3상 결과가 오늘 나옵니다. 대박 아니면 쪽박.', swing: { bio: 0.12 } },
  { id: 'order', title: '초대형 수주', hint: '조선·방산이 해외에서 대형 계약을 따냈습니다.', mu: { ship: 0.045 } },
  { id: 'valueup', title: '밸류업 정책', hint: '주주환원 확대 기대에 금융주가 주목받습니다.', mu: { fin: 0.03, all: 0.004 } },
  { id: 'shortban', title: '공매도 금지', hint: '공매도가 전면 금지됩니다. 숏커버링이 2차전지·바이오로 몰립니다.', mu: { batt: 0.04, bio: 0.03, all: 0.006 } },
  { id: 'shortback', title: '공매도 재개', hint: '공매도가 다시 풀립니다. 고평가 종목에 부담.', mu: { batt: -0.035, bio: -0.025 } },
  { id: 'taxsell', title: '대주주 양도세 매도', hint: '과세 기준일을 앞두고 큰손들이 물량을 덜어냅니다.', mu: { all: -0.008, ent: -0.02, bio: -0.02 } },
  { id: 'pension', title: '연기금 방어', hint: '연기금이 지수를 받칩니다. 낙폭이 제한될 듯합니다.', mu: { all: 0.008 }, vol: 0.6 },
  { id: 'comeback', title: '대형 신작 공개', hint: '엔터·게임 기대작이 오늘 공개됩니다. 반응은 미지수.', swing: { ent: 0.08 } },
  { id: 'warning', title: '투자경고 지정', hint: '급등했던 엔터주가 투자경고 종목이 됐습니다.', mu: { ent: -0.04 } },
  { id: 'ants', title: '개미 매수 행렬', hint: '개인 투자자의 저가 매수가 이어집니다.', mu: { all: 0.006, batt: 0.015 } },
  { id: 'global', title: '뉴욕 증시 급락', hint: '간밤 미국 기술주가 크게 밀렸습니다.', mu: { all: -0.02, semi: -0.015 }, vol: 1.2 },
  { id: 'aiboom', title: 'AI 투자 붐', hint: '빅테크가 설비 투자를 늘린다는 소식입니다. 반도체가 달립니다.', mu: { semi: 0.035, all: 0.004 } },
  { id: 'fx', title: '환율 급등', hint: '원화가 크게 약해졌습니다. 지수는 부담, 수출주는 반깁니다.', mu: { all: -0.01, semi: 0.01, ship: 0.012 } },
  { id: 'strike', title: '조선소 파업', hint: '노사 협상이 결렬됐습니다. 조선·방산 인도 일정에 차질.', mu: { ship: -0.04 } },
  { id: 'hallyu', title: '한류 흥행', hint: '해외 차트를 휩쓸었습니다. 엔터·게임에 매수세.', mu: { ent: 0.04 } },
  { id: 'pf', title: '부동산 PF 부실 우려', hint: '건설사 부도설이 돕니다. 금융주에 찬바람.', mu: { fin: -0.035, all: -0.006 } },
  { id: 'msci', title: '지수 정기 변경', hint: '글로벌 지수 편입·편출이 오늘 반영됩니다. 수급이 크게 쏠립니다.', swing: { all: 0.015 }, vol: 1.2 },
  { id: 'rally', title: '뉴욕 증시 급등', hint: '간밤 미국 증시가 사상 최고치를 썼습니다.', mu: { all: 0.016, semi: 0.012 } },
];
export const WITCHING = { id: 'witching', title: '네 마녀의 날', hint: '선물·옵션 동시 만기일입니다. 선물은 오늘 종가로 정산되고 장이 크게 출렁입니다.', vol: 1.8 };

export const CHARACTERS = {
  ant: {
    name: '황소파 큰손', cash: 10000000, relics: ['bullhorn'],
    desc: '사서 밀어 올립니다. 매수세로 주가를 끌고 가며 주식과 레버리지로 먹습니다.',
    deck: ['bullpush', 'bullpush', 'bullpush', 'split', 'split', 'conviction', 'lev', 'takeprofit', 'cutloss', 'report', 'news'],
  },
  bear: {
    name: '곰 사냥꾼', cash: 11000000, relics: ['bearclaw'],
    desc: '내려야 법니다. 매도세로 주가를 누르고 인버스·풋·공매도로 먹습니다.',
    deck: ['bearpush', 'bearpush', 'bearpush', 'bearherd', 'short', 'short', 'inverse', 'inverse', 'takeprofit', 'report', 'news'],
  },
  value: {
    name: '가치 투자자', cash: 11000000, relics: ['dividend', 'whale'],
    desc: '곰 수급을 낸 날 인버스 이익 +8%. 지수와 배당을 믿습니다. 지수를 천천히 끌어올리며 ETF로 꾸준히 불립니다.',
    deck: ['bullindex', 'bullindex', 'bullindex', 'lev', 'lev', 'etf', 'etf', 'divetf', 'takeprofit', 'report', 'news'],
  },
  venture: {
    name:'공모주 헌터', cash:10000000, relics:['research'],
    desc:'청약으로 기회를 노리고, 테마 수급과 정보 카드로 손패를 순환합니다.',
    deck:['ipo','theme','theme','bullpush','bullpush','split','conviction','lev','takeprofit','report','news'],
  },
  income: {
    name:'배당 설계자', cash:11000000, relics:['dividend','whale'],
    desc:'고배당 ETF와 커버드콜로 시작합니다. 덱에 곰 3장 이상이면 곰 수급을 낸 날 인버스 이익 +10%.',
    deck:['bullindex','bullindex','bullindex','lev','divetf','etf','divetf','coveredcall','takeprofit','report','news'],
  },
  deriv: {
    name: '파생 트레이더', cash: 8000000, relics: ['marginvip'],
    desc: '선물·옵션으로 양방향에 투자합니다. 첫 2주 목표 완화(표준 기준 1.5%p).',
    deck: ['bullindex', 'bearindex', 'bullpush', 'bearpush', 'futlong', 'futshort', 'call', 'put', 'cutloss', 'report', 'news'],
  },
};

export const GLOSSARY = [
  ['방어 카드', '커버드콜·보호 풋·전량 청산 중 매일 처음 손에 들어온 카드가 1장을 더 뽑아 줍니다. 하루에 세 종류를 합쳐 한 번입니다.'],
  ['주문권', '하루에 낼 수 있는 주문 수입니다. 카드 왼쪽 위 숫자만큼 씁니다. 카드 없이 포지션을 눌러 팔 때도 1개를 씁니다.'],
  ['신호', '종목 타일의 화살표는 오늘 등락 예상입니다. 대체로 맞지만 틀릴 수 있습니다. 증권사 리포트로 확정하면 틀리지 않습니다.'],
  ['수급 카드', '오늘 주가를 직접 미는 카드입니다. 황소는 올리고 곰은 내립니다. 종목 타일에 "내 수급"으로 쌓인 만큼 장 마감 등락에 더해집니다. 하루 5%p 초과분은 절반만 적용합니다. 한 종목에 순수하게 한 방향으로 5장 차이를 만들면 수급 돌파 ×2.5로 초과분도 전부 반영합니다. 가격 제한은 유지됩니다.'],
  ['기세', '같은 성향(황소 또는 곰) 카드를 이어서 낼 때마다 기세가 1씩 오르고, 수급 카드 효과가 기세 1단계마다 25%씩 커집니다. 반대 성향을 내면 1로 돌아갑니다. 중립 카드는 기세를 끊지 않습니다.'],
  ['되돌림', '내가 민 만큼의 40%는 다음 날 반대로 되돌아옵니다. 올린 다음 날은 팔거나 풋으로, 내린 다음 날은 사서 되돌림까지 먹을 수 있습니다.'],
  ['족보', '수급 카드의 짜임새가 맞으면 수급이 커집니다. 주도주·투매: 하루에 한 종목을 같은 방향 수급 카드 3장 이상으로 밀면 그 종목 수급 1.5배. 쌍끌이: 같은 날 지수와 종목을 같은 방향으로 밀면 지수 수급 1.5배. 롱숏: 같은 날 한 종목은 2%p 이상 올리고 다른 종목은 2%p 이상 내리면 양쪽 수급 1.25배.'],
  ['노선 전환', '주말 상점에서 황소 카드를 짝이 되는 곰 카드로(또는 반대로) 한꺼번에 바꿉니다. 매수세 몰이↔매도세 몰이, 분할 매수→대차 공매도, 레버리지 ETF↔곱버스처럼 짝이 정해져 있고, 선물·옵션과 투자자 전용 카드는 바뀌지 않습니다(가치 투자자의 적립식 펀드↔인버스 적립, 지수 방어↔거품 경고만 예외). 새 노선과 어긋나는 포지션은 수수료 없이 정리됩니다.'],
  ['강화', '보상에서 이미 가진 카드가 나오면 한 장 더 넣는 대신 강화할 수 있고, 주말 상점에서도 한 번 강화할 수 있습니다. 강화하면 그 카드 전부가 바뀝니다. 수급 카드는 효과 +50%, 나머지는 주문권 1개가 덜 들고, 원래 0인 카드는 카드 1장을 더 뽑습니다.'],
  ['보상', '수요일 장 마감과 금요일 목표 달성 때 카드 3장 중 1장을 고릅니다. 수요일에 고른 카드는 뽑을 더미에 섞여 들어갑니다.'],
  ['찬스', '한 번 쓰면 사라지는 도구입니다. 주말 상점에서 사고, 주간 목표를 넘기면 하나를 받습니다. 최대 3개까지 들 수 있고 주문권 없이 씁니다.'],
  ['포지션으로 키우기', '수급으로 방향을 만들고 포지션으로 크기를 키웁니다. 종목을 밀면 주식·신용·종목 옵션이, 지수를 밀면 레버리지 ETF·선물·지수 옵션이 함께 움직입니다.'],
  ['ETF', '지수를 통째로 사는 상품입니다. 개별 종목보다 덜 흔들립니다.'],
  ['레버리지·인버스', '레버리지는 지수 하루 등락의 2배, 인버스는 반대, 곱버스는 -2배로 움직입니다. 매일 다시 계산되므로 오르락내리락하는 장에서는 조금씩 녹습니다.'],
  ['선물', '증거금만 내고 지수를 6배 크기로 사거나 팝니다. 진입한 뒤 지수가 불리하게 움직여 증거금 대부분을 잃으면 강제 청산됩니다.'],
  ['옵션', '프리미엄을 내고 만기일(매주 목요일)의 가격에 겁니다. 콜은 오르면, 풋은 내리면 법니다. 손실은 프리미엄까지입니다. 변동성이 큰 종목일수록 프리미엄이 비쌉니다.'],
  ['네 마녀의 날', '4주차와 8주차 목요일은 선물과 옵션이 함께 만기입니다. 변동성이 커지고 선물이 그날 정산됩니다.'],
  ['가격제한폭', '개별 종목은 하루 ±30%(상한가·하한가)까지만 움직입니다. 지수가 8% 내리면 서킷브레이커가 걸려 더 내리지 않습니다. 실제 시장과 달리 이 게임에서는 지수 상승도 하루 +8%까지입니다.'],
  ['주간 목표', '금요일 장 마감 때 총자산(현금 + 평가액)이 목표를 넘어야 다음 주로 갑니다. 8주를 버티면 승리합니다.'],
];

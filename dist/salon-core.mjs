import { newTables } from "./salon-new-data.mjs";
export const games = [
  [
    "azul",
    "아줄",
    "AZUL",
    "도자기 타일을 골라 궁전의 모자이크를 완성하세요.",
    "harbour",
    2,
  ],
  [
    "lost",
    "로스트 시티",
    "LOST CITIES",
    "다섯 탐험로에 투자하고 더 높은 숫자로 전진하세요.",
    "island",
    2,
  ],
  [
    "stop",
    "캔트 스탑",
    "CAN’T STOP",
    "주사위를 짝지어 세 봉우리를 먼저 정복하세요.",
    "fort",
    2,
  ],
  [
    "lucky",
    "럭키 넘버스",
    "LUCKY NUMBERS",
    "네잎클로버를 가로세로 오름차순으로 채우세요.",
    "produce",
    2,
  ],
  [
    "six",
    "젝스님트",
    "6 NIMMT!",
    "다섯 장이 찬 줄에 여섯 번째 소가 되지 마세요.",
    "settlement",
    4,
  ],
  [
    "santorini",
    "산토리니",
    "SANTORINI",
    "일꾼을 옮기고 탑을 지어 3층에 먼저 올라가세요.",
    "harbour",
    2,
  ],
  [
    "sale",
    "포 세일",
    "FOR SALE",
    "부동산 경매에서 낙찰받은 건물을 비싼 수표로 바꾸세요.",
    "settlement",
    3,
  ],
  [
    "thanks",
    "노 땡스!",
    "NO THANKS!",
    "칩을 내고 넘기거나 연속된 숫자를 모아 벌점을 줄이세요.",
    "trade",
    3,
  ],
  [
    "schotten",
    "쇼텐토텐",
    "SCHOTTEN TOTTEN",
    "아홉 경계석에서 세 장의 조합으로 영토를 차지하세요.",
    "fort",
    2,
  ],
  [
    "coloretto",
    "컬러레또",
    "COLORETTO",
    "색을 세 종류에 집중하고 불리한 줄은 상대에게 남기세요.",
    "island",
    3,
  ],
  [
    "quarto",
    "쿼토",
    "QUARTO",
    "상대가 건넨 말을 놓아 속성이 같은 말 네 개를 한 줄로 이으세요.",
    "upgrade",
    2,
  ],
  [
    "society",
    "하이 소사이어티",
    "HIGH SOCIETY",
    "사치품에 입찰하세요. 가장 가난한 사람은 탈락합니다.",
    "order",
    3,
  ],
  [
    "lama",
    "라마",
    "L.L.A.M.A.",
    "카드를 이어 내고 적당한 순간에 라운드를 빠져나오세요.",
    "produce",
    3,
  ],
  [
    "red",
    "레드 세븐",
    "RED7",
    "카드 한 장으로 승리 조건을 바꾸고 선두를 유지하세요.",
    "trade",
    2,
  ],
  [
    "worms",
    "픽꼬미노",
    "PICKOMINO",
    "같은 눈을 모아 벌레 타일을 가져오세요.",
    "produce",
    2,
  ],
  [
    "thegame",
    "더 게임",
    "THE GAME",
    "네 더미를 오르내리며 모든 숫자를 비우는 협력전입니다.",
    "fort",
    2,
  ],
  [
    "quixo",
    "퀵소",
    "QUIXO",
    "가장자리 큐브를 밀어 같은 기호 다섯 개를 이으세요.",
    "upgrade",
    2,
  ],
  [
    "gobble",
    "고블렛 고블러스",
    "GOBBLET GOBBLERS",
    "작은 말을 덮어 내 색 세 개를 한 줄로 놓으세요.",
    "trade",
    2,
  ],
  [
    "inca",
    "잉카의 황금",
    "INCAN GOLD",
    "보석을 챙겨 귀환할지 사원 깊숙이 들어갈지 결정하세요.",
    "island",
    4,
  ],
  [
    "set",
    "세트",
    "SET",
    "네 속성이 각각 모두 같거나 모두 다른 세 장을 찾으세요.",
    "order",
    2,
  ],
  ...newTables,
];
export const counts = {
  ...Object.fromEntries(newTables.map(([id]) => [id, [2, 3, 4]])),
  azul: [2, 3, 4],
  stop: [2, 3, 4],
  lucky: [2, 3, 4],
  six: [2, 3, 4, 5, 6],
  sale: [3, 4, 5, 6],
  thanks: [3, 4, 5, 6],
  coloretto: [3, 4, 5],
  society: [3, 4, 5],
  lama: [2, 3, 4, 5, 6],
  worms: [2, 3, 4, 5],
  thegame: [1, 2, 3, 4, 5],
  inca: [3, 4, 5, 6],
  red: [2, 3, 4],
};
export const seq = (n, start = 0) =>
  Array.from({ length: n }, (_, i) => i + start);
let generator = Math.random;
export const randomUnit = () => generator();
export function withBoardRandom(board, fn) {
  const previous = generator;
  generator = () => {
    board.rng = (Math.imul(board.rng, 1664525) + 1013904223) >>> 0;
    return board.rng / 4294967296;
  };
  try { return fn(); } finally { generator = previous; }
}
export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(randomUnit() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const copies = (n, a) => seq(n).flatMap(() => a);
export const sum = (a) => a.reduce((a, b) => a + b, 0);
export const uniq = (a) => [...new Set(a)];
export const pawn = (i) => (i ? "AI " + i : "나");
export const suit = ["청화", "황금", "산호", "흑단", "백자", "비취", "자수정"];
export const sig = ["◆", "☀", "✿", "✦", "❖", "✣", "◈"];
export const color = (i) => sig[i] + " " + suit[i];
export const tile = (v, t = 0) => ({ v: String(v), t });
export const lines = (n) => [
  ...seq(n).map((r) => seq(n).map((c) => r * n + c)),
  ...seq(n).map((c) => seq(n).map((r) => r * n + c)),
  seq(n).map((i) => i * (n + 1)),
  seq(n).map((i) => (i + 1) * (n - 1)),
];
export const neighbors = (i, n) =>
  seq(n * n).filter(
    (j) =>
      j !== i &&
      Math.abs((i % n) - (j % n)) <= 1 &&
      Math.abs(Math.floor(i / n) - Math.floor(j / n)) <= 1,
  );
export function next(s, eligible = () => true) {
  for (let i = 1; i <= s.n; i++) {
    const p = (s.p + i) % s.n;
    if (eligible(p)) {
      s.p = p;
      return;
    }
  }
}
export function finish(s, values, reason) {
  s.values = values;
  s.reason = reason;
  s.done = true;
}
export function screen(prompt) {
  return {
    prompt,
    groups: [],
    moves: [],
    show(label, items, cols = 0, key) {
      this.groups.push({ label, items, cols, key });
    },
    act(label, run, weight = 1, group = "선택", tone = 0, motion) {
      this.moves.push({ label, run, weight, group, tone, motion });
    },
  };
}
export const state = (id, n) => ({
  id,
  n,
  p: 0,
  round: 1,
  done: false,
  log: [],
});
export function ai(moves) {
  return moves.reduce(
    (best, m) => {
      const value = m.weight + Math.random() * 0.85;
      return value > best.value ? { m, value } : best;
    },
    { value: -Infinity },
  ).m;
}

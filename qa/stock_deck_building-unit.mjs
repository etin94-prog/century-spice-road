import * as C from '../dist/stock_deck_building-campaign.mjs';
// 주식 대난투 규칙 단위 테스트: node qa/stock_deck_building-unit.mjs
import assert from 'node:assert/strict';
import * as E from '../dist/stock_deck_building-engine.mjs';
import { CARDS, RELICS, ITEMS, DIFFICULTIES, CHARACTERS, ASSETS, EVENTS, WEEK_TARGETS, WEEKS, MIRROR } from '../dist/stock_deck_building-data.mjs';

let n = 0;
const test = (name, fn) => { fn(); n++; console.log('PASS', name); };
// 손패와 등락을 정해 놓은 판
const fresh = (hand, moves = {}, character = 'ant') => {
  const st = E.createRun({ seed: 'UNIT', character });
  st.hand = [...hand]; st.energy = 9; st.day = 0;
  if (character === 'ant') st.relics = []; // 카드 수치만 보려고 황소파의 시작 원칙(황소의 뿔)은 뺀다
  for (const a of ASSETS) st.moves[a.id] = moves[a.id] ?? 0;
  return st;
};
// 장을 마감한다. 수요일 중간 보상은 건너뛴다.
const close = (st) => { const r = E.endDay(st); if (st.midweek) E.pickReward(st, -1); return r; };
const near = (a, b, tol = 2) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('데이터가 서로 맞물린다', () => {
  for (const ch of Object.values(CHARACTERS)) {
    for (const id of ch.deck) assert.ok(CARDS[id], id);
    for (const id of ch.relics) assert.ok(RELICS[id], id);
  }
  assert.equal(WEEK_TARGETS.length, WEEKS);
  for (const e of EVENTS) for (const k of Object.keys({ ...e.mu, ...e.swing })) assert.ok(k === 'all' || ASSETS.some((a) => a.id === k), k);
  for (const c of Object.values(CARDS)) assert.ok(c.name && c.text && ['none', 'stock', 'asset', 'pos'].includes(c.target));
});

test('같은 시드는 같은 판이 된다', () => {
  const a = E.createRun({ seed: 'SAME' }), b = E.createRun({ seed: 'SAME' });
  assert.deepEqual(a, b);
  close(a); close(b);
  assert.deepEqual(a, b);
  assert.notDeepEqual(E.createRun({ seed: 'OTHER' }).moves, a.moves);
});

test('저장했다 불러와도 이어진다', () => {
  const a = E.createRun({ seed: 'SAVE' });
  const b = JSON.parse(JSON.stringify(a));
  assert.ok(E.validRun(b));
  close(a); close(b);
  assert.deepEqual(a, b);
});

test('분할 매수는 현금의 20%를 쓰고 등락만큼 움직인다', () => {
  const st = fresh(['split'], { semi: 0.1 });
  assert.ok(E.playCard(st, 0, 'semi').ok);
  assert.equal(st.cash, 8000000);
  assert.equal(E.totalAssets(st), 10000000);
  close(st);
  near(E.totalAssets(st), 10200000);
});

test('대상이 없거나 주문권이 없으면 낼 수 없다', () => {
  const st = fresh(['split', 'takeprofit']);
  assert.equal(E.playCard(st, 0, 'kospi').ok, false); // 지수는 개별 종목이 아니다
  assert.equal(E.playCard(st, 1, 1).ok, false);
  st.energy = 0;
  assert.equal(E.playCard(st, 0, 'semi').ok, false);
  assert.equal(st.hand.length, 2);
});

test('레버리지는 2배, 곱버스는 -2배, 인버스는 -1배', () => {
  const st = fresh(['lev', 'inv2', 'inverse'], { kospi: 0.02 });
  for (let i = 0; i < 3; i++) assert.ok(E.playCard(st, 0).ok);
  const [l, d, iv] = st.positions.map((p) => p.cost);
  close(st);
  const [pl, pd, pi] = st.positions;
  near(pl.value, l * 1.04); near(pd.value, d * 0.96); near(pi.value, iv * 0.98);
});

test('선물은 6배로 움직이고 증거금을 잃으면 강제 청산된다', () => {
  const st = fresh(['futlong'], { kospi: 0.01 });
  E.playCard(st, 0);
  const m = st.positions[0].cost;
  close(st);
  near(st.positions[0].value, m * 1.06, m * 0.002);
  st.moves.kospi = -0.08;
  close(st);
  assert.equal(st.positions.length, 1, '증거금이 남아 있으면 버틴다');
  st.moves.kospi = -0.08;
  const r = close(st);
  assert.equal(st.positions.length, 0);
  assert.equal(st.stats.liquidations, 1);
  assert.ok(r.items.some((i) => /강제 청산/.test(i.text)));
});

test('콜옵션은 만기에 오른 만큼 받고 못 오르면 소멸한다', () => {
  const up = fresh(['call']);
  E.playCard(up, 0, 'bio');
  const p = { ...up.positions[0] };
  assert.equal(p.left, 4);
  up.campaign={xp:[0,0,0],week:1,hit:9,daily:0};
  let rewards = 0;
  for (let d = 0; d < 4; d++) {
    up.moves.bio = 0.05;
    rewards += close(up).campaign.bonus;
  }
  assert.equal(rewards, 30000, '주간 보스 보상 0.3% 한 번');
  assert.equal(up.positions.length, 0);
  const rise = 1.05 ** 4 - 1;
  near(up.cash - rewards, 10000000 - p.cost + p.notional * rise, p.notional * 0.001);
  assert.ok(p.notional * rise > p.cost * 2, '크게 오르면 프리미엄의 몇 배를 받는다');

  const flat = fresh(['call']);
  E.playCard(flat, 0, 'bio');
  for (let d = 0; d < 4; d++) { flat.moves.bio = -0.01; close(flat); }
  assert.equal(flat.cash, 10000000 - p.cost);
});

test('보호 풋은 주식 하락을 메워 준다', () => {
  const st = fresh(['conviction', 'protput']);
  E.playCard(st, 0, 'batt');
  E.playCard(st, 0, st.positions[0].id);
  const start = E.totalAssets(st), premium = st.positions[1].cost;
  for (let d = 0; d < 4; d++) { st.moves.batt = -0.1; close(st); }
  assert.ok(E.totalAssets(st) > start - premium * 1.5, '손실은 프리미엄 언저리에서 멈춘다');
});

test('커버드콜은 프리미엄을 받고 만기까지 상승을 막는다', () => {
  const st = fresh(['conviction', 'coveredcall'], { semi: 0.1 });
  E.playCard(st, 0, 'semi');
  const cash = st.cash;
  E.playCard(st, 0, st.positions[0].id);
  assert.ok(st.cash > cash);
  const v = st.positions[0].value;
  close(st);
  near(st.positions[0].value, v * 1.01);
  for (let d = 0; d < 3; d++) { st.moves.semi = 0; close(st); }
  assert.equal(st.positions[0].cap, undefined, '목요일 만기 뒤에는 풀린다');
});

test('가격제한폭과 서킷브레이커 안에서만 움직인다', () => {
  for (let s = 0; s < 40; s++) {
    const st = E.createRun({ seed: 'LIM' + s });
    for (let d = 0; d < 5 && st.phase === 'play'; d++) {
      for (const a of ASSETS) assert.ok(Math.abs(st.moves[a.id]) <= (a.index ? 0.08 : 0.3) + 1e-9);
      close(st);
    }
  }
});

test('확정한 신호는 실제 등락과 맞는다', () => {
  const st = fresh(['report'], {});
  st.moves.bio = 0.2;
  E.playCard(st, 0, 'bio');
  assert.deepEqual(st.signals.bio, { v: 2, sure: true });
});

test('시장가 매도는 주문권 1개와 수수료를 쓴다', () => {
  const st = fresh(['split']);
  E.playCard(st, 0, 'fin');
  st.energy = 1;
  assert.ok(E.sellPosition(st, st.positions[0].id).ok);
  assert.equal(st.cash, 10000000 - 4000);
  assert.equal(st.energy, 0);
});

test('금요일에 목표를 못 넘기면 끝나고, 넘기면 보상·상점을 거쳐 다음 주로 간다', () => {
  const lose = fresh([]);
  lose.cash = 9000000; lose.day = 4;
  assert.equal(close(lose).weekEnd.ok, false);
  assert.equal(lose.phase, 'over');

  const st = fresh([]);
  st.cash = 12000000; st.day = 4;
  assert.equal(close(st).weekEnd.ok, true);
  assert.equal(st.phase, 'reward');
  assert.equal(st.offer.length, 3);
  const size = st.deck.length;
  E.pickReward(st, 0);
  assert.equal(st.deck.length, size + 1);
  assert.equal(st.phase, 'shop');
  const relic = st.shop.relics[0], cash = st.cash;
  assert.ok(E.buyRelic(st, relic).ok);
  assert.equal(st.cash, cash - RELICS[relic].price);
  assert.ok(E.removeCard(st, 0).ok);
  assert.equal(E.removeCard(st, 0).ok, false);
  E.nextWeek(st);
  assert.deepEqual([st.week, st.day, st.phase], [2, 0, 'play']);
  assert.equal(st.hand.length + st.draw.length, st.deck.length);
});

test('8주차를 넘기면 승리한다', () => {
  const st = fresh([]);
  st.week = 8; st.day = 4; st.cash = 99000000;
  st.campaign={week:8,xp:[0,0,0],hit:8,daily:0};
  close(st);
  assert.equal(st.phase, 'won');
});

test('네 마녀의 날에는 선물이 정산된다', () => {
  const st = fresh(['futlong'], { kospi: 0.01 });
  st.week = 4; st.day = 3;
  E.playCard(st, 0);
  const r = close(st);
  assert.equal(st.positions.length, 0);
  assert.ok(r.items.some((i) => /만기 정산/.test(i.text)));
});

test('소멸 카드는 버린 더미로 가지 않고, 단타는 그날 팔린다', () => {
  const st = fresh(['payday', 'daytrade'], { ent: 0.05 });
  const before = st.discard.length;
  E.playCard(st, 0);
  assert.equal(st.discard.length, before);
  assert.equal(st.cash, 10200000);
  E.playCard(st, 0, 'ent');
  close(st);
  assert.equal(st.positions.length, 0);
  near(st.cash, 10200000 * 1.025, 5);
});

test('수급 카드는 장 마감 등락에 더해지고 포지션이 그만큼 번다', () => {
  const st = fresh(['split', 'bullpush'], { semi: 0.01 });
  E.playCard(st, 0, 'semi');
  E.playCard(st, 0, 'semi');
  near(E.pressureEffect(st, 'semi'), 0.025, 1e-9); // 매수 카드도 황소라 기세 2
  const r = close(st);
  near(r.moves.semi, 0.035, 1e-9);
  near(st.positions[0].value, 2000000 * 1.035);
});

test('같은 성향을 이어 내면 기세가 붙고, 반대 성향은 끊는다', () => {
  const st = fresh(['bullpush', 'bullpush', 'report', 'bullpush', 'bearpush', 'bearpush']);
  E.playCard(st, 0, 'bio'); E.playCard(st, 0, 'bio');
  near(st.pressure.bio, 0.02 + 0.02 * 1.25, 1e-9);
  E.playCard(st, 0, 'fin'); // 중립 카드는 기세를 끊지 않는다
  E.playCard(st, 0, 'bio');
  assert.deepEqual(st.streak, { stance: 'bull', n: 3 });
  near(st.pressure.bio, 0.02 * (1 + 1.25 + 1.5), 1e-9);
  E.playCard(st, 0, 'ent');
  assert.deepEqual(st.streak, { stance: 'bear', n: 1 });
  near(st.pressure.ent, -0.02, 1e-9);
});

test('하루 5%p를 넘는 수급은 절반만 먹히고, 다음 날 40%가 되돌아온다', () => {
  const st = fresh(['bullherd', 'bullherd']);
  E.playCard(st, 0, 'ship'); E.playCard(st, 0, 'ship'); // 4 + 5 = 9%p
  near(E.pressureEffect(st, 'ship'), 0.05 + 0.04 * 0.5, 1e-9);
  close(st);
  near(st.revert.ship, -0.4 * 0.07, 1e-9);
  assert.deepEqual(st.pressure, {});
  assert.equal(st.streak.n, 0);
});

test('지수를 밀면 종목이 민감도만큼 따라가고 선물이 크게 번다', () => {
  const st = fresh(['futlong', 'bullindex', 'bullindex']);
  E.playCard(st, 0);
  E.playCard(st, 0); E.playCard(st, 0);
  near(E.pressureEffect(st, 'kospi'), 0.006 * 2.75, 1e-9);
  near(E.pressureEffect(st, 'batt'), 0.006 * 2.75 * 1.4, 1e-9);
  const m = st.positions[0].cost;
  close(st);
  near(st.positions[0].value, m * (1 + 6 * 0.0165), m * 0.002);
});

test('반전은 쌓인 수급을 뒤집고, 군단은 덱의 같은 성향 수만큼 민다', () => {
  const st = fresh(['bearpush', 'flip', 'flip', 'bullarmy']);
  E.playCard(st, 0, 'fin');
  const e0 = st.energy;
  assert.ok(E.playCard(st, 0, 'fin').ok);
  near(st.pressure.fin, 0.02, 1e-9);
  assert.equal(st.energy, e0, '반전은 주문권을 쓰지 않는다');
  assert.equal(E.playCard(st, 0, 'bio').ok, false);
  st.up.flip = true; E.playCard(st, 0, 'fin'); near(st.pressure.fin, -0.03, 1e-9); st.hand.unshift('flip');
  const bulls = st.deck.filter((id) => CARDS[id].stance === 'bull').length;
  st.streak = { stance: null, n: 0 };
  E.playCard(st, 1, 'bio');
  near(st.pressure.bio, 0.004 * bulls, 1e-9);
});

test('수급을 아무리 실어도 가격제한폭을 넘지 못한다', () => {
  const st = fresh(Array(12).fill('bullherd'), { ent: 0.25 });
  st.energy = 99;
  for (let i = 0; i < 12; i++) E.playCard(st, 0, 'ent');
  assert.equal(close(st).moves.ent, 0.3);
});

test('공매도는 내리는 날마다 불어난다', () => {
  const st = fresh(['short'], { bio: -0.1 });
  E.playCard(st, 0, 'bio');
  const c = st.positions[0].cost;
  assert.equal(E.posLabel(st.positions[0]), '새봄바이오 공매도');
  close(st);
  near(st.positions[0].value, c * 1.12);
  st.moves.bio = -0.1;
  close(st);
  near(st.positions[0].value, c * 1.12 * 1.12, 3);
});

test('한 종목을 수급 카드 3장으로 밀면 주도주 족보가 붙는다', () => {
  const st = fresh(['bullpush', 'bullpush', 'bullpush']);
  E.playCard(st, 0, 'fin'); E.playCard(st, 0, 'fin');
  assert.equal(E.combos(st).list.length, 0);
  E.playCard(st, 0, 'fin');
  const raw = 0.02 * (1 + 1.25 + 1.5);
  assert.deepEqual(E.combos(st).list.map((c) => c.name), ['주도주']);
  near(E.pressureEffect(st, 'fin'), 0.05 + (raw * 1.5 - 0.05) * 0.5, 1e-9);
});

test('쌍끌이와 롱숏 족보', () => {
  const a = fresh(['bullindex', 'bullpush']);
  E.playCard(a, 0); E.playCard(a, 0, 'semi');
  assert.deepEqual(E.combos(a).list.map((c) => c.name), ['쌍끌이']);
  near(E.pressureEffect(a, 'kospi'), 0.006 * 1.5, 1e-9);
  const b = fresh(['bullpush', 'bearpush']);
  E.playCard(b, 0, 'semi'); E.playCard(b, 0, 'bio');
  assert.deepEqual(E.combos(b).list.map((c) => c.name), ['롱숏']);
  near(E.pressureEffect(b, 'semi'), 0.025, 1e-9);
  near(E.pressureEffect(b, 'bio'), -0.025, 1e-9);
});

test('수요일 장 마감에 중간 보상을 고르고, 고른 카드는 뽑을 더미에 섞인다', () => {
  const st = fresh([]);
  st.day = 2;
  const r = E.endDay(st);
  assert.ok(r.midweek);
  assert.deepEqual([st.phase, st.day, st.offer.length], ['reward', 3, 3]);
  assert.equal(E.endDay(st), null);
  const id = st.offer[1], n = st.deck.length, inDraw = st.draw.filter((c) => c === id).length;
  E.pickReward(st, 1);
  assert.deepEqual([st.phase, st.deck.length, st.draw.filter((c) => c === id).length], ['play', n + 1, inDraw + 1]);
});

test('강화: 수급 카드는 1.5배, 주문 카드는 비용 -1, 0코스트는 드로우', () => {
  const st = fresh(['bullpush', 'split', 'report']);
  st.up = { bullpush: true, split: true, report: true };
  E.playCard(st, 0, 'semi');
  near(st.pressure.semi, 0.03, 1e-9);
  assert.equal(E.cardCost(st, 'split'), 0);
  assert.equal(E.cardCost(st, 'bullpush'), 1);
  st.energy = 0;
  assert.ok(E.playCard(st, 0, 'semi').ok);
  E.playCard(st, 0, 'bio');
  assert.equal(st.hand.length, 1);
});

test('보상에서 가진 카드를 강화로 받거나 상점에서 강화한다', () => {
  const st = fresh([]);
  st.cash = 20000000; st.day = 4;
  close(st);
  st.offer = ['split', 'allin', 'lev'];
  const n = st.deck.length;
  E.pickReward(st, 0, true);
  assert.ok(E.isUp(st, 'split'));
  assert.equal(st.deck.length, n);
  assert.equal(E.upgradeCard(st, 'split').ok, false);
  const cash = st.cash;
  assert.ok(E.upgradeCard(st, 'report').ok);
  assert.equal(st.cash, cash - 400000);
  assert.equal(E.upgradeCard(st, 'news').ok, false);
});

test('덱에 맞물리는 원칙', () => {
  const pure = E.createRun({ seed: 'REL' });
  pure.relics.push('purebull', 'thin');
  pure.cash = 20000000; pure.day = 4;
  close(pure); E.pickReward(pure, -1); E.nextWeek(pure);
  assert.equal(pure.energy, 4);
  assert.equal(pure.hand.length, 6);
  pure.deck.push('bearpush', 'bearpush');
  pure.day = 0; close(pure);
  assert.equal(pure.energy, 3);
  assert.equal(pure.hand.length, 5);
});

test('난이도는 주간 목표의 가파르기를 바꾼다', () => {
  const t = (d) => E.targetFor(E.createRun({ seed: 'D', difficulty: d }), 8);
  assert.deepEqual([t('easy'), t('normal'), t('hard')], [20500000, 27700000, 34780000]);
  const deriv=E.createRun({seed:'D',character:'deriv',difficulty:'normal'});
  assert.deepEqual([1,2,3].map(w=>E.targetFor(deriv,w)),[8120000,8440000,9220800]);
  assert.equal(E.createRun({ seed: 'D', difficulty: 'nope' }).difficulty, 'normal');
  for (const d of Object.values(DIFFICULTIES)) assert.ok(d.name && d.scale > 0);
});

test('찬스: 사고, 쓰고, 세 개까지만 든다', () => {
  const st = fresh(['bullpush'], { kospi: -0.05, semi: -0.2 });
  st.items = ['cashcall', 'wire', 'lock'];
  st.energy = 1;
  assert.ok(E.useItem(st, 0).ok);
  assert.equal(st.energy, 3);
  assert.ok(E.useItem(st, 0).ok);
  assert.ok(ASSETS.every((a) => st.signals[a.id].sure));
  assert.equal(st.signals.semi.v, -2);
  E.playCard(st, 0, 'bio');
  E.useItem(st, 0);
  assert.deepEqual(st.items, []);
  close(st);
  assert.deepEqual(st.revert, {}, '물량 잠금을 쓰면 되돌림이 없다');

  const shop = fresh([]);
  shop.cash = 20000000; shop.day = 4;
  const r = close(shop);
  assert.ok(ITEMS[r.gift], '목표를 넘기면 찬스를 하나 받는다');
  E.pickReward(shop, -1);
  assert.equal(shop.shop.items.length, 2);
  const cash = shop.cash;
  assert.ok(E.buyItem(shop, shop.shop.items[0]).ok);
  assert.ok(E.buyItem(shop, shop.shop.items[0]).ok);
  assert.equal(shop.items.length, 3);
  assert.ok(shop.cash < cash);
});

test('손실 보험과 추가 증거금', () => {
  const st = fresh(['conviction', 'futlong'], { semi: -0.1, kospi: -0.08 });
  E.playCard(st, 0, 'semi'); E.playCard(st, 0);
  st.items = ['insure', 'shield'];
  E.useItem(st, 0); E.useItem(st, 0);
  const r = close(st);
  assert.ok(r.items.some((i) => i.text === '손실 보험' && i.amount > 0));
  st.moves.kospi = -0.08; st.items = ['shield']; E.useItem(st, 0);
  close(st);
  assert.ok(st.positions.some((p) => p.kind === 'fut'), '추가 증거금을 쓴 날은 청산되지 않는다');
  st.moves.kospi = -0.01;
  close(st);
  assert.ok(!st.positions.some((p) => p.kind === 'fut'));
});

test('새 카드: 추격·손바뀜·기세 몰이·눌림목·분할 매도·롤오버·복기·예약 주문·자사주 매입', () => {
  const st = fresh(['chase', 'bullpush', 'chase', 'swap', 'bearpush', 'hype']);
  assert.equal(E.playCard(st, 0, 'semi').ok, false);
  E.playCard(st, 1, 'semi'); E.playCard(st, 0, 'semi');
  near(st.pressure.semi, 0.02 + 0.01 * 1.25, 1e-9);
  E.playCard(st, 1);
  assert.deepEqual(st.streak, { stance: 'bear', n: 2 });
  assert.equal(st.hand.length, 4, '손바뀜은 카드 1장을 뽑는다');
  E.playCard(st, 1, 'bio');
  near(st.pressure.bio, -0.02 * 1.5, 1e-9);
  E.playCard(st, 1);
  assert.equal(st.streak.n, 5);

  const b = fresh(['dip', 'dip', 'halfsell', 'buyback', 'reserve']);
  E.assetOf(b, 'fin').lastR = -0.02;
  assert.ok(E.playCard(fresh(['dip']), 0, 'semi').ok, '첫 거래일은 아무 종목이나');
  for (const x of b.assets) x.hist.push(x.price);
  assert.equal(E.playCard(b, 0, 'semi').ok, false);
  assert.ok(E.playCard(b, 0, 'fin').ok);
  assert.equal(b.streak.n, 2);
  E.playCard(b, 2);
  near(b.pressure.fin, 0.01 * 1.5, 1e-9);
  const v = b.positions[0].value;
  E.playCard(b, 1, b.positions[0].id);
  assert.equal(b.positions[0].value, v / 2);
  E.playCard(b, b.hand.indexOf('reserve'));
  close(b);
  assert.equal(b.energy, 5);

  const o = fresh(['call', 'rollover', 'review']);
  E.playCard(o, 0, 'ent');
  const cash = o.cash, cost = o.positions[0].cost;
  E.playCard(o, 0, o.positions[0].id);
  assert.equal(o.positions[0].left, 9);
  assert.equal(o.cash, cash - Math.round(cost * 0.3));
  o.discard = ['split', 'bearherd'];
  E.playCard(o, 0);
  assert.deepEqual(o.hand, ['bearherd']);
});

test('리뷰 보완: CMA 하루 한 번, 지수 풋 공매도 리포트, 스탑로스는 청산을 막는다, 포지션별 손익', () => {
  const c = fresh(['cma', 'cma']);
  const cash = c.cash;
  assert.ok(E.playCard(c, 0).ok);
  assert.equal(c.cash, Math.round(cash * 1.015));
  assert.equal(E.playCard(c, 0).ok, false);
  close(c);
  c.hand = ['cma']; c.energy = 3;
  assert.ok(E.playCard(c, 0).ok);

  const s = fresh(['put', 'shortreport']);
  E.playCard(s, 0, 'kospi');
  assert.ok(E.playCard(s, 0).ok);
  near(s.pressure.kospi, -0.004 * 1.25, 1e-9);
  assert.equal(s.hits.kospi, undefined);

  const f = fresh(['futlong', 'stoploss', 'split'], { kospi: -0.08, semi: 0.05 });
  E.playCard(f, 0); E.playCard(f, 1, 'semi');
  close(f);
  f.moves.kospi = -0.08; f.hand = ['stoploss']; f.energy = 3;
  E.playCard(f, 0, f.positions.find((p) => p.kind === 'fut').id);
  const r = close(f);
  assert.ok(f.positions.some((p) => p.kind === 'fut'), '스탑로스를 건 날은 청산되지 않는다');
  assert.ok(r.byPos.length >= 2 && r.byPos.every((b) => b.label && b.pnl));
  assert.equal(r.byPos.reduce((a, b) => a + b.pnl, 0), r.pnl);
});

test('곰 카드 보강: 데드캣 숏·하락 단타·숏 불타기·공매도 급습·투자의견 하향', () => {
  const st = fresh(['deadcat', 'shortday', 'bearraid', 'downgrade'], { semi: -0.05, bio: -0.03, fin: -0.02, kospi: 0 });
  E.assetOf(st, 'semi').lastR = 0.03; E.assetOf(st, 'semi').hist.push(71000, 71000);
  E.assetOf(st, 'bio').lastR = -0.01; E.assetOf(st, 'bio').hist.push(92000, 92000);
  assert.equal(E.playCard(st, 0, 'bio').ok, false);
  st.energy = 5;
  assert.ok(E.playCard(st, 0, 'semi').ok);
  assert.deepEqual(st.streak, { stance: 'bear', n: 2 });
  assert.ok(E.playCard(st, 0, 'bio').ok);
  assert.ok(E.playCard(st, 0, 'fin').ok);
  assert.ok(st.pressure.fin < -0.015);
  assert.ok(E.playCard(st, 0, 'ent').ok);
  assert.ok(st.signals.ent.sure && st.pressure.ent < 0);
  const before = E.totalAssets(st);
  close(st);
  assert.ok(E.totalAssets(st) > before, '내린 날 공매도는 번다');
  assert.ok(!st.positions.some((p) => p.daytrade), '하락 단타는 장 마감에 정리된다');
  st.hand = ['shortadd']; st.energy = 3;
  const p = st.positions.find((q) => q.sub === 'short' && q.value > q.cost), v = p.value;
  assert.ok(E.playCard(st, 0, p.id).ok);
  assert.ok(p.value > v);
  const bull = Object.values(CARDS).filter((c) => c.stance === 'bull').length, bear = Object.values(CARDS).filter((c) => c.stance === 'bear').length;
  assert.deepEqual([bull, bear], [32, 24]);
});

test('전용 카드는 그 투자자에게만 나오고, 덱이 기울면 그쪽 카드가 더 자주 나온다', () => {
  const only = Object.entries(CARDS).filter(([, c]) => c.only);
  assert.equal(only.length, 14);
  for (const [, c] of only) assert.ok(CHARACTERS[c.only]);
  const seen = (character, deck) => {
    const out = {};
    for (let i = 0; i < 300; i++) {
      const st = E.createRun({ seed: 'OFF' + i, character });
      if (deck) st.deck = [...deck];
      st.cash = 99000000; st.day = 4; st.hand = [];
      E.endDay(st);
      for (const id of st.offer) out[id] = (out[id] ?? 0) + 1;
    }
    return out;
  };
  const ant = seen('ant');
  assert.ok(ant.bigbuy > 0 && ant.rally > 0);
  assert.ok(!ant.bigshort && !ant.scalp && !ant.indexfund);
  const share = (o, s) => { let a = 0, t = 0; for (const [id, n] of Object.entries(o)) { t += n; if (CARDS[id].stance === s) a += n; } return a / t; };
  const mixed = seen('ant', ['split', 'short', 'put', 'etf', 'report', 'news']);
  const bearish = seen('ant', ['short', 'put', 'bearpush', 'bearpush', 'inverse', 'report']);
  assert.ok(share(bearish, 'bear') > share(mixed, 'bear') + 0.08, `${share(bearish, 'bear')} vs ${share(mixed, 'bear')}`);
});

test('전용 카드 효과', () => {
  const a = fresh(['bigbuy', 'rally']);
  E.playCard(a, 0, 'semi'); E.playCard(a, 0);
  assert.equal(a.positions[0].cost, 4000000);
  near(a.pressure.semi, 0.02, 1e-9);
  assert.deepEqual(a.streak, { stance: 'bull', n: 3 });
  const b = fresh(['bearpush', 'bearpush', 'fearspread', 'bigshort'], {}, 'bear');
  E.playCard(b, 0, 'semi'); E.playCard(b, 0, 'bio'); E.playCard(b, 0);
  assert.ok(b.pressure.kospi < -0.01);
  assert.ok(E.playCard(b, 0, 'fin').ok);
  const v = fresh(['indexfund', 'specialdiv'], {}, 'value');
  E.playCard(v, 0); const cash = v.cash; E.playCard(v, 0);
  assert.equal(v.cash, cash + Math.round(v.positions[0].value * 0.02));
  assert.ok(v.pressure.kospi > 0);
  const d = fresh(['call', 'gamma', 'scalp'], { kospi: 0.01 }, 'deriv');
  E.playCard(d, 0, 'ent'); E.playCard(d, 0, 'ent');
  near(d.pressure.ent, 0.03 * 1.25, 1e-9);
  E.playCard(d, 0);
  const f = d.positions.find((p) => p.kind === 'fut');
  assert.deepEqual([f.lev, f.daytrade], [10, true]);
  close(d);
  assert.ok(!d.positions.some((p) => p.kind === 'fut'));
});

test('노선 전환은 짝이 있는 카드를 바꾸고 어긋나는 포지션을 정리한다', () => {
  for (const to of ['bull', 'bear']) for (const [a, b] of Object.entries(MIRROR[to])) {
    assert.ok(CARDS[a] && CARDS[b], a + b);
    assert.equal(CARDS[b].stance, to, b);
    assert.ok(CARDS[a].only === CARDS[b].only && CARDS[a].stance !== to, a); // 전용 카드는 같은 투자자의 전용 카드끼리만 짝이다
  }
  const st = fresh(['split', 'lev'], { semi: 0.02 });
  E.playCard(st, 0, 'semi'); E.playCard(st, 0, null);
  assert.equal(E.pivotDeck(st, 'bear').ok, false); // 상점에서만
  st.up.bullpush = true;
  st.phase = 'shop'; st.shop = { pivotPrice: 300000, pivoted: false };
  const before = E.totalAssets(st), n = E.pivotCount(st, 'bear');
  assert.equal(n, 7); // 매수세 몰이 3, 분할 매수 2, 뚝심 매수 1, 레버리지 1
  const r = E.pivotDeck(st, 'bear');
  assert.ok(r.ok, r.msg);
  assert.equal(st.deck.filter((id) => id === 'bearpush').length, 3);
  assert.equal(st.deck.filter((id) => id === 'short').length, 3);
  assert.ok(st.deck.includes('inv2') && !st.deck.some((id) => CARDS[id].stance === 'bull'));
  assert.ok(st.up.bearpush); // 강화가 따라간다
  assert.equal(st.positions.length, 0); // 황소 포지션은 수수료 없이 정리
  assert.equal(E.totalAssets(st), before - 300000);
  assert.equal(E.pivotDeck(st, 'bull').ok, false); // 주말마다 한 번
  // 선물·옵션은 바뀌지 않는다
  const d = E.createRun({ seed: 'PV', character: 'deriv' });
  d.phase = 'shop'; d.shop = { pivoted: false }; // 이전 저장에는 가격이 없다
  const cash = d.cash;
  assert.ok(E.pivotDeck(d, 'bull').ok);
  assert.equal(d.cash, cash - 300000);
  assert.ok(d.deck.includes('futshort') && d.deck.includes('put') && !d.deck.includes('bearpush') && !d.deck.includes('bearindex'));
});

test('보상은 최근 두 번 고른 성향을 따라간다', () => {
  const count = (picks) => {
    let bear = 0, bull = 0;
    for (let i = 0; i < 300; i++) {
      const st = E.createRun({ seed: 'INT' + i, character: 'ant' });
      st.picks = picks; st.day = 4; st.week = 2;
      for (const p of st.positions) p.value = 0;
      st.cash = st.startCash * 3; st.hand = [];
      E.endDay(st);
      for (const id of st.offer ?? []) { if (CARDS[id].stance === 'bear') bear++; if (CARDS[id].stance === 'bull') bull++; }
    }
    return bear / (bear + bull);
  };
  const base = count([]), intent = count(['bear', 'bear']);
  assert.ok(intent > base + 0.2, `${base} -> ${intent}`);
});

test('불장과 패닉 셀은 지수도 함께 민다', () => {
  const st = fresh(['bullrun']);
  assert.ok(E.playCard(st, 0, null).ok);
  near(st.pressure.kospi, 0.006, 0.0001);
  near(st.pressure.semi, 0.015, 0.0001);
});

test('v9 전용 카드와 원칙', () => {
  const a = fresh(['bullpush', 'bullpush', 'frenzy']);
  E.playCard(a, 0, 'semi'); E.playCard(a, 0, 'semi'); E.playCard(a, 0, 'semi');
  near(a.pressure.semi, 0.02 + 0.02 * 1.25 + 0.015 * 1.5, 1e-9); // 기세 3에서 낸 매수 광풍: 0.5%p × 3, 기세 배율 1.5
  const b = fresh(['collapse', 'collapse'], {}, 'bear'); b.relics = [];
  b.assets.find((x) => x.id === 'semi').lastR = -0.01; b.assets.find((x) => x.id === 'semi').hist.push(1);
  b.assets.find((x) => x.id === 'bio').lastR = 0.01;
  E.playCard(b, 0, 'semi'); near(b.pressure.semi, -0.025, 1e-9);
  E.playCard(b, 0, 'bio'); near(b.pressure.bio, -0.01 * 1.25, 1e-9);
  const v = fresh(['defense'], {}, 'value'); v.relics = []; v.signals.kospi.v = -1;
  E.playCard(v, 0, null); near(v.pressure.kospi, 0.006, 1e-9);
  const d = fresh(['basis', 'lev', 'inverse', 'basis'], {}, 'deriv');
  assert.equal(E.playCard(d, 0, null).ok, false); // 한쪽 포지션도 없으면 못 쓴다
  E.playCard(d, 1, null); E.playCard(d, 1, null);
  const cash = d.cash;
  assert.ok(E.playCard(d, 0, null).ok);
  near(d.cash, cash * 1.02, 2);
  // 원칙: 장전 시간외·적립식 습관은 월요일에만, 한 우물은 한 종목만 들었을 때
  const m = E.createRun({ seed: 'RL', character: 'bear' }); m.relics = ['earlybird', 'salary'];
  m.phase = 'shop'; m.shop = {}; const c0 = m.cash; E.nextWeek(m);
  assert.equal(m.energy, 5); assert.equal(m.cash, c0 + 100000);
  close(m); assert.equal(m.energy, 3);
  const o = fresh(['split', 'bullpush']); o.relics = ['onewell'];
  E.playCard(o, 0, 'semi'); E.playCard(o, 0, 'semi');
  near(o.pressure.semi, (0.02 + 0.005) * 1.25, 1e-9);
});

test('금액 표기', () => {
  assert.equal(E.won(10000000), '1,000만원');
  assert.equal(E.won(123456789), '1억 2,346만원');
  assert.equal(E.won(-55000), '-5.5만원');
  assert.equal(E.pct(0.0312), '+3.12%');
});

test('가치 투자자의 곰 전용 카드: 거품 경고는 상승 신호에서 세고, 인버스 적립은 사면서 누른다', () => {
  const st = E.createRun({ seed: 'VB1', character: 'value' });
  st.relics = []; st.hand = ['bubble', 'bubble', 'invfund', 'specialdiv']; st.energy = 9; st.pressure = {}; st.streak = { n: 0, stance: null };
  st.signals.kospi = { v: 1, sure: true };
  assert.ok(E.playCard(st, 0, null).ok);
  assert.ok(Math.abs(st.pressure.kospi + 0.009) < 1e-9);
  st.pressure = {}; st.streak = { n: 0, stance: null }; st.signals.kospi = { v: -1, sure: true };
  assert.ok(E.playCard(st, 0, null).ok);
  assert.ok(Math.abs(st.pressure.kospi + 0.003) < 1e-9);
  st.pressure = {}; st.streak = { n: 0, stance: null };
  const cash = st.cash;
  assert.ok(E.playCard(st, 0, null).ok);
  const p = st.positions.find((q) => q.kind === 'lev' && q.dir < 0);
  assert.ok(p && p.lev === 1 && st.cash < cash && st.pressure.kospi < 0);
  const c2 = st.cash;
  assert.ok(E.playCard(st, 0, null).ok); // 특별 배당은 인버스 ETF에도 나온다
  assert.equal(st.cash - c2, Math.round(p.value * 0.02));
  assert.equal(MIRROR.bear.indexfund, 'invfund'); assert.equal(MIRROR.bull.bubble, 'defense');
});

test('P8.1: 커버드콜 직후 바로 매도하면 프리미엄을 전액 반환해 공짜 수익이 0원이다', () => {
  const st = fresh(['split', 'coveredcall'], { semi: 0 });
  st.relics = ['isa']; // 수수료 제외하고 순수 프리미엄 반환 확인
  assert.ok(E.playCard(st, 0, 'semi').ok);
  const totalBefore = E.totalAssets(st);
  const posId = st.positions[0].id;
  assert.ok(E.playCard(st, 0, posId).ok);
  assert.ok(E.sellPosition(st, posId).ok);
  assert.equal(E.totalAssets(st), totalBefore);
});

test('P8.2: 선물 스탑로스 발동 뒤 다음 날 등락이 0%면 손실이 되살아나지 않는다', () => {
  const st = fresh(['futlong', 'stoploss'], { kospi: -0.05 });
  st.relics = [];
  assert.ok(E.playCard(st, 0, null).ok);
  const origCost = st.positions[0].cost;
  const posId = st.positions[0].id;
  assert.ok(E.playCard(st, 0, posId).ok);
  close(st);
  const afterStop = st.positions[0].value;
  assert.equal(st.positions[0].origCost, origCost);
  st.moves.kospi = 0;
  close(st);
  assert.equal(st.positions[0].value, afterStop);
});

test('P8.1b: 커버드콜 뒤 분할 매도 6회 + 최종 매도해도 공짜 수익이 남지 않는다', () => {
  const st = fresh(['split', 'coveredcall', 'halfsell', 'halfsell', 'halfsell', 'halfsell', 'halfsell', 'halfsell'], { semi: 0 });
  st.relics = ['isa'];
  st.energy = 20;
  assert.ok(E.playCard(st, 0, 'semi').ok);
  const totalBefore = E.totalAssets(st);
  const posId = st.positions[0].id;
  assert.ok(E.playCard(st, 0, posId).ok);
  for (let i = 0; i < 6; i++) assert.ok(E.playCard(st, 0, posId).ok);
  assert.ok(E.sellPosition(st, posId).ok);
  assert.ok(Math.abs(E.totalAssets(st) - totalBefore) <= 5, `Expected ~0 net gain, got ${E.totalAssets(st) - totalBefore}`);
});

test('수급 5장 돌파와 재생 순서, 거래소 가격 제한',()=>{
  const st=fresh(Array(5).fill('bullpush'));
  for(let i=0;i<5;i++) assert.ok(E.playCard(st,0,'semi').ok);
  assert.equal(st.today.flows.length,5);
  assert.equal(st.today.flows[0].pressure.semi,.02);
  assert.equal(E.combos(st).list[0].id,'breakout');
  near(E.pressureEffect(st,'semi'),st.pressure.semi*2.5,1e-9);
  near(close(st).moves.semi,.30,1e-9);
  assert.equal(st.today.flows,undefined);
});

test('8주 승리 → 무한 보상 → 9주 이후에도 주간 결산',()=>{
  const st=fresh([]);
  assert.equal(E.enterEndless(st),false);
  st.week=8; st.day=4; st.cash=90000000;
  st.campaign={week:8,xp:[0,0,0],hit:8,daily:0};
  close(st);
  assert.equal(st.phase,'won');
  assert.ok(E.enterEndless(st));
  assert.ok(!E.enterEndless(st));
  E.pickReward(st,-1);
  E.nextWeek(st);
  assert.equal(st.week,9);
  assert.ok(E.weekTarget(st)>E.targetFor(st,8));
  st.day=4;close(st);
  assert.equal(st.phase,'reward');
  st.week=12;st.day=3;
  assert.ok(E.isWitching(st));
});

test('명인 단계별 주문권, 목요일 손패와 되돌림',()=>{
  const runs=Array.from({length:5},(_,i)=>E.createRun({seed:'RANK',difficulty:'master'+(i+1)}));
  assert.equal(runs[2].energy,runs[1].energy-1);
  for(const st of runs) {
    st.day=2;st.pressure={semi:.04};close(st);
  }
  assert.equal(runs[3].hand.length,runs[2].hand.length-1);
  near(runs[4].revert.semi,runs[3].revert.semi*1.5,1e-9);
});

test('가치 투자자 곰 수급은 인버스 이익에만 8% 추가',()=>{
  const st=fresh(['inverse','bearpush'],{kospi:-.02},'value');
  E.playCard(st,0);E.playCard(st,0,'semi');
  const v=st.positions[0].value;
  close(st);
  near(st.positions[0].value,v*(1+.02*1.08));
});

test('세 방어 카드의 첫 드로우 보너스는 하루에 합쳐 1회',()=>{
  const st=fresh([]);
  st.draw=['news','report','bullpush','liquidate','protput','coveredcall'];
  st.discard=[];
  close(st);
  assert.equal(st.hand.length,6);
  assert.ok(st.today.defenseDraw);
  st.draw=Array(7).fill('bullpush');
  close(st);
  assert.equal(st.hand.length,5);
  assert.ok(!st.today.defenseDraw);
});
test('전량 청산은 청약을 남기고 수수료와 주문권 없이 2장 뽑기',()=>{
  const st=fresh(['ipo','split','liquidate']);
  E.playCard(st,0);
  E.playCard(st,0,'semi');
  const total=E.totalAssets(st);
  st.energy=0;
  assert.ok(E.playCard(st,0).ok);
  assert.deepEqual(st.positions.map(p=>p.kind),['ipo']);
  assert.equal(E.totalAssets(st),total);
  assert.equal(st.hand.length,2);
});
test('커버드콜은 상승 상한과 함께 1장을 뽑고 보호 풋은 0주문권으로 헤지',()=>{
  const st=fresh(['split','coveredcall','protput']);
  E.playCard(st,0,'semi');
  st.energy=0;
  const id=st.positions[0].id;
  assert.ok(E.playCard(st,0,id).ok);
  assert.equal(st.hand.length,2);
  assert.ok(E.playCard(st,0,id).ok);
  assert.equal(st.hand.length,2);
  assert.equal(st.positions[1].kind,'opt');
});
test('희귀 조합은 이익에만 주 1회 지급, 손실과 중복 제외',()=>{
  const make = (r, book) => {
    const s=fresh(['split'],{semi:r});
    E.playCard(s,0,'semi');
    s.streak={stance:'bull',n:4};
    s.deck=Array(5).fill('bullpush');
    if(book) s.rareBook=book;
    return E.endDay(s);
  };
  const a=make(.1), b=make(.1,{wave:1});
  assert.equal(b.rarePlay,null);
  assert.equal(a.rarePlay.id,'wave');
  assert.equal(a.pnl,b.pnl+Math.round(b.pnl*.10));
  assert.equal(make(-.1).rarePlay,null);
});
test('중첩 족보는 하나만 지급하고 다음 주에는 수집 단계 유지',()=>{
  const make = (book,week) => {
    const s=fresh(['split'],{semi:.1});
    E.playCard(s,0,'semi'); s.pressure={semi:.03};
    const other=ASSETS.find(a=>!a.index&&a.id!=='semi').id;
    s.pressure[other]=-.03;
    s.hits={semi:5}; s.rareBook=book; s.week=week;
    return E.endDay(s).rarePlay;
  };
  const book={wave:1};
  assert.equal(make(book,1).id,'storm'); assert.equal(book.switchback,undefined);
  assert.equal(make(book,1).rate,75);
  assert.equal(make(book,1),null);
  assert.equal(make(JSON.parse(JSON.stringify(book)),2).rate,75);
});
test('공격과 방어를 섞은 조합과 강화 수급 3종 판별',()=>{
  const s=fresh([]);
  s.streak={n:3,stance:'bear'};
  s.today.defenseDraw=true;
  assert.ok(E.rareCandidates(s).includes('switchback'));
  s.today.defenseDraw=false;
  s.positions=[{kind:'opt'},{kind:'fut',sub:'future'}];
  assert.ok(E.rareCandidates(s).includes('switchback'));
  s.today.flows=['bullpush','bearpush','bullindex'].map(id=>({id}));
  assert.ok(!E.rareCandidates(s).includes('storm'));
  s.up.bullpush=true;
  assert.ok(E.rareCandidates(s).includes('storm'));
});
test('배당 설계자의 곰 덱 보너스는 인버스 이익에만 적용',()=>{
  const pnl=(n,r)=>{
    const s=fresh(['inverse'],{kospi:r},'income');
    s.deck=Array(n).fill('bearpush');
    assert.ok(E.playCard(s,0).ok);
    s.today.bear=true;
    return E.endDay(s).pnl;
  };
  near(pnl(3,-.05),pnl(2,-.05)*1.1);
  assert.equal(pnl(3,.05),pnl(2,.05));
});

test('Final seals block overflow, require two days and survive saving',()=>{
  let r={week:8,totalWeeks:8,startCash:10000000};
  const strike=()=>C.resolveCampaign(r,[true,true,true],1000,{});
  assert.equal(strike().damage,3);
  assert.equal(strike().transition,true);
  assert.equal(r.campaign.hit,4);
  r=JSON.parse(JSON.stringify(r));
  assert.equal(C.encounter(r).stage,2);
  assert.equal(C.encounter(r).fee,8);
  assert.ok(strike().kill);
  assert.equal(C.encounter(r).fee,0);
  assert.equal(strike().kill,false);
  assert.equal(C.encounter({...r,endless:true}).required,false);
  for(const week of [3,6])assert.ok(C.encounter({...r,week}).required);
  assert.equal(C.encounter({...r,week:2}).required,false);
});
test('Hard pact locks on Monday, clears next week, soft cap only touches excess',()=>{
  const r={week:3,totalWeeks:8,day:0,dayInWeek:1,difficulty:'hard',difficultyId:'junior',startCash:10000000};
  assert.equal(C.acceptPact({...r,day:1,dayInWeek:2}),false);
  assert.equal(C.acceptPact(r),true);
  assert.equal(C.acceptPact(r),false);
  assert.equal(C.encounter(r).fee,12);
  assert.equal(C.resolveCampaign(r,[true,false,false],0,null).damage,0);
  assert.equal(C.resolveCampaign(r,[false,true,false],0,null).damage,1);
  r.campaign.hit=C.weekBoss(r).hp-1;
  assert.equal(C.resolveCampaign(r,[true,false,false],1000,{}).reward,true);
  assert.equal(C.resolveCampaign(r,[true,false,false],1000,{}).reward,false);
  assert.equal(C.encounter({...r,week:6}).pact,false);
  assert.equal(C.rareBasis(100,100),100);
  assert.equal(C.rareBasis(500,100),300);
});
test('Safety cannot bypass an unbeaten rival, even with surplus cash',()=>{
  for(const week of [3,6,8]){
    const s=fresh([]);
    Object.assign(s,{week,day:4,cash:90000000,relics:['safety']});
    assert.equal(close(s).weekEnd.blocked,true);
    assert.equal(s.phase,'over');
  }
});
test('Flow intervention applies to preview and settlement only while alive',()=>{
  const s=fresh([]);
  s.pressure.semi=.04;
  const base=E.pressureEffect(s,'semi');
  s.week=3;
  near(E.pressureEffect(s,'semi'),base*.85,.00001);
  s.campaign={week:3,xp:[0,0,0],hit:6,daily:0};
  assert.equal(E.pressureEffect(s,'semi'),base);
});
test('Armour opens for one follow-up and mirror blocks repeated builds',()=>{
  const r={week:2,startCash:1000000};
  const play=(a,b,c)=>C.resolveCampaign(r,[a,b,c],100,{});
  assert.equal(play(true,false,false).damage,1);
  assert.equal(play(false,true,false).damage,4);
  assert.match(C.pattern(r),/빈틈/);
  assert.equal(play(true,false,false).damage,2);
  r.week++; r.endless=true;
  assert.ok(play(false,false,true).damage>0);
  assert.equal(play(false,false,true).damage,0);
  assert.ok(play(true,false,false).damage>0);
  assert.ok(C.weekBoss({...r,difficulty:'hard',difficultyId:'junior'}).hp>C.weekBoss(r).hp);
});
test('Legend needs mastery, a rare and a killing blow together',()=>{
  for(const [xp,hit,rare] of [[4,9,{}],[5,8,{}],[5,9,null],[5,9,{}]]){
    const r={week:1,startCash:1000000,campaign:{xp:[xp,0,0],week:1,hit,daily:0}};
    const res=C.resolveCampaign(r,[true,false,false],100,rare);
    assert.equal(res.legend,xp===5 && hit===9 && rare?0:null);
    assert.equal(C.resolveCampaign(r,[true,false,false],100,{}).complete,xp===4);
  }
});
test('Weekly rival rewards once, caps damage and rotates weakness',()=>{
  const run={week:1};
  const play=()=>C.resolveCampaign(run,[true,false,false],100,null);
  assert.equal(play().damage,1);
  assert.equal(play().damage,4);
  assert.equal(play().damage,4);
  assert.equal(play().kill,true);
  assert.equal(play().damage,0);
  assert.equal(play().kill,false);
  run.week++;
  assert.equal(C.weekBoss(run).hit,0);
  assert.equal(play().damage,1);
  assert.equal(C.weekBoss({...run,week:99}).hp,11);
});
test('Priority, fallback, mastery, legend lock and save round trip',()=>{
  const r={week:1,focusPath:2,startCash:1000000};
  const a=()=>C.resolveCampaign(r,[true,false,true],100,{});
  assert.equal(a().legend,null);
  assert.equal(a().legend,null);
  const hit=a();
  assert.equal(hit.route,2);assert.equal(hit.level,2);assert.equal(hit.legend,null);
  assert.equal(a().legend,null);
  const s=JSON.parse(JSON.stringify(r));
  s.week++;
  assert.equal(C.resolveCampaign(s,[false,false,true],100,{}).legend,null);
  s.campaign.hit=6;
  const last=C.resolveCampaign(s,[false,false,true],100,{});
  assert.equal(last.legend,7);
  assert.equal(last.complete,true);
  assert.equal(C.resolveCampaign(s,[false,false,true],100,{}).complete,false);
  assert.equal(C.resolveCampaign(s,[true,false,false],100,null).route,0);
  assert.equal(C.resolveCampaign(s,[false,false,true],0,null).level,3);
  assert.equal(C.resolveCampaign(s,[false,false,false],0,null).route,-1);
});
test('One daily seal per date across runs, trophies persist without account buffs',()=>{
  const meta={};
  for(const date of ['20261228','20261229','20261230','20261230']){
    const run={daily:date,week:1,startCash:1000000,campaign:{xp:[4,0,0],week:1,hit:0,daily:0}};
    for(let day=0;day<6;day++){
      const hit=C.resolveCampaign(run,[true,false,false],100,{});
      C.keepTrophies(meta,run,hit);
      if(day===5)assert.equal(hit.stamp,false);
    }
  }
  assert.equal(Object.keys(meta.trophies.days).length,3);
  assert.equal(meta.trophies.bosses[0],4);
  assert.equal(Object.keys(meta.trophies.legends).length,1);
  assert.equal(meta.trophies.mastery[0],1);
});
test('Legend collection spans all nine combinations',()=>{
  const ids=new Set();
  for(let week=1;week<=3;week++)for(let i=0;i<3;i++){
    const r={week,focusPath:i,startCash:1000000,campaign:{xp:[5,5,5],week,hit:C.weekBoss({week}).hp-(week===3?3:1),daily:0}};
    const hit=C.resolveCampaign(r,[true,true,true],1000,{});
    assert.ok(Number.isFinite(hit.bonus)&&hit.bonus>0);
    ids.add(hit.legend);
  }
  assert.equal(ids.size,9);
});

test('Automatic paths share progress, explicit focus overrides and weekly HP grows',()=>{
  const r={week:1,startCash:1000000};
  const play=()=>C.resolveCampaign(r,[true,true,true],100,null);
  assert.deepEqual([play().route,play().route,play().route],[0,1,2]);
  r.focusPath=1;
  assert.equal(play().route,1);
  assert.equal(play().route,1);
  assert.equal(C.weekBoss({week:2}).hp,7);
  assert.equal(C.weekBoss({week:3}).hp,6);
});

test('장중 현금, 보유 손익과 상반된 수급의 실제 정산',()=>{
  const st=fresh(['payday','conviction','bullpush','bearpush'],{semi:.01});
  for(let i=0;i<4;i++) assert.ok(E.playCard(st,0,'semi').ok);
  const amount=st.positions[0].value;
  const r=close(st), {cards,net,other}=r.attribution;
  assert.equal(cards.payday,200000);
  assert.equal(cards.conviction,Math.round(amount*.01));
  assert.ok(cards.bullpush>0 && cards.bearpush<0);
  assert.equal(net,r.pnl+200000);
  assert.equal(Object.values(cards).reduce((a,b)=>a+b,0)+other,net);
  assert.ok('conviction' in close(st).attribution.cards);
});
test('커버드콜 프리미엄과 상승 제한 손익, 합산 매수 원가 분배',()=>{
  const st=fresh(['split','conviction','coveredcall'],{semi:.08});
  E.playCard(st,0,'semi');
  const first=st.positions[0].value;
  E.playCard(st,0,'semi');
  const p=st.positions[0];
  E.playCard(st,0,p.id);
  const cost=p.cost, premium=p.cap.premium;
  const {cards,net}=close(st).attribution;
  near(cards.split,first*.08);
  near(cards.conviction,(cost-first)*.08);
  near(cards.coveredcall,premium-cost*.07);
  near(net,premium+cost*.01);
});
test('손절매로 막은 손실을 분리한다',()=>{
  const st=fresh(['conviction','stoploss'],{semi:-.1});
  E.playCard(st,0,'semi');
  E.playCard(st,0,st.positions[0].id);
  const {cards}=close(st).attribution;
  near(cards.stoploss,-cards.conviction*.8);
});

test('수·금 방어, 경로 전환, 희귀 돌파, 전술의 주간 제한',()=>{
  const make=()=>({week:3,totalWeeks:8,startCash:1e6,day:2,dayInWeek:3,campaign:{week:3,xp:[3,3,3],route:0,green:true,hit:0}});
  const play=(r,a=[true,false,false],rare=null)=>C.resolveCampaign(r,a,100,rare);
  assert.equal(play(make()).block,true);
  assert.equal(play(make(),[false,true,false]).block,false);
  assert.equal(play(make(),undefined,{}).block,false);
  const r=make(); r.focusPath=0;
  assert.ok(play(r).skill);
  assert.equal(play(r).skill,false);
  r.week=4;
  assert.equal(C.tactics(r).spent,0);
  const fri={...make(),day:4,dayInWeek:5};
  assert.ok(C.tactics(fri).urgent);
  assert.equal(play(fri,[true,false,true]).block,false);
  const split=make(); split.focusPath=2;
  const burst=play(split,[true,false,true]);
  assert.equal(burst.damage,4);
  assert.equal(burst.skill,true);
});
test('계약 환급은 실납부액에 한정하고, 경로 훈장 등급은 내려가지 않는다',()=>{
  for(const [day,amount] of [[3,80],[4,50],[5,0]]){
    const r={week:3,day:day-1,dayInWeek:day,pactWeek:3,character:'ant',characterId:'ant',campaign:{}};
    C.settlePact(r,{required:true},70);
    const hit={required:true,reward:true,kill:true,day,bonus:0,route:0,id:2,level:2};
    C.settlePact(r,hit,30);
    assert.equal(hit.refund,amount);
    assert.equal(hit.bonus,amount);
    assert.equal(r.campaign.premium,0);
    const m={};
    C.keepTrophies(m,r,hit);
    C.keepTrophies(m,r,{...hit,reward:false,day:5});
    assert.equal(m.trophies.marks.ant_0,3);
  }
});
test('가치 투자자는 금요일에만 3일 이상 보유한 주식·ETF로 방패를 얻는다',()=>{
  const st=fresh(['etf'],{},'value');
  st.positions=[{kind:'etf',days:3}];
  assert.equal(E.patientShield(st),false);
  st.day=4;
  assert.equal(E.patientShield(st),true);
  st.positions[0].days=2;
  assert.equal(E.patientShield(st),false);
});

test('새 런은 보스 3단계에서 마지막 두 피해를 직접 해결한다',()=>{
  const r={arc:{mode:0,count:0},startCash:1e7,week:8,totalWeeks:8,day:1,dayInWeek:2,campaign:{week:8,xp:[1,1,1],hit:4}};
  const hit=()=>C.resolveCampaign(r,[true,true,true],1000,{});
  const phase=hit();
  assert.equal(phase.advance,3);
  assert.equal(phase.damage,2);
  assert.equal(C.encounter(r).fee,12);
  assert.equal(hit().kill,true);
  assert.equal(C.encounter(r).fee,0);
});
test('전설 획득 후 다음 마감부터 같은 주 1회, 저장·다음 주 초기화',()=>{
  const r={week:1,totalWeeks:8,day:1,dayInWeek:2,arc:{},startCash:1e7,campaign:{week:1,xp:[6,0,0],green:true,hit:9}};
  const play=()=>C.resolveCampaign(r,[true,false,false],1000,{});
  const first=play();
  assert.equal(first.legend,0);
  assert.deepEqual(first.evolved,[]);
  r.campaign=JSON.parse(JSON.stringify(r.campaign));
  assert.deepEqual(play().evolved,[0]);
  assert.deepEqual(play().evolved,[]);
  r.week++;
  play();
  assert.deepEqual(play().evolved,[0]);
});
test('진화 9종 조건과 도감 기록',()=>{
  for(let n=0;n<9;n++){
    const r={week:1,arc:{},startCash:1e7,focusPath:0,campaign:{week:1,xp:[3,3,3],green:true,route:1,hit:0,forms:{[n]:0}}};
    const result=C.resolveCampaign(r,[true,true,true],n>=3&&n<6?-1000:1000,null);
    assert.deepEqual(result.evolved,[n]);
    if(n<6)assert.ok(result.bonus>=80);
    const m={};C.keepTrophies(m,r,result);
    assert.equal(m.trophies.evolved[n],1);
  }
});
test('상위 교대는 주간 피해 한도와 별개로 흑자 교체만 보상',()=>{
  const r={week:6,day:1,dayInWeek:2,totalWeeks:8,startCash:1e7,focusPath:3,
    difficultyId:'senior',difficulty:'master1',arc:{veteran:true,relay:true,season:2},
    campaign:{week:6,xp:[6,6,6],route:1,hit:0}};
  const close=()=>C.resolveCampaign(r,[true,false,false],1000,false);
  const a=close();
  assert.equal(a.rotation,40);
  assert.equal(a.relayHit,true);
  assert.equal(close().rotation,0);
  delete r.arc.veteran;
  r.campaign.route=1;
  assert.equal(close().rotation,0);
});
test('변칙 3종 진행도와 월요일 초기화 및 무한 모드 제외',()=>{
  for(const twist of [1,2,3]){
    const r={week:2,day:1,dayInWeek:2,totalWeeks:8,startCash:1e7,arc:{twist},campaign:{xp:[3,3,3],week:2,hit:0,route:1}};
    for(let d=0;d<3;d++)C.resolveCampaign(r,[true,true,false],100,false);
    assert.equal(C.mandate(r).done,true);
    r.week++;
    assert.equal(C.mandate(r).count,0);
    C.resolveCampaign(r,[true,false,false],0,false);
    assert.equal(C.mandate(r).count,0);
    r.endless=true;
    assert.equal(C.mandate(r),null);
  }
});
test('주간 변칙 미달은 자산 초과와 보스 격파로 우회할 수 없다',()=>{
  for(const quota of [0,3]){
    const s=fresh([]);s.day=4;s.week=8;s.cash=1e8;s.relics=['safety'];
    s.campaign={week:s.week,xp:[6,6,6],hit:8,quota};
    s.arc.twist=3;
    close(s);
    assert.equal(s.phase,quota?'won':'over');
    assert.equal(!!s.arc.failed,!quota);
  }
});
test('은관 경로 조건과 기존 저장 분리',()=>{
  for(const [hero,[target,path,days]] of Object.entries(C.silver)){
    const r={character:hero,characterId:hero,campaign:{xp:[0,0,0]},arc:{season:2,relay:true,mode:1,count:target}};
    assert.equal(C.objective(r).target,target);
    if(days){
      r.campaign.xp[path]=days-1;
      assert.equal(C.objective(r).done,false);
      if(hero==='income'){
        r.arc.count=8;
        assert.equal(C.objective(r).done,true);
        r.arc.count=target;
      }
      r.campaign.xp[path]++;
    }
    assert.equal(C.objective(r).done,true);
    r.arc.count--;
    assert.equal(C.objective(r).done,false);
    delete r.arc.relay;
    assert.equal(C.objective(r).target,C.destinies[hero][2]);
  }
});
test('교대는 다른 경로를 키우고 집중과 주간 한도를 공유',()=>{
  const r={week:5,totalWeeks:8,day:1,dayInWeek:2,focusPath:3,arc:{season:2,relay:true},
    campaign:{week:5,xp:[3,6,6],green:true,hit:0,route:0,spent:0}};
  const close=x=>C.resolveCampaign(r,[true,true,false],x,false);
  const a=close(-500);
  assert.equal(a.route,1);
  assert.equal(a.relayBonus,100);
  assert.equal(a.skill,false);
  assert.equal(r.arc.seal,1);
  assert.equal(close(100).relayHit,false);
  r.focusPath=1;
  assert.equal(close(100).finisher,null);
  r.focusPath=3;r.week=6;
  close(100);
  assert.equal(close(100).relayHit,true);
  assert.equal(r.arc.seal,1);
  assert.equal(C.finishWeek({...r,totalWeeks:4}),3);
  assert.equal(C.finishWeek({...r,totalWeeks:4,arc:{season:2}}),5);
});
test('왕중왕 주력과 보조 경로는 둘 다 필요하고 첫 진화는 하루만 인정',()=>{
  for(const [id,[,,count]] of Object.entries(C.destinies)){
    const [route,days,support]=C.signatures[id];
    const r={character:id,characterId:id,phase:'won',arc:{count,mode:2,season:2},campaign:{xp:[0,0,0]}};
    r.campaign.xp[route]=days-1;
    r.campaign.xp[(route+1)%3]=support;
    assert.equal(C.objective(r).done,false);
    r.arc.evolved=true;
    assert.equal(C.objective(r).done,true);
    r.campaign.xp[(route+1)%3]--;
    assert.equal(C.objective(r).done,false);
    r.campaign.xp[(route+2)%3]=support;
    r.arc.count--;
    assert.equal(C.objective(r).done,false);
    const m={};
    r.arc.count++;
    for(const seal of [1,1,2,0]){
      r.arc.seal=seal;
      C.awardCrown(m,r);
    }
    assert.equal(m.seals[id],7);
    assert.equal(m.crowns[id],3);
  }
});
test('필살기 주 1회, 첫 인장 유지와 전투 경계',()=>{
  const r={week:5,totalWeeks:8,day:1,dayInWeek:2,focusPath:0,arc:{season:2},
    campaign:{week:5,xp:[6,6,6],green:true,hit:0,route:1,spent:7}};
  const close=()=>C.resolveCampaign(r,[true,true,true],1000,false);
  assert.equal(close().finisher,0);
  r.focusPath=1;
  assert.equal(close().finisher,null);
  r.week=6;r.focusPath=0;
  assert.equal(close().finisher,null);
  r.focusPath=1;
  assert.equal(close().finisher,1);
  assert.equal(r.arc.seal,0);
  r.week=8;r.focusPath=2;
  assert.equal(close().finisher,2);
  assert.equal(r.campaign.hit,4);
  assert.equal(r.arc.seal,0);
});
test('구버전 왕중왕은 세 경로가 필요하며 하위 왕관으로 덮어쓰지 않는다',()=>{
  for(const [id,[,,count]] of Object.entries(C.destinies)){
    const r={character:id,characterId:id,phase:'won',arc:{count,mode:2},campaign:{xp:[4,3,2]}};
    r.arc.count=C.objective(r).target;
    assert.equal(C.objective(r).done,false);
    const m={};C.awardCrown(m,r);
    assert.equal(m.crowns,undefined);
    r.arc.evolved=true;
    assert.equal(C.objective(r).done,true);
    delete r.arc.evolved;
    r.campaign.xp[2]++;
    C.awardCrown(m,r);
    r.arc.mode=0;
    C.awardCrown(m,r);
    assert.equal(m.crowns[id],3);
  }
});
test('고유 도전 미달은 안전마진으로 우회할 수 없고 기존 저장은 승리',()=>{
  for(const mode of [0,1,2,null]){
    const s=fresh([]);s.day=4;s.week=8;s.cash=1e8;s.relics=['safety'];
    s.campaign={week:8,xp:[5,5,5],hit:8};
    if(mode===null)delete s.arc;else s.arc.mode=mode;
    close(s);
    assert.equal(s.phase,mode?'over':'won');
  }
});

test('모든 보스 2단계, 최종 금요일 3단계와 옛 저장 호환',()=>{
  for(const week of [1,2,3,6,9]){
    const run={week,totalWeeks:8,arc:{},startCash:1e7,campaign:{week,hit:0,xp:[3,3,3]}};
    run.campaign.hit=Math.ceil(C.weekBoss(run).hp/2);
    assert.ok(C.phaseInfo(run).active);
    assert.equal(C.phaseInfo(run).stage,2);
    delete run.arc;
    assert.equal(C.phaseInfo(run).active,false);
  }
  const boss={week:8,totalWeeks:8,day:4,dayInWeek:5,arc:{},campaign:{week:8,hit:4}};
  assert.equal(C.encounter(boss).stage,3);
  delete boss.arc;
  assert.equal(C.encounter(boss).stage,2);
});
test('상장 공모주는 포지션 소멸 후에도 집계한다',()=>{
  const st=fresh(['ipo'],{},'venture');
  assert.ok(E.playCard(st,0).ok);
  close(st);
  assert.equal(st.arc.count,1);
  close(st);
  assert.equal(st.arc.count,1);
});
console.log(`\n${n} / ${n} PASS`);

import { register, range, shuffle, seats, element, readOption, writeOption } from './ww-core.js';
import { setting } from './ww-paths.js';
import { hwatuPreference, setHwatuPreference } from './hwatu-theme.mjs';
import { strike } from './rh-sound.mjs';
const months = [
  '송학',
  '매조',
  '벚꽃',
  '등나무',
  '난초',
  '모란',
  '홍싸리',
  '억새',
  '국화',
  '단풍',
  '비',
  '오동',
];
// Month × four cards. L=bright, A=animal, R=ribbon, C=plain.
const kinds = [
  'LRCC',
  'ARCC',
  'LRCC',
  'ARCC',
  'ARCC',
  'ARCC',
  'ARCC',
  'LACC',
  'ARCC',
  'ARCC',
  'LARC',
  'LCCC',
].join('');
const kindNames = { L: '광', A: '열끗', R: '띠', C: '피' };
const artMode = () => readOption('hana-art', 'korean', ['korean', 'original']);
function hwatuFace(card) {
  return artMode() === 'original'
    ? 'art/worldwide/hwatu-classic/' + card + '.webp?v=vivid-1'
    : 'rh-hwatu-korean/' + card + '.webp?v=sheet-1';
}
function yaku(cards) {
  const count = (k) => cards.filter((c) => kinds[c] === k).length,
    all = (a) => a.every((c) => cards.includes(c));
  const lights = count('L'),
    rain = cards.includes(40);
  let n = lights === 5 ? 10 : lights === 4 ? (rain ? 7 : 8) : lights === 3 && !rain ? 5 : 0;
  if (all([20, 24, 36])) n += 5;
  if (all([1, 5, 9])) n += 5;
  if (all([21, 33, 37])) n += 5;
  n +=
    Math.max(0, count('A') - 4) +
    Math.max(0, count('R') - 4) +
    Math.max(0, count('C') + Number(cards.includes(32)) - 9);
  if (all([8, 32])) n += 5;
  if (all([28, 32])) n += 5;
  return n;
}
// The same terms as yaku(), named for display: [name, points].
function yakuList(cards) {
  const count = (k) => cards.filter((c) => kinds[c] === k).length,
    all = (a) => a.every((c) => cards.includes(c));
  const lights = count('L'),
    rain = cards.includes(40),
    list = [];
  if (lights === 5) list.push(['오광', 10]);
  else if (lights === 4) list.push([rain ? '비사광' : '사광', rain ? 7 : 8]);
  else if (lights === 3 && !rain) list.push(['삼광', 5]);
  if (all([20, 24, 36])) list.push(['멧돼지·사슴·나비', 5]);
  if (all([1, 5, 9])) list.push(['홍단', 5]);
  if (all([21, 33, 37])) list.push(['청단', 5]);
  const extra = [
    ['열끗', count('A') - 4],
    ['띠', count('R') - 4],
    ['피', count('C') + Number(cards.includes(32)) - 9],
  ];
  for (const [name, n] of extra) if (n > 0) list.push([name, n]);
  if (all([8, 32])) list.push(['꽃구경 술잔', 5]);
  if (all([28, 32])) list.push(['달구경 술잔', 5]);
  return list;
}
const yakuText = (cards) => yakuList(cards).map(([n, v]) => n + ' ' + v).join(' · ');
// Sets that score together (the same ones yaku() counts), and the bright cards.
const sets = [[20, 24, 36], [1, 5, 9], [21, 33, 37], [8, 32], [28, 32]],
  lights = [0, 8, 28, 40, 44];
// How far a pile has come towards its yaku, in tenths of a point: what scores now, plus the sets
// and brights still open to it (none of their cards in the other pile).
function promise(cards, other) {
  const has = (c) => cards.includes(c),
    count = (k) => cards.filter((c) => kinds[c] === k).length;
  let v = yaku(cards) * 10;
  const lit = lights.filter(has).length;
  if (lit + lights.filter((c) => !other.includes(c) && !has(c)).length >= 3) v += lit * lit * 1.6;
  for (const set of sets) if (!set.some((c) => other.includes(c))) v += set.filter(has).length ** 2 * 1.5;
  return v + Math.max(0, count('A') - 2) * 1.2 + Math.max(0, count('R') - 2) * 1.2 + count('C') * 0.35;
}
// One card short of a new yaku: a set with one card missing, a third bright, the 5th/10th of a kind.
function near(cards, other) {
  const has = (c) => cards.includes(c),
    count = (k) => cards.filter((c) => kinds[c] === k).length;
  if (sets.some((set) => !set.some((c) => other.includes(c)) && set.filter(has).length === set.length - 1)) return true;
  return lights.filter(has).length === 2 || count('A') === 4 || count('R') === 4 || count('C') + Number(has(32)) === 9;
}
// The 도감 sheet: the 48 cards by month, then every yaku with its cards and points.
const guideYaku = [
  ['오광', 10, '광 5장', lights],
  ['사광', 8, '비광 빼고 광 4장', [0, 8, 28, 44]],
  ['비사광', 7, '비광 넣어 광 4장', [0, 8, 28, 40]],
  ['삼광', 5, '비광 빼고 광 3장', [0, 8, 28]],
  ['멧돼지·사슴·나비', 5, '모란·홍싸리·단풍 열끗', sets[0]],
  ['홍단', 5, '송학·매조·벚꽃 띠', sets[1]],
  ['청단', 5, '모란·국화·단풍 띠', sets[2]],
  ['꽃구경 술잔', 5, '벚꽃 광 + 국화 술잔', sets[3]],
  ['달구경 술잔', 5, '억새 광 + 국화 술잔', sets[4]],
  ['열끗', 1, '5장부터, 1장마다 +1', [4, 12, 16, 20]],
  ['띠', 1, '5장부터, 1장마다 +1', [1, 5, 9, 13]],
  ['피', 1, '10장부터 +1 · 국화 술잔도 피', [2, 3, 6, 7]],
];
function guide(signal) {
  document.querySelector('.hana-guide')?.remove();
  const sheet = element('div', 'hana-guide'),
    panel = element('div', 'hana-guide-panel'),
    close = element('button', 'hana-guide-close', '닫기');
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-label', '하나후다 도감');
  close.type = 'button';
  const mini = (c) => {
    const i = element('i', 'kind' + kinds[c]);
    i.style.backgroundImage = 'url(' + hwatuFace(c) + ')';
    i.setAttribute('aria-label', months[c >> 2] + ' ' + kindNames[kinds[c]]);
    i.append(element('span', '', kindNames[kinds[c]]));
    return i;
  };
  const head = element('div', 'hana-guide-head');
  head.append(element('b', '', '월별 패 도감'), close);
  panel.append(head);
  const list = element('div', 'hana-guide-months');
  months.forEach((m, k) => {
    const row = element('div', 'hana-guide-row');
    row.append(element('span', 'hana-guide-name', k + 1 + '월 ' + m));
    for (let c = k * 4; c < k * 4 + 4; c++) row.append(mini(c));
    list.append(row);
  });
  panel.append(list, element('b', 'hana-guide-title', '역 목록'));
  const table = element('div', 'hana-guide-yaku');
  for (const [name, points, how, cards] of guideYaku) {
    const row = element('div', 'hana-guide-row');
    const text = element('span', 'hana-guide-name');
    text.append(element('b', '', name + ' ' + points + '점'), element('small', '', how));
    row.append(text, ...cards.map(mini));
    table.append(row);
  }
  panel.append(table, element('p', 'hana-guide-note', '역이 생기면 멈춰 점수를 얻거나 코이코이로 계속할 수 있어요.'));
  sheet.append(panel);
  const shut = () => {
    sheet.remove();
    removeEventListener('keydown', key);
  };
  const key = (e) => e.key === 'Escape' && shut();
  close.onclick = shut;
  sheet.addEventListener('click', (e) => e.target === sheet && shut());
  addEventListener('keydown', key);
  signal.addEventListener('abort', shut, { once: true });
  document.body.append(sheet);
  close.focus();
}
// What a stop is worth (standard koi-koi): a hand of 7 points or more counts double, and
// stopping after the opponent called koi-koi doubles it again. { times, why, points }.
// rival names the other seat in the reason (two people at one device: 1P/2P).
export function koiScore(base, rivalCalled, rival = '상대') {
  const why = [];
  if (base >= 7) why.push('7점 이상 ×2');
  if (rivalCalled) why.push(rival + ' 코이코이 ×2');
  const times = 2 ** why.length;
  return { times, why, points: base * times };
}
export { yaku, yakuList };
// A smack of one card onto another: the capture, heavier than a plain throw.
if (typeof cardAudio !== 'undefined') {
  cardAudio.define?.('hanaHit', { use: 'slap', pitch: -3, gain: 1.3 });
  for (const [name, kind] of [['hanaClassicHit', 'pair'], ['hanaClassicDrop', 'miss']]) {
    const buffers = new WeakMap();
    cardAudio.define?.(name, (context, output, when) => {
      if (!buffers.has(context)) {
        const samples = strike(kind, 1, Math.random, context.sampleRate);
        const buffer = context.createBuffer(1, samples.length, context.sampleRate);
        buffer.copyToChannel(samples, 0);
        buffers.set(context, buffer);
      }
      const source = context.createBufferSource();
      source.buffer = buffers.get(context);
      source.connect(output);
      source.start(when);
    });
  }
}
register(
  19,
  '같은 달의 손패와 바닥패를 짝지어 획득합니다. 손패 한 장과 더미 한 장을 차례로 냅니다. 광·띠·열끗 조합을 만들면 멈춰 점수를 얻거나 코이코이를 선언할 수 있습니다. 7점 이상은 두 배, 상대가 코이코이를 부른 뒤에 멈추면 또 두 배입니다. 규칙 창에서 3·6·12월전을 고릅니다. 내 자리의 도감 키로 패와 역을 볼 수 있습니다.',
  (ui) => {
    let stock,
      hand,
      field,
      won,
      previous,
      round = 0,
      pending = null,
      prompt = false,
      opener = 0;
    // How many months (rounds) the match runs: 3, 6 or the full year.
    const span = setting('hana-months', 3, [3, 6, 12]);
    const total = [0, 0];
    // The running total by seat; against the computer it reads 나 : AI.
    const tally = () => (ui.duo ? seats[0] : '나') + ' ' + total[0] + ' : ' + total[1] + ' ' + (ui.duo ? seats[1] : 'AI');
    // Display only: the card picked up from my hand, what the last turn did, cards that just landed.
    let chosen = null,
      lastTurn = null,
      note = '',
      // The card most recently turned up from the stock, shown beside it; the round summary.
      flipped = null,
      summary = null;
    const fresh = new Set();
    let presentationOpen = false;
    function deal() {
      round++;
      do {
        stock = shuffle(range(48));
        hand = [stock.splice(0, 8), stock.splice(0, 8)];
        field = stock.splice(0, 8);
      } while (months.some((_, m) => field.filter((c) => c >> 2 === m).length === 4));
      won = [[], []];
      previous = [0, 0];
      pending = null;
      prompt = false;
      chosen = null;
      lastTurn = null;
      flipped = null;
      fresh.clear();
    }
    deal();
    // Resume after reload: the stock in its order, both hands, the field, the captures, the koi-koi
    // calls and the match so far, plus any open choice (two same-month cards, stop or koi-koi).
    ui.save(() => ({
      span, round, opener, total: total.slice(), stock: stock.slice(), hand: hand.map((h) => h.slice()), field: field.filter((c) => c !== null), fieldSlots: field.slice(),
      won: won.map((w) => w.slice()), previous: previous.slice(), pending: pending && { c: pending.c, matches: pending.matches.slice(), fromDeck: !!pending.fromDeck },
      prompt, note, flipped, summary,
    }));
    ui.restore((s) => {
      const card = (c) => Number.isInteger(c) && c >= 0 && c < 48,
        list = (a) => Array.isArray(a) && a.every(card),
        pair = (a) => Array.isArray(a) && a.length === 2;
      // A match saved under another length is not this game; every card must be where it was.
      if (s.span !== span || !(s.round >= 1 && s.round <= span) || !list(s.stock) || !list(s.field) || !pair(s.hand) || !s.hand.every(list) || !pair(s.won) || !s.won.every(list))
        throw Error('saved under another match');
      const all = [...s.stock, ...s.field, ...s.hand.flat(), ...s.won.flat(), ...(s.pending ? [s.pending.c] : [])];
      if (all.length !== 48 || new Set(all).size !== 48) throw Error('saved cards do not add up');
      if (s.pending && !(list(s.pending.matches) && s.pending.matches.length === 2 && card(s.pending.c))) throw Error('saved choice is broken');
      round = s.round;
      opener = s.opener === 1 ? 1 : 0;
      total[0] = s.total?.[0] | 0;
      total[1] = s.total?.[1] | 0;
      stock = s.stock.slice();
      hand = s.hand.map((h) => h.slice());
      // Old saves list only the occupied places. New saves also keep the empty places.
      const slots = s.fieldSlots;
      const occupiedSlots = Array.isArray(slots) && slots.length <= 48 && slots.filter((c) => c !== null);
      field = occupiedSlots?.length === s.field.length && s.field.every((c, i) => c === occupiedSlots[i])
        ? slots.slice()
        : s.field.slice();
      won = s.won.map((w) => w.slice());
      previous = [s.previous?.[0] | 0, s.previous?.[1] | 0];
      pending = s.pending ? { c: s.pending.c, matches: s.pending.matches.slice(), fromDeck: !!s.pending.fromDeck } : null;
      prompt = !!s.prompt;
      note = typeof s.note === 'string' ? s.note : '';
      flipped = card(s.flipped) ? s.flipped : null;
      summary = s.summary && typeof s.summary === 'object' ? { p: s.summary.p | 0, points: s.summary.points | 0, yaku: String(s.summary.yaku || '') } : null;
      chosen = null;
      lastTurn = null;
      fresh.clear();
    });
    // The AI by difficulty. Easy plays any card and rarely presses on; normal keeps the table's
    // weights; hard weighs what each capture does for its yaku and against mine, and presses on
    // only with cards in hand, a small score and no yaku one card away for me.
    ui.choose((opts, level) => {
      // q: the seat the computer plays (1, or a TV seat whose player has left), o: the other.
      const q = ui.turn,
        o = 1 - q;
      if (level === 'normal') return null;
      const stop = opts.find((o) => /멈추기/.test(o.label)),
        press = opts.find((o) => /코이코이/.test(o.label));
      if (stop) {
        if (!press) return stop;
        if (level === 'easy') return Math.random() < 0.12 ? press : stop;
        // I called koi-koi: stopping now is worth double, so the AI takes it.
        if (previous[o] > 0) return stop;
        const v = yaku(won[q]);
        return !previous[q] && hand[q].length >= 3 && v < 7 && !near(won[o], won[q]) && (v <= 3 || near(won[q], won[o])) ? press : stop;
      }
      const gain = (cards) =>
        promise(won[q].concat(cards), won[o]) - promise(won[q], won[o]) +
        (level==="hell"?.85:.6) * (promise(won[o].concat(cards), won[q]) - promise(won[o], won[q]));
      if (pending) {
        const picks = opts.filter((o) => pending.matches.includes(Number(o.el.dataset.card)));
        if (level === 'easy') return picks[Math.floor(Math.random() * picks.length)] || null;
        let best = null;
        for (const o of picks) {
          const v = gain([pending.c, Number(o.el.dataset.card)]);
          if (!best || v > best.v) best = { o, v };
        }
        return best?.o || null;
      }
      const backs = opts.filter((o) => o.el.classList.contains('hana-back'));
      if (backs.length !== hand[q].length) return null;
      if (level === 'easy') return backs[Math.floor(Math.random() * backs.length)];
      let best = null;
      hand[q].forEach((c, k) => {
        const m = sameMonth(c);
        // No match: the card stays on the field for me to take, so give away what helps me least.
        const v = !m.length
          ? -0.7 * (promise(won[o].concat(c), won[q]) - promise(won[o], won[q])) - (kinds[c] === 'C' ? 0 : 0.5)
          : m.length === 2
            ? Math.max(...m.map((x) => gain([c, x])))
            : gain([c, ...m]);
        if (!best || v > best.v) best = { o: backs[k], v };
      });
      return best.o;
    });
    const label = (c) => months[c >> 2] + ' ' + kindNames[kinds[c]];
    const sameMonth = (c) => field.filter((v) => v !== null && v >> 2 === c >> 2);
    // A card face: the art fills the card; month and kind sit on a small band so they never
    // cover the picture or wrap.
    const picture = (ui, row, c, fn, weight = 0, extra = '') => {
      const button = ui.button(
        row,
        '',
        fn,
        'flower hana-card kind' + kinds[c] + (fresh.has(c) ? ' fresh' : '') + extra,
        weight,
        label(c),
      );
      button.style.backgroundImage = 'url(' + hwatuFace(c) + ')';
      button.dataset.card = c;
      if(fn)button.addEventListener('table-preview',({detail})=>{
        detail.marks=sameMonth(c).map(x=>ui.board.querySelector('.hana-field [data-card="'+x+'"]')).filter(Boolean);
        detail.message=months[c>>2]+' · 바닥 짝 '+detail.marks.length+'장';
      });
      button.append(
        element('span', 'hana-kind', kindNames[kinds[c]]),
        element('span', 'hana-month', months[c >> 2]),
      );
      return button;
    };
    // p stops with `base` points of yaku (-1: nobody scored); the multipliers are applied here.
    function endRound(p, base) {
      const worth = koiScore(base, p >= 0 && previous[1 - p] > 0, ui.duo && p >= 0 ? seats[1 - p] : undefined),
        points = worth.points;
      if (p >= 0) {
        total[p] += points;
        opener = p;
      }
      note = p >= 0 ? round + '월 · ' + seats[p] + ' ' + points + '점' : round + '월 · 무승부';
      prompt = false;
      pending = null;
      summary = { p, points, yaku: p >= 0 ? yakuText(won[p]) + (worth.times > 1 ? ' · ' + base + '점 ' + worth.why.join(' ') : '') : '' };
      if (round === span) {
        ui.score(tally());
        if (p >= 0) ui.seq('coins', Math.min(points, 6), { step: 0.07, rise: 1 });
        ui.paint(0);
        ui.victor(total[0] === total[1] ? -1 : total[0] > total[1] ? 0 : 1);
        const result = document.querySelector('#result');
        // Portrait floats the result just above my seat (ww-fit-chess.css), so it needs the seat's height.
        result.style.setProperty('--hana-seat', (ui.board.querySelector('.hana-seat.mine')?.offsetHeight || 48) + 'px');
        result.textContent = span + '월 합계 ' + total[0] + ' : ' + total[1] + ' · ' + result.textContent;
      } else {
        // Points count up as coin ticks; a won round rings, a lost one falls, a draw is a buzzer.
        if (p >= 0) ui.seq('coins', Math.min(points, 6), { step: 0.07, rise: 1 });
        // Two people at one device: any won round rings.
        const cheer = p === 0 || (p > 0 && ui.duo);
        ui.sfx(p < 0 ? 'buzzer' : cheer ? 'line' : 'miss', { delay: p < 0 ? 0 : 0.36, gain: p < 0 ? 0.6 : 1 });
        ui.buzz(p < 0 ? 'commit' : cheer ? 'win' : 'lose');
        ui.paint(0);
      }
    }
    function nextRound() {
      summary = null;
      deal();
      ui.seq('deal', 8, { step: 0.04, fall: 0.94, gain: 0.8 });
      ui.paint(opener);
      // The new deal lands card by card.
      ui.fx(ui.board.querySelectorAll('.hana-card'), 'land');
    }
    const beat = 0.3;
    function resolve(p, c, fromDeck, slot) {
      const matches = sameMonth(c);
      if (fromDeck) {
        flipped = c;
        if (lastTurn) lastTurn.flip = true;
        ui.sfx('flick', { delay: beat - 0.06 });
        ui.hold(320);
      }
      if (matches.length === 2) {
        pending = { c, matches, fromDeck };
        // Two cards of the month lie on the field: a soft prompt, then the player picks one.
        if (fromDeck && p === ui.me) ui.sfx('turn', { delay: beat + 0.1, gain: 0.7 });
        ui.paint();
        motion();
        return;
      }
      capture(p, c, matches, fromDeck, slot);
    }
    function capture(p, c, matches, fromDeck, slot) {
      lastTurn?.log.push(
        (fromDeck ? '더미 ' : '') +
          label(c) +
          (matches.length ? ' → ' + matches.map(label).join(', ') + ' 획득' : ' → 바닥'),
      );
      fresh.add(c);
      matches.forEach((m) => fresh.add(m));
      // Picking one of two already happened on screen, so it sounds at once.
      const at = fromDeck && !lastTurn?.picked ? beat : 0;
      if (lastTurn) lastTurn.picked = false;
      const originalSound = hwatuPreference('sound') === 'original';
      const hitSound = originalSound ? 'hanaHit' : 'hanaClassicHit';
      const dropSound = originalSound ? 'slap' : 'hanaClassicDrop';
      ui.sfx(matches.length ? hitSound : dropSound, { delay: at, gain: fromDeck ? 0.85 : 1 });
      if (matches.length) ui.sfx('slide', { delay: at + 0.12, gain: 0.6 });
      if (lastTurn) (lastTurn.steps ||= []).push({ c, matches, at });
      if (p === ui.me && matches.length && !fromDeck) ui.buzz('capture');
      if (matches.length) {
        won[p].push(c, ...matches);
        for (const match of matches) field[field.indexOf(match)] = null;
      } else {
        // Reuse a vacant slot without shifting any of the remaining field cards.
        const empty = slot ?? field.indexOf(null);
        while (field.length < empty) field.push(null);
        field[empty < 0 ? field.length : empty] = c;
      }
      pending = null;
      if (!fromDeck) {
        resolve(p, stock.pop(), true);
        return;
      }
      if (yaku(won[p]) > previous[p]) {
        prompt = true;
        // A yaku: a rising chime, longer for more points.
        ui.seq('spark', Math.min(2 + yaku(won[p]), 7), { step: 0.06, rise: 2, delay: at + 0.2 });
        ui.buzz(p === ui.me ? 'heavy' : null);
        ui.paint();
        motion();
        return;
      }
      if (!hand[1 - p].length) {
        endRound(-1, 0);
        return;
      }
      ui.paint(1 - p);
      motion();
    }
    // What the turn did lands in order: the hand card, then the stock card, then the cards taken
    // (they pop into the pile).
    function motion() {
      for (const { c, matches, at } of lastTurn?.steps || []) {
        const delay = Math.round(at * 1000);
        if (matches.length)
          for (const v of [c, ...matches]) ui.fx(ui.board.querySelector('.hana-won i[data-card="' + v + '"]'), 'pop', { delay: delay + 60 });
        else ui.fx(ui.board.querySelector('.hana-field [data-card="' + c + '"]'), 'land', { delay });
      }
      if (lastTurn?.flip) ui.fx(ui.board.querySelector('.hana-flip'), 'flip', { delay: Math.round(beat * 1000) - 60 });
      if (lastTurn) {
        lastTurn.steps = [];
        lastTurn.flip = false;
      }
      ui.fx(ui.board.querySelectorAll('.hana-pile-bump'), 'bump', { delay: 120 });
    }
    // Playing a hand card. With two same-month cards on the field, a field card the player
    // already tapped is the one taken (the same choice the pending step asks for).
    function playHand(p, c, pick, slot) {
      lastTurn = { p, log: [] };
      flipped = null;
      note = '';
      fresh.clear();
      chosen = null;
      hand[p].splice(hand[p].indexOf(c), 1);
      if (pick !== undefined && sameMonth(c).length === 2) capture(p, c, [pick], false);
      else resolve(p, c, false, slot);
    }
    // One seat: hand (backs for the other seat), captured cards grouped by kind, and current points.
    // The seat shown face up is ui.me (the seat to move when two people share the device).
    function seat(owner, p) {
      const mineSeat = owner === ui.me;
      const strip = element(
        'div',
        'hana-seat ' + (mineSeat ? 'mine' : 'theirs') + (owner === p && !ui.ended ? ' to-move' : ''),
      );
      ui.board.append(strip);
      const head = element('div', 'hana-who');
      head.append(
        element('b', '', seats[owner]),
        element('span', 'hana-points', '역 ' + yaku(won[owner]) + '점'),
      );
      // Koi-koi is running for this seat until its next stop.
      if (previous[owner] > 0) head.append(element('span', 'hana-koikoi', '코이코이'));
      strip.append(head);
      if (!mineSeat) {
        const backs = element('div', 'hana-backs');
        backs.setAttribute('aria-label', (ui.duo ? seats[owner] : 'AI') + ' 손패 ' + hand[owner].length + '장');
        strip.append(backs);
        hand[owner].forEach((c) => {
          if (p === owner && (!ui.duo || ui.tv?.away?.(owner)) && !pending && !prompt)
            ui.button(backs, '◆', () => playHand(owner, c), 'card-back hana-back', sameMonth(c).length ? 1 : 0);
          else backs.append(element('span', 'card-back hana-back'));
        });
      }
      const pile = element('div', 'hana-won');
      for (const k of 'LARC') {
        const cards = won[owner].filter((c) => kinds[c] === k);
        const group = element('span', 'hana-group' + (cards.length ? '' : ' none'));
        group.setAttribute('aria-label', kindNames[k] + ' ' + cards.length + '장');
        for (const c of cards.slice(-5)) {
          const mini = element('i', fresh.has(c) ? 'fresh' : '');
          mini.dataset.card = c;
          mini.style.backgroundImage = 'url(' + hwatuFace(c) + ')';
          group.append(mini);
        }
        group.append(element('small', cards.some((c) => fresh.has(c)) ? 'hana-pile-bump' : '', kindNames[k] + ' ' + cards.length));
        pile.append(group);
      }
      strip.append(pile);
      // 도감: the months and the yaku, a small key at the end of my own seat.
      if (mineSeat) {
        const book = element('button', 'hana-guide-key', '도감');
        book.type = 'button';
        book.setAttribute('aria-label', '월별 패 도감과 역 목록');
        book.onclick = () => {
          ui.sfx('tick');
          ui.buzz('tap');
          guide(ui.signal);
        };
        strip.append(book);
      }
    }
    return () => {
      const p = ui.turn,
        me = ui.me,
        own = p === me;
      ui.score(round + '/' + span + '월 · ' + total[0] + ':' + total[1]);
      if (chosen !== null && (!hand[p].includes(chosen) || pending || prompt)) chosen = null;
      // The card picked up shows only to the seat that holds it (on a TV table others draw this too).
      const lifted = own ? chosen : null;
      // On the TV itself (me -1) both seats show backs: the first below, the second above.
      const near = Math.max(0, me);
      seat(1 - near, p);
      const head = element('div', 'hana-head');
      head.append(element('b', 'hana-title', '바닥패'), element('span', stock.length?'hana-stock has-stock':'hana-stock', '더미 ' + stock.length));
      const presentation = element('details', 'hana-presentation');
      presentation.open = presentationOpen;
      presentation.ontoggle = () => { if (presentation.isConnected) presentationOpen = presentation.open; };
      const options = element('div', 'hana-presentation-options');
      presentation.append(element('summary', '', '화투 설정'), options);
      for (const [kind, label, choices] of [
        ['art', '그림', [['korean', '한국화투'], ['original', 'Original']]],
        ['sound', '타격음', [['classic', '찰싹'], ['original', '기존 타격음']]]
      ]) {
        const row = element('label', '', label);
        const select = element('select');
        for (const [value, name] of choices) {
          const option = element('option', '', name);
          option.value = value;
          select.append(option);
        }
        select.value = kind === 'art' ? artMode() : hwatuPreference('sound');
        select.onchange = () => {
          if (kind === 'art') {
            writeOption('hana-art', select.value);
            presentationOpen = true;
            ui.paint();
          } else {
            setHwatuPreference('sound', select.value);
            ui.sfx(select.value === 'classic' ? 'hanaClassicHit' : 'hanaHit');
          }
        };
        row.append(select);
        options.append(row);
      }
      const up = pending?.fromDeck ? pending.c : flipped;
      if (up !== null && up !== undefined && !summary) {
        const card = element('i', 'hana-flip');
        card.style.backgroundImage = 'url(' + hwatuFace(up) + ')';
        card.setAttribute('aria-label', '더미에서 뒤집은 패 ' + label(up));
        head.append(card);
      }
      head.append(presentation);
      if (note && !(lastTurn && lastTurn.p !== p)) head.append(element('span', 'hana-log', note));
      ui.board.append(head);
      const table = element('div', 'row hana-field');
      ui.board.append(table);
      // The opponent's turn as a short toast over the field, once, instead of a log line. Two
      // people at one device: the first paint is behind the curtain, so it shows on the second.
      if (lastTurn && lastTurn.p !== p && own && lastTurn.log.length && (lastTurn.toasted || 0) < (ui.duo ? 2 : 1)) {
        lastTurn.toasted = (lastTurn.toasted || 0) + 1;
        const toast = element('div', 'hana-toast', seats[lastTurn.p] + ' · ' + lastTurn.log.join(' · '));
        toast.setAttribute('role', 'status');
        table.append(toast);
        setTimeout(() => toast.remove(), 2600);
      }
      const pickable = lifted !== null ? sameMonth(lifted) : [];
      const canPlace = own && lifted !== null && !pickable.length && !pending && !prompt && !summary && !ui.ended;
      const slots = Math.max(12, field.length + Number(!field.includes(null)));
      for (let slot = 0; slot < slots; slot++) {
        const c = field[slot];
        if (c == null) {
          const empty = canPlace
            ? ui.button(table, '', () => playHand(p, chosen, undefined, slot), 'hana-empty', 0, '빈자리 ' + (slot + 1) + '에 내기')
            : element('span', 'hana-empty');
          if (!canPlace) {
            empty.setAttribute('aria-hidden', 'true');
            table.append(empty);
          }
          empty.dataset.slot = slot;
          continue;
        }
        let card;
        if (pending?.matches.includes(c))
          card = picture(
            ui,
            table,
            c,
            () => {
              if (lastTurn) lastTurn.picked = true;
              capture(p, pending.c, [c], pending.fromDeck);
            },
            kinds[c] === 'L' ? 4 : 0,
            ' match',
          );
        else if (pickable.includes(c))
          card = picture(ui, table, c, () => playHand(p, chosen, c), 0, ' match');
        else card = picture(ui, table, c, null);
        card.dataset.slot = slot;
        if (card.tagName === 'SPAN')
          ui.why(
            card,
            pending
              ? '표시된 같은 달 패 중에서 가져올 한 장을 고르세요.'
              : lifted !== null
                ? months[lifted >> 2] + ' 패만 가져올 수 있어요. 손패를 다시 골라도 돼요.'
                : '먼저 아래 손패를 고르세요. 같은 달 바닥패를 가져와요.',
          );
      }
      if (pending) {
        ui.status(
          !own
            ? seats[p] + ' · 짝을 고르는 중'
            : (pending.fromDeck ? '더미 ' : '') + label(pending.c) + ' · 가져올 패를 고르세요',
        );
      } else if (lifted !== null) {
        ui.status(
          pickable.length
            ? label(chosen) + ' · 빛나는 짝을 누르세요'
            : label(chosen) + ' · 빈자리를 누르면 패를 내려놓아요',
        );
      }
      if (prompt) {
        const v = yaku(won[p]),
          row = element('div', 'row hana-prompt');
        ui.board.append(row);
        const worth = koiScore(v, previous[1 - p] > 0, ui.duo ? seats[1 - p] : undefined);
        row.append(element('p', 'hana-prompt-title', (!own || ui.duo ? seats[p] + ' ' : '') + '역 완성 · ' + v + '점' + (worth.times > 1 ? ' ×' + worth.times : '')));
        row.append(element('p', 'hana-prompt-yaku', yakuText(won[p]) + (worth.times > 1 ? ' · ' + worth.why.join(' ') : '')));
        ui.button(row, worth.points + '점으로 멈추기', () => endRound(p, v), 'primary', 2);
        // AI: press on with a small score while it still holds cards and the opponent has
        // little on the table; otherwise take the points (stop weighs 2).
        const press = !previous[p] && !previous[1 - p] && v <= 4 && hand[p].length >= 3 && won[1 - p].length < 8 ? 3 : 0;
        if (hand[p].length)
          ui.button(row, '코이코이 · 계속', () => {
            // A short assertive call: two wood hits and a slap.
            ui.seq('knock', 2, { step: 0.07, rise: 3 });
            ui.sfx('slap', { delay: 0.16, gain: 1.2 });
            ui.buzz(own ? 'heavy' : null);
            previous[p] = v;
            prompt = false;
            ui.paint(1 - p);
          }, '', press);
        if (own) ui.status((ui.duo ? seats[p] + ' ' : '') + '역 완성! 멈출지 코이코이할지 고르세요');
      }
      if (summary) {
        const row = element('div', 'row hana-prompt hana-summary' + (round === span ? ' final' : '')),
          s = summary;
        ui.board.append(row);
        row.append(
          element('p', 'hana-prompt-title', round + '월 · ' + (s.p < 0 ? '무승부' : seats[s.p] + ' ' + s.points + '점')),
        );
        if (s.yaku) row.append(element('p', 'hana-prompt-yaku', s.yaku));
        row.append(element('p', 'hana-prompt-yaku', '합계 ' + tally()));
        if (round < span) {
          ui.button(row, '다음 판 · ' + (round + 1) + '월', nextRound, 'primary', 2);
          ui.status(round + '월 끝 · 다음 판을 누르세요');
        }
        ui.fx(row, 'reveal');
      }
      // My hand lies on its own wooden rail with a small header, so it never reads as field.
      const rail = element('div', 'hana-rail');
      ui.board.append(rail);
      rail.append(element('div', 'hana-rail-head', (ui.duo ? (seats[me] || '') + ' 손패 ' : '내 손패 ') + (hand[me] || []).length + '장'));
      const mine = element('div', 'row hana-hand');
      rail.append(mine);
      for (const c of hand[me] || []) {
        const open = own && !pending && !prompt && !summary && !ui.ended;
        const card = picture(
          ui,
          mine,
          c,
          open
            ? () => {
                if (chosen === c) playHand(p, c);
                else {
                  // Picking up (or switching) a card is a light tick, even though the field's
                  // match halos change with it.
                  ui.sfx('tick');
                  ui.buzz('tap');
                  chosen = c;
                  ui.paint();
                }
              }
            : null,
          0,
          (lifted === c ? ' selected' : '') + (open && sameMonth(c).length ? ' has-match' : ''),
        );
        if (!open)
          ui.why(
            card,
            summary
              ? round < span
                ? '이번 판은 끝났어요. 다음 판을 누르세요.'
                : '이번 대국은 끝났어요.'
              : prompt
                ? '멈출지 코이코이할지 먼저 고르세요.'
                : pending
                  ? '가져올 바닥패를 먼저 고르세요.'
                  : (ui.duo ? seats[p] : 'AI') + ' 차례예요.',
          );
      }
      seat(near, p);
    };
  },
  { secret: true, options: [{ key: 'hana-months', label: '대국', list: [[3, '3월'], [6, '6월'], [12, '12월']], fallback: 3 }] },
);

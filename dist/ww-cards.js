import {
  register,
  range,
  shuffle,
  random,
  seats,
  deck,
  rank,
  suit,
  suits,
  face,
  cardStyle,
  element,
  pickByLevel,
} from './ww-core.js';
import { setting, remember } from './ww-paths.js';
// Card tables share one layout language (ww-fit-cards.css):
//   .seat-strip  opponents at the top: name, a small fan of backs, the count, the active seat underlined
//   .card-zone   the shared table in the middle (piles, lanes, the trick)
//   .hand        the player's cards at the bottom, under the thumb; .movable = can be played now,
//                .unplayable = cannot, and tapping it says why (data-why through ui.why)
//   .card-actions the primary action under the hand
//   .ai-tray     hidden: the AI's own options. The table picks from them by weight, exactly as before,
//                while the player's hand stays on screen during the AI turn.
function card(ui, row, c, fn, weight = 0, hidden = false) {
  const el = ui.button(
    row,
    hidden ? '◆' : face(c),
    fn,
    hidden ? 'card-back' : cardStyle(c) + ' illustrated',
    weight,
    hidden ? '뒷면 카드' : face(c),
  );
  if (!hidden && typeof window.card === 'function') printedCard(el, c);
  return el;
}
function printedCard(el, c) {
  el.classList.add('illustrated');
  el.setAttribute('aria-label', face(c));
  el.innerHTML = window.card(c);
}
function seasonFace(el, symbol) {
  el.classList.add('season-face');
  el.dataset.mark = symbol;
  el.classList.toggle('long-mark', symbol.length > 2);
}
const rankName = (c) => face(c).slice(0, -1);
// Korean subject particle for a seat: 내가, AI 1이, AI 2가, AI 3이; 1P가, 2P가 at one device.
const subject = (s) =>
  s || seats[0] !== '나' ? seats[s] + (s === 2 || seats[s].endsWith('P') ? '가' : '이') : '내가';
// '내 손패' against the computer, '1P 손패' / '2P 손패' when two people share the device.
const handName = (ui, me = ui.me) => (ui.duo ? seats[me] + ' 손패' : '내 손패');
// A person's seat: at a TV table every phone is one (ui.tv), otherwise mine, or both at one device.
const human = (ui, s) => (ui.tv ? s < ui.tv.people && !ui.tv.away?.(s) : !s || ui.duo);
// Seats at a table for four: all of them on a TV table, two people at one device play heads-up.
const tableOf = (ui) => (ui.tv ? ui.tv.seats : ui.duo ? 2 : 4);
const countName = (n) => ['', '한', '두', '세', '네'][n] || String(n);
function add(ui, el) {
  ui.board.append(el);
  return el;
}
const zone = (ui, cls) => add(ui, element('div', 'card-zone ' + cls));
const hand = (ui, cls = '') => add(ui, element('div', 'row hand ' + cls));
const actions = (ui) => add(ui, element('div', 'row card-actions'));
const label = (ui, text) => add(ui, element('h2', 'section-label hand-label', text));
function tray(ui) {
  const el = add(ui, element('div', 'ai-tray'));
  el.hidden = true;
  return el;
}
function caption(parent, text, cls = '') {
  const el = element('p', 'table-caption ' + cls, text);
  parent.append(el);
  return el;
}
const ready = (el) => (el.classList.add('movable'), el);
function deny(ui, el, message) {
  el.classList.add('unplayable');
  return ui.why(el, message);
}
// Ends the round, then paints the final position once more so the table agrees with the
// result: no stale turn marks, no playable glow, no action buttons under the result plaque.
function settle(ui, finish) {
  finish();
  if (!ui.ended) return;
  const result = document.querySelector('#result')?.textContent || '';
  ui.paint();
  if (result) ui.status(result);
  for (const el of ui.board.querySelectorAll('.movable, .unplayable, .selected, .target, .waiting'))
    el.classList.remove('movable', 'unplayable', 'selected', 'target', 'waiting');
  for (const bar of ui.board.querySelectorAll('.card-actions')) bar.replaceChildren();
}
// Tells the short-landscape layout how many cards share a row of the hand (CSS sizes them).
function fitHand(row, units, one = 7) {
  const rows = units > one ? 2 : 1;
  row.style.setProperty('--per-row', Math.max(3, Math.ceil(units / rows)));
  row.dataset.rows = rows;
  return row;
}
// During an AI turn the hand stays on screen, dimmed, and says why it cannot be played.
function waiting(ui, row, p) {
  if (!p || ui.ended) return;
  row.classList.add('waiting');
  for (const el of row.children) ui.why(el, seats[p] + ' 차례예요 · 잠시만요');
}
// A face-down pile with its count printed on the edge (or a short label such as '남은 12').
function deckPile(parent, count, name, tag) {
  const el = element('span', 'deck-pile' + (count ? '' : ' is-empty'));
  el.dataset.count = tag || count + '장';
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', name + ' ' + count + '장');
  parent.append(el);
  return el;
}
// Opponents: name, a fan of backs and the count; the seat whose turn it is is underlined.
// memo (optional) remembers the counts, so a count that changed bumps once.
function seatStrip(ui, list, memo) {
  const strip = add(ui, element('div', 'seat-strip'));
  strip.setAttribute('role', 'list');
  for (const s of list) {
    const chip = element('div', 'seat-chip' + (s.active ? ' is-turn' : '') + (s.out ? ' is-out' : ''));
    chip.setAttribute('role', 'listitem');
    const fan = element('span', 'mini-fan');
    fan.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < Math.min(s.count, 5); k++) fan.append(element('i'));
    const count = element('span', 'seat-count', s.count + '장');
    chip.append(element('b', '', s.name), fan, count);
    if (s.crown) {
      const crown = element('span', 'seat-crown', '♛');
      crown.setAttribute('aria-label', '대부호');
      chip.prepend(crown);
      chip.classList.add('is-crowned');
    }
    if (s.note) chip.append(element('em', 'seat-note' + (s.warn ? ' warn' : ''), s.note));
    strip.append(chip);
    if (memo) {
      if (memo[s.name] !== undefined && memo[s.name] !== s.count) ui.fx(count, 'bump');
      memo[s.name] = s.count;
    }
  }
  return strip;
}
// Marks the card that just arrived on a pile so the eye follows the last move. by = the seat
// that played it: my cards come up from the hand below, the opponents' down from the seats.
function landing(memory, key, el, by) {
  if (memory.key !== undefined && memory.key !== key) {
    el.classList.add('landed');
    if (by !== undefined) el.style.setProperty('--land-y', by ? '-26px' : '30px');
  }
  memory.key = key;
  return el;
}
// Sounds this table set adds to the shared palette: a card pulled off the deck (lighter and
// brighter than a card put down) and the heavy throw of an attack card.
// card-audio.js is a classic script: its const is a global binding, not a property of window.
const audio = () => (typeof cardAudio === 'undefined' ? null : cardAudio);
audio()?.define?.('cardDraw', { use: 'slide', pitch: 5, gain: 0.75 });
audio()?.define?.('cardAttack', { use: 'slap', pitch: -4, gain: 1.3 });
// Passing is two knuckle raps on the table.
const knockPass = (ui) => ui.seq('knock', 2, { step: 0.09, gain: 0.55, pitch: 3 });
// The opening deal, once per round: a riffle, then the cards arrive one by one, each with its
// own soft deal sound, the sound and the motion on the same 45 ms step.
function dealIn(ui, memo, els, cards = els.length) {
  if (memo.dealt) return;
  memo.dealt = true;
  if(typeof cardMotion!=='undefined'){
    cardMotion.deal(els,{delay:cardMotion.shuffle(),gain:.8});
    return;
  }
  ui.sfx('riffle');
  const n = Math.min(Math.max(cards, 1), 10);
  ui.seq('deal', n, { step: 0.045, delay: 0.3, fall: 0.97, gain: 0.8 });
  const list = [...els];
  list.forEach((el, i) => {
    el.classList.add('dealt');
    el.style.setProperty('--deal-i', Math.floor((i * n) / list.length));
  });
}
// Cards that have just joined my hand slide in from the deck, one after another.
function arrive(els, step = 80) {
  [...els].forEach((el, i) => {
    el.classList.add('drawn');
    el.style.setProperty('--draw-delay', i * step + 'ms');
  });
}
// The score line bumps when its numbers change.
function scoreLine(ui, memo, text) {
  ui.score(text);
  if (memo.score !== undefined && memo.score !== text) ui.fx('#score', 'bump');
  memo.score = text;
}
// Rule and table options, chosen before the first move: one row of 44 px keys, groups side by
// side ([label, [[value, text], ...], current, choose]). After the first move the row's place
// stays taken (hidden), so nothing on the table moves. The keys weigh far below any move.
function optionKeys(ui, groups, open) {
  // On a TV table the rules are the ones chosen on that screen.
  if (ui.tv) open = false;
  const row = add(ui, element('div', 'row ww-optrow card-opts' + (open ? '' : ' spent')));
  if (!open) {
    row.setAttribute('aria-hidden', 'true');
    return row;
  }
  for (const [name, list, current, choose] of groups) {
    // An on/off rule is one key that says its state and flips it.
    if (list === onOff) {
      const key = ui.button(row, name + (current ? ' 켬' : ' 끔'), () => choose(!current), 'opt-key opt-toggle' + (current ? ' on' : ''), -1e9);
      key.setAttribute('aria-pressed', String(current));
      continue;
    }
    if (name) row.append(element('span', 'optrow-label', name));
    for (const [value, text] of list) {
      const on = value === current;
      const key = ui.button(row, text, on ? null : () => choose(value), 'opt-key' + (on ? ' on' : ''), -1e9);
      key.setAttribute('aria-pressed', String(on));
      if (on) ui.why(key, '지금 고른 설정이에요.');
    }
  }
  return row;
}
const onOff = [[false, '끔'], [true, '켬']];
// The outcome of a ranked finish (President): first wins, last loses, the middle places read as a draw.
function ranking(place, of) {
  return place === 0 ? 'win' : place === of - 1 ? 'loss' : 'draw';
}
// Resume after reload (ui.save / ui.restore). A saved state is checked whole before anything is
// put back; a throw makes the core drop the save and the table starts fresh.
function need(ok) {
  if (!ok) throw Error('the saved game does not fit this table');
}
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const isBool = (v) => typeof v === 'boolean';
const isText = (v) => typeof v === 'string';
// A list of card ids below max (52 for a deck), no id twice.
const cardList = (v, max = 52) => Array.isArray(v) && v.every((c) => isInt(c, 0, max - 1)) && new Set(v).size === v.length;
// Every card of the deck exactly once across the lists.
const wholeDeck = (list, n = 52) => list.length === n && new Set(list).size === n && list.every((c) => isInt(c, 0, n - 1));
const fillFrom = (target, list) => target.splice(0, target.length, ...list);
register(
  21,
  '색·숫자·기호가 같은 카드를 냅니다. 역방향·건너뛰기·두 장·세 장 받기와 색 변경이 있습니다. 두 장 남았을 때 라스트 카드를 선언하고 한 장을 내세요. 먼저 손패를 비우면 승리합니다. 첫 장을 내기 전에 손패 5·7장과 +2·+3 쌓기를 고를 수 있습니다. 난이도마다 AI 성격이 다릅니다(어려움은 공격 카드를 아껴 둡니다).',
  (ui) => {
    const colors = ['산호', '비취', '호박', '청옥'],
      toward = ['산호로', '비취로', '호박으로', '청옥으로'],
      names = ['1', '2', '3', '4', '5', '6', '7', '8', '건너뛰기', '역방향', '+2', '+3'];
    // Options before the first card: 5 or 7 cards each, and whether +2/+3 may be stacked.
    let size = setting('lc-hand', 5, [5, 7]),
      stack = setting('lc-stack', true, [true, false]),
      started = false;
    let stock,
      top,
      active,
      dir = 1,
      debt = 0,
      declared = false,
      choosing = false,
      stalls = 0;
    // Two people at one device play heads-up; against the computer the table seats four.
    const seated = tableOf(ui),
      hands = range(seated).map(() => []),
      pile = [];
    const color = (c) => Math.floor(c / 12),
      kind = (c) => (c >= 48 ? 12 : c % 12);
    const text = (c) => (c >= 48 ? '색 변경' : colors[color(c)] + ' ' + names[kind(c)]);
    function setup() {
      stock = shuffle(range(52));
      hands.forEach((h) => h.splice(0, h.length, ...stock.splice(0, size)));
      pile.length = 0;
      do {
        top = stock.pop();
        if (kind(top) > 7) stock.unshift(top);
      } while (kind(top) > 7);
      pile.push(top);
      active = color(top);
    }
    setup();
    // AI personality by difficulty. Easy throws cards almost at random; normal sheds its attack
    // cards early (the original weights); hard keeps +2/+3 and colour changes for when they
    // matter (the next seat close to going out, or nothing else fits) and follows its longest colour.
    ui.choose((opts, level) => {
      if ((level !== 'hard' && level !== 'hell')) return null;
      const p = ui.turn,
        h = hands[p],
        foe = hands[next(p)].length;
      let best = null,
        score = -Infinity;
      for (const o of opts) {
        let v = o.weight;
        if (o.el.dataset.card !== undefined) {
          const c = Number(o.el.dataset.card),
            k = kind(c),
            same = h.filter((x) => x !== c && color(x) === color(c)).length;
          v = same * 2 + (k < 8 ? 3 : 0);
          if (k >= 8 && k <= 11) v += foe <= 2 || debt ? 9 : -4;
          if (k === 12) v = h.length <= 2 ? 20 : -6;
        }
        if (v > score) [best, score] = [o, v];
      }
      return best;
    });
    function draw(p, n) {
      let got = 0;
      for (let k = 0; k < n; k++) {
        if (!stock.length && pile.length > 1) stock = shuffle(pile.splice(0, pile.length - 1));
        if (!stock.length) break;
        const c = stock.pop();
        hands[p].push(c);
        if (p === ui.me) fresh.push(c);
        got++;
      }
      return got;
    }
    const next = (p, steps = 1) => (p + dir * steps + seated * 4) % seated;
    let lastNote = '',
      lastBy = 0;
    const seen = {},
      counts = {},
      opening = {},
      call = {},
      fresh = [];
    // What a card sounds like as it hits the pile: numbers a plain slap, skip a blocking thud,
    // reverse a swish, +2/+3 a heavy throw with an alarm, colour change a slap and a spark.
    function throwSound(k) {
      if (k >= 10 && k <= 11) {
        ui.sfx('cardAttack');
        ui.sfx('check', { delay: 0.1, gain: 0.5 });
        ui.buzz('heavy');
      } else ui.sfx('slap', { gain: 0.9 });
      if (k === 8) ui.sfx('block', { delay: 0.06, gain: 0.6 });
      if (k === 9) ui.sfx('swoosh', { delay: 0.05, gain: 0.7 });
      if (k === 12) ui.sfx('spark', { delay: 0.06, gain: 0.55 });
    }
    // The cards I have just drawn slide into the sorted hand from the deck.
    function newcomers(row, list) {
      const els = list.filter(([c]) => fresh.includes(c)).map(([, el]) => el);
      if (fresh.length && !ui.ended) arrive(els);
      fresh.length = 0;
      dealIn(ui, opening, row.children);
    }
    // Skip and reverse print as a large symbol with the word under it (hidden on small cards).
    const icons = { 8: '⊘', 9: '⇄' };
    const tag = (el, c) => {
      const k = kind(c);
      seasonFace(el, icons[k] || names[k] || '✦');
      el.dataset.hue = c >= 48 ? '색 변경' : colors[color(c)];
      el.setAttribute('aria-label', text(c));
      if (icons[k]) el.append(element('small', 'mark-word', names[k]));
      return el;
    };
    // Resume: every hand (the AI's too), the deck order, the pile and the call on the table.
    ui.save(() => ({
      size,
      stack,
      started,
      stock: stock.slice(),
      hands: hands.map((h) => h.slice()),
      pile: pile.slice(),
      active,
      dir,
      debt,
      declared,
      choosing,
      stalls,
      lastNote,
      lastBy,
    }));
    ui.restore((s) => {
      need(s && Array.isArray(s.hands) && s.hands.length === seated && s.hands.every((h) => cardList(h)));
      need(cardList(s.stock) && cardList(s.pile) && s.pile.length > 0);
      need(wholeDeck([...s.stock, ...s.hands.flat(), ...s.pile]));
      need([5, 7].includes(s.size) && isBool(s.stack) && isBool(s.started) && isBool(s.declared) && isBool(s.choosing));
      need(isInt(s.active, 0, 3) && (s.dir === 1 || s.dir === -1) && isInt(s.debt, 0, 52) && isInt(s.stalls, 0, 99));
      need(isText(s.lastNote) && isInt(s.lastBy, 0, seated - 1));
      size = s.size;
      stack = s.stack;
      started = s.started;
      stock = s.stock.slice();
      s.hands.forEach((h, i) => fillFrom(hands[i], h));
      fillFrom(pile, s.pile);
      top = pile.at(-1);
      active = s.active;
      dir = s.dir;
      debt = s.debt;
      declared = s.declared;
      choosing = s.choosing;
      stalls = s.stalls;
      lastNote = s.lastNote;
      lastBy = s.lastBy;
      // The table is already dealt: no opening deal, no cards sliding in.
      opening.dealt = true;
      fresh.length = 0;
    });
    return () => {
      const p = ui.turn,
        h = hands[p],
        me = ui.me,
        own = p === me,
        // Nobody's hand lies open on the TV itself (ui.me is -1 there).
        mine = hands[me] || [];
      ui.score('');
      seatStrip(
        ui,
        range(seated).filter((s) => s !== me).map((s) => ({
          name: seats[s],
          count: hands[s].length,
          active: s === p && !ui.ended,
          note: hands[s].length === 1 ? '한 장!' : '',
          warn: hands[s].length === 1,
        })),
        counts,
      );
      const table = zone(ui, 'lc-table');
      const piles = element('div', 'pile-pair');
      table.append(piles);
      ui.why(deckPile(piles, stock.length, '뽑을 더미'), '카드는 아래 “받고 넘기기”로 받아요.');
      const shown = ui.button(piles, text(top), null, 'last-face pile-top shade' + active);
      tag(shown, top);
      shown.dataset.hue = colors[active];
      landing(seen, pile.length + ':' + top + ':' + active, shown, lastBy === me ? 0 : 1);
      ui.why(shown, '버린 더미예요. 손패에서 낼 카드를 고르세요.');
      const rail = element('div', 'lc-call'),
        swatch = element('span', 'lc-swatch shade' + active),
        way = element('span', 'lc-dir', dir === 1 ? '↻ 시계 방향' : '↺ 반대 방향');
      rail.append(swatch, element('b', '', colors[active]), way);
      table.append(rail);
      // The colour, the direction and the attack total bump when a card has just changed them.
      if (call.active !== undefined) {
        if (call.active !== active) ui.fx(swatch, 'pop');
        if (call.dir !== dir) ui.fx(way, 'bump');
      }
      if (debt) {
        const badge = element('span', 'lc-debt', '+' + debt + ' 누적');
        rail.append(badge);
        if (debt > (call.debt || 0)) ui.fx(badge, 'pop');
      }
      Object.assign(call, { active, dir, debt });
      if (lastNote) caption(table, lastNote, 'last-note');
      optionKeys(ui, [
        ['손패', [[5, '5장'], [7, '7장']], size, (v) => {
          size = v;
          remember('lc-hand', v);
          setup();
          opening.dealt = false;
          ui.paint();
        }],
        ['+2 쌓기', onOff, stack, (v) => {
          stack = v;
          remember('lc-stack', v);
          ui.paint();
        }],
      ], !started && own && !ui.ended && !choosing);
      if (choosing) {
        label(ui, own ? '다음 색 고르기' : subject(p) + ' 색을 고르는 중');
        const row = add(ui, element('div', 'row lc-colors'));
        colors.forEach((v, i) => {
          const el = ui.button(
            row,
            v,
            () => {
              active = i;
              choosing = false;
              lastNote = seats[p] + ' · ' + toward[i] + ' 색 변경';
              ui.sfx('chime', { pitch: [0, 3, 5, 7][i], gain: 0.7 });
              ui.paint(next(p));
            },
            'last-face shade' + i,
            h.filter((c) => color(c) === i).length,
          );
          seasonFace(el, v);
          if (own) ready(el);
        });
        const rest = fitHand(hand(ui, 'lc-hand'), mine.length);
        const shownHand = mine.map((c) => {
          const el = tag(ui.button(rest, text(c), null, 'last-face shade' + color(c)), c);
          if (own) deny(ui, el, '먼저 위에서 다음 색을 고르세요.');
          return [c, el];
        });
        newcomers(rest, shownHand);
        waiting(ui, rest, own ? 0 : p);
        return;
      }
      ui.status(
        seats[p] +
          ' · ' +
          colors[active] +
          (dir === 1 ? ' ↻' : ' ↺') +
          (debt ? ' · 누적 ' + debt + '장' : ''),
      );
      const valid = (c) => {
        const k = kind(c);
        return debt ? stack && k === kind(top) : k === 12 || color(c) === active || kind(top) === k;
      };
      const reason = debt
        ? stack
          ? names[kind(top)] + ' 공격 중에는 ' + names[kind(top)] + '만 낼 수 있어요. 아니면 ' + debt + '장 받으세요.'
          : '쌓기 규칙이 꺼져 있어요. ' + debt + '장 받고 넘기세요.'
        : colors[active] + ' 색, ‘' + names[kind(top)] + '’, 색 변경 카드만 낼 수 있어요.';
      let count = 0;
      const ai = own ? null : tray(ui);
      label(
        ui,
        (ui.duo ? seats[me] + ' 손패 ' : '내 손패 ') + mine.length + '장' + (declared && own ? ' · 라스트 카드 선언함' : !own && !ui.ended ? ' · ' + seats[p] + ' 차례' : ''),
      );
      const row = fitHand(hand(ui, 'lc-hand'), mine.length);
      const playCard = (c, i) => () => {
        const k = kind(c);
        const penalty = human(ui, p) && !declared && h.length === 2;
        started = true;
        h.splice(i, 1);
        if (penalty) draw(p, 2);
        stalls = 0;
        declared = false;
        top = c;
        pile.push(c);
        lastBy = p;
        lastNote = seats[p] + ' · ' + text(c) + (penalty ? ' · 선언을 잊어 2장 받음' : '');
        throwSound(k);
        if (penalty) {
          // Forgot to call it: a miss, then the two penalty cards come off the deck.
          ui.sfx('miss', { delay: 0.12, gain: 0.7 });
          ui.seq('cardDraw', 2, { delay: 0.3, step: 0.08 });
          ui.buzz('heavy');
        }
        // An opponent down to one card: a short warning beep after the card lands.
        if ((p || ui.tv) && h.length === 1) ui.sfx('beep', { delay: 0.16, gain: 0.5 });
        if (!h.length) {
          settle(ui, () => ui.victor(p));
          ui.score(seats[p] + ' · 손패 0장');
          return;
        }
        if (k === 12) {
          choosing = true;
          ui.paint();
          return;
        }
        active = color(c);
        if (k === 9) dir = -dir;
        if (k >= 10) debt += k - 8;
        ui.paint(next(p, k === 8 ? 2 : 1));
      };
      if (!own) {
        // The AI's options, in hand order with the original weights.
        h.forEach((c, i) => {
          const k = kind(c),
            ok = valid(c);
          if (ok) count++;
          ui.button(ai, '◆', ok ? playCard(c, i) : null, 'card-back', k === 12 ? -2 : k).dataset.card = c;
        });
        newcomers(row, mine.map((c) => [c, tag(ui.button(row, text(c), null, 'last-face shade' + color(c)), c)]));
        waiting(ui, row, p);
      } else {
        const sorted = h.map((c, i) => [c, i]).sort((a, b) => color(a[0]) - color(b[0]) || kind(a[0]) - kind(b[0]));
        const shownHand = [];
        for (const [c, i] of sorted) {
          const k = kind(c),
            ok = valid(c);
          if (ok) count++;
          const el = tag(
            ui.button(row, text(c), ok ? playCard(c, i) : null, 'last-face shade' + color(c), k === 12 ? -2 : k),
            c,
          );
          if (ok){
            ready(el);
            el.addEventListener('table-preview',({detail})=>{
              detail.message=k===10||k===11?'다음 사람 +'+(debt+k-8)+'장 · 쌓기 '+(stack?'허용':'금지'):names[k];
              if(h.length===2&&!declared)detail.message+=' · 먼저 라스트 카드 선언';
            });
          }
          else deny(ui, el, reason);
          shownHand.push([c, el]);
        }
        newcomers(row, shownHand);
      }
      const bar = actions(ui);
      if (own && h.length === 2 && !declared)
        ui.button(
          bar,
          '라스트 카드 선언',
          () => {
            declared = true;
            ui.sfx('bell');
            ui.buzz('heavy');
            ui.paint();
            ui.fx(ui.board.querySelector('.hand-label'), 'glow');
          },
          'primary last-call',
        );
      if (debt || !count)
        ui.button(
          own ? bar : ai,
          (debt || 1) + '장 받고 넘기기',
          () => {
            const got = draw(p, debt || 1);
            started = true;
            debt = 0;
            declared = false;
            stalls = got ? 0 : stalls + 1;
            lastNote = seats[p] + ' · ' + got + '장 받음';
            // One light pull off the deck per card; an empty deck is only a rap on the table.
            if (got) ui.seq('cardDraw', got, { step: 0.08, gain: got > 1 ? 0.95 : 0.85 });
            else knockPass(ui);
            if (got > 1 && own) ui.buzz('heavy');
            ui.paint(next(p));
            if (stalls >= 4)
              // Nobody can move: the round is a draw (its jingle and haptic come with the result).
              settle(ui, () => ui.finish('교착 · ' + hands.map((h, i) => seats[i] + ' ' + h.length + '장').join(' · '), 'draw'));
          },
          own ? 'primary' : '',
          -10,
        );
    };
  },
  { secret: true },
);

register(
  24,
  '같은 숫자를 한 장 또는 여러 장 냅니다. 직전과 같은 장수로 더 높은 숫자를 내야 합니다. 3이 가장 낮고 2가 가장 높습니다. 먼저 패를 비우면 대부호가 됩니다. 첫 수 전에 3·5판 시리즈(다음 판에 대부호와 대빈민이 카드 2장, 부호와 빈민이 1장 교환), 혁명(같은 숫자 4장이면 강약이 뒤집힘), 8 자르기(8을 내면 그 트릭이 끝나고 다시 선)를 켤 수 있습니다.',
  (ui) => {
    // Two people at one device play heads-up (대부호 and 대빈민); against the computer four sit.
    const seated = tableOf(ui),
      hands = range(seated).map(() => []),
      passed = new Set(),
      titles = seated === 2 ? ['대부호', '대빈민'] : ['대부호', '부호', '빈민', '대빈민'],
      worth = seated === 2 ? [1, 0] : [3, 2, 1, 0];
    // Options before the first card: a series of 3 or 5 rounds with the card exchange, and two rules.
    let series = setting('pres-series', 1, [1, 3, 5]),
      revo = setting('pres-revo', false, [true, false]),
      cut8 = setting('pres-cut8', false, [true, false]);
    let order = [],
      top = null,
      last = 0,
      flipped = false,
      round = 1,
      started = false,
      between = false,
      swapNote = '',
      prev = [];
    const points = range(seated).map(() => 0);
    const strength = (c) => (rank(c) + 10) % 13;
    // Under a revolution the order turns over: 3 is the strongest, 2 the weakest.
    const power = (s) => (flipped ? 12 - s : s);
    let pick = null,
      lastNote = '';
    const seen = {},
      counts = {},
      opening = {};
    function deal() {
      const pile = deck();
      hands.forEach((h) => h.splice(0, h.length, ...pile.splice(0, 13)));
      passed.clear();
      order = [];
      top = null;
      last = 0;
      flipped = false;
      pick = null;
      lastNote = '';
      opening.dealt = false;
    }
    deal();
    // The exchange before a new round: the last places give their strongest cards up, the
    // first places hand back their weakest (2 cards between the extremes, 1 in the middle).
    function exchange() {
      const weakFirst = (h) => h.slice().sort((a, b) => strength(a) - strength(b));
      const give = (from, to, n, best) => {
        const sorted = weakFirst(hands[from]),
          cards = best ? sorted.slice(-n) : sorted.slice(0, n);
        hands[from].splice(0, hands[from].length, ...hands[from].filter((c) => !cards.includes(c)));
        hands[to].push(...cards);
        return cards;
      };
      const [rich, rich2, poor2, poor] = prev;
      const notes = [];
      const pairs = seated === 2 ? [[prev[0], prev[1], 2]] : [[rich, poor, 2], [rich2, poor2, 1]];
      for (const [hi, lo, n] of pairs) {
        const up = give(lo, hi, n, true),
          down = give(hi, lo, n, false);
        if (hi === 0) notes.push('받음 ' + up.map(face).join(' ') + ' · 줌 ' + down.map(face).join(' '));
        if (lo === 0) notes.push('줌 ' + up.map(face).join(' ') + ' · 받음 ' + down.map(face).join(' '));
      }
      // At one device both hands are secret: the note names the rule, not the cards.
      swapNote = '카드 교환 · ' + (ui.duo ? '대빈민의 가장 강한 2장 ↔ 대부호의 가장 약한 2장' + (seated > 2 ? ' · 빈민과 부호는 1장' : '') : notes[0] || 'AI끼리 교환');
    }
    // Hard: hold the 2s (the strongest rank) back, lead low, keep groups whole, and pass rather
    // than break a pair or spend a 2 early. Easy and normal keep the original weights.
    ui.choose((opts, level) => {
      if ((level !== 'hard' && level !== 'hell')) return null;
      const h = hands[ui.turn],
        sizes = new Map();
      h.forEach((c) => sizes.set(strength(c), (sizes.get(strength(c)) || 0) + 1));
      const endgame = sizes.size <= 2;
      let best = null,
        score = -Infinity;
      for (const o of opts) {
        let v;
        if (o.el.dataset.s === undefined) v = top ? (endgame ? -40 : -6) : -99;
        else {
          const s = Number(o.el.dataset.s),
            n = Number(o.el.dataset.n),
            pw = power(s);
          v = 20 - pw * 1.5 + (n === sizes.get(s) ? 6 : -8) + n;
          if (pw >= 11 && !endgame) v -= top ? 18 : 30;
          if (endgame) v += pw;
          if(level==='hell'){
            const danger=hands.some((a,i)=>i!==ui.turn&&a.length>0&&a.length<=2);
            if(n===h.length)v+=200;
            if(n===4)v+=h.reduce((sum,c)=>sum+(strength(c)===s?0:6-power(strength(c))),0);
            if(danger && top)v+=pw*3;
            if(n<sizes.get(s)&&sizes.get(s)===4)v-=12;
          }
        }
        if (v > score) [best, score] = [o, v];
      }
      return best;
    });
    function finishSeries() {
      const rankOf = (s) => prev.indexOf(s);
      const standing = range(seated).sort((a, b) => points[b] - points[a] || rankOf(a) - rankOf(b));
      ui.finish(
        series + '판 합계 · ' + standing.map((v) => seats[v] + ' ' + points[v]).join(' · ') + '점',
        ranking(standing.indexOf(0), seated),
        standing[0],
      );
    }
    // Resume: all hands, the trick on the table, who has passed or gone out, and the series so far.
    ui.save(() => ({
      series,
      revo,
      cut8,
      hands: hands.map((h) => h.slice()),
      passed: [...passed],
      order: order.slice(),
      top: top && { s: top.s, cards: top.cards.slice() },
      last,
      flipped,
      round,
      started,
      between,
      swapNote,
      prev: prev.slice(),
      points: points.slice(),
      pick,
      lastNote,
    }));
    ui.restore((s) => {
      const seat = (v) => isInt(v, 0, seated - 1),
        seatList = (v) => Array.isArray(v) && v.every(seat) && new Set(v).size === v.length;
      need(s && Array.isArray(s.hands) && s.hands.length === seated && s.hands.every((h) => cardList(h)));
      need(cardList(s.hands.flat()));
      need([1, 3, 5].includes(s.series) && isBool(s.revo) && isBool(s.cut8) && isBool(s.flipped));
      need(isBool(s.started) && isBool(s.between) && isText(s.swapNote) && isText(s.lastNote));
      need(seatList(s.passed) && seatList(s.order) && seat(s.last));
      need(seatList(s.prev) && (s.prev.length === 0 || s.prev.length === seated));
      need(isInt(s.round, 1, s.series) && Array.isArray(s.points) && s.points.length === seated && s.points.every((v) => isInt(v, 0, 999)));
      need(s.pick === null || isInt(s.pick, 0, 12));
      need(s.top === null || (s.top && isInt(s.top.s, 0, 12) && cardList(s.top.cards) && s.top.cards.length >= 1 && s.top.cards.length <= 4));
      series = s.series;
      revo = s.revo;
      cut8 = s.cut8;
      s.hands.forEach((h, i) => fillFrom(hands[i], h));
      passed.clear();
      s.passed.forEach((v) => passed.add(v));
      order = s.order.slice();
      top = s.top && { s: s.top.s, cards: s.top.cards.slice() };
      last = s.last;
      flipped = s.flipped;
      round = s.round;
      started = s.started;
      between = s.between;
      swapNote = s.swapNote;
      prev = s.prev.slice();
      fillFrom(points, s.points);
      pick = s.pick;
      lastNote = s.lastNote;
      opening.dealt = true;
    });
    return () => {
      const p = ui.turn,
        h = hands[p],
        me = ui.me,
        own = p === me,
        groups = new Map();
      h.forEach((c) => {
        const s = strength(c);
        groups.set(s, [...(groups.get(s) || []), c]);
      });
      ui.score(
        series > 1
          ? round + '/' + series + '판 · ' + (ui.duo ? range(seated).map((s) => seats[s] + ' ' + points[s]).join(' · ') : '나 ' + points[0]) + '점'
          : '',
      );
      // A finished place (or last round's title in a series) stays on the seat; the crown marks the 대부호.
      const title = (s) => (order.includes(s) ? order.indexOf(s) : between || round > 1 ? prev.indexOf(s) : -1);
      seatStrip(
        ui,
        range(seated).filter((s) => s !== me).map((s) => ({
          name: seats[s],
          count: hands[s].length,
          active: s === p && !ui.ended && !between,
          out: order.includes(s) && !between,
          crown: title(s) === 0,
          note: order.includes(s) ? titles[order.indexOf(s)] : passed.has(s) ? '패스' : title(s) >= 0 ? titles[title(s)] : '',
        })),
        counts,
      );
      const table = zone(ui, 'trick');
      if (between) {
        // Between rounds: the places of this round and the running total, then one key.
        table.append(element('span', 'empty-slot', round + '판 끝'));
        caption(table, prev.map((v, i) => titles[i] + ' ' + seats[v]).join(' · '), 'last-note');
        caption(table, '합계 ' + range(seated).map((s) => seats[s] + ' ' + points[s]).join(' · '), 'last-note');
        ui.status('다음 판에 카드를 교환해요');
        label(ui, round + '/' + series + '판 결과');
        const bar = actions(ui);
        ui.button(bar, round + 1 + '판 시작 · 카드 교환', () => {
          round++;
          deal();
          exchange();
          between = false;
          ui.sfx('riffle');
          // The 대빈민 leads the new round.
          ui.paint(prev[seated - 1]);
        }, 'primary');
        return;
      }
      if (top) {
        const fan = element('div', 'trick-fan');
        table.append(fan);
        top.cards.forEach((c) => card(ui, fan, c));
        landing(seen, top.cards.join(), fan, last === me ? 0 : 1);
        ui.why(fan, '바닥에 놓인 조합이에요. 손패에서 더 높은 조합을 고르세요.');
        caption(table, seats[last] + ' · ' + rankName(top.cards[0]) + ' ' + countName(top.cards.length) + ' 장', 'last-note');
      } else {
        landing(seen, '', table);
        table.append(element('span', 'empty-slot', '새 트릭'));
        if (lastNote) caption(table, lastNote, 'last-note');
        else if (swapNote) caption(table, swapNote, 'last-note');
      }
      if (flipped) caption(table, '혁명 중 · 3이 가장 강해요', 'pres-revo');
      optionKeys(ui, [
        ['판', [[1, '1'], [3, '3'], [5, '5']], series, (v) => {
          series = v;
          remember('pres-series', v);
          ui.paint();
        }],
        ['혁명', onOff, revo, (v) => {
          revo = v;
          remember('pres-revo', v);
          ui.paint();
        }],
        ['8컷', onOff, cut8, (v) => {
          cut8 = v;
          remember('pres-cut8', v);
          ui.paint();
        }],
      ], !started && own && !ui.ended && round === 1);
      function roundOver() {
        order.push(range(seated).find((s) => !order.includes(s)));
        order.forEach((s, i) => (points[s] += worth[i]));
        prev = order.slice();
        if (series === 1)
          return settle(ui, () => {
            ui.finish(order.map((v, i) => i + 1 + '위 ' + seats[v]).join(' · '), ranking(order.indexOf(0), seated), order[0]);
          });
        if (round >= series) return settle(ui, finishSeries);
        between = true;
        swapNote = '';
        ui.sfx('chime', { delay: 0.2 });
        // At one device the results stay with whoever is holding it (no curtain in between).
        ui.paint(ui.duo && !ui.tv ? p : 0);
      }
      // cut: an 8 ended the trick, so the same seat leads again (or the next one still in).
      function advance(cut) {
        if (!h.length && !order.includes(p)) order.push(p);
        if (order.length === seated - 1) return roundOver();
        const inPlay = (s) => !order.includes(s);
        if (cut) {
          let n = p;
          while (!inPlay(n)) n = (n + 1) % seated;
          passed.clear();
          top = null;
          lastNote = seats[p] + ' · 8 자르기 · ' + seats[n] + '부터 새 트릭';
          ui.sfx('slide', { delay: 0.14, gain: 0.8 });
          return ui.paint(n);
        }
        let n = (p + 1) % seated;
        while (order.includes(n) || passed.has(n)) {
          n = (n + 1) % seated;
          if (n === last) break;
        }
        if (n === last || range(seated).every((s) => s === last || passed.has(s) || order.includes(s))) {
          n = last;
          while (order.includes(n)) n = (n + 1) % seated;
          passed.clear();
          top = null;
          lastNote = '모두 패스 · ' + seats[n] + '부터 새 트릭';
          // The trick is swept off the table.
          ui.sfx('slide', { delay: 0.14, gain: 0.8 });
        }
        ui.paint(n);
      }
      const play = (s, cards, count) => () => {
        const send = cards.slice(0, count);
        started = true;
        swapNote = '';
        top = { s, cards: send };
        last = p;
        pick = null;
        hands[p].splice(0, h.length, ...h.filter((c) => !send.includes(c)));
        // Several cards land as a quick rising run; the strongest rank lands heavier.
        const strong = power(s) === 12;
        if (count > 1) ui.seq('slap', count, { step: 0.05, rise: 2, gain: strong ? 1.15 : 0.95, pitch: strong ? -3 : 0 });
        else ui.sfx(strong ? 'cardAttack' : 'slap', { gain: 0.95 });
        if (count > 2 || strong) ui.buzz('heavy');
        if (revo && count === 4) {
          // Revolution: the order of strength turns over until the next one.
          flipped = !flipped;
          lastNote = seats[p] + ' · 혁명!';
          ui.sfx('bell', { delay: 0.25 });
          ui.buzz('heavy');
        }
        // Out of cards: a crown for the first to finish, a chime for the others.
        if (!hands[p].length) ui.sfx(order.length ? 'chime' : 'crown', { delay: 0.05 * count + 0.12 });
        advance(cut8 && rank(send[0]) === 8);
      };
      const pass = () => {
        passed.add(p);
        started = true;
        pick = null;
        knockPass(ui);
        advance(false);
      };
      const sorted = [...groups].sort((a, b) => a[0] - b[0]);
      const legal = (s, cards) =>
        range(cards.length)
          .map((k) => k + 1)
          .filter((count) => !(top && (count !== top.cards.length || power(s) <= power(top.s))));
      if (!own) {
        ui.status(subject(p) + ' 낼 조합을 고르는 중');
        // The AI's options, in the original order and weights.
        const ai = tray(ui);
        for (const [s, cards] of sorted)
          for (const count of legal(s, cards)) {
            const el = ui.button(ai, '◆ ×' + count, play(s, cards, count), 'playing-card', count * 20 - power(s));
            el.dataset.s = s;
            el.dataset.n = count;
          }
        if (top) ui.button(ai, '패스', pass, '', -20);
        const held = hands[me] || [];
        label(ui, handName(ui) + ' ' + held.length + '장' + (ui.ended ? '' : ' · ' + seats[p] + ' 차례'));
        const row = hand(ui, 'pres-hand');
        const mine = new Map();
        held.forEach((c) => mine.set(strength(c), [...(mine.get(strength(c)) || []), c]));
        for (const [, cards] of [...mine].sort((a, b) => a[0] - b[0])) group(row, cards, null);
        fitHand(row, width(mine));
        dealIn(ui, opening, row.children, held.length);
        waiting(ui, row, p);
        actions(ui);
        return;
      }
      if (pick !== null && !(groups.has(pick) && legal(pick, groups.get(pick)).length > 1)) pick = null;
      ui.status(
        top
          ? rankName(top.cards[0]) + '보다 ' + (flipped ? '약한 ' : '높은 ') + countName(top.cards.length) + ' 장을 내거나 패스'
          : '새 트릭 · 같은 숫자면 여러 장도 돼요',
      );
      label(ui, (prev.length && !order.includes(me) ? titles[prev.indexOf(me)] + ' · ' : '') + handName(ui) + ' ' + h.length + '장 · 숫자별로 묶음');
      const row = fitHand(hand(ui, 'pres-hand'), width(groups));
      let any = false;
      for (const [s, cards] of sorted) {
        const counts = legal(s, cards);
        if (!counts.length) {
          const el = group(row, cards, null);
          deny(
            ui,
            el,
            top && cards.length < top.cards.length
              ? '지금은 같은 숫자 ' + countName(top.cards.length) + ' 장이 필요해요.'
              : flipped
                ? '혁명 중이에요. ' + rankName(top.cards[0]) + '보다 약한 숫자만 낼 수 있어요. 3이 가장 강해요.'
                : rankName(top.cards[0]) + '보다 높은 숫자만 낼 수 있어요. 3이 가장 낮고 2가 가장 높아요.',
          );
          continue;
        }
        any = true;
        const el =
          counts.length === 1
            ? group(row, cards, play(s, cards, counts[0]), counts[0])
            : group(row, cards, () => {
                pick = pick === s ? null : s;
                // Picking a rank up is a selection, even though the count buttons appear with it.
                ui.sfx(pick === null ? 'untick' : 'tick');
                ui.buzz('tap');
                ui.paint();
              });
        ready(el);
        if (pick === s) el.classList.add('selected');
      }
      const bar = actions(ui);
      if (pick !== null) {
        const cards = groups.get(pick);
        for (const count of legal(pick, cards))
          ui.button(bar, rankName(cards[0])+' ×'+count+' · 남음 '+(h.length-count), play(pick, cards, count), 'primary count-pick', count * 20 - pick);
      } else if (any && !top) caption(bar, '여러 장인 숫자는 누른 뒤 장수를 고르세요.', 'hint');
      if (top) ui.button(bar, any ? '패스' : '낼 수 있는 조합이 없어요 · 패스', pass, any ? '' : 'primary', -20);
      dealIn(ui, opening, row.children, h.length);
      // One button per rank: the cards of that rank fanned, the badge says how many will be played.
      function group(parent, cards, act, count) {
        const el = ui.button(
          parent,
          face(cards[0]) + ' ×' + cards.length,
          act,
          'playing-card pres-group',
          0,
          rankName(cards[0]) + ' ' + cards.length + '장' + (count ? ', ' + count + '장 내기' : ''),
        );
        if (typeof window.card === 'function') {
          el.classList.add('illustrated');
          el.innerHTML = cards.map((c) => window.card(c)).join('');
        }
        if(act){
          el.dataset.s=strength(cards[0]);
          el.dataset.n=count??cards.length;
        }
        el.style.setProperty('--fan', cards.length);
        // A badge only where it tells something: several cards, or a choice of how many.
        if (count && (count > 1 || cards.length > 1)) el.dataset.count = count + '장';
        else if (!count && act) el.dataset.count = '1~' + cards.length + '장';
        return el;
      }
      // A rank group is one card wide plus a strip for each card fanned behind it.
      function width(map) {
        return [...map.values()].reduce((sum, cards) => sum + 1 + 0.38 * (cards.length - 1), 0);
      }
    };
  },
  { secret: true },
);
register(
  25,
  '시작할 때 네 장의 7을 펼칩니다. 무늬마다 7을 중심으로 작은 숫자는 왼쪽, 큰 숫자는 오른쪽에 이어 냅니다. 낼 수 있는 패가 없으면 차례를 넘깁니다. 먼저 손을 비우세요. 첫 수 전에 패스 3회 제한을 켜면 언제든 패스할 수 있지만 네 번째 패스에서 탈락하고, 탈락한 사람의 패는 제자리에 깔립니다.',
  (ui) => {
    // Start all lanes before distributing the remaining 48 cards equally.
    const seated = tableOf(ui),
      cards = deck().filter(c=>rank(c)!==7),
      hands = range(seated).map(() => cards.splice(0, 48 / seated)),
      // The ranks laid on each suit's lane (a set, so an eliminated hand can leave gaps).
      placed = range(4).map(() => new Set([7])),
      passes = [0, 0, 0, 0],
      out = new Set();
    let lastCard = null,
      lastBy = 0,
      lastNote = '',
      limit = setting('sevens-pass', 0, [0, 3]),
      started = false;
    const names = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const counts = {},
      opening = {};
    // A card goes on its lane as the 7, or next to a laid card on the side away from the 7.
    const fits = (r, s) => !placed[s].has(r) && (r === 7 || (r < 7 && placed[s].has(r + 1)) || (r > 7 && placed[s].has(r - 1)));
    const ends = (s) => range(13).map((k) => k + 1).filter((r) => fits(r, s));
    const following = (p) => {
      let n = (p + 1) % seated;
      while (out.has(n) && n !== p) n = (n + 1) % seated;
      return n;
    };
    // Resume: every hand, the ranks laid on each lane (sets kept as lists), passes and who is out.
    ui.save(() => ({
      hands: hands.map((h) => h.slice()),
      placed: placed.map((set) => [...set]),
      passes: passes.slice(),
      out: [...out],
      lastCard,
      lastBy,
      lastNote,
      limit,
      started,
    }));
    ui.restore((s) => {
      need(s && Array.isArray(s.hands) && s.hands.length === seated && s.hands.every((h) => cardList(h)));
      need(Array.isArray(s.placed) && s.placed.length === 4 && s.placed.every((l) => Array.isArray(l) && l.every((r) => isInt(r, 1, 13)) && new Set(l).size === l.length));
      need(wholeDeck([...s.hands.flat(), ...s.placed.flatMap((l, k) => l.map((r) => k * 13 + r - 1))]));
      need(Array.isArray(s.passes) && s.passes.length === 4 && s.passes.every((v) => isInt(v, 0, 999)));
      need(Array.isArray(s.out) && s.out.every((v) => isInt(v, 0, seated - 1)));
      need((s.lastCard === null || isInt(s.lastCard, 0, 51)) && isInt(s.lastBy, 0, seated - 1) && isText(s.lastNote));
      need([0, 3].includes(s.limit) && isBool(s.started));
      s.hands.forEach((h, i) => fillFrom(hands[i], h));
      s.placed.forEach((l, k) => {
        placed[k].clear();
        l.forEach((r) => placed[k].add(r));
      });
      fillFrom(passes, s.passes);
      out.clear();
      s.out.forEach((v) => out.add(v));
      lastCard = s.lastCard;
      lastBy = s.lastBy;
      lastNote = s.lastNote;
      limit = s.limit;
      started = s.started;
      opening.dealt = true;
    });
    return () => {
      const p = ui.turn,
        h = hands[p],
        me = ui.me,
        own = p === me;
      ui.score(
        !limit ? '' : ui.duo ? '패스 ' + range(seated).map((s) => seats[s] + ' ' + passes[s] + '/' + limit).join(' · ') : '남은 패스 '+Math.max(0,limit-passes[0])+'회',
      );
      seatStrip(
        ui,
        range(seated).filter((s) => s !== me).map((s) => ({
          name: seats[s],
          count: hands[s].length,
          active: s === p && !ui.ended,
          out: out.has(s),
          note: out.has(s) ? '탈락' : limit ? '패스 ' + passes[s] + '/' + limit : '',
          warn: limit && passes[s] >= limit && !out.has(s),
        })),
        counts,
      );
      const table = zone(ui, 'sevens-table');
      const field = element('div', 'tiles suit-lanes');
      field.style.setProperty('--cols', 4);
      table.append(field);
      placed.forEach((set, s) => {
        const lane = document.createElement('div');
        lane.className = 'suit-lane';
        field.append(lane);
        const stack = element('div', 'lane-cards');
        lane.append(stack);
        const laid = [...set].sort((a, b) => a - b),
          lo = laid[0],
          hi = laid.at(-1);
        const row = element('div', 'sevens-run');
        row.setAttribute('aria-label', suits[s] + ' ' + (!laid.length ? '아직 비어 있음' : names[lo - 1] + '부터 ' + names[hi - 1] + '까지'));
        if (!laid.length) row.append(element('span', 'run-empty', suits[s] + ' 7'));
        else
          for (const r of laid) {
            const id = s * 13 + r - 1;
            const exposed = element('span', 'run-card' + (s % 2 ? ' red' : '') + (id === lastCard ? ' recent' : ''), names[r - 1]);
            if (id === lastCard) exposed.style.setProperty('--land-y', lastBy !== me ? '-18px' : '22px');
            exposed.dataset.suit = suits[s];
            exposed.style.setProperty('--r', r);
            row.append(exposed);
          }
        stack.append(row);
        lane.append(element('span', 'lane-range', !laid.length ? '7부터' : names[lo - 1] + '–' + names[hi - 1]));
        // What this lane takes next, under the range (hidden on short landscape tables).
        const next = laid.length ? ends(s) : [];
        if (next.length)
          lane.lastChild.append(
            element('small', 'lane-next', next.map((r) => (r < 7 ? '◂' + names[r - 1] : names[r - 1] + '▸')).join(' ')),
          );
      });
      if (lastNote) caption(table, lastNote, 'last-note');
      const opt = optionKeys(ui, [['패스 제한', [[0, '없음'], [3, '3회']], limit, (v) => {
        limit = v;
        remember('sevens-pass', v);
        ui.paint();
      }]], !started && own && !ui.ended);
      const row = own ? hand(ui, 'sevens-hand') : null;
      let count = 0;
      const playCard = (c, i, r, s) => () => {
        placed[s].add(r);
        started = true;
        h.splice(i, 1);
        lastCard = c;
        lastBy = p;
        lastNote = seats[p] + ' · ' + face(c);
        // A 7 opens a lane with a heavier card; reaching the A or the K closes that end with a
        // ting, and a lane run from A to K rings out as a completed line.
        ui.sfx('slap', { gain: 0.85, pitch: r === 7 ? -3 : 0 });
        if (placed[s].size === 13) ui.sfx('line', { delay: 0.1 });
        else if (r === 1 || r === 13) ui.sfx('tink', { delay: 0.07, gain: 0.55 });
        ui.paint(following(p));
        if (!h.length) settle(ui, () => ui.victor(p));
      };
      // A pass; with the limit on, the pass past the limit puts the seat out and lays its hand down.
      const pass = () => {
        started = true;
        passes[p]++;
        if (limit && passes[p] > limit) {
          out.add(p);
          for (const c of h.splice(0)) placed[suit(c)].add(rank(c));
          lastNote = seats[p] + ' · 패스 ' + passes[p] + '번 · 탈락';
          ui.sfx('miss', { gain: 0.7 });
          // At one device the other person is the last one in and wins.
          if (seated === 2) return settle(ui, () => ui.victor(1 - p));
          if (!p && !ui.tv) return settle(ui, () => ui.finish('패스 ' + passes[p] + '번 · 탈락', 'loss'));
          const last = range(seated).filter((s) => !out.has(s));
          if (last.length === 1) return settle(ui, () => ui.victor(last[0]));
        } else {
          lastNote = seats[p] + ' · 패스' + (limit ? ' ' + passes[p] + '/' + limit : '');
          knockPass(ui);
        }
        ui.paint(following(p));
      };
      const entries = h.map((c, i) => [c, i]);
      if (own) entries.sort((a, b) => suit(a[0]) - suit(b[0]) || rank(a[0]) - rank(b[0]));
      const ai = own ? null : tray(ui);
      for (const [c, i] of entries) {
        const r = rank(c),
          s = suit(c),
          legal = fits(r, s);
        if (legal) count++;
        const nextRank=r+(r<7?-1:1);
        const extendsOwn=h.some(other=>suit(other)===s&&rank(other)===nextRank);
        const advanced=['hard','hell'].includes(ui.level);
        const weight=Math.abs(r-7)+(advanced&&extendsOwn?5:0)
          -(ui.level==='hell'&&!extendsOwn&&Math.abs(r-7)===1?3:0);
        const el = card(ui, ai || row, c, legal ? playCard(c, i, r, s) : null, weight, !own);
        if (!own) continue;
        if (legal) ready(el);
        else
          deny(
            ui,
            el,
            !placed[s].size
              ? suits[s] + ' 줄은 7이 먼저 나와야 해요.'
              : suits[s] + ' 줄에는 ' + ends(s).map((v) => names[v - 1]).join(' 또는 ') + '만 이을 수 있어요.',
          );
      }
      if (!own) {
        ui.status(subject(p) + ' 고르는 중');
        if (!count || (limit && passes[p]<limit && ui.level==='hell' && h.length>3)) ui.button(ai, '패스', pass, '', -1);
        const held = hands[me] || [];
        label(ui, handName(ui) + ' ' + held.length + '장' + (ui.ended ? '' : ' · ' + seats[p] + ' 차례'));
        const mine = fitHand(hand(ui, 'sevens-hand'), held.length);
        held
          .slice()
          .sort((a, b) => suit(a) - suit(b) || rank(a) - rank(b))
          .forEach((c) => card(ui, mine, c));
        dealIn(ui, opening, mine.children);
        waiting(ui, mine, p);
        actions(ui);
        return;
      }
      fitHand(row, h.length);
      dealIn(ui, opening, row.children);
      ui.status(count ? '빛나는 카드를 이어 내세요' : '낼 카드가 없어요 · 패스하세요');
      opt.after(element('h2', 'section-label hand-label', handName(ui) + ' ' + h.length + '장'));
      const bar = actions(ui);
      // With the limit on a pass is a choice at any time; the last allowed one is marked.
      if (!count || limit)
        ui.button(
          bar,
          limit ? (passes[p] >= limit ? '패스 · 탈락' : '패스 ' + (passes[p] + 1) + '/' + limit) : '패스',
          pass,
          count ? (passes[p] >= limit ? 'danger-pass' : '') : 'primary',
          -50,
        );
    };
  },
  { secret: true },
);
register(
  26,
  '가운데 두 장 중 하나와 숫자가 하나 차이 나는 카드를 먼저 내세요. A와 K도 이어집니다. 어느 쪽도 낼 수 없으면 가운데 카드를 바꿉니다. 카드를 위로 밀면 가까운 더미에 바로 냅니다. 난이도에 따라 상대가 빨라지고, 판 후반에는 더 빨라집니다.',
  (ui) => {
    const cards = deck(),
      stocks = [cards.splice(0, 21), cards.splice(0, 21)],
      h = stocks.map((s) => s.splice(0, 4)),
      center = [cards.pop(), cards.pop()];
    const can = (c, t) => [1, 12].includes(Math.abs(rank(c) - rank(t)));
    function options(p) {
      return h[p].flatMap((c, i) => center.flatMap((t, j) => (can(c, t) ? [{ i, j }] : [])));
    }
    // The opponent's reaction time by difficulty; it speeds up as its own cards run out.
    const pace = { easy: 1600, normal: 1050, hard: 650, hell: 455.0 }[ui.level] || 1050;
    const delay = () => Math.round(pace * (0.7 + 0.3 * Math.min(1, (h[1].length + stocks[1].length) / 16)));
    // 같은 기기 2인: a face-to-face table. 2P's hand lies at the top, turned towards 2P, both
    // hands take taps at once, and no computer side plays on a timer.
    const duo = ui.duo,
      hands = duo ? [1, 0] : [0];
    const by = [-1, -1],
      seen = [{}, {}],
      opening = {};
    let rush = 0,
      best = 0,
      lastPut = -1e9,
      swapped = false,
      // Per seat: the card just drawn into the hand, the card picked up (fits both piles) or
      // being pressed; if the other side takes the pile it was meant for, it says so (한발 늦음).
      refill = [null, null],
      pick = [null, null],
      aim = [null, null],
      late = [null, null],
      // The seat that picked a card up last: a tap on a pile plays that seat's card.
      picker = 0;
    function put(p, i, j) {
      const card = h[p][i],
        q = 1 - p;
      const mine = [pick[q], aim[q]].find((c) => c !== null && h[q].includes(c));
      if (mine !== undefined && can(mine, center[j]) && !can(mine, card)) late[q] = mine;
      center[j] = h[p].splice(i, 1)[0];
      pick[p] = null;
      aim[p] = null;
      const drew = stocks[p].length > 0;
      if (drew) {
        h[p].push(stocks[p].pop());
        refill[p] = h[p].at(-1);
      }
      by[j] = p;
      // The speed rush: cards slapped down in quick succession climb in pitch.
      const now = performance.now();
      rush = now - lastPut < 1600 ? Math.min(rush + 1, 7) : 0;
      if (!p) best = Math.max(best, rush + 1);
      lastPut = now;
      const quiet = p && !duo;
      ui.sfx('slap', { gain: quiet ? 0.7 : 1, pitch: rush });
      if (drew) ui.sfx('cardDraw', { delay: 0.1, gain: quiet ? 0.35 : 0.5 });
      if (late[0] !== null || late[1] !== null) ui.sfx('miss', { delay: 0.12, gain: 0.55 });
      ui.paint();
      if (!h[p].length) {
        settle(ui, () => ui.victor(p));
        if (best > 1) ui.record('최고 연속 내기', best, { text: best + '장' });
      }
      // A swiped card and the opponent's timed cards are played outside ui.button, so the paint
      // alone would not keep them: write the position once this game has a move of mine in it.
      else if (ui.inProgress || !p || duo) ui.save();
    }
    // Swipe a hand card towards the middle: it goes onto the pile nearer the finger (the other if
    // only that fits). 2P's hand is turned over, so its swipe runs down the screen. Each seat keeps
    // its own finger here, outside the painted rows: a card the other person plays repaints the
    // table, and a swipe under way carries on onto the new row.
    const swipes = [null, null],
      swiped = [null, null];
    const held = (s, c) => ui.board.querySelector('.speed-hand[data-seat="' + s + '"] [data-card="' + c + '"]');
    const seatOf = (id) => swipes.findIndex((t) => t && t.id === id);
    ui.board.addEventListener(
      'pointermove',
      (e) => {
        const s = seatOf(e.pointerId);
        if (s < 0) return;
        const t = swipes[s],
          el = held(s, t.c);
        // The card's own frame turns with its hand, so 'up' is towards the middle for both.
        const dy = (e.clientY - t.y) * t.sign;
        if (el) el.style.translate = dy < -4 ? '0 ' + Math.max(dy, -40) + 'px' : '';
      },
      { signal: ui.signal },
    );
    const end = (e) => {
      const s = seatOf(e.pointerId);
      if (s < 0) return;
      const t = swipes[s];
      swipes[s] = null;
      const el = held(s, t.c);
      if (el) el.style.translate = '';
      const dx = e.clientX - t.x,
        dy = (e.clientY - t.y) * t.sign;
      if (e.type !== 'pointerup' || dy > -24 || Math.abs(dy) < Math.abs(dx)) {
        if (e.type !== 'pointerup') aim[s] = null;
        return;
      }
      swiped[s] = { t: performance.now(), x: e.clientX, y: e.clientY };
      aim[s] = null;
      const i = h[s].indexOf(t.c);
      if (i < 0 || ui.ended) return;
      const near = [...ui.board.querySelectorAll('.speed-pile')]
        .map((p, j) => [j, Math.abs(p.getBoundingClientRect().left + p.offsetWidth / 2 - e.clientX)])
        .sort((a, b) => a[1] - b[1])
        .map(([j]) => j)
        .filter((j) => can(t.c, center[j]));
      if (!near.length) return ui.reject('이 카드는 가운데 어느 더미에도 이어지지 않아요.', el || undefined);
      put(s, i, near[0]);
    };
    for (const type of ['pointerup', 'pointercancel']) ui.board.addEventListener(type, end, { signal: ui.signal });
    // The tap where a swipe let go (on a card or a pile) is not a second play; the other
    // person's taps elsewhere still count.
    ui.board.addEventListener(
      'click',
      (e) => {
        const now = performance.now();
        if (swiped.some((w) => w && now - w.t < 400 && Math.hypot(e.clientX - w.x, e.clientY - w.y) < 40)) {
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      },
      { signal: ui.signal, capture: true },
    );
    // A TV table (ww-live.mjs): every seat's hand lies on its own phone; the TV shows the two piles and what each
    // player has left. look(s) is seat s's picture, its choices numbered: a hand card by its number, a pile 100 + j,
    // the swap key 200. play(s, n) is that seat's tap; both seats may play at once.
    const live = ui.live;
    if (live) {
      const lift = (s) => {
        for (const el of ui.board.querySelectorAll('.speed-hand[data-seat="' + s + '"] .piece'))
          el.classList.toggle('selected', Number(el.dataset.card) === pick[s] && pick[s] !== null);
      };
      live.look = (s) => {
        const row = ui.board.querySelector('.speed-hand[data-seat="' + s + '"]'), table = ui.board.querySelector('.speed-table');
        if (!row || !table) return '';
        const piles = table.cloneNode(true), title = row.previousElementSibling.cloneNode(true), mine = row.cloneNode(true);
        title.textContent = '내 손패 · 더미 ' + stocks[s].length + '장 남음';
        piles.querySelectorAll('.speed-pile > .piece').forEach((el, j) => {
          el.dataset.tv = 100 + j;
          el.classList.toggle('target', pick[s] !== null && can(pick[s], center[j]));
        });
        for (const el of mine.querySelectorAll('.piece')) if (el.classList.contains('movable')) el.dataset.tv = el.dataset.card;
        const swap = ui.board.querySelector('[data-swap]')?.closest('.card-actions')?.cloneNode(true);
        if (swap) swap.querySelector('[data-swap]').dataset.tv = 200;
        for (const el of [piles, mine]) for (const x of el.querySelectorAll('[class]')) x.classList.remove('land', 'flip', 'slide', 'shake', 'arrive');
        return [piles, title, mine, swap].map((el) => el?.outerHTML || '').join('');
      };
      live.play = (s, n) => {
        if (ui.ended) return;
        if (n === 200) return ui.board.querySelector('[data-swap]')?.click();
        if (n >= 100) {
          const j = n - 100, chosen = pick[s] ?? (() => { const fits = h[s].filter((c) => can(c, center[j])); return fits.length === 1 ? fits[0] : null; })();
          if (center[j] !== undefined && chosen !== null && can(chosen, center[j])) put(s, h[s].indexOf(chosen), j);
          return;
        }
        const i = h[s].indexOf(n), fits = i < 0 ? [] : [0, 1].filter((j) => can(n, center[j]));
        if (fits.length === 1) return put(s, i, fits[0]);
        if (fits.length) {
          pick[s] = pick[s] === n ? null : n;
          picker = s;
          lift(s);
        }
      };
    }
    function track(row, piles, s) {
      row.dataset.seat = s;
      row.addEventListener('pointerdown', (e) => {
        const el = e.target.closest('.piece');
        if (!el || (!duo && !e.isPrimary) || swipes[s] || ui.ended) return;
        const c = Number(el.dataset.card);
        swipes[s] = { c, id: e.pointerId, x: e.clientX, y: e.clientY, sign: duo && s === 1 ? -1 : 1 };
        aim[s] = c;
      });
    }
    // Resume: both hands and draw piles, the middle deck and the two centre cards. A real-time
    // table cannot keep a finger mid-swipe or a pending AI reaction: after a reload the table
    // stands at the saved position and the opponent starts its reaction time over.
    ui.save(() => ({
      cards: cards.slice(),
      stocks: stocks.map((s) => s.slice()),
      h: h.map((s) => s.slice()),
      center: center.slice(),
      by: by.slice(),
      best,
      picker,
    }));
    ui.restore((s) => {
      const pair = (v, ok) => Array.isArray(v) && v.length === 2 && v.every(ok);
      need(s && cardList(s.cards) && pair(s.stocks, (v) => cardList(v)) && pair(s.h, (v) => cardList(v) && v.length <= 4));
      need(pair(s.center, (c) => isInt(c, 0, 51)) && pair(s.by, (v) => isInt(v, -1, 1)));
      need(cardList([...s.cards, ...s.stocks.flat(), ...s.h.flat(), ...s.center]));
      need(isInt(s.best, 0, 99) && isInt(s.picker, 0, 1));
      // A finished hand would have ended the game; it is not a position to resume.
      need(s.h[0].length > 0 && s.h[1].length > 0);
      fillFrom(cards, s.cards);
      s.stocks.forEach((v, i) => fillFrom(stocks[i], v));
      s.h.forEach((v, i) => fillFrom(h[i], v));
      fillFrom(center, s.center);
      fillFrom(by, s.by);
      best = s.best;
      picker = s.picker;
      opening.dealt = true;
    });
    return () => {
      ui.score('');
      const opp = options(1),
        me = options(0),
        moves = [me, opp];
      for (const s of [0, 1]) if (pick[s] !== null && !moves[s].some(({ i }) => h[s][i] === pick[s])) pick[s] = null;
      // The note line is always there, so the piles never move when the AI starts aiming.
      if (live)
        seatStrip(ui, [0, 1].map((s) => ({
          name: seats[s],
          count: h[s].length + stocks[s].length,
          active: !!moves[s].length && !ui.ended,
          note: ui.ended ? '판 끝' : moves[s].length ? '낼 수 있음' : '낼 카드 없음',
        })));
      else if (!duo)
        seatStrip(ui, [
          {
            name: seats[1],
            count: h[1].length + stocks[1].length,
            active: !!opp.length && !ui.ended,
            note: ui.ended ? '판 끝' : opp.length ? '노리는 중' : '낼 카드 없음',
          },
        ]);
      // 2P's side of a face-to-face table: its label and hand, turned to face 2P.
      const rival = duo && !live ? add(ui, element('div', 'speed-rival')) : null;
      const table = zone(ui, 'speed-table');
      const piles = center.map((t, j) => {
        const slot = element('div', 'speed-pile');
        table.append(slot);
        const el = card(ui, slot, t, () => {
          const order = [picker, 1 - picker];
          const s = order.find((v) => pick[v] !== null);
          if (s !== undefined) {
            const i = h[s].indexOf(pick[s]);
            picker = s;
            if (can(pick[s], center[j])) return put(s, i, j);
            return ui.reject('고른 카드는 이 더미에 이어지지 않아요.', el);
          }
          const fits = hands.flatMap((v) => h[v].filter((c) => can(c, center[j])).map((c) => [v, c]));
          if (fits.length === 1) return put(fits[0][0], h[fits[0][0]].indexOf(fits[0][1]), j);
          ui.reject(fits.length ? '어느 카드를 낼지 먼저 손패에서 고르세요.' : '이 더미에 이어질 카드가 ' + (duo ? '어느 손패에도' : '손패에') + ' 없어요.', el);
        });
        el.classList.add('pile-top');
        if (pick.some((c) => c !== null && can(c, t))) el.classList.add('target');
        // Fresh centre cards flip over; a played card lands from the side that played it.
        if (swapped) {
          seen[j].key = t;
          ui.fx(el, 'flip', { delay: j * 80 });
        } else landing(seen[j], t, el, by[j] < 0 ? undefined : by[j]);
        caption(slot, by[j] < 0 ? '가운데 ' + (j + 1) : subject(by[j]) + ' 냄', 'last-note');
        return el;
      });
      swapped = false;
      const missed = [];
      const status = (s, text) => ui.status(duo ? seats[s] + ' · ' + text : text);
      function showHand(s, parent) {
        const left = stocks[s].length;
        parent.append(element('h2', 'section-label hand-label', (duo ? seats[s] + ' 손패' : '내 손패') + ' · 더미 ' + left + '장 남음'));
        const row = fitHand(element('div', 'row hand speed-hand' + (parent === ui.board ? '' : ' speed-top')), h[s].length);
        parent.append(row);
        h[s].forEach((c, i) => {
          const fits = center.flatMap((t, j) => (can(c, t) ? [j] : []));
          const mark = (el) => {
            if (c === refill[s]) arrive([el]);
            el.dataset.card = c;
            if(fits.length)el.addEventListener('table-preview',({detail})=>{
              detail.message=fits.map(j=>(j?'오른쪽 ':'왼쪽 ')+rankName(center[j])+' → '+rankName(c)).join(' · ');
            });
            if (c === late[s]) missed.push([s, el]);
            return el;
          };
          if (!fits.length) {
            deny(
              ui,
              mark(card(ui, row, c)),
              '가운데 카드(' + rankName(center[0]) + '·' + rankName(center[1]) + ')보다 1 크거나 작은 숫자만 낼 수 있어요.',
            );
            return;
          }
          const el = mark(card(ui, row, c, () => {
            if (fits.length === 1) return put(s, i, fits[0]);
            // Fits both piles: pick it up, then tap the pile (or swipe it up).
            pick[s] = pick[s] === c ? null : c;
            picker = s;
            row.querySelectorAll('.selected').forEach((b) => b.classList.remove('selected'));
            if (pick[s] !== null) el.classList.add('selected');
            piles.forEach((b) => b.classList.toggle('target', pick.some((v) => v !== null)));
            status(s, pick[s] !== null ? face(c) + ' · 놓을 더미를 누르세요' : duo ? '다시 골라 보세요' : '내 차례');
          }));
          if (pick[s] === c) el.classList.add('selected');
          ready(el);
        });
        track(row, piles, s);
        refill[s] = null;
        return row;
      }
      const rows = [];
      if (rival) rows.push(showHand(1, rival));
      else if (duo) rows.push(showHand(1, ui.board));
      rows.push(showHand(0, ui.board));
      dealIn(ui, opening, rows.flatMap((row) => [...row.children]));
      const bar = actions(ui);
      if (!opp.length && !me.length)
        ui.button(
          bar,
          '가운데 두 장 교체',
          () => {
            if (cards.length < 2) {
              const pool = range(52).filter(
                (c) => ![...h.flat(), ...stocks.flat(), ...center].includes(c),
              );
              cards.splice(0, cards.length, ...shuffle(pool));
            }
            if (cards.length >= 2) {
              center[0] = cards.pop();
              center[1] = cards.pop();
            } else center.reverse();
            by[0] = by[1] = -1;
            // Two fresh cards turned over from the middle deck, one after the other.
            ui.seq('flick', 2, { step: 0.08 });
            swapped = true;
            rush = 0;
            ui.paint();
          },
          'primary',
        ).dataset.swap = '';
      if (duo)
        ui.status(
          me.length && opp.length
            ? '먼저 내는 사람이 가져가요 · 손패를 먼저 비우면 승리'
            : me.length || opp.length
              ? seats[me.length ? 1 : 0] + ' 낼 카드 없음 · ' + seats[me.length ? 0 : 1] + '만 낼 수 있어요'
              : '둘 다 막혔어요 · 가운데 카드를 바꾸세요',
        );
      else
        ui.status(
          me.length ? '빛나는 카드를 가운데 더미에 내세요' : opp.length ? '낼 카드가 없어요 · 상대가 먼저 냅니다' : '둘 다 막혔어요 · 가운데 카드를 바꾸세요',
        );
      for (const [s, el] of missed) {
        // The other side got there first: the card that was aiming shakes and the rail says so.
        ui.fx(el, 'shake');
        ui.status('한발 늦음 · ' + subject(1 - s) + ' 먼저 냈어요');
        el.classList.add('late');
      }
      late = [null, null];
      if (opp.length && !ui.ended && !duo) {
        const o = opp[random(opp.length)];
        ui.later(() => put(1, o.i, o.j), delay());
      }
      live?.changed();
    };
  },
);
register(
  27,
  '같은 숫자의 카드 두 장을 찾으면 한 쌍을 얻고 한 번 더 뒤집습니다. 가장 많은 쌍을 모으세요. 첫 장을 뒤집기 전에 카드 수(12·20·30장)와 혼자 하기(최소 뒤집기 기록)를 고를 수 있습니다. 상대의 기억력은 난이도에 따라 다릅니다.',
  (ui) => {
    let size = setting('memory-size', 20, [12, 20, 30]),
      // Two people at one device play each other: no solo record then.
      solo = !ui.duo && setting('memory-solo', false, [true, false]),
      cards = [],
      started = false,
      flips = 0;
    const open = new Set(),
      memory = new Map(),
      points = [0, 0];
    // The opponent forgets each remembered card with this chance at every turn; hell never forgets.
    const forget = { easy: 0.4, normal: 0.2, hard: 0.08, hell: 0 }[ui.level] ?? 0.2;
    function setup() {
      cards = shuffle(range(size / 2).flatMap((i) => [i, i + 13]));
      open.clear();
      memory.clear();
    }
    setup();
    let picks = [],
      note = '',
      streak = 0;
    const memo = {},
      opening = {};
    const cellAt = (i) => ui.board.querySelector('.memory-grid')?.children[i];
    // The two turned cards are checked a moment after the second one shows.
    function check(p) {
      const ok = rank(cards[picks[0]]) === rank(cards[picks[1]]);
      const pair = picks.slice();
      if (!p) flips++;
      if (ok) {
        picks.forEach((j) => open.add(j));
        points[p]++;
        // A pair: a chime that climbs with each pair found in a row, and a ring
        // over both cards as they leave the table.
        streak++;
        ui.sfx('chime', { pitch: Math.min(streak - 1, 5) * 2 });
        ui.fx(pair.map(cellAt), 'capture', { color: '#ffd25e' });
        if (p === ui.me) ui.buzz('capture');
      } else {
        // No pair: two falling notes, then both cards turn back over.
        streak = 0;
        ui.sfx('miss', { gain: 0.55 });
        ui.sfx('flick', { delay: 0.12, gain: 0.6, pitch: -2 });
      }
      // Each turn the opponent's memory fades a little (less on harder levels).
      for (const j of [...memory.keys()]) if (!pair.includes(j) && Math.random() < forget) memory.delete(j);
      note = (solo ? '' : seats[p] + ' · ') + (ok ? '짝!' + (solo ? '' : ' 한 번 더') : '짝이 아니에요');
      picks = [];
      ui.paint(ok || solo ? p : 1 - p);
      if (!ok) {
        ui.fx(pair.map(cellAt), 'shake');
        pair.forEach((j) => cellAt(j)?.classList.add('miss'));
      }
      if (open.size === cards.length) {
        if (solo)
          settle(ui, () => {
            ui.finish('모두 찾았어요 · ' + flips + '번 뒤집기', 'win');
            ui.record('최소 뒤집기 ' + cards.length + '장', flips, { better: 'low', text: flips + '번' });
          });
        else settle(ui, () => ui.victor(points[0] === points[1] ? -1 : points[0] > points[1] ? 0 : 1));
      }
    }
    // Resume: the layout, the pairs taken, the cards turned now and the opponent's memory.
    let recheck = false;
    ui.save(() => ({
      size,
      solo,
      cards: cards.slice(),
      started,
      flips,
      open: [...open],
      memory: [...memory],
      points: points.slice(),
      picks: picks.slice(),
      note,
      streak,
    }));
    ui.restore((s) => {
      need(s && [12, 20, 30].includes(s.size) && isBool(s.solo) && !(s.solo && ui.duo));
      need(Array.isArray(s.cards) && s.cards.length === s.size && s.cards.every((c) => isInt(c, 0, 51)));
      const spot = (i) => isInt(i, 0, s.size - 1);
      need(Array.isArray(s.open) && s.open.every(spot) && new Set(s.open).size === s.open.length && s.open.length < s.size);
      need(Array.isArray(s.memory) && s.memory.every((e) => Array.isArray(e) && e.length === 2 && spot(e[0]) && isInt(e[1], 1, 13)));
      need(Array.isArray(s.picks) && s.picks.length <= 2 && s.picks.every((i) => spot(i) && !s.open.includes(i)) && new Set(s.picks).size === s.picks.length);
      need(Array.isArray(s.points) && s.points.length === 2 && s.points.every((v) => isInt(v, 0, 15)));
      need(isBool(s.started) && isInt(s.flips, 0, 9999) && isText(s.note) && isInt(s.streak, 0, 99));
      size = s.size;
      solo = s.solo;
      cards = s.cards.slice();
      started = s.started;
      flips = s.flips;
      open.clear();
      s.open.forEach((i) => open.add(i));
      memory.clear();
      s.memory.forEach(([i, r]) => memory.set(i, r));
      fillFrom(points, s.points);
      picks = s.picks.slice();
      note = s.note;
      streak = s.streak;
      opening.dealt = true;
      // Saved with two cards face up: their check was still to come.
      recheck = picks.length === 2;
    });
    return () => {
      const p = ui.turn;
      scoreLine(
        ui,
        memo,
        solo
          ? '뒤집기 ' + flips + '번 · ' + points[0] + '/' + cards.length / 2 + '쌍'
          : ui.duo
            ? seats[0] + ' ' + points[0] + '쌍 · ' + seats[1] + ' ' + points[1] + '쌍'
            : '나 ' + points[0] + '쌍 · 상대 ' + points[1] + '쌍',
      );
      if (!ui.ended)
        ui.status(
          p && !ui.duo
            ? seats[p] + '의 차례'
            : (ui.duo ? seats[p] + ' · ' : '') + (picks.length === 1 ? '같은 숫자를 하나 더 찾으세요' : '카드 두 장을 뒤집으세요'),
        );
      // The last pair's verdict stays on the table until the next pair is checked.
      add(ui, element('p', 'table-caption last-note memory-note' + (note ? '' : ' is-quiet'), note || (solo ? '적게 뒤집을수록 좋아요' : '같은 숫자 두 장을 찾으세요')));
      const grid = ui.grid(5, 'memory-grid');
      grid.dataset.n = cards.length;
      cards.forEach((c, i) => {
        const hidden = !picks.includes(i) && !open.has(i);
        const pair = [...memory.entries()].some(
          ([j, v]) => j !== i && !open.has(j) && v === memory.get(i),
        );
        const el = ui.button(
          grid,
          open.has(i) ? '' : hidden ? '◆' : face(c),
          hidden && picks.length < 2
            ? () => {
                picks.push(i);
                started = true;
                memory.set(i, rank(c));
                ui.sfx('flick');
                ui.paint();
                ui.fx(cellAt(i), 'flip');
                if (picks.length === 2) {
                  ui.later(() => check(p), typeof matchMedia==='function'&&matchMedia('(max-width:600px),(max-height:430px)').matches?1200:720);
                }
              }
            : null,
          open.has(i) ? 'gone' : hidden ? 'card-back' : cardStyle(c),
          picks.length
            ? memory.get(i) === rank(cards[picks[0]])
              ? 8
              : memory.has(i)
                ? 0
                : 2
            : pair
              ? 6
              : memory.has(i)
                ? 0
                : 2,
        );
        if (!open.has(i) && !hidden) {
          printedCard(el, c);
          el.classList.add('selected');
          ui.why(el, '이미 뒤집은 카드예요. 다른 카드를 고르세요.');
        } else if (hidden && picks.length >= 2) ui.why(el, '두 장을 확인하는 중이에요.');
        else if (open.has(i)) el.setAttribute('aria-label', '가져간 자리');
      });
      dealIn(ui, opening, grid.children);
      // Board size and solo play, before the first card is turned.
      optionKeys(ui, [
        ['카드', [[12, '12'], [20, '20'], [30, '30']], size, (v) => {
          size = v;
          remember('memory-size', v);
          setup();
          opening.dealt = false;
          ui.paint();
        }],
        ...(ui.duo
          ? []
          : [['', [[false, '대전'], [true, '혼자']], solo, (v) => {
              solo = v;
              remember('memory-solo', v);
              note = '';
              ui.paint();
            }]]),
      ], !started && !p && !ui.ended);
      if (recheck) {
        recheck = false;
        ui.later(() => check(ui.turn), typeof matchMedia==='function'&&matchMedia('(max-width:600px),(max-height:430px)').matches?1200:720);
      }
    };
  },
);
register(
  28,
  '각자 한 장씩 뒤집어 높은 숫자를 낸 쪽이 가운데 카드를 가져갑니다. A가 가장 높고 동률이면 다음 승부로 누적됩니다. 더미를 모두 펼친 뒤 획득한 장수를 비교합니다. 자동 진행(×1·×2)은 동점에서 잠깐 멈춥니다. 첫 수 전에 전쟁 3장 규칙을 켜면 동점일 때 각자 뒷면 카드 3장을 판돈으로 더 깝니다.',
  (ui) => {
    const cards = deck(),
      h = [cards.splice(0, 26), cards],
      won = [0, 0];
    let pot = 0,
      shown = [],
      note = '첫 두 장을 펼치세요.',
      auto = 0,
      buried = 0,
      biggest = 0,
      started = false,
      war3 = setting('war-three', false, [true, false]);
    const memo = {},
      opening = {};
    let taker = -1;
    function flip() {
      if (ui.ended || !h[0].length) return;
      started = true;
      buried = 0;
      shown = h.map((s) => s.pop());
      pot += 2;
      const r = shown.map((c) => (rank(c) === 1 ? 14 : rank(c)));
      // Two cards flicked over, then the verdict 200 ms later, timed to the glow.
      ui.seq('flick', 2, { step: 0.08 });
      if (r[0] === r[1]) {
        taker = -1;
        // The three-card war: each side lays up to three cards face down onto the stakes.
        if (war3 && h[0].length > 1) {
          buried = Math.min(3, h[0].length - 1);
          for (let k = 0; k < buried; k++) h.forEach((s) => s.pop());
          pot += buried * 2;
          ui.seq('deal', buried * 2, { step: 0.06, delay: 0.32, gain: 0.7 });
        }
        note = '동점 · 전쟁! 가운데 ' + pot + '장';
        ui.sfx('bell', { delay: 0.2, gain: 0.8 });
        ui.buzz('heavy');
      } else {
        const p = r[0] > r[1] ? 0 : 1;
        won[p] += pot;
        note = seats[p] + ' ' + pot + '장 획득';
        taker = p;
        if (!p) biggest = Math.max(biggest, pot);
        // The winner sweeps the cards in; a pot won after ties is a bigger moment.
        ui.sfx('slide', { delay: 0.22, gain: 0.85 });
        if (pot >= 6) ui.sfx(p ? 'thud' : 'crown', { delay: 0.26, gain: 0.8 });
        else if (!p) ui.sfx('spark', { delay: 0.24, gain: 0.45, pitch: pot - 2 });
        ui.buzz(pot >= 6 ? (p ? 'heavy' : 'capture') : 'commit');
        pot = 0;
      }
      // On a TV table the two phones turn the cards in turn.
      ui.paint(ui.tv ? 1 - ui.turn : ui.turn);
      taker = -2;
      if (!h[0].length)
        settle(ui, () => {
          ui.victor(won[0] === won[1] ? -1 : won[0] > won[1] ? 0 : 1);
          if (biggest >= 4) ui.record('가장 큰 판돈', biggest, { text: biggest + '장' });
        });
    }
    // Resume: both face-down decks in order, the cards won, the stakes and the cards in play.
    // Auto play is not kept: a resumed game waits for the next tap.
    ui.save(() => ({
      h: h.map((s) => s.slice()),
      won: won.slice(),
      pot,
      shown: shown.slice(),
      note,
      buried,
      biggest,
      started,
      war3,
    }));
    ui.restore((s) => {
      need(s && Array.isArray(s.h) && s.h.length === 2 && s.h.every((v) => cardList(v)) && s.h[0].length === s.h[1].length);
      need(s.h[0].length > 0 && cardList([...s.h[0], ...s.h[1], ...(Array.isArray(s.shown) ? s.shown : [])]));
      need(Array.isArray(s.shown) && (s.shown.length === 0 || s.shown.length === 2));
      need(Array.isArray(s.won) && s.won.length === 2 && s.won.every((v) => isInt(v, 0, 52)) && isInt(s.pot, 0, 52));
      need(s.h[0].length * 2 + s.won[0] + s.won[1] + s.pot === 52);
      need(isText(s.note) && isInt(s.buried, 0, 3) && isInt(s.biggest, 0, 52) && isBool(s.started) && isBool(s.war3));
      s.h.forEach((v, i) => fillFrom(h[i], v));
      fillFrom(won, s.won);
      pot = s.pot;
      shown = s.shown.slice();
      note = s.note;
      buried = s.buried;
      biggest = s.biggest;
      started = s.started;
      war3 = s.war3;
      auto = 0;
      // The last battle is already decided: no flip or glow is replayed.
      taker = -2;
      opening.dealt = true;
    });
    return () => {
      scoreLine(ui, memo, ui.duo ? '획득　' + seats[0] + ' ' + won[0] + '장 · ' + seats[1] + ' ' + won[1] + '장' : '획득　나 ' + won[0] + '장 · 상대 ' + won[1] + '장');
      if (!opening.dealt) {
        // The deck is split between the two players.
        opening.dealt = true;
        ui.sfx('riffle');
      }
      ui.status(note);
      const table = zone(ui, 'war-table');
      const r = shown.map((c) => (rank(c) === 1 ? 14 : rank(c)));
      const tie = shown.length && r[0] === r[1];
      // Each side: the deck still to flip, the card in play, and the pile of cards won so far.
      for (const side of [1, 0]) {
        const lane = element('div', 'war-side ' + (side ? 'theirs' : 'mine'));
        table.append(lane);
        lane.append(element('b', 'war-name', seats[side]));
        ui.why(deckPile(lane, h[side].length, seats[side] + ' 남은 더미', '남은 ' + h[side].length), '아래 “두 장 펼치기”를 누르세요.');
        const slot = element('div', 'war-slot');
        lane.append(slot);
        const prize = deckPile(lane, won[side], seats[side] + ' 획득', '획득 ' + won[side]);
        prize.classList.add('won-pile');
        ui.why(prize, subject(side) + ' 이겨서 가져온 카드 ' + won[side] + '장이에요.');
        if (shown.length) {
          const el = card(ui, slot, shown[side]);
          el.classList.add(tie ? 'tie' : r[side] > r[1 - side] ? 'won' : 'lost');
          // The battle in order: their card turns, then mine, then the winner glows and the
          // won pile takes the cards.
          if (taker !== -2) {
            ui.fx(el, 'flip', { delay: side ? 0 : 80 });
            if (taker === side) {
              ui.fx(el, 'glow', { delay: 200 });
              ui.fx(prize, 'bump', { delay: 230 });
            }
          }
          ui.why(el, '아래 “두 장 펼치기”를 누르세요.');
          // A tie: the face-down stakes fan out behind the tied card, one after another.
          const backs = tie ? buried || Math.min(3, pot / 2 - 1) : 0;
          if (backs > 0) {
            const stake = element('span', 'war-stake');
            stake.setAttribute('aria-label', '뒷면 판돈 ' + backs + '장');
            for (let k = 0; k < backs; k++) {
              const back = element('i');
              back.style.setProperty('--k', k);
              stake.append(back);
              if (taker !== -2) ui.fx(back, 'slide', { x: 0, y: side ? -18 : 18, delay: 240 + k * 70 });
            }
            slot.append(stake);
          }
        } else ui.why(card(ui, slot, 0, null, 0, true), '아래 “두 장 펼치기”를 누르세요.');
      }
      if (pot) caption(table, '가운데 ' + pot + '장 · 다음 승부가 모두 가져가요', 'pot');
      // Before the first flip: the three-card war rule.
      optionKeys(ui, [['전쟁 3장', onOff, war3, (v) => {
        war3 = v;
        remember('war-three', v);
        ui.paint();
      }]], !started && !ui.ended);
      const bar = actions(ui);
      if (h[0].length) {
        ui.button(bar, '두 장 펼치기 · 남은 ' + h[0].length + '번', flip, 'primary');
        // Auto play: off, ×1, ×2. It waits longer on a tie so the war can be seen.
        const key = ui.button(bar, auto ? '자동 ×' + auto : '자동', () => {
          auto = (auto + 1) % 3;
          ui.paint();
        }, 'war-auto' + (auto ? ' on' : ''), -1);
        key.setAttribute('aria-pressed', String(!!auto));
        key.setAttribute('aria-label', auto ? '자동 진행 ×' + auto + ' · 누르면 ' + (auto === 1 ? '×2' : '끔') : '자동 진행 켜기');
        if (auto && !ui.ended) ui.later(flip, (tie ? 1500 : 760) / auto + (taker === -2 ? 0 : 300));
      }
    };
  },
);
register(
  29,
  'A부터 10까지를 자기 자리 열 곳에 채웁니다. 뽑은 카드의 숫자 자리를 뒤집고, 거기서 나온 카드로 계속합니다. J·Q·K나 이미 열린 숫자가 나오면 차례가 끝납니다. 첫 수 전에 고르는 규칙: 버린 카드 가져오기(뽑는 대신 버림 더미 맨 위 카드), J 와일드(J를 아무 빈자리에), 자동 놓기(놓을 자리가 하나면 저절로).',
  (ui) => {
    const bag = deck(),
      boards = [bag.splice(0, 10), bag.splice(0, 10)],
      open = [new Set(), new Set()],
      discard = [];
    let current = null,
      chain = 0,
      flipped = -1,
      started = false,
      autoPlace = setting('tk-auto', false, [true, false]),
      takeDiscard = setting('tk-discard', false, [true, false]),
      jWild = setting('tk-jack', false, [true, false]);
    const seen = {},
      memo = {},
      opening = {};
    // The slots a card can go to: its number's slot while closed, or (J wild) any closed slot.
    const slotsFor = (p, c) => {
      if (c === null) return [];
      const r = rank(c);
      if (r <= 10) return open[p].has(r - 1) ? [] : [r - 1];
      return r === 11 && jWild ? range(10).filter((i) => !open[p].has(i)) : [];
    };
    // The drawn card turns out useless (no slot for it): two falling notes.
    const deadEnd = () => current !== null && !slotsFor(ui.turn, current).length && ui.sfx('miss', { delay: 0.26, gain: 0.5 });
    // Resume: both rows of ten (open or face down), the deck order, the discard pile, the card in
    // hand and the rules chosen for this game.
    ui.save(() => ({
      bag: bag.slice(),
      boards: boards.map((b) => b.slice()),
      open: open.map((set) => [...set]),
      discard: discard.slice(),
      current,
      chain,
      started,
      autoPlace,
      takeDiscard,
      jWild,
    }));
    ui.restore((s) => {
      need(s && cardList(s.bag) && cardList(s.discard) && (s.current === null || isInt(s.current, 0, 51)));
      need(Array.isArray(s.boards) && s.boards.length === 2 && s.boards.every((b) => cardList(b) && b.length === 10));
      need(wholeDeck([...s.bag, ...s.boards.flat(), ...s.discard, ...(s.current === null ? [] : [s.current])]));
      need(Array.isArray(s.open) && s.open.length === 2 && s.open.every((l) => Array.isArray(l) && l.length < 10 && l.every((i) => isInt(i, 0, 9)) && new Set(l).size === l.length));
      need(isInt(s.chain, 0, 99) && isBool(s.started) && isBool(s.autoPlace) && isBool(s.takeDiscard) && isBool(s.jWild));
      fillFrom(bag, s.bag);
      s.boards.forEach((b, i) => fillFrom(boards[i], b));
      s.open.forEach((l, i) => {
        open[i].clear();
        l.forEach((v) => open[i].add(v));
      });
      fillFrom(discard, s.discard);
      current = s.current;
      chain = s.chain;
      started = s.started;
      autoPlace = s.autoPlace;
      takeDiscard = s.takeDiscard;
      jWild = s.jWild;
      flipped = -1;
      opening.dealt = true;
    });
    return () => {
      const p = ui.turn,
        me = ui.me,
        own = p === me,
        // Against the computer my side reads '내 자리'; at one device each side carries its seat.
        place = (side) => (side || ui.duo ? seats[side] : '내 자리');
      scoreLine(
        ui,
        memo,
        ui.duo
          ? seats[0] + ' ' + open[0].size + '/10 · ' + seats[1] + ' ' + open[1].size + '/10'
          : '나 ' + open[0].size + '/10 · 상대 ' + open[1].size + '/10',
      );
      const fits = slotsFor(p, current),
        dead = current !== null && !fits.length;
      const slots = {};
      let only = null;
      for (const side of [1, 0]) {
        const head = element('h2', 'section-label tk-label' + (side === p && !ui.ended ? ' is-turn' : ''), place(side) + ' · ' + open[side].size + '/10');
        const grid = element('div', 'tiles tk-board ' + (side ? 'theirs' : 'mine'));
        grid.style.setProperty('--cols', 5);
        slots[side] = [head, grid];
        boards[side].forEach((c, i) => {
          const playable = side === p && fits.includes(i);
          const el = ui.button(
            grid,
            open[side].has(i) ? face(c) : String(i + 1),
            playable
              ? () => {
                  boards[p][i] = current;
                  current = c;
                  open[p].add(i);
                  started = true;
                  // The held card goes down and the one under it flicks up, a step higher each
                  // time the chain carries on.
                  chain++;
                  ui.sfx('slap', { gain: 0.75 });
                  ui.sfx('flick', { delay: 0.07, pitch: Math.min(chain - 1, 8) });
                  if (open[p].size < 10) deadEnd();
                  flipped = i;
                  ui.paint();
                  if (open[p].size === 10) settle(ui, () => ui.victor(p));
                }
              : null,
            open[side].has(i) ? cardStyle(boards[side][i]) : 'card-back ' + (playable ? 'target' : ''),
          );
          if (open[side].has(i)) printedCard(el, boards[side][i]);
          else el.dataset.slot = i + 1;
          if(side===p&&i===flipped)ui.fx(el,'flip',{delay:60});
          if(playable&&flipped>=0)el.addEventListener('table-preview',({detail})=>{
            detail.message=(flipped+1)+'번 자리에서 나온 패 → '+(i+1)+'번 자리';
          });
          if (playable) {
            ready(el);
            only = fits.length === 1 ? el : null;
          } else if (side !== me)
            ui.why(el, ui.duo ? seats[side] + '의 자리예요. 지금은 ' + seats[p] + ' 차례예요.' : '상대의 자리예요.');
          else if (open[me].has(i)) ui.why(el, '이미 채운 자리예요.');
          else
            ui.why(
              el,
              current === null
                ? '먼저 카드를 뽑으세요.'
                : dead
                  ? '뽑은 ' + face(current) + ' · 놓을 자리가 없어요. 버리고 넘기세요.'
                  : '뽑은 ' + face(current) + ' · ' + (fits.length > 1 ? '빈자리 아무 곳에나' : rank(current) + '번 자리에만') + ' 놓을 수 있어요.',
            );
        });
      }
      ui.board.append(...slots[1]);
      const middle = zone(ui, 'tk-middle');
      ui.why(deckPile(middle, bag.length, '뽑을 더미'), current === null ? '아래 “카드 뽑기”를 누르세요.' : '손에 든 카드를 먼저 놓으세요.');
      const held = element('div', 'tk-held');
      middle.append(held);
      if (ui.ended) {
        // The round is over: the last drawn card is no longer in anyone's hand.
        const done = open[0].size === 10 ? 0 : open[1].size === 10 ? 1 : -1;
        held.append(element('span', 'empty-slot', '끝'));
        caption(middle, done < 0 ? '판 끝' : place(done) + ' 10/10 완성', 'last-note');
      } else if (current !== null) {
        const el = card(ui, held, current);
        landing(seen, current, el, p);
        el.classList.add(dead ? 'lost' : 'won');
        ui.why(el, dead ? '놓을 자리가 없어요. 버리고 넘기세요.' : '빛나는 자리를 누르세요.');
        caption(middle, (p || ui.duo ? seats[p] : '내') + ' 손 · ' + face(current) + (dead ? ' · 놓을 곳 없음' : fits.length > 1 ? ' → 아무 빈자리' : ' → ' + (fits[0] + 1) + '번'), 'last-note');
      } else {
        landing(seen, null, held);
        held.append(element('span', 'empty-slot', '손'));
        caption(middle, !own ? subject(p) + ' 뽑는 중' : (ui.duo ? seats[p] + ' · ' : '') + '카드를 뽑아 시작하세요', 'last-note');
      }
      if (discard.length) {
        const el = card(ui, middle, discard.at(-1));
        el.classList.add('tk-discard');
        ui.why(el, takeDiscard ? '뽑기 전에 아래 “버린 카드 가져오기”로 가져올 수 있어요.' : '버린 카드예요.');
      }
      ui.board.append(...slots[0]);
      flipped = -1;
      dealIn(ui, opening, [...slots[1][1].children, ...slots[0][1].children], 10);
      optionKeys(ui, [
        ['버림', onOff, takeDiscard, (v) => {
          takeDiscard = v;
          remember('tk-discard', v);
          ui.paint();
        }],
        ['J', onOff, jWild, (v) => {
          jWild = v;
          remember('tk-jack', v);
          ui.paint();
        }],
        ['자동', onOff, autoPlace, (v) => {
          autoPlace = v;
          remember('tk-auto', v);
          ui.paint();
        }],
      ], !started && !p && !ui.ended);
      const bar = actions(ui);
      if (ui.ended) return;
      // The opponent's keys wait in the hidden tray; the bar shows a plain, clearly idle note.
      const keys = own ? bar : tray(ui);
      if (!own) bar.append(element('span', 'card-wait', seats[p] + ' 차례 · 기다리는 중'));
      if (current === null) {
        ui.button(
          keys,
          '카드 뽑기',
          () => {
            if (!bag.length) bag.push(...shuffle(discard.splice(0)));
            current = bag.pop();
            chain = 0;
            started = true;
            ui.sfx('cardDraw');
            ui.sfx('flick', { delay: 0.08, gain: 0.8 });
            deadEnd();
            ui.paint();
          },
          'primary',
        );
        // The variant: take the top of the discard pile instead, when it has a place to go.
        const top = discard.at(-1);
        if (takeDiscard && top !== undefined && slotsFor(p, top).length)
          ui.button(
            keys,
            '버린 ' + face(top) + ' 가져오기',
            () => {
              current = discard.pop();
              chain = 0;
              started = true;
              ui.sfx('slide', { gain: 0.8 });
              ui.paint();
            },
            'tk-take',
            1,
          );
        return;
      }
      ui.status(seats[p] + ' · ' + face(current));
      if (dead)
        ui.button(
          keys,
          '버리고 차례 넘기기',
          () => {
            discard.push(current);
            current = null;
            ui.sfx('land', { gain: 0.7 });
            ui.paint(1 - p);
          },
          'primary',
        );
      else if (own && autoPlace && only) {
        // Auto place: a single place for the card, so it goes there by itself after a beat.
        caption(bar, '자동으로 놓는 중…', 'hint');
        ui.later(() => only.isConnected && only.click(), 350);
      }
    };
  },
);
// Two concentric rings of 52 places on a w×h grid (outer ring first, clockwise from the top left).
function ringSpots(w, h) {
  const spots = [];
  for (const inset of [0, 1]) {
    const right = w - 1 - inset,
      bottom = h - 1 - inset;
    for (let x = inset; x <= right; x++) spots.push([x, inset]);
    for (let y = inset + 1; y <= bottom; y++) spots.push([right, y]);
    for (let x = right - 1; x >= inset; x--) spots.push([x, bottom]);
    for (let y = bottom - 1; y > inset; y--) spots.push([inset, y]);
  }
  return spots;
}
// Portrait phones lay the ring out 7×10, landscape and wide screens 12×5; both leave a hole
// in the middle for the pile and the penalty cards.
// Distribute the backs by distance around the oval so the ends offer the same
// finger spacing as the long sides. In upright portrait the roomy grid remains available.
function ovalSpots(count) {
  const points = [], samples = 520;
  let length=0, previous;
  for (let i=0;i<=samples;i++) {
    const a=2*Math.PI*i/samples-Math.PI/2, x=.44*Math.cos(a), y=.37*Math.sin(a);
    if(previous) length+=Math.hypot(x-previous.x,(y-previous.y)/2.45);
    points.push({x,y,length,a});previous=points[i];
  }
  return range(count).map(i=>{
    const p=points.find(point=>point.length>=length*i/count);
    return {x:(.5+p.x)*100,y:(.5+p.y)*100,
      angle:Math.atan2(.37*Math.cos(p.a)/2.45,-.44*Math.sin(p.a))*180/Math.PI};
  });
}
const ovalRing = ovalSpots(52);
// Landscape: a 12×6 grid whose inner ring skips its four corners (56 - 4 = 52 places), so the
// middle is two whole rows: the pile and its counts above, my penalty cards below.
const tallRing = ringSpots(7, 10),
  wideRing = ringSpots(12, 6).filter(([x, y]) => !([1, 10].includes(x) && [1, 4].includes(y)));
register(
  30,
  '고리에서 카드 한 장을 골라 가운데에 놓습니다. 직전 카드와 무늬가 같으면 가운데 카드를 모두 가져갑니다. 자신이 받은 벌점 카드를 다시 내도 됩니다. 고리가 비면 벌점 카드가 가장 적은 사람이 승리합니다. 가운데에 고리에 남은 무늬별 장수가 보이고, 다시 낼 벌점 카드 중 안전한 한 장에 추천 표시가 붙습니다.',
  (ui) => {
    const ring = deck(),
      pen = [[], []],
      pile = [];
    let lastNote = '',
      lastBy = 0,
      penalty = 0,
      // The one-time tip: shown when my first penalty arrives, until my next move.
      tip = false;
    const seen = {},
      memo = {},
      opening = {};
    // Resume: which card lies at each place of the ring (null once taken), both penalty piles and
    // the pile in the middle.
    ui.save(() => ({ ring: ring.slice(), pen: pen.map((l) => l.slice()), pile: pile.slice(), lastNote, lastBy, tip }));
    ui.restore((s) => {
      need(s && Array.isArray(s.ring) && s.ring.length === 52 && s.ring.every((c) => c === null || isInt(c, 0, 51)));
      need(s.ring.some((c) => c !== null));
      need(Array.isArray(s.pen) && s.pen.length === 2 && s.pen.every((l) => cardList(l)) && cardList(s.pile));
      need(wholeDeck([...s.ring.filter((c) => c !== null), ...s.pen.flat(), ...s.pile]));
      need(isText(s.lastNote) && isInt(s.lastBy, 0, 1) && isBool(s.tip));
      fillFrom(ring, s.ring);
      s.pen.forEach((l, i) => fillFrom(pen[i], l));
      fillFrom(pile, s.pile);
      lastNote = s.lastNote;
      lastBy = s.lastBy;
      tip = s.tip;
      opening.dealt = true;
    });
    return () => {
      const p = ui.turn,
        me = ui.me,
        own = p === me;
      // Backs left in the ring per suit: counting them is how the risk of a draw is read.
      const left = range(4).map((s) => ring.filter((c) => c !== null && suit(c) === s).length);
      scoreLine(
        ui,
        memo,
        ui.duo
          ? '벌점　' + seats[0] + ' ' + pen[0].length + '장 · ' + seats[1] + ' ' + pen[1].length + '장'
          : '벌점　나 ' + pen[0].length + '장 · 상대 ' + pen[1].length + '장',
      );
      // faceDown: a back taken from the ring is turned over on its way to the pile.
      function put(c, faceDown) {
        const same = pile.length && suit(pile.at(-1)) === suit(c);
        pile.push(c);
        lastBy = p;
        lastNote = seats[p] + ' · ' + face(c) + (same ? ' · 같은 무늬! 벌점 ' + pile.length + '장' : '');
        if (faceDown) ui.sfx('flick', { gain: 0.8 });
        ui.sfx('slap', { delay: faceDown ? 0.06 : 0, gain: 0.85 });
        if (same) {
          // Same suit: a miss, then the whole pile is swept to the player, one card a step.
          penalty = pile.length;
          ui.sfx('miss', { delay: 0.16, gain: 0.8 });
          ui.seq('cardDraw', Math.min(pile.length, 8), { delay: 0.3, step: 0.045, fall: 0.94 });
          ui.buzz(pile.length >= 4 ? 'heavy' : 'capture');
          ui.hold(Math.min(600, 150 + pile.length * 45));
        }
        if (same) pen[p].push(...pile.splice(0));
        if (own) tip = false;
        if (same && own && !setting('pig-tip', false)) {
          tip = true;
          remember('pig-tip', true);
        }
        ui.paint(1 - p);
        if (ring.every((v) => v === null))
          settle(ui, () => ui.victor(pen[0].length === pen[1].length ? -1 : pen[0].length < pen[1].length ? 0 : 1));
      }
      const grid = ui.grid(12, 'ring-cards');
      const center = element('div', 'ring-center');
      grid.append(center);
      const pileBox = element('div', 'ring-pile');
      center.append(pileBox);
      if (penalty) {
        // The pile just went to someone: a red ring where it stood.
        ui.fx(pileBox, 'capture', { color: '#e0553f' });
        penalty = 0;
      }
      if (pile.length) {
        const el = card(ui, pileBox, pile.at(-1));
        landing(seen, pile.length + ':' + pile.at(-1), el, lastBy === me ? 0 : 1);
        ui.why(el, '고리에서 뒷면 카드를 한 장 고르세요.');
      } else {
        landing(seen, 0, pileBox);
        ui.why(ui.button(pileBox, '빈 더미', null, 'empty-slot'), '고리에서 뒷면 카드를 한 장 고르세요.');
      }
      const info = element('div', 'ring-info');
      center.append(info);
      info.append(element('b', '', '가운데 ' + pile.length + '장'));
      if (pile.length) info.append(element('span', 'ring-warn', '같은 무늬 ' + suits[suit(pile.at(-1))] + ' 주의'));
      const counter = element('span', 'ring-suits');
      counter.setAttribute('aria-label', '고리에 남은 무늬 ' + left.map((n, s) => suits[s] + ' ' + n + '장').join(', '));
      left.forEach((n, s) => {
        const tag = element('i', (s % 2 ? 'red' : '') + (pile.length && suit(pile.at(-1)) === s ? ' hot' : ''), suits[s] + n);
        counter.append(tag);
      });
      info.append(counter);
      if (lastNote) info.append(element('span', 'last-note', lastNote));
      const remaining = range(ring.length).filter(i => ring[i] !== null);
      // The draw key has its own cell in the ring's hole, under the pile (portrait) or at its right.
      if (own && !ui.ended && remaining.length) {
        const pick=ui.button(grid,'한 장 뽑기',()=>{
          const index=remaining[random(remaining.length)], value=ring[index];
          ring[index]=null; put(value, true);
        },'ring-draw');
        pick.setAttribute('aria-label','남은 뒷면 카드 중 한 장 뽑기');
      }
      ring.forEach((c, i) => {
        if (c === null) return;
        const el = card(
          ui,
          grid,
          c,
          () => {
            ring[i] = null;
            put(c, true);
          },
          0,
          true,
        );
        const [px, py] = tallRing[i],
          [lx, ly] = wideRing[i];
        const spot = ovalRing[i];
        el.style.setProperty('--oval-x',spot.x+'%');
        el.style.setProperty('--oval-y',spot.y+'%');
        el.style.setProperty('--tangent',spot.angle+'deg');
        el.style.setProperty('--px', px + 1);
        el.style.setProperty('--py', py + 1);
        el.style.setProperty('--lx', lx + 1);
        el.style.setProperty('--ly', ly + 1);
        el.style.setProperty('--fan-angle', ((i * 37) % 7) - 3 + 'deg');
        el.setAttribute('aria-label', i + 1 + '번 뒷면 카드');
      });
      // On the TV itself nobody's penalty cards lie open: the score line has the counts.
      if (me < 0) return dealIn(ui, opening, grid.querySelectorAll(':scope > .card-back'), 52);
      // My penalty cards have their own strip in the ring, never under the ring cards.
      // Safe cards first; cards that would match the pile (red '!') at the end.
      const risky = (c) => !!pile.length && suit(pile.at(-1)) === suit(c);
      const strip = element('div', 'ring-pen-strip');
      grid.append(strip);
      strip.append(
        element(
          'span',
          'ring-pen-label',
          (ui.duo ? seats[me] + ' 벌점 카드' : '내 벌점 카드') + (!pen[me].length ? ' 없음' : ' ' + pen[me].length + '장' + (ui.ended ? '' : ' · 다시 낼 수 있어요')),
        ),
      );
      const box = element('div', 'ring-pen');
      strip.append(box);
      if (!own && pen[p].length) {
        // The AI's options, in its own order with the original weights.
        const ai = tray(ui);
        pen[p].forEach((c, i) =>
          card(
            ui,
            ai,
            c,
            () => {
              pen[p].splice(i, 1);
              put(c);
            },
            // A safe card back first, the suit most common in the ring ahead (the next draw
            // is then the likeliest to match it).
            risky(c) ? -1 : 1 + left[suit(c)] / 20,
            true,
          ),
        );
      }
      dealIn(ui, opening, grid.querySelectorAll(':scope > .card-back'), 52);
      if (tip && pen[me].length && own) {
        strip.append(element('span', 'ring-tip', '팁 · 벌점 카드를 다시 내면 벌점이 줄어요'));
        ui.status('팁 · 벌점 카드를 다시 내면 벌점이 줄어요');
      }
      // The safe card to play back: the suit with the most backs left in the ring.
      const advised = own && !ui.ended ? pen[me].filter((c) => !risky(c)).sort((a, b) => left[suit(b)] - left[suit(a)])[0] : undefined;
      const shown = pen[me].map((c, i) => [c, i]).sort((a, b) => risky(a[0]) - risky(b[0]) || suit(a[0]) - suit(b[0]) || rank(a[0]) - rank(b[0]));
      for (const [c, i] of shown) {
        const el = card(
          ui,
          box,
          c,
          !own
            ? null
            : () => {
                pen[me].splice(i, 1);
                put(c);
              },
          0,
        );
        if (!own || ui.ended) continue;
        if (risky(c)) {
          el.classList.add('danger');
          el.setAttribute('aria-label', face(c) + ', 가운데와 같은 무늬');
        } else el.classList.add('movable');
        if (c === advised) {
          el.classList.add('advised');
          el.setAttribute('aria-label', face(c) + ', 추천');
        }
      }
      waiting(ui, box, own ? 0 : p);
      if (!pen[me].length) box.append(element('span', 'ring-pen-empty', '같은 무늬를 내면 가운데 카드를 모두 받아요'));
      else if (box.scrollWidth > box.clientWidth + 2) {
        strip.classList.add('scrolls');
        strip.firstChild.textContent += ' · 옆으로 밀기';
      }
    };
  },
  { secret: true },
);

import { register, element, seats } from './ww-core.js';
import { moveBoard, snapTaps } from './ww-paths.js';
import { Chess } from './ww-chess-engine.js';
const files = 'abcdefgh',
  names = { p: '폰', n: '나이트', b: '비숍', r: '룩', q: '퀸', k: '킹' };
// The search: alpha-beta over the engine's own move generator and undo, deepened one ply at a
// time until the depth or the time cap. Material plus piece-square tables (white's view, a8
// first), captures ordered by MVV-LVA, captures searched on to a quiet position.
const worth = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const pst = {
  p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,25,25,10,5,5,
    0,0,0,20,20,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,10,15,15,10,0,-30, -30,5,15,20,20,15,5,-30,
    -30,0,15,20,20,15,0,-30, -30,5,10,15,15,10,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,10,10,5,0,-10, -10,5,5,10,10,5,5,-10,
    -10,0,10,10,10,10,0,-10, -10,10,10,10,10,10,10,-10, -10,5,0,0,0,0,5,-10, -20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
    -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
    0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20],
  e: [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
    -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50],
};
const MATE = 100000,
  clock = () => (typeof performance === 'undefined' ? Date.now() : performance.now());
const algebraic = (sq) => files[sq & 7] + (8 - (sq >> 4));
// level: { depth, ms, noise }. Returns { from, to, promotion, score, depth, ms } or null.
export function bestMove(game, { depth = 3, ms = 250, noise = 0 } = {}) {
  const pos = new Chess(game.fen()),
    B = pos._board,
    started = clock(),
    stop = started + ms,
    killers = [];
  let nodes = 0,
    out = false;
  function evaluate() {
    let s = 0,
      heavy = 0,
      wk = -1,
      bk = -1;
    for (let sq = 0; sq < 120; sq++) {
      if (sq & 0x88) {
        sq += 7;
        continue;
      }
      const pc = B[sq];
      if (!pc) continue;
      const at = pc.color === 'w' ? (sq >> 4) * 8 + (sq & 7) : (7 - (sq >> 4)) * 8 + (sq & 7);
      if (pc.type === 'k') {
        if (pc.color === 'w') wk = at;
        else bk = at;
        continue;
      }
      if (pc.type !== 'p') heavy += worth[pc.type];
      const v = worth[pc.type] + pst[pc.type][at];
      s += pc.color === 'w' ? v : -v;
    }
    const table = heavy < 2600 ? pst.e : pst.k;
    if (wk >= 0) s += table[wk];
    if (bk >= 0) s -= table[bk];
    return pos._turn === 'w' ? s : -s;
  }
  const rank = (m, ply) =>
    (m.captured ? 10000 + worth[m.captured] * 10 - worth[m.piece] : 0) +
    (m.promotion ? 9000 + worth[m.promotion] : 0) +
    (killers[ply] && killers[ply].from === m.from && killers[ply].to === m.to ? 5000 : 0);
  function order(list, ply) {
    for (const m of list) m.order = rank(m, ply);
    return list.sort((a, b) => b.order - a.order);
  }
  function quiesce(alpha, beta, qd) {
    if ((++nodes & 1023) === 0 && clock() > stop) out = true;
    if (out) return 0;
    const stand = evaluate();
    if (stand >= beta || qd > 6) return stand;
    if (stand > alpha) alpha = stand;
    const us = pos._turn,
      list = order(pos._moves({ legal: false }).filter((m) => m.captured || m.promotion === 'q'), 0);
    for (const m of list) {
      pos._makeMove(m);
      if (pos._isKingAttacked(us)) {
        pos._undoMove();
        continue;
      }
      const v = -quiesce(-beta, -alpha, qd + 1);
      pos._undoMove();
      if (out) return 0;
      if (v >= beta) return v;
      if (v > alpha) alpha = v;
    }
    return alpha;
  }
  function search(d, alpha, beta, ply) {
    if ((++nodes & 1023) === 0 && clock() > stop) out = true;
    if (out) return 0;
    if (pos._halfMoves >= 100) return 0;
    const us = pos._turn,
      check = pos._isKingAttacked(us);
    if (check && ply < 10) d++;
    if (d <= 0) return quiesce(alpha, beta, 0);
    let legal = 0,
      best = -MATE;
    for (const m of order(pos._moves({ legal: false }), ply)) {
      pos._makeMove(m);
      if (pos._isKingAttacked(us)) {
        pos._undoMove();
        continue;
      }
      legal++;
      const v = -search(d - 1, -beta, -alpha, ply + 1);
      pos._undoMove();
      if (out) return 0;
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) {
        if (!m.captured) killers[ply] = m;
        break;
      }
    }
    if (!legal) return check ? -MATE + ply : 0;
    return best;
  }
  const root = pos._moves({ legal: true });
  if (!root.length) return null;
  const pack = (m, score, d) => ({
    from: algebraic(m.from), to: algebraic(m.to), promotion: m.promotion, score, depth: d, ms: Math.round(clock() - started),
  });
  // Easy: one ply plus the captures that follow, with a blur on every score.
  if (noise) {
    let best = null,
      top = -Infinity;
    for (const m of root) {
      pos._makeMove(m);
      const v = -quiesce(-MATE, MATE, 0) + (Math.random() - 0.5) * noise;
      pos._undoMove();
      if (v > top) [best, top] = [m, v];
    }
    return pack(best, Math.round(top), 1);
  }
  order(root, 0);
  let best = root[0],
    score = 0,
    reached = 0;
  for (let d = 1; d <= depth; d++) {
    let alpha = -MATE - 1,
      found = null;
    for (const m of root) {
      pos._makeMove(m);
      const v = -search(d - 1, -MATE - 1, -alpha, 1);
      pos._undoMove();
      if (out) break;
      if (v > alpha) [alpha, found] = [v, m];
    }
    // An unfinished ply still counts when it found a better move: the old best was searched first.
    if (found) [best, score] = [found, alpha];
    if (out) break;
    reached = d;
    root.splice(root.indexOf(best), 1);
    root.unshift(best);
    if (Math.abs(score) > MATE - 100) break;
  }
  return pack(best, score, reached);
}
const levels = { easy: { depth: 1, ms: 120, noise: 260 }, normal: { depth: 3, ms: 200 }, hard: { depth: 8, ms: 270 }, hell: { depth: 11, ms: 650 } };
import {stockfishMove} from "./ww-stockfish.js";
const sideKey = 'ww-chess-side-v1';
function storedSide() {
  try {
    return localStorage.getItem(sideKey) === 'b' ? 'b' : 'w';
  } catch {
    return 'w';
  }
}
register(
  16,
  '판 아래 백·흑 버튼으로 진영을 고르고(백 선공), 말을 누른 뒤 표시된 칸을 선택하세요. 캐슬링, 앙파상, 승격과 체크메이트가 적용됩니다.',
  (ui) => {
    const game = new Chess(),
      icons = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' },
      values = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
    // me: the colour I play. Black sees the board turned round, so view indexes count from h1.
    // 같은 기기 2인: 1P is white at the near side, 2P black at the far side; the board is not turned.
    let me = ui.duo ? 'w' : storedSide(),
      selected = null,
      promos = null,
      logOpen = false;
    const flip = () => me === 'b',
      color = (c) => (c === 'w' ? '백' : '흑'),
      seatOf = () => (game.turn() === me ? 0 : 1);
    const index = (s) => {
      const raw = (8 - Number(s[1])) * 8 + s.charCodeAt(0) - 97;
      return flip() ? 63 - raw : raw;
    };
    const square = (i) => {
      const raw = flip() ? 63 - i : i;
      return files[raw % 8] + (8 - Math.floor(raw / 8));
    };
    const rect = (sq) => ui.cell(index(sq))?.getBoundingClientRect();
    const replay = (list) => {
      game.reset();
      for (const san of list) game.move(san);
    };
    // Undo: the whole game as SAN, put back by replaying it (auto: false; play() keeps a checkpoint).
    ui.undo(
      () => ({ me, moves: game.history() }),
      (s) => {
        selected = null;
        promos = null;
        replay(s.moves);
      },
      { auto: false },
    );
    ui.save(() => ({ me, moves: game.history() }));
    ui.restore((s) => {
      if (s.me !== 'w' && s.me !== 'b') throw Error('side');
      me = ui.duo ? 'w' : s.me;
      replay(s.moves);
    });
    const think = () => bestMove(game, levels[ui.level] || levels.normal);
    const find = (b) =>
      b && game.moves({ verbose: true }).find((m) => m.from === b.from && m.to === b.to && (m.promotion || undefined) === b.promotion);
    ui.ai(() => {
      if(ui.level==='hard'||ui.level==='hell')return ()=>{
        const fen=game.fen(),history=game.history({verbose:true}).map(m=>m.from+m.to+(m.promotion||''));
        stockfishMove(history,ui.level,ui.signal).catch(()=>ui.signal.aborted?null:bestMove(game,levels[ui.level])).then(b=>{
          if(!b||ui.signal.aborted||fen!==game.fen()||(ui.tv?ui.mine:game.turn()===me))return;
          const move=find(b);if(move){window.wwChessLast=b;play(move)}
        });
      };
      const b = think(),
        m = find(b);
      if (b && typeof window !== 'undefined') window.wwChessLast = b;
      return m ? () => play(m) : null;
    });
    ui.hint(() => {
      if (promos) return { el: ui.board.querySelector('.chess-promo .promo-choice'), message: '퀸 승격이 보통 가장 강해요' };
      const b = bestMove(game, levels.normal),
        m = find(b);
      if (!m) return null;
      return {
        el: [ui.cell(index(m.from)), ui.cell(index(m.to))],
        message: names[m.piece] + ' ' + m.from + '→' + m.to + (m.promotion ? ' 승격' : '') + ' 추천',
      };
    });
    // Before my first move I may change sides; the board starts over with the new colours.
    function choose(side) {
      if (side === me) return;
      me = side;
      try {
        localStorage.setItem(sideKey, side);
      } catch {}
      selected = null;
      promos = null;
      game.reset();
      ui.undo(
        () => ({ me, moves: game.history() }),
        (s) => {
          selected = null;
          promos = null;
          replay(s.moves);
        },
        { auto: false },
      );
      ui.sfx('tick');
      ui.buzz('tap');
      ui.paint(seatOf());
    }
    // A moved man starts from where it stood. The delta goes into the board's own frame, which
    // the quarter-turned 가로 view rotates by 90 degrees.
    function travel(cell, from) {
      if (!cell || !from) return;
      const to = cell.getBoundingClientRect();
      let x = from.left - to.left,
        y = from.top - to.top;
      if (document.documentElement.classList.contains('card-landscape') && matchMedia('(orientation: portrait)').matches)
        [x, y] = [y, -x];
      if (Math.abs(x) + Math.abs(y) > 2) ui.fx(cell, 'slide', { x: Math.round(x), y: Math.round(y) });
    }
    function play(m) {
      const mover = ui.turn;
      if (ui.mine) ui.checkpoint();
      const from = rect(m.from),
        done = game.move(m),
        side = done.flags.includes('k') ? 'hf' : done.flags.includes('q') ? 'ad' : '',
        rook = side && { from: side[0] + done.from[1], to: side[1] + done.from[1] },
        rookFrom = rook && rect(rook.from),
        check = game.isCheck(),
        mate = game.isCheckmate();
      selected = null;
      promos = null;
      // A weighted wooden man set down; a capture is a heavier hit, castling two knocks.
      // The knock waits for the slide to land; check and promotion follow it.
      if (rook) ui.seq('knock', 2, { step: 0.1, rise: -2, delay: 0.06 });
      else ui.sfx(done.captured ? 'thock' : 'knock', { delay: 0.06 });
      if (done.promotion) ui.sfx('crown', { delay: 0.16 });
      if (check && !mate) ui.sfx('check', { delay: 0.2 });
      if (!mover) {
        if (done.promotion || check) ui.buzz('heavy');
        else if (done.captured) ui.buzz('capture');
      } else if (check) ui.buzz('heavy');
      ui.paint(seatOf());
      const to = ui.cell(index(done.to));
      travel(to, from);
      if (rook) travel(ui.cell(index(rook.to)), rookFrom);
      if (done.captured) {
        const taken = done.flags.includes('e') ? done.to[0] + done.from[1] : done.to,
          tray = ui.board.querySelector('.chess-tray.' + (mover ? 'theirs' : 'mine'));
        ui.fx(ui.cell(index(taken)), 'capture', { delay: 90 });
        ui.fx([...(tray?.querySelectorAll('.man-' + done.captured) || [])].pop(), 'pop', { delay: 120 });
        ui.fx(tray?.querySelector('.tray-balance'), 'bump', { delay: 120 });
      }
      if (done.promotion) ui.fx(to, 'glow', { delay: 140 });
      if (check) ui.fx(ui.board.querySelector('.board-grid .cell.in-check'), 'glow', { color: '#ff5a3a', delay: 180 });
    }
    // Captured men sit in a tray beside the side that took them, with the material balance.
    function tray(side, taken, balance, past) {
      const mine = side === me,
        row = element('div', 'chess chess-tray ' + (mine ? 'mine' : 'theirs'));
      if (game.turn() === side && !game.isGameOver()) row.classList.add('to-move');
      row.append(element('span', 'tray-seat', (mine ? seats[0] : seats[1]) + ' · ' + color(side)));
      const men = element('span', 'tray-men');
      men.setAttribute('aria-label', (ui.duo ? seats[mine ? 0 : 1] + '이(가)' : mine ? '내가' : 'AI가') + ' 잡은 말 ' + taken.length + '개');
      const look = side === 'w' ? 'ebony' : 'ivory';
      for (const t of 'qrbnp') {
        const n = taken.filter((x) => x === t).length;
        if (!n) continue;
        const group = element('span', 'tray-group');
        for (let k = 0; k < n; k++) group.append(element('i', look + ' man-' + t));
        men.append(group);
      }
      row.append(men, element('b', 'tray-balance', balance > 0 ? '+' + balance : ''));
      // Until my first move: 백 / 흑, a small switch at the end of my own tray.
      if (mine && !ui.duo && !past.some((m) => m.color === me) && !ui.ended) {
        const pick = element('span', 'chess-side');
        pick.setAttribute('role', 'group');
        pick.setAttribute('aria-label', '내 진영');
        for (const c of 'wb') {
          const key = element('button', 'side-key' + (c === me ? ' on' : ''), color(c));
          key.type = 'button';
          key.setAttribute('aria-pressed', String(c === me));
          key.setAttribute('aria-label', color(c) + '으로 두기' + (c === 'w' ? ' (선공)' : ''));
          key.onclick = () => choose(c);
          pick.append(key);
        }
        row.append(pick);
      }
      ui.board.append(row);
    }
    // The move list: the last moves in one line; open it for the whole game in numbered pairs.
    function record(past) {
      const log = element('details', 'chess-log');
      log.open = logOpen;
      log.addEventListener('toggle', () => (logOpen = log.open));
      const sans = past.map((m) => m.san),
        pairs = [];
      for (let k = 0; k < sans.length; k += 2) pairs.push(k / 2 + 1 + '. ' + sans.slice(k, k + 2).join(' '));
      const tail = sans.length ? pairs.slice(-2).join(' ') : '아직 둔 수가 없어요';
      const summary = element('summary', '', '기보 ');
      summary.append(element('span', 'chess-log-tail', tail));
      log.append(summary, element('p', 'chess-log-all', pairs.join('  ') || '—'));
      ui.board.append(log);
    }
    return () => {
      // A fresh game with me as black: the AI (white) opens.
      if (!ui.turn && !ui.ended && !game.isGameOver() && game.turn() !== me)
        queueMicrotask(() => !ui.signal.aborted && !ui.turn && game.turn() !== me && ui.paint(1));
      const raw = game.board().flat(),
        board = flip() ? raw.slice().reverse() : raw,
        opts = ui.turn || game.turn() === me ? game.moves({ verbose: true }) : [],
        past = game.history({ verbose: true }),
        check = game.isCheck(),
        foe = me === 'w' ? 'b' : 'w',
        // Whose men take taps now: mine against the AI, the side to move at one device.
        now = ui.duo ? game.turn() : me;
      const moves = opts.map((m) => ({
        from: index(m.from),
        to: index(m.to),
        m,
        weight: (values[m.captured] || 0) * 10 + (m.san.includes('#') ? 1000 : m.san.includes('+') ? 2 : 0) + (values[m.promotion] || 0),
      }));
      const byWhite = past.filter((m) => m.captured && m.color === 'w').map((m) => m.captured),
        byBlack = past.filter((m) => m.captured && m.color === 'b').map((m) => m.captured),
        worthOf = (list) => list.reduce((a, t) => a + values[t], 0),
        balance = worthOf(byWhite) - worthOf(byBlack),
        took = { w: byWhite, b: byBlack },
        lead = { w: balance, b: -balance };
      ui.score(
        check && !game.isGameOver()
          ? '체크!'
          : past.length
            ? Math.ceil(past.length / 2) + '수 · ' + game.history().slice(-2).join(' ')
            : ui.duo ? '백 선공 · ' + seats[0] + ' 백 · ' + seats[1] + ' 흑' : '백 선공 · 나는 ' + color(me),
      );
      tray(foe, took[foe], lead[foe], past);
      moveBoard(
        ui,
        board.map((pc) => (pc ? icons[pc.type] : '')),
        8,
        promos ? [] : moves,
        selected,
        (v) => (selected = v),
        (m) => {
          if (m.m.promotion && ui.mine) {
            promos = moves.filter((o) => o.from === m.from && o.to === m.to);
            // A short rising call: the choice opens over the board, the board stays put.
            ui.seq('tick', 2, { step: 0.07, rise: 5 });
            ui.buzz('tap');
            ui.paint();
          } else play(m.m);
        },
        'checker chess' + (flip() ? ' flipped' : ''),
        (i) =>
          (((i % 8) + Math.floor(i / 8)) % 2 ? 'dark ' : 'light ') +
          (board[i] ? (board[i].color === 'w' ? 'ivory' : 'ebony') + ' man-' + board[i].type : 'empty'),
      );
      const grid = [...ui.board.querySelectorAll('.board-grid.chess')].pop(),
        cells = [...grid.children],
        last = past[past.length - 1],
        mine = new Set(moves.map((m) => m.from));
      // Small landscape squares: a tap that just misses a marked square, on a square that cannot act, still lands.
      snapTaps(grid, () => false, 22, true);
      // File letters and rank numbers ride on an overlay that never takes a tap.
      const coords = element('div', 'chess-coords');
      coords.setAttribute('aria-hidden', 'true');
      for (let k = 0; k < 8; k++) {
        // a1 is a dark square: label colours follow the square they sit on (h8, its mirror, too).
        const f = element('i', 'file' + (k % 2 ? '' : ' on-dark'), files[flip() ? 7 - k : k]),
          r = element('i', 'rank' + (k % 2 ? ' on-dark' : ''), String(flip() ? k + 1 : 8 - k));
        f.style.gridArea = '8 / ' + (k + 1);
        r.style.gridArea = k + 1 + ' / 1';
        coords.append(f, r);
      }
      grid.append(coords);
      if (last) {
        cells[index(last.from)]?.classList.add('last-move');
        cells[index(last.to)]?.classList.add('last-move');
      } else grid.classList.add('no-last-move');
      const mated = game.isCheckmate();
      cells.forEach((cell, i) => {
        const pc = board[i];
        cell.setAttribute('aria-label', square(i) + (pc ? ' ' + color(pc.color) + ' ' + names[pc.type] : ''));
        if(ui.mine&&!promos)cell.addEventListener('table-preview',({detail})=>{
          const hits=moves.filter(m=>m.from===selected&&m.to===i);
          const routes=hits.length?hits:moves.filter(m=>m.from===i);
          detail.marks=[...new Set(routes.map(m=>cells[m.to]))];
          const forcing=routes.filter(m=>/[+#]/.test(m.m.san));
          if(forcing.length){detail.marks=forcing.map(m=>cells[m.to]);detail.message='체크 · '+forcing.map(m=>m.m.san).join(' / ')}
          else detail.message=hits.length?hits.map(m=>m.m.san).join(' / '):'이동 가능 '+detail.marks.length+'곳';
        });
        if (pc?.type === 'k' && pc.color === game.turn() && check) cell.classList.add('in-check', ...(mated ? ['mated'] : []));
        if (promos) return void ui.why(cell, '판 위에 뜬 승격 말을 먼저 고르세요.');
        if (cell.matches('button')) return;
        if (pc && pc.color !== now)
          ui.why(
            cell,
            selected !== null
              ? '그 말은 지금 잡을 수 없어요. 표시된 칸을 고르세요.'
              : ui.duo
                ? '지금은 ' + seats[ui.turn] + '(' + color(now) + ') 차례예요. ' + color(now) + ' 말을 골라 주세요.'
                : color(pc.color) + ' 말은 AI의 말이에요. ' + color(me) + ' 말을 골라 주세요.',
          );
        else if (pc && !mine.has(i))
          ui.why(cell, check ? '체크예요! 킹을 지키는 수만 둘 수 있어요.' : names[pc.type] + '은(는) 지금 움직일 수 있는 칸이 없어요.');
        else if (!pc && selected === null)
          ui.why(cell, check ? '체크예요! 킹을 지킬 말을 먼저 고르세요.' : '먼저 움직일 ' + color(now) + ' 말을 고르세요.');
      });
      tray(me, took[me], lead[me], past);
      record(past);
      if (promos) {
        ui.status('승격할 말을 고르세요');
        cells[promos[0].to]?.classList.add('target');
        // The four choices float over the board's lower half, so nothing moves under the thumb.
        const row = element('div', 'row chess chess-promo');
        grid.append(row);
        for (const c of promos.slice().sort((x, y) => values[y.m.promotion] - values[x.m.promotion]))
          ui.button(
            row,
            icons[c.m.promotion],
            () => play(c.m),
            'promo-choice ' + (now === 'w' ? 'ivory' : 'ebony') + ' man-' + c.m.promotion,
            0,
            names[c.m.promotion] + '(으)로 승격',
          );
      } else if (ui.mine && selected !== null && board[selected])
        ui.status((check ? '체크! ' : '') + names[board[selected].type] + ' · 표시된 칸으로 이동');
      else if (ui.mine && check) ui.status('체크! 킹을 지키세요');
      else if (ui.duo && !game.isGameOver()) ui.status(seats[ui.turn] + '(' + color(now) + ') 차례 · 말을 고르세요');
      if (game.isGameOver()) {
        const why = mated
          ? '체크메이트'
          : game.isStalemate()
            ? '스테일메이트'
            : game.isInsufficientMaterial()
              ? '기물 부족'
              : game.isThreefoldRepetition()
                ? '같은 국면 세 번'
                : '50수 규칙';
        // The side to move is the one mated.
        ui.victor(mated ? (game.turn() === me ? 1 : 0) : -1);
        const result = document.querySelector('#result');
        result.textContent = why + ' · ' + result.textContent + ' · ' + Math.ceil(past.length / 2) + '수';
        ui.status(result.textContent);
        if (mated && game.turn() !== me) ui.record('최단 메이트', Math.ceil(past.length / 2), { better: 'low', text: Math.ceil(past.length / 2) + '수' });
      }
    };
  },
);

import { register, range, random, seats, element } from './ww-core.js';
import { snapTaps, scoreParts, centre, slideIn, hop, verdict, setting } from './ww-paths.js';
const calm = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
// Dice rattle in the cup, then are thrown and land at `land` ms, when the 'die' cue plays.
const land = 330;
function tumble(dice) {
  if (calm.matches) return;
  [...dice].forEach((el, k) =>
    el.animate?.(
      [
        { rotate: '0deg', translate: '0 0', scale: '0.84', opacity: 0.55 },
        { rotate: '-16deg', translate: '-3px 1px', scale: '0.84', opacity: 0.55, offset: 0.18 },
        { rotate: '14deg', translate: '3px -1px', scale: '0.84', opacity: 0.55, offset: 0.36 },
        { rotate: '-10deg', translate: '-2px 0', scale: '0.86', opacity: 0.6, offset: 0.5 },
        { rotate: (k % 2 ? 280 : -300) + 'deg', translate: '0 -16px', scale: '1.12', opacity: 1, offset: 0.66 },
        { rotate: '0deg', translate: '0 0', scale: '1.04', opacity: 1, offset: 0.8 },
        { rotate: '0deg', translate: '0 0', scale: '1', opacity: 1 },
      ],
      { duration: land / 0.8 + k * 40, easing: 'ease-out' },
    ),
  );
}
// A pass button appears where the roll button was; a quick second tap on roll must not pass.
function guard(el, since) {
  const wait = 450 - (performance.now() - since);
  if (!(wait > 0) || el.disabled) return;
  el.disabled = true;
  setTimeout(() => (el.disabled = false), wait);
}
register(
  13,
  '6을 굴려 말을 출발시킵니다. 이 판은 출발 칸을 0으로 세고 바깥길 51칸과 홈 6칸을 지나 57번째에 완주합니다. 상대 말을 잡으면 시작점으로 돌려보냅니다. 정확한 눈으로 네 말을 모두 완주시키세요. 6이 나오면 한 번 더 굴립니다. 규칙 창에서 2~4인을 고를 수 있고, 나머지 자리는 AI가 맡습니다.',
  (ui) => {
    // Two to four seats. Each seat starts from one arm of the cross (quarter turns from mine,
    // clockwise: jade, gold, coral, blue); two seats sit opposite each other.
    const duo = ui.duo,
      seated = ui.tv ? ui.tv.seats : duo ? 2 : setting('ludo-seats', 2, [2, 3, 4]),
      arms = seated === 2 ? [0, 2] : range(seated),
      tones = ['jade', 'gold', 'coral', 'blue'],
      pawnOf = (s) => ['jade', 'gold', 'red', 'blue'][arms[s]],
      rivals = (p) => range(seated).filter((s) => s !== p),
      // "상대" at a table for two, the seat's name with more.
      who = (s) => duo ? seats[s] : (s ? (seated === 2 ? '상대' : seats[s]) : '나');
    const pos = arms.map(() => Array(4).fill(-1)),
      safe = [0, 8, 13, 21, 26, 34, 39, 47];
    const ring = (p, n) => (n + arms[p] * 13) % 52;
    let die = 0,
      moved = null,
      rolledAt = 0,
      again = false,
      // What the AI did since my last roll, read back in the status when my turn comes.
      recap = [];
    // The chance that a rival pawn lands on side p's square `at` with its next throw.
    function danger(p, at) {
      if (at < 0 || at >= 52) return 0;
      const spot = ring(p, at);
      if (safe.includes(spot)) return 0;
      let risk = 0;
      for (const r of rivals(p))
        for (const o of pos[r]) {
          if (o < 0 || o >= 52) continue;
          const d = (spot - ring(r, o) + 52) % 52;
          if (d >= 1 && d <= 6 && o + d < 52) risk += 1 / 6;
        }
      return Math.min(1, risk);
    }
    // Resume after reload: the pawns, the die on the table and what the AI did since my roll.
    ui.save(() => ({ seated, pos: pos.map((list) => list.slice()), die, again, moved, recap: recap.slice() }));
    ui.restore((s) => {
      const square = (n) => Number.isInteger(n) && n >= -1 && n <= 57;
      // A game saved with another number of seats is not this game.
      if (s.seated !== seated || !Array.isArray(s.pos) || s.pos.length !== seated || !s.pos.every((list) => Array.isArray(list) && list.length === 4 && list.every(square)))
        throw Error('saved with another table');
      s.pos.forEach((list, k) => (pos[k] = list.slice()));
      die = Number.isInteger(s.die) && s.die >= 0 && s.die <= 6 ? s.die : 0;
      again = !!s.again;
      moved = s.moved && s.moved.s >= 0 && s.moved.s < seated && s.moved.i >= 0 && s.moved.i < 4 ? { s: s.moved.s, i: s.moved.i } : null;
      recap = Array.isArray(s.recap) ? s.recap.filter((t) => typeof t === 'string').slice(-12) : [];
    });
    // AI: how much it likes moving a pawn from n to dest. Easy: the furthest run. Normal: captures,
    // safe squares, the home column and finishing. Hard: also the risk of being hit where it lands
    // and the risk it leaves behind.
    function liking(p, n, dest) {
      if (ui.level === 'easy') return dest === 57 ? 100 : n < 0 ? 60 : dest;
      let v = (n < 0 ? 14 : dest - n) + (dest === 57 ? 40 : 0) + (dest >= 52 && n < 52 ? 12 : 0);
      if (dest < 52) {
        const spot = ring(p, dest);
        const struck = rivals(p).flatMap((r) => pos[r].filter((o) => o >= 0 && o < 52 && ring(r, o) === spot));
        if (struck.length && !safe.includes(spot)) v += 35 + Math.max(...struck) * 0.4;
        if (safe.includes(spot)) v += 8;
      }
      if (ui.level==='hell') {
        const risk=danger(p,dest);
        // Account for every pawn that would be sent home by the same hit.
        const group=pos[p].filter(x=>x===dest).length+1;
        v += danger(p,n)*(18+Math.max(0,n)) - risk*group*(18+dest);
        if (dest<52 && !safe.includes(ring(p,dest))) {
          const trapped=rivals(p).flatMap(r=>pos[r].filter(o=>o>=0 && o<52 && ring(r,o)===ring(p,dest)));
          if(trapped.length) v+= trapped.reduce((a,x)=>a+x,0)*.65 + 9*(trapped.length-1);
        }
        // A six grants another roll. Taking a reserve out now avoids a later wait.
        if(n<0)v+=14;
        if(dest>=52 && dest!==57)v+=4;
        if(dest===57 && pos[p].filter(x=>x!==57).length===1)return 1000;
      } else if (ui.level === 'hard') v += (danger(p, n) - danger(p, dest)) * (25 + Math.max(0, n));
      return v;
    }
    return () => {
      const p = ui.turn;
      // Every pawn's move for the current roll; the pawn list and the board share it.
      const plans = pos[p].map((n, i) => {
        const dest = n < 0 ? (die === 6 ? 0 : -1) : n + die;
        return { i, n, dest, legal: !!die && dest >= 0 && dest <= 57 };
      });
      const count = plans.filter((m) => m.legal).length;
      function advance(i, dest) {
        const d = die,
          n = pos[p][i],
          before = pos.map((list) => list.slice());
        die = 0;
        pos[p][i] = dest;
        moved = { s: p, i };
        if (dest < 52 && !safe.includes(ring(p, dest)))
          for (const r of rivals(p))
            pos[r] = pos[r].map((o) => (o >= 0 && o < 52 && ring(r, o) === ring(p, dest) ? -1 : o));
        // Every pawn sent home: { s: its seat, k: its number }.
        const hit = rivals(p).flatMap((r) => before[r].flatMap((o, k) => (pos[r][k] !== o ? [{ s: r, k }] : []))),
          mineHit = hit.filter((h) => !h.s);
        // Out of the yard with a pop, or square by square, a tap per square a little higher each time.
        const path = n < 0 ? [-1, 0] : range(dest - n + 1).map((k) => n + k),
          arrive = n < 0 ? 0.12 : (path.length - 1) * 0.07;
        if (n < 0) {
          ui.sfx('pop');
          ui.sfx('peg', { delay: 0.12 });
        } else ui.seq('peg', path.length - 1, { step: 0.07, rise: 1, delay: 0.07 });
        if (hit.length) {
          ui.sfx('punch', { delay: arrive });
          ui.buzz(!p || duo ? 'capture' : mineHit.length ? 'heavy' : null);
        } else if (dest === 57) {
          ui.sfx('chime', { delay: arrive });
          if (!p) ui.buzz('heavy');
        } else if (n >= 0 && dest < 52 && safe.includes(ring(p, dest))) ui.sfx('lock', { delay: arrive, gain: 0.5 });
        again = d === 6;
        if (p || duo) recap.push((seated > 2 ? seats[p] + ' ' : '') + d + ' → ' + (i + 1) + '번 말' + (n < 0 ? ' 출발' : dest === 57 ? ' 완주' : '') + (duo && hit.length ? ', ' + seats[1 - p] + ' 말을 잡음' : mineHit.length ? ', 내 말을 잡음' : hit.length ? ', ' + seats[hit[0].s] + ' 말을 잡음' : ''));
        ui.hold(arrive * 1000 + (hit.length ? 300 : 80));
        ui.paint(d === 6 ? p : (p + 1) % seated);
        const track = ui.board.querySelector('.ludo-board'),
          cell = (s, at, k) => track?.children[where(s, at, k)],
          pawn = (s, at, k) => cell(s, at, k)?.querySelector('.' + pawnOf(s) + '-pawn');
        hop(pawn(p, dest, i), path.map((at) => centre(cell(p, at, i))), n < 0 ? 120 : 70);
        for (const h of hit) slideIn(ui, pawn(h.s, -1, h.k), centre(cell(p, dest, i)), arrive * 1000);
        if (hit.length) {
          ui.fx(cell(p, dest, i), 'capture', { delay: arrive * 1000, color: p ? '#ff6b4a' : undefined });
          ui.status(
            duo
              ? seats[p] + '이(가) ' + seats[1 - p] + ' 말을 잡아 집으로 보냈어요!'
            : !p
              ? '상대 말을 잡아 집으로 보냈어요!'
              : mineHit.length
                ? '내 ' + (mineHit[0].k + 1) + '번 말이 잡혀 집으로 돌아갔어요'
                : seats[p] + '이 ' + seats[hit[0].s] + '의 말을 잡았어요',
          );
        }
        if (dest === 57) {
          ui.fx(cell(p, dest, i), 'glow', { delay: arrive * 1000 });
          ui.fx(document.querySelectorAll('#score .score-part')[p], 'bump', { delay: arrive * 1000 });
        }
        if (pos[p].every((v) => v === 57)) verdict(ui, p, '네 말이 모두 완주했어요');
      }
      scoreParts(ui, ...pos.map((list, s) => (s ? '' : '완주 ') + who(s) + ' ' + list.filter((n) => n === 57).length));
      const track = ui.grid(15, 'ludo-board'),
        cells = range(225).map(() => ({ cls: 'blank', text: '' }));
      const quadrant = (x, y, c) => {
        for (let dy = 0; dy < 6; dy++)
          for (let dx = 0; dx < 6; dx++) cells[(y + dy) * 15 + x + dx].cls = c;
      };
      quadrant(0, 0, 'jade');
      quadrant(9, 0, 'gold');
      quadrant(0, 9, 'blue');
      quadrant(9, 9, 'coral');
      const quarter = [
        [1, 6],
        [2, 6],
        [3, 6],
        [4, 6],
        [5, 6],
        [6, 5],
        [6, 4],
        [6, 3],
        [6, 2],
        [6, 1],
        [6, 0],
        [7, 0],
        [8, 0],
      ];
      function rotate(x, y, n) {
        for (let i = 0; i < n; i++) [x, y] = [14 - y, x];
        return y * 15 + x;
      }
      for (let side = 0; side < 4; side++) {
        for (const x of [2,4]) for (const y of [2,4]) cells[rotate(x,y,side)].home = true;
      }
      const route = range(4).flatMap((i) => quarter.map(([x, y]) => rotate(x, y, i)));
      route.forEach((i, k) => (cells[i] = { cls: 'road' + (k % 13 ? '' : ' start'), text: safe.includes(k) ? '★' : '' }));
      for (const a of arms) cells[route[a * 13]].cls += ' ' + tones[a] + '-start';
      // The middle 3x3 is the shared home: four coloured triangles, one per arm.
      for (let dy = 0; dy < 3; dy++)
        for (let dx = 0; dx < 3; dx++)
          cells[(6 + dy) * 15 + 6 + dx] = { cls: 'centre', text: '', spot: dx * 50 + '% ' + dy * 50 + '%' };
      const where = (s, n, i) => {
        const offset = arms[s];
        return n < 0
          ? rotate(2 + (i % 2) * 2, 2 + Math.floor(i / 2) * 2, offset)
          : n < 52
            ? route[ring(s, n)]
            : rotate(1 + n - 52, 7, offset);
      };
      range(seated).forEach((s) => {
        const offset = arms[s];
        // The last step of the home column (j = 6) lies in the centre triangle.
        for (let j = 1; j < 6; j++)
          cells[rotate(j, 7, offset)] = { cls: tones[offset], text: '' };
        pos[s].forEach((n, i) => {
          const c = cells[where(s, n, i)];
          if (!c.pieces) c.pieces = [];
          c.pieces.push(s ? '○' : '●');
          (c.who ||= []).push({ s, i });
        });
      });
      // Where each movable pawn would land, and whether it would send a rival home.
      if (die && ui.mine)
        for (const m of plans) {
          if (!m.legal) continue;
          const c = cells[where(p, m.dest, m.i)];
          c.dest ||= m;
          if (m.dest < 52 && !safe.includes(ring(p, m.dest)) && c.who?.some((w) => w.s !== p))
            c.hit = true;
        }
      const idle = !die
        ? '먼저 주사위를 굴리세요.'
        : count
          ? '빛나는 말이나 금색 점이 찍힌 칸을 누르세요.'
          : '움직일 말이 없어요. 차례 넘기기를 누르세요.';
      cells.forEach((c) => {
        const own = c.who?.filter((w) => w.s === p).map((w) => plans[w.i]) || [];
        const ready = ui.mine && own.find((m) => m.legal);
        // A pawn that can move, or the square where one would land: either tap moves it.
        const go = ready || (ui.mine && c.dest);
        const cell = ui.button(
          track,
          c.pieces ? c.pieces.join('') : c.text,
          go ? () => advance(go.i, go.dest) : null,
          'ludo-cell ' +
            c.cls +
            (c.home ? ' pawn-socket' : '') +
            (c.text === '★' ? ' safe' : '') +
            (ready ? ' movable' : '') +
            (c.dest ? ' ludo-dest' + (c.hit ? ' ludo-hit' : '') : '') +
            (moved && c.who?.some((w) => w.s === moved.s && w.i === moved.i) ? ' last-move' : ''),
          0,
          c.who
            ? c.who.map((w) => (w.s || duo ? who(w.s) + ' ' : '내 ') + (w.i + 1) + '번 말').join(', ')
            : c.dest
              ? c.dest.i + 1 + '번 말이 갈 칸'
              : undefined,
        );
        if(go) cell.addEventListener('table-preview',({detail})=>{
          const at=where(p,go.dest,go.i),spot=ring(p,go.dest);
          detail.marks=[track.children[at]];
          const protectedSpot=go.dest>=52||safe.includes(spot);
          const risk=new Set();
          if(!protectedSpot)pos.forEach((row,q)=>{
            if(p===q)return;
            for(const n of row)if(n>=0&&n<52)for(let d=1;d<=6&&n+d<52;d++)
              if(ring(q,n+d)===spot)risk.add(d);
          });
          detail.message=protectedSpot?'안전 칸':risk.size?'한 번에 잡힐 수 있는 눈 '+[...risk].sort().join(' · '):'현재 한 번에 닿는 상대 말 없음';
        });
        if (c.spot) cell.style.backgroundPosition = c.spot;
        if (c.pieces) {
          cell.classList.add('ludo-men');
          // One full-size pawn per side; a stack shows its size, a single pawn its number.
          for (const s of range(seated)) {
            const list = c.who.filter((w) => w.s === s);
            if (!list.length) continue;
            const pawn = element('i', pawnOf(s) + '-pawn');
            if (list.length > 1) pawn.dataset.stack = '×' + list.length;
            else if (s === (duo ? p : 0)) pawn.dataset.n = list[0].i + 1;
            cell.append(pawn);
          }
          if (new Set(c.who.map((w) => w.s)).size > 1) cell.classList.add('ludo-shared');
        }
        if (go || !ui.mine) return;
        const mine = own[0];
        ui.why(
          cell,
          !c.pieces
            ? idle
            : !mine
              ? duo
                ? (p ? '초록 말은 1P의 말이에요. 빨간' : '빨간 말은 2P의 말이에요. 초록') + ' 말을 움직이세요.'
              : (seated === 2 ? '빨간 말은' : '다른 색 말은') + ' AI의 말이에요. 초록 말을 움직이세요.'
              : !die
                ? '먼저 주사위를 굴리세요.'
                : mine.n === 57
                  ? '이미 완주한 말이에요.'
                  : mine.n < 0
                    ? '6이 나와야 출발할 수 있어요.'
                    : '정확한 눈으로만 완주할 수 있어요. ' + (57 - mine.n) + '칸 남았어요.',
        );
      });
      snapTaps(track, (el) => el.matches('.ludo-men'));
      // Die and controls share one tray, so the primary action stays in one place.
      const tray = ui.row();
      tray.classList.add('ludo-tray');
      ui.button(
        tray,
        die ? String(die) : '?',
        null,
        'die ' + (die ? 'face-' + die : 'idle'),
        0,
        die ? '주사위 ' + die : '주사위 굴리기 전',
      );
      if (!die) {
        if (ui.mine)
          ui.status(
            duo
              ? seats[p] + ' 차례 · ' + (again ? '6이 나와서 한 번 더 굴려요' : recap.length ? '방금 ' + recap.at(-1) + ' · 주사위를 굴리세요' : '주사위를 굴리세요')
            : recap.length
              ? (seated === 2 ? seats[1] + ': ' : '') + recap.join(', ') + ' · 주사위를 굴리세요'
              : again
                ? '6이 나와서 한 번 더 굴려요'
                : '주사위를 굴리세요',
          );
        ui.button(
          tray,
          '주사위 굴리기',
          () => {
            die = 1 + random(6);
            if (ui.mine) recap = [];
            rolledAt = performance.now();
            // Rattle in the cup, then the throw; a six earns a bright flourish.
            ui.sfx('shake');
            ui.sfx('die', { delay: land / 1000 });
            if (die === 6) ui.sfx('spark', { delay: land / 1000 + 0.1, gain: 0.7 });
            ui.hold(land + 120);
            ui.paint();
            tumble(ui.board.querySelectorAll('.ludo-tray .die'));
          },
          'primary',
        );
      } else {
        ui.status(
          (ui.turn || duo ? seats[p] + ' · ' : '') +
            '주사위 ' +
            die +
            (!ui.mine ? '' : count ? (die === 6 ? '! 빛나는 말을 누르세요' : ' · 빛나는 말을 누르세요') : ' · 움직일 말이 없어요'),
        );
        // The roll button's place stays taken, so the die never shifts sideways under the thumb.
        if (count) ui.why(ui.button(tray, '말을 고르세요', null, 'primary idle'), !ui.mine ? undefined : '빛나는 말이나 금색 점이 찍힌 칸을 누르세요.');
      }
      // The four pawn buttons are always on the table (dimmed before the roll), so rolling never
      // moves the board under the finger. They are the tap equivalent of the board pawns.
      const row = ui.row();
      row.classList.add('ludo-pawns');
      for (const { i, n, dest, legal } of plans) {
        const now = n < 0 ? '대기' : n === 57 ? '완주' : n + '칸',
          next = legal ? ' → ' + (dest === 57 ? '완주' : dest ? dest + '칸' : '출발') : '';
        const pick = ui.button(
          row,
          '',
          legal ? () => advance(i, dest) : null,
          'pawn-pick ' + pawnOf(p) + (legal ? ' movable' : ''),
          legal ? liking(p, n, dest) : 0,
          (p || duo ? who(p) + ' ' : '내 ') + (i + 1) + '번 말 · ' + now + next,
        );
        pick.append(element('b', 'pick-no', String(i + 1)), element('span', 'pick-way', now + next));
        if (!legal && ui.mine)
          ui.why(
            pick,
            !die
              ? '먼저 주사위를 굴리세요.'
              : n === 57
                ? '이미 완주한 말이에요.'
                : n < 0
                  ? '6이 나와야 출발할 수 있어요.'
                  : '정확한 눈으로만 완주할 수 있어요.',
          );
      }
      if (die && !count) {
        const pass = ui.button(
          tray,
          '차례 넘기기',
          () => {
            if (p || duo) recap.push((seated > 2 ? seats[p] + ' ' : '') + die + ', 움직일 말 없음');
            die = 0;
            again = false;
            ui.sfx('miss', { gain: 0.45 });
            if (!p) ui.buzz('tap');
            ui.paint((p + 1) % seated);
          },
          'primary',
        );
        if (ui.mine) guard(pass, rolledAt);
      }
    };
  },
  { options: [{ key: 'ludo-seats', label: '인원', list: [[2, '2인'], [3, '3인'], [4, '4인']], fallback: 2 }] },
);
register(
  14,
  '주사위 눈으로 말을 옮기고, 상대 말 하나만 있는 지점에 착지하면 잡습니다. 잡힌 말을 먼저 복귀시켜야 합니다. 말 열다섯 개를 모두 홈에서 빼면 승리합니다. 규칙 창에서 3점·5점 매치를 고르면 더블링 큐브를 씁니다: 굴리기 전에 더블을 제안하고, 상대는 받거나(판돈 두 배, 큐브를 가져감) 포기합니다. 갬몬은 두 배, 백개몬은 세 배이고, 매치 포인트 직전 한 판(크로퍼드)은 더블이 없습니다.',
  (ui) => {
    const start = Array(24).fill(0);
    for (const [i, n] of [
      [23, 2],
      [12, 5],
      [7, 3],
      [5, 5],
    ]) {
      start[i] = n;
      start[23 - i] = -n;
    }
    let points = start.slice(),
      bar = [0, 0],
      off = [0, 0],
      dice = [],
      opening = true;
    // Match play (규칙 창): first to `goal` points with the doubling cube; 1 is the single game,
    // which knows no cube and no gammons.
    const goal = setting('bg-match', 1, [1, 3, 5]),
      match = goal > 1;
    let tally = [0, 0],
      cube = 1,
      // Who may double next: -1 while the cube lies in the middle, else the seat that took it.
      owner = -1,
      // The seat that has offered a double and waits for the answer (-1: nobody).
      offer = -1,
      // The Crawford game: 0 not reached, 1 this game (no doubling), 2 played.
      crawford = 0,
      // A finished game of a match: { by, text }, until 다음 판 is pressed.
      between = null,
      games = 1;
    // A double may be offered before the roll by the seat that has access to the cube, never in
    // the Crawford game, and not when the doubler already wins the match at the cube as it stands.
    const canDouble = (p) =>
      match && !opening && !dice.length && offer < 0 && !between && crawford !== 1 && (owner < 0 || owner === p) && cube < 64 && tally[p] + cube < goal;
    // What seat p's win is worth on the cube: a gammon (the loser bore off nothing) twice, a
    // backgammon (and still has a checker on the bar or in the winner's home) three times.
    function stake(p) {
      const q = 1 - p,
        s = q ? -1 : 1;
      if (off[q]) return 1;
      return bar[q] || points.some((v, i) => v * s > 0 && (p ? 23 - i : i) < 6) ? 3 : 2;
    }
    function advances(b, captured, p, d) {
      const s = p ? -1 : 1,
        options = [],
        home = (i) => (p ? 23 - i : i);
      const allHome = !captured[p] && b.every((v, j) => v * s <= 0 || home(j) < 6);
      for (const from of captured[p] ? [p ? -1 : 24] : range(24).filter((i) => b[i] * s > 0)) {
        const to = from - s * d;
        if (to >= 0 && to < 24) {
          if (b[to] * s >= -1) options.push({ from, to, d });
        } else if (
          allHome &&
          (home(from) + 1 === d || !b.some((v, j) => v * s > 0 && home(j) > home(from)))
        )
          options.push({ from, to: p ? 24 : -1, d });
      }
      return options;
    }
    function apply(b, c, o, p, m) {
      const s = p ? -1 : 1;
      if (m.from < 0 || m.from > 23) c[p]--;
      else b[m.from] -= s;
      if (m.to < 0 || m.to > 23) o[p]++;
      else {
        if (b[m.to] === -s) {
          b[m.to] = 0;
          c[1 - p]++;
        }
        b[m.to] += s;
      }
    }
    // Keep only moves that allow the maximum usable dice, including the higher-die rule.
    function sequences(b, c, p, ds) {
      if (!ds.length) return [[]];
      const all = [];
      for (const d of new Set(ds))
        for (const m of advances(b, c, p, d)) {
          const a = b.slice(),
            k = c.slice(),
            rest = ds.slice();
          rest.splice(rest.indexOf(d), 1);
          apply(a, k, [0, 0], p, m);
          for (const path of sequences(a, k, p, rest)) all.push([m, ...path]);
        }
      if (!all.length) return [[]];
      const len = Math.max(...all.map((v) => v.length));
      return all.filter((v) => v.length === len);
    }
    // Board selection is view state only: a picked source point and the last move to mark.
    // `trail` keeps every step of the last player's turn until that player's next roll or the
    // other side's first move, so the AI's whole move stays readable when my turn starts.
    let pick = null,
      trail = [],
      trailBy = -1,
      // The dice as thrown this turn; spent ones stay in their slot, dimmed.
      rolled = [],
      rolledAt = 0,
      opener = '';
    const spot = (k) => (k === 'bar' ? '바' : k === 'off' ? '완주' : k + 1);
    // Pips: how far a side's checkers still have to travel (a checker on the bar counts 25).
    function pipsOf(b, c, p) {
      let n = c[p] * 25;
      b.forEach((v, i) => {
        if (!p && v > 0) n += v * (i + 1);
        if (p && v < 0) n -= v * (24 - i);
      });
      return n;
    }
    // The chance (of 36) that a checker d pips away hits a blot: direct shots, then combinations.
    const shot = [0, 11, 12, 14, 15, 15, 17, 6, 6, 5, 3, 2, 3];
    // AI: a position after its whole move, from side p. Pip lead, made points (home more), hits;
    // normal fears every blot alike, hard by the shots that see it and what a hit would cost.
    function judge(b, c, o, p) {
      const s = p ? -1 : 1,
        home = (i) => (p ? 23 - i : i),
        hard = (ui.level === 'hard' || ui.level === 'hell');
      if(ui.level==='hell'){
        // Once contact is impossible there is no value in building blocks.
        const last=b.reduce((at,n,i)=>n>0?i:at,-1);
        const first=b.findIndex(n=>n<0);
        if(!c[0]&&!c[1]&&(first<0||last<first)){
          const wasted=b.reduce((n,x,i)=>n+Math.max(0,x*s-2)*(home(i)<3?1:.2),0);
          return pipsOf(b,c,1-p)-pipsOf(b,c,p)+o[p]*2-wasted;
        }
      }
      let v = pipsOf(b, c, 1 - p) - pipsOf(b, c, p) + o[p] * 6 + c[1 - p] * 10;
      for (let i = 0; i < 24; i++) {
        const n = b[i] * s;
        if (n >= 2) v += 3 + (home(i) < 6 ? 4 : 0);
        if (ui.level==='hell' && n>=2) {
          if(home(i)<6)v+=c[1-p]*5;
          if(b[i+s]*s>=2)v+=3;
          v-=Math.max(0,n-3)*1.5;
        }
        if (n !== 1) continue;
        if (!hard) {
          v -= 5;
          continue;
        }
        let chance = 0;
        const from = [...(c[1 - p] ? [1 - p ? -1 : 24] : []), ...range(24).filter((j) => b[j] * s < 0)];
        for (const j of from) {
          const d = (i - j) * s;
          if (d >= 1 && d <= 12) chance += shot[d] / 36;
        }
        v -= Math.min(1, chance) * (25 - (home(i) + 1) + 10);
      }
      return v;
    }
    // The cube, from the seat about to roll: its lead in percent of its own pip count (the roll
    // is worth about four pips), and what each checker on the bar costs against the home board.
    function edge(p) {
      const mine = pipsOf(points, bar, p),
        theirs = pipsOf(points, bar, 1 - p),
        made = (q) => range(24).filter((i) => (q ? 23 - i : i) < 6 && points[i] * (q ? -1 : 1) >= 2).length;
      return ((theirs - mine + 4) * 100) / Math.max(1, mine) + bar[1 - p] * (2 + made(p)) * 2 - bar[p] * (2 + made(1 - p)) * 2;
    }
    // [the lead at which the AI doubles, the lead up to which it still takes].
    const cubeAt = { easy: [14, 22], normal: [10, 14], hard: [8, 12], hell: [9, 13] };
    function wantsDouble(p) {
      // After the Crawford game the trailer has nothing to lose: it doubles at once.
      if (crawford === 2 && tally[1 - p] === goal - 1) return true;
      const e = edge(p),
        deep = ui.level === 'hard' || ui.level === 'hell';
      // Too good: far ahead with a gammon in sight that the match still needs, it plays on.
      if (deep && e > 40 && !off[1 - p] && tally[p] + cube * 2 <= goal) return false;
      return e >= (cubeAt[ui.level] || cubeAt.normal)[0] + (owner === p ? 1 : 0);
    }
    // Seat q answers the other seat's double.
    function takes(q) {
      const d = 1 - q;
      // Dropping would hand over the match.
      if (tally[d] + cube >= goal) return true;
      // The leader one point from the match after Crawford is doubled every game: it gives up less easily.
      return edge(d) <= (cubeAt[ui.level] || cubeAt.normal)[1] + (crawford === 2 && tally[q] === goal - 1 ? 8 : 0);
    }
    let cur = null;
    ui.choose(() => {
      // The seat to move: the AI's (1) at the table.
      const p = ui.turn;
      if (cur?.answer) return takes(p) ? cur.answer.take : cur.answer.drop;
      if (cur?.double) return wantsDouble(p) ? cur.double : cur.roll;
      if (!dice.length || !cur?.moves.length) return null;
      const allowed = cur.moves;
      // 쉬움 judges a position as 보통 does, but moves one checker in four anywhere it may go.
      if (ui.level === 'easy' && Math.random() < 0.25) {
        const any = allowed[random(allowed.length)];
        return () => cur.play(any);
      }
      let best = null,
        top = -Infinity;
      const finals=new Map();
      for (const path of sequences(points, bar, p, dice)) {
        if (!path.length || !allowed.some((m) => m.from === path[0].from && m.to === path[0].to && m.d === path[0].d)) continue;
        const b = points.slice(),
          c = bar.slice(),
          o = off.slice();
        for (const m of path) apply(b, c, o, p, m);
        const v = judge(b, c, o, p);
        if(ui.level==='hell')finals.set(b.join(',')+'|'+c.join(','),{b,c,o,v,move:path[0]});
        if (v > top) (top = v), (best = path[0]);
      }
      // Compare the strongest positions against the opponent's best first die
      // across all 36 rolls, without reading the actual future dice.
      if(finals.size>1){
        top=-Infinity;
        for(const {b,c,o,v,move} of [...finals.values()].sort((a,b)=>b.v-a.v).slice(0,6)){
          const values=range(6).map(i=>{
            const replies=advances(b,c,1-p,i+1);
            return replies.length?Math.min(...replies.map(m=>{
              const bb=b.slice(),cc=c.slice(),oo=o.slice();
              apply(bb,cc,oo,1-p,m);
              return judge(bb,cc,oo,p);
            })):v;
          });
          let total=0;
          for(const a of values)for(const z of values)total+=Math.min(a,z);
          const result=o[p]===15?Infinity:.68*v+.32*total/36;
          if(result>top){top=result;best=move;}
        }
      }
      return best ? () => cur.play(best) : null;
    });
    // 무르기 steps back one checker at a time within my turn, until the AI throws its dice.
    const keep = () => ({
      points: points.slice(), bar: bar.slice(), off: off.slice(), dice: dice.slice(), rolled: rolled.slice(), trail: trail.slice(), trailBy, opening, opener,
      ...(match ? { m: { goal, tally: tally.slice(), cube, owner, offer, crawford, between, games } } : {}),
    });
    const put = (s) => {
      // A game saved before match play, or under another match length, is not this game.
      if ((s.m?.goal || 1) !== goal) throw Error('saved under another match length');
      if (match) {
        tally = [s.m.tally[0] | 0, s.m.tally[1] | 0];
        cube = [1, 2, 4, 8, 16, 32, 64].includes(s.m.cube) ? s.m.cube : 1;
        owner = s.m.owner === 0 || s.m.owner === 1 ? s.m.owner : -1;
        offer = s.m.offer === 0 || s.m.offer === 1 ? s.m.offer : -1;
        crawford = [0, 1, 2].includes(s.m.crawford) ? s.m.crawford : 0;
        between = s.m.between || null;
        games = s.m.games || 1;
      }
      points = s.points;
      bar = s.bar;
      off = s.off;
      dice = s.dice;
      rolled = s.rolled;
      trail = s.trail;
      trailBy = s.trailBy;
      opening = s.opening;
      opener = s.opener;
      pick = null;
    };
    const undoable = () => ui.undo(keep, put, { auto: false });
    undoable();
    ui.save(keep);
    ui.restore(put);
    const showScore = () =>
      scoreParts(
        ui,
        '완주 ' + (ui.duo ? seats[0] : '나') + ' ' + off[0],
        (ui.duo ? seats[1] : '상대') + ' ' + off[1],
        '핍 ' + pipsOf(points, bar, 0) + ':' + pipsOf(points, bar, 1),
        ...(bar[0] || bar[1] ? ['바 ' + bar[0] + ':' + bar[1]] : []),
        ...(match ? [goal + '점 매치 ' + tally[0] + ':' + tally[1] + (crawford === 1 ? ' · 크로퍼드' : ''), '큐브 ' + cube + (owner < 0 ? '' : ' ' + seats[owner])] : []),
      );
    // A game of a match is over: seat p takes pts. The match ends at the goal; otherwise the
    // final position stays on the table until 다음 판.
    function endGame(p, pts, why) {
      tally[p] += pts;
      offer = -1;
      const line = (pts > 1 ? pts + '점 · ' : '') + why + ' · ' + goal + '점 매치 ' + tally[0] + ':' + tally[1];
      if (tally[p] >= goal) {
        showScore();
        return verdict(ui, p, line);
      }
      crawford = crawford === 1 ? 2 : crawford === 0 && tally[p] === goal - 1 ? 1 : crawford;
      between = { by: p, text: seats[p] + ' +' + pts + '점 · ' + why };
      dice = [];
      rolled = [];
      pick = null;
      undoable();
      ui.sfx('chime');
      ui.paint(0);
    }
    function nextGame() {
      points = start.slice();
      bar = [0, 0];
      off = [0, 0];
      dice = [];
      rolled = [];
      trail = [];
      trailBy = -1;
      opening = true;
      opener = '';
      pick = null;
      cube = 1;
      owner = offer = -1;
      between = null;
      games++;
      undoable();
      ui.paint(0);
    }
    return () => {
      const p = ui.turn,
        // The seat to move is played by taps: mine, or either seat of 같은 기기 2인.
        me = ui.mine,
        duo = ui.duo,
        mark = p ? -1 : 1;
      showScore();
      let moves = [];
      if (dice.length) {
        const paths = sequences(points, bar, p, dice);
        moves = paths.map((path) => path[0]).filter(Boolean);
        if (paths[0].length === 1 && moves.length) {
          const high = Math.max(...moves.map((m) => m.d));
          moves = moves.filter((m) => m.d === high);
        }
      }
      // The checker that moves is the outermost of its stack (or of its colour on the bar).
      const topChip = (k, s) => {
        const el = ui.board.querySelector(k === 'bar' ? '.bar-slot' : '.point[data-place="' + (k + 1) + '"]'),
          list = [...(el?.querySelectorAll(k === 'bar' ? (s ? '.dark-chip' : '.light-chip') : 'i:not(.ghost-chip)') || [])];
        return k === 'bar' || k >= 12 ? list.at(-1) : list[0];
      };
      function play(m) {
        if (me) ui.checkpoint();
        const s = p ? -1 : 1,
          onBoard = m.to >= 0 && m.to <= 23,
          hit = onBoard && points[m.to] === -s,
          stack = onBoard && points[m.to] * s > 0,
          entering = m.from < 0 || m.from > 23,
          from = centre(topChip(fromKey(m), p)),
          struck = hit && centre(topChip(m.to, 1 - p));
        apply(points, bar, off, p, m);
        dice.splice(dice.indexOf(m.d), 1);
        if (trailBy !== p) trail = [];
        trailBy = p;
        trail.push({ from: fromKey(m), to: toKey(m) });
        pick = null;
        opener = '';
        // A hit knocks the blot onto the bar; a checker set on its own stack clacks, on bare wood it knocks;
        // entering slides off the rail first; bearing off drops it into the tray.
        if (hit) {
          ui.sfx('clack');
          ui.sfx('thock', { delay: 0.1 });
          ui.buzz(p && !duo ? 'heavy' : 'capture');
        } else if (!onBoard) ui.sfx('drop', { gain: 0.9 });
        else if (entering) {
          ui.sfx('glide', { gain: 0.55 });
          ui.sfx(stack ? 'clack' : 'knock', { delay: 0.12, gain: stack ? 0.85 : 1 });
        } else ui.sfx(stack ? 'clack' : 'knock', { gain: stack ? 0.85 : 1 });
        if (!dice.length) rolled = [];
        ui.hold(hit ? 380 : 160);
        ui.paint(dice.length ? p : 1 - p);
        const to = onBoard
          ? ui.board.querySelector('.point[data-place="' + (m.to + 1) + '"] i.moved')
          : ui.board.querySelector('.bear-off.' + (p ? 'dark' : 'light'))?.lastElementChild;
        slideIn(ui, to, from);
        if (hit) {
          const bench = [...ui.board.querySelectorAll('.bar-slot ' + (p ? '.light-chip' : '.dark-chip'))].at(-1);
          ui.fx(to?.parentElement, 'capture', { delay: 60, color: p && !duo ? '#ff6b4a' : undefined });
          slideIn(ui, bench, struck, 90);
        }
        if (!onBoard) ui.fx(document.querySelectorAll('#score .score-part')[p], 'bump');
        if (off[p] === 15 && match) {
          const k = stake(p);
          endGame(p, cube * k, ['열다섯 개를 모두 빼냈어요', '갬몬 ×2', '백개몬 ×3'][k - 1]);
        } else if (off[p] === 15) verdict(ui, p, '열다섯 개를 모두 빼냈어요');
      }
      cur = { moves, play };
      const fromKey = (m) => (m.from < 0 || m.from > 23 ? 'bar' : m.from),
        toKey = (m) => (m.to < 0 || m.to > 23 ? 'off' : m.to);
      // Tap a point with your checkers, then a highlighted point (or the bear-off tray).
      const sources = new Set(me ? moves.map(fromKey) : []);
      if (pick !== null && !sources.has(pick)) pick = null;
      if (pick === null && sources.size === 1) pick = [...sources][0];
      const targets = new Map();
      if (pick !== null)
        for (const m of moves) {
          if (fromKey(m) !== pick) continue;
          const k = toKey(m);
          if (!targets.has(k) || m.d < targets.get(k).d) targets.set(k, m);
        }
      const select = (k) => () => {
        pick = pick === k ? null : k;
        ui.paint();
      };
      // Last turn's steps: the checker that arrived gets a cool ring, the point it left a ghost.
      const arrived = (k) => trail.some((t) => t.to === k),
        left = (k) => !arrived(k) && trail.some((t) => t.from === k);
      const marks = (k, s = p) =>
        (pick === k ? ' selected' : sources.has(k) ? ' movable' : '') +
        (targets.has(k) && (k !== 'off' || s === p) ? ' target' : '') +
        (arrived(k) ? ' last-move moved-to' : left(k) ? ' moved-from' : '') +
        (trailBy === 1 && !duo ? ' by-ai' : '');
      const reason = (k, own) =>
        !dice.length
          ? '먼저 주사위를 굴리세요.'
          : !moves.length
            ? '움직일 수 있는 말이 없어요. 차례 넘기기를 누르세요.'
            : bar[p] && own && k !== 'bar'
              ? '바에 있는 말을 먼저 들여보내야 해요.'
              : own
                ? '이 말은 남은 눈(' + dice.join(', ') + ')으로 움직일 수 없어요.'
                : pick !== null
                  ? '그 지점으로는 갈 수 없어요. 표시된 지점을 고르세요.'
                  : (p ? '검은' : '흰') + ' 말이 있는 지점을 먼저 고르세요.';
      const grid = ui.grid(12, 'backgammon');
      // `outer` is the end of the stack toward the middle of the board: the checker on top.
      const chips = (el, n, light, outer = 'end', mark = false, ghost = false) => {
        const list = [];
        for (let k = 0; k < Math.min(5, n); k++) {
          const chip = document.createElement('i');
          chip.className = light ? 'light-chip' : 'dark-chip';
          if (k === 4 && n > 5) chip.textContent = n;
          list.push(chip);
        }
        if (mark && list.length) (outer === 'end' ? list.at(-1) : list[0]).classList.add('moved');
        if (ghost && n < 5) list[outer === 'end' ? 'push' : 'unshift'](element('i', 'ghost-chip'));
        el.append(...list);
      };
      [...range(12).map((n) => 12 + n), ...range(12).reverse()].forEach((i, slot) => {
        const n = Math.abs(points[i]),
          act =
            targets.has(i) ? () => play(targets.get(i)) : sources.has(i) ? select(i) : null;
        const el = ui.button(
          grid,
          '',
          act,
          'point' + marks(i),
          0,
          i + 1 + '번 지점' + (n ? (points[i] > 0 ? ' 흰 말 ' : ' 검은 말 ') + n : ''),
        );
        el.dataset.place = i + 1;
        if(me&&sources.has(i))el.addEventListener('table-preview',({detail})=>{
          const routes=sequences(points,bar,p,dice).filter(path=>path[0]?.from===i&&moves.some(m=>m.from===i&&m.d===path[0].d));
          const orders=[...new Set(routes.map(path=>path.map(m=>m.d).join(' → ')))];
          detail.marks=[...new Set(routes.map(path=>grid.querySelector('[data-place="'+(path[0].to+1)+'"]')))].filter(Boolean);
          detail.message='사용 순서 '+orders.join(' / ');
        });
        el.style.gridArea = (slot < 12 ? 1 : 2) + ' / ' + ((slot % 12) + 1 + (slot % 12 >= 6));
        chips(el, n, points[i] > 0, slot < 12 ? 'end' : 'start', arrived(i), left(i));
        if (me && !act) ui.why(el, reason(i, points[i] * mark > 0));
      });
      // The bar holds hit checkers between the two halves of the board.
      const barSlot = ui.button(
        grid,
        '',
        sources.has('bar') ? select('bar') : null,
        'bar-slot' + marks('bar'),
        0,
        '바 · 흰 말 ' + bar[0] + ' · 검은 말 ' + bar[1],
      );
      chips(barSlot, bar[1], false);
      chips(barSlot, bar[0], true);
      if (me && !sources.has('bar'))
        ui.why(barSlot, bar[p] ? reason('bar', true) : duo ? '바에 ' + seats[p] + ' 말이 없어요.' : '바에 내 말이 없어요.');
      // Bear-off trays at the right edge: the AI's at the top, mine at the bottom (my home side).
      for (const s of [1, 0]) {
        const open = me && s === p && targets.has('off');
        const tray = ui.button(
          grid,
          '',
          open ? () => play(targets.get('off')) : null,
          'bear-off ' +
            (s ? 'dark' : 'light') +
            (open ? ' target' : '') +
            (trailBy === s && arrived('off') ? ' last-move moved-to' : ''),
          0,
          (duo ? seats[s] : s ? '상대' : '나') + ' 완주 ' + off[s],
        );
        tray.dataset.count = off[s];
        for (let k = 0; k < off[s]; k++) tray.append(element('i', s ? 'dark-slab' : 'light-slab'));
        if (me && !open && s === p)
          ui.why(tray, '모든 말이 홈(' + (p ? '19~24' : '1~6') + '번)에 모여야 완주시킬 수 있어요.');
      }
      snapTaps(grid, (el) => el.matches('.point, .bar-slot') && !!el.querySelector('i:not(.ghost-chip)'));
      const tray = ui.row();
      tray.classList.add('dice-tray');
      const unused = dice.slice();
      for (const d of rolled.length ? rolled : dice) {
        const k = unused.indexOf(d);
        if (k >= 0) unused.splice(k, 1);
        ui.button(tray, String(d), null, 'die face-' + d + (k < 0 ? ' used' : ''), 0, (k < 0 ? '쓴 눈 ' : '남은 눈 ') + d);
      }
      // The move chips sit in a box of fixed height that is always there, so the board never
      // moves when the dice are rolled or the chips change.
      const row = ui.row();
      row.classList.add('move-list');
      const recap =
        trailBy === (duo ? 1 - p : 1) && trail.length
          ? seats[trailBy] + ': ' + trail.map((t) => spot(t.from) + '→' + spot(t.to)).join(', ') + ' · '
          : '';
      // The doubling cube lies beside the dice: in the middle, or turned toward the seat that owns it.
      if (match) {
        const die = ui.button(tray, String(cube === 1 ? 64 : cube), null, 'bg-cube' + (owner < 0 ? ' centre' : owner ? ' theirs' : ' mine') + (offer >= 0 ? ' offered' : ''), 0, '더블링 큐브 ' + cube + (owner < 0 ? ' · 가운데' : ' · ' + seats[owner]));
        die.dataset.cube = cube;
        ui.why(die, crawford === 1 ? '크로퍼드 판이에요. 이번 판에는 더블할 수 없어요.' : owner < 0 ? '큐브는 가운데에 있어요. 굴리기 전에 누구나 더블을 제안할 수 있어요.' : '큐브는 ' + seats[owner] + ' 쪽에 있어요. ' + seats[owner] + '만 다시 더블할 수 있어요.');
      }
      if (between) {
        ui.status(between.text + ' · 매치 ' + tally[0] + ':' + tally[1] + (crawford === 1 ? ' · 다음 판은 크로퍼드(더블 없음)' : ''));
        ui.button(tray, '다음 판', nextGame, 'primary');
        return;
      }
      if (offer >= 0) {
        // The other seat answers a double: take it at twice the stake, or give up the game as it stands.
        ui.status(me ? seats[offer] + '의 더블 제안 · 받으면 ' + cube * 2 + '점 판, 포기하면 ' + cube + '점을 내줘요' : seats[p] + ' · 더블을 받을지 생각 중');
        const answer = {
          take: () => {
            const back = offer;
            cube *= 2;
            owner = p;
            offer = -1;
            ui.sfx('clack');
            ui.paint(back);
            ui.status(seats[p] + ': 더블을 받았어요 · 큐브 ' + cube + ' · ' + (back && !duo ? seats[back] + ' 차례' : '주사위를 굴리세요'));
          },
          drop: () => {
            const back = offer;
            endGame(back, cube, seats[p] + '이(가) 더블을 포기했어요');
          },
        };
        cur.answer = answer;
        ui.button(tray, '받기 ×' + cube * 2, answer.take, 'primary bg-take');
        ui.button(tray, '포기 −' + cube, answer.drop, 'primary bg-drop');
        return;
      }
      if (!dice.length) {
        // Word joiners keep "19→22," and "주사위를" whole, so the 2-line status breaks only at spaces.
        const glue = (t) => t.split(' ').map((w) => [...w].join('⁠')).join(' ');
        if (me) ui.status(recap ? glue(recap + (duo ? seats[p] + ' ' : '') + '주사위를 굴리세요') : (duo ? seats[p] + ' · ' : '') + '주사위를 굴리세요');
        const roll = () => {
            let a = 1 + random(6),
              b = 1 + random(6);
            if (trailBy === p) trail = [];
            undoable();
            rolledAt = performance.now();
            // Two dice rattle in the cup, then land one after the other; doubles ring a pair.
            ui.sfx('shake');
            ui.seq('die', 2, { step: 0.07, delay: land / 1000 });
            const first = opening;
            if (opening) {
              while (a === b) b = 1 + random(6);
              opening = false;
              dice = [a, b];
              opener = duo ? '선공 굴림 ' + seats[0] + ' ' + a + ' : ' + seats[1] + ' ' + b + ' → ' + seats[a > b ? 0 : 1] + ' 먼저' : '선공 굴림 나 ' + a + ' : AI ' + b + (a > b ? ' → 내가 먼저' : ' → AI 먼저');
            } else {
              dice = a === b ? [a, a, a, a] : [a, b];
              if (a === b) ui.sfx('pair', { delay: land / 1000 + 0.16, gain: 0.8 });
            }
            rolled = dice.slice();
            ui.hold(land + 150);
            ui.paint(first ? (a > b ? 0 : 1) : p);
            tumble(ui.board.querySelectorAll('.dice-tray .die'));
          };
        ui.button(tray, '주사위 굴리기', roll, 'primary');
        if (canDouble(p)) {
          // Before the roll: offer to play on for twice the stake. The other seat answers.
          const double = () => {
            offer = p;
            ui.sfx('clack');
            ui.paint(1 - p);
          };
          ui.button(tray, '더블 ×' + cube * 2, double, 'primary bg-double', -1);
          cur.roll = roll;
          cur.double = double;
        }
        return;
      }
      const eyes = (dice.length === 4 ? '더블! ' : '') + '눈 ' + dice.join(' ');
      ui.status(
        (opener ? opener + ' · ' : '') +
          (me
            ? (duo ? seats[p] + ' · ' : '') + (!moves.length
              ? '움직일 말이 없어요 · ' + eyes
              : (pick === null ? '말을 고르세요' : '갈 곳을 고르세요') + ' · ' + eyes)
            : seats[p] + ' · ' + eyes),
      );
      // Every legal move as a one-tap chip, too: the tap equivalent of the two-step board move.
      const seen = new Set();
      for (const m of moves) {
        const key = m.from + ',' + m.d;
        if (seen.has(key)) continue;
        seen.add(key);
        ui.button(
          row,
          (m.from < 0 || m.from > 23 ? '바' : m.from + 1) +
            ' → ' +
            (m.to < 0 || m.to > 23 ? '완주' : m.to + 1),
          () => play(m),
          pick !== null && fromKey(m) === pick ? 'move-chip picked' : 'move-chip',
          m.to < 0 || m.to > 23 ? 8 : Math.abs(points[m.to]) === 1 ? 3 : 0,
        );
      }
      if (!moves.length) {
        const pass = ui.button(
          tray,
          '차례 넘기기',
          () => {
            dice = [];
            rolled = [];
            pick = null;
            opener = '';
            ui.sfx('miss', { gain: 0.45 });
            if (me) ui.buzz('tap');
            ui.paint(1 - p);
          },
          'primary',
        );
        if (me) guard(pass, rolledAt);
      }
    };
  },
  { options: [{ key: 'bg-match', label: '매치', list: [[1, '단판'], [3, '3점'], [5, '5점']], fallback: 1 }] },
);

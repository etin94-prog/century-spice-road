import {
  seq,
  shuffle,
  copies,
  sum,
  uniq,
  pawn,
  sig,
  tile,
  next,
  finish,
  screen,
} from "./salon-core.mjs";
const seats = (s, fn) => seq(s.n).map(fn);
function lost(s) {
  const setup = () => {
    s.deck = shuffle(
      seq(5).flatMap((c) => [0, 0, 0, ...seq(9, 2)].map((n) => c * 12 + n)),
    );
    s.hands = seats(s, () => s.deck.splice(-8));
    s.routes = seats(s, () => seq(5).map(() => []));
    s.dis = seq(5).map(() => []);
    s.take = null;
  };
  if (!s.hands) {
    s.total = [0, 0];
    setup();
  }
  const c = (x) => Math.floor(x / 12),
    n = (x) => x % 12,
    name = (x) => sig[c(x)] + " " + (n(x) || "투자"),
    a = s.hands[s.p],
    v = screen(
      s.take == null
        ? "원정에 카드를 내거나 버리세요."
        : "덱이나 다른 버림 더미에서 보충하세요.",
    );
  s.routes.forEach((r, p) =>
    v.show(
      pawn(p) + " · 원정",
      r.map((cards, i) => ({
          ...tile(sig[i] + " " + (cards.map((x) => n(x) || "★").join("·") || "—"), i),
          components: cards.map(x => n(x) || "★"),
        }),
      ),
    ),
  );
  v.show(
    "버림 더미",
    s.dis.map((r, i) =>
      tile(sig[i] + " " + (r.length ? name(r.at(-1)) : "—"), i),
    ),
  );
  // How the computer weighs a card: an expedition costs 20, so a colour is opened only when
  // the hand and the cards still unseen can carry it past that, low cards go down before high
  // ones, and a discard must not hand the rival a card it can use.
  const me = s.routes[s.p],
    foe = s.routes[1 - s.p],
    top = (r) => (r.length ? n(r.at(-1)) : -1),
    held = (col, above) =>
      uniq(a.filter((x) => c(x) === col && n(x) > above).map(n)),
    unseen = (col, above) =>
      seq(9, 2).filter(
        (k) =>
          k > above &&
          ![...me[col], ...foe[col], ...s.dis[col], ...a].some(
            (x) => c(x) === col && n(x) === k,
          ),
      ),
    turns = Math.ceil(s.deck.length / 2),
    potential = (col) => {
      const mine = held(col, Math.max(0, top(me[col]))).slice(-turns);
      return (
        sum(me[col].map(n)) +
        sum(mine) +
        sum(unseen(col, Math.max(0, top(me[col])))) *
          0.28 *
          Math.min(1, s.deck.length / 30)
      );
    },
    playWeight = (x) => {
      const col = c(x),
        r = me[col],
        value = n(x),
        lower = held(col, top(r)).filter((k) => k < value).length,
        skipped = unseen(col, Math.max(0, top(r))).filter((k) => k < value);
      if (!r.length || top(r) === 0) {
        const worth = potential(col);
        if (!value) return worth >= 27 && turns > 5 ? 5 : -4;
        if (!r.length && (worth < 21 || turns <= held(col, 0).length - 1))
          return -3 + Math.min(2, (worth - 21) * 0.1);
        return 4.5 + (worth - 21) * 0.05 - lower * 3 - value * 0.08;
      }
      // A started expedition: keep climbing, more freely as the deck runs out.
      return (
        6 -
        lower * 3 -
        skipped.length * (turns > 6 ? 0.7 : 0.15) +
        (turns <= 4 ? 2 : 0)
      );
    },
    discardWeight = (x) => {
      const col = c(x),
        value = n(x);
      let w = 1 - value * 0.04;
      if (me[col].length && value > top(me[col])) w -= 2.5 + value * 0.15;
      else if (!me[col].length && potential(col) >= 21) w -= 2 + value * 0.1;
      else if (me[col].length) w += 1.5;
      if (value > top(foe[col]) && (foe[col].length || value >= 6))
        w -= foe[col].length ? 2 + value * 0.2 : 0.6;
      else if (foe[col].length) w += 0.8;
      return w;
    };
  if (s.take == null) {
    uniq(a).forEach((x) => {
      let r = s.routes[s.p][c(x)],
        last = n(r.at(-1)) || 0;
      for (const play of [true, false]) {
        if (play && r.length && !(n(x) > last || (!n(x) && !last))) continue;
        v.act(
          name(x),
          () => {
            a.splice(a.indexOf(x), 1);
            (play ? r : s.dis[c(x)]).push(x);
            s.take = play ? -1 : c(x);
          },
          play ? playWeight(x) : discardWeight(x),
          play ? "원정에 놓기" : "버리기",
          c(x),
          play ? { forecast:(()=>{
            const cards=[...r,x],mult=1+cards.filter(y=>!n(y)).length;
            const total=sum(cards.map(n)),score=(total-20)*mult+(cards.length>=8?20:0);
            return "투자 "+mult+"배 · 숫자 합 "+total+" / 20 · 현재 "+score+"점"+(score<0?" · 손익분기까지 "+Math.ceil(-score/mult):"");
          })() } : undefined,
        );
      }
    });
  } else {
    for (let i = -1; i < 5; i++) {
      if (i !== -1 && (i === s.take || !s.dis[i].length)) continue;
      v.act(
        i < 0 ? "탐험 덱 · " + s.deck.length + "장" : name(s.dis[i].at(-1)),
        () => {
          a.push((i < 0 ? s.deck : s.dis[i]).pop());
          s.take = null;
          next(s);
          if (!s.deck.length) {
            s.routes.forEach((r, p) => {
              const each = r.map((z) =>
                z.length
                  ? (sum(z.map(n)) - 20) * (1 + z.filter((x) => !n(x)).length) +
                    (z.length >= 8 ? 20 : 0)
                  : null,
              );
              s.total[p] += sum(each.map((x) => x ?? 0));
              // Kept for the result sheet: every expedition's score, round by round.
              ((s.detail ??= ["", ""])[p] +=
                (s.detail[p] ? " / " : "") +
                s.round +
                "라운드 " +
                (each
                  .map((x, i) => (x == null ? "" : sig[i] + (x > 0 ? "+" : "") + x))
                  .filter(Boolean)
                  .join(" ") || "원정 없음"));
            });
            if (s.round === 3) finish(s, s.total, "세 원정 합계");
            else {
              s.round++;
              setup();
            }
          }
        },
        i === -1
          ? 2
          : me[i].length && n(s.dis[i].at(-1)) > top(me[i])
            ? 3 + n(s.dis[i].at(-1)) * 0.1
            : !me[i].length && potential(i) + n(s.dis[i].at(-1)) >= 24
              ? 2.4
              : // Stall the last draws while playable cards remain in hand.
                turns <= 3 && me[i].length && a.some((x) => me[c(x)].length && n(x) > top(me[c(x)]))
                ? 2.3
                : 0,
        "카드 보충",
        i,
      );
    }
  }
  return v;
}
const bulls = (x) =>
  x === 55 ? 7 : x % 11 === 0 ? 5 : x % 10 === 0 ? 3 : x % 5 === 0 ? 2 : 1;
function six(s) {
  const deal = () => {
    let d = shuffle(seq(104, 1));
    s.hands = seats(s, () => d.splice(-10).sort((a, b) => a - b));
    s.rows = seq(4).map(() => [d.pop()]);
    s.seen = s.rows.flat();
    s.bids = [];
  };
  if (!s.hands) {
    s.pen = seats(s, () => 0);
    deal();
  }
  const dest = (x) => {
    let k = -1;
    for (let i = 0; i < 4; i++)
      if (
        s.rows[i].at(-1) < x &&
        (k < 0 || s.rows[i].at(-1) > s.rows[k].at(-1))
      )
        k = i;
    return k;
  };
  const place = (bid, i, force) => {
    let row = s.rows[i];
    if (force || row.length === 5) {
      s.pen[bid.p] += sum(row.map(bulls));
      row.length = 0;
    }
    row.push(bid.x);
    s.seen?.push(bid.x);
  };
  function resolve() {
    while (s.queue.length) {
      let bid = s.queue[0],
        k = dest(bid.x);
      if (k < 0) {
        s.p = bid.p;
        return;
      }
      place(bid, k, false);
      s.queue.shift();
    }
    delete s.queue;
    s.p = 0;
    s.bids = [];
    if (!s.hands[0].length) {
      if (Math.max(...s.pen) >= 66)
        finish(
          s,
          s.pen.map((x) => -x),
          "벌점 66점 도달",
        );
      else {
        s.round++;
        deal();
      }
    }
  }
  const v = screen(
    s.queue
      ? "가장 낮은 숫자입니다. 가져갈 줄을 고르세요."
      : "다른 플레이어와 동시에 낼 카드를 고르세요.",
  );
  s.rows.forEach((r, i) =>
    v.show(
      i + 1 + "열 · " + sum(r.map(bulls)) + "벌점",
      r.map((x) => tile(x, x % 5 ? 0 : 2)),
    ),
  );
  v.show(
    "누적 벌점",
    s.pen.map((x, i) => tile(pawn(i) + " " + x)),
  );
  if (s.queue)
    s.rows.forEach((r, i) =>
      v.act(
        i + 1 + "열 인수",
        () => {
          place(s.queue.shift(), i, true);
          resolve();
        },
        -sum(r.map(bulls)),
        "줄 선택",
      ),
    );
  else
    s.hands[s.p].forEach((x) =>
      v.act(
        String(x),
        () => {
          s.hands[s.p].splice(s.hands[s.p].indexOf(x), 1);
          s.bids.push({ x, p: s.p });
          next(s);
          if (s.bids.length === s.n) {
            s.queue = s.bids.sort((a, b) => a.x - b.x);
            resolve();
          }
        },
        dest(x) < 0
          ? 0
          : 5 - s.rows[dest(x)].length - (x - s.rows[dest(x)].at(-1)) * 0.04,
        "내 카드",
        x % 5 ? 0 : 2,
        { forecast:dest(x)<0?"모든 줄보다 작아요 · 인수할 줄 선택":
          "현재 "+(dest(x)+1)+"열 · "+(s.rows[dest(x)].length===5?"인수 "+sum(s.rows[dest(x)].map(bulls))+"벌점":(s.rows[dest(x)].length+1)+"번째 자리")+" · 상대 패에 따라 변동", row:dest(x) },
      ),
    );
  return v;
}
function thanks(s) {
  if (!s.hands) {
    s.deck = shuffle(seq(33, 3)).slice(0, 24);
    s.hands = seats(s, () => []);
    s.chips = seats(s, () => (s.n === 6 ? 9 : 11));
    s.pot = 0;
  }
  const x = s.deck.at(-1),
    cost = (a) => sum(a.filter((x) => !a.includes(x - 1))),
    v = screen("카드와 쌓인 칩을 받거나 칩 하나를 내고 넘기세요.");
  v.show("경매 카드", [tile(x, 2), tile("칩 " + s.pot, 1)]);
  s.hands.forEach((a, i) =>
    v.show(
      pawn(i) + " · 칩 " + (i===s.p ? s.chips[i] : "비공개"),
      a.map((x) => tile(x)),
    ),
  );
  const diff = cost([...s.hands[s.p], x]) - cost(s.hands[s.p]);
  v.act(
    "카드와 칩 받기",
    () => {
      s.hands[s.p].push(s.deck.pop());
      s.hands[s.p].sort((a, b) => a - b);
      s.chips[s.p] += s.pot;
      s.pot = 0;
      if (!s.deck.length)
        finish(
          s,
          s.hands.map((a, i) => s.chips[i] - cost(a)),
          "남은 칩 − 연속 묶음의 최솟값",
        );
    },
    s.pot - diff * 0.36 + 1,"선택",0,{forecast:"카드 벌점 변화 "+diff+" · 칩 +"+s.pot+" · 순점수 "+(s.pot-diff)},
  );
  if (s.chips[s.p])
    v.act(
      "칩 1개 내기",
      () => {
        s.chips[s.p]--;
        s.pot++;
        next(s);
      },
      0,
    );
  return v;
}
const strength = (a) => {
  let n = a.map((x) => (x % 9) + 1).sort((a, b) => a - b),
    same = a.every((x) => Math.floor(x / 9) === Math.floor(a[0] / 9)),
    run = n[1] === n[0] + 1 && n[2] === n[1] + 1;
  return (
    100 * (same && run ? 4 : n[0] === n[2] ? 3 : same ? 2 : run ? 1 : 0) +
    sum(n)
  );
};
function schotten(s) {
  if (!s.hands) {
    s.deck = shuffle(seq(54));
    s.hands = seats(s, () => s.deck.splice(-6));
    s.stones = seq(9).map(() => ({ a: [[], []], first: null, owner: null }));
    s.card = null;
  }
  const v = screen(
      s.card == null
        ? "경계석 "+s.stones.map(z=>z.owner==null?"◇":z.owner===s.p?"●":"×").join("")+" · ● 내 돌 × 상대"
        : "카드를 놓을 경계석을 고르세요.",
    ),
    name = (x) => sig[Math.floor(x / 9)] + " " + (1 + (x % 9));
  s.stones.forEach((z, i) =>
    v.show(
      i + 1 + "번 돌" + (z.owner == null ? "" : " · " + pawn(z.owner)),
      z.a.map((a, p) => ({
          ...tile(pawn(p) + " " + (a.map(name).join(" ") || "—"), p ? 2 : 0),
          components: a.map(name),
        }),
      ),
    ),
  );
  function checkWin() {
    const owners = s.stones.map((z) => z.owner);
    for (const p of [0, 1])
      if (
        owners.filter((v) => v === p).length >= 5 ||
        seq(7).some((i) => owners.slice(i, i + 3).every((x) => x === p))
      )
        finish(s, [+(p === 0), +(p === 1)], "경계석 장악");
  }
  if (s.card == null && !s.sim) {
    const seen = new Set(s.stones.flatMap((z) => z.a.flat())),
      unknown = seq(54).filter((x) => !seen.has(x));
    s.stones.forEach((z, i) => {
      const mine = z.a[s.p],
        opp = z.a[1 - s.p];
      if (z.owner != null || mine.length !== 3 || opp.length === 3) return;
      const target = strength(mine);
      function canBeat(cards, start) {
        if (cards.length === 3) return strength(cards) > target;
        for (let k = start; k < unknown.length; k++)
          if (canBeat([...cards, unknown[k]], k + 1)) return true;
        return false;
      }
      if (!canBeat(opp, 0))
        v.act(
          i + 1 + "번 돌 선점",
          () => {
            z.owner = s.p;
            checkWin();
          },
          15,
          "승리 입증",
        );
    });
  }
  if (
    s.card == null &&
    s.stones.some((z) => z.owner == null && z.a[s.p].length < 3)
  )
    s.hands[s.p].forEach((x) =>
      v.act(
        name(x),
        () => {
          s.card = x;
        },
        1,
        "내 카드",
        Math.floor(x / 9),
      ),
    );
  else
    s.stones.forEach((z, i) => {
      let a = z.a[s.p];
      if (a.length === 3 || z.owner != null) return;
      const x = s.card;
      v.act(
        i + 1 + "번 돌",
        () => {
          a.push(x);
          s.hands[s.p].splice(s.hands[s.p].indexOf(x), 1);
          s.card = null;
          if (s.deck.length) s.hands[s.p].push(s.deck.pop());
          if (a.length === 3) {
            if (z.first == null) z.first = s.p;
            else {
              let d = strength(z.a[0]) - strength(z.a[1]);
              z.owner = d > 0 ? 0 : d < 0 ? 1 : z.first;
            }
          }
          checkWin();
          next(s);
        },
        a.length === 2
          ? strength([...a, x]) / 80
          : a.length && Math.floor(a[0] / 9) === Math.floor(x / 9)
            ? 3
            : 1,
        "경계석",0,{forecast:"내 패 "+(a.length+1)+"/3 · 상대 "+z.a[1-s.p].length+"/3"+(z.first!=null?" · 동점은 먼저 완성한 쪽 승리":"")},
      );
    });
  if (!v.moves.length && !s.done) v.act("차례 넘기기", () => next(s));
  return v;
}
function lama(s) {
  const deal = () => {
    let d = shuffle(copies(8, seq(7, 1)));
    s.hands = seats(s, () => d.splice(-6));
    s.top = d.pop();
    s.pile = [s.top];
    s.deck = d;
    s.out = [];
    s.lastPlay = s.p;
  };
  if (!s.hands) {
    s.pen = seats(s, () => 0);
    deal();
  }
  const a = s.hands[s.p],
    v = screen("같은 숫자나 다음 숫자를 내세요. 라마 다음은 1입니다."),
    label = (x) => (x === 7 ? "라마" : String(x));
  v.prompt+=" 지금 이탈 시 "+sum(uniq(a).map(x=>x===7?10:x))+"벌점 · 중복 "+(a.length-uniq(a).length)+"장 제외";
  v.show("버림 더미", [tile(label(s.top), 1)]);
  v.show(
    "벌점",
    s.pen.map((n, p) => tile(pawn(p) + " " + n)),
  );
  v.show(
    "내 패",
    a.map((x) => tile(label(x), x - 1)),
  );
  const end = () => {
    s.hands.forEach((a, i) => {
      s.pen[i] += sum(uniq(a).map((x) => (x === 7 ? 10 : x)));
      if (!a.length) s.pen[i] -= s.pen[i] >= 10 ? 10 : Math.min(1, s.pen[i]);
    });
    if (Math.max(...s.pen) >= 40)
      finish(
        s,
        s.pen.map((x) => -x),
        "누적 벌점 40점 도달",
      );
    else {
      s.round++;
      s.p = s.lastPlay;
      deal();
    }
  };
  for (const x of uniq(a))
    if (x === s.top || x === (s.top % 7) + 1)
      v.act(
        label(x) + " 내기",
        () => {
          s.lastPlay = s.p;
          s.top = x;
          s.pile?.push(x);
          a.splice(a.indexOf(x), 1);
          if (!a.length) end();
          else next(s, (p) => !s.out.includes(p));
        },
        x === 7 ? 5 : 4,
        "카드 내기",
        x - 1,
      );
  if (s.deck.length && s.out.length < s.n - 1)
    v.act(
      "카드 뽑기",
      () => {
        a.push(s.deck.pop());
        next(s, (p) => !s.out.includes(p));
      },
      1,
    );
  v.act(
    "이번 라운드 중단",
    () => {
      s.out.push(s.p);
      if (s.out.length === s.n) end();
      else next(s, (p) => !s.out.includes(p));
    },
    a.length <= 2 ? 2 : 0.6,
  );
  return v;
}
function thegame(s) {
  const handSize = s.n === 1 ? 8 : s.n === 2 ? 7 : 6;
  if (!s.hands) {
    s.deck = shuffle(seq(98, 2));
    s.hands = seats(s, () => s.deck.splice(-handSize));
    s.tops = [1, 1, 100, 100];
    s.played = 0;
  }
  const v = screen(
      "카드를 두 장 이상 내세요. 정확히 10 차이면 역행할 수 있습니다.",
    ),
    a = s.hands[s.p];
  v.show(
    "공용 더미",
    s.tops.map((n, i) => tile((i < 2 ? "↑ " : "↓ ") + n, i < 2 ? 0 : 2)),
  );
  v.show(
    "내 패",
    a.map((x) => tile(x)),
  );
  v.show("남은 덱", [tile(s.deck.length)]);
  s.tops.forEach((t, i) =>
    a.forEach((x) => {
      let d = (x - t) * (i < 2 ? 1 : -1);
      if (d <= 0 && d !== -10) return;
      v.act(
        String(x),
        () => {
          s.tops[i] = x;
          s.played++;
          a.splice(a.indexOf(x), 1);
          if (!s.deck.length && s.hands.every((a) => !a.length))
            finish(
              s,
              seats(s, () => 1),
              "공동 승리 · 98장 완성",
            );
        },
        // A jump back by ten is always worth it; a card whose ten-partner I also hold sets one
        // up. Past the cards I must play, only near-free plays are worth more than drawing.
        d === -10
          ? 12
          : (s.played >= (s.deck.length ? 2 : 1) ? 7.35 : 8) -
            d * 0.13 +
            (a.includes(x + (i < 2 ? -10 : 10)) ? 1.4 : 0) -
            (s.tops.some((u, j) => j !== i && (i < 2) === (j < 2) && (x - u) * (i < 2 ? 1 : -1) > 0 && (x - u) * (i < 2 ? 1 : -1) < d) ? 2 : 0),
        i + 1 + "더미 " + (i < 2 ? "↑ " : "↓ ") + t,
        i < 2 ? 0 : 2,{forecast:(d===-10?"10 역행 · ":i<2?"오름 · ":"내림 · ")+t+" → "+x+(a.includes(x+(i<2?-10:10))?" · 다음 역행 "+(x+(i<2?-10:10)):"")},
      );
    }),
  );
  if (s.played >= (s.deck.length ? 2 : 1))
    v.act(
      "패 보충 · 턴 종료",
      () => {
        while (a.length < handSize && s.deck.length) a.push(s.deck.pop());
        s.played = 0;
        next(s, (p) => s.hands[p].length > 0);
      },
      7,
    );
  if (!v.moves.length && !s.done)
    finish(
      s,
      seats(s, () => 0),
      "공동 패배 · 남은 카드 " +
        (s.deck.length + sum(s.hands.map((a) => a.length))) +
        "장",
    );
  return v;
}
export const cards = { lost, six, thanks, schotten, lama, thegame };

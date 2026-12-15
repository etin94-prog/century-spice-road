import {
  seq,
  shuffle,
  copies,
  sum,
  uniq,
  pawn,
  sig,
  color,
  tile,
  next,
  finish,
  screen,
} from "./salon-core.mjs";
const seats = (s, f) => seq(s.n).map(f);
function sale(s) {
  function open() {
    s.lots = (s.buy ? s.houses : s.checks).splice(-s.n).sort((a, b) => a - b);
    if (!s.buy) (s.shown ??= []).push(...s.lots);
    s.bids = seats(s, () => 0);
    s.out = [];
    s.offers = {};
  }
  if (!s.money) {
    s.money = seats(s, () => (s.n > 4 ? 14 : 18));
    s.bank = seats(s, () => 0);
    s.hands = seats(s, () => []);
    s.houses = shuffle(seq(30, 1)).slice(s.n === 3 ? 6 : s.n === 4 ? 2 : 0);
    s.checks = shuffle(copies(2, [0, ...seq(14, 2)])).slice(s.n === 3 ? 6 : s.n === 4 ? 2 : 0);
    s.buy = true;
    open();
  }
  const v = screen(
    s.buy
      ? "입찰가를 올리거나 가장 싼 건물을 가져오세요."
      : "팔 건물을 비공개로 고르세요. 높은 건물이 높은 수표를 받습니다.",
  );
  v.show(
    s.buy ? "매물" : "공개 수표",
    s.lots.map((x) => tile((s.buy ? "건물 " : "수표 ") + x, 1)),
  );
  v.show(
    "현금과 입찰",
    s.money.map((x, i) =>
      tile(pawn(i) + " " + x + (s.buy ? " · 입찰 " + s.bids[i] : ""), i),
    ),
  );
  if (s.buy) {
    v.prompt+=" 포기하면 "+Math.ceil(s.bids[s.p]/2)+" 지불 · "+Math.floor(s.bids[s.p]/2)+" 반환";
    const hi = Math.max(...s.bids);
    for (let x = hi + 1; x <= s.money[s.p]; x++)
      v.act(
        x + " 입찰",
        () => {
          s.bids[s.p] = x;
          next(s, (p) => !s.out.includes(p));
        },
        4 -
          Math.abs(
            x - Math.min(s.money[s.p] / 3, (s.lots.at(-1) - s.lots[0]) / 4),
          ),
        "입찰 금액",
        1,
      );
    v.act(
      "패스 · 건물 " + s.lots[0],
      () => {
        s.money[s.p] -= Math.ceil(s.bids[s.p] / 2);
        s.hands[s.p].push(s.lots.shift());
        s.out.push(s.p);
        next(s, (p) => !s.out.includes(p));
        if (s.lots.length === 1) {
          s.hands[s.p].push(s.lots.pop());
          s.money[s.p] -= s.bids[s.p];
          if (!s.houses.length) s.buy = false;
          s.round++;
          open();
        }
      },
      1,
    );
  } else
    s.hands[s.p].forEach((x) =>
      v.act(
        "건물 " + x,
        () => {
          s.offers[s.p] = x;
          s.hands[s.p].splice(s.hands[s.p].indexOf(x), 1);
          next(s);
          if (Object.keys(s.offers).length === s.n) {
            seq(s.n)
              .sort((a, b) => s.offers[a] - s.offers[b])
              .forEach((p, i) => (s.bank[p] += s.lots[i]));
            if (!s.checks.length) {
              finish(
                s,
                s.bank.map((x, p) => x + s.money[p]),
                "수표와 현금 합산",
              );
              s.tie = s.money;
            } else {
              s.round++;
              open();
            }
          }
        },
        -Math.abs(x - (s.lots.at(-1) - s.lots[0]) * 2) * 0.1,
        "팔 건물",
        1,
      ),
    );
  return v;
}
function society(s) {
  const tag = (x) =>
    x === 11
      ? "명성 ×2"
      : x === 12
        ? "스캔들 ÷2"
        : x === 13
          ? "추문 −5"
          : x === 14
            ? "실수 · 사치품 반납"
            : "사치품 " + x;
  function score(a) {
    return (
      ((sum(a.filter((x) => x <= 10)) - (a.includes(13) ? 5 : 0)) *
        2 ** a.filter((x) => x === 11).length) /
      (a.includes(12) ? 2 : 1)
    );
  }
  function open() {
    s.lot = s.deck.pop();
    s.out = [];
    s.bid = seats(s, () => []);
    s.extra = [];
    if (s.lot === 11 || s.lot === 12) s.green++;
    if (s.green === 4) {
      let funds = s.hand.map(sum),
        low = Math.min(...funds);
      finish(s, s.own.map(score), "네 번째 녹색 카드 · 최소 현금 보유자 탈락");
      s.excluded = funds.map((x) => x === low);
      s.tie = s.own.map(
        (a, p) => funds[p] * 100 + Math.max(0, ...a.filter((x) => x <= 10)),
      );
    }
  }
  if (!s.hand) {
    s.hand = seats(s, () => [1, 2, 3, 4, 6, 8, 10, 12, 15, 20, 25]);
    s.own = seats(s, () => []);
    s.deck = shuffle([...seq(10, 1), 11, 11, 11, 12, 13, 14]);
    s.green = 0;
    open();
  }
  const v = screen(
    s.remove
      ? "반납할 사치품을 고르세요."
      : s.lot >= 12
        ? "불명예 경매 · 먼저 패스하면 카드를 받습니다."
        : "사치품 경매 · 지폐를 더해 최고 입찰액을 넘기세요.",
  );
  v.show("오늘의 경매", [tile(tag(s.lot), s.lot >= 12 ? 2 : 1)]);
  s.own.forEach((a, p) =>
    v.show(
      pawn(p) + " · 입찰 " + sum(s.bid[p]),
      a.map((x) => tile(tag(x), 1)),
    ),
  );
  if (s.remove) {
    s.own[s.p]
      .filter((x) => x <= 10)
      .forEach((x) =>
        v.act(
          tag(x),
          () => {
            s.own[s.p].splice(s.own[s.p].indexOf(x), 1);
            s.remove = false;
            open();
          },
          -x,
        ),
      );
    return v;
  }
  const pay = (p) => {
    s.hand[p] = s.hand[p].filter((x) => !s.bid[p].includes(x));
  };
  function award(p) {
    s.p = p;
    const a = s.own[p];
    if (s.lot === 14 && a.some((x) => x <= 10)) {
      s.remove = true;
      return;
    }
    if (s.lot <= 10 && a.includes(14)) a.splice(a.indexOf(14), 1);
    else a.push(s.lot);
    s.round++;
    open();
  }
  const hi = Math.max(...s.bid.map(sum)),
    own = sum(s.bid[s.p]),
    amount = own + sum(s.extra);
  v.prompt+=" 현재 입찰 "+amount+" · 지불 시 잔액 "+(sum(s.hand[s.p])-amount)+" · 최저 현금은 탈락";
  s.hand[s.p]
    .filter((x) => !s.bid[s.p].includes(x) && !s.extra.includes(x))
    .forEach((x) =>
      v.act(
        "+" + x,
        () => s.extra.push(x),
        amount <= hi ? 3 - Math.abs(hi + 1 - amount - x) * 0.15 : -5,
        "추가할 지폐",
        1,
      ),
    );
  if (s.extra.length) {
    v.act(
      "선택 취소",
      () => {
        s.extra = [];
      },
      -10,
    );
    if (amount > hi)
      v.act(
        amount + " 입찰 확정",
        () => {
          s.bid[s.p].push(...s.extra);
          s.extra = [];
          next(s, (p) => !s.out.includes(p));
        },
        9,
      );
  }
  v.act(
    "패스",
    () => {
      s.extra = [];
      if (s.lot >= 12) {
        let p = s.p;
        seq(s.n)
          .filter((i) => i !== p)
          .forEach(pay);
        award(p);
      } else {
        s.out.push(s.p);
        next(s, (p) => !s.out.includes(p));
        if (s.out.length === s.n - 1) {
          pay(s.p);
          award(s.p);
        }
      }
    },
    hi > (s.lot <= 10 ? s.lot * 2 : 12) ? 5 : 0,
  );
  return v;
}
function coloretto(s) {
  const colors = s.n === 3 ? 6 : 7,
    joker = 7, golden = 9,
    bonus = 8;
  const points = (a) => {
    let n = seq(colors).map((c) => a.filter((x) => x === c).length);
    let wild = a.filter((x) => x === joker||x===golden).length;
    while (wild--) {
      let best = n
        .map((v, i) => ({ v, i }))
        .sort((a, b) => b.v - a.v)
        .slice(0, 3)
        .find((o) => o.v < 6);
      n[best?.i ?? n.indexOf(Math.max(...n))]++;
    }
    return (
      sum(
        n
          .sort((a, b) => b - a)
          .map((x, i) => {
            x = Math.min(6, x);
            return ((x * (x + 1)) / 2) * (i < 3 ? 1 : -1);
          }),
      ) +
      2 * a.filter((x) => x === bonus).length
    );
  };
  if (!s.hand) {
    s.deck = shuffle([
      ...copies(9, seq(colors)),
      joker,
      joker,
      golden,
      ...copies(10, [bonus]),
    ]);
    s.hand = shuffle(seq(colors))
      .slice(0, s.n)
      .map((c) => {
        s.deck.splice(s.deck.indexOf(c), 1);
        return [c];
      });
    s.rows = seats(s, () => []);
    s.out = [];
    s.draw = null;
  }
  const label = (x) => (x === bonus ? "+2" : x === joker ? "조커" : x===golden?"황금 조커":color(x)),
    v = screen(
      s.draw == null
        ? (s.last?"마지막 라운드 · 줄을 모두 받으면 정산합니다":s.rows.some(r=>r?.includes(golden))?"황금 조커가 있는 줄을 받으면 한 장 더 공개합니다":"카드를 한 장 뽑거나 한 줄 전체를 가져오세요.")
        : "뽑은 카드를 놓을 줄을 고르세요.",
    );
  s.hand.forEach((a, i) =>
    v.show(
      pawn(i) + " · " + points(a) + "점",
      uniq(a).map((x) =>
        tile(label(x) + " ×" + a.filter((y) => x === y).length, x),
      ),
    ),
  );
  s.rows.forEach((r, i) => {
    if (r === null) return;
    v.show(
      i + 1 + "열",
      r.map((x) => tile(label(x), x)),
    );
    if (s.draw != null && r.length < 3)
      v.act(
        i + 1 + "열에 " + label(s.draw),
        () => {
          r.push(s.draw);
          s.draw = null;
          next(s, (p) => !s.out.includes(p));
        },
        1,
        "배치",
      );
    else if (s.draw == null && r.length)
      v.act(
        i + 1 + "열 받기",
        () => {
          s.hand[s.p].push(...r);
          if(r.includes(golden)&&s.deck.length){
            if(s.deck.length<=16)s.last=true;
            s.hand[s.p].push(s.deck.pop());
          }
          s.rows[i] = null;
          s.out.push(s.p);
          if (s.out.length === s.n) {
            if (s.last) finish(s, s.hand.map(points), "마지막 줄 정산");
            else {
              s.round++;
              s.rows = seats(s, () => []);
              s.out = [];
            }
          } else next(s, (p) => !s.out.includes(p));
        },
        points([...s.hand[s.p], ...r]) - points(s.hand[s.p]),
        "수집",0,{forecast:(r.includes(golden)?"추가 공개 전 ":r.includes(joker)?"조커 포함 ":"수집 전후 ")+points(s.hand[s.p])+" → "+points([...s.hand[s.p],...r])+"점 · 상위 세 색만 가산"},
      );
  });
  if (s.draw == null && s.deck.length && s.rows.some((r) => r && r.length < 3))
    v.act(
      "카드 뽑기",
      () => {
        if (s.deck.length <= 16) s.last = true;
        s.draw = s.deck.pop();
      },
      2,
    );
  return v;
}
const rules = [
  "4 미만의 숫자",
  "연속 숫자",
  "다양한 색",
  "짝수",
  "같은 색",
  "같은 숫자",
  "가장 높은 카드",
];

const val = (x) => 1 + Math.floor(x / 7),
  c = (x) => x % 7,
  redName = (x) =>
    ["보라", "남색", "파랑", "초록", "노랑", "주황", "빨강"][c(x)] +
    " " +
    val(x);
function rate(a, r) {
  let sets = [];
  if (r === 6) sets = a.map((x) => [x]);
  if (r === 5 || r === 4)
    sets = seq(7).map((i) =>
      a.filter((x) => (r === 5 ? val(x) === i + 1 : c(x) === i)),
    );
  if (r === 0 || r === 3)
    sets = [a.filter((x) => (r === 0 ? val(x) < 4 : val(x) % 2 === 0))];
  if (r === 2)
    sets = [
      uniq(a.map(c)).map((i) => Math.max(...a.filter((x) => c(x) === i))),
    ];
  if (r === 1) {
    let run = [];
    for (let n = 1; n <= 7; n++) {
      let ns = a.filter((x) => val(x) === n);
      if (ns.length) run.push(Math.max(...ns));
      else {
        sets.push(run);
        run = [];
      }
    }
    sets.push(run);
  }
  return Math.max(
    0,
    ...sets
      .filter((z) => z.length)
      .map((z) => z.length * 100 + Math.max(...z) + 1),
  );
}
function red(s) {
  if (!s.hand) {
    let d = shuffle(seq(49));
    s.hand = seats(s, () => d.splice(-7));
    s.pal = seats(s, () => [d.pop()]);
    s.rule = 6;
    s.out = [];
    // The seat after the highest opening palette card begins.
    const top = s.pal.map((a) => a[0]);
    s.p = (top.indexOf(Math.max(...top)) + 1) % s.n;
  }
  s.out ??= [];
  const alive = (p) => !s.out.includes(p);
  for (;;) {
    const a = s.hand[s.p],
      v = screen("차례가 끝날 때 새 규칙에서 모두를 앞서야 합니다."),
      pal = s.pal[s.p],
      rivals = seq(s.n).filter((p) => p !== s.p && alive(p));
    v.show("현재 규칙", [tile(rules[s.rule], s.rule)]);
    s.pal.forEach((a, p) =>
      v.show(
        pawn(p) + " · 팔레트" + (alive(p) ? "" : " · 탈락"),
        a.map((x) => tile(redName(x), alive(p) ? c(x) : 7)),
      ),
    );
    const option = (x, y) => {
      let r = y == null ? s.rule : c(y),
        mine = x == null ? pal : [...pal, x],
        margin =
          rate(mine, r) - Math.max(...rivals.map((p) => rate(s.pal[p], r)));
      if (margin <= 0) return;
      let label =
        y == null
          ? "팔레트에 놓기"
          : "규칙 → " + rules[r] + " (" + redName(y) + ")";
      v.act(
        label,
        () => {
          if (x != null) pal.push(x);
          s.hand[s.p] = a.filter((z) => z !== x && z !== y);
          if(y!=null) (s.canvas??=[]).push(y);
          s.rule = r;
          next(s, alive);
        },
        (x != null && y != null ? -1 : 1) + Math.min(margin / 200, 1),
        x == null ? "규칙만 변경" : redName(x) + " 놓기",
        r,{forecast:rules[r]+" · "+Math.floor(rate(mine,r)/100)+"장 우세 · 최고 "+redName(rate(mine,r)%100-1)},
      );
    };
    for (const x of a) {
      option(x, null);
      option(null, x);
      for (const y of a) if (x !== y) option(x, y);
    }
    if (v.moves.length) return v;
    // No way to lead: this seat is out, and the last seat standing wins.
    s.out.push(s.p);
    s.log.push(pawn(s.p) + " · 앞설 수 없어 탈락");
    if (rivals.length === 1) {
      finish(
        s,
        seq(s.n).map((p) => +(p === rivals[0])),
        "앞설 수 있는 카드가 없으면 탈락 · 마지막까지 남은 쪽이 승리",
      );
      return v;
    }
    next(s, alive);
  }
}
export const market = { sale, society, coloretto, red };

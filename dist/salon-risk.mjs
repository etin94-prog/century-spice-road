import {
  seq,
  randomUnit,
  shuffle,
  sum,
  uniq,
  pawn,
  tile,
  next,
  finish,
  screen,
} from "./salon-core.mjs";
const dice = (n) => seq(n).map(() => 1 + Math.floor(randomUnit() * 6));
const seats = (s, f) => seq(s.n).map(f);
const bustCount = new Map();
function stop(s) {
  if (!s.tracks) {
    s.tracks = seats(s, () => Array(13).fill(0));
    s.closed = {};
    s.temp = {};
  }
  const v = screen(
      s.dice
        ? "두 주사위의 합으로 등반하세요."
        : "실패 시 잃는 진척 "+Object.entries(s.temp).reduce((n,[k,x])=>n+x-s.tracks[s.p][k],0)+"칸 · "+Object.entries(s.temp).map(([k,x])=>k+"봉 "+x+"/"+(13-2*Math.abs(7-k))).join(" · "),
    ),
    a = s.tracks[s.p],
    height = (x) => 13 - 2 * Math.abs(7 - x);
  seq(11, 2).forEach((x) =>
    v.show(
      x +
        " 봉우리" +
        (s.closed[x] != null ? " · " + pawn(s.closed[x]) + " 정복" : ""),
      s.tracks.map((a, p) =>
        tile(
          pawn(p) +
            " " +
            (p === s.p ? (s.temp[x] ?? a[x]) : a[x]) +
            "/" +
            height(x),
          p ? 2 : 0,
        ),
      ),
    ),
  );
  function options(d) {
    let choices = new Map();
    for (const [j, k, l] of [
      [1, 2, 3],
      [2, 1, 3],
      [3, 1, 2],
    ]) {
      const pair = [d[0] + d[j], d[k] + d[l]];
      for (const order of [pair, [...pair].reverse()]) {
        let temp = { ...s.temp },
          used = [];
        for (const x of order) {
          if (
            s.closed[x] != null ||
            (temp[x] == null && Object.keys(temp).length === 3) ||
            (temp[x] ?? a[x]) >= height(x)
          )
            continue;
          temp[x] = (temp[x] ?? a[x]) + 1;
          used.push(x);
        }
        if (used.length)
          choices.set(used.sort((a, b) => a - b).join(" + "), temp);
      }
    }
    return choices;
  }
  // Bank when the climb at risk outweighs what one more roll is likely to add: the chance of a
  // failed roll is counted over all 1,296 throws for the runners now on the mountain.
  function stopWeight() {
    // A throw fails exactly when no pair lands on a usable peak, so the count depends on that set alone.
    const usable = seq(11, 2).filter(
        (x) =>
          s.closed[x] == null &&
          (s.temp[x] != null || Object.keys(s.temp).length < 3) &&
          (s.temp[x] ?? a[x]) < height(x),
      ),
      key = usable.join();
    if (!bustCount.has(key)) {
      let bust = 0;
      for (let n = 0; n < 1296; n++)
        if (!options([n % 6, Math.floor(n / 6) % 6, Math.floor(n / 36) % 6, Math.floor(n / 216)].map((x) => x + 1)).size)
          bust++;
      bustCount.set(key, bust);
    }
    const risk = bustCount.get(key) / 1296,
      held = sum(Object.keys(s.temp).map((k) => (s.temp[k] - a[k]) / height(+k)));
    return Math.max(-3, Math.min(7, 2 + (risk * held - (1 - risk) * 0.17) * 30));
  }
  if (s.dice) {
    v.show(
      "주사위",
      s.dice.map((n) => tile(n, 1)),
    );
    for (const [label, temp] of options(s.dice))
      v.act(
        label,
        () => {
          s.temp = temp;
          delete s.dice;
        },
        sum(Object.keys(temp).map((k) => ((temp[k] - a[k]) / height(+k)) * 5)),
        "이동",
      );
  } else {
    v.act(
      "주사위 굴리기",
      () => {
        s.dice = s.lastRoll = dice(4);
        if (!options(s.dice).size) {
          s.log.push(pawn(s.p) + " 등반 실패");
          s.temp = {};
          delete s.dice;
          next(s);
        }
      },
      2,
    );
    if (Object.keys(s.temp).length)
      v.act(
        "캠프 확보",
        () => {
          for (const [x, n] of Object.entries(s.temp)) {
            a[x] = n;
            if (n === height(+x)) s.closed[x] = s.p;
          }
          s.temp = {};
          if (Object.values(s.closed).filter((p) => p === s.p).length >= 3)
            finish(
              s,
              seats(
                s,
                (p) => Object.values(s.closed).filter((x) => x === p).length,
              ),
              "세 봉우리 정복",
            );
          else next(s);
        },
        Object.entries(s.temp).some(([x, n]) => n === height(+x))
          ? 8
          : stopWeight(),
      );
  }
  return v;
}
function worms(s) {
  if (!s.grill) {
    s.grill = seq(16, 21);
    s.stacks = seats(s, () => []);
    s.held = [];
    s.roll = dice(8);
  }
  const a = s.stacks[s.p],
    total = sum(s.held.map((x) => (x === 6 ? 5 : x))),
    v = screen("같은 눈을 모두 모으세요. 벌레가 있어야 타일을 받습니다.");
  v.show(
    "그릴",
    s.grill.map((x) => tile(x, 1)),
  );
  s.stacks.forEach((a, p) =>
    v.show(
      pawn(p) + " · 쌓은 타일",
      a.map((x) => tile(x, 2)),
    ),
  );
  v.show(
    "확보 · " + total,
    s.held.map((x) => tile(x === 6 ? "벌레" : x, 5)),
  );
  function end(bust) {
    if (bust) {
      const last = a.pop();
      if (last) s.grill.push(last);
      const hi = Math.max(...s.grill);
      // 공식 규칙: 실패하면 (타일이 없어도) 그릴의 최고 타일을 뒤집는다. 돌려놓은 타일이 최고면 뒤집지 않는다.
      if (hi !== last && s.grill.length) s.grill.splice(s.grill.indexOf(hi), 1);
    }
    s.grill.sort((a, b) => a - b);
    s.held = [];
    s.roll = dice(8);
    if (!s.grill.length) {
      finish(
        s,
        s.stacks.map((a) => sum(a.map((x) => 1 + Math.floor((x - 21) / 4)))),
        "벌레 수 합산",
      );
      s.tie = s.stacks.map((a) => Math.max(0, ...a));
    } else next(s);
  }
  if (s.roll) {
    v.show(
      "주사위",
      s.roll.map((x) => tile(x === 6 ? "벌레" : x, 1)),
    );
    for (const x of uniq(s.roll).filter((x) => !s.held.includes(x))) {
      const taken = s.roll.filter((n) => n === x);
      v.act(
        (x === 6 ? "벌레" : x) + " ×" + taken.length,
        () => {
          s.held.push(...taken);
          s.roll = null;
        },
        taken.length * (x === 6 ? 5 : x) + (x === 6 ? 4 : 0),
        "확보",0,{forecast:(()=>{const score=total+taken.length*(x===6?5:x);const value=Math.max(0,...s.grill.filter(v=>v<=score));return "합계 "+score+(!(x===6||s.held.includes(6))?" · 벌레 필요":(value?" · 그릴 "+value:" · 그릴 없음")+(s.stacks.some((a,p)=>p!==s.p&&a.at(-1)===score)?" · 상대 타일 가능":""))})()},
      );
    }
  } else {
    const victim = s.stacks.findIndex(
        (z, p) => p !== s.p && z.at(-1) === total,
      ),
      value = Math.max(0, ...s.grill.filter((x) => x <= total));
    if (s.held.includes(6) && victim >= 0)
      v.act(
        "상대 타일 " + total,
        () => {
          a.push(s.stacks[victim].pop());
          end(false);
        },
        11,
      );
    if (s.held.includes(6) && value)
      v.act(
        "타일 " + value + " 받기",
        () => {
          a.push(s.grill.splice(s.grill.indexOf(value), 1)[0]);
          end(false);
        },
        10,
      );
    if (s.held.length < 8)
      v.act(
        "나머지 굴리기",
        () => {
          s.roll = s.lastRoll = dice(8 - s.held.length);
          if (s.roll.every((x) => s.held.includes(x))) end(true);
        },
        2,
      );
    if (!v.moves.length) v.act("실패 처리", () => end(true));
  }
  return v;
}
function inca(s) {
  const start = () => {
    s.deck = shuffle([...s.base, ...s.relics]);
    s.active = seq(s.n);
    s.bag = seats(s, () => 0);
    s.path = [];
    s.loose = 0;
    s.decisions = {};
    s.p = 0;
    reveal();
  };
  function close() {
    s.relics = s.relics.filter((x) => !s.path.includes(x));
    if (s.round === 5) {
      finish(s, s.bank, "다섯 사원에서 가져온 보석 · 동점은 유물이 많은 쪽");
      s.tie = s.arts ?? seats(s, () => 0);
    }
    else {
      s.round++;
      s.relics.push("유물" + s.round);
      start();
    }
  }
  function reveal() {
    let x = s.deck.pop();
    if (x === undefined) {
      close();
      return;
    }
    if (typeof x === "number") {
      let each = Math.floor(x / s.active.length);
      s.active.forEach((p) => (s.bag[p] += each));
      s.loose += x % s.active.length;
    } else if (!x.startsWith("유물") && s.path.includes(x)) {
      s.base.splice(s.base.indexOf(x), 1);
      s.log.push(x + " 재등장 · 원정 종료");
      close();
      return;
    }
    s.path.push(x);
  }
  if (!s.base) {
    s.base = [
      1,
      2,
      3,
      4,
      5,
      5,
      7,
      7,
      9,
      11,
      11,
      13,
      14,
      15,
      17,
      ...Array.from({ length: 3 }, () => [
        "뱀",
        "불",
        "낙석",
        "거미",
        "미라",
      ]).flat(),
    ];
    s.bank = seats(s, () => 0);
    s.relics = ["유물1"];
    s.claimed = 0;
    start();
  }
  const risks=s.path.filter(x=>typeof x==="string"&&!x.startsWith("유물"));
  const v = screen("가방 "+s.bag[s.p]+"개 · "+(risks.length?"다시 만나면 잃는 위험 "+risks.join("·"):"아직 공개된 위험 없음"));
  v.show(
    "사원 통로",
    s.path.map((x) => tile(x, typeof x === "number" ? 1 : 2)),
  );
  v.show("바닥의 보석", [tile(s.loose, 1)]);
  v.show(
    "원정대",
    s.bank.map((n, p) =>
      tile(
        pawn(p) + " " + n + "점 · 가방 " + s.bag[p],
        s.active.includes(p) ? 5 : 7,
      ),
    ),
  );
  for (const leave of [false, true])
    v.act(
      leave ? "귀환하기" : "탐험 계속",
      () => {
        s.decisions[s.p] = leave;
        let more = s.active.find((p) => s.decisions[p] === undefined);
        if (more != null) {
          s.p = more;
          return;
        }
        const left = s.active.filter((p) => s.decisions[p]);
        if (left.length) {
          left.forEach((p) => {
            s.bank[p] += s.bag[p] + Math.floor(s.loose / left.length);
            s.bag[p] = 0;
          });
          s.loose %= left.length;
          if (left.length === 1) {
            const relics = s.path.filter((x) => String(x).startsWith("유물"));
            for (const r of relics) {
              s.bank[left[0]] += s.claimed++ < 3 ? 5 : 10;
              (s.arts ??= seats(s, () => 0))[left[0]]++;
              s.relics = s.relics.filter((x) => x !== r);
              s.path = s.path.filter((x) => x !== r);
            }
          }
        }
        s.active = s.active.filter((p) => !s.decisions[p]);
        s.decisions = {};
        if (!s.active.length) close();
        else {
          s.p = s.active[0];
          reveal();
        }
      },
      leave
        ? (s.bag[s.p] + s.loose) *
            s.path.filter((x) => typeof x === "string" && !x.startsWith("유물")).length *
            0.09
        : 2,
    );
  return v;
}
const props = (x) => seq(4).map((i) => Math.floor(x / 3 ** i) % 3);
const setOk = (a) =>
  seq(4).every((i) => uniq(a.map((x) => props(x)[i])).length !== 2);
const shape = ["◆", "●", "≈"],
  fill = ["윤곽", "줄무늬", "채움"],
  inks = ["산호", "비취", "자수정"];
const describe = (x) => {
  let [n, c, f, k] = props(x);
  return inks[c] + " " + fill[f] + " " + shape[k].repeat(n + 1);
};
export const findSet = (a) => {
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++)
      for (let k = j + 1; k < a.length; k++)
        if (setOk([a[i], a[j], a[k]])) return [a[i], a[j], a[k]];
};
// A live table is a race: a computer seat calls a set out of turn once it has found one.
export function callSet(s, p) {
  const cards = !s.done && !s.called && s.table && findSet(s.table);
  if (!cards) return false;
  s.pick = [];
  s.called = { p, cards };
  s.p = p;
  return true;
}
// In a room both seats hunt at once. Each seals one answer, with the time it took, in turn order;
// when all are in, the quickest real set scores. A sealed answer is one whole number:
// milliseconds * 32768 + three table positions in base 32, or no positions for "none found".
export const setLimit = 45000;
export const sealCode = (s, ms, cards) =>
  Math.round(ms) * 32768 +
  (cards?.length === 3
    ? cards.map((x) => s.table.indexOf(x)).reduce((t, i) => t * 32 + i, 0)
    : 0);
export function unseal(s, code) {
  if (!Number.isSafeInteger(code) || code < 0) return null;
  const ms = Math.floor(code / 32768),
    k = code % 32768,
    at = [Math.floor(k / 1024), Math.floor(k / 32) % 32, k % 32];
  if (ms > setLimit) return null;
  if (!k) return { ms, cards: null };
  if (new Set(at).size < 3 || at.some((i) => i >= s.table.length)) return null;
  return { ms, cards: at.map((i) => s.table[i]) };
}
export const isSet = (cards) => Boolean(cards?.length === 3 && setOk(cards));
export function sealSet(s, p, code) {
  const answer = unseal(s, code);
  if (!answer) return false;
  s.sealed.push({ p, ...answer });
  if (s.sealed.length < s.n) return true;
  const good = s.sealed
    .filter((a) => isSet(a.cards))
    .sort((a, b) => a.ms - b.ms);
  for (const a of s.sealed)
    if (a.cards && !isSet(a.cards)) {
      s.score[a.p]--;
      s.log.push(pawn(a.p) + " · 세트가 아닙니다 −1");
    }
  const won = good[0]?.cards ?? findSet(s.table);
  // An exact tie scores for both, so neither seat has an edge.
  for (const a of good.filter((a) => a.ms === good[0].ms)) {
    s.score[a.p]++;
    s.log.push(pawn(a.p) + " · " + (a.ms / 1000).toFixed(1) + "초에 세트 +1");
  }
  if (!good.length) s.log.push("아무도 찾지 못해 세트 한 벌을 치웁니다");
  s.last = { p: good[0]?.p ?? null, ms: good[0]?.ms ?? 0, cards: won };
  s.table = s.table.filter((x) => !won.includes(x));
  if (s.table.length < 12) s.table.push(...s.deck.splice(-3));
  s.sealed = [];
  s.pick = [];
  s.round++;
  return true;
}
function sets(s) {
  if (!s.table) {
    s.deck = shuffle(seq(81));
    s.table = s.deck.splice(-12);
    s.score = seats(s, () => 0);
    s.pick = [];
  }
  const v = screen(
    s.live || s.duel
      ? "먼저 찾는 쪽이 가져갑니다. 틀리면 1점을 잃습니다."
      : "세 장의 개수·색·채움·모양이 각각 모두 같거나 모두 달라야 합니다.",
  );
  if(s.setMistake&&!s.pick?.length&&!s.duel)v.prompt=s.setMistake;
  // The dealer adds three cards whenever the table holds no set.
  let match = findSet(s.table);
  while (!match && s.deck.length) {
    s.table.push(...s.deck.splice(-3));
    s.log.push("세트가 없어 3장 추가");
    match = findSet(s.table);
  }
  const a = s.table,
    scores = () =>
      v.show(
        "점수 · 남은 카드 " + s.deck.length,
        s.score.map((x, p) => tile(pawn(p) + " " + x, p === s.p ? 5 : 0)),
      );
  if (!match) {
    finish(s, s.score, "남은 세트가 없습니다");
    return v;
  }
  const take = (cards, p) => {
    s.score[p]++;
    s.table = a.filter((x) => !cards.includes(x));
    if (s.table.length < 12) s.table.push(...s.deck.splice(-3));
  };
  if (s.called) {
    const { p, cards } = s.called;
    v.prompt = pawn(p) + "이(가) 먼저 세트를 찾았습니다.";
    v.show(
      pawn(p) + "의 세트",
      cards.map((x) => tile(describe(x), [2, 5, 6][props(x)[1]])),
    );
    scores();
    v.act(
      "세트 가져가기",
      () => {
        take(cards, p);
        s.called = null;
        s.p = 0;
      },
      9,
    );
    return v;
  }
  a.forEach((x) => {
    if (s.pick.includes(x)) return;
    v.act(
      describe(x),
      () => {
        s.pick.push(x);
        if (s.pick.length === 3 && !s.duel) {
          const ok = setOk(s.pick);
          s.setMistake=ok?'':['개수','색','채움','모양'].filter((name,i)=>uniq(s.pick.map(x=>props(x)[i])).length===2).join(' · ')+' 속성에서 두 장만 일치합니다.';
          if (ok) take(s.pick, s.p);
          else s.score[s.p]--;
          s.log.push(pawn(s.p) + (ok ? " · 세트 +1" : " · 세트가 아닙니다 −1"));
          s.pick = [];
          if (!s.live) next(s);
        }
      },
      match.includes(x) ? 5 : 0,
      "테이블",
      [2, 5, 6][props(x)[1]],
    );
  });
  if (s.duel && s.last)
    v.show(
      s.last.p == null
        ? "지난 세트 · 아무도 찾지 못했습니다"
        : pawn(s.last.p) + "의 지난 세트 · " + (s.last.ms / 1000).toFixed(1) + "초",
      s.last.cards.map((x) => tile(describe(x), [2, 5, 6][props(x)[1]])),
    );
  if (s.pick.length) {
    v.show(
      "선택한 카드",
      s.pick.map((x) => tile(describe(x))),
    );
    v.act(
      "선택 취소",
      () => {
        s.pick = [];
      },
      -10,
    );
  }
  scores();
  return v;
}
export const risk = { stop, worms, inca, set: sets };

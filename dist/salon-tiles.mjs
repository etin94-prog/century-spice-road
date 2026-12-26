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
  lines,
  neighbors,
  next,
  finish,
  screen,
} from "./salon-core.mjs";
const pos = (i, n) =>
  String.fromCharCode(65 + (i % n)) + (1 + Math.floor(i / n));
const seats = (s, fn) => seq(s.n).map(fn);
const empty = (n) => Array(n).fill(null);
function factories(s) {
  s.market = seq(s.n * 2 + 1).map(() => {
    let row = [];
    for (let i = 0; i < 4; i++) {
      if (!s.bag.length) {
        s.bag = shuffle(s.bin);
        s.bin = [];
      }
      if (s.bag.length) row.push(s.bag.pop());
    }
    return row;
  });
  s.market.push([]);
  s.first = null;
}
const wallCol = (r, c) => (r + c) % 5;
function glaze(s) {
  for (const a of s.players) {
    a.rows.forEach((row, r) => {
      if (row.length !== r + 1) return;
      let c = wallCol(r, row[0]);
      a.wall[5 * r + c] = row[0];
      let h = 1,
        v = 1;
      for (const d of [-1, 1]) {
        for (
          let x = c + d;
          x >= 0 && x < 5 && a.wall[5 * r + x] != null;
          x += d
        )
          h++;
        for (
          let y = r + d;
          y >= 0 && y < 5 && a.wall[5 * y + c] != null;
          y += d
        )
          v++;
      }
      a.score += h === 1 && v === 1 ? 1 : (h > 1 ? h : 0) + (v > 1 ? v : 0);
      s.bin.push(...row.slice(1));
      a.rows[r] = [];
    });
    a.score = Math.max(
      0,
      a.score - sum([1, 1, 2, 2, 2, 3, 3].slice(0, a.floor.length)),
    );
    s.bin.push(...a.floor.filter((x) => x >= 0));
    a.floor = [];
  }
  const full = (a, r) => a.wall.slice(r * 5, r * 5 + 5).every((x) => x != null);
  if (s.players.some((a) => seq(5).some((r) => full(a, r)))) {
    const scores = s.players.map(
      (a) =>
        a.score +
        sum(
          seq(5).map(
            (i) =>
              2 * full(a, i) +
              7 * seq(5).every((r) => a.wall[r * 5 + i] != null) +
              10 * (a.wall.filter((x) => x === i).length === 5),
          ),
        ),
    );
    finish(s, scores, "가로줄 완성 · 벽면 보너스 합산");
    s.detail = s.players.map((a) => {
      const rows = seq(5).filter((r) => full(a, r)).length,
        cols = seq(5).filter((i) => seq(5).every((r) => a.wall[r * 5 + i] != null)).length,
        sets = seq(5).filter((i) => a.wall.filter((x) => x === i).length === 5).length;
      return "타일 놓기 " + a.score + " · 가로줄 " + rows + "×2 · 세로줄 " + cols + "×7 · 같은 무늬 " + sets + "×10";
    });
    s.tie = s.players.map((a) => seq(5).filter((r) => full(a, r)).length);
    return;
  }
  s.p = s.first ?? s.p;
  s.round++;
  factories(s);
}
function azul(s) {
  if (!s.players) {
    s.bag = shuffle(copies(20, seq(5)));
    s.bin = [];
    s.players = seats(s, () => ({
      rows: seq(5).map(() => []),
      wall: empty(25),
      floor: [],
      score: 0,
    }));
    factories(s);
  }
  const a = s.players[s.p],
    v = screen(
      s.pick
        ? "가져온 타일을 놓을 줄을 고르세요."
        : "공방이나 중앙에서 같은 무늬를 모두 가져오세요.",
    );
  s.market.forEach((m, i) => {
    const name = i === s.market.length - 1 ? "중앙" : "공방 " + (i + 1);
    if (!m.length) return;
    v.show(
      name,
      m.map((c) => tile(sig[c], c)),
    );
    if (!s.pick)
      for (const c of uniq(m)) {
        let count = m.filter((x) => x === c).length;
        v.act(
          color(c) + " ×" + count,
          () => {
            s.pick = { i, c, count };
          },
          Math.max(
            ...a.rows.map((row, r) =>
              (row[0] !== undefined && row[0] !== c) ||
              a.wall[r * 5 + wallCol(r, c)] != null
                ? -1
                : 3 - Math.abs(r + 1 - row.length - count),
            ),
          ),
          name,
          c,
        );
      }
  });
  s.players.forEach((a, i) => {
    v.show(
      pawn(i) + " · 벽면 " + a.score + "점",
      a.wall.map((c, j) => tile(c == null ? "·" : sig[c], c ?? 7)),
      5,
    );
    v.show(
      pawn(i) + " · 준비 줄",
      a.rows.map((r, j) =>
        tile(
          j +
            1 +
            "단 " +
            (r.length ? sig[r[0]] : "·") +
            " " +
            r.length +
            "/" +
            (j + 1),
          r[0] ?? 7,
        ),
      ),
    );
    if (a.floor.length)
      v.show(
        "바닥",
        a.floor.map((c) => tile(c < 0 ? "선" : sig[c], c)),
      );
  });
  if (s.pick) {
    const { i, c, count } = s.pick;
    seq(6).forEach((r) => {
      if (
        r < 5 &&
        (a.rows[r].length === r + 1 ||
          (a.rows[r].length && a.rows[r][0] !== c) ||
          a.wall[r * 5 + wallCol(r, c)] != null)
      )
        return;
      const left = r === 5 ? 0 : r + 1 - a.rows[r].length;
      v.act(
        r === 5 ? "바닥에 놓기" : r + 1 + "단에 놓기",
        () => {
          const center = s.market.length - 1;
          if (i === center && s.first == null) {
            s.first = s.p;
            if (a.floor.length < 7) a.floor.push(-1);
          }
          const rest = s.market[i].filter((x) => x !== c);
          s.market[i] = [];
          s.market[center].push(...rest);
          for (let j = 0; j < count; j++) {
            if (j < left) a.rows[r].push(c);
            else if (a.floor.length < 7) a.floor.push(c);
            else s.bin.push(c);
          }
          delete s.pick;
          next(s);
          if (s.market.every((m) => !m.length)) glaze(s);
        },
        r === 5 ? -5 : 5 - Math.abs(left - count),
        "배치",
        c,
      );
    });
  }
  return v;
}
function lucky(s) {
  if (!s.boards) {
    s.bag = shuffle(copies(s.n, seq(20, 1)));
    s.open = [];
    s.boards = seats(s, () => {
      let b = empty(16);
      s.bag
        .splice(-4)
        .sort((a, b) => a - b)
        .forEach((x, i) => (b[i * 5] = x));
      return b;
    });
  }
  const b = s.boards[s.p],
    valid = (x, i) =>
      seq(16).every(
        (j) =>
          i === j ||
          b[j] == null ||
          (i % 4 !== j % 4 && i >> 2 !== j >> 2) ||
          (j < i ? b[j] < x : b[j] > x),
      );
  const v = screen(
    s.draw
      ? "숫자가 증가하도록 클로버를 놓으세요."
      : "뒤집힌 클로버를 뽑거나 공개된 숫자를 가져오세요.",
  );
  s.boards.forEach((b, p) =>
    v.show(
      pawn(p) + " · 정원",
      b.map((x) => tile(x ?? "·", x == null ? 7 : 5)),
      4,
    ),
  );
  if (!s.draw) {
    v.act(
      "새 클로버 뽑기",
      () => {
        s.draw = s.bag.pop();
        s.blind = true;
      },
      1,
    );
    for (const x of uniq(s.open)) {
      let cells = seq(16).filter((i) => valid(x, i));
      if (cells.length)
        v.act(
          "클로버 " + x,
          () => {
            s.open.splice(s.open.indexOf(x), 1);
            s.draw = x;
            s.blind = false;
          },
          cells.some((i) => !b[i]) ? 3 : 0,
          "공개 클로버",
          5,
        );
    }
  } else {
    let end = () => {
      delete s.draw;
      if (b.every(Boolean) || !s.bag.length)
        finish(
          s,
          s.boards.map((b) => b.filter(Boolean).length),
          "채운 클로버 수",
        );
      else next(s);
    };
    for (let i = 0; i < 16; i++)
      if (valid(s.draw, i))
        v.act(
          pos(i, 4) + " ← " + s.draw,
          () => {
            if (b[i]) s.open.push(b[i]);
            b[i] = s.draw;
            end();
          },
          (b[i] ? 0 : 4) -
            Math.abs(s.draw - ((i % 4) + (i >> 2)) * 3 - 1) * 0.1,
          "정원에 놓기",
          5,
        );
    if (s.blind)
      v.act(
        "공개하고 넘기기",
        () => {
          s.open.push(s.draw);
          end();
        },
        0,
      );
  }
  return v;
}
const attr = (x) =>
  [
    x & 1 ? "원" : "각",
    x & 2 ? "흑" : "백",
    x & 4 ? "높" : "낮",
    x & 8 ? "홈" : "민",
  ].join("·");
function quarto(s) {
  if (!s.board) s.board = empty(16);
  const free = seq(16).filter((i) => !s.board.includes(i)),
    win = (i, x) =>
      lines(4)
        .filter((l) => l.includes(i))
        .some((l) => {
          let a = l.map((j) => (i === j ? x : s.board[j]));
          return (
            a.every((x) => x != null) &&
            [1, 2, 4, 8].some((bit) =>
              a.every((x) => (x & bit) === (a[0] & bit)),
            )
          );
        });
  const v = screen(
    s.gift == null
      ? "상대가 놓을 말을 골라 건네세요."
      : attr(s.gift) + " 말을 놓으세요.",
  );
  // P7-3: 쿼토 판 제목. 예전 "공방"은 아줄 용어였고 아줄 접시 꾸밈(salon-workshop.mjs)까지 잘못 걸렸다.
  v.show(
    "판",
    s.board.map((x) =>
      tile(x == null ? "·" : attr(x), x == null ? 7 : x & 2 ? 3 : 1),
    ),
    4,
  );
  if (s.gift == null)
    free.forEach((x) =>
      v.act(
        attr(x),
        () => {
          s.gift = x;
          next(s);
        },
        s.board.some((v, i) => v == null && win(i, x)) ? -5 : 1,
        "건넬 말",
        x & 2 ? 3 : 1,
        {forecast:attr(x)+" · 상대 즉시 완성 "+s.board.filter((cell,i)=>cell==null&&win(i,x)).length+"곳"},
      ),
    );
  else
    s.board.forEach((x, i) => {
      if (x != null) return;
      const won = win(i, s.gift);
      v.act(
        pos(i, 4),
        () => {
          s.board[i] = s.gift;
          s.gift = null;
          if (won || !s.board.includes(null))
            finish(
              s,
              seats(s, (p) => +(won && p === s.p)),
              won ? "공통 속성 네 말이 한 줄" : "판이 가득 찼습니다",
            );
        },
        won ? 20 : 1,
        "놓을 자리",
      );
    });
  return v;
}
// God powers: one line each, shown to both seats.
const gods = {
  apollo: ["아폴로", "이웃한 상대 일꾼과 자리를 바꿔 이동할 수 있습니다."],
  artemis: ["아르테미스", "한 번 더 이동할 수 있습니다. 처음 자리로는 돌아가지 못합니다."],
  athena: ["아테나", "내 일꾼이 위로 올라갔다면 상대는 다음 차례에 위로 올라갈 수 없습니다."],
  atlas: ["아틀라스", "어느 층에나 돔을 지을 수 있습니다."],
  demeter: ["데메테르", "한 번 더 지을 수 있습니다. 같은 칸에는 짓지 못합니다."],
  hephaestus: ["헤파이스토스", "방금 지은 칸에 한 층을 더 올릴 수 있습니다. 돔은 안 됩니다."],
  minotaur: ["미노타우로스", "이웃한 상대 일꾼을 뒤 칸으로 밀어내며 이동할 수 있습니다."],
  pan: ["판", "두 층 이상 내려가도 승리합니다."],
};
function santorini(s) {
  if (!s.board) {
    s.board = Array(25).fill(0);
    s.work = [[], []];
    s.phase = "gods";
    s.gods = [];
  }
  const god = s.gods?.[s.p] ?? null,
    rival = s.gods?.[1 - s.p] ?? null;
  let own = s.work[s.p],
    foe = s.work[1 - s.p],
    all = s.work.flat(),
    v = screen(
      {
        gods: s.gods?.length
          ? "상대가 신을 골랐습니다. 남은 신 가운데 하나를 고르세요."
          : "기본전으로 둘지, 신의 능력을 쓸지 고르세요.",
        setup: "일꾼을 놓을 자리를 고르세요.",
        move: "이동할 일꾼과 목적지를 고르세요.",
        move2: "한 번 더 이동하거나 이동을 마치세요.",
        build: "이동한 일꾼 옆에 한 층을 지으세요.",
        build2: "한 번 더 짓거나 건축을 마치세요.",
      }[s.phase],
    );
  if (s.phase !== "gods")
    v.show(
      "산토리니 · " + (s.gods?.some(Boolean) ? "신의 능력" : "기본전"),
      s.board.map((h, i) =>
        tile(
          (all.includes(i) ? pawn(s.work[0].includes(i) ? 0 : 1) + " " : "") +
            (h === 4 ? (s.domeLevels?.[i]??3)+"층 돔" : h + "층"),
          all.includes(i) ? (own.includes(i) ? 5 : 2) : h === 4 ? 0 : 7,
        ),
      ),
      5,
    );
  if (s.gods?.some(Boolean)) {
    // The board comes first; the powers sit under it by name, and mine is spelled out in the prompt.
    v.show(
      "신의 능력",
      s.gods.map((g, p) =>
        tile(pawn(p) + " · " + (g ? gods[g][0] : "고르는 중"), p === s.p ? 5 : 2),
      ),
    );
    if (god && s.phase !== "gods") v.prompt += " " + gods[god][0] + ": " + gods[god][1];
  }
  if (s.phase === "gods") {
    v.prompt=s.p===1?"제시된 두 신 중 하나를 먼저 고르세요.":s.offer?.length?gods[s.offer[0]][0]+"와 함께 제시할 두 번째 신을 고르세요.":"기본전을 택하거나 서로 다른 신 두 장을 제시하세요.";
    if (!s.gods.length && !s.offer?.length)
      v.act(
        "기본전 · 능력 없이",
        () => {
          s.gods = [null, null];
          s.phase = "setup";
        },
        1.4,
        "대국 방식",
      );
    for (const [key, [name, text]] of Object.entries(gods))
      if (s.p===0 ? !s.offer?.includes(key) : !s.gods.includes(key) && (!s.offer || s.offer.includes(key)))
        v.act(
          name + " — " + text,
          () => {
            if (s.p===0) {
              (s.offer??=[]).push(key);
              if(s.offer.length===2)next(s);
            } else {
              s.gods=[s.offer?.find(g=>g!==key)??s.gods[0],key];
              s.phase="setup";
              next(s);
            }
          },
          1,
          "신 고르기",
        );
    return v;
  }
  const win = (reason) => finish(s, seats(s, (p) => +(p === s.p)), reason),
    // The square a pushed worker lands on: one step further along the same line.
    behind = (a, b) => {
      const r = 2 * Math.floor(b / 5) - Math.floor(a / 5),
        c = 2 * (b % 5) - (a % 5);
      return r < 0 || r > 4 || c < 0 || c > 4 ? -1 : r * 5 + c;
    },
    grounded = rival === "athena" && s.athenaUp;
  const targets = (from) =>
    neighbors(from, 5).filter((i) => {
      if (s.board[i] >= 4 || s.board[i] > s.board[from] + (grounded ? 0 : 1))
        return false;
      if (s.phase === "move2" && i === s.origin) return false;
      if (own.includes(i)) return false;
      if (!foe.includes(i)) return true;
      if (s.phase !== "move") return false;
      if (god === "apollo") return true;
      const to = behind(from, i);
      return (
        god === "minotaur" && to >= 0 && !all.includes(to) && s.board[to] < 4
      );
    });
  const endTurn = () => {
    s.phase = "move";
    s.origin = s.built = null;
    next(s);
  };
  if (s.phase === "setup")
    s.board.forEach((_, i) => {
      if (!all.includes(i))
        v.act(
          pos(i, 5),
          () => {
            own.push(i);
            if (own.length === 2) {
              next(s);
              if (s.work.every((w) => w.length === 2)) s.phase = "move";
            }
          },
          1 - (Math.abs((i % 5) - 2) + Math.abs(Math.floor(i / 5) - 2)) * 0.2,
          "초기 배치",
        );
    });
  if (s.phase === "move" || s.phase === "move2")
    own.forEach((from, k) => {
      if (s.phase === "move2" && from !== s.worker) return;
      targets(from).forEach((i) =>
        v.act(
          pos(i, 5) +
            " · " +
            s.board[i] +
            "층" +
            (foe.includes(i)
              ? god === "apollo"
                ? " · 자리 바꾸기"
                : " · 밀어내기"
              : ""),
          () => {
            const first = s.phase === "move",
              rose = s.board[i] > s.board[from];
            if (foe.includes(i))
              foe[foe.indexOf(i)] = god === "apollo" ? from : behind(from, i);
            own[k] = i;
            s.worker = i;
            if (first) s.origin = from;
            if (god === "athena") s.athenaUp = first ? rose : s.athenaUp || rose;
            s.phase = first && god === "artemis" ? "move2" : "build";
            if (s.board[i] === 3 && s.board[from] < 3) win("3층 도착");
            else if (god === "pan" && s.board[from] - s.board[i] >= 2)
              win("판 · 두 층 이상 내려옴");
          },
          s.board[i] * 2 +
            (s.board[i] > s.board[from] ? 0.5 : 0) +
            (s.board[i] === 3 && s.board[from] < 3 ? 20 : 0) +
            (god === "pan" && s.board[from] - s.board[i] >= 2 ? 20 : 0),
          "일꾼 " + pos(from, 5),
        ),
      );
    });
  if (s.phase === "move2")
    v.act("이동 마치기", () => (s.phase = "build"), 1.5, "이동");
  if (s.phase === "build" || s.phase === "build2") {
    const again = s.phase === "build2";
    const stock=[22,18,14,18];
    s.board.forEach((h,i)=>{
      if(h===4)stock[3]--;
      const floors=h===4?s.domeLevels?.[i]??3:h;
      for(let floor=0;floor<floors;floor++)stock[floor]--;
    });
    v.prompt+=" 남은 1·2·3층과 돔 "+stock.join(" / ");
    neighbors(s.worker, 5)
      .filter(
        (i) =>
          !all.includes(i) &&
          s.board[i] < 4 &&
          (!again ||
            (god === "demeter"
              ? i !== s.built
              : i === s.built && s.board[i] < 3)),
      )
      .forEach((i) => {
        const raise = (dome) => () => {
          if (dome || s.board[i] === 3) (s.domeLevels ??= {})[i] = s.board[i];
          s.board[i] = dome ? 4 : s.board[i] + 1;
          if (
            !again &&
            (god === "demeter" || (god === "hephaestus" && s.board[i] < 3))
          ) {
            s.built = i;
            s.phase = "build2";
          } else endTurn();
        };
        // Cap a third level a rival could step onto; do not raise a second level beside one.
        const near = (w) => neighbors(i, 5).includes(w),
          threat =
            s.board[i] === 3 && foe.some((w) => near(w) && s.board[w] === 2),
          gift =
            s.board[i] === 2 && foe.some((w) => near(w) && s.board[w] >= 2);
        if(stock[s.board[i]]>0) v.act(
          pos(i, 5) + " · " + (s.board[i] === 3 ? "돔" : s.board[i] + 1 + "층"),
          raise(false),
          threat
            ? 8
            : gift
              ? -6
              : 1 +
                (s.board[i] < 3 &&
                own.some((w) => near(w) && s.board[i] <= s.board[w])
                  ? 0.6
                  : 0),
          "건축",
        );
        if (god === "atlas" && s.board[i] < 3 && stock[3]>0)
          v.act(pos(i, 5) + " · 돔 덮기", raise(true), gift ? 5 : -1, "아틀라스의 돔");
      });
    if (again) v.act("건축 마치기", endTurn, 0.8, "건축");
  }
  if (!v.moves.length && !s.done)
    finish(
      s,
      seats(s, (p) => +(p !== s.p)),
      s.phase === "build" ? "건축 불가" : "이동 불가",
    );
  return v;
}
function quixo(s) {
  if (!s.board) s.board = Array(25).fill(0);
  const v = screen(
      s.from == null
        ? "내 기호 또는 빈 가장자리 큐브를 고르세요."
        : "큐브를 밀어 넣을 끝을 고르세요.",
    ),
    mark = s.p + 1,
    rows = lines(5);
  v.show(
    "밀기 보드",
    s.board.map((x) => tile(["·", "○", "×"][x], x === 1 ? 0 : x === 2 ? 2 : 7)),
    5,
  );
  if (s.from == null)
    s.board.forEach((x, i) => {
      if (
        (i < 5 || i >= 20 || i % 5 === 0 || i % 5 === 4) &&
        (!x || x === mark)
      )
        v.act(
          pos(i, 5),
          () => {
            s.from = i;
          },
          x ? 0 : 1,
          "집을 큐브",
        );
    });
  else {
    let i = s.from,
      x = i % 5,
      y = Math.floor(i / 5);
    for (const j of uniq([y * 5, y * 5 + 4, x, 20 + x]).filter(
      (j) => j !== i,
    )) {
      const step = i % 5 === j % 5 ? 5 * Math.sign(j - i) : Math.sign(j - i);
      let b = [...s.board];
      for (let k = i; k !== j; k += step) b[k] = b[k + step];
      b[j] = mark;
      const winner = [2 - s.p, mark].find((m) =>
        rows.some((l) => l.every((k) => b[k] === m)),
      );
      v.act(
        pos(j, 5) + "에서 밀기",
        () => {
          s.board = b;
          delete s.from;
          next(s);
          if (winner)
            finish(
              s,
              seats(s, (p) => +(p + 1 === winner)),
              "다섯 큐브 연결",
            );
          else repetition(s);
        },
        winner === mark
          ? 50
          : winner
            ? -50
            : Math.max(
                ...rows.map((l) => l.filter((k) => b[k] === mark).length),
              ),
        "밀어 넣기",0,{forecast:(step===1?"←":step===-1?"→":step===5?"↑":"↓")+(winner===mark?" 다섯 개 완성":winner?" 상대 줄 완성":" "+Math.abs((j-i)/step)+"칸 이동"),trace:seq(Math.abs((j-i)/step)+1).map(k=>i+step*k)},
      );
    }
  }
  return v;
}
function repetition(s) {
  s.seen ??= {};
  const key = JSON.stringify([s.p, s.board]);
  s.seen[key] = (s.seen[key] || 0) + 1;
  if (s.seen[key] === 3)
    finish(s, [0, 0], "모바일 대국 · 같은 국면 3회 무승부");
}
function gobble(s) {
  if (!s.board) {
    s.board = seq(9).map(() => []);
    s.reserve = [
      [2, 2, 2],
      [2, 2, 2],
    ];
  }
  const v = screen("남은 말이나 내 말을 골라 빈칸 또는 작은 말 위에 놓으세요."),
    top = (i) => s.board[i].at(-1),
    won = (p) => lines(3).some((l) => l.every((i) => top(i)?.p === p));
  v.show(
    "고블러스",
    s.board.map((a, i) =>
      tile(
        a.length ? pawn(top(i).p) + " " + ["소", "중", "대"][top(i).size] : "·",
        a.length ? (top(i).p ? 2 : 0) : 7,
      ),
    ),
    3,
  );
  function add(size, from) {
    seq(9)
      .filter((i) => i !== from && (top(i)?.size ?? -1) < size)
      .forEach((i) => {
        const piece = { p: s.p, size };
        const lifted = from == null ? null : s.board[from].pop();
        s.board[i].push(piece);
        const w = won(1 - s.p) ? 1 - s.p : won(s.p) ? s.p : null;
        s.board[i].pop();
        if (lifted) s.board[from].push(lifted);
        v.act(
          pos(i, 3),
          () => {
            if (from == null) s.reserve[s.p][size]--;
            else s.board[from].pop();
            s.board[i].push(piece);
            next(s);
            if (w != null)
              finish(
                s,
                seats(s, (p) => +(p === w)),
                "세 말 연결",
              );
            else repetition(s);
          },
          w === s.p
            ? 20
            : w != null
              ? -20
              : top(i)?.p === 1 - s.p
                ? 3
                : i === 4
                  ? 2
                  : 1,
          (from == null ? "손안의 말" : pos(from, 3)) +
            " · " +
            ["소", "중", "대"][size],0,
          {forecast:(top(i)?"덮을 말 "+["소","중","대"][top(i).size]:"빈칸")+
            (from!=null&&s.board[from].length>1?" · 드러날 말 "+["소","중","대"][s.board[from].at(-2).size]:"")+
            (w==null?"":w===s.p?" · 세 말 연결":" · 상대 세 말 연결")},
        );
      });
  }
  s.reserve[s.p].forEach((n, k) => {
    if (n) add(k, null);
  });
  s.board.forEach((_, i) => {
    if (top(i)?.p === s.p) add(top(i).size, i);
  });
  return v;
}
export const tiles = { azul, lucky, quarto, santorini, quixo, gobble };

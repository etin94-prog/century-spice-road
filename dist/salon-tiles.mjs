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
  v.show(
    "공방",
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
function santorini(s) {
  if (!s.board) {
    s.board = Array(25).fill(0);
    s.work = [[], []];
    s.phase = "setup";
  }
  let own = s.work[s.p],
    all = s.work.flat(),
    v = screen(
      {
        setup: "일꾼을 놓을 자리를 고르세요.",
        move: "이동할 일꾼과 목적지를 고르세요.",
        build: "이동한 일꾼 옆에 한 층을 지으세요.",
      }[s.phase],
    );
  v.show(
    "산토리니 · 기본전",
    s.board.map((h, i) =>
      tile(
        (all.includes(i) ? pawn(s.work[0].includes(i) ? 0 : 1) + " " : "") +
          (h === 4 ? "돔" : h + "층"),
        all.includes(i) ? (own.includes(i) ? 5 : 2) : h === 4 ? 0 : 7,
      ),
    ),
    5,
  );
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
          1,
          "초기 배치",
        );
    });
  if (s.phase === "move")
    own.forEach((from, k) =>
      neighbors(from, 5)
        .filter(
          (i) =>
            !all.includes(i) &&
            s.board[i] < 4 &&
            s.board[i] <= s.board[from] + 1,
        )
        .forEach((i) =>
          v.act(
            pos(i, 5) + " · " + s.board[i] + "층",
            () => {
              own[k] = i;
              s.worker = i;
              s.phase = "build";
              if (s.board[i] === 3)
                finish(
                  s,
                  seats(s, (p) => +(p === s.p)),
                  "3층 도착",
                );
            },
            s.board[i] * 2,
            "일꾼 " + pos(from, 5),
          ),
        ),
    );
  if (s.phase === "build")
    neighbors(s.worker, 5)
      .filter((i) => !all.includes(i) && s.board[i] < 4)
      .forEach((i) =>
        v.act(
          pos(i, 5) + " · " + (s.board[i] + 1) + "층",
          () => {
            s.board[i]++;
            s.phase = "move";
            next(s);
          },
          1,
          "건축",
        ),
      );
  if (!v.moves.length && !s.done)
    finish(
      s,
      seats(s, (p) => +(p !== s.p)),
      "이동 불가",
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
        "밀어 넣기",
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
            ["소", "중", "대"][size],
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

import {workshop} from './salon-workshop.mjs?v=1';
import { decorateTable, mountain } from './salon-atelier.mjs?v=1';
import { accessory, salonArt, salonGroup, salonTrail } from "./salon-component-art.mjs?v=atelier1";
import { tableGuides } from "./salon-new-data.mjs";
import { tableMotion, installPressFeedback, playFeedback } from "./salon-feedback.mjs?v=tv-2";
import {styleTable, surface, stylePiece, printPart} from "./salon-material.mjs?v=atelier1";
import { games, counts, state, pawn, sig, tile } from "./salon-core.mjs";
import { lessons, seatsFor } from "./salon-lesson.mjs?v=p7-4";
import { privateCards } from "./salon-private.mjs?v=1";
import { boardTv } from "./salon-board-tv.mjs?v=1";
import { pointName } from "./salon-go.mjs?v=p7-1";
import { tiles } from "./salon-tiles.mjs?v=p7-3";
import { callSet, sealCode, unseal, isSet, setLimit } from "./salon-risk.mjs?v=tv-1";
import {
  engines,
  start,
  applySeat,
  browserAction,
  setPace,
} from "./salon-room-engine.mjs?v=tv-1";
const bonus = ["go", "9줄 바둑", "GO", "", null, 2];
const catalog = [...games.slice(0,20), bonus, ...games.slice(20)];
const game =
  catalog.find(
    (g) => g[0] === new URLSearchParams(location.search).get("game"),
  ) ?? games[0];
const [id, name, en, description, , defaultN, family] = game,
  key = "salon-v1-" + id;
const inviteId = roomIdFromUrl(),
  // On the TV every seat is someone else's: the shared screen sits nowhere and shows nobody's hand.
  tv = boardTv.tv,
  // A phone at a TV table draws only what the shared screen wrote for its seat.
  pad = boardTv.pad,
  seat = () => (tv || pad ? boardTv.seat : online?.seat ?? 0);
const prefix = "ce000006" + catalog.indexOf(game).toString(16).padStart(2, "0");
const allowed = counts[id] ?? [defaultN];
function present(label) {
  if (tv || pad) return boardTv.present(label);
  if (!online?.ready || typeof label !== "string") return label;
  return label.replace(/AI [1-3]|나(?= ·|의 차례|$| )/g, (token) => {
    const i = token === "나" ? 0 : Number(token.slice(3));
    return i === seat()
      ? "나"
      : i < online.config.humans
        ? i === 0
          ? "방장"
          : "친구 " + i
        : token + " (" + online.config["level" + i] + ")";
  });
}
Object.assign(window, {
  salonRoom: {
    name,
    // Invitation rooms seat up to four; larger tables are for solo play against the computer.
    counts: allowed.filter((n) => n > 1 && n <= 4),
    max: Math.min(4, Math.max(...allowed)),
    prefix,
    close: () => document.getElementById("roomPanel").close(),
  },
  g: { edition: 6 },
  levels: ["Easy", "Medium", "Hard", "Hell"],
  review: { open: false },
  flightActor: null,
  el: (id) => document.getElementById(id),
  pace: (ms) => ms,
  stopAI: () => clearTimeout(timer),
  modal: (title, body) => {
    const panel = $("roomPanel");
    $("roomTitle").textContent = title;
    $("roomBody").innerHTML = body;
    if (!panel.open) panel.showModal();
  },
  newGame: (roles, random) => start(id, roles, random),
  apply: applySeat,
  chooseMove: browserAction,
  captureMove: () => null,
  recordMove: () => {},
  advance: (a) => {
    const actor = g.turn;
    let move;
    const accepted = applySeat(g, a, choice => {
      move = choice;
      motion.snapshot(actor === seat() ? onlineSource : null, choice);
      onlineSource = null;
    });
    if (accepted) {
      if (move) actionFeedback(actor, move);
      render();
    } else motion.clear();
  },
  myTurn: () =>
    !!(
      online?.ready &&
      online.connected &&
      !online.pending &&
      !g.over &&
      g.turn === seat()
    ),
  render,
  results,
});
const guides = [
  "같은 공방에서 한 무늬를 모두 가져오면 나머지는 중앙으로 갑니다. 준비 줄을 완성하면 벽면에 한 장을 붙입니다. 연결된 타일은 점수를 얻고 바닥 타일은 감점됩니다. 가로줄을 완성한 라운드에 끝납니다.",
  "손패 한 장을 같은 색 원정에 오름차순으로 내거나 버린 뒤 한 장을 뽑습니다. 시작한 원정은 −20점에서 출발하고 투자 카드는 배수를 올립니다. 세 판을 합산합니다.",
  "네 주사위를 두 쌍으로 나눕니다. 한 턴에 최대 세 봉우리를 오릅니다. 캠프를 확보하기 전에 이동에 실패하면 그 턴의 전진을 잃습니다.",
  "정원의 빈칸에 놓거나 기존 숫자를 교체합니다. 빈칸을 건너뛰더라도 같은 줄과 열에서 숫자가 증가해야 합니다. 비공개로 뽑은 클로버는 버릴 수 있습니다. 마지막 비공개 타일을 뽑은 차례까지 마치면 빈칸이 가장 적은 사람이 이깁니다.",
  "모두 한 장씩 고른 뒤 작은 카드부터 처리합니다. 내 숫자보다 작은 끝 카드 중 가장 가까운 줄에 붙입니다. 여섯 번째로 들어가면 앞의 다섯 장을 받습니다. 가장 낮으면 받을 줄을 직접 고릅니다.",
  "기본전 또는 신의 능력 8종(아폴로·아르테미스·아테나·아틀라스·데메테르·헤파이스토스·미노타우로스·판) 가운데 골라 둡니다. 위로 올라 3층에 서면 승리합니다. 신을 쓸 때는 선공이 두 장을 제시하고 후공이 먼저 한 장을 고릅니다. 각자 두 일꾼을 놓고 한 일꾼을 이웃 칸으로 이동한 뒤 그 주변에 건축합니다. 한 층까지만 올라가며 돔은 통과할 수 없습니다.",
  "전반에는 부동산에 입찰하고 후반에는 동시에 건물을 골라 수표를 받습니다. 패스하면 가장 낮은 매물을 가져가며 입찰액 절반을 내림해 돌려받습니다. 예를 들어 5를 걸면 2를 돌려받고 3을 냅니다. 최종 낙찰자는 전액을 냅니다.",
  "카드와 쌓인 칩을 모두 가져오거나 칩 하나를 내고 넘깁니다. 칩이 없으면 받아야 합니다. 연속된 카드 묶음은 가장 낮은 수만 벌점입니다.",
  "같은 색 연속 숫자, 같은 숫자 셋, 같은 색, 연속 숫자, 단순 합 순으로 강합니다. 공개된 카드만으로 승리를 입증하면 먼저 선점할 수 있고 동률이면 먼저 완성한 쪽이 얻습니다. 연속 세 돌 또는 총 다섯 돌로 승리합니다.",
  "카드를 뽑아 최대 세 장인 줄에 놓거나 한 줄을 받습니다. 받은 사람은 그 라운드에서 빠집니다. 가장 많은 세 색은 가점, 다른 색은 감점이며 조커는 유리하게 배분합니다.",
  "말에는 색·모양·높이·홈 네 속성이 있습니다. 상대에게 놓을 말을 건네고, 받은 사람은 빈칸에 놓습니다. 가로·세로·대각선 네 말이 한 가지 이상의 속성을 공유하면 승리합니다.",
  "입찰에 더한 지폐는 교체할 수 없습니다. 불명예 경매는 처음 패스한 사람이 카드를 가져가고 다른 참가자가 입찰액을 냅니다. 네 번째 녹색 카드가 나오면 최소 현금 보유자는 모두 탈락합니다.",
  "같은 수 또는 다음 수를 내고 6 다음에 라마, 라마 다음에 1을 냅니다. 중단하면 남은 서로 다른 숫자만큼 벌점을 받으며 라마는 10점입니다. 40점에 도달하면 종료합니다.",
  "2~4인 탈락전입니다. 내 팔레트에 한 장 내거나, 중앙 규칙을 바꾸거나, 두 행동을 함께 합니다. 턴을 마칠 때 해당 조건에서 남은 모두를 앞서야 하고, 앞설 수 없으면 탈락합니다. 마지막까지 남으면 승리합니다. 동률은 조건에 쓰인 가장 높은 카드로 비교합니다. 같은 숫자는 보라·남색·파랑·초록·노랑·주황·빨강 순으로 강합니다.",
  "굴린 주사위 중 한 눈을 모두 확보합니다. 이미 고른 눈은 다시 고를 수 없습니다. 벌레는 5점으로 계산하며 적어도 하나 필요합니다. 상대 맨 위 타일과 정확히 같으면 빼앗거나, 대신 그릴의 낮은 타일을 받을 수 있습니다.",
  "두 상승 더미와 두 하강 더미를 함께 관리합니다. 턴마다 두 장 이상 내고 보충합니다. 덱이 소진되면 한 장만 내도 됩니다. 정확히 10 차이로 방향을 거슬러 놓을 수 있습니다.",
  "가장자리에서 중립 또는 내 큐브를 집어 같은 줄의 다른 끝에서 밀어 넣습니다. 상대와 동시에 다섯 개가 이어지면 상대가 이깁니다. 같은 국면 세 번은 무승부로 처리합니다.",
  "크기별 두 말씩 사용합니다. 손안의 말을 놓거나 내 맨 위 말을 옮깁니다. 작은 말은 어느 색이든 덮을 수 있습니다. 같은 국면 세 번은 무승부로 처리합니다.",
  "다섯 사원에 들어갑니다. 귀환자끼리 바닥의 보석을 나누고, 단독 귀환하면 유물을 회수합니다. 같은 위험이 두 번 나오면 남은 탐험가는 이번 가방을 잃습니다.",
  "AI와 동시에 찾는 속도 대결입니다. 개수·색·채움·모양을 각각 봤을 때 셋 모두 같거나 셋 모두 달라야 합니다. 먼저 세 장을 고른 쪽이 1점, 틀리면 −1점입니다. 세트가 없으면 세 장이 자동으로 더 열립니다. AI 난이도가 높을수록 빨리 찾습니다. 친구 초대 방에서도 동시에 찾습니다. 판마다 45초 안에 세 장을 한 번 고르고, 더 빨리 맞힌 쪽이 1점입니다.",
];
const bga = [
  "azul",
  "lostcities",
  "cantstop",
  "luckynumbers",
  "sechsnimmt",
  "santorini",
  "forsale",
  "nothanks",
  "schottentotten",
  "coloretto",
  "quarto",
  "highsociety",
  "lama",
  "redsevengame",
  "heckmeck",
  "thegame",
  "quixo",
  "gobbletgobblers",
  "incangold",
  "set",
];
const $ = (id) => document.getElementById(id);
const element = (tag, cls, txt) => {
  const e = document.createElement(tag);
  e.className = cls;
  if (txt != null) e.textContent = present(txt);
  return e;
};
let s;
try {
  s = JSON.parse(localStorage.getItem(key));
} catch {}
if (!s || s.id !== id || !(counts[id] ?? [defaultN]).includes(s.n))
  s = state(id, defaultN);
// A lesson borrows the table: the real game waits in lesson.kept and is put back untouched.
let lesson = null;
let timer, selectedGroup;
const soloLevel = tableAI.attach($("guide"), "salon-" + id);
soloLevel.parentElement.hidden = Boolean(inviteId);
soloLevel.addEventListener("change", () => {
  if (!inviteId) render();
});
document.body.dataset.game = id;
if (id === "go" && new URLSearchParams(location.search).get("from") === "worldwide") {
  document.querySelector('header a[aria-label="게임 선반으로"]').href = "index.html#worldwide";
}
for (const n of counts[id] ?? [defaultN]) {
  const option = document.createElement("option");
  option.value = n;
  option.textContent = n > 1 ? n + "인 · AI " + (n - 1) + "명" : "혼자 하기";
  $("players").append(option);
}
$("players").value = s.n;
$("title").textContent = $("gameName").textContent = name;
$("en").textContent = en;
$("art").src =
  id === "go" ? "art/worldwide/game-10.webp" : family ? "art/table-themes/" + id + ".webp" : "art/salon/" + id + ".webp";
styleTable(id, $("art").getAttribute("src"));
const motion = tableMotion($("board"), $("turn"));
installPressFeedback(document.querySelector("main"));
let onlineSource = null;
document.title = name + " · 모바일 보드게임";
$("rule").textContent =
  tableGuides[id] ?? guides[catalog.indexOf(game)] ??
  "흑 선공, 백 덤 7.5집입니다. 활로가 없는 상대 돌을 잡습니다. 자살수와 같은 판 모양의 반복은 금지합니다. 양쪽이 연속 통과하면 사석을 표시하고 두 사람이 계가에 동의합니다. 이견이 있으면 대국을 재개하세요. 남은 돌과 둘러싼 빈집을 합산합니다.";
$("more").hidden = Boolean(family);
$("more").href =
  "https://boardgamearena.com/gamepanel?game=" +
  (bga[catalog.indexOf(game)] ?? "gogame");
$("help").onclick = () => $("guide").showModal();
$("restart").onclick = () => $("reset").showModal();
$("confirm").onclick = () => {
  clearTimeout(timer);
  s = state(id, Number($("players").value));
  selectedGroup = null;
  render();
  const cards=$("board").querySelectorAll('[data-part="card-face"],[data-part="card-back"]');
  if(cards.length)cardMotion.deal(cards,{delay:cardMotion.shuffle()});
};
function save() {
  if (inviteId || lesson || tv || pad) return;
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {}
}
function actionFeedback(actor, move) {
  playFeedback(cardAudio, id, move, actor === seat());
}
// The TV passes the seat badge of whoever moves (from) and may leave the drawing for when its dice have stopped (later).
function play(m, source, from, later) {
  if (pad) return boardTv.choose(m, source);
  if (lesson) return lessonPlay(m, source);
  if (inviteId && s.duel) {
    m.run();
    if (s.pick.length === 3) sealMine(s.pick);
    cardAudio.cue("deal");
    render();
    return;
  }
  if (inviteId) {
    if (!myTurn() || g.board.p !== seat()) return;
    const moves = engines[id](s).moves;
    const i = moves.findIndex(
      (a) => a.group === m.group && a.label === m.label,
    );
    if (i >= 0) {
      onlineSource = source;
      submitOnline({ kind: "move", i });
    }
    return;
  }
  if (!later) motion.snapshot(source, m, from);
  const before = s.p;
  const privateMove =
    family === "contest" ||
    (id === "six" && m.group === "내 카드") ||
    (id === "sale" && m.group === "팔 건물") ||
    id === "inca" ||
    (id === "schotten" && m.group === "내 카드");
  s.log.push(
    pawn(before) +
      " · " +
      (privateMove
        ? "카드 또는 행동 선택"
        : (m.group === "선택" ? "" : m.group + " · ") + m.label),
  );
  m.run();
  s.log = s.log.slice(-40);
  selectedGroup = null;
  if (later) return;
  actionFeedback(before, m);
  render();
}
function decorate(node, label) {
  if (id === "set" && /^(산호|비취|자수정) /.test(label)) {
    const [ink, fill, marks] = label.split(" ");
    const symbols = element("span", "setSymbols");
    symbols.setAttribute("aria-hidden", "true");
    for (const mark of marks) {
      const shape = element("i", "shape");
      shape.dataset.form = mark;
      shape.dataset.fill = fill;
      symbols.append(shape);
      const form={"◆":"diamond","●":"oval","≈":"wave"}[mark], shade={산호:"coral",비취:"jade",자수정:"amethyst"}[ink];
      const pattern={윤곽:"open",줄무늬:"striped",채움:"solid"}[fill];
      salonArt(shape,"set/sym-"+form+"-"+pattern+"-"+shade);
    }
    node.dataset.ink = ink;
    node.replaceChildren(symbols, element("small", "", ink + " · " + fill));
    node.setAttribute("aria-label", label);
  }
  // Lost Cities expeditions are laid out as a run of cards with the score they stand at.
  const route =
    id === "lost" &&
    node.classList.contains("piece") &&
    /^(\S+) ((?:★|\d+)(?:·(?:★|\d+))*)$/.exec(label);
  if (route) {
    const marks = route[2].split("·"),
      stars = marks.filter((m) => m === "★").length,
      total = (marks.reduce((t, m) => t + (Number(m) || 0), 0) - 20) * (1 + stars) + (marks.length >= 8 ? 20 : 0),
      run = element("span", "routeRun");
    run.append(element("b", "routeSuit", route[1]));
    for (const m of marks) run.append(element("i", "routeCard" + (m === "★" ? " wager" : ""), m));
    run.append(element("em", "routeScore" + (total < 0 ? " debt" : ""), (total > 0 ? "+" : "") + total));
    node.dataset.route = marks.length;
    node.replaceChildren(run);
    node.setAttribute("aria-label", present(label) + " · 현재 " + total + "점");
  }
  // Azul pattern lines are drawn as the board's staircase: one slot per tile, filled from the right.
  const line = id === "azul" && /^(\d)단 (\S+) (\d)\/\d$/.exec(label);
  if (line) {
    const [, size, mark, held] = line,
      tone = /\bt(\d)\b/.exec(node.className)?.[1] ?? "7",
      slots = element("span", "lineSlots");
    slots.setAttribute("aria-hidden", "true");
    for (let k = Number(size); k >= 1; k--) {
      const filled = k <= Number(held);
      slots.append(element("i", "lineSlot" + (filled ? " full t" + tone : ""), filled ? mark : ""));
    }
    node.dataset.line = size;
    node.replaceChildren(slots);
    node.setAttribute("aria-label", present(label));
  }
  if (id === "quarto" && /^(원|각)·/.test(label)) {
    const [shape, shade, height, hole] = label.split("·"),
      piece = element("i", "pawnModel");
    piece.setAttribute("aria-hidden", "true");
    piece.dataset.shape = shape;
    piece.dataset.shade = shade;
    piece.dataset.height = height;
    piece.dataset.hole = hole;
    node.prepend(piece);
    const file=[shade==="흑"?"dark":"light",shape==="원"?"round":"square",height==="높"?"tall":"short",hole==="홈"?"hollow":"solid"].join("-");
    salonArt(piece,"quarto/piece-"+file);
    if (!node.hasAttribute("aria-label")) node.setAttribute("aria-label",label);
    if (!node.title) node.title = label;
    // Keep the piece's name as real text: hidden on the painted board, read by screen readers.
    for (const text of [...node.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()))
      text.replaceWith(element("span", "piece-name", text.textContent));
  }
  if (
    id === "santorini" &&
    /층|돔/.test(label) &&
    node.classList.contains("piece")
  ) {
    const model = element("i", "towerModel");
    model.setAttribute("aria-hidden", "true");
    const level = label.includes("돔")
      ? 4
      : Number(label.match(/(\d)층/)?.[1] ?? 0);
    model.dataset.stage=String(level);
    for (let j = 0; j < level; j++)
      model.append(element("i", j === 3 ? "dome" : "tier"));
    if (label.includes("나") || label.includes("AI"))
      model.append(
        element("i", (tv || pad ? /(^| )나( |$)/.test(label) : present(label).includes("나")) ? "worker mine" : "worker"),
      );
    node.prepend(model);
    if (level>0) salonArt(model,"santorini/"+(level===4?"dome-on-"+(Number(label.match(/(\d)층/)?.[1]??3)):"tower-"+level));
    const worker=model.querySelector(".worker");
    if(worker){
      model.style.setProperty("--salon-level",Math.min(3,level));
      salonArt(worker,"santorini/worker-"+(worker.classList.contains("mine")?"mine":"rival"));
    }
  }
  return node;
}
function choose(m, cls = "move") {
  const b = element("button", cls + " t" + m.tone, m.label);
  if (lesson && !lesson.right && lesson.step.want.test(m.group + "|" + m.label)) b.dataset.goal = "";
  b.dataset.craftLabel = m.group + " · " + m.label;
  b.addEventListener('table-preview',({detail})=>{
    detail.message=m.motion?.forecast || (m.group==="선택"?"":m.group);
    if(id==="six"&&m.motion?.row>=0) detail.marks=[...document.querySelectorAll('#board [data-key]')].filter(n=>n.dataset.key===(m.motion.row+1)+"열");
    if(m.motion?.trace)detail.marks=m.motion.trace.map(i=>document.querySelector('#board .grid')?.children[i]);
    if(m.motion?.to)detail.marks=[...document.querySelectorAll('[data-part]')].filter(n=>n.dataset.pieceKey===m.motion.to||m.motion.targets?.includes(n.dataset.pieceKey));
  });
  b.onclick = () => play(m, b);
  return decorate(b, m.label);
}
function results() {
  const eligible = s.values
    .map((score, i) => ({ score, i, t: s.tie?.[i] ?? 0 }))
    .filter((x) => !s.excluded?.[x.i])
    .sort((a, b) => b.score - a.score || b.t - a.t);
  const winners = eligible
    .filter((x) => x.score === eligible[0].score && x.t === eligible[0].t)
    .map((x) => pawn(x.i));
  $("turn").textContent =
    id === "thegame"
      ? s.reason
      : winners.length
        ? winners.map(present).join(" · ") +
          " " +
          (winners.length > 1 ? "공동 1위" : "승리")
        : "전원 탈락";
  $("prompt").textContent = s.reason;
  $("board").replaceChildren(
    ...s.values.map((x, i) =>
      element(
        "div",
        "boardgroup",
        pawn(i) +
          " · " +
          x +
          "점" +
          (s.excluded?.[i] ? " · 탈락" : "") +
          (s.detail?.[i] ? String.fromCharCode(10) + s.detail[i] : ""),
      ),
    ),
  );
  $("actions").replaceChildren();
  motion.clear();
  if (!s.announced) {
    s.announced = true;
    cardAudio.result(
      id === "thegame"
        ? s.values[0]
          ? "win"
          : "loss"
        : winners.includes(pawn(seat()))
          ? winners.length > 1
            ? "draw"
            : "win"
          : "loss",
    );
  }
  save();
}
// Set is a race in solo play: the computer calls its set after a pace set by the level.
let raceTimer, raceKey, raceAt;
function race() {
  clearTimeout(raceTimer);
  if (id !== "set" || inviteId || lesson || tv || pad || s.done || s.called) {
    if (s.done) raceKey = null;
    return;
  }
  const table = s.table.join();
  if (table !== raceKey) {
    raceKey = table;
    const [lo, hi] = setPace[soloLevel.value] ?? setPace.Medium;
    raceAt = Date.now() + 1000 * (lo + Math.random() * (hi - lo));
  }
  raceTimer = setTimeout(() => {
    if (!callSet(s, 1)) return;
    s.log.push("AI 1 · 세트!");
    cardAudio.cue("pair", { pan: 0.25 });
    render();
  }, Math.max(0, raceAt - Date.now()));
}
// Room Set: both seats hunt at once. My answer is kept on this device until my seat may write it,
// and a short-lived presence mark tells the other seat how quickly I found a set.
let duelTimer, duelKey, duelMine, duelMark;
function duelRead() {
  const key = "salon-set-" + inviteId + "-" + seat() + "-" + s.round;
  if (duelKey === key) return duelMine;
  duelKey = key;
  duelMine = null;
  try {
    duelMine = JSON.parse(sessionStorage.getItem(key));
  } catch {}
  duelMine ??= { from: Date.now() };
  duelSave();
  // A write notifies this page at once, so it must wait for the replay in progress.
  const mark = duelMark;
  if (mark) setTimeout(() => roomService.set(mark, null).catch(() => {}), 0);
  duelMark = null;
  return duelMine;
}
function duelSave() {
  try {
    sessionStorage.setItem(duelKey, JSON.stringify(duelMine));
  } catch {}
}
function sealMine(cards) {
  const mine = duelRead();
  if (mine.code != null) return;
  const ms = Math.min(setLimit, Math.max(0, Date.now() - mine.from));
  mine.code = sealCode(s, ms, cards);
  duelSave();
  if (!isSet(cards)) return;
  duelMark = roomRef(
    roomService,
    inviteId,
    "presence/" + seat() + "/connections/set-" + s.round + "-" + Math.round(ms),
  );
  roomService.onDisconnect(duelMark).remove().catch(() => {});
  roomService.set(duelMark, true).catch(() => {});
}
// The quickest set another seat has already found this round, if any.
function rivalTime() {
  const times = s.sealed
    .filter((a) => a.p !== seat() && isSet(a.cards))
    .map((a) => a.ms);
  for (const [p, row] of Object.entries(online.presence ?? {}))
    if (Number(p) !== seat())
      for (const key of Object.keys(row?.connections ?? {})) {
        const [tag, round, ms] = key.split("-");
        if (tag === "set" && Number(round) === s.round) times.push(Number(ms));
      }
  return Math.min(...times, Infinity);
}
function duelTick() {
  clearTimeout(duelTimer);
  if (!inviteId || !online?.ready || !s?.duel || s.done) return;
  const mine = duelRead(),
    spent = Date.now() - mine.from;
  if (mine.code == null && spent > Math.min(setLimit, rivalTime())) {
    s.pick = [];
    sealMine(null);
    render();
    return;
  }
  if (mine.code != null && g.turn === seat() && myTurn())
    submitOnline({ kind: "seal", i: mine.code });
  else if (mine.code == null)
    $("prompt").textContent =
      "먼저 찾는 쪽이 가져갑니다 · " +
      Math.max(0, Math.ceil((setLimit - spent) / 1000)) +
      "초";
  duelTimer = setTimeout(duelTick, 250);
}
function render() {
  clearTimeout(timer);
  if (id === "set" && !inviteId && !lesson) s.live = true;
  if (inviteId) {
    if (!online?.ready) return;
    s = g.board;
    if (!s.duel && g.turn === seat() && s.p !== seat() && myTurn())
      timer = setTimeout(() => {
        if (myTurn() && g.board.p !== seat())
          submitOnline({ kind: "pass", i: 0 });
      }, 40);
  }
  const endMotion = s.done && (tv || motion.isStaged());
  const duel = Boolean(inviteId && s.duel && !s.done),
    observing = duel
      ? duelRead().code != null
      : pad ? !boardTv.mine
      : s.done || s.p !== seat() || Boolean(inviteId && !myTurn());
  const v = s.done && !endMotion ? null : pad ? boardTv.padView() : tv ? tvView() : engines[id](s);
  if (lesson) s.done = false;
  race();
  document.body.dataset.observing = String(observing);
  save();
  $("round").textContent = (family || [
    "azul",
    "lost",
    "six",
    "sale",
    "society",
    "coloretto",
    "lama",
    "inca",
  ].includes(id))
    ? "라운드 " + s.round
    : s.n + "인 대국";
  $("seats").replaceChildren(...Array.from({ length:s.n }, (_,i) => {
    const badge=element("span","seat"+(!s.done && s.p===i?" active":""),pawn(i));
    badge.dataset.pieceKey="seat-"+i;
    return badge;
  }));
  $("record").replaceChildren(
    ...s.log
      .slice(-10)
      .reverse()
      .map((l) => element("li", "", l)),
  );
  if (s.done && !endMotion && !(tv && v)) { // the drawing itself may have ended the game (no set left)
    results();
    return;
  }
  $("turn").textContent = lesson
    ? "배우기"
    : duel || (s.live && !s.called) ? "세트 경쟁" : present(pawn(s.p)) + "의 차례";
  $("prompt").textContent = duel && observing
    ? "답을 냈습니다. 상대를 기다리고 있습니다."
    : tv
    ? s.done ? "" : boardTv.waiting(s)
    : pad
    ? v.prompt
    : observing && !s.called
    ? "상대가 수를 고르고 있습니다."
    : v.prompt;
  const groups = Object.groupBy
    ? Object.groupBy(v.moves, (m) => m.group)
    : v.moves.reduce((o, m) => {
        (o[m.group] ??= []).push(m);
        return o;
      }, {});
  const names = Object.keys(groups);
  if (!names.includes(selectedGroup)) selectedGroup = names[0];
  const actions = $("actions");
  actions.replaceChildren();
  if(id==="azul"){
    const overview=element("button","groupTab","공방 축소");
    const boardEl=$("board");
    const sync=()=>{const compact=boardEl.classList.contains("overview");overview.textContent=compact?"원래 크기":"공방 축소";overview.setAttribute("aria-pressed",String(compact))};
    sync();overview.onclick=()=>{boardEl.classList.toggle("overview");boardEl.scrollTop=0;sync()};
    $("round").parentElement.querySelector(".factory-size")?.remove();
    overview.classList.add("factory-size");
    $("round").after(overview);
  }
  const multi = (id==="gobble" || family === "tiles" || names.length > 3) && !(id === "azul" && !s.pick);
  if (multi && (family !== "tiles" || id==="gobble")) {
    let nav = element("div", "tabs");
    names.forEach((k) => {
      const b = element("button", "groupTab", k);
      if(id==="gobble"&&/^손안의 말/.test(k)){
        const size={소:"s",중:"m",대:"l"}[k.at(-1)];
        if(size)accessory(b,"gobble/gobbler-p"+seat()+"-"+size)
      }
      b.setAttribute("aria-pressed", String(k === selectedGroup));
      b.onclick = () => {
        selectedGroup = k;
        render();
      };
      nav.append(b);
    });
    actions.append(nav);
  }
  const direct = new Set(),
    board = $("board");
  const scroll = board.scrollTop;
  const fragment = document.createDocumentFragment();
  if (inviteId && observing) {
    const privateHand = privateCards(s, seat());
    if (privateHand) v.show("내 보유 카드", privateHand);
  }
  const ownPreparation = pawn(seat()) + " · 준비 줄";
  const featured = id === "azul" && s.pick && !observing ? ownPreparation
    : id === "stop" || id === "worms" ? "주사위" : null;
  const visibleGroups = featured
    ? [...v.groups.filter(group => group.label === featured), ...v.groups.filter(group => group.label !== featured)]
    : v.groups;
  const myPlot = "plot-" + seat();
  const ordered = family === "tiles"
    ? [
      ...visibleGroups.filter(g => g.key === "offers"),
      ...visibleGroups.filter(g => g.key === myPlot),
      ...visibleGroups.filter(g => g.key !== "offers" && g.key !== myPlot),
    ]
    : visibleGroups;
  for (const g of ordered) {
    if (id==="thanks" && g.label.includes(" · 칩 ")) {
      const owner=s.chips.findIndex((_,i)=>g.label.startsWith(pawn(i)+" · "));
      if(owner>=0) g.label=pawn(owner)+" · 칩 "+(owner===seat()||s.done?s.chips[owner]:"비공개");
    }
    if (observing && ["내 패", "내 카드", "선택한 카드"].includes(g.label))
      continue;
    const box = element("section", "boardgroup" + (g.cols ? " gridgroup" : ""));
    box.append(element("h3", "", g.label));
    box.dataset.label = g.label;
    box.dataset.key = g.key ?? g.label
      .replace(/^(\d+열) · \d+벌점$/, "$1")
      .replace(/( · 벽면) \d+점$/, "$1");
    if (g.label.startsWith(pawn(seat()) + " ·")) box.dataset.mine = "";
    if(g.key==='dice-tray'&&s.chosen?.length)box.dataset.risk='';
    const area = surface(id, g.label, g.cols);
    // Floor tiles carry the same glaze as the corresponding supply, with no supply actions.
    const materialArea=id==="azul"&&g.label==="바닥"?"factory":area;
    box.dataset.surface = area;
    const row = element("div", g.key==="routes" ? "lineMap" : g.cols ? "grid" : "row");
    if (g.cols) row.style.setProperty("--n", g.cols);
    salonGroup(box,row,id,g.label);
    g.items.forEach(({ v: label, t, components, part }, i) => {
      const paintBoard = node => {
        if(part?.key)node.dataset.part=part.key;
        if(id==="red"&&g.label==="현재 규칙"){
          node.classList.add("rule-stack");
          node.style.setProperty("--layers",Math.min(5,s.canvas?.length||0)+"px");
          node.setAttribute("aria-label",label+" · 규칙 더미 "+(s.canvas?.length||0)+"장");
          node.dataset.stack=String(s.canvas?.length||0);
        }
        if(id==="six"&&g.label==="누적 벌점"&&s.pen[i]>0){
          accessory(node,"six/card-back","salon-accessory penalty-pack");
          node.style.setProperty("--layers",Math.min(5,Math.ceil(s.pen[i]/4))+"px");
        }
        if(id==="go"&&g.cols===9&&i===0&&Array.isArray(s.moves)){
          const count=s.moves.filter(m=>Number.isInteger(m)&&m>=0).length-s.board.filter(Boolean).length;
          if(count>0){
            const cup=element("span","stone-cup","잡은 돌 "+count);
            cup.title="양쪽이 잡은 돌 합계 · 면적 계가에 별도 가산하지 않습니다";
            box.querySelector("h3").append(cup);
          }
        }
        if(g.key==='reveal'&&s.lastBids?.filter(x=>x===part.count).length>1&&id==='signal-court')node.dataset.tie='';
        if(id==='tidal-bridges'&&part?.kind==='rail'&&part.owner<0&&s.round<6&&Math.floor((part.y-1)/2)===s.round%4)node.dataset.nextTide='';
        if (id==="azul" && label==="·" && g.cols===5 && g.label.includes("벽면")) {
          node.classList.add("wall-print");
          salonArt(node,"azul/wall-print-"+((i%5-Math.floor(i/5)+5)%5));
        }
        if (id==="lucky" && g.cols===4 && label!=="·" && [0,5,10,15].includes(i)) salonArt(node,"lucky/clover-start");
        if (id==="quixo" && s.from===i) {
          if(label==="·") salonArt(node,"quixo/cube-lifted");
          node.classList.add("lifted-cube");
        }
        if (id==="stop" && area==="trail") {
          const peak=Number(g.label.match(/^\d+/)?.[0]);
          salonTrail(node,label,i,i===s.p&&s.temp[peak]!=null,!!g.label.includes("정복")&&s.closed[peak]===i);
        }
        return node;
      };
      const selected = part?.select;
      if (!observing && selected) {
        const pick = element("button", "piece t"+t, label);
        pick.dataset.pick = "";
        pick.setAttribute("aria-label", selected + " 타일 선택");
        pick.setAttribute("aria-pressed", String(selectedGroup === selected));
        pick.onclick = () => {
          selectedGroup=selected;
          render();
          board.querySelector("[data-pick][aria-pressed=true]")?.focus({preventScroll:true});
        };
        row.append(printPart(pick,part,id,t));
        return;
      }
      const coord =
        id === "go"
          ? pointName(i)
          : String.fromCharCode(65 + (i % g.cols)) +
            (1 + Math.floor(i / g.cols));
      const candidates =
        !observing &&
        g.cols &&
        (!["azul", "lucky"].includes(id) ||
          (id === "lucky" && g.label.startsWith(pawn(seat()) + " ·"))) &&
        (id==="gobble" || family !== "tiles" || g.label.startsWith(pawn(seat()) + " ·"))
          ? v.moves.filter(
              (m) =>
                (!multi || m.group === selectedGroup) &&
                (m.label === coord || m.label.startsWith(coord + " ")),
            )
          : [];
      if(!observing&&id==="worms"&&g.label==="주사위"){
        const hit=v.moves.find(m=>m.group==="확보"&&m.label.startsWith(String(label)+" ×"));
        if(hit)candidates.push(hit);
      }
      if (!observing && part?.move) {
        const move = v.moves.find(m => m.label===part.move);
        if (move) candidates.push(move);
      }
      if (!observing && family==="dice" && g.key==="dice-tray") {
        const move=v.moves.find(m => m.label===label+" 선택");
        if (move) candidates.push(move);
      }
      if (!observing && family==="market" && g.key==="supply" && part) {
        const move=v.moves.find(m => m.group==="수집" && m.motion?.from===part.key);
        if (move) candidates.push(move);
      }
      if (!observing && id === "azul") {
        const source = v.moves.find((m) => m.group === g.label && m.tone === t);
        const line =
          s.pick && g.label === pawn(seat()) + " · 준비 줄"
            ? v.moves.find((m) => m.label === i + 1 + "단에 놓기")
            : null;
        if (source || line) candidates.push(source || line);
      }
      if (candidates.length === 1) {
        const m = candidates[0],
          b = choose(m, "piece");
        b.textContent = label === "·" ? coord : present(label);
        b.title = m.group + " " + m.label;
        b.setAttribute("aria-label", present(b.title));
        b.dataset.value = label;
        if(id==="go"&&(t===3||t===4)){
          // The review move and the stone underneath have different colours.
          b.classList.remove("t"+m.tone);
          b.classList.add("t"+t);
          b.setAttribute("aria-pressed",String(label==="×"));
          b.setAttribute("aria-label",coord+" "+(t===3?"흑돌":"백돌")+(label==="×"?" · 사석 표시 해제":" · 사석으로 표시"));
        }
        row.append(printPart(paintBoard(stylePiece(decorate(b, label), id, area, label, t, components)),part,id,t));
        direct.add(m);
      } else {
        const face = element("span", "piece t" + t, label);
        face.dataset.value = label;
        row.append(printPart(paintBoard(stylePiece(decorate(face, label), id, materialArea, label, t, components)),part,id,t));
      }
    });
    box.append(row);
    fragment.append(box);
  }
  const backPiles = {
    set: s.deck, lost: s.deck, six: s.deck, sale: s.buy?s.houses:s.checks, thanks: s.deck,
    schotten: s.deck, coloretto: s.deck, society: s.deck, lama: s.deck,
    red: s.deck, lucky: s.bag, inca: s.deck,
  };
  const stock = pad ? { length: 0 } : backPiles[id];
  let plant;
  if (id === "lucky") {
    const held=board.querySelector(".garden-tray .in-hand");
    const oldGarden=board.querySelectorAll("[data-mine] .grid .piece");
    const tray = element("section", "garden-tray");
    const take = (test, cls, text, label) => {
      const m = !observing && v.moves.find(test);
      const token = m ? choose(m) : element("span", "");
      if (m) direct.add(m);
      token.classList.add(cls);
      token.textContent = text;
      token.setAttribute("aria-label",label);
      token.title = label;
      tray.append(token);
      return token;
    };
    const bag=take(m=>m.label==="새 클로버 뽑기","garden-bag",String(stock.length),"새 클로버 뽑기 · 남은 "+stock.length+"개");
    if(stock.length)accessory(bag,"lucky/clover-back","salon-accessory bag-lid");
    if (s.draw && !observing) {
      const picked=take(()=>false,"garden-token",String(s.draw),"선택한 클로버 "+s.draw);
      picked.classList.add("in-hand");
    }
    for(const x of s.open){
      take(m=>m.group==="공개 클로버" && m.label==="클로버 "+x,"garden-token",String(x),"공개 클로버 "+x);
    }
    if (!lesson && !observing && !s.open.length && !s.draw) tray.append(element("small","","주머니를 눌러 뽑으세요"));
    fragment.prepend(tray);
    for (const cell of fragment.querySelectorAll(".grid .piece")) {
      const value=Number(cell.dataset.value);
      cell.classList.add(value ? "garden-token" : "garden-hole");
      if (value) {
        cell.textContent=String(value);
        if (held && cell.closest("[data-mine]") && held.textContent===String(value)) {
          const old=oldGarden[Array.from(cell.parentElement.children).indexOf(cell)];
          if(old?.dataset.value!==cell.dataset.value) plant={cell,from:held.getBoundingClientRect()};
        }
      }
    }
    for(const tile of fragment.querySelectorAll(".garden-token")) tile.dataset.tint=Number(tile.textContent)%4;
  } else if (stock?.length) {
    const box=element("section","boardgroup stock-deck");
    box.setAttribute("aria-label","남은 더미 "+stock.length+"장");
    box.append(element("h3","","남은 더미"));
    const stack=element("span","piece salon-deck",String(stock.length));
    stack.style.setProperty("--stack-depth",Math.min(7,Math.ceil(stock.length/10))+"px");
    if(id==="set")stack.classList.add("pattern-pack");
    else salonArt(stack,id+"/card-back");
    box.append(stack);
    fragment.append(box);
  }
  if(id==="worms"){
    const turned=16-s.grill.length-s.stacks.flat().length;
    if(turned>0){
      const title=fragment.querySelector("h3");
      if(title){
        const marker=element("span","turned-count","제외 "+turned);
        accessory(marker,"worms/tile-back","salon-accessory turned-worm");
        title.append(marker);
      }
    }
  }
  if(id==="stop")mountain(fragment,s,present);
  board.replaceChildren(fragment);
  // A new table starts at the top: writing the place it already has would only lay it out once more.
  if (scroll) board.scrollTop = id === "azul" && s.pick && !observing ? 0 : scroll;
  decorateTable(board,id,s);workshop(board,id);
  const motionTime = motion.settle();
  if(plant && !matchMedia("(prefers-reduced-motion: reduce)").matches){
    const {cell,from}=plant, to=cell.getBoundingClientRect();
    const x=from.left+from.width/2-to.left-to.width/2,y=from.top+from.height/2-to.top-to.height/2;
    const duration=lesson?1450:420;
    const height=Math.min(35,Math.hypot(x,y)*.15);
    window.tableArrival?.('wood',to.left+to.width/2,.30,duration*.00083);
    cell.style.zIndex="3";
    cell.animate([
      {transform:"translate("+x+"px,"+y+"px) scale(.8) rotate(-12deg)"},
      {transform:"translate("+x*.52+"px,"+(y*.52-height)+"px) scale(1.15) rotate(6deg)",offset:.46},
      {transform:"scale(.99) rotate(-2deg)",offset:.83},
      {transform:"translateY(-2px) rotate(1deg)",offset:.92},
      {transform:"none"}
    ],{duration,easing:"linear"}).onfinish=()=>cell.style.removeProperty("z-index");
  }
  if (tv) {
    actions.replaceChildren();
    boardTv.paintDice();
    boardTv.drawn(motionTime || 0);
    return;
  }
  if (endMotion) {
    timer=setTimeout(results,motionTime || 0);
    return;
  }
  // A replayed move is counted only after this render, so never write from inside it.
  clearTimeout(duelTimer);
  if (duel) duelTimer = setTimeout(duelTick, 0);
  if (observing) {
    actions.replaceChildren();
    if (pad) return boardTv.padDrawn();
    if (!inviteId)
      timer = setTimeout(async () => {
        const prior = s,
          actor = s.p,
          ply = s.ply,
          level = soloLevel.value;
        const action = await browserAction({
          board: s,
          turn: s.p,
          players: Array(s.n).fill({ level: soloLevel.value }),
        });
        if (
          s === prior &&
          s.p === actor &&
          s.ply === ply &&
          soloLevel.value === level &&
          !s.done
        )
          play(v.moves[action.i]);
      }, Math.max(480 * (globalThis.GameSpeed?.factor ?? 1), (motionTime || 0) + 90));
    return;
  }
  for (const k of multi ? [selectedGroup] : names) {
    const moves = groups[k].filter((m) => !direct.has(m));
    if (!moves.length) continue;
    const box = element("section", "movegroup");
    const title=element("h3", "", k);
    box.append(title);
    if(id==="gobble" && /^손안의 말/.test(k)) {
      const size={소:"s",중:"m",대:"l"}[k.at(-1)];
      if(size) accessory(title,"gobble/gobbler-p"+seat()+"-"+size);
    }
    const row = element("div", "choices");
    const area = surface(id, k, 0);
    row.append(...moves.map((m) => {
      const button = stylePiece(choose(m), id, area, m.label, m.tone);
      if (area === "rack") button.dataset.value = m.label;
      if (family==="contest" && /^\d+ 제출$/.test(m.label)) button.prepend(accessory(button,"shared/bid-card-face","salon-accessory bid-icon"));
      return button;
    }));
    box.append(row);
    actions.append(box);
  }
  const reversible = { azul: "pick", quixo: "from", schotten: "card" }[id];
  if (!inviteId && !pad && !lesson && reversible && s[reversible] != null) {
    const cancel = element("button", "", "다시 선택");
    cancel.onclick = () => {
      s[reversible] = null;
      selectedGroup = null;
      render();
    };
    actions.append(cancel);
  }
  decorateTable(actions,id,s);workshop(actions,id);
  if (pad) return boardTv.padDrawn();
  if (lesson?.hint) showGoal();
  if (!lesson && !actions.children.length && !direct.size)
    throw Error("No available action " + id);
}
// Lessons: real positions of this game, one right move at a time.
function lessonMove(k) {
  const list = lessons[id];
  clearTimeout(lesson.demoTimer);
  lesson.positions ??= [];
  if (lesson.positions[k]) s = structuredClone(lesson.positions[k]);
  else lesson.positions[k] = structuredClone(s);
  lesson.preview = null;
  lesson.at = k;
  lesson.recalling = false;
  lesson.step = list[k];
  lesson.right = lesson.hint = false;
  lesson.note = "";
  s.done = false;
  s.p = 0;
  lesson.step.put?.(s);
  lesson.prepared=structuredClone(s);
  selectedGroup = null;
  render();
  lessonStrip();
}
function startLesson() {
  if (lesson || inviteId || !lessons[id]) return;
  $("guide").close();
  lesson = { kept: s, helps:0, recalled:new Set() };
  s = state(id, seatsFor[id] ?? allowed.find((n) => n > 1));
  engines[id](s);
  $("lesson").hidden = false;
  document.body.dataset.lesson = "";
  for (const b of ["restart", "setupTop"]) $(b).disabled = true;
  lessonMove(0);
}
function endLesson() {
  const completed=lesson.right&&lesson.at===lessons[id].length-1;
  clearTimeout(lesson.demoTimer);
  s = lesson.kept;
  lesson = null;
  $("lesson").hidden = true;
  delete document.body.dataset.lesson;
  for (const b of ["restart", "setupTop"]) $(b).disabled = false;
  try {
    if(completed)localStorage.setItem("lesson-done-salon-" + id, "1");
  } catch {}
  selectedGroup = null;
  motion.clear();
  render();
}
function playLessonMove(move, source) {
  const replies = lesson.step.replies;
  const start = replies && source?.getBoundingClientRect();
  if (!replies) motion.snapshot(source, move);
  move.run();
  if (!replies) return;
  for (const value of replies) {
    const reply = engines[id](s).moves.find(m => m.group === "내 카드" && String(m.label) === String(value));
    reply.run();
  }
  return () => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    [move.label, ...replies].forEach((value, index) => {
      const card = $("board").querySelector('[data-value="' + value + '"]');
      if (!card) return;
      const box = card.getBoundingClientRect();
      const x = (index ? innerWidth * .83 : start?.left ?? 0) - box.left;
      const y = (index ? $("lesson").getBoundingClientRect().bottom : start?.top ?? innerHeight) - box.top;
      card.style.zIndex = "10";
      card.animate([
        {transform:"translate("+x+"px,"+y+"px) scale(1.12)",opacity:0},
        {transform:"translate("+x+"px,"+y+"px) scale(1.12)",opacity:1,offset:.12},
        {transform:"translate("+x*.48+"px,"+y*.5+"px) rotate(-8deg) scale(1.36)",opacity:1,offset:.52},
        {transform:"none",opacity:1,boxShadow:"0 0 0 3px #ffe688",offset:.87},
        {transform:"none",opacity:1}
      ],{duration:1100,delay:index*1160,fill:"backwards",easing:"ease-in-out"})
        .onfinish = () => card.style.removeProperty("z-index");
    });
  };
}
function lessonPlay(m, source) {
  if (lesson.right || lesson.preview) return;
  if (!lesson.step.want.test(m.group + "|" + m.label)) {
    lesson.helps++;
    if(lesson.recalling)window.studioSession?.complete(false);
    lesson.recalling=false;
    lesson.note = lesson.step.no;
    cardAudio.cue("tick");
    lessonStrip();
    return;
  }
  const reveal = playLessonMove(m, source);
  lesson.right = true;
  lesson.hint = false;
  if(lesson.recalling)lesson.recalled.add(lesson.at);
  lesson.note = lesson.step.yes;
  if(lesson.recalling){
    const run=window.studioSession?.complete(true);
    lesson.note+=' · 복습 성공'+(run?' · 연속 '+run+'회':'')
  }
  // The table stays mine to look at: no reply, no new round and no result sheet.
  s.done = false;
  s.p = 0;
  selectedGroup = null;
  actionFeedback(0, m);
  render();
  lessonStrip();
  reveal?.();
}
function showGoal() {
  for (const b of document.querySelectorAll("[data-goal]")) b.classList.add("lesson-goal");
  document.querySelector(".play-area [data-goal]")?.scrollIntoView({ block: "nearest" });
}
// Keep the exercise state intact, including random hands and dice. Run the
// demonstration on a copy, then give the same position back to the player.
function previewMove(manual=false) {
  lesson.preview = s;
  s = structuredClone(s);
  const move = engines[id](s).moves.find(m => lesson.step.want.test(m.group + "|" + m.label));
  if (!move) return retryMove();
  selectedGroup = move.group;
  lesson.hint = true;
  lesson.note = "";
  render();
  const target = document.querySelector(".play-area [data-goal]");
  target?.classList.add("demo-touch");
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)target?.animate([
    {translate:"0 0",filter:"brightness(1)"},{translate:"0 -6px",filter:"brightness(1.22)"},{translate:"0 0",filter:"brightness(1)"}
  ],{duration:680,iterations:2,easing:"ease-in-out"});
  target?.scrollIntoView({block:"center",inline:"nearest"});
  lessonStrip();
  const current=lesson;
  const finishDemo=()=>{
    if(lesson!==current||!lesson.preview||lesson.note)return;
    clearTimeout(lesson.demoTimer);
    target?.classList.remove("demo-touch");
    const reveal = playLessonMove(move, target);
    playFeedback(cardAudio, id, move, false);
    s.done = false;
    s.p = 0;
    lesson.hint = false;
    lesson.note = lesson.step.yes;
    selectedGroup = null;
    render();
    lessonStrip();
    $("lesson").scrollIntoView({block:"nearest"});
    reveal?.();
  };
  const hold=element('button','lesson-next',manual?'결과 보기':'잠깐 멈추기');
  hold.type='button';
  hold.onclick=()=>{
    clearTimeout(lesson.demoTimer);
    if(hold.textContent==='결과 보기')return finishDemo();
    hold.textContent='결과 보기';
  };
  $("lesson").querySelector('.lesson-keys')?.append(hold);
  if(!manual)lesson.demoTimer=setTimeout(finishDemo,1600);
}
function retryMove() {
  clearTimeout(lesson.demoTimer);
  s = lesson.preview;
  lesson.preview = null;
  lesson.note = "";
  lesson.hint = true;
  selectedGroup = engines[id](s).moves.find(m => lesson.step.want.test(m.group + "|" + m.label))?.group;
  motion.clear();
  render();
  lessonStrip();
}
function lessonStrip() {
  const { at, step, right, note } = lesson,
    last = at === lessons[id].length - 1,
    head = element("b", "lesson-step", "배우기 " + (at + 1) + " / " + lessons[id].length),
    say = element("p", "lesson-say", right ? note : step.say),
    keys = element("div", "lesson-keys");
  if(lesson.recalling&&!right&&!lesson.preview)say.textContent='방금 성공한 수를 다시 해 보세요. 막히면 위치를 확인하세요.';
  if(last&&right)say.textContent+=' · 복습 '+lesson.recalled.size+'회, 도움 '+lesson.helps+'회';
  head.style.setProperty('--step-progress',100*(at+1)/lessons[id].length+'%');
  say.setAttribute("aria-live", "polite");
  const key = (label, run, cls = "") => {
    const b = element("button", cls, label);
    b.type = "button";
    b.onclick = run;
    keys.append(b);
    return b;
  };
  key("그만하기", endLesson);
  if(at>0)key("이전 단계",()=>lessonMove(at-1));
  if(note&&!right&&!lesson.preview)key("이 수 연습",()=>{lesson.preview=structuredClone(lesson.prepared);lesson.recalling=false;retryMove()});
  if(lesson.preview && note)key("다시 시범",()=>{retryMove();previewMove()});
  if(lesson.preview && note && !last)key("다음 시범",()=>{lessonMove(at+1);previewMove()});
  if (lesson.preview) {
    head.textContent = "동작 시범 · " + (at + 1) + " / " + lessons[id].length;
    say.textContent = note || step.say;
    key("직접 해보기", retryMove, "lesson-next");
  } else if (right) {
    key("혼자 복습",()=>{
      // Restore the prepared position. Do not re-run a random step setup.
      clearTimeout(lesson.demoTimer);
      s=structuredClone(lesson.prepared);
      lesson.recalling=true;
      lesson.right=lesson.hint=false;
      lesson.note="";
      selectedGroup=null;motion.clear();render();lessonStrip()
    });
    key(last ? "배우기 마침" : "다음", last ? endLesson : () => lessonMove(at + 1), "lesson-next");
  } else {
    key("▶ 시범",()=>{lesson.helps++;lesson.recalling=false;previewMove()}, "lesson-next");
    key("어디인가요?", () => {
      lesson.helps++;lesson.recalling=false;lessonStrip();
      // The asked-for move may sit on another tab of actions.
      selectedGroup = engines[id](s).moves.find((m) => step.want.test(m.group + "|" + m.label))?.group;
      lesson.hint = true;
      render();
    });
  }
  const strip = $("lesson");
  strip.dataset.state = lesson.preview ? "demo" : right ? "right" : note ? "wrong" : "ask";
  strip.dataset.previewResult = String(Boolean(lesson.preview && note));
  strip.replaceChildren(head, say, ...(note && !right && !lesson.preview ? [element("p", "lesson-no", note)] : []), keys);
  if (right) strip.scrollIntoView({ block: "nearest" });
}
// The shared screen also shows what otherwise stands only among the buttons of the player to move.
function tvView() {
  const v = engines[id](s.done ? structuredClone(s) : s), sizes = ["소", "중", "대"];
  if (id === "set" && !s.called) v.groups.unshift({ label: "테이블", items: s.table.map(setTile) });
  if (id === "quarto") {
    const free = Array.from({ length: 16 }, (_, x) => x).filter((x) => !s.board.includes(x));
    const text = (x) => [x & 1 ? "원" : "각", x & 2 ? "흑" : "백", x & 4 ? "높" : "낮", x & 8 ? "홈" : "민"].join("·");
    if (s.gift != null) v.groups.push({ label: "건네받은 말", items: [tile(text(s.gift), s.gift & 2 ? 3 : 1)] });
    v.groups.push({ label: "남은 말", items: free.filter((x) => x !== s.gift).map((x) => tile(text(x), x & 2 ? 3 : 1)) });
  }
  if (id === "gobble") s.reserve.forEach((row, p) => v.groups.push({ label: pawn(p) + " · 손안의 말", items: row.flatMap((n, k) => Array.from({ length: n }, () => tile(pawn(p) + " " + sizes[k], p ? 2 : 0))) }));
  return v;
}
const setTile = (x) => {
  const p = [0, 1, 2, 3].map((i) => Math.floor(x / 3 ** i) % 3);
  return tile(["산호", "비취", "자수정"][p[1]] + " " + ["윤곽", "줄무늬", "채움"][p[2]] + " " + ["◆", "●", "≈"][p[3]].repeat(p[0] + 1), [2, 5, 6][p[1]]);
};
// What a move touches on the shared screen: lit up before it is played.
function spots(m) {
  const board = $("board"), group = (test) => [...board.querySelectorAll(".boardgroup")].find((g) => test(g.dataset.label || "")), out = [];
  for (const key of [m.motion?.from, m.motion?.to]) {
    const node = key && !/^seat-/.test(key) && board.querySelector('[data-piece-key="' + key + '"]');
    if (node) out.push(node);
  }
  if (out.length) return out;
  const cell = /^([A-J])(\d)(?: |$)/.exec(m.label);
  const grid = id === "lucky" ? group((l) => l.startsWith(pawn(s.p) + " ·"))?.querySelector(".grid") : board.querySelector(".grid");
  if (cell && grid) {
    const n = Number(getComputedStyle(grid).getPropertyValue("--n")) || 1;
    out.push(grid.children[(Number(cell[2]) - 1) * n + cell[1].charCodeAt(0) - 65]);
    const from = /^([A-J])(\d)/.exec(m.group);
    if (from) out.push(grid.children[(Number(from[2]) - 1) * n + from[1].charCodeAt(0) - 65]);
  }
  if (id === "azul") {
    const from = group((l) => l === m.group);
    if (from) out.push(...from.querySelectorAll(".piece.t" + m.tone));
    const line = /^(\d)단에 놓기/.exec(m.label);
    if (line) out.push(group((l) => l === pawn(s.p) + " · 준비 줄")?.querySelectorAll(".piece")[line[1] - 1]);
  }
  const whole = /^(\d+(?:번 돌|열))/.exec(m.label)?.[1];
  if (whole) out.push(group((l) => l.startsWith(whole)));
  if (id === "thegame" && /^\d더미/.test(m.group)) out.push(group((l) => l === "공용 더미")?.querySelectorAll(".piece")[m.group[0] - 1]);
  if (id === "lost") {
    const suit = sig.indexOf(m.label[0]);
    const place = m.group === "원정에 놓기" ? pawn(s.p) + " · 원정" : m.group === "버리기" || suit >= 0 ? "버림 더미" : null;
    out.push(place ? group((l) => l === place)?.querySelectorAll(".piece")[suit] : board.querySelector(".stock-deck .piece"));
  }
  if (id === "stop") for (const peak of m.label.match(/\d+/g) || []) out.push(board.querySelectorAll(".ridge-lane")[peak - 2]);
  if (id === "worms" && /타일/.test(m.label)) out.push(...[...board.querySelectorAll(".piece")].filter((n) => n.dataset.value === m.label.match(/\d+/)?.[0]).slice(0, 1));
  if (id === "quarto" && !cell) out.push([...board.querySelectorAll(".piece")].find((n) => n.dataset.value === m.label));
  if (id === "sale" && /패스/.test(m.label)) out.push(group((l) => l === "매물")?.querySelector(".piece"));
  if (id === "sale" && /입찰/.test(m.label)) out.push(group((l) => l === "현금과 입찰")?.querySelectorAll(".piece")[s.p]);
  if (id === "thanks") out.push(group((l) => l === "경매 카드")?.querySelector(".piece"));
  if (/뽑기/.test(m.label)) out.push(board.querySelector(".stock-deck .piece, .garden-bag"));
  return out.filter(Boolean);
}
if (tv || pad) boardTv.install({
  get s() { return s; },
  set s(next) { clearTimeout(timer); motion.clear(); s = next; selectedGroup = null; },
  engine: (state) => engines[id](state),
  newState: (n) => state(id, n),
  level: (value) => { soloLevel.value = value; },
  render, spots,
  play: (m, from, later) => play(m, null, from, later),
  cue: (name) => cardAudio.cue(name),
  // One printed card or piece of a phone's hand.
  piece(x, live, contest) {
    const label = String(x.v), area = surface(id, "내 보유 카드", 0), node = element(live ? "button" : "span", "piece t" + x.t, label);
    if (live) node.type = "button";
    node.dataset.value = label;
    if (contest) return printPart(node, { key: "hand-" + label, kind: "card-face", count: label }, id, x.t);
    stylePiece(decorate(node, label), id, area, label, x.t);
    const box = element("span", "");
    box.append(node);
    decorateTable(box, id, s);
    workshop(box, id);
    return node;
  },
  setCard(x) {
    const t = setTile(x), b = element("button", "piece t" + t.t, t.v);
    b.type = "button";
    b.dataset.value = t.v;
    return stylePiece(decorate(b, t.v), id, surface(id, "테이블", 0), t.v, t.t);
  },
});
$("learn").hidden = Boolean(inviteId) || !lessons[id];
$("learn").onclick = startLesson;
const clip = window.tableClip?.("salon-" + id);
if (clip && !$("learn").hidden) $("learn").after(clip);
if (!inviteId) {
  try {
    if (!localStorage.getItem("lesson-done-salon-" + id)) $("help").classList.add("lesson-new");
  } catch {}
  $("help").addEventListener("click", () => $("help").classList.remove("lesson-new"));
}
$("setupTop").onclick = () => (online ? roomMenu() : createOnline());
$("roomClose").onclick = () => $("roomPanel").close();
if (inviteId) {
  $("restart").hidden = true;
  if (
    !inviteId.startsWith(prefix) ||
    !new URLSearchParams(location.search).has("table")
  )
    roomError(Error("게임과 초대 링크가 일치하지 않습니다."));
  else enterOnline(inviteId);
} else if (!pad) render();
if (!inviteId && !tv && !pad) boardTv.offer(id, $("setupTop"));

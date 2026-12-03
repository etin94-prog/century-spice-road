const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const wood = new Set(["quarto", "quixo", "gobble"]);
const dice = new Set(["stop", "worms"]);

export function feedback(id, move = {}) {
  const label = move.label ?? "";
  const group = move.group ?? "";
  if (dice.has(id) && /굴리기/.test(label)) return ["roll", "clack", .24, "heavy"];
  if (/칩.*내기|입찰 확정|캠프 확보/.test(label)) return ["chip", null, 0, "commit"];
  if (id === "azul") return ["slide", "stone", .12, "commit"];
  if (id === "santorini") return ["swoosh", group.includes("건축") ? "rock" : "stone", .14, "commit"];
  if (id === "lucky") return ["slide", "seed", .14, "commit"];
  if (id === "go") return ["stone", null, 0, "commit"];
  if (wood.has(id)) return ["slide", id === "gobble" ? "thock" : "knock", .14, "commit"];
  if (id === "inca") return [label.includes("귀환") ? "chipStack" : "stone", null, 0, "commit"];
  if (dice.has(id)) return ["clack", null, 0, "commit"];
  return [/뽑기|보충/.test(label) ? "deal" : "slide", "land", .14, "commit"];
}

export function playFeedback(audio, id, move, own) {
  const [first, impact, delay, haptic] = feedback(id, move);
  const options = { gain: own ? 1 : .56, pan: own ? 0 : .2 };
  audio.cue(first, impact ? {...options, gain: options.gain * .78} : options);
  if (impact) audio.cue(impact, {...options, delay: reduced.matches ? 0 : delay});
  if (own) audio.buzz(haptic);
}

export function installPressFeedback(root) {
  let active;
  function clear() {
    active?.button.removeAttribute("data-salon-pressed");
    active = undefined;
  }
  const opts = {passive: true, capture: true};
  root.addEventListener("pointerdown", event => {
    clear();
    if (!event.isPrimary || event.button !== 0) return;
    const button = event.target.closest("button.piece, button.move, button.groupTab");
    if (!button || button.disabled) return;
    active = {id:event.pointerId, x:event.clientX, y:event.clientY, button};
    button.dataset.salonPressed = "";
  }, opts);
  root.addEventListener("pointermove", event => {
    if (active?.id === event.pointerId &&
        Math.hypot(event.clientX - active.x, event.clientY - active.y) > 9) clear();
  }, opts);
  for (const type of ["pointerup", "pointercancel", "scroll", "visibilitychange"]) {
    document.addEventListener(type, clear, opts);
  }
  window.addEventListener("blur", clear);
}

const movableSource = new Set(["factory", "rack", "roll", "domino"]);
const component = node => node.querySelector(".worker") ?? node;
function signature(node) {
  if (node.querySelector(".worker")) return "worker:" + (node.querySelector(".mine") ? "mine" : "other");
  return node.dataset.motionKey || node.dataset.value;
}
function visible(node, board) {
  const r = node.getBoundingClientRect(), bounds = board.getBoundingClientRect();
  return r.width && r.height && r.right > Math.max(0, bounds.left) &&
    r.left < Math.min(innerWidth, bounds.right) && r.bottom > Math.max(0, bounds.top) &&
    r.top < Math.min(innerHeight, bounds.bottom);
}
const materialStyles = ["background", "border", "borderRadius", "boxShadow", "color"];
function finishStyles(node) {
  const style = getComputedStyle(node);
  return Object.fromEntries(materialStyles.map(key => [key,style[key]]));
}
const easing = "cubic-bezier(.2,.72,.35,1)";
const landing = [
  {transform:"translateY(-9px) scale(1.04)", opacity:.67},
  {transform:"translateY(1px) scale(.985)", opacity:1, offset:.73},
  {transform:"none", opacity:1},
];
const tumbling = [
  {transform:"translate(-7px,-12px) rotate(-32deg) scale(.9)"},
  {transform:"translate(4px,0) rotate(18deg)"},
  {transform:"translate(-2px,-4px) rotate(-9deg)"},
  {transform:"none"},
];

export function tableMotion(board, status) {
  let pending;
  const flights = new Set();
  function snapshot(source, move) {
    if (reduced.matches || document.hidden) return;
    const pieces = new Map();
    for (const group of board.children) {
      pieces.set(group.dataset.key, [...group.querySelectorAll(".piece")].map(node => {
        const part = component(node);
        return {
          value: node.dataset.value,
          key: signature(node),
          rect: visible(part, board) ? part.getBoundingClientRect() : null,
          node: part,
        };
      }));
    }
    pending = {
      pieces, move,
      source: source?.isConnected && movableSource.has(source.dataset.face) &&
        visible(source, document.documentElement) && signature(source)
        ? {key:signature(source), rect:source.getBoundingClientRect(), node:source, style:finishStyles(source)} : null,
    };
  }
  function clear() {
    pending = null;
    for (const animation of flights) animation.cancel();
    flights.clear();
  }
  function flight(from, target, boardRoot) {
    const part = component(target);
    const to = part.getBoundingClientRect();
    const {left,top,width,height} = from.rect;
    const dx = to.left-left, dy = to.top-top;
    if (Math.hypot(dx,dy)<12 || !width || !height) return false;
    const moving = from.node.cloneNode(true);
    moving.removeAttribute("id");
    moving.removeAttribute("data-salon-pressed");
    moving.setAttribute("aria-hidden","true");
    moving.inert = true;
    if (moving.tagName === "BUTTON") moving.tabIndex = -1;
    moving.classList.add("salon-flight");
    Object.assign(moving.style,{
      top:top+"px", left:left+"px", width:width+"px", height:height+"px",
      minWidth:"0", minHeight:"0", ...from.style,
    });
    boardRoot.append(moving);
    const scale = "scale("+(to.width/width)+","+(to.height/height)+")";
    const anim = moving.animate([
      {transform:"translate(0,0) scale(1.03)"},
      {transform:"translate("+dx*.63+"px,"+(dy*.63-10)+"px) rotate(-3deg)",offset:.62},
      {transform:"translate("+dx+"px,"+dy+"px) "+scale,opacity:.2},
    ],{duration:285,easing});
    flights.add(anim);
    const done = () => { moving.remove(); flights.delete(anim); };
    anim.finished.then(done,done);
    return true;
  }
  function settle() {
    const change = pending;
    pending = null;
    if (!change || reduced.matches) return;
    const changed = [], departed = [];
    const roll = /굴리기/.test(change.move?.label ?? "");
    for (const group of board.children) {
      const before = change.pieces.get(group.dataset.key) ?? [];
      change.pieces.delete(group.dataset.key);
      const after = [...group.querySelectorAll(".piece")];
      before.forEach((old,i) => {
        if (!old.rect || !old.key) return;
        const remains = old.key.startsWith("worker:")
          ? after[i] && signature(after[i]) === old.key
          : after.some(node => signature(node) === old.key);
        if (!remains) departed.push(old);
      });
      after.forEach((node,i) => {
        if (node.dataset.face==="slot" || !visible(node,board)) return;
        if (before[i]?.value !== node.dataset.value || roll && node.dataset.face==="roll") changed.push(node);
      });
    }
    for (const items of change.pieces.values()) departed.push(...items.filter(old=>old.rect && old.key));
    const rotated = document.documentElement.classList.contains("card-landscape") && matchMedia("(orientation: portrait)").matches;
    let used = false;
    for (const [i,node] of changed.slice(0,9).entries()) {
      const key = signature(node);
      const options = departed.filter(old=>old.key===key);
      const origin = change.source?.key===key ? change.source : options.length===1 ? options[0] : null;
      const flew = !used && !rotated && node.dataset.face!=="roll" && origin && flight(origin,node,document.body);
      if (flew) used = true;
      const isDie = node.dataset.face==="roll";
      component(node).animate(isDie ? tumbling : landing,{
        duration:isDie ? 300 : 190,
        delay:flew ? 175 : Math.min(40,i*8),
        easing, fill:"backwards",
      });
    }
    if (!changed.length) status.animate([{opacity:.72},{opacity:1}],{duration:150});
  }
  return {snapshot,clear,settle};
}

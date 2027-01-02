const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Seen from a sofa a piece needs about twice the time it has under a finger.
const far = new URLSearchParams(location.search).has("tv") ? 2 : 1;
const speed = () => (globalThis.GameSpeed?.factor ?? 1) * far;
const wood = new Set(["quarto", "quixo", "gobble"]);
const dice = new Set(["stop", "worms"]);

export function feedback(id, move = {}) {
  const motion = move.motion?.type;
  if (motion === "roll") return ["roll","clack",.29,"heavy"];
  if (motion === "glaze" || motion === "rail") return ["slide",motion === "rail" ? "knock" : "stone",.27,"commit"];
  if (motion === "goods" || motion === "bank") return ["chip","chipStack",.25,"commit"];
  if (motion === "die") return ["clack",null,0,"commit"];
  if (motion === "contract" || motion === "card-back" || motion === "reveal") return ["deal",motion === "reveal" ? "land" : "thock",.26,"commit"];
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
// On the shared TV screen every move draws the whole table anew. Motion there starts a moment later, when the picture
// is ready, instead of stopping halfway; the very first one also waits for the graphics card.
let first = true;
function lead() {
  if (!new URLSearchParams(location.search).has("tv")) return 0;
  const wait = first ? 180 : 70;
  first = false;
  return wait;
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
  const find = key => key && document.querySelector('[data-piece-key="' + key + '"]');
  const inView = node => node && visible(node, node.closest("#board") || document.documentElement);
  function track(animation, end = () => {}) {
    flights.add(animation);
    const done = () => { flights.delete(animation); end(); };
    animation.finished.then(done, done);
  }
  function originalSnapshot(source, motion) {
    const node = find(motion.from) || source;
    const boardTurn = find("seat-" + motion.seat);
    const selected = inView(node) ? node : inView(boardTurn) ? boardTurn : null;
    return { motion, origin:selected?.getBoundingClientRect(), piece:inView(node) && node.dataset.part ? node : null };
  }
  function originalSettle({ motion, origin, piece }) {
    const k = speed(), wait = lead();
    if (motion.type === "roll") {
      motion.targets.forEach((key,i) => {
        const die=find(key);
        if (inView(die)) track(die.animate([
          {transform:"translate(0,-17px) rotate(-28deg) scale(.8)"},
          {transform:"translate(9px,2px) rotate(29deg) scale(1.06)",offset:.52},
          {transform:"translate(-3px,-4px) rotate(-9deg)",offset:.78},
          {transform:"none"},
        ],{duration:350*k,delay:wait+i*35*k,easing,fill:"backwards"}));
      });
      return wait+385*k;
    }
    if (motion.type === "reveal") {
      const cards=board.querySelectorAll('[data-key="reveal"] [data-part="card-face"]');
      cards.forEach((card,i) => {
        if (inView(card)) track(card.animate([
          {transform:"perspective(440px) rotateY(-88deg) translateY(-6px)",opacity:.35},
          {transform:"perspective(440px) rotateY(8deg)",opacity:1,offset:.8},
          {transform:"none"},
        ],{duration:305*k,delay:wait+i*45*k,easing,fill:"backwards"}));
      });
      return wait+(305+Math.max(0,cards.length-1)*45)*k;
    }
    const destination=find(motion.to), seat=find("seat-"+motion.seat);
    const target=inView(destination) ? destination : inView(seat) ? seat : status;
    const end=target.getBoundingClientRect();
    const source=piece || (destination?.dataset.part && destination.dataset.part!=="well" ? destination : null);
    const start=origin || end;
    const dx=end.left+end.width/2-start.left-start.width/2;
    const dy=end.top+end.height/2-start.top-start.height/2;
    const travel=source && Math.hypot(dx,dy)>18 && motion.type!=="rail";
    let delay=wait;
    if (travel) {
      const clone=source.cloneNode(true);
      clone.inert=true;
      clone.classList.add("tableFlight");
      clone.removeAttribute("data-salon-pressed");
      clone.removeAttribute("id");
      clone.removeAttribute("data-piece-key");
      clone.setAttribute("aria-hidden","true");
      const size=source===piece?start:source.getBoundingClientRect();
      const width=Math.min(size.width,84), height=Math.min(size.height,74);
      Object.assign(clone.style,{
        left:(start.left+(start.width-width)/2)+"px",
        top:(start.top+(start.height-height)/2)+"px",
        width:width+"px",height:height+"px",
      });
      document.body.append(clone);
      track(clone.animate([
        {transform:"translate(0,0) scale(.96)",opacity:1},
        {transform:"translate("+dx*.52+"px,"+(dy*.52-16)+"px) rotate(-7deg) scale(1.08)",offset:.54},
        {transform:"translate("+dx+"px,"+dy+"px) rotate(1deg) scale(.96)",opacity:.94},
      ],{duration:310*k,delay:wait,easing,fill:"both"}),()=>clone.remove());
      delay=wait+310*k;
    }
    track((target.querySelector(".model") || target).animate([
      {transform:travel?"translateY(-5px) scale(.94)":"translateY(-9px) scale(1.06)",opacity:.72},
      {transform:"translateY(2px) scale(.97)",opacity:1,offset:.72},
      {transform:"none",opacity:1},
    ],{duration:185*k,delay,easing,fill:"backwards"}));
    return delay+185*k;
  }
  // seatBadge: on the shared TV screen a piece whose way is not seen on the table comes from the player who moved it.
  let badge = null;
  function snapshot(source, move, seatBadge) {
    badge = null;
    if (reduced.matches || document.hidden) return;
    badge = seatBadge?.getBoundingClientRect() || null;
    if (move?.motion) {
      pending={ original:originalSnapshot(source,move.motion) };
      return;
    }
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
  function flight(from, target, boardRoot, wait) {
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
    ],{duration:285*speed(),delay:wait,easing,fill:"backwards"});
    flights.add(anim);
    const done = () => { moving.remove(); flights.delete(anim); };
    anim.finished.then(done,done);
    return true;
  }
  function settle() {
    const change = pending;
    pending = null;
    if (!change || reduced.matches) return 0;
    const was = new Map(change.pieces);
    if (change.original) return originalSettle(change.original);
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
    const wait = changed.length ? lead() : 0;
    // Of what is new, the pieces that were nowhere in their group before.
    const fresh = badge && !roll ? changed.filter(node => node.dataset.face!=="roll" && !["·","—"].includes(node.dataset.value) &&
      !(was.get(node.closest("[data-key]")?.dataset.key) ?? []).some(old => old.value === node.dataset.value)).slice(0,2) : [];
    for (const [i,node] of changed.slice(0,9).entries()) {
      const key = signature(node);
      const options = departed.filter(old=>old.key===key);
      let origin = change.source?.key===key ? change.source : options.length===1 ? options[0] : null;
      const sent = !origin && fresh.includes(node);
      if (sent) {
        const part = component(node), to = part.getBoundingClientRect(), k = .5;
        origin = {node:part, style:finishStyles(part), rect:{left:badge.left+badge.width/2-to.width*k/2, top:badge.top+badge.height/2-to.height*k/2, width:to.width, height:to.height}};
      }
      const flew = (!used || sent) && !rotated && node.dataset.face!=="roll" && origin && flight(origin,node,document.body,wait);
      if (flew) used = true;
      const isDie = node.dataset.face==="roll";
      component(node).animate(isDie ? tumbling : landing,{
        duration:(isDie ? 300 : 190)*speed(),
        delay:wait+(flew ? 175 : Math.min(40,i*8))*speed(),
        easing, fill:"backwards",
      });
    }
    if (!changed.length) status.animate([{opacity:.72},{opacity:1}],{duration:150});
    return changed.length ? wait+(used ? 380 : 230)*speed() : 0;
  }
  return {snapshot,clear,settle,isStaged:()=>Boolean(pending?.original)};
}

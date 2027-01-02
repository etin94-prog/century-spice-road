// What every shared screen in TV mode needs besides the game: the screen stays on, and a player who has left does not
// stop the others. A phone at a turn-based table tells the TV nothing until it plays, so only people can say that
// someone has gone: the TV's bar has a key that gives the seat to the computer, and one that gives it back.
const LATE = 60000;

// The screen must not go to sleep while the phones play: nobody touches this one. The browser drops the lock when the
// page is hidden, so it is taken again when the page comes back.
let wanted = false;
async function hold() {
  try { await navigator.wakeLock?.request("screen"); } catch {}
}
export function keepAwake() {
  if (!wanted) document.addEventListener("visibilitychange", () => { if (!document.hidden) hold(); });
  wanted = true;
  hold();
}

// away: a Set of seats played by the computer. name(seat), waiting() the phone seat the game waits for or -1, done()
// the game is over, changed(seat, gone) after a key. Returns { el, draw(), moved() }: the keys, a check of them (call
// it when the table changes), and the start of a new wait.
export function awayKeys({ away, name, waiting, done, changed }) {
  const el = document.createElement("span");
  el.className = "tv-away";
  let since = performance.now(), last = "", seat = -1;
  function key(text, seat, gone, cls) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = text;
    b.dataset.seat = seat;
    b.onclick = () => {
      if (gone) away.add(seat); else away.delete(seat);
      since = performance.now();
      changed(seat, gone);
      draw();
    };
    return b;
  }
  function draw() {
    const now = done() ? -1 : waiting();
    if (now !== seat) { seat = now; since = performance.now(); }
    const late = seat >= 0 && performance.now() - since > LATE, sign = [seat, late, done(), ...away].join();
    if (sign === last) return;
    last = sign;
    const keys = done() ? [] : [...away].sort().map((q) => key(name(q) + " 돌아옴 (지금은 AI)", q, false, "tv-back"));
    if (seat >= 0) keys.push(key(late ? name(seat) + "님을 1분 넘게 기다리는 중 · AI에게 맡기기" : name(seat) + " 자리 AI에게 맡기기", seat, true, late ? "tv-gone late" : "tv-gone"));
    el.replaceChildren(...keys);
  }
  setInterval(draw, 1000);
  return { el, draw, moved() { since = performance.now(); } };
}
export const awayText = "AI가 대신 두는 중 · 돌아오면 TV 화면의 ‘돌아옴’을 눌러 주세요";
export const awayStyles = `
  .tv-away{display:contents}.tv-bar{flex-wrap:wrap;justify-content:flex-end;max-width:min(96vw,1100px)}
  .tv-bar .late{background:#ffd98a;color:#2a1c05;font-weight:700;font-size:18px;min-height:44px;padding:0 14px}
  .tv-bar .tv-back{background:#bfe8cd;color:#10301d;font-weight:700}`;

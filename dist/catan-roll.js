"use strict";
// The dice of the ordinary Catan page. Held down, the key shakes them in the middle of the screen; let go, they roll, lie
// still and show their sum, and only then the island gives what they brought. The numbers come from the rules (catan-engine.js);
// this only shows them. The dice themselves are catan-dice.js (the dice-roll kit). TV mode throws its own (board-tv.js).
window.CatanRoll = (() => {
  if (window.BoardTv) return null;
  const seats = ["#e5202b", "#1c6dff", "#ffc914", "#0fa958"], inks = ["#fff", "#fff", "#2a1c00", "#fff"];
  DiceKit.colors([{ ink: "#c8331f", dots: "#fff6dc" }, { ink: "#f3ead2", dots: "#2a2018" }]); // one red, one white, as in the box
  const two = (root) => { const b = root.querySelectorAll(".vd")[1]; if (b) b.vd.player = 1; return root; };
  // Of the two that lie, the one with the second number is the white one.
  const white = (spots, n) => { const spot = spots.findLast((e) => +e.dataset.value === n), old = spot.querySelector(".vd"); old.replaceWith(DiceKit.die(old.vd.value, 1, parseFloat(getComputedStyle(spot).getPropertyValue("--die")), old.vd.turn)); return spots; };
  const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" });
  let stage = null, turn = 0, busy = false, rects = null;
  function open(seat, name) {
    stage?.remove();
    stage = make("div", ""); stage.id = "rollStage"; stage.setAttribute("aria-hidden", "true");
    const who = make("p", "who", name), felt = make("div", "felt");
    who.style.setProperty("--seat", seats[seat]); who.style.setProperty("--ink", inks[seat]);
    stage.append(who, felt); document.body.append(stage);
    return felt;
  }
  const close = () => { stage?.remove(); stage = null; };
  // No sound of its own where the page is muted.
  const quiet = () => { DiceKit.synth.muted = document.querySelector("[data-bgm-toggle]")?.getAttribute("aria-pressed") !== "true"; };
  const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
  return {
    get on() { return busy; },
    // ready: may I roll now. mover: [seat, name] of the one who does. go: tell the rules.
    connect(area, ready, mover, go) {
      DiceKit.holdToShake(area, ready, () => { quiet(); const felt = open(...mover()), hand = two(DiceKit.hand(2, 0, "62px")); felt.append(hand); return hand; }, () => {
        rects = [...stage.querySelectorAll(".vd")].map((e) => e.getBoundingClientRect());
        go();
        DiceKit.rest();
        if (!busy) setTimeout(() => { if (!busy) { rects = null; close(); } }, 2500); // a far table answers a moment later
      }, { drop: close, keys: ".rollKey" });
    },
    // Resolves when everybody has seen the sum; false when the table was left meanwhile.
    async show(dice, seat, name, person) {
      const mine = ++turn, key = dice.join() + Math.random(), from = rects; rects = null;
      busy = true; quiet();
      const felt = open(seat, name), spots = white(DiceKit.lay(felt, { values: dice, player: 0, key, max: 84 }), dice[1]), home = document.querySelector('#scores [data-seat="' + seat + '"]') || document.getElementById("scores");
      felt.classList.add("rolling");
      const start = from?.length ? from : home.getBoundingClientRect(), seen = start.bottom > 0 || from ? start : { left: innerWidth / 2 - 20, top: 0, width: 40, height: 20 };
      // One flight and then they roll to where they lie: they do not jump up again.
      await DiceKit.roll({ spots, area: felt.getBoundingClientRect(), from: seen, ms: GameSpeed.ms(person ? 1250 : 850), hops: [[0, .36, 1]] }).done;
      if (mine !== turn) return false;
      felt.classList.remove("rolling");
      const sum = dice[0] + dice[1];
      stage.append(make("p", "sum" + (sum === 7 ? " seven" : ""), dice.join(" + ") + " = " + sum + (sum === 7 ? " 도둑!" : "")));
      await wait(GameSpeed.ms(person ? 520 : 380));
      if (mine !== turn) return false;
      busy = false; close();
      return true;
    },
    stop() { turn++; busy = false; DiceKit.rest(); DiceKit.cut(); close(); },
    // The last throw, small, in the corner of the map.
    corner(dice) {
      const map = document.querySelector(".map"), box = document.getElementById("mapDice") || Object.assign(make("div", ""), { id: "mapDice" });
      if (!box.isConnected) { box.setAttribute("aria-hidden", "true"); map.append(box); }
      box.hidden = !dice.length;
      if (!dice.length || box.dataset.now === dice.join()) return;
      box.dataset.now = dice.join();
      box.replaceChildren(...dice.map((n, k) => { const at = make("span", "vdIn"); at.append(DiceKit.die(n, k, 27)); return at; }), make("strong", "", dice[0] + dice[1]));
    },
  };
})();

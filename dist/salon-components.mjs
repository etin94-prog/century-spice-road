import { salonArt } from "./salon-component-art.mjs?v=studio-1";

// Printed objects are described by the game view. This module only renders them.
const clover = "☘";
const piece = (kind, text) => {
  const span = document.createElement("span");
  span.className = kind;
  span.textContent = text;
  return span;
};
const cardGames = new Set([
  "lost", "six", "sale", "thanks", "schotten", "coloretto",
  "society", "lama", "red", "thegame",
]);
const icons = {
  lost: "✦", six: "✶", sale: "⌂", thanks: "−", schotten: "✥",
  coloretto: "◈", society: "❧", lama: "◇", red: "✧", thegame: "◇",
};

export function furnish(node, id, area, label, tone, components) {
  if (components) {
    const rack = piece("printed-rack", "");
    rack.setAttribute("aria-hidden", "true");
    for (const mark of components) {
      const card=piece("rack-card", mark);rack.append(card);
      if (id==="lost") salonArt(card,"lost/"+(mark==="★"?"wager-":"expedition-")+tone);
      if (id==="schotten") {
        const clan=["◆","☀","✿","✦","❖","✣"].indexOf(mark.split(" ")[0]);
        if(clan>=0) {
          card.textContent=mark.split(" ").at(-1);
          salonArt(card,"schotten/clan-"+clan);
        }
      }
    }
    node.classList.add("card-rack");
    if (!components.length) rack.classList.add("rack-empty");
    const name = id === "schotten" ? node.textContent.match(/^(?:AI [1-3]|나|방장|친구 [1-3])/)?.[0] : null;
    node.replaceChildren(...(name ? [piece("rack-owner", name)] : []), rack);
    node.setAttribute("aria-label", label);
    if (node.tagName !== "BUTTON") node.setAttribute("role", "img");
    return;
  }
  if ((id === "thanks" && /^칩 /.test(label)) ||
      (id === "inca" && area === "score" && /^\d+$/.test(label))) {
    node.dataset.object = "chips";
    return;
  }
  if (id === "lucky" && area === "board" && tone !== 7) {
    node.dataset.object = "clover";
    const leaf = piece("piece-art", clover);
    leaf.setAttribute("aria-hidden", "true");
    node.prepend(leaf);
    return;
  }
  if (id === "azul" && (area === "factory" || area === "board") && tone !== 7) {
    node.dataset.object = "ceramic";
    node.dataset.glaze = String(tone);
    return;
  }
  if (id === "worms" && area === "domino" && /^\d+$/.test(label)) {
    node.dataset.object = "worm-tile";
    const count = 1 + Math.floor((Number(label) - 21) / 4);
    const worms = piece("worm-engraving", "⌇".repeat(count));
    worms.setAttribute("aria-hidden", "true");
    node.prepend(worms);
    return;
  }
  if (id === "worms" && area === "roll" && label === "벌레") {
    node.dataset.object = "worm-die";
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", label);
    node.textContent = "〰";
    return;
  }
  if (id === "set" && node.querySelector(".setSymbols")) {
    node.dataset.object = "pattern-card";
    return;
  }
  if (!cardGames.has(id) || area !== "rack") return;
  // Leave action sentences on their own controls instead of printing them on tiny cards.
  if (node.classList.contains("move") && !/^(?:[◆☀✿✦❖✣◈↑↓]|\d+(?:$| 내기)|라마|건물 \d+$)/.test(label)) {
    node.dataset.face = "command";
    return;
  }
  if (id === "coloretto") {
    const copies = Number(label.match(/×(\d+)$/)?.[1]);
    if (copies > 1) node.dataset.stacked = copies > 2 ? "3" : "2";
  }
  node.dataset.object = id === "sale" && label.startsWith("수표") ? "cheque" : "printed-card";
  if (!node.querySelector(".card-rank")) {
    node.replaceChildren(piece("card-rank", label));
  }
  const marking = piece("corner-mark", icons[id]);
  marking.setAttribute("aria-hidden", "true");
  node.prepend(marking);
}

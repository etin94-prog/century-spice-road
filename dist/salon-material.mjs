import { furnish } from "./salon-components.mjs";

const rooms = {
  azul: ["#256b7f", "ceramic"], lost: ["#775535", "cards"],
  stop: ["#385f4d", "mountain"], lucky: ["#52632b", "garden"],
  six: ["#78352f", "cards"], santorini: ["#356c88", "island"],
  sale: ["#4c6471", "cards"], thanks: ["#773735", "cards"],
  schotten: ["#6a5037", "cards"], coloretto: ["#35675c", "cards"],
  quarto: ["#67513a", "wood"], society: ["#6e3f58", "cards"],
  lama: ["#6c586c", "cards"], red: ["#593e68", "cards"],
  worms: ["#7a552d", "dice"], thegame: ["#5e5342", "cards"],
  quixo: ["#704831", "wood"], gobble: ["#4c6074", "wood"],
  inca: ["#735025", "ruin"], set: ["#645574", "cards"],
  go: ["#805c37", "wood"],
};

export function styleTable(id, image) {
  const [accent, material] = rooms[id];
  document.body.dataset.material = material;
  document.body.style.setProperty("--felt", accent);
  document.body.style.setProperty("--table-art", 'url("' + image + '")');
}

export function surface(id, label, columns) {
  if (columns) return "board";
  if (label === "주사위" || (id === "worms" && label.startsWith("확보"))) return "roll";
  if (id === "azul" && /^(공방|중앙)/.test(label)) return "factory";
  if (id === "stop" && label.includes("봉우리")) return "trail";
  if (id === "inca" && label === "사원 통로") return "path";
  if (id === "worms" && /그릴|쌓은 타일/.test(label)) return "domino";
  if (id === "six" && /^\d+열/.test(label)) return "rack";
  if (/점수|벌점|현금과 입찰|원정대|남은 덱|보석/.test(label)) return "score";
  return rooms[id][1] === "cards" ? "rack" : "tray";
}

export function stylePiece(node, id, area, label, tone, components) {
  node.dataset.face = label === "·" || label === "—" ? "slot" : area;
  if (area === "roll" && /^[1-6]$/.test(label)) {
    node.dataset.pips = label;
    node.setAttribute("aria-label", "주사위 " + label);
    if (node.tagName !== "BUTTON") node.setAttribute("role", "img");
  }
  if (area === "rack" && /^\d{1,3}$/.test(label)) {
    const number = document.createElement("span");
    number.className = "card-rank";
    number.textContent = label;
    node.replaceChildren(number);
  }
  if (area === "trail") {
    const match = label.match(/(\d+)\/(\d+)$/);
    if (match) node.style.setProperty("--progress", (100 * Number(match[1]) / Number(match[2])) + "%");
  }
  if (area === "path") node.dataset.find = tone === 1 ? "gem" : "hazard";
  if (id === "gobble" && area === "board" && tone !== 7) {
    node.dataset.cup = { 소: "small", 중: "medium", 대: "large" }[label.at(-1)] ?? "medium";
  }
  furnish(node, id, area, label, tone, components);
  return node;
}

import { games, counts } from "./salon-core.mjs";
const shelf = document.querySelector("#salon nav");
const vegas = ["vegas", "라스베가스", "Las Vegas", "주사위를 나눠 여섯 카지노의 상금을 겨루세요.", "order", "2–4"];
const cards = [...games.slice(0,7), vegas, ...games.slice(7)].map(([id, name, en, description, , count, family], i) => {
  const link = document.createElement("a");
  link.href = id === "vegas" ? "vegas.html" : "salon.html?game=" + id;
  link.style.setProperty("--art", family || id === "vegas" ? "url(art/table-themes/" + id + ".webp)" : "url(art/salon/" + id + ".webp)");
  const rank = document.createElement("span");
  rank.textContent =
    i +
    1 +
    " · " +
    (counts[id] ? counts[id][0] + "–" + counts[id].at(-1) : count) +
    "인";
  const copy = document.createElement("div"),
    title = document.createElement("h2"),
    summary = document.createElement("p");
  title.textContent = name;
  title.lang = "ko";
  summary.textContent = description;
  copy.append(title, summary);
  link.append(rank, copy);
  return { link, search: [name, en, description].join(" ").toLowerCase() };
});

const search = document.querySelector("#salon input");
const result = document.querySelector("#salon output");
function render() {
  const query = search.value.trim().toLowerCase();
  const matches = cards.filter((card) => card.search.includes(query));
  shelf.replaceChildren(...matches.map((card) => card.link));
  result.textContent = matches.length + "개";
}
search.addEventListener("input", render);
render();

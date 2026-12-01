import { games, counts } from "./salon-core.mjs";
const shelf = document.querySelector("#salon nav");
games.forEach(([id, name, en, description, , count], i) => {
  const link = document.createElement("a");
  link.href = "salon.html?game=" + id;
  link.style.setProperty("--art", "url(art/salon/" + id + ".webp)");
  const rank = document.createElement("span");
  rank.textContent =
    i +
    1 +
    "위 · " +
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
  shelf.append(link);
});

// A World table on a phone in TV mode (tv-pad.js shows this page in a frame). The shared screen draws the seat's own
// picture of the table (ww-core.js look) and sends it as markup; this page dresses it with the game's own styles and
// hands back the number of the choice that was tapped (data-tv). No rule, no other seat's card ever comes here.
(() => {
  const surface = document.getElementById("surface"), game = Number(new URLSearchParams(location.search).get("game"));
  document.body.dataset.game = game;
  document.body.dataset.group = game <= 18 ? "보드" : "카드·패";
  // The markup comes through the room, so only what a table is made of is let in: no scripts, handlers, frames or
  // addresses outside this site.
  const tags = /^(div|span|button|i|b|em|small|strong|p|h2|h3|label|ul|ol|li|img|svg|g|path|circle|ellipse|rect|line|polyline|polygon|text|tspan|defs|lineargradient|radialgradient|stop|use|clippath|mask|pattern)$/i;
  const names = /^(class|style|role|title|alt|id|disabled|viewbox|d|fill|stroke|stroke-[a-z]+|fill-[a-z]+|opacity|cx|cy|r|rx|ry|x|y|x1|x2|y1|y2|dx|dy|width|height|points|transform|offset|stop-[a-z]+|text-anchor|font-[a-z]+|gradientunits|gradienttransform|preserveaspectratio|clip-path|mask|dominant-baseline|aria-[a-z]+|data-[a-z0-9-]+)$/i;
  const near = (url) => /^data:image\//.test(url) || (!/^([a-z][a-z0-9+.-]*:|[\\/])/i.test(url.trim()) && !url.includes(".."));
  function clean(html) {
    const page = new DOMParser().parseFromString("<body>" + html, "text/html");
    for (const el of [...page.body.querySelectorAll("*")]) {
      if (!tags.test(el.localName)) { el.remove(); continue; }
      for (const { name, value } of [...el.attributes]) {
        if (/^(src|href|xlink:href)$/i.test(name) ? near(value) : names.test(name)) {
          if (![...value.matchAll(/url\(\s*["']?([^"')]*)/gi)].every((m) => near(m[1])) || /image-set|@import|expression/i.test(value)) el.removeAttribute(name);
        } else el.removeAttribute(name);
      }
    }
    return [...page.body.childNodes].map((n) => document.importNode(n, true));
  }

  let sent = false, aimed = null, late = 0, last = "";
  const api = (window.WwPad = {
    onPick: null, onWhy: null,
    show(html, mine) {
      clearTimeout(late);
      sent = false;
      document.body.classList.toggle("waiting-turn", !mine);
      document.body.classList.remove("pad-sent");
      if (html === last) return;
      last = html;
      aimed = null;
      const scroll = [...surface.querySelectorAll("*")].filter((e) => e.scrollLeft).map((e) => [e.className, e.scrollLeft]);
      surface.replaceChildren(...clean(html));
      for (const [cls, left] of scroll) for (const e of surface.getElementsByClassName(cls)) e.scrollLeft = left;
    },
  });
  // A choice under the finger. On a dense board the nearest choice within a fingertip counts (the holes of the star,
  // the lines between the dots); in four-in-a-row the whole column does.
  function choiceAt(e) {
    const own = e.target.closest?.("[data-tv]:enabled");
    if (own) return own;
    const grid = e.target.closest?.(".board-grid") || surface.querySelector(".board-grid");
    if (!grid || !grid.contains(e.target) && e.target !== grid) return null;
    if (grid.classList.contains("drop")) {
      const cells = [...grid.querySelectorAll(".cell")], at = cells.indexOf(e.target.closest(".cell")), cols = Number(grid.style.getPropertyValue("--cols"));
      if (at >= 0) return cells.find((c, i) => i % cols === at % cols && c.matches("[data-tv]:enabled")) || null;
    }
    let best = null, least = 24;
    for (const el of grid.querySelectorAll("[data-tv]:enabled")) {
      const r = el.getBoundingClientRect();
      if (Math.min(r.width, r.height) >= 40) continue;
      const far = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom));
      if (far < least) [best, least] = [el, far];
    }
    return best;
  }
  surface.addEventListener("click", async (e) => {
    if (sent) return;
    const el = choiceAt(e);
    if (!el) {
      const why = e.target.closest?.("[data-why]")?.dataset.why;
      if (why) api.onWhy?.(why);
      return;
    }
    // A stone cannot be taken back: on squares smaller than a finger the first tap aims, the second one places.
    const board = (game === 7 || game === 10) && el.closest(".board-grid");
    if (board && el.getBoundingClientRect().width < 40 && aimed !== el) {
      aimed?.classList.remove("pad-aimed");
      (aimed = el).classList.add("pad-aimed");
      return api.onWhy?.("한 번 더 누르면 둡니다", true);
    }
    sent = true;
    document.body.classList.add("pad-sent");
    el.classList.add("pad-picked");
    // A lost answer must not lock the hand for good.
    late = setTimeout(() => { sent = false; document.body.classList.remove("pad-sent"); }, 4000);
    const ok = await api.onPick?.(Number(el.dataset.tv));
    if (!ok) { clearTimeout(late); sent = false; document.body.classList.remove("pad-sent"); el.classList.remove("pad-picked"); }
  });
})();

// The phone's part of Splendor, Century and Catan in TV mode. The phone shows the original game's own page in a frame
// (?pad, board-tv.js), drawn from the view the shared screen wrote for this seat: my cards and components, face up only
// here. Around it stay the join screen, the connection (tv-pad.js) and the phone's options (tv-pad-options.js).
const TvPadBoard = (() => {
  const $ = (id) => document.getElementById(id);
  const page = (edition) => {
    const [, salon] = /^salon_(\w+)$/.exec(edition) || [];
    if (salon) return "salon.html?game=" + salon.replaceAll("_", "-") + "&pad";
    const [, v] = /^century(\d+)$/.exec(edition) || [];
    if (!v) return ({ catan: "catan", vegas: "vegas" }[edition] || "splendor") + ".html?pad";
    return v === "1" ? "spice.html?pad" : "expedition.html?pad&" + (v.length > 1 ? "combo=" : "edition=") + v;
  };
  let api, ready, wasMine = false, ended = false, last, refused;
  function open(edition, send) {
    return (ready ??= new Promise((ok, bad) => {
      document.documentElement.classList.add("pad-board");
      const frame = document.createElement("iframe");
      frame.title = "내 화면";
      frame.allow = "autoplay";
      frame.onload = () => {
        api = frame.contentWindow.BoardTv;
        if (!api) return bad(Error("게임 화면을 열지 못했습니다. 새로고침해 주세요."));
        api.send = async (message, quiet) => { // quiet: the page has a sound of its own for it
          if (!quiet) TvPadOptions.feel("commit", "place");
          const done = await send(message);
          if (!done) say("TV 화면이 바뀌었습니다. 다시 골라 주세요.");
          return done;
        };
        api.onStatus = turn;
        api.onRefuse = (text) => { TvPadOptions.feel("refuse", "refuse"); say(text); };
        // Touches stay inside the frame: full screen and the first sound need to hear about them.
        frame.contentDocument.addEventListener("click", (e) => { TvPadOptions.touched?.(); if (e.target.closest("button,[role=button]")) TvPadOptions.feel("tap"); }, true);
        ok(api);
      };
      frame.src = page(edition);
      $("padPlay").append(frame);
    }));
  }
  function turn(now) {
    last = now;
    if (!refused) paint();
  }
  const paint = () => {
    $("padTurn").classList.toggle("refused", !!refused);
    $("padTurn").textContent = refused ? refused.text : last?.turn || "";
    // A narrow phone keeps the turn whole and leaves the round to the shared screen (tv-pad-board.css).
    if (!refused && last?.round && !last.over) $("padTurn").append(Object.assign(document.createElement("span"), { textContent: " · " + last.round }));
  };
  function say(text) {
    clearTimeout(refused?.timer);
    refused = { text, timer: setTimeout(() => { refused = null; paint(); }, 2600) };
    paint();
  }
  function show(view) {
    api.show(view);
    const now = api.status();
    if (now.over && !ended) TvPadOptions.result(api.won(view.seat));
    else if (now.mine && !wasMine) TvPadOptions.turn();
    ended = now.over;
    wasMine = now.mine;
    document.body.classList.toggle("mine", now.mine);
    $("padSeat").textContent = view.name;
  }
  return { open, show };
})();

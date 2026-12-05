(() => {
  const skins = [
    ["original", "오리지날 모드"],
    ["arcane", "컬드셉트 모드"],
    ["woodland", "먼작귀 모드"],
    ["occult", "주술회전 모드"],
    ["ember", "귀멸의 칼날 모드"],
  ];
  const ids = new Set(skins.map(([id]) => id));
  const params = new URLSearchParams(location.search);
  const root = document.documentElement;
  const selected = params.get("theme");
  const theme = ids.has(selected) ? selected : "original";
  const family = { spice: "century", expedition: "century" }[root.dataset.table] || root.dataset.table;
  const asset = (name) => "art/table-themes/" + name + ".webp";
  const url = (name) => "url(" + asset(name) + ")";
  const stock = ["bazaar", "guardian", "treasure", "vista", "wagon", "textiles", "river", "workshop", "tower"];
  const terrains = ["vista", "river", "tower", "catan", "workshop", "guardian"];
  const spiceThemes = {
    trade:["wagon", "bazaar", "textiles"],
    order:["treasure", "workshop", "tower"],
    upgrade:["guardian", "treasure", "workshop"],
    produce:["textiles", "bazaar", "river"],
  };
  const terrain = (i) => theme === "original" ? asset("terrain-" + i % 6) : asset(theme + "-" + terrains[i % terrains.length]);
  const variant = (piece, i = 0) => asset(theme + "-" + stock[(i + piece) % stock.length]);
  const portraitCounts = {woodland:8, occult:4, ember:8};
  const castSize = portraitCounts[theme] || 0;
  const host = location.hostname;
  const local = location.protocol === "file:" ||
    /^(localhost|127\.0\.0\.1|\[::1\])$/.test(host) ||
    /^(10\.\d+\.\d+|192\.168\.\d+|172\.(?:1[6-9]|2[0-9]|3[01])\.\d+)\.\d+$/.test(host);
  const showCast = castSize && (local || location.protocol === "https:");
  const cept = (i) => "art/cept-card-" + (13 + i % 30) + ".webp";
  const cardScene = (i) => asset(theme + "-card-" + (i % 3));
  if (castSize && local && family !== "index") {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "art/private-themes/portraits.css";
    document.head.append(link);
    if(family==="splendor"){
      const closeups=link.cloneNode();
      closeups.href="art/private-themes/closeups.css";
      document.head.append(closeups);
    }
  }
  const resources = {
    woodland: {unit:"간식", names:["초콜릿","블루베리","청사과","딸기","생크림 케이크","카라멜 푸딩"], illustrated:true},
    ember: {unit:"호흡", names:["번개의 호흡","물의 호흡","충의 호흡","불의 호흡","바람의 호흡","집중"], signs:["ϟ","≋","❋","♨","↟","◎"]},
    occult: {unit:"주력", names:["그림자 술식","결계술","식신술","저주술","반전술","주력 핵"], signs:["◈","▣","✣","✶","⊕","◉"]},
    arcane: {unit:"룬", names:["무속성 룬","물 룬","땅 룬","불 룬","바람 룬","마력 인장"], signs:["⬡","≋","▲","♨","↟","◎"]},
  };
  const gallery=family==="splendor"&&typeof SplendorCast!=="undefined"?SplendorCast.create(theme):null;
  let galleryKey=null;
  const lookKey=(id,patron,noble)=>((noble?"n":patron?"p":"d")+id);
  function planSplendor(keys,salt,isLocal){
    if(!gallery)return;
    const storageKey="splendor-cast-v1-"+theme;
    if(galleryKey!==salt){
      galleryKey=salt;
      let saved=[];
      if(isLocal)try{
        const cache=JSON.parse(localStorage.getItem(storageKey));
        if(cache?.salt===salt&&Array.isArray(cache.looks))saved=cache.looks.filter(Array.isArray);
      }catch{}
      gallery.reset(salt,saved);
    }
    if(gallery.plan(keys)&&isLocal)try{
      localStorage.setItem(storageKey,JSON.stringify({salt,looks:gallery.snapshot()}));
    }catch{}
  }
  const cardLook=id=>gallery?.look(lookKey(id,false,false));
  const centuryPortrait = (market, index) => {
    if (!showCast) return "";
    const slot = (market ? 210 : 220) + index;
    return '<span class="themePortrait centuryCast '+(market?'centuryFull':'centuryBust')+'" style="--character-art:var(--theme-portrait-'+slot+',none)" aria-hidden="true"></span>';
  };
  const privateArt=(kind,slot)=>"art/private-themes/"+theme+"-"+kind+"-"+slot+".webp";
  const splendorCast = (id, color, patron = false, noble = false) => {
    if(!showCast&&theme!=="arcane")return "";
    const variant = (id * 7 + Math.floor(id / 6) + (patron ? 11 : 0)) % 24;
    const pose = ["guard","lunge","channel","rally","dash","vigil"][variant % 6];
    const slot = castSize ? (id + Math.floor(id / castSize) + (patron ? 3 : 0)) % castSize : 0;
    const look=gallery?.look(lookKey(id,patron,noble));
    const base="var(--theme-portrait-"+slot+",none)";
    const art=look?(local?"url("+privateArt("portrait",look.slot)+")":"var(--theme-portrait-"+look.slot+","+base+")"):base;
    const closeup=look?'--character-closeup:var(--theme-closeup-'+look.actor+',var(--character-art));--character-max:var(--theme-closeup-max-'+look.actor+',195px);':'';
    return '<span class="splendorCast'+(noble?' nobleCast':'')+'" data-cast-pose="'+pose+'" data-cast-color="'+color+'"'+(look?.aura?' style="--cast-aura:'+look.aura+'"':'')+' aria-hidden="true">'+
      '<span class="castEffect"></span>'+(showCast?
        '<span class="themePortrait castStill castSlot'+slot+'"'+(look?' data-cast-actor="'+look.actor+'" data-cast-slot="'+look.slot+'"':'')+
        ' style="'+closeup+'--character-art:'+art+'"></span>'+
        (!noble?'<span class="themeProp" style="--character-prop:var(--theme-prop-'+(variant%3)+',none)"></span>':''):'')+'</span>';
  };
  window.tableTheme = {
    resources:family === "splendor" ? resources[theme] : null,
    splendorCast,
    planSplendor,
    cardLook,
    hasCloseup:actor=>!!gallery&&Number.isInteger(actor)&&(theme==="ember"?actor>=0&&actor<16:
      theme==="woodland"?actor>=0&&actor<4:[0,1,2,3,8,11].includes(actor)),
    centuryPortrait,
    theme,
    variant,
    art: (base, piece, i) => theme === "original" ? base : theme === "arcane" ? cept(i + piece * 7) : cardScene(i + piece),
    portrait: (i) => showCast
      ? '<span class="themePortrait castSlot'+(i%castSize)+'" style="--character-art:var(--theme-portrait-'+(i%castSize)+',none)" aria-hidden="true"></span>'
      : '',
    prop: (i) => showCast
      ? '<span class="themeProp" style="--character-prop:var(--theme-prop-'+(i%3)+',none)" aria-hidden="true"></span>'
      : '',
    terrain,
    spice: (kind, i) => {
      const scenes = {
        trade: [asset("original-century"), "art/trade.webp", "art/harbour.webp"],
        order: ["art/order.webp", asset("original-splendor"), "art/fort.webp"],
        upgrade: ["art/upgrade.webp", "art/guild-1-3.webp", "art/guild-2-2.webp"],
        produce: ["art/produce.webp", "art/settlement.webp", asset("terrain-3")],
      };
      if (theme === "original") return scenes[kind][i % 3];
      if (theme === "arcane") return cept(i + Object.keys(spiceThemes).indexOf(kind) * 7);
      return cardScene(i + Object.keys(spiceThemes).indexOf(kind));
    },
    site: terrain,
  };
  if (family !== "index") {
    root.dataset.boardTheme = theme;
    if (theme !== "original" && location.protocol === "https:") root.dataset.themeLock = "";
    root.style.setProperty("--table-scene", url(theme + "-" + family));
    root.style.setProperty("--stock-art", url(theme === "original" ? family === "splendor" ? "original-splendor" : "original-century" : theme + "-treasure"));
  }

  function picker(section, game) {
    const nav = section.querySelector("nav");
    const field = document.createElement("fieldset");
    field.className = "tableThemes";
    const legend = document.createElement("legend");
    legend.textContent = "카드와 구성품 테마";
    field.append(legend);
    let current = "original";
    try {
      const saved = localStorage.getItem("board-theme-" + game);
      if (ids.has(saved)) current = saved;
    } catch {}
    const apply = (id) => {
      Array.from(nav.querySelectorAll("a")).forEach((a, i) => {
        const link = new URL(a.getAttribute("href"), location.href);
        if (id === "original") link.searchParams.delete("theme");
        else link.searchParams.set("theme", id);
        a.setAttribute("href", link.pathname.split("/").at(-1) + link.search + link.hash);
        if (!a.dataset.baseArt) a.dataset.baseArt = a.style.getPropertyValue("--art");
        a.style.setProperty("--art", id === "original" ? a.dataset.baseArt : url(id + "-" + (i ? stock[(i + ["century", "catan", "splendor"].indexOf(game) * 2) % stock.length] : game)));
      });
    };
    for (const [id, label] of skins) {
      const option = document.createElement("label");
      option.style.setProperty("--sample", url(id + "-" + game));
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "skin-" + game;
      input.value = id;
      input.checked = id === current;
      input.addEventListener("change", () => {
        apply(id);
        try { localStorage.setItem("board-theme-" + game, id); } catch {}
      });
      const name = document.createElement("span");
      name.textContent = label;
      option.append(input, name);
      field.append(option);
    }
    nav.before(field);
    apply(current);
  }

  if (family === "index") document.addEventListener("DOMContentLoaded", () => {
    for (const game of ["century", "catan", "splendor"]) picker(document.getElementById(game), game);
  });
})();

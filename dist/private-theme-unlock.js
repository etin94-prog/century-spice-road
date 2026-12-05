(() => {
  const theme = document.documentElement.dataset.boardTheme;
  const themes = ["arcane", "woodland", "occult", "ember"];
  if (!themes.includes(theme) || !document.documentElement.hasAttribute("data-theme-lock")) return;
  const subtle = globalThis.crypto?.subtle;
  const utf8 = new TextEncoder();
  const decode64 = encoded => Uint8Array.from(atob(encoded), char => char.charCodeAt(0));
  const directory = "protected-themes/";
  const artFile = theme + "-art.bin?v=" + (document.documentElement.dataset.table==="splendor"?"cast-gallery":"solo-1");
  const assets = new Map();
  const motionClips = new Map();
  const closeups = new Map();
  let key, musicLoading, musicUrl;
  const bytes = async file => {
    const response = await fetch(directory + file);
    if (!response.ok) throw Error("theme-media-unavailable");
    return new Uint8Array(await response.arrayBuffer());
  };
  const decrypt = (key, payload, media) => subtle.decrypt({
    name:"AES-GCM", iv:payload.subarray(0,12),
    additionalData:utf8.encode(theme + "/" + media),
  }, key, payload.subarray(12));
  const createKey = async (password, manifest) => {
    const passwordKey = await subtle.importKey("raw", utf8.encode(password), "PBKDF2", false, ["deriveBits"]);
    const raw = await subtle.deriveBits({
      name:"PBKDF2", hash:"SHA-256", salt:decode64(manifest.salt), iterations:manifest.iterations,
    }, passwordKey, 256);
    const base = await subtle.importKey("raw", raw, {name:"HMAC", hash:"SHA-256"}, false, ["sign"]);
    const scoped = await subtle.sign("HMAC", base, utf8.encode(manifest.scope));
    return subtle.importKey("raw", scoped, "AES-GCM", false, ["decrypt"]);
  };
  // CryptoKey is non-extractable and structured-cloneable. All four theme
  // routes share this origin's store without retaining the password.
  async function savedKey(mode, operation) {
    if (!globalThis.indexedDB) return null;
    const db = await new Promise((resolve, reject) => {
      const open = indexedDB.open("board-private-themes", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("unlock");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
      open.onblocked = () => reject(Error("theme-storage-blocked"));
    });
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction("unlock", mode);
        const request = operation(tx.objectStore("unlock"));
        tx.oncomplete = () => resolve(request.result);
        tx.onabort = tx.onerror = () => reject(tx.error || request.error);
      });
    } finally { db.close(); }
  }
  const readKey = () => savedKey("readonly", store => store.get("theme-key"));
  const writeKey = key => savedKey("readwrite", store => store.put(key, "theme-key"));
  const forgetKey = () => savedKey("readwrite", store => store.delete("theme-key"));
  const notify = (message) => {
    const status = document.getElementById("privateThemeStatus");
    if (status) status.textContent = message;
  };
  async function music() {
    if (!key || musicLoading || musicUrl) return;
    musicLoading = true;
    try {
      const file = await bytes(theme + "-music.bin");
      const content = await decrypt(key, file, "music");
      musicUrl = URL.createObjectURL(new Blob([content], {type:"audio/mpeg"}));
      window.boardPrivateBgm = musicUrl;
      window.dispatchEvent(new Event("board-private-music"));
    } catch {
      notify("음원을 열 수 없습니다. 다시 시도해 주세요.");
    } finally { musicLoading = false; }
  }
  function applyImages(plain) {
    const pictures = JSON.parse(new TextDecoder().decode(plain));
    for (const [name, data] of pictures) {
      const match = /-(portrait|prop|motion)-([0-9]+)\.webp$/.exec(name);
      if (!match) continue;
      const asset = URL.createObjectURL(new Blob([decode64(data)], {type:"image/webp"}));
      const variable = "--theme-" + match[1] + "-" + match[2];
      assets.set(variable, asset);
      document.documentElement.style.setProperty(variable, "url(" + asset + ")");
    }
  }
  function loadMotion(slot) {
    if (!key || typeof SplendorCast==="undefined" || !SplendorCast.hasMotion(theme,slot) ||
        matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    if (!motionClips.has(slot)) {
      const media = "motion-" + slot;
      const version=theme==="woodland"?2:1;
      const request=bytes(theme+"-"+media+".bin?v="+version)
        .then(payload=>decrypt(key,payload,media))
        .then(frames=>new Blob([frames],{type:"image/webp"}))
        .catch(()=>{motionClips.delete(slot);return null;});
      motionClips.set(slot,request);
    }
    return motionClips.get(slot);
  }
  window.boardPrivateCloseup=actor=>{
    if(!key||!window.tableTheme?.hasCloseup?.(actor))return null;
    if(!closeups.has(actor)){
      const media="closeup-"+actor;
      const variable="--theme-"+media;
      const request=bytes(theme+"-"+media+".bin?v=1")
        .then(file=>decrypt(key,file,media))
        .then(async content=>{
          const asset=URL.createObjectURL(new Blob([content],{type:"image/webp"}));
          const image=new Image();
          image.src=asset;
          try{await image.decode();}catch(error){URL.revokeObjectURL(asset);throw error;}
          assets.set(variable,asset);
          document.documentElement.style.setProperty(variable,"url("+asset+")");
          document.documentElement.style.setProperty("--theme-closeup-max-"+actor,"none");
        })
        .catch(()=>{closeups.delete(actor);});
      closeups.set(actor,request);
    }
    return closeups.get(actor);
  };
  window.boardPrivateCardMotion=loadMotion;
  addEventListener("board-private-card-motion",async ({detail:slot})=>{
    const variable="--theme-motion-"+slot;
    if(assets.has(variable))return;
    const blob=await loadMotion(slot);
    if(!blob||assets.has(variable))return;
    const url=URL.createObjectURL(blob);
    assets.set(variable,url);
    document.documentElement.style.setProperty(variable,"url("+url+")");
  });
  addEventListener("board-private-bgm-request", music);
  function openDialog() {
    const dialog = document.getElementById("privateThemeDialog");
    if (!dialog.open) dialog.showModal();
  }
  function mount() {
    const header = document.querySelector("body > header .mast, body > header, main > header");
    if (!header) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "privateThemeButton";
    button.textContent = "개인 테마";
    button.onclick = openDialog;
    const dialog = document.createElement("dialog");
    dialog.id = "privateThemeDialog";
    dialog.setAttribute("aria-labelledby","privateThemeTitle");
    dialog.innerHTML = '<form><h2 id="privateThemeTitle">개인 테마 열기</h2><label>비밀번호 <input type="password" autocomplete="current-password" required></label><p id="privateThemeStatus" role="status"></p><div><a data-original>오리지널로 플레이</a><button type="button" data-close hidden>닫기</button><button type="submit">열기</button></div></form>';
    document.body.append(dialog);
    if (document.documentElement.dataset.table === "spice") {
      window.addEventListener("board-private-theme-open", openDialog);
    }
    const form = dialog.querySelector("form");
    const password = form.querySelector("input");
    const submit = form.querySelector('button[type="submit"]');
    const original = new URL(location.href);
    original.searchParams.delete("theme");
    form.querySelector("[data-original]").href = original.href;
    const close = form.querySelector("[data-close]");
    close.onclick = () => dialog.close();
    dialog.addEventListener("cancel", event => { if (!key) event.preventDefault(); });
    function applyTheme(candidate, plain) {
      applyImages(plain);
      key = candidate;
      window.boardPrivateThemeUnlocked = true;
      delete document.documentElement.dataset.themeLock;
      close.hidden = false;
      button.textContent = "개인 테마 적용됨";
      if (document.documentElement.dataset.table !== "spice") header.append(button);
      notify("개인 테마가 열렸습니다.");
      dialog.close();
      window.dispatchEvent(new Event("board-private-theme-unlocked"));
    }
    form.onsubmit = async (event) => {
      event.preventDefault();
      if (key) {
        music();
        dialog.close();
        return;
      }
      const typed = password.value;
      password.value = "";
      submit.disabled = true;
      notify("개인 테마를 열고 있습니다.");
      try {
        const [config, sealedArt] = await Promise.all([bytes("manifest.json"), bytes(artFile)]);
        const manifest = JSON.parse(new TextDecoder().decode(config));
        const candidate = await createKey(typed, manifest);
        const plain = await decrypt(candidate, sealedArt, "art");
        await writeKey(candidate).catch(() => {});
        applyTheme(candidate, plain);
      } catch (error) {
        notify(error.name === "OperationError" ? "비밀번호를 다시 확인해 주세요." : "개인 테마를 불러오지 못했습니다.");
        password.focus();
      } finally { submit.disabled = false; }
    };

    async function restore() {
      if (!subtle) {
        submit.disabled = true;
        notify("이 브라우저에서 개인 테마를 열 수 없습니다.");
        openDialog();
        return;
      }
      try {
        const candidate = await readKey();
        if (candidate) {
          const sealedArt = await bytes(artFile);
          const plain = await decrypt(candidate, sealedArt, "art");
          applyTheme(candidate, plain);
          return;
        }
      } catch (error) {
        if (error.name === "OperationError") await forgetKey().catch(() => {});
      }
      openDialog();
    }
    restore();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount, {once:true});
  else mount();
  addEventListener("pagehide", (event) => {
    if(event.persisted) return;
    for (const url of assets.values()) URL.revokeObjectURL(url);
    if (musicUrl) URL.revokeObjectURL(musicUrl);
  });
})();

const assert = require("node:assert/strict");
const { createCipheriv, createHmac, pbkdf2Sync, randomBytes } = require("node:crypto");
const { readFileSync, existsSync } = require("node:fs");
const { join, extname } = require("node:path");
const { chromium } = require("playwright");

const root = join(__dirname, "../dist");
const scope = "Boardgame Pages / theme media / v1";
const host = "https://boardgame-remember.test/";
const password = randomBytes(18).toString("base64");
const sample = "UklGRiwAAABXRUJQVlA4ICAAAABQAQCdASoCAAIAAUAmJQBOgCgAAP7vvVeLuxHGXijwAA==";
const slots = [...Array.from({length:8}, (_, i) => i),
  ...Array.from({length:96}, (_, i) => 100+i),
  ...Array.from({length:6}, (_, i) => 210+i),
  ...Array.from({length:5}, (_, i) => 220+i),
  ...Array.from({length:24}, (_, i) => 300+i)];
const portraits = JSON.stringify(slots.map(slot => ["test-portrait-"+slot+".webp", sample]));
function fixture() {
  const salt = randomBytes(16), iterations = 100000;
  const raw = pbkdf2Sync(password, salt, iterations, 32, "sha256");
  return {
    manifest: {salt:salt.toString("base64"), iterations, scope},
    key: createHmac("sha256", raw).update(scope).digest(),
  };
}
let bundle = fixture();
async function mount(context) {
  await context.route("https://**", route => route.abort());
  await context.route(host + "**", route => {
    const pathname = new URL(route.request().url()).pathname;
    if (pathname === "/protected-themes/manifest.json") {
      return route.fulfill({json:bundle.manifest});
    }
    const item = /^\/protected-themes\/(\w+)-(art|music)\.bin$/.exec(pathname);
    if (item) {
      const [,theme,kind] = item;
      const iv = randomBytes(12), cipher = createCipheriv("aes-256-gcm", bundle.key, iv);
      cipher.setAAD(Buffer.from(theme + "/" + kind));
      const content = kind === "art" ? portraits : readFileSync(join(root,"audio/bgm-guild-01.mp3"));
      const bytes = Buffer.concat([iv, cipher.update(content), cipher.final(), cipher.getAuthTag()]);
      return route.fulfill({body:bytes, contentType:"application/octet-stream"});
    }
    const file = join(root, pathname);
    if (!existsSync(file) || pathname === "/") return route.fulfill({status:404});
    const mime = {".html":"text/html", ".js":"application/javascript", ".css":"text/css",
      ".webp":"image/webp", ".mp3":"audio/mpeg", ".svg":"image/svg+xml"};
    return route.fulfill({path:file, contentType:mime[extname(file)] || "application/octet-stream"});
  });
}
async function unlocked(page) {
  await page.waitForFunction(() => window.boardPrivateThemeUnlocked);
  assert.equal(await page.locator("html").getAttribute("data-theme-lock"), null);
  assert.equal(await page.locator("#privateThemeDialog").isVisible(), false);
}
async function test() {
  const browser = await chromium.launch(process.env.QA_CHANNEL ? {channel:process.env.QA_CHANNEL} : {});
  const device = {isMobile:true, hasTouch:true, viewport:{width:390,height:844}, reducedMotion:"reduce"};
  try {
    const samePhone = await browser.newContext(device);
    await mount(samePhone);
    const page = await samePhone.newPage();
    page.setDefaultTimeout(10000);
    await page.goto(host + "splendor.html?theme=occult");
    const cardCut = p => p.locator("#market .card .castStill").first().evaluate(node=>{
      const art=node.style.getPropertyValue("--character-art");
      const slot=art.match(/--theme-portrait-\d+/)?.[0];
      return !!slot&&getComputedStyle(document.documentElement).getPropertyValue(slot).includes("blob:")&&
        getComputedStyle(node).backgroundImage.includes("blob:");
    });
    const login = page.locator("#privateThemeDialog");
    assert.equal(await cardCut(page),false,"Variant artwork must be inaccessible while locked");
    await login.locator("input").fill(password);
    await login.locator('[type="submit"]').tap();
    await unlocked(page);
    assert.equal(await cardCut(page),true,"The market uses a protected card-specific cut");
    const saved = await page.evaluate(() => new Promise(resolve => {
      const opening = indexedDB.open("board-private-themes");
      opening.onsuccess = () => {
        const conn = opening.result;
        const reading = conn.transaction("unlock").objectStore("unlock").get("theme-key");
        reading.onsuccess = () => {
          resolve(reading.result instanceof CryptoKey && !reading.result.extractable);
          conn.close();
        };
      };
    }));
    assert(saved, "The stored key is a non-extractable CryptoKey");
    for (const route of ["spice.html?theme=woodland","catan.html?theme=ember","expedition.html?theme=arcane"]) {
      await page.goto(host + route);
      await unlocked(page);
    }
    const newTab = await samePhone.newPage();
    await newTab.goto(host+"splendor.html?theme=ember");
    await unlocked(newTab);
    await newTab.setViewportSize({width:844,height:390});
    await newTab.reload();
    await unlocked(newTab);
    assert.equal(await cardCut(newTab),true,"The landscape market restores a protected card-specific cut");
    for (const theme of ["ember","occult"]) {
      await newTab.goto(host+"splendor.html?theme="+theme);
      await unlocked(newTab);
      const visible = await newTab.locator("#market .card").evaluateAll(cards => cards.map(card => {
        const portraits = card.querySelectorAll(".castStill");
        return {count:portraits.length, art:getComputedStyle(portraits[0]).backgroundImage};
      }));
      assert(visible.length > 0 && visible.every(item => item.count === 1 && item.art.includes("blob:")),
        theme + " development cards each use one protected character");
    }
    for (const theme of ["ember","occult","woodland"]) {
      await newTab.goto(host+"spice.html?theme="+theme);
      await unlocked(newTab);
      assert.equal(await newTab.locator("header .privateThemeButton").count(),0,
        "The private-theme control must leave the market rows their full screen height");
      for (const [row, framing, start, size] of [["merchants","centuryFull",210,6],["orders","centuryBust",220,5]]) {
        const actual = await newTab.locator("#"+row+" ."+framing).evaluateAll(nodes => nodes.map(node => ({
          slot:Number(node.style.getPropertyValue("--character-art").match(/--theme-portrait-(\d+)/)?.[1]),
          visible:getComputedStyle(node).backgroundImage.includes("blob:"),
        })));
        assert.deepEqual(actual, Array.from({length:size}, (_, i) => ({slot:start+i, visible:true})),
          theme + " has different characters in its full and half-body market rows");
      }
    }


    const setupClose = newTab.locator("#modal #close");
    if (await setupClose.isVisible()) await setupClose.tap();
    await newTab.locator("#options").tap();
    await newTab.getByRole("button",{name:"개인 테마",exact:true}).tap();
    assert.equal(await newTab.locator("#privateThemeDialog").isVisible(),true);
    assert.equal(await newTab.locator("#privateThemeDialog [data-close]").isVisible(),true);
    await newTab.locator("#privateThemeDialog [data-close]").tap();

    const differentPhone = await browser.newContext(device);
    await mount(differentPhone);
    const newPhonePage = await differentPhone.newPage();
    await newPhonePage.goto(host+"catan.html?theme=ember");
    await newPhonePage.locator("#privateThemeDialog").waitFor();
    await differentPhone.close();

    bundle = fixture();
    await page.goto(host+"spice.html?theme=woodland");
    await login.waitFor();
    assert.equal(await page.locator("html").getAttribute("data-theme-lock"), "");
    await login.locator("input").fill(password);
    await login.locator('[type="submit"]').tap();
    await unlocked(page);
    console.log("Private themes: one unlock across all four pages, tab/reload restore, fresh device and changed key prompt");
  } finally {await browser.close();}
}
test().catch(error => {console.error(error);process.exitCode=1;});

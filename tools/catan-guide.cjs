// The guides that are not pictures of the game yet: cards, the number disc, and the eight steps of everything that moves.
// node tools/catan-guide.cjs <folder>   (GAME_URL: where dist is served)
'use strict';
const fs = require('node:fs'), path = require('node:path'), { chromium } = require('playwright');
const out = process.argv[2], base = process.env.GAME_URL || 'http://127.0.0.1:8098/';
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch(process.env.QA_CHANNEL ? { channel: process.env.QA_CHANNEL } : {}), page = await browser.newPage();
  page.on('pageerror', e => console.log(e.message));
  await page.goto(new URL('catan.html', base).href);
  const made = await page.evaluate(async () => {
    const files = {}, GREEN = '#00ff00', canvas = (w, h, fill) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = c.getContext('2d'); if (fill) { x.fillStyle = fill; x.fillRect(0, 0, w, h); } return [c, x]; };
    const keep = (name, c) => { files[name] = c.toDataURL('image/png').split(',')[1]; }, load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
    // ---- Movement: eight squares of 256, drawn by the very figures of catan-life.js ----
    const art = CatanLife.art, SIDE = 256, K = 10;
    const strip = (name, draw) => { const [c, x] = canvas(SIDE * 8, SIDE, GREEN); for (let i = 0; i < 8; i++) { x.save(); x.beginPath(); x.rect(i * SIDE, 0, SIDE, SIDE); x.clip(); x.translate(i * SIDE + SIDE / 2, SIDE * .95); x.lineCap = x.lineJoin = 'round'; draw(x, i, i / 8 * Math.PI * 2); x.restore(); } keep('life-' + name, c); };
    const put = (x, a, k = K, dx = 0, dy = 0) => { x.save(); x.scale(k, k); x.translate(-a.w / 2 + dx, -a.h + dy); a.draw(x); x.restore(); };
    strip('sheep', (x, i, t) => { x.rotate(Math.sin(t) * .05); put(x, art.sheep, 14, 0, -Math.abs(Math.sin(t)) * .8); });
    strip('corn', (x, i, t) => { x.rotate(Math.sin(t) * .16); put(x, art.corn, 11.5); });
    const TURN = [-34, -62, -92, -100, -60, -24, -16, -24];
    for (const [who, tool] of [['woodcutter', 'axe'], ['digger', 'spade'], ['miner', 'pick']]) strip(who, (x, i) => {
      put(x, art[who], 11.5); const a = art[tool]; x.scale(11.5, 11.5); x.translate(-10 + 6.8, -7.4 + a.h / 2); x.rotate(TURN[i] * Math.PI / 180); x.translate(-1.2, -a.h / 2); a.draw(x);
    });
    strip('fish', (x, i) => { x.translate(0, -SIDE * .42); x.rotate((i / 7 - .5) * 1.3); put(x, art.fish, 15, 0, 4); });
    strip('dolphin', (x, i) => { x.translate(0, -SIDE * .42); x.rotate((i / 7 - .5) * 1.3); put(x, art.dolphin, 9.5, 0, 6.5); });
    strip('gull', (x, i, t) => { x.translate(0, -SIDE * .42); x.scale(1, .75 + Math.cos(t) * .45); put(x, art.gull, 10.5, 0, 5); });
    const human = (x, arms, legs, lift) => {
      x.scale(11.5, 11.5); x.translate(0, lift); const line = (c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); p.forEach((q, n) => (n ? x.lineTo(...q) : x.moveTo(...q))); x.stroke(); };
      for (const [dark, m] of [[1, 1.4], [0, 0]]) {
        legs.forEach(v => line(dark ? '#20140b' : '#4a3524', 1.9 + m, [0, -6], [v, -1]));
        arms.forEach(([a, b]) => line(dark ? '#20140b' : '#f0c79a', 1.6 + m, [Math.sign(a) * 1.6, -10.4], [a, b]));
        line(dark ? '#20140b' : '#ff00ff', 5 + m, [0, -9.6], [0, -6.6]); x.fillStyle = dark ? '#20140b' : '#f0c79a'; x.beginPath(); x.arc(0, -14.2, 2.9 + m / 2, 0, 7); x.fill();
      }
      x.fillStyle = '#5b3619'; x.beginPath(); x.arc(0, -14.8, 3, Math.PI, 0); x.fill();
    };
    strip('walker', (x, i, t) => human(x, [[-2.4 - Math.sin(t) * 2, -7], [2.4 - Math.sin(t) * 2, -7]], [Math.sin(t) * 3, -Math.sin(t) * 3], -Math.abs(Math.cos(t)) * .5));
    strip('cheer', (x, i, t) => human(x, [[-4.6 - Math.sin(t) * .9, -17 - Math.cos(t) * 1.2], [4.6 + Math.sin(t) * .9, -17 + Math.cos(t) * 1.2]], [-1.8, 1.8], 0));
    // ---- Cards and the disc ----
    const cover = (x, i, w, h) => { const k = Math.max(w / i.width, h / i.height); x.drawImage(i, (w - i.width * k) / 2, (h - i.height * k) / 2, i.width * k, i.height * k); };
    CatanCards.sprite();
    const symbol = async id => { const s = document.getElementById(id), [, , w, h] = s.getAttribute('viewBox').split(' '); return load('data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w * 16 + '" height="' + h * 16 + '"><defs>' + document.querySelector('#ccSprite defs').innerHTML + '</defs>' + s.innerHTML + '</svg>')); };
    const goods = ['wood', 'brick', 'wool', 'grain', 'ore', 'cloth', 'paper', 'coin'];
    for (let r = 0; r < 8; r++) { const [c, x] = canvas(1044, 1200); cover(x, r < 5 ? await load(tableTheme.terrain(r)) : await symbol('ccRes' + r), 1044, 1200); keep('card-' + goods[r], c); }
    for (const [n, k] of [...CatanCards.devKinds, ...CatanCards.trackKinds].entries()) { const [c, x] = canvas(1044, 1200); cover(x, await load('art/table-themes/terrain-' + n % 6 + '.webp'), 1044, 1200); x.drawImage(await symbol('ccEm-' + k), 222, 300, 600, 600); keep('dev-' + k, c); }
    for (const [name, tint] of [['card-back', null], ['dev-back', '#8a5a1c']]) { const [c, x] = canvas(1008, 1410); cover(x, await symbol('ccBack'), 1008, 1410); if (tint) { x.globalCompositeOperation = 'color'; x.fillStyle = tint; x.fillRect(0, 0, 1008, 1410); } keep(name, c); }
    const [c, x] = canvas(1120, 1120, GREEN), ring = (r, f, dy = 0) => { x.fillStyle = f; x.beginPath(); x.arc(560, 560 + dy, r, 0, 7); x.fill(); };
    ring(470, '#a98652', 34); ring(470, '#d9bb80'); ring(440, '#fff3d2'); keep('token', c);
    return files;
  });
  for (const [name, data] of Object.entries(made)) fs.writeFileSync(path.join(out, name + '.png'), Buffer.from(data, 'base64'));
  console.log(Object.keys(made).length, '장', path.resolve(out));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

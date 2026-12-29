// Shared table services of ww-core.js: difficulty (ui.level and the generic AI pick), per-game
// stats and records on the result, the 무르기 and 힌트 keys, resume after reload, and all of it
// with localStorage blocked. A tiny probe table is served in place of ww-puzzles.js (game 48).
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GAME_URL || 'http://127.0.0.1:8088/';
const phone = { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, locale: 'ko-KR', reducedMotion: 'reduce' };
// window.probeFlags (set before load) turns on: undo, hint, save, chooser.
const probe = `
import { register } from './ww-core.js';
register(48, '확인용 표입니다. 이동, 승리, 패배, 기록 키로 공용 기능을 확인합니다.', (ui) => {
  const flags = window.probeFlags || {};
  let n = 0;
  window.probeUi = ui;
  window.probeStarts = (window.probeStarts || 0) + 1;
  window.aiPicks = window.aiPicks || [];
  if (flags.undo) ui.undo(() => n, (v) => { n = v; });
  if (flags.hint) ui.hint(() => ({ el: document.querySelector('#probeStep'), message: '이동을 눌러 보세요' }));
  if (flags.save) { ui.save(() => ({ n })); ui.restore((s) => { n = s.n; }); }
  if (flags.chooser) ui.choose((options, level) => (level === 'hard' ? 0 : null));
  return () => {
    const row = ui.row();
    if (ui.turn !== 0) {
      for (let k = 0; k < 6; k++) ui.button(row, 'o' + k, () => { window.aiPicks.push(k); ui.paint(0); }, 'opt', k);
      return;
    }
    ui.button(row, 'n' + n, () => { n++; ui.paint(0); }, 'step').id = 'probeStep';
    ui.button(row, 'AI', () => ui.paint(1), 'go').id = 'probeGo';
    ui.button(row, 'win', () => ui.victor(0), 'win').id = 'probeWin';
    ui.button(row, 'lose', () => ui.victor(1), 'lose').id = 'probeLose';
    ui.button(row, 'end', () => { window.recorded = ui.record('점수', window.recValue, { better: 'high', text: window.recValue + '점' }); ui.finish('끝'); }, 'rec').id = 'probeRec';
  };
});
`;

async function open(browser, { flags = {}, blocked = false } = {}) {
  const context = await browser.newContext(phone);
  await context.addInitScript(({ flags, blocked }) => {
    window.probeFlags = flags;
    if (blocked) {
      const deny = () => { throw new DOMException('blocked', 'SecurityError'); };
      Object.defineProperty(window, 'localStorage', { configurable: true, get: deny });
      Object.defineProperty(window, 'sessionStorage', { configurable: true, get: deny });
    }
  }, { flags, blocked });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.route('**/ww-puzzles.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: probe }));
  await page.goto(base + 'world-table.html?game=48');
  await ready(page);
  return { context, page, errors };
}
const ready = (page) => page.waitForFunction(() => window.probeUi && document.querySelector('#probeStep'), null, { timeout: 20000 });
const level = (page) => page.evaluate(() => window.probeUi.level);
const starts = (page) => page.evaluate(() => window.probeStarts);
const stored = (page, key) => page.evaluate((key) => localStorage.getItem(key), key);
const meta = (page) => page.evaluate(() => {
  const t = document.querySelector('#result > .result-text');
  return { meta: t?.dataset.meta || '', record: t?.dataset.record || '', after: getComputedStyle(t, '::after').content, text: document.querySelector('#result').textContent };
});
async function again(page) {
  await page.locator('#result .result-again').tap();
  await page.waitForFunction(() => document.querySelector('#result').hidden && document.querySelector('#probeStep'));
}

async function difficulty(browser) {
  const { context, page, errors } = await open(browser, { flags: { chooser: true } });
  assert.equal(await level(page), 'normal', 'default difficulty');
  await page.locator('#guide').tap();
  assert.equal(await page.locator('#dialog .ww-level [aria-checked="true"]').innerText(), 'Medium');
  assert(await page.locator('#dialog .ww-stats').isVisible(), 'the record shows in 규칙');
  const box = await page.locator('#dialog .ww-level button').first().boundingBox();
  assert(box.height >= 44, 'difficulty keys are full touch targets');
  // Nothing played yet: the change starts a new game at once, without a question.
  let before = await starts(page);
  await page.locator('#dialog [data-level="easy"]').tap();
  await page.waitForFunction((b) => window.probeStarts > b, before);
  assert(!(await page.locator('#dialog').isVisible()), 'the dialog closes on the new game');
  assert.equal(await level(page), 'easy');
  assert.equal(await stored(page, 'ww-level-v1:48'), '"easy"', 'kept per game');
  await page.reload();
  await ready(page);
  assert.equal(await level(page), 'easy', 'kept after reload');
  // A game in progress asks first; 닫기 keeps both the game and the difficulty.
  await page.locator('#probeStep').tap();
  assert(await page.evaluate(() => window.probeUi.inProgress), 'a move puts the game in progress');
  before = await starts(page);
  await page.locator('#guide').tap();
  await page.locator('#dialog [data-level="hard"]').tap();
  assert(await page.locator('#confirm').isVisible(), 'confirmation while a game is in progress');
  assert.match(await page.locator('#dialog h2').innerText(), /Hard/);
  assert(!(await page.locator('#dialog .ww-options').isVisible()), 'the question replaces the options');
  await page.locator('#dialog button[value=close]').tap();
  assert.equal(await starts(page), before, 'closing keeps the game');
  assert.equal(await level(page), 'easy');
  await page.locator('#guide').tap();
  await page.locator('#dialog [data-level="hard"]').tap();
  await page.locator('#confirm').tap();
  await page.waitForFunction((b) => window.probeStarts > b, before);
  assert.equal(await level(page), 'hard');
  assert.equal(await stored(page, 'ww-level-v1:48'), '"hard"');
  // The generic pick: normal and hard take the top weight, easy also makes mistakes.
  const counts = await page.evaluate(async () => {
    const { pickByLevel } = await import('./ww-core.js');
    const options = [0, 1, 2, 3, 4, 5].map((weight) => ({ weight }));
    const out = {};
    for (const lv of ['easy', 'normal', 'hard']) {
      out[lv] = 0;
      for (let i = 0; i < 600; i++) if (pickByLevel(options, lv).weight !== 5) out[lv]++;
    }
    return out;
  });
  assert.equal(counts.normal, 0, 'normal always plays the best weight');
  assert.equal(counts.hard, 0, 'hard always plays the best weight');
  assert(counts.easy > 150 && counts.easy < 400, 'easy errs about 40% of the time: ' + counts.easy);
  // On the table: hard asks the module chooser (option 0 here), normal plays weight 5, easy errs.
  const play = async (times) => {
    await page.evaluate(() => { window.aiPicks = []; });
    for (let i = 0; i < times; i++) {
      await page.locator('#probeGo').tap();
      await page.waitForFunction((i) => window.aiPicks.length > i && document.querySelector('#probeGo'), i, { timeout: 5000 });
    }
    return page.evaluate(() => window.aiPicks);
  };
  assert.deepEqual(await play(2), [0, 0], 'hard: the module chooser decides');
  const setLevel = async (lv) => {
    const b = await starts(page);
    await page.locator('#guide').tap();
    await page.locator('#dialog [data-level="' + lv + '"]').tap();
    if (await page.locator('#confirm').isVisible()) await page.locator('#confirm').tap();
    await page.waitForFunction((b) => window.probeStarts > b, b);
  };
  await setLevel('normal');
  assert.deepEqual(await play(3), [5, 5, 5], 'normal: the best weight');
  await setLevel('easy');
  const easy = await play(12);
  assert(easy.some((k) => k !== 5), 'easy: a weaker option now and then: ' + easy);
  await setLevel('normal');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('difficulty: persists per game, restarts, confirms only mid-game; easy ' + counts.easy + '/600 errs, normal/hard best, hard chooser OK');
}

async function stats(browser) {
  const { context, page, errors } = await open(browser);
  await page.locator('#probeWin').tap();
  let m = await meta(page);
  assert.equal(m.text, '나 승리', 'the result text stays the message alone');
  assert.equal(m.meta, '승률 100%');
  assert.equal(m.after, '"승률 100%"', 'the line is drawn under the message');
  await again(page);
  await page.locator('#probeWin').tap();
  assert.equal((await meta(page)).meta, '2연승 · 승률 100%');
  await again(page);
  await page.locator('#probeWin').tap();
  assert.equal((await meta(page)).meta, '3연승 · 승률 100%');
  await again(page);
  await page.locator('#probeLose').tap();
  assert.equal((await meta(page)).meta, '승률 75%', 'a loss ends the streak');
  await again(page);
  const s = await page.evaluate(() => window.probeUi.stats);
  assert.deepEqual([s.games, s.wins, s.losses, s.draws, s.streak, s.best], [4, 3, 1, 0, 0, 3]);
  // Stats are per difficulty.
  assert(await stored(page, 'ww-stats-v1:48:normal'));
  // ui.record: the first value is stored, a better one is 신기록, a worse one is not.
  await page.evaluate(() => { window.recValue = 10; });
  await page.locator('#probeRec').tap();
  assert.equal(await page.evaluate(() => window.recorded), false, 'the first record is no 신기록');
  assert.equal((await meta(page)).record, '');
  await again(page);
  await page.evaluate(() => { window.recValue = 25; });
  await page.locator('#probeRec').tap();
  assert.equal(await page.evaluate(() => window.recorded), true);
  m = await meta(page);
  assert.equal(m.record, '신기록', 'a better value shows 신기록');
  assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('#result > .result-text'), '::before').content), '"신기록"');
  assert.equal(await page.evaluate(() => window.probeUi.best('점수')), 25);
  await page.screenshot({ path: require('node:path').join(require('node:os').tmpdir(), 'ww-core-record.png') });
  await again(page);
  await page.evaluate(() => { window.recValue = 12; });
  await page.locator('#probeRec').tap();
  assert.equal(await page.evaluate(() => window.recorded), false);
  assert.equal((await meta(page)).record, '', 'a worse value is no 신기록');
  // The compact view in 규칙.
  await page.locator('#guide').tap();
  const chips = await page.locator('#dialog .ww-stats span').allInnerTexts();
  assert.deepEqual(chips, ['Medium 7판', '3승 1패', '승률 75%', '최고 3연승', '점수 최고 25점']);
  await page.locator('#dialog button[value=close]').tap();
  assert.deepEqual(errors, []);
  await context.close();
  console.log('stats: wins, losses, streaks, result line, 신기록 and the 규칙 view OK');
}

async function keys(browser) {
  // Without hooks no key shows.
  let { context, page, errors } = await open(browser);
  assert.deepEqual(await page.evaluate(() => [document.querySelector('#wwUndo').hidden, document.querySelector('#wwHint').hidden]), [true, true]);
  assert.deepEqual(errors, []);
  await context.close();
  ({ context, page, errors } = await open(browser, { flags: { undo: true, hint: true } }));
  const undo = page.locator('#wwUndo'), hint = page.locator('#wwHint');
  assert(await undo.isVisible() && await hint.isVisible(), 'registered keys show');
  // They lead the dock at the foot of the screen, full touch targets, and every dock key fits.
  await page.evaluate(() => { document.querySelector('#boardZoom').hidden = false; });
  const dock = await page.evaluate(() => {
    const keys = [...document.querySelectorAll('.dock button:not([hidden])')];
    return { order: keys.map((k) => k.id), boxes: keys.map((k) => { const r = k.getBoundingClientRect(); return [r.height, k.scrollWidth <= k.clientWidth, r.bottom]; }), overflow: document.documentElement.scrollWidth - innerWidth };
  });
  assert.deepEqual(dock.order.slice(0, 2), ['wwUndo', 'wwHint']);
  for (const [h, fits, bottom] of dock.boxes) assert(h >= 44 && fits && bottom > 700, 'dock key ' + [h, fits, bottom]);
  assert(dock.overflow <= 1);
  await page.evaluate(() => { document.querySelector('#boardZoom').hidden = true; });
  assert.equal(await undo.getAttribute('aria-disabled'), 'true', 'nothing to undo yet');
  // aria-disabled keeps the key tappable, so the refusal can explain itself.
  await undo.tap({ force: true });
  assert.match(await page.locator('#status').innerText(), /물릴 수가 없어요/, 'a disabled 무르기 explains itself');
  await page.locator('#probeStep').tap();
  await page.locator('#probeStep').tap();
  assert.equal(await page.locator('#probeStep').innerText(), 'n2');
  assert.equal(await undo.getAttribute('aria-disabled'), 'false');
  assert(await page.evaluate(() => window.probeUi.canUndo));
  await undo.tap();
  assert.equal(await page.locator('#probeStep').innerText(), 'n1', '무르기 steps back one move');
  await undo.tap();
  assert.equal(await page.locator('#probeStep').innerText(), 'n0');
  assert.equal(await undo.getAttribute('aria-disabled'), 'true');
  // Against the AI, 무르기 takes back the player's move and the reply together.
  await page.locator('#probeStep').tap();
  await page.locator('#probeGo').tap();
  await page.waitForFunction(() => window.aiPicks.length === 1 && document.querySelector('#probeGo'));
  await undo.tap();
  assert.equal(await page.locator('#probeStep').innerText(), 'n1', 'back to the start of my turn');
  // 힌트 marks what the module returned and says so.
  await hint.tap();
  assert(await page.locator('#probeStep.ww-hint').count(), 'the hint marks the element');
  assert.equal(await page.locator('#status').innerText(), '이동을 눌러 보세요');
  await page.locator('#probeWin').tap();
  assert.deepEqual([await undo.getAttribute('aria-disabled'), await hint.getAttribute('aria-disabled')], ['true', 'true'], 'both rest after the end');
  await again(page);
  assert(await undo.isVisible(), 'the keys stay for the next game');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('keys: 무르기 and 힌트 only when registered; undo, AI reply undo, hint and dock fit OK');
}

async function resume(browser) {
  const { context, page, errors } = await open(browser, { flags: { save: true } });
  await page.locator('#probeStep').tap();
  await page.locator('#probeStep').tap();
  await page.reload();
  await ready(page);
  assert.equal(await page.locator('#probeStep').innerText(), 'n2', 'the game resumes after reload');
  assert(await page.evaluate(() => window.probeUi.inProgress), 'a resumed game is in progress');
  await page.locator('#restart').tap();
  await page.locator('#confirm').tap();
  await page.waitForFunction(() => document.querySelector('#probeStep')?.textContent === 'n0');
  assert.equal(await stored(page, 'ww-save-v1:48'), null, '새 판 forgets the saved game');
  await page.locator('#probeStep').tap();
  await page.locator('#probeWin').tap();
  assert.equal(await stored(page, 'ww-save-v1:48'), null, 'a finished game is not kept');
  assert.deepEqual(errors, []);
  await context.close();
  console.log('resume: saved, restored after reload, cleared by 새 판 and by the end OK');
}

async function blocked(browser) {
  const { context, page, errors } = await open(browser, { blocked: true, flags: { undo: true, hint: true, save: true } });
  assert.equal(await level(page), 'normal');
  await page.locator('#probeStep').tap();
  await page.locator('#wwUndo').tap();
  await page.locator('#wwHint').tap();
  await page.locator('#guide').tap();
  await page.locator('#dialog [data-level="hard"]').tap();
  await page.locator('#confirm').tap();
  await ready(page);
  await page.evaluate(() => { window.recValue = 3; });
  await page.locator('#probeRec').tap();
  await again(page);
  await page.locator('#probeWin').tap();
  await page.reload();
  await ready(page);
  assert.equal(await page.evaluate(() => { try { localStorage; return 'open'; } catch { return 'blocked'; } }), 'blocked');
  assert.deepEqual(errors, [], 'nothing throws with storage blocked');
  await context.close();
  console.log('blocked storage: no errors');
}

// Real tables: the 규칙 dialog carries the difficulty and the record; assist keys follow registration.
async function real(browser) {
  const context = await browser.newContext(phone);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(base + 'world-table.html?game=4');
  await page.waitForFunction(() => document.querySelector('#surface')?.childElementCount > 0, null, { timeout: 20000 });
  await page.locator('#guide').tap();
  assert.equal(await page.locator('#dialog .ww-level button').count(), 6);
  assert.match(await page.locator('#dialog .ww-stats').innerText(), /아직 기록이 없어요/);
  assert((await page.locator('#dialog p').innerText()).length >= 15, 'the rules stay the one paragraph');
  await page.locator('#dialog button[value=close]').tap();
  // Four-in-a-Row registers both assists: they show, and 무르기 rests until the first move.
  assert(await page.locator('#wwUndo').isVisible() && await page.locator('#wwHint').isVisible());
  assert.equal(await page.locator('#wwUndo').getAttribute('aria-disabled'), 'true');
  // A table that registers none (Ludo) keeps the keys hidden.
  await page.goto(base + 'world-table.html?game=13');
  await page.waitForFunction(() => document.querySelector('#surface')?.childElementCount > 0, null, { timeout: 20000 });
  assert(await page.locator('#wwUndo').isHidden() && await page.locator('#wwHint').isHidden());
  assert.deepEqual(errors, []);
  await context.close();
  console.log('real tables: options in 규칙, assist keys only where registered OK');
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge', headless: true });
  let failed = false;
  try {
    for (const check of [difficulty, stats, keys, resume, blocked, real]) {
      try {
        await check(browser);
      } catch (e) {
        failed = true;
        console.error(check.name + ': ' + e.stack);
      }
    }
  } finally {
    await browser.close();
  }
  if (failed) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

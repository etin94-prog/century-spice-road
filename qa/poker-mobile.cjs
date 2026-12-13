'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const base = process.env.GAME_URL || 'http://127.0.0.1:8088/';

async function run() {
  const browser = await chromium.launch({ channel: process.env.QA_CHANNEL || 'msedge' });
  try {
    const page = await browser.newPage({
      viewport: { width: 568, height: 320 },
      isMobile: true,
      hasTouch: true,
      reducedMotion: 'reduce',
    });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('card-table.html?game=poker', base).href, {
      waitUntil: 'domcontentloaded',
    });
    await page.locator('#count').selectOption('2');
    await page.locator('#betting').selectOption('nolimit');
    await page.locator('[data-act="start"]').tap();
    const raise = page.locator('#controls [data-act="raise"]');
    await raise.waitFor();

    const layout = await page.evaluate(() => {
      const controls = [...document.querySelectorAll('#controls button, #controls input, #myCards .card, #boardCards .slot')];
      return {
        documentFits: document.documentElement.scrollHeight <= innerHeight + 1,
        clipped: controls.filter(control => {
          const box = control.getBoundingClientRect();
          const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
          if (box.top < 0 || box.bottom > innerHeight + 1) return true;
          if (control.matches('.slot, .card')) {
            return box.bottom > document.querySelector('footer').getBoundingClientRect().top;
          }
          return !control.contains(hit);
        }).map(control => control.id || control.textContent),
      };
    });
    assert(layout.documentFits, 'Poker should fit the small landscape viewport');
    assert.deepEqual(layout.clipped, []);
    const previousPot = await page.locator('#pot').textContent();
    await raise.tap();
    assert.notEqual(await page.locator('#pot').textContent(), previousPot);
    assert.deepEqual(errors, []);
    console.log('Poker landscape betting passed at 568 × 320');
  } finally {
    await browser.close();
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

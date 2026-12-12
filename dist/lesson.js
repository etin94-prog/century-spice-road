// The coach: a short walk over the live table. Each step points at one part of the screen;
// a step marked "해보기" goes on by itself once the player has acted there.
// Texts are in lesson-texts.js as { key: [goal, act, tip] }.
(() => {
  const page = location.pathname.split('/').pop().replace(/\.html$/, ''),
    ask = new URLSearchParams(location.search),
    q = (sel) => document.querySelector(sel);
  // Where each page keeps its board, its status line, its rule button and the place to act.
  const frames = {
    'world-table': { key: 'ww-' + Number(ask.get('game')), opener: '#guide', dialog: '#dialog', board: '#surface', act: '#surface', watch: '#status,#score,#surface', extra: [['#wwHint', '막히면 힌트를 누르세요. 다음에 둘 만한 곳을 보여 줍니다.'], ['#wwUndo', '잘못 두었다면 무르기로 되돌릴 수 있습니다.']] },
    second: { key: 'second-' + Number(ask.get('game')), opener: '#rules', dialog: '#help', board: '#surface', act: '.layout', watch: '#stage,#count,#score,#last,#moves,#surface', extra: [['#undo', '잘못 두었다면 한 수 되돌릴 수 있습니다.']] },
    blackjack: { key: 'blackjack', opener: '#rules', dialog: '#help', board: '.felt', act: 'main', watch: '#message,#controls,#hands,#wager' },
    'card-table': { key: ask.get('game') === 'hula' ? 'hula' : 'poker', opener: '#guide', dialog: '#modal', board: '.felt', act: 'main', watch: '#msg,#controls,#myCards,#pot' },
    tichu: { key: 'tichu', opener: '#guide', dialog: '#modal', board: '.felt', act: 'main', watch: '#msg,#controls,#myCards' },
    vegas: { key: 'vegas', opener: '#guide', dialog: '#modal', board: '#casinos', act: 'footer', watch: '#status,#dice,#action,#last' },
    spice: { key: 'spice', opener: '#guide', dialog: '#modal', board: '#orders', act: '.caravan', watch: '#status,#bag,#hand' },
    splendor: { key: 'splendor-' + (ask.get('mode') || 'base'), opener: '#guide', dialog: '#modal', board: '#market', act: '#bank', watch: '#status,#bank,#seats' },
    catan: { key: 'catan-' + (ask.get('mode') || 'classic'), opener: '', dialog: '', board: '#board', act: '#board', watch: '#hint,#controls,#who,#hand' },
    expedition: { key: ask.get('combo') ? 'combo-' + ask.get('combo') : 'expedition-' + (ask.get('edition') || '2'), opener: '#guide', dialog: '#modal', board: '#atlas', act: '#atlas', watch: '#status,#inventory,#personal' },
  };
  const frame = frames[page];
  if (!frame || !window.lessonTexts?.[frame.key]) return;
  const done = 'lesson-done-' + frame.key;
  const film = window.tableScenes?.[frame.key] && window.showTableScene;
  let steps, at, card, timer, before, placed;
  const read = () =>
    [...document.querySelectorAll(frame.watch)].map((n) => (frame.key === 'ww-48' ? n.innerHTML : n.textContent) + n.childElementCount).join('|');
  const shown = (el) => el && !el.hidden && el.getClientRects().length > 0;
  // A frame laid out as display: contents has no box of its own, so its first part stands in.
  const area = (el) => el.getBoundingClientRect().width * el.getBoundingClientRect().height;
  const find = (sel) => {
    const el = q(sel);
    return el && !shown(el) ? [...el.children].filter(shown).sort((a, b) => area(b) - area(a))[0] ?? el : el;
  };
  function list() {
    // The Catan lobby can start another edition than the link named.
    const edition = page === 'catan' && { 친절: 'friendly', 항구: 'ports', 항해: 'sea', 도시: 'knights', 기본: 'classic' }[q('#title')?.textContent.trim().slice(0, 2)];
    const [goal, act, ...tips] = window.lessonTexts[edition ? 'catan-' + edition : frame.key];
    const out = [[frame.board, '목표', goal], [frame.act, '해보기', act, true]];
    for (const text of tips) out.push([frame.board, '요령', text]);
    for (const [sel, text] of frame.extra ?? []) if (shown(q(sel))) out.push([sel, '도움', text]);
    out.push([frame.opener || frame.board, '마무리', frame.opener ? '자세한 규칙은 언제든 여기서 다시 볼 수 있습니다. 이제 이어서 플레이하세요.' : '이제 이어서 플레이하세요.']);
    return out;
  }
  function unmark() {
    for (const el of document.querySelectorAll('[data-lesson-target]')) el.removeAttribute('data-lesson-target');
  }
  function mark() {
    const el = find(steps[at][0]);
    if (!shown(el)) return;
    if (!el.hasAttribute('data-lesson-target')) {
      unmark();
      el.setAttribute('data-lesson-target', '');
    }
    const turned = document.documentElement.classList.contains('card-landscape') && innerHeight > innerWidth;
    if (placed === at + '/' + turned) return;
    placed = at + '/' + turned;
    // The card takes the side of the screen where it hides less that can be played.
    const parts = [...el.querySelectorAll('button:not([disabled]), .piece, .cell, canvas, [role=button]')].slice(0, 400);
    if (!parts.length) parts.push(el);
    const hides = (side) => {
      card.dataset.side = side;
      const c = card.getBoundingClientRect();
      return parts.reduce((sum, p) => {
        const r = p.getBoundingClientRect();
        return sum + Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)) * Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top));
      }, 0);
    };
    // A phone on its side has room beside the board instead.
    const sides = turned ? ['right', 'left'] : innerWidth > innerHeight && innerHeight < 580 ? ['bottom', 'right', 'left', 'top'] : ['bottom', 'top'];
    card.dataset.side = sides.map((side) => [side, hides(side)]).reduce((a, b) => (b[1] < a[1] - 1 ? b : a))[0];
  }
  function show(k) {
    at = k;
    const [, title, text, live] = steps[k],
      head = document.createElement('b'),
      say = document.createElement('p'),
      keys = document.createElement('div');
    head.className = 'lesson-step';
    head.textContent = '배우기 ' + (k + 1) + ' / ' + steps.length + ' · ' + title;
    say.className = 'lesson-say';
    say.textContent = text;
    say.setAttribute('aria-live', 'polite');
    keys.className = 'lesson-keys';
    const key = (label, run, cls = '') => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = cls;
      b.textContent = label;
      b.onclick = run;
      keys.append(b);
    };
    key('접기', () => card.classList.add('folded'));
    key('그만하기', stop);
    if (film && k < 2) key('시범', () => film(frame.key, () => show(1)));
    if (live) key('건너뛰기', () => show(k + 1));
    else if (k === steps.length - 1) key('배우기 마침', stop, 'lesson-next');
    else key('다음', () => show(k + 1), 'lesson-next');
    head.onclick = () => card.classList.toggle('folded');
    card.classList.remove('folded');
    card.toggleAttribute('data-practice',Boolean(film && live));
    card.replaceChildren(head, say, keys);
    placed = -1;
    before = live ? read() : null;
    const el = find(steps[k][0]);
    if (shown(el)) el.scrollIntoView({ block: 'nearest' });
    mark();
  }
  // A real press by the player, then a change on the table: the try-it step is done.
  let pressed = false;
  function press(e) {
    if (!card || before == null || card.contains(e.target) || !e.target.closest?.(frame.act)) return;
    pressed = true;
  }
  function tick() {
    mark();
    if (before == null || !pressed || read() === before) return;
    pressed = false;
    before = null;
    card.removeAttribute('data-practice');
    card.classList.remove('folded');
    const say = card.querySelector('.lesson-say'),
      keys = card.querySelector('.lesson-keys'),
      k = at;
    say.textContent = film ? '좋아요, 판이 바뀌었어요. 다음을 눌러 요령을 확인하세요.' : '좋아요, 그렇게 조작합니다.';
    keys.lastChild.textContent = '다음';
    keys.lastChild.className = 'lesson-next';
    keys.lastChild.onclick = () => show(k + 1);
  }
  function begin() {
    document.querySelectorAll('dialog[open]').forEach((d) => d.close());
    if (card) stop();
    steps = list();
    card = document.createElement('section');
    card.className = 'lesson-card';
    card.setAttribute('aria-label', '배우기');
    document.body.append(card);
    pressed = false;
    show(0);
    timer = setInterval(tick, 300);
    addEventListener('pointerdown', press, true);
    addEventListener('keydown', press, true);
  }
  function stop() {
    clearInterval(timer);
    removeEventListener('pointerdown', press, true);
    removeEventListener('keydown', press, true);
    card?.remove();
    card = before = null;
    unmark();
    remember();
  }
  function remember() {
    try {
      localStorage.setItem(done, '1');
    } catch {}
    if (frame.opener) q(frame.opener)?.classList.remove('lesson-new');
  }
  function entry() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lesson-open';
    b.textContent = '판 위에서 배우기';
    b.onclick = begin;
    return b;
  }
  if (!frame.opener) {
    q('#game aside details')?.before(entry());
    return;
  }
  // Rule dialogs are rebuilt by some pages, so the entry is put in each time one opens.
  let button, watch, clip;
  const tidy = (e) => {
    if (!e.target.open) { button.remove(); watch?.remove(); clip?.remove(); }
  };
  const opener = q(frame.opener);
  opener.addEventListener('click', () => {
    opener.classList.remove('lesson-new');
    setTimeout(() => {
      const d = q(frame.dialog);
      if (!d?.open) return;
      button ??= entry();
      (d.querySelector('.heading, .modalhead') ?? d.querySelector('h2')).after(button);
      if (film) {
        watch ??= entry();
        watch.textContent = '▶ 동작 시범 · 따라 하기';
        watch.onclick = () => film(frame.key, () => { begin(); show(1); });
        watch.className = 'film-open';
        button.before(watch);
        clip ??= window.tableClip(frame.key);
        if (clip) button.after(clip);
      }
      // A close event from just before this opening must not take the button away.
      d.addEventListener('close', tidy);
    }, 0);
  });
  try {
    if (!localStorage.getItem(done)) opener.classList.add('lesson-new');
  } catch {}
})();

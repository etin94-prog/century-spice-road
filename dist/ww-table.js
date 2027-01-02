import { games, runTable, sfx, buzz, getLevel, setLevel, levels, levelNames, readStats, clearSave, optionRows, writeOption } from './ww-core.js';
import { title, group, catalog } from './ww-data.js';
import { wwTv } from './ww-tv.mjs?v=6';
import { lives } from './ww-live.mjs?v=2';
const id = Number(new URLSearchParams(location.search).get('game'));
const modules = [
  ['boards', [1, 2, 3, 4, 5, 7, 10, 15]],
  ['paths', [6, 8, 9, 11, 12]],
  ['races', [13, 14]],
  ['chess', [16]],
  ['kings', [17, 18]],
  ['east', [19]],
  ['riichi', [20]],
  ['cards', [21, 24, 25, 26, 27, 28, 29, 30]],
  ['precision', [31, 32, 33, 34, 35, 38]],
  ['arcade', [36, 37, 39, 40, 41, 42, 43, 44, 45, 46]],
  ['puzzles', [47, 48, 49, 50, 51]],
];
const entry = modules.find(([, ids]) => ids.includes(id));
if (!entry) {
  location.replace('./#worldwide');
} else {
  await import('./ww-' + entry[0] + '.js' + (entry[0]==='precision'?'?v=p7-tv5':entry[0]==='arcade'?'?v=p7-live2':['puzzles','kings'].includes(entry[0])?'?v=p6':id === 20 ? '?v=draw-8' : id === 19 ? '?v=hwatu-tv2' : entry[0] === 'cards' ? '?v=tv-3' : entry[0] === 'boards' ? '?v=tv-2' : ['paths', 'races'].includes(entry[0]) ? '?v=tv-2' : ''));
  const def = games.get(id),
    name = title(id),
    dialog = document.querySelector('#dialog'),
    heading = document.querySelector('#name'),
    choices = dialog.querySelector('.ww-level'),
    record = dialog.querySelector('.ww-stats');
  document.title = name + ' · 51 Worldwide Games';
  document.body.dataset.group = group(id);
  document.body.dataset.game = id;
  dialog.style.setProperty('--cover', 'url("art/worldwide/game-' + id + '.webp")');
  // The header keeps one row: a long title first gets a smaller font, then drops its number.
  // The full name stays in the title and aria-label.
  heading.title = name;
  heading.setAttribute('aria-label', name);
  const short = catalog[id - 1][0];
  let fitting = 0;
  function fitTitle() {
    fitting = 0;
    heading.style.removeProperty('font-size');
    heading.textContent = name;
    const base = parseFloat(getComputedStyle(heading).fontSize) || 17;
    for (const [text, least] of [[name, 14.5], [short, 13]]) {
      heading.textContent = text;
      for (let size = base; size >= least; size -= 0.5) {
        heading.style.fontSize = size + 'px';
        if (heading.scrollWidth <= heading.clientWidth) return;
      }
    }
  }
  fitTitle();
  if (typeof ResizeObserver === 'function')
    new ResizeObserver(() => {
      if (!fitting) fitting = requestAnimationFrame(fitTitle);
    }).observe(heading.parentElement);
  let controller, table, wanted = null;
  // TV mode: the game starts when the phones have joined (ww-tv.mjs), never touching the game saved on this PC.
  const hall = wwTv.hall(id);
  function startTv(tv) {
    const live = lives.has(id) ? tv : undefined;
    controller?.abort();
    controller = new AbortController();
    return (table = runTable(def, controller.signal, live ? undefined : tv, live));
  }
  function start(fresh) {
    if (hall) return;
    if (typeof cardAudio !== 'undefined') cardAudio.stopVoice();
    controller?.abort();
    controller = new AbortController();
    if (fresh) clearSave(id);
    table = runTable(def, controller.signal);
  }
  // The game's own options (seats, rounds, rule variants, 같은 기기 2인): one row of keys each,
  // under the difficulty. They look and behave like the difficulty row: a change starts a new game.
  let ruleRows = [];
  function showRules() {
    ruleRows = optionRows(def);
    for (const old of dialog.querySelectorAll('.ww-rule')) old.remove();
    let after = choices;
    ruleRows.forEach((row, r) => {
      const group = document.createElement('div');
      group.className = 'ww-level ww-rule';
      group.setAttribute('role', 'radiogroup');
      group.setAttribute('aria-label', row.label);
      group.style.setProperty('--n', row.list.length);
      const label = document.createElement('span');
      label.textContent = row.label;
      group.append(label);
      row.list.forEach(([value, text], k) => {
        const key = document.createElement('button');
        key.type = 'button';
        key.setAttribute('role', 'radio');
        key.dataset.rule = r + ':' + k;
        key.setAttribute('aria-checked', String(value === row.value));
        key.textContent = text;
        group.append(key);
      });
      after.after(group);
      after = group;
    });
  }
  // 난이도 and the record of this game at that difficulty, in the 규칙 dialog.
  function showOptions() {
    const level = getLevel(id);
    for (const b of choices.querySelectorAll('[data-level]')) b.setAttribute('aria-checked', String(b.dataset.level === level));
    showRules();
    const s = readStats(id, level),
      lines = [];
    if (s.games) {
      lines.push(levelNames[level] + ' ' + s.games + '판');
      if (s.wins + s.losses + s.draws) {
        lines.push(s.wins + '승 ' + s.losses + '패' + (s.draws ? ' ' + s.draws + '무' : ''));
        lines.push('승률 ' + Math.round((s.wins * 100) / (s.wins + s.losses + s.draws)) + '%');
      }
      if (s.best >= 2) lines.push('최고 ' + s.best + '연승');
    }
    for (const [key, r] of Object.entries(s.records)) lines.push(key + ' 최고 ' + r.text);
    record.replaceChildren(...(lines.length ? lines : [levelNames[level] + ' · 아직 기록이 없어요']).map((t) => {
      const span = document.createElement('span');
      span.textContent = t;
      return span;
    }));
  }
  // mode: rules, reset (새 판) or level (a new difficulty while a game is under way).
  function open(mode) {
    const rules = mode === 'rules';
    dialog.querySelector('h2').textContent = rules ? name : mode === 'level' ? levelNames[wanted] + ' 난이도로 새 판을 시작할까요?' : mode === 'rule' ? wanted.title + '(으)로 새 판을 시작할까요?' : '새 판을 시작할까요?';
    dialog.querySelector('p').textContent = rules ? def.rules : '현재 판의 진행 기록이 사라집니다.';
    dialog.querySelector('.credits').hidden = !rules;
    dialog.querySelector('.ww-options').hidden = !rules;
    document.querySelector('#confirm').hidden = rules;
    if (rules) {
      wanted = null;
      showOptions();
    }
    dialog.returnValue = '';
    if (!dialog.open) dialog.showModal();
  }
  document.querySelector('#guide').onclick = () => open('rules');
  document.querySelector('#restart').onclick = () => open('reset');
  choices.addEventListener('click', (e) => {
    const level = e.target.closest?.('[data-level]')?.dataset.level;
    if (!levels.includes(level) || level === getLevel(id)) return;
    wanted = level;
    if (table?.inProgress) return open('level');
    setLevel(id, level);
    wanted = null;
    start(true);
    dialog.close('level');
  });
  // A rule key: the same flow as a new difficulty (asked first while a game is under way).
  dialog.querySelector('.ww-options').addEventListener('click', (e) => {
    const at = e.target.closest?.('[data-rule]')?.dataset.rule;
    if (!at) return;
    const [r, k] = at.split(':').map(Number),
      row = ruleRows[r],
      choice = row?.list[k];
    if (!choice || choice[0] === row.value) return;
    wanted = { key: row.key, value: choice[0], title: row.label + ' ' + choice[1] };
    if (table?.inProgress) return open('rule');
    writeOption(wanted.key, wanted.value);
    wanted = null;
    start(true);
    dialog.close('rule');
  });
  dialog.onclose = () => {
    if (dialog.returnValue !== 'restart') return (wanted = null);
    if (wanted && typeof wanted === 'object') writeOption(wanted.key, wanted.value);
    else if (wanted) setLevel(id, wanted);
    wanted = null;
    start(true);
    sfx('confirm');
  };
  // 한 판 더 in the result: the game is over, so nothing is lost and no confirmation is asked.
  document.querySelector('#result').addEventListener('click', (e) => {
    if (!e.target.closest?.('.result-again')) return;
    start(true);
    sfx('confirm');
    buzz('tap');
  });
  // The frame's own keys (header, dock, dialogs) answer a tap like everything on the table does.
  // A key that cannot act now explains itself instead (ui.reject plays its own sound).
  document.addEventListener('click', (e) => {
    const key = e.target.closest?.('main > header :is(button, a), .dock button, dialog button');
    if (!key || key.value === 'restart' || key.matches('[data-audio-preview], [aria-disabled="true"]')) return;
    sfx('tick', { gain: 0.7 });
    buzz('tap');
  });
  if (hall) wwTv.open(id, name, startTv);
  else {
    start();
    wwTv.offer();
  }
}

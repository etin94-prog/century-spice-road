// The hub's two additions, hung on the hooks cept-new-hub.js leaves: the cepter's own book as a deck choice, and the
// day's route. Both read the vault (cept-new-vault.js); neither changes what the hub itself keeps.
(() => {
  const ui = id => document.getElementById(id), W = NewWorld, hub = window.NewHub;
  if (!hub || typeof NewVault === 'undefined') return;
  const names = { ps2: 'PS2', dc: '드림캐스트', saturn: '새턴', ps1: 'PS1', saga: '사가', '3ds': '3DS', revolt: '리볼트', begins: '비긴즈' };
  const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text != null) node.textContent = text; return node; };
  let own = false;

  // ── 내 북 ──
  const edition = () => hub.state.edition || hub.state.origin || 'ps2';
  function ownLine(rules) {
    const info = NewVault.summary(rules);
    if (!info.started) return '시작 북과 같은 구성 · 대국을 마치면 전리품으로 바꿔 갑니다';
    const counts = info.info?.counts;
    return (info.hasBook && counts ? '크리처 ' + counts[0] + ' / 아이템 ' + counts[1] + ' / 주문 ' + counts[2] : '시작 북 그대로') + ' · 전리품 ' + info.won + '장 · 보유 ' + info.kinds + '종';
  }
  function renderOwn() {
    const slot = ui('ownBookSlot'); if (!slot) return;
    const rules = edition();
    slot.hidden = !hub.state.ready || hub.state.stage < 0;
    if (slot.hidden) return;
    const card = el('button', 'deck own-book'); card.type = 'button'; card.dataset.kind = 'vault'; card.setAttribute('aria-pressed', String(own));
    const head = el('span', 'deck-head'); head.append(el('span', 'deck-tag', '내 북'), el('span', 'deck-ed', names[rules]));
    card.append(head, el('strong', 'deck-name', '직접 짠 북'), el('span', 'deck-why', ownLine(rules)));
    card.setAttribute('aria-label', '내 북 · ' + names[rules] + ' 규칙 · ' + ownLine(rules) + (own ? ' · 선택됨' : ''));
    card.onclick = () => { own = true; paint(); };
    const edit = el('button', 'ghost own-edit', '내 북 편집'); edit.type = 'button';
    edit.onclick = () => location.assign('cept.html?' + new URLSearchParams({ mode: 'new', edition: rules, bookedit: '1' }));
    slot.replaceChildren(card, edit);
  }
  // With the own book chosen, the sample decks read as not chosen and the footer names the own book.
  function paint() {
    renderOwn();
    if (!own) return;
    for (const deck of document.querySelectorAll('#picks .deck')) deck.setAttribute('aria-pressed', 'false');
    const line = ui('chosenLine'); if (line) line.textContent = names[edition()] + ' · 내 북';
    const launch = ui('launch'); if (launch && hub.state.ready) launch.disabled = false;
  }
  document.addEventListener('newhub:chapter', () => { own = false; queueMicrotask(paint); });
  document.addEventListener('newhub:deck', () => { own = false; queueMicrotask(paint); });
  new MutationObserver(() => { if (own) queueMicrotask(paint); else if (ui('ownBookSlot')?.hidden !== (!hub.state.ready || hub.state.stage < 0)) renderOwn(); })
    .observe(ui('picks'), { childList: true });
  document.addEventListener('newhub:launch', event => {
    if (!own) return;
    event.preventDefault();
    location.assign('cept.html?' + new URLSearchParams({ ...event.detail, book: 'own' }));
  });

  // ── 뒤로 가기 ──
  // The phone's back button closes the open card instead of leaving the chart.
  const sheet = ui('sheet'), settle = () => { if (history.state?.sheet && !sheet.open) history.replaceState(null, ''); };
  settle(); addEventListener('pageshow', settle);
  document.addEventListener('newhub:chapter', () => { if (!history.state?.sheet) history.pushState({ sheet: true }, ''); });
  addEventListener('popstate', () => { if (sheet.open) hub.closeChapter(); });
  sheet.addEventListener('close', () => { if (history.state?.sheet) history.back(); });

  // ── 오늘의 항로 ──
  const plan = NewVault.dailyPlan(), host = ui('hubExtras');
  if (host) {
    const button = el('button', 'daily'); button.type = 'button'; button.id = 'daily';
    const label = date => Number(date.slice(4, 6)) + '월 ' + Number(date.slice(6)) + '일';
    function renderDaily() {
      const result = NewVault.dailyResult(plan.date);
      const state = !result ? '미출항' : result.won ? '첫 시도 승리 · ' + result.rounds + '라운드' : result.everWon ? '재도전 승리 · ' + result.bestRounds + '라운드' : '첫 시도 패배 · 재도전 가능';
      button.dataset.state = !result ? 'new' : result.everWon ? 'won' : 'lost';
      const title = el('strong'); title.append(el('span', 'long', '오늘의 항로'), el('span', 'short', '오늘'));
      button.replaceChildren(title, el('span', '', (plan.stage + 1) + '장 ' + W.titles[plan.stage] + ' · ' + state));
      button.setAttribute('aria-label', label(plan.date) + ' 오늘의 항로 · ' + (plan.stage + 1) + '장 ' + W.titles[plan.stage] + ' · 중간 난이도 · 모두 같은 덱과 주사위 · ' + state);
    }
    button.onclick = async () => {
      button.disabled = true;
      try {
        const [books, study] = await Promise.all([
          fetch('cept-new-books.json').then(r => { if (!r.ok) throw Error(); return r.json(); }),
          fetch('cept-new-field-study.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
        ]);
        const candidates = books.filter(b => b.versions[plan.edition]).map(b => ({ id: b.id, sourceEdition: plan.edition, ...b.versions[plan.edition] }));
        const picks = W.recommend(candidates, W.board(plan.stage, plan.edition), study, plan.edition), book = (picks[plan.pick] || picks[0]).book;
        location.assign('cept.html?' + new URLSearchParams({ mode: 'new', edition: plan.edition, stage: String(plan.stage), level: String(plan.level), book: book.id, run: W.runId(), daily: plan.date, loan: '1' }));
      } catch {
        button.disabled = false; ui('status').textContent = '오늘의 항로를 불러오지 못했습니다. 연결을 확인하고 다시 누르세요.';
      }
    };
    renderDaily(); host.append(button);
  }
})();

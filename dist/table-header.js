(() => {
  const page = document.documentElement;
  const header = document.querySelector('header');
  const shelf = document.getElementById('worldwide');
  const key = 'table-header:' + (shelf ? 'worldwide-shelf' : page.dataset.table === 'splendor' ? 'splendor' : 'worldwide');
  let folded = false;
  try { folded = localStorage.getItem(key) === 'folded'; } catch {}
  // Card tables (22 blackjack, 23 hold'em, Hula, Tichu): 규칙 and the screen tools leave
  // the header for a dock, as on the world tables. Portrait puts it under the thumb, so the
  // header keeps one row (back, title, wallet); landscape CSS puts it back in the header row.
  if (['blackjack', 'card-table', 'tichu'].includes(page.dataset.table) && !document.querySelector('.tools.dock')) {
    const tools = document.createElement('div');
    tools.className = 'tools dock';
    tools.setAttribute('role', 'toolbar');
    tools.setAttribute('aria-label', '화면 도구');
    tools.append(...header.querySelectorAll(':scope > #rules, :scope > #guide, :scope > .card-screen-controls'));
    header.parentNode.append(tools);
  }
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'tableHeaderToggle';
  const controls = [...header.children];
  const dock = document.querySelector('.tools.dock');
  if (dock) controls.push(dock);
  toggle.setAttribute('aria-controls', controls.map((node, i) => node.id || (node.id = 'header-control-' + i)).join(' '));
  header.prepend(toggle);
  function render() {
    const active = !shelf || !shelf.hidden;
    toggle.hidden = !active;
    page.classList.toggle('tableHeaderFolded', active && folded);
    toggle.setAttribute('aria-expanded', String(!folded));
    toggle.title = folded ? '상단 바 펼치기' : '상단 바 접기';
    toggle.setAttribute('aria-label', toggle.title);
  }
  toggle.addEventListener('click', () => {
    folded = !folded;
    try { localStorage.setItem(key, folded ? 'folded' : 'open'); } catch {}
    render();
  });
  if (shelf) new MutationObserver(render).observe(shelf, { attributes: true, attributeFilter: ['hidden'] });
  render();
})();

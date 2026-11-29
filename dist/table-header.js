(() => {
  const page = document.documentElement;
  const header = document.querySelector('header');
  const shelf = document.getElementById('worldwide');
  const key = 'table-header:' + (shelf ? 'worldwide-shelf' : page.dataset.table === 'splendor' ? 'splendor' : 'worldwide');
  let folded = false;
  try { folded = localStorage.getItem(key) === 'folded'; } catch {}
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

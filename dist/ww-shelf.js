import { title, catalog, group, href } from './ww-data.js';
const panel = document.querySelector('#worldwide'),
  shelf = panel.querySelector('.ww-list');
const query = panel.querySelector('input[type=search]'),
  category = panel.querySelector('select'),
  count = panel.querySelector('output'),
  showAll = panel.querySelector('.ww-show-all');
const groups = ['전체', '보드', '카드·패', '스포츠·액션', '퍼즐', '연주'];
for (const name of groups) category.add(new Option(name, name));
const numbered = catalog.flatMap(([, english], i) => {
  const id = i + 1;
  if (id === 22 || id === 23) return [];
  const link = document.createElement('a'),
    photo = document.createElement('img'),
    name = document.createElement('h2');
  link.href = href(id);
  link.dataset.group = group(id);
  link.dataset.id = id;
  photo.src = 'art/worldwide/game-' + id + '.webp';
  photo.alt = '';
  photo.loading = 'lazy';
  name.textContent = title(id);
  const original = document.createElement('small');
  original.lang = 'en';
  original.textContent = english;
  link.append(photo, name, original);
  return [link];
});
shelf.prepend(...numbered);
const cards = [...shelf.querySelectorAll('a')];
function filter() {
  const term = query.value.trim().toLowerCase(),
    g = category.value || groups[0];
  showAll.hidden = g === groups[0] && !term;
  let n = 0;
  for (const card of cards) {
    const show =
      (g === '전체' || g === card.dataset.group) &&
      (card.textContent.toLowerCase().includes(term) || String(card.dataset.id) === term);
    card.hidden = !show;
    if (show) n++;
  }
  count.textContent = '게임 ' + n + ' / ' + cards.length;
  panel.querySelector('.ww-empty').hidden = n !== 0;
}
function resetFilters() {
  query.value = '';
  category.value = groups[0];
  filter();
}

showAll.addEventListener('click', () => {
  resetFilters();
  category.focus({ preventScroll: true });
});
document.querySelector('#tab-worldwide').addEventListener('click', resetFilters);
window.addEventListener('pageshow', event => {
  if (event.persisted) filter();
});
query.addEventListener('input', filter);
category.addEventListener('change', filter);
filter();

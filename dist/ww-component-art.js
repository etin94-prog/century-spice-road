
(() => {
  const root = document.documentElement;
  const game = Number(new URLSearchParams(location.search).get('game')) || 1;
  const images = new Map();
  function image(name) {
    if (!images.has(name)) {
      const img = new Image();
      img.src = /^shared\/die-[1-6]$/.test(name)
        ? 'art/coach-die-' + name.at(-1) + '.webp'
        : 'art/components/worldwide/' + name + '.webp';
      images.set(name, img);
    }
    const img = images.get(name);
    return img.complete && img.naturalWidth > 0 ? img : null;
  }
  function preload(names) {
    for (const path of names) {
      image(path);
      const img = images.get(path);
      const ready = () => {
        if (!img.naturalWidth) return;
        const id = path.split('/').at(-1);
        root.style.setProperty('--ww-component-' + id, 'url("' + img.src + '")');
        root.classList.add('ww-component-' + id);
        window.tableWorldFace?.(id,img);
      };
      if (img.complete) ready();
      else img.addEventListener('load', ready, { once: true });
    }
  }

  function onReady(name, callback, signal) {
    if (image(name)) return;
    images.get(name).addEventListener('load', callback, { once: true, signal });
  }

  window.WWComponentArt = { image, onReady, refreshFaces(){
    for(const [name,img] of images)if(img.naturalWidth)window.tableWorldFace?.(name.split('/').at(-1),img);
  } };
  const table = root.dataset.table;
  const money = table === 'blackjack' || table === 'card-table';
  const cardGames = [21,24,25,26,27,28,29,30,50,51];
  if (money || cardGames.includes(game)) {
    const files = [money ? 'casino-back' : 'card-back'];
    for (const suit of 'shcd') {
      files.push('pip-' + suit, 'ace-' + suit);
      for (const rank of 'jqk') files.push('court-' + rank + '-' + suit);
    }
    preload(files.map(name => 'shared/' + name));
  }
  if (table !== 'world') return;
  if ([3,13,14].includes(game)) preload([1,2,3,4,5,6].map(n => 'shared/die-' + n));
  if (game === 7) preload(['07-hex/hex-red','07-hex/hex-blue']);
  if (game === 11) preload(['11-dominoes/domino-body', '11-dominoes/domino-body-v', ...[1,2,3,4,5,6].map(n => '11-dominoes/pips-' + n)]);
  if (game === 13) preload(['13-ludo/safe-star', ...['jade','gold','red','blue'].map(color => '13-ludo/ludo-pawn-' + color)]);
  if (game === 14) preload(['14-backgammon/checker-light','14-backgammon/checker-dark']);
  if (game === 15) preload(['15-reversi/disc-white','15-reversi/disc-black','15-reversi/disc-edge']);
})();

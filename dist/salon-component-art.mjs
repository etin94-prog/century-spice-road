const files = new Map();
const requests = new WeakMap();

export function salonArt(node, path, variable = '--salon-art', ready = 'salon-painted') {
  let latest = requests.get(node);
  if (!latest) requests.set(node, latest = new Map());
  const request = Symbol();
  latest.set(variable,request);
  let img = files.get(path);
  if (!img) {
    img = new Image();
    if (/^shared\/die-ivory-[1-6]$/.test(path))
      img.src = 'art/coach-die-' + path.at(-1) + '.webp';
    else if (/^azul\/tile-[0-4]$/.test(path))
      img.src = 'art/tactile-tile-' + path.at(-1) + '.webp';
    else img.src = 'art/components/salon/' + path + '.webp?v=3';
    files.set(path, img);
  }
  const apply = () => {
    if (!img.naturalWidth || latest.get(variable)!==request) return;
    node.style.setProperty(variable, 'url("' + img.src + '")');
    node.classList.add(ready);
    globalThis.tableSurface?.(node,img,path,variable);
  };
  if (img.complete) apply();
  else img.addEventListener('load', apply, { once: true });
}

const token = (name, text = '') => {
  const mark = document.createElement('span');
  mark.className = name;
  mark.textContent = text;
  mark.setAttribute('aria-hidden', 'true');
  return mark;
};

const sigils = ['◆','☀','✿','✦','❖','✣'];
const cardGames = new Set(['lost','six','sale','thanks','schotten','coloretto','society','lama','red','thegame']);

function numbered(label, pattern = /\d+/) {
  return Number(label.match(pattern)?.[0]);
}

export function salonPiece(node, id, area, label, tone) {
  let path;
  const n = numbered(label);
  if (node.dataset.pips && (id === 'stop' || id === 'worms')) {
    path = 'shared/die-ivory-' + node.dataset.pips;
  } else if (id === 'azul') {
    if (node.dataset.line) {
      let actualTone = sigils.indexOf(label.split(' ')[1]);
      for (const slot of node.querySelectorAll('.lineSlot.full'))
        if (actualTone >= 0) salonArt(slot,'azul/tile-'+actualTone);
    } else if (label === '선' || (['factory','board'].includes(area) && Number.isInteger(tone) && tone >= 0 && tone < 5)) {
      path = 'azul/tile-' + (label === '선' ? 'first' : tone);
    }
  } else if (id === 'lucky' && area === 'board' && tone !== 7) {
    path = 'lucky/clover-' + (label === '?' ? 'back' : 'face');
  } else if (id === 'worms') {
    if (node.dataset.object === 'worm-die') path = 'worms/die-worm';
    if (node.dataset.object === 'worm-tile') path = 'worms/tile-worms-' + Math.min(4,Math.max(1,1+Math.floor((n-21)/4)));
    if (area === 'domino' && label==='?') path = 'worms/tile-back';
  } else if (id === 'quixo' && area === 'board') {
    path = 'quixo/cube-' + (label === '○' ? 'circle' : label === '×' ? 'cross' : 'blank');
  } else if (id === 'gobble' && area === 'board' && node.dataset.cup) {
    const size = {small:'s',medium:'m',large:'l'}[node.dataset.cup];
    path = 'gobble/gobbler-' + (tone === 2 ? 'p1-' : 'p0-') + size;
  } else if (id === 'santorini' && area === 'board') {
    path = 'santorini/cell-grass';
  } else if (id === 'inca' && area === 'path') {
    const hazard = {뱀:'snake',불:'fire',낙석:'rockfall',거미:'spider',미라:'mummy'};
    path = 'inca/' + (hazard[label] ? 'hazard-'+hazard[label] : label.startsWith('유물') ? 'relic' : 'treasure');
  } else if (id === 'inca' && area === 'score') {
    if (label.includes('가방')) accessory(node,'inca/tent');
    else if (/^\d+$/.test(label)) {
      let value = n;
      for (const [points, name] of [[10,'gold'],[5,'obsidian'],[1,'turquoise']]) {
        for (let j=0; j<Math.min(6,Math.floor(value/points)); j++) accessory(node,'inca/gem-'+name);
        value %= points;
      }
    }
  } else if (id === 'thanks' && (node.dataset.object === 'chips' || label==='칩 1개 내기')) {
    if (label.endsWith('내기')) accessory(node,'thanks/chip');
    else if (n>0) path = 'thanks/chip-pile-' + (n>=10?4:n>=5?3:n>=2?2:1);
  } else if (id === 'lama' && /^(나|AI [1-3]) \d+$/.test(label)) {
    const score = Number(label.split(' ').at(-1));
    if (score>0) {
      for (let i=0;i<Math.min(9,Math.floor(score/10));i++) accessory(node,'lama/chip-black');
      for (let i=0;i<Math.min(9-Math.floor(score/10),score%10);i++) accessory(node,'lama/chip-white');
    }
  } else if (id === 'sale' && label.includes('입찰') && area === 'score') {
    const bid = Number(label.match(/입찰 (\d+)/)?.[1] || 0);
    const funds = Number(label.match(/ (\d+) ·/)?.[1] ?? n);
    if (funds>0) accessory(node,'sale/coin-stack-'+Math.min(funds,5));
    if (bid>0) accessory(node,bid===1?'sale/coin':'sale/coin-stack-'+Math.min(bid,5),'salon-accessory bid-coin');
  } else if (id === 'set' && node.dataset.object === 'pattern-card') {
    path = 'set/card-face';
  } else if (id === 'thegame' && area === 'score' && /^\d+$/.test(label)) {
    path = 'thegame/card-back';
  }

  if (!path && cardGames.has(id) && !node.classList.contains('card-rack')) {
    if (id==='sale' && /^건물 \d+$/.test(label)) path='sale/property-tier-'+Math.ceil(n/5);
    if (id==='sale' && /^수표 \d+$/.test(label)) path='sale/cheque-'+(n===0?'void':'face');
    if (id==='lost' && /^탐험 덱/.test(label)) node.prepend(accessory(node,'lost/card-back','salon-accessory deck-icon'));
    if (id==='lost' && tone>=0 && tone<5 && (area==='rack'||area==='tray') && /(?:투자|\d)$/.test(label))
      path='lost/'+(label.includes('투자')?'wager-':'expedition-')+tone;
    if (id==='six' && n>0 && /^(?:\d+|\d+ 내기)$/.test(label))
      path='six/face-bulls-'+(n===55?7:n%11===0?5:n%10===0?3:n%5===0?2:1);
    if (id==='thanks' && area==='rack' && /^\d+$/.test(label)) path='thanks/card-face';
    if (id==='schotten' && tone>=0 && tone<6 && /^[◆☀✿✦❖✣] \d/.test(label)) path='schotten/clan-'+tone;
    if (id==='coloretto' && Number.isInteger(tone) && tone>=0 && tone<9 && !node.classList.contains('move'))
      path='coloretto/'+(tone===7?'joker':tone===8?'plus2':'chameleon-'+tone);
    if (id==='society') {
      if (label.startsWith('사치품 ')) path='society/luxury-'+n;
      if (label.startsWith('명성')) path='society/prestige';
      if (label.startsWith('스캔들')) path='society/scandal';
      if (label.startsWith('추문')) path='society/gossip';
      if (label.startsWith('실수')) path='society/faux-pas';
      if (/^\d+ 내기$/.test(label)) path='society/money-face';
    }
    if (id==='lama' && /^(라마|[1-6])(?: 내기)?$/.test(label)) path='lama/face-'+(n||'llama');
    if (id==='red' && Number.isInteger(tone) && tone>=0 && tone<7 && !node.dataset.face?.includes('command'))
      path='red/face-'+tone;
    if (id==='thegame' && area==='rack') {
      if (/^\d+$/.test(label)) path='thegame/card-face';
      if (label.startsWith('↑')) path='thegame/pile-up';
      if (label.startsWith('↓')) path='thegame/pile-down';
    }
  }
  if (!path && node.dataset.object === 'printed-card') {
    salonArt(node,'shared/card-linen','--salon-linen','salon-linen');
  }
  if (!path && area==='board' && node.dataset.face==='slot' && id!=='go') path='shared/slot-well-wood';
  if (!path) return;
  if (node.dataset.object || area==='path') node.setAttribute('aria-label',node.getAttribute('aria-label')||label);
  salonArt(node,path);
}

export function accessory(node,path,classes='salon-accessory') {
  const art = token(classes);
  node.append(art);
  salonArt(art,path);
  return art;
}

export function salonGroup(box, row, id, label) {
  if (id==='azul' && /^공방/.test(label)) salonArt(row,'azul/factory-disc');
  if (id==='coloretto' && /^\d+열$/.test(label)) salonArt(row,'coloretto/row-card');
  if (id==='quarto' && row.classList.contains('grid')) salonArt(row,'quarto/board');
  if (id==='schotten' && /^\d+번 돌/.test(label)) {
    const claimed=label.includes(' · ');
    const path=claimed?'stone-claimed-'+(label.includes(' · 나')?'mine':'rival'):'stone';
    accessory(box.querySelector('h3'),'schotten/'+path);
  }
}

export function salonTrail(node, label, index, current, conquered) {
  const match=label.match(/(\d+)\/(\d+)$/);
  if (!match) return;
  const [, position, total]=match.map(Number);
  const stairs=token('salon-stairs');
  for (let level=Number(total);level>0;level--) {
    const step=token('salon-step');
    salonArt(step,'stop/trail-step');
    stairs.append(step);
    if (level===Number(position)) accessory(step,'stop/'+(current?'runner-white':'camp-p'+index));
    if (conquered && level===Number(total)) accessory(step,'stop/summit-flag');
  }
  node.append(stairs);
}


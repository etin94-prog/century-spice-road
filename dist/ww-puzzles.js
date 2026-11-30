import { decorateTile } from './ww-tile-art.js';
import {
  register,
  range,
  random,
  shuffle,
  deck,
  rank,
  suit,
  suits,
  face,
  cardStyle,
  neighbors,
  orth,
  element,
} from './ww-core.js';
// Balls sent into the other field land heavier and lower than a dropped disc.
// card-audio.js declares cardAudio with const, so it is a global binding, not a window property.
const audio = () => (typeof cardAudio === 'undefined' ? null : cardAudio);
audio()?.define?.('ballGarbage', { use: 'drop', pitch: -4, gain: 1.1 });
// Attach a reason to a piece that cannot act. Chrome's touch adjustment hands a tap on an inert
// node to the nearest button, so a no-op click listener keeps the tap on the touched piece and
// ww-core's fallback shows the reason instead of acting on a neighbour.
function why(ui, el, message) {
  ui.why(el, message);
  el.addEventListener('click', () => {});
  return el;
}
register(
  47,
  '상대와 동시에 진행합니다. 세 구슬을 돌려 떨어뜨릴 열을 고르세요. 시간이 차면 현재 열에 떨어집니다. 같은 색 여섯 개를 연결하면 사라집니다. 직선·삼각형·고리를 완성하면 상대 필드에 구슬을 보냅니다. 먼저 넘치는 쪽이 패배합니다.',
  (ui) => {
    const w = 7,
      h = 10,
      fields = range(2).map(() => Array(w * h).fill(-1));
    const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, -1],
        [-1, 1],
      ],
      symbols = ['●', '◆', '▲', '■', '★'],
      scores = [0, 0];
    const queue = [], draws = [0, 0];
    function nextPiece(p) {
      const index = draws[p]++;
      if (!queue[index]) queue[index] = range(3).map(() => random(5));
      return queue[index].slice();
    }
    const pieces = [nextPiece(0),nextPiece(1)];
    let balls = pieces[0], inverted = false;
    function slot(b, x) {
      for (let y = h - 1; y >= 0; y--) if (b[y * w + x] < 0) return y * w + x;
      return -1;
    }
    function shape(group) {
      const set = new Set(group);
      function fits(i, offsets) {
        const x = i % w,
          y = Math.floor(i / w);
        return offsets.every(
          ([dx, dy]) =>
            x + dx >= 0 &&
            x + dx < w &&
            y + dy >= 0 &&
            y + dy < h &&
            set.has((y + dy) * w + x + dx),
        );
      }
      if (
        group.some((i) =>
          fits(i, [
            [0, 0],
            [1, -1],
            [2, -1],
            [2, 0],
            [1, 1],
            [0, 1],
          ]),
        )
      )
        return 6;
      if (
        group.some((i) =>
          fits(i, [
            [0, 0],
            [1, 0],
            [2, 0],
            [0, 1],
            [1, 1],
            [0, 2],
          ]),
        )
      )
        return 4;
      if (
        group.some((i) =>
          dirs.some(([dx, dy]) =>
            fits(
              i,
              range(6).map((k) => [dx * k, dy * k]),
            ),
          ),
        )
      )
        return 3;
      return 0;
    }
    function clear(b) {
      const seen = new Set(),
        remove = [];
      let attack = 0;
      for (let i = 0; i < b.length; i++) {
        if (b[i] < 0 || seen.has(i)) continue;
        const stack = [i];
        seen.add(i);
        for (const j of stack)
          for (const k of neighbors(j, w, h, dirs))
            if (!seen.has(k) && b[k] === b[i]) {
              seen.add(k);
              stack.push(k);
            }
        if (stack.length >= 6) {
          remove.push(...stack);
          attack += shape(stack);
        }
      }
      // The cleared cells and their colours, for the flash (display only).
      const removed = remove.map((i) => [i, b[i]]);
      remove.forEach((i) => (b[i] = -1));
      if (remove.length)
        for (let x = 0; x < w; x++) {
          const col = range(h)
            .map((y) => b[y * w + x])
            .filter((v) => v >= 0);
          for (let y = h - 1; y >= 0; y--) b[y * w + x] = col.pop() ?? -1;
        }
      return [remove.length, attack, removed];
    }
    const glow = ['#f4f1e8', '#ff6a5c', '#ffd25e', '#6fe08a', '#8eb8ff'];
    // One drop, heard: three marbles land, each chain sparks a step higher than the last, and
    // balls sent across thump into the other field. Chains hold the AI so the cascade plays out.
    function hearDrop(p, chains, sent) {
      ui.seq('bead', 3, { step: 0.035, delay: 0.05 });
      chains.forEach((gone, k) =>
        ui.seq('spark', Math.min(gone.length, 6), { step: 0.03, rise: 2, pitch: k * 3, delay: 0.17 + k * 0.22 }),
      );
      if (sent.length) ui.sfx('ballGarbage', { delay: 0.2 + chains.length * 0.22, gain: Math.min(1.3, 0.75 + sent.length * 0.1) });
      if (p === 0) ui.buzz(sent.length ? 'capture' : chains.length ? 'heavy' : 'commit');
      if (chains.length) ui.hold(chains.length * 220 + 160);
    }
    // The same drop, seen after the paint: balls fall into place, cleared cells flash in their
    // colour chain by chain, and sent balls drop into the other field.
    function showDrop(p, dropped, chains, sent) {
      const well = (i) => ui.cell(i),
        mini = (i) => document.querySelector('#surface .mini-well')?.children[i];
      const mine = p === 0 ? well : mini,
        theirs = p === 0 ? mini : well;
      const fall = (el, i, delay) => {
        if (el?.classList.contains('ball') || el?.className.includes('gem'))
          ui.fx(el, 'slide', { x: 0, y: -(Math.floor(i / w) + 1) * el.offsetHeight, delay });
      };
      if (!chains.length) dropped.forEach((i) => fall(mine(i), i, 0));
      chains.forEach((gone, k) =>
        gone.forEach(([i, c]) => ui.fx(mine(i), 'capture', { color: glow[c], delay: 170 + k * 220 })),
      );
      sent.forEach((i, k) => fall(theirs(i), i, 200 + chains.length * 220 + k * 30));
    }
    // Opponent cells that filled since the last change, so their incoming balls stay visible.
    let preferredGap = 2;
    let miniSnap = null,
      miniMarks = [],
      pickerWatch = false;
    function commit(p, x, flip) {
      if (ui.ended) return;
      const b = fields[p], other = fields[1-p], piece = pieces[p];
      const left = slot(b,x), right = slot(b,x+1), double = flip ? right : left;
      if (left<0 || right<0 || double<w) return;
      b[left] = piece[0]; b[right] = piece[1]; b[double-w] = piece[2];
      const dropped = [left, right, double - w],
        chains = [],
        sent = [];
      for (;;) {
        const [n, atk, gone] = clear(b);
        if (!n) break;
        chains.push(gone);
        scores[p] += n;
        for (let k = 0; k < atk; k++) {
          const j = slot(other, random(w));
          if (j < 0) {
            ui.victor(p);
            return;
          }
          other[j] = random(5);
          sent.push(j);
        }
      }
      pieces[p] = nextPiece(p);
      if (!p) { balls = pieces[0]; inverted = false; humanTime = 0; }
      hearDrop(p,chains,sent); ui.paint(0); showDrop(p,dropped,chains,sent);
      if (chains.length) ui.fx('#score','bump',{delay:170});
    }
    let cpuTime=0, humanTime=0, lastFrame, frame, dropTimer;
    function tick(now) {
      if (ui.ended || ui.signal.aborted) return;
      const dt=lastFrame===undefined || document.hidden || document.querySelector('dialog[open]') ? 0 : Math.min(.1,(now-lastFrame)/1000);
      lastFrame=now; cpuTime+=dt; humanTime+=dt;
      if(dropTimer) dropTimer.value=4.2-humanTime;
      if (cpuTime>=2.8) {
        cpuTime=0;
        const choices=[];
        for(let x=0;x<w-1;x++) for(const flip of [false,true]) {
          const l=slot(fields[1],x),r=slot(fields[1],x+1);
          if(l<0 || r<0 || (flip?r:l)<w) continue;
          const fit=Number(fields[1][l+w]===pieces[1][0])+Number(fields[1][r+w]===pieces[1][1]);
          choices.push({x,flip,value:fit*2+Math.min(l,r)/w+Math.random()});
        }
        if(!choices.length) {ui.victor(0);return;}
        const best=choices.sort((a,b)=>b.value-a.value)[0];commit(1,best.x,best.flip);
      }
      if (!ui.ended && humanTime>=4.2) {
        const valid=range(w-1).filter(x=>slot(fields[0],x)>=0 && slot(fields[0],x+1)>=0 && slot(fields[0],x+(inverted?1:0))>=w);
        if(valid.length) commit(0,valid.includes(preferredGap)?preferredGap:valid[0],inverted);
      }
      if (!ui.ended) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    ui.signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
    return () => {
      const p = 0, b = fields[0];
      ui.score('제거 나 ' + scores[0] + ' · 상대 ' + scores[1]);
      // Top tray: the opponent's field, the next three balls in drop formation, the two tools.
      const top = ui.row();
      top.classList.add('sixball-top');
      ui.status('동시 대전 · 시간이 차기 전에 열을 고르세요');
      const opp = element('div', 'sixball-opp');
      const oppLabel = element('span', 'sixball-label', '상대');
      opp.append(oppLabel);
      top.append(opp);
      const mini = ui.grid(w, 'mini-well');
      opp.append(mini);
      // The reason sits on the field itself, not on the whole column: the column-picker below it
      // must not read as a refused tap.
      for (const el of [oppLabel, mini]) why(ui, el, '상대 필드예요. 내 구슬은 아래 판에 떨어져요.');
      if (miniSnap && fields[1].some((v, i) => v !== miniSnap[i])) {
        miniMarks = range(w * h).filter((i) => fields[1][i] >= 0 && miniSnap[i] < 0);
        if (miniMarks.length > 9) miniMarks = [];
      }
      miniSnap = fields[1].slice();
      fields[1].forEach((v, i) => {
        const el = ui.button(mini, v < 0 ? '' : symbols[v], null, v < 0 ? '' : 'gem' + v);
        if (miniMarks.includes(i)) el.classList.add('last-move');
      });
      // balls[0] lands in the left column, balls[1] in the right, balls[2] on top of one of them.
      const next = element('div', 'sixball-next' + (inverted ? ' inverted' : ''));
      dropTimer=element('progress','drop-clock');dropTimer.max=4.2;dropTimer.value=4.2-humanTime;
      dropTimer.setAttribute('aria-label','자동 낙하까지 남은 시간');
      next.append(dropTimer);
      next.setAttribute('aria-label', '다음 구슬 ' + balls.map((v) => symbols[v]).join(' '));
      top.append(next);
      why(ui, next, '다음 세 구슬이에요. 색 회전·좌우 전환으로 모양을 바꿔요.');
      balls.forEach((v, k) => ui.button(next, symbols[v], null, 'ball gem' + v + ' next-' + k));
      const tools = element('div', 'sixball-tools');
      top.append(tools);
      // The tools stay on the table during the AI turn (disabled), so nothing shifts between turns.
      // Their weight is below every drop, so the AI never chooses them.
      ui.button(
        tools,
        '색 회전',
        () => {
          balls.unshift(balls.pop());
          // Three marbles knock round in the tray: a soft click, not a drop.
          ui.sfx('bead', { gain: 0.5, pitch: 5 });
          ui.buzz('tap');
          ui.paint();
          ui.fx('#surface .sixball-next .ball', 'flip');
        },
        'sixball-tool',
        -1,
      );
      ui.button(
        tools,
        '좌우 전환',
        () => {
          inverted = !inverted;
          ui.sfx('glide', { gain: 0.55 });
          ui.buzz('tap');
          ui.paint();
          const top = document.querySelector('#surface .sixball-next .next-2');
          ui.fx(top, 'slide', { x: (inverted ? -1 : 1) * (top?.offsetWidth || 30), y: 0 });
        },
        'sixball-tool',
        -1,
      );
      // The well and its drop row share one frame: every drop button also owns a full-height
      // strip over the well (its ::before), one column pitch wide and centred on the gap between
      // the two columns it fills, so a tap anywhere above that gap drops there.
      const play = element('div', 'sixball-play');
      const grid = ui.grid(w, 'board-grid ballwell no-movable');
      why(ui, grid, '두 열 사이를 누르면 그 자리로 떨어져요.');
      const holes = fields[0].map((v) =>
        ui.button(grid, v < 0 ? '·' : symbols[v], null, v < 0 ? 'cell' : 'cell ball gem' + v),
      );
      // One drop button between every pair of columns, centred under the two holes it fills.
      const aim = ui.grid(w - 1, 'sixball-aim');
      play.append(grid, aim);
      document.querySelector('#surface').append(play);
      // Pressing a drop shows the three balls where they will land (ghosts), before letting go.
      let ghosts = [];
      const unghost = () => {
        ghosts.forEach(([el, cls]) => el.classList.remove('ghost', cls));
        ghosts = [];
      };
      const ghost = (cells) => {
        unghost();
        if (ui.turn !== 0 || ui.ended) return;
        cells.forEach(([i, v]) => {
          const el = holes[i];
          if (!el || fields[0][i] >= 0) return;
          el.classList.add('ghost', 'gem' + v);
          ghosts.push([el, 'gem' + v]);
        });
      };
      const placements = [];
      let possible = 0;
      for (const x of range(w - 1)) {
        const left = slot(b, x),
          right = slot(b, x + 1),
          double = inverted ? right : left,
          ok = left >= 0 && right >= 0 && double >= w;
        if (ok) possible++;
        const drop = ui.button(
          aim,
          '↓',
          ok
            ? () => {
                commit(0,x,inverted);
              }
            : null,
          'drop',
          Math.min(left, right) / w + (b[left + w] === balls[0] ? 3 : 0),
          x + 1 + '·' + (x + 2) + '열에 떨어뜨리기',
        );
        drop.style.setProperty('--x', x);
        if (!ok) why(ui, drop, x + 1 + '·' + (x + 2) + '열에는 세 구슬이 들어갈 자리가 없어요.');
        else if (p === 0) {
          const land = [
            [left, balls[0]],
            [right, balls[1]],
            [double - w, balls[2]],
          ];
          placements.push({x,drop,land});
          drop.addEventListener('pointerdown', () => ghost(land));
          drop.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && ghost(land));
          for (const type of ['pointerup', 'pointercancel', 'pointerleave']) drop.addEventListener(type, unghost);
        }
      }
      if (!p && placements.length && !ui.ended) {
        const controls=element('div','sixball-precise');
        const select=element('select','');select.setAttribute('aria-label','구슬을 떨어뜨릴 열');
        for(const {x} of placements) select.add(new Option((x+1)+'·'+(x+2)+'열',String(x)));
        const selected=placements.find(it=>it.x===preferredGap)||placements[0];
        select.value=String(selected.x);
        const current=()=>placements.find(it=>it.x===Number(select.value));
        select.onchange=()=>{preferredGap=Number(select.value);ghost(current().land);};
        const place=element('button','','이 열에 놓기');place.onclick=()=>current().drop.click();
        controls.append(select,place);opp.append(controls);
        // Portrait hides this picker (CSS); a hidden control must not stay enabled, or a tap
        // or a test's first enabled button lands on something the player cannot see.
        const sync=()=>{if(!controls.isConnected)return;const off=getComputedStyle(controls).display==='none';select.disabled=place.disabled=off;};
        sync();
        if(!pickerWatch){
          pickerWatch=true;
          const again=()=>document.querySelectorAll('#surface .sixball-precise').forEach(c=>c.dispatchEvent(new Event('ww-sync')));
          matchMedia('(orientation: portrait)').addEventListener('change',again,{signal:ui.signal});
          const watch=new MutationObserver(again);
          watch.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
          ui.signal.addEventListener('abort',()=>watch.disconnect(),{once:true});
        }
        controls.addEventListener('ww-sync',sync);
      }
      if (!possible) ui.victor(1 - p);
    };
  },
);
register(48, '거북이가 지나가는 길을 이어 보석을 모으세요. 빈칸 옆 타일은 누르거나 밀 수 있습니다. 거북이가 탄 타일도 옮길 수 있습니다.', ui => {
  const edges = [[.5,0],[1,.5],[.5,1],[0,.5]];
  const routes = [[2,3,0,1],[1,0,3,2],[3,2,1,0]];
  const delta = [[0,-1],[1,0],[0,1],[-1,0]];
  const tiles = shuffle(range(11).map(i => ({type:i%3,gem:i<8})));
  tiles[0].type = 0;
  tiles.splice(11,0,null);
  let hole = 11, animal = 0, entry = 3, progress = .5, stalled = 0;
  let elapsed = 0, lastGem = -100, combo = 0, score = 0, running = false, fast = false, ended = false;
  let frame, previous, grip, holdTimer, holdingAnimal=false;
  const grid = ui.grid(4,'animal-board');
  const cells = tiles.map((_,i) => {
    const btn = document.createElement('button');
    btn.className = 'animal-tile';
    btn.type = 'button';
    const face = document.createElement('canvas');
    face.width = face.height = 180;
    btn.append(face); grid.append(btn);
    btn.onclick = () => move(i);
    return btn;
  });
  const bar = ui.row(), start = document.createElement('button');
  start.type='button';start.className='piece primary';start.textContent='출발';start.onclick=begin;bar.append(start);
  const speed = document.createElement('button');
  speed.type = 'button'; speed.className = 'piece'; speed.textContent = '빠르게';
  speed.setAttribute('aria-pressed','false');
  speed.onclick = () => { fast = !fast; speed.setAttribute('aria-pressed',String(fast)); };
  bar.append(speed);
  function begin() {
    if (running || ended) return;
    running = true; start.hidden = true; previous = undefined;
    ui.status('거북이 앞의 길을 이으세요'); frame = requestAnimationFrame(tick);
  }
  function move(i) {
    if (ended || !neighbors(hole,4,3,orth).includes(i)) return;
    if (animal === i) animal = hole;
    tiles[hole] = tiles[i]; tiles[i] = null; hole = i;
    ui.sfx('lock'); ui.buzz('tap'); render();
  }
  function point(type, side, t) {
    const a = edges[side], b = edges[routes[type][side]];
    const u = 1-t;
    return [0,1].map(k=>u*u*a[k]+u*t+ t*t*b[k]);
  }
  function render(only) {
    const legal = neighbors(hole,4,3,orth);
    cells.forEach((cell,i) => {
      if(only && !only.includes(i)) return;
      const tile = tiles[i], g = cell.firstChild.getContext('2d');
      cell.classList.toggle('open',!tile);
      cell.classList.toggle('movable-tile',legal.includes(i));
      const name = (Math.floor(i/4)+1)+'행 '+(i%4+1)+'열 '+(!tile?'빈칸':
        ['십자 길','오른쪽 위 굽은 길','왼쪽 위 굽은 길'][tile.type]+(tile.gem?' · 보석':'')+(i===animal?' · 거북이':''));
      if (cell.getAttribute('aria-label')!==name) cell.setAttribute('aria-label',name);
      g.setTransform(180,0,0,180,0,0); g.clearRect(0,0,1,1);
      if (!tile) return;
      for (let k=0;k<4;k++) {
        const out=routes[tile.type][k]; if(out<k) continue;
        g.beginPath(); g.moveTo(...edges[k]); g.quadraticCurveTo(.5,.5,...edges[out]);
        g.strokeStyle='#56321b'; g.lineWidth=.075; g.stroke();
        g.strokeStyle='#bf9053'; g.lineWidth=.035; g.stroke();
      }
      if(tile.gem) {
        g.fillStyle='#287e91'; g.beginPath(); g.moveTo(.5,.32); g.lineTo(.65,.5);
        g.lineTo(.5,.68); g.lineTo(.35,.5); g.closePath(); g.fill();
        g.fillStyle='#bcf8eb'; g.beginPath(); g.moveTo(.5,.36); g.lineTo(.5,.52); g.lineTo(.4,.49); g.fill();
      }
      if(i===animal) {
        const [x,y]=point(tile.type,entry,progress);
        g.save();g.translate(x,y);
        const [nx,ny]=point(tile.type,entry,progress+.01);g.rotate(Math.atan2(ny-y,nx-x));
        g.fillStyle='#577a3e';
        for(const [u,v] of [[.07,.11],[-.08,.11],[.07,-.11],[-.08,-.11],[.16,0]]) {
          g.beginPath();g.arc(u,v,.052,0,Math.PI*2);g.fill();
        }
        g.beginPath();g.ellipse(0,0,.155,.12,0,0,Math.PI*2);g.fillStyle='#234e37';g.fill();
        g.beginPath();g.ellipse(-.015,-.015,.10,.074,0,0,Math.PI*2);g.fillStyle='#81ae59';g.fill();g.restore();
      }
    });
  }
  grid.addEventListener('pointerdown', e => {
    const i=cells.indexOf(e.target.closest('button')); if (i<0) return;
    grip={i,x:e.clientX,y:e.clientY}; grid.setPointerCapture(e.pointerId);
    if(i===animal && running) holdTimer=setTimeout(()=>{holdingAnimal=true;},200);
  });
  grid.addEventListener('pointermove',e=>{
    if(grip && Math.hypot(e.clientX-grip.x,e.clientY-grip.y)>9) {
      clearTimeout(holdTimer);holdingAnimal=false;
    }
  });
  grid.addEventListener('pointerup', e => {
    if (!grip) return;
    const {i,x,y}=grip; grip=null; clearTimeout(holdTimer);
    if(holdingAnimal){holdingAnimal=false;return;}
    const dx=e.clientX-x,dy=e.clientY-y;
    if(Math.hypot(dx,dy)<10) {move(i);return;}
    const from=cells[i].getBoundingClientRect(), to=cells[hole].getBoundingClientRect();
    if(dx*(to.left-from.left)+dy*(to.top-from.top)>0) move(i);
  });
  grid.addEventListener('click',e=>{if(e.detail>0)e.stopPropagation();},true);
  grid.addEventListener('pointercancel',()=>{grip=null;clearTimeout(holdTimer);holdingAnimal=false;});
  function tick(now) {
    if (ended || ui.signal.aborted) return;
    const dt = previous===undefined || document.hidden || document.querySelector('dialog[open]') ? 0 : Math.min((now-previous)/1000,.08);
    previous=now; elapsed+=dt;
    const old=progress, oldCell=animal;
    let refill=false;
    progress=Math.min(1,progress+dt*(fast||holdingAnimal?1.4:.52)*(1+Math.floor(score/500)*.12));
    if(old<=.5 && progress>=.5 && tiles[animal].gem) {
      tiles[animal].gem=false; combo=elapsed-lastGem<=10?combo+1:1; lastGem=elapsed;score+=10*combo;
      ui.score(score+'점 · '+combo+'연속');ui.sfx('bead');
      if(!tiles.some(t=>t?.gem)) {
        refill=true;
        for(const t of shuffle(tiles.filter(t=>t&&t!==tiles[animal])).slice(0,8)) t.gem=true;
      }
    }
    if(progress===1) {
      const exit=routes[tiles[animal].type][entry];
      const [next]=neighbors(animal,4,3,[delta[exit]]);
      if(tiles[next]) {animal=next;entry=(exit+2)%4;progress=0;stalled=0;ui.status('거북이 앞의 길을 이으세요');}
      else {
        if(!stalled) ui.status('길이 끊겼어요 · 거북이나 빈칸 옆 타일을 옮기세요');
        stalled+=dt;
        if(stalled>=2) {ended=true;speed.disabled=true;ui.finish('거북이 산책 종료 · '+score+'점');}
      }
    }
    if(dt) render(refill ? null : [oldCell,animal]);
    if(!ended) frame=requestAnimationFrame(tick);
  }
  ui.signal.addEventListener('abort',()=>{cancelAnimationFrame(frame);clearTimeout(holdTimer);},{once:true});
  return () => {ui.board.append(grid,bar);ui.score(score+'점');ui.status('타일을 살펴보고 출발을 누르세요');render();};
});
register(
  49,
  '위에 다른 패가 없고 왼쪽이나 오른쪽 한쪽이 열린 같은 패 두 개를 제거하세요. 모든 패를 제거하면 성공합니다.',
  (ui) => {
    const tiles = [];
    const patterns = [
      [[4,8,8,4],[4,4]],
      [[8,8,8,8],[6,6]],
      [[8,8,8,8],[4,6,6,4],[2,2]]
    ];
    let pattern=1;
    function free(t) {
      const touch = (x, y, z) => tiles.some((v) => v.live && v.x === x && v.y === y && v.z === z);
      return (
        t.live &&
        !touch(t.x, t.y, t.z + 1) &&
        (!touch(t.x - 1, t.y, t.z) || !touch(t.x + 1, t.y, t.z))
      );
    }
    // Deal identical pairs in a legal removal order so every initial layout is solvable.
    function deal() {
      tiles.length=0;
      patterns[pattern].forEach((rows,z)=>rows.forEach((width,row)=>{
        for(let col=0;col<width;col++) tiles.push({
          x:(8-width)/2+col, y:(4-rows.length)/2+row,z,live:true
        });
      }));
      const faces=shuffle(range(tiles.length/2).map(i=>i%27));
      while(faces.length) {
        const options=shuffle(tiles.filter(free)), a=options[0];
        const b=options.find(t=>t.z===a.z && t.y===a.y && t!==a);
        a.f=b.f=faces.pop();a.live=b.live=false;
      }
      tiles.forEach(t=>t.live=true);
    }
    deal();
    let selected = null,
      gone = [],
      streak = 0,
      lastPair = 0,
      over = false;
    // The element each live tile was drawn as in the last paint (for the removal flash).
    const drawn = new Map();
    const at = (x, y, z) => tiles.some((v) => v.live && v.x === x && v.y === y && v.z === z);
    const names = ['萬', '筒', '索'];
    return () => {
      const left = tiles.filter((t) => t.live),
        options = left.filter(free),
        faces = new Map();
      options.forEach((t) => faces.set(t.f, (faces.get(t.f) || 0) + 1));
      const pairs = [...faces.values()].filter((n) => n > 1).length;
      ui.score('남은 ' + left.length + '패 · 열린 짝 ' + pairs);
      // A puzzle for one: the rail names the goal instead of a turn.
      if (!ui.ended) ui.status('같은 그림의 열린 패 두 장을 고르세요');
      drawn.clear();
      {
        const layout = document.createElement('select');
        layout.setAttribute('aria-label','마작 솔리테어 패 배치');
        ['초급 · 마름모 32패','중급 · 단상 44패','상급 · 삼층 56패'].forEach((name,i)=>layout.add(new Option(name,String(i))));
        layout.value=String(pattern);layout.disabled=left.length!==tiles.length || !!selected;
        layout.onchange=()=>{pattern=Number(layout.value);deal();selected=null;gone=[];ui.paint();};
        ui.board.append(layout);
      }
      const grid = ui.grid(8, 'mahjong-stack' + (left.length ? '' : ' cleared'));
      // A cleared table keeps the empty bed (8×4 below, 6×2 above) and a plaque, not a blank felt.
      if (!left.length) {
        tiles.forEach((t) => {
          const slot = element('span', 'mah-slot layer-' + t.z);
          slot.style.gridColumn = t.x + 1;
          slot.style.gridRow = t.y + 1;
          grid.append(slot);
        });
        const cheer = element('span', 'mah-cheer', '모든 패를 비웠어요');
        cheer.setAttribute('aria-hidden', 'true');
        grid.append(cheer);
      }
      // The last pair taken leaves a faint outline where it lay (only where nothing is left there).
      for (const g of left.length ? gone : []) {
        if (tiles.some((v) => v.live && v.x === g.x && v.y === g.y)) continue;
        const ghost = element('span', 'mah-gone layer-' + g.z);
        ghost.style.gridColumn = g.x + 1;
        ghost.style.gridRow = g.y + 1;
        grid.append(ghost);
      }
      tiles.forEach((t) => {
        if (!t.live) return;
        const f = t.f,
          label = (f % 9) + 1 + names[Math.floor(f / 9)],
          open = free(t),
          partner = open && selected && selected !== t && selected.f === f;
        const el = ui.button(
          grid,
          label,
          open
            ? () => {
                if (selected && selected !== t && selected.f === t.f) {
                  // Quick pairs climb: each pair within 4 s of the last rings a step higher.
                  const now = performance.now();
                  streak = now - lastPair < 4000 ? Math.min(streak + 1, 6) : 0;
                  lastPair = now;
                  ui.sfx('pair', { pitch: streak * 1.5 });
                  ui.buzz('capture');
                  ui.fx([drawn.get(selected), el], 'capture', { color: '#ffd25e' });
                  gone = [selected, t];
                  selected.live = t.live = false;
                  selected = null;
                  ui.paint();
                } else if (selected && selected !== t) {
                  selected = t;
                  ui.paint();
                  ui.reject('같은 그림끼리만 짝지어요. 방금 누른 패를 새로 골랐어요.');
                } else {
                  selected = selected === t ? null : t;
                  ui.paint();
                }
              }
            : null,
          'mah-tile layer-' + t.z + (t === selected ? ' selected' : '') + (partner ? ' target' : ''),
          0, (t.z ? '윗단 ' : '아랫단 ') + label,
        );
        drawn.set(t, el);
        el.style.gridColumn = t.x + 1;
        el.style.gridRow = t.y + 1;
        decorateTile(el, 'mps'[Math.floor(f / 9)] + (f % 9 + 1));
        if (!open)
          why(ui, el, at(t.x, t.y, t.z + 1) ? '위에 다른 패가 얹혀 있어서 뺄 수 없어요.' : '왼쪽이나 오른쪽이 비어야 뺄 수 있어요.');
      });
      if (!over && (!left.length || !pairs)) {
        over = true;
        audio()?.result?.(left.length ? 'loss' : 'win');
        ui.buzz(left.length ? 'lose' : 'win');
      }
      if (!left.length) ui.finish('모든 짝을 찾았습니다');
      else if (!pairs) ui.finish('열린 패에 짝이 없습니다 · 남은 ' + left.length + '패');
    };
  },
);
for (const [id, spider] of [
  [50, false],
  [51, true],
])
  register(
    id,
    spider
      ? '스페이드 한 무늬 104장입니다. 한 칸 낮은 숫자를 이어 놓거나 내림차순 묶음을 빈 열로 옮기세요. K부터 A까지 여덟 묶음을 완성하면 성공합니다. 빈 열이 없을 때 새 줄을 받습니다.'
      : '열의 노출된 카드를 선택한 뒤 색이 다르고 한 단계 높은 카드 위에 쌓습니다. 빈 열에는 K만 놓을 수 있습니다. A부터 무늬별 기초 더미를 완성하세요.',
    (ui) => {
      const stock = spider ? shuffle(range(104).map((i) => i % 13)) : deck(),
        cols = range(spider ? 10 : 7).map((_, i) =>
          stock
            .splice(0, spider ? (i < 4 ? 6 : 5) : i + 1)
            .map((c, j, a) => ({ c, up: j === a.length - 1 })),
        );
      const foundation = [0, 0, 0, 0],
        waste = [];
      let selected = null,
        sets = 0,
        landed = null,
        turned = false,
        over = false;
      const history = [];
      function remember() {
        history.push(JSON.stringify({ cols, stock, waste, foundation, sets }));
        if (history.length > 48) history.shift();
      }
      function undo() {
        const prior = JSON.parse(history.pop());
        cols.splice(0, cols.length, ...prior.cols);
        stock.splice(0, stock.length, ...prior.stock);
        waste.splice(0, waste.length, ...prior.waste);
        foundation.splice(0, 4, ...prior.foundation);
        sets = prior.sets;
        selected = null;
        landed = null;
        // Cards drawn back across the felt: a soft low slide, a light tap.
        ui.sfx('slide', { gain: 0.45, pitch: -5 });
        ui.buzz('tap');
        ui.paint();
      }
      const value = (o) => rank(o.c);
      const builds = (a, b) =>
        value(a) === value(b) + 1 && (spider || suit(a.c) % 2 !== suit(b.c) % 2);
      function cards() {
        if (!selected) return [];
        return selected.col < 0
          ? [{ c: waste.at(-1), up: true }]
          : cols[selected.col].slice(selected.at);
      }
      function remove() {
        if (selected.col < 0) waste.pop();
        else {
          const col = cols[selected.col];
          col.splice(selected.at);
          if (col.length) {
            turned = !col.at(-1).up;
            col.at(-1).up = true;
          }
        }
        selected = null;
      }
      function sweep() {
        if (!spider) return 0;
        const before = sets;
        for (const col of cols) {
          const tail = col.slice(-13);
          if (tail.length === 13 && tail.every((o, i) => o.up && rank(o.c) === 13 - i)) {
            col.splice(-13);
            sets++;
            if (col.length) col.at(-1).up = true;
          }
        }
        return sets - before;
      }
      // Sounds and motion of the card moves (display only).
      const stackEl = (i) => document.querySelectorAll('#surface .solitaire > .stack')[i];
      // A finished spider run gathers up: thirteen quick flicks climbing, then the set rings.
      function hearSet(delay) {
        ui.seq('flick', 13, { step: 0.03, rise: 0.6, fall: 0.97, gain: 0.8, delay });
        ui.sfx('line', { delay: delay + 0.42 });
        ui.buzz('heavy');
      }
      function showSet(delay) {
        ui.fx([...document.querySelectorAll('#surface .sol-set.done')].at(-1), 'pop', { delay: delay + 380 });
        ui.fx('#score', 'bump', { delay: delay + 380 });
      }
      // The card turned face up where a move came from flips over a beat after the move lands.
      function hearTurn() {
        if (turned) ui.sfx('flick', { delay: 0.12, gain: 0.7 });
      }
      function showTurn(src) {
        if (turned && src >= 0) ui.fx(stackEl(src)?.lastElementChild, 'flip', { delay: 110 });
        turned = false;
      }
      const rankName = (r) => ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][r - 1];
      // Why the picked card cannot go onto a column's top card (display text only).
      function reason(onto) {
        const need = value(onto) - 1;
        if (!need) return 'A 위에는 더 놓을 수 없어요.';
        return (
          face(onto.c) + ' 위에는 ' +
          (spider ? '' : suit(onto.c) % 2 ? '검은 ' : '빨간 ') +
          rankName(need) + '만 놓을 수 있어요.'
        );
      }
      // Print a real card face into a slot; the slot keeps its own aria-label.
      function show(el, c) {
        if (typeof window.card !== 'function') return el;
        el.classList.add('illustrated', 'whole-card');
        el.innerHTML = window.card(c);
        // One large suit (or the court figure) for narrow cards, where the pips would crowd the index.
        el.querySelector('.card > span')?.append(
          element('span', 'sol-big', rank(c) > 10 ? ['♞', '♛', '♚'][rank(c) - 11] : suits[suit(c)]),
        );
        return el;
      }
      return () => {
        const pick = cards(),
          first = pick[0];
        ui.score(
          spider
            ? '완성 ' + sets + ' / 8'
            : '기초 더미 ' + foundation.reduce((a, b) => a + b, 0) + ' / 52',
        );
        if (!ui.ended)
          ui.status(spider ? '같은 무늬로 K부터 A까지 한 줄을 완성하세요' : '무늬별로 A부터 K까지 기초 더미에 쌓으세요');
        // Tray: stock, waste, undo and foundations (completed sets in spider), one slot per column.
        const tray = ui.grid(cols.length, 'sol-tray' + (spider ? ' spider' : ''));
        let stockEl = null;
        const canDeal = stock.length || (!spider && waste.length);
        stockEl = ui.button(
          tray,
          stock.length ? String(spider ? stock.length / 10 : stock.length) : canDeal ? '↻' : '',
          canDeal
            ? () => {
                if (spider && cols.some((c) => !c.length)) {
                  ui.reject('빈 열을 모두 채워야 새 줄을 받을 수 있어요.', stockEl);
                  return;
                }
                selected = null;
                remember();
                let made = 0;
                if (spider) {
                  cols.forEach((col) => col.push({ c: stock.pop(), up: true }));
                  made = sweep();
                  landed = { deal: true };
                  // A row dealt left to right, one card per column.
                  ui.seq('deal', 10, { step: 0.045 });
                  if (made) hearSet(0.5);
                } else if (stock.length) {
                  waste.push(stock.pop());
                  landed = { waste: true };
                  ui.sfx('flick');
                } else {
                  stock.push(...waste.splice(0).reverse());
                  landed = null;
                  ui.sfx('riffle', { gain: 0.6 });
                }
                ui.paint();
                if (spider)
                  for (let k = 0; k < cols.length; k++)
                    ui.fx(stackEl(k)?.lastElementChild, 'slide', { x: 0, y: -36, delay: k * 45 });
                else if (landed) ui.fx('#surface .sol-waste', 'flip');
                if (made) showSet(500);
              }
            : null,
          (stock.length ? 'card-back' : 'sol-slot') + ' sol-stock' + (stock.length || !canDeal ? '' : ' sol-recycle'),
          0,
          spider
            ? '새 줄 받기 · 남은 ' + stock.length / 10 + '번'
            : stock.length
              ? '더미에서 한 장 넘기기 · ' + stock.length + '장'
              : '넘긴 카드를 다시 더미로',
        );
        if (!canDeal) why(ui, stockEl, spider ? '남은 더미가 없어요.' : '더미와 넘긴 카드가 모두 비었어요.');
        if (!spider) {
          if (waste.length) {
            const top = waste.at(-1);
            const el = ui.button(
              tray,
              face(top),
              () => {
                selected = selected?.col === -1 ? null : { col: -1 };
                ui.paint();
              },
              cardStyle(top) + ' sol-waste' +
                (selected?.col === -1 ? ' selected' : '') +
                (landed?.waste ? ' last-move' : ''),
              0,
              face(top),
            );
            show(el, top);
          } else why(ui, ui.button(tray, '', null, 'sol-slot sol-waste'), '더미를 누르면 카드가 여기로 넘어와요.');
        }
        const undoEl = ui.button(tray, '↶', history.length ? undo : null, 'sol-undo', 0, '한 수 되돌리기');
        if (!history.length) why(ui, undoEl, '아직 되돌릴 수가 없어요.');
        if (spider) {
          const done = element('div', 'sol-sets');
          done.setAttribute('aria-label', '완성한 묶음 ' + sets + ' / 8');
          range(8).forEach((k) => done.append(element('span', 'sol-set' + (k < sets ? ' done' : ''))));
          tray.append(done);
        } else
          foundation.forEach((n, s) => {
            const legal =
              first && pick.length === 1 && suit(first.c) === s && rank(first.c) === n + 1;
            const el = ui.button(
              tray,
              n ? '' : suits[s],
              legal
                ? () => {
                    remember();
                    const src = selected.col;
                    remove();
                    foundation[s]++;
                    landed = { found: s };
                    // Each card up the pile chimes a little higher; the king closes the suit.
                    if (foundation[s] === 13) ui.sfx('line');
                    else ui.sfx('chime', { pitch: (foundation[s] - 1) * 0.75 });
                    hearTurn();
                    ui.paint();
                    ui.fx(document.querySelectorAll('#surface .sol-found')[s], 'pop');
                    ui.fx('#score', 'bump');
                    showTurn(src);
                  }
                : null,
              'foundation sol-found' + (s % 2 ? ' red' : '') +
                (legal ? ' target' : '') +
                (landed?.found === s ? ' last-move' : ''),
              0,
              suits[s] + ' 기초 더미 · ' + (n ? face(s * 13 + n - 1) + '까지' : '비어 있음'),
            );
            if (n) show(el, s * 13 + n - 1);
            if (!legal)
              why(ui, 
                el,
                n === 13
                  ? '완성된 기초 더미예요.'
                  : first && pick.length > 1
                    ? '기초 더미에는 한 장씩만 올려요.'
                    : '이 더미에는 다음으로 ' + face(s * 13 + n) + '만 올라가요.',
              );
          });
        const grid = ui.grid(cols.length, 'solitaire');
        cols.forEach((col, i) => {
          const stack = document.createElement('div');
          stack.className = 'stack';
          // Strip heights shrink with the column length so a long column still fits (CSS).
          stack.style.setProperty('--down', col.filter((o) => !o.up).length);
          stack.style.setProperty('--up', Math.max(0, col.filter((o) => o.up).length - 1));
          grid.append(stack);
          const dest =
            first &&
            selected.col !== i &&
            (col.length ? builds(col.at(-1), first) : spider || rank(first.c) === 13);
          // A legal column is one big target: a tap anywhere in it (its cards or the felt below
          // them) plays the move through the column's top card, the same as tapping that card.
          if (dest) {
            stack.classList.add('dest');
            stack.addEventListener(
              'click',
              (event) => {
                const top = stack.querySelector('.target');
                if (!top || top.contains(event.target) || ui.ended) return;
                event.stopPropagation();
                event.preventDefault();
                top.click();
              },
              true,
            );
          }
          function move() {
            remember();
            const moving = pick.slice(),
              at = col.length,
              src = selected.col;
            remove();
            col.push(...moving);
            const made = sweep();
            landed = { col: i, at };
            // One card is laid down; a run slides over as a block.
            ui.sfx(moving.length > 1 ? 'slide' : 'land');
            hearTurn();
            if (made) hearSet(0.15);
            ui.paint();
            if (!made)
              [...(stackEl(i)?.children || [])].slice(at).forEach((el, k) => ui.fx(el, 'land', { delay: k * 25 }));
            else showSet(150);
            showTurn(src);
          }
          if (!col.length) {
            const el = ui.button(stack, '', dest ? move : null, 'sol-empty' + (dest ? ' target' : ''), 0, '빈 열');
            if (!dest)
              why(ui, 
                el,
                spider
                  ? '옮길 카드를 먼저 고르세요.'
                  : first
                    ? '빈 열에는 K만 놓을 수 있어요.'
                    : '빈 열이에요. K를 옮겨 올 수 있어요.',
              );
          }
          col.forEach((o, j) => {
            const last = j === col.length - 1,
              target = dest && last,
              movable = o.up && col.slice(j + 1).every((v, k) => builds(col[j + k], v)),
              fresh = (landed?.col === i && j >= landed.at) || (landed?.deal && last);
            const el = ui.button(
              stack,
              o.up ? face(o.c) : '◆',
              target
                ? move
                : movable
                  ? () => {
                      const again = selected?.col === i && selected.at === j;
                      // Picking a card elsewhere switches the selection; say why it did not move there.
                      const refused =
                        first && !again && selected.col !== i
                          ? '새로 골랐어요 · ' + reason(col.at(-1))
                          : '';
                      selected = again ? null : { col: i, at: j };
                      ui.paint();
                      if (refused) ui.reject(refused);
                    }
                  : null,
              (o.up ? cardStyle(o.c) : 'card-back') +
                (selected?.col === i && j >= selected.at ? ' selected' : '') +
                (target ? ' target' : '') +
                (fresh ? ' last-move' : ''),
              0, o.up ? face(o.c) : '뒷면 카드',
            );
            if (o.up && last) show(el, o.c);
            if (dest) return;
            if (!o.up) why(ui, el, '뒤집힌 카드예요. 위 카드를 옮기면 열려요.');
            else if (!movable)
              why(ui, 
                el,
                spider
                  ? '아래 카드가 한 칸씩 내려가야 함께 옮길 수 있어요.'
                  : '아래 카드가 색을 번갈아 한 칸씩 내려가야 함께 옮겨요.',
              );
          });
        });
        if (sets === 8 || foundation.every((n) => n === 13)) {
          if (!over) {
            over = true;
            audio()?.result?.('win');
            ui.buzz('win');
          }
          ui.finish('모든 카드를 정리했습니다');
        }
      };
    },
  );

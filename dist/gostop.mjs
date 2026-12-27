import {
  start,
  drawLead,
  mission,
  play,
  choices,
  score,
  kind,
  month,
  ai,
} from './gostop-engine.mjs?v=eight-rooms-1'
import {
  connect,
  roomId,
  settings,
  session,
  advance,
  required,
  automatic,
} from './gostop-room.mjs?v=eight-rooms-1'
import { unlock, sound, throwSound } from './gostop-sound.mjs'
// The site-wide game speed (game-speed.js) stretches every pause and flight on the table.
const pace = (t) => (globalThis.GameSpeed ? GameSpeed.ms(t) : t)
const $ = (id) => document.getElementById(id),
  wait = (t) => new Promise((r) => setTimeout(r, pace(t)))
const id = new URL(location.href).searchParams.get('go'),
  key = 'gostop.solo.v1'
let g,
  me = 0,
  level = localStorage.gsLevel || 'Medium',
  volume = +(localStorage.gsVolume ?? 85),
  selected = null,
  busy = false,
  room,
  api,
  timer,
  queue = Promise.resolve(),
  opponents = [],
  humans = 1,
  // TV mode (card-tv.mjs): nobody sits at this screen (me is -1), every seat has a name and a balance to show.
  watched = null
// Background music shares the card tables' music level (card-audio.js), so muting it
// there mutes it here too. It starts on the first tap, like every other table.
const musicKey = 'worldwide-card-audio-v1'
function savedMusic() {
  try {
    const v = JSON.parse(localStorage.getItem(musicKey))?.music
    if (Number.isFinite(v)) return Math.min(100, Math.max(0, v))
  } catch {}
  return 22
}
let music = savedMusic(),
  bgm,
  bgmContext,
  bgmGain
function startMusic() {
  // game-bgm.js declares gameBgm with const: a global binding, not a window property.
  if (typeof gameBgm === 'undefined' || document.hidden) return
  if (!bgm) {
    if (!music) return
    const Engine = globalThis.AudioContext || globalThis.webkitAudioContext
    bgmContext = Engine ? new Engine() : null
    if (bgmContext) {
      bgmGain = bgmContext.createGain()
      bgmGain.connect(bgmContext.destination)
      bgm = gameBgm.connect(bgmContext, bgmGain)
    } else bgm = gameBgm.connect(null, null, music / 100)
  }
  if (bgmGain) bgmGain.gain.value = music / 100
  if (bgmContext && bgmContext.state !== 'running')
    bgmContext.resume().catch(() => {})
  bgm.setEnabled(music > 0)
}
function setMusic(value) {
  music = Math.min(100, Math.max(0, +value || 0))
  let saved = {}
  try {
    saved = JSON.parse(localStorage.getItem(musicKey)) || {}
  } catch {}
  try {
    localStorage.setItem(musicKey, JSON.stringify({ ...saved, music }))
  } catch {}
  startMusic()
}
for (const type of ['click', 'keydown', 'pointerup'])
  document.addEventListener(
    type,
    (e) => {
      if (e.isTrusted) startMusic()
    },
    true,
  )
addEventListener('storage', (e) => {
  if (e.key !== musicKey && e.key !== null) return
  music = savedMusic()
  if (bgm) startMusic()
})
const fail = (e) => {
  $('error').textContent = e.message || String(e)
}
const face = (c) =>
  c < 0
    ? 'art/worldwide/hwatu-classic/57.webp'
    : c >= 48
      ? 'art/worldwide/hwatu-classic/' + (c === 50 ? 48 : c) + '.webp'
      : 'rh-hwatu-korean/' + c + '.webp?v=sheet-1'
const image = (c, cls = '') =>
  '<img class="' +
  cls +
  '" src="' +
  face(c) +
  '" alt="' +
  (month(c) ? month(c) + '월' : c < 0 ? '뒤집기' : c === 49 ? '삼피' : '쌍피') +
  '">'
const btn = (a, t, cls = '') =>
  '<button class="' + cls + '" data-act="' + a + '">' + t + '</button>'
const name = (i) =>
  watched
    ? watched.names[i]
    : i === me ? '나' : i >= humans ? 'AI ' + (i + 1) : '친구 ' + (i + 1)
const signed = (n) => (n > 0 ? '+' : '') + n.toLocaleString()
function info(html) {
  $('info').querySelector('article').innerHTML = html
  $('info').showModal()
}
$('help').onclick = () =>
  info(
    '<h2>한게임 모드 · 족보</h2><p>2인 신맞고는 손 10장, 바닥 8장, 7점부터 고·스톱입니다. 3인 고스톱은 손 7장, 바닥 6장, 3점부터입니다.</p><p>노란 점은 짝이 있는 패입니다. 짝이 없으면 한 번 눌러 빈자리에 냅니다. 두 짝 중 하나를 고를 때는 바닥패를 누르세요. 획득패 줄을 누르면 모두 크게 볼 수 있습니다.</p><p>광 3·4·5장은 3·4·15점이며 비 포함 삼광은 2점입니다. 열끗과 띠는 5장부터, 피는 10장부터 한 장에 1점씩입니다. 고도리 5점, 홍단·청단·초단 각 3점.</p><p>고마다 1점, 3고부터 매번 2배입니다. 피박·광박·멍따·흔들기·폭탄도 2배입니다. 3인 고박은 다른 사람 몫도 부담합니다. 나가리는 다음 판 2배입니다.</p><p>이 테이블의 자체 미션은 2인전에서 표시한 조건을 달성하고 승리하면 2배입니다. 첫 판에는 높은 월이 선이며 다음 판부터 승자가 선입니다.</p><p>칩은 판 종료 때 정산됩니다. 로그인하면 공용 지갑에 동기화됩니다. 초대방은 서로 신뢰하는 친구와 사용하세요.</p><a target="_blank" rel="noopener" href="https://mgostop.hangame.com/guide/combine/00_guide.html">공식 가이드 보기</a>',
  )
$('audio').onclick = () => {
  info(
    '<h2>소리</h2><label>배경음악 <input name="music" type="range" min="0" max="100" value="' +
      music +
      '"></label><label>타격음 <input name="effects" type="range" min="0" max="100" value="' +
      volume +
      '"></label><p>' +
      btn('sample', '찰싹 미리 듣기') +
      '</p>',
  )
  const box = $('info').querySelector('article')
  box.querySelector('[name="music"]').oninput = (e) => setMusic(e.target.value)
  box.querySelector('[name="effects"]').oninput = (e) => {
    volume = +e.target.value
    localStorage.gsVolume = volume
    unlock(volume)
  }
  globalThis.GameSpeed?.mount(box, {
    before: box.querySelector('p'),
    note: '패 이동과 AI 차례 속도 · 모든 게임에 함께 적용됩니다.',
  })
}
$('menu').onclick = () => {
  if (id) {
    info(
      '<p>이 링크로 다시 입장할 수 있습니다.</p><input readonly id="link">' +
        btn('copy', '초대 링크 복사') +
        ' <a href="gostop.html">대전 선택</a>',
    )
    $('link').value = location.href
  } else setup()
}
function setup() {
  clearTimeout(timer)
  $('table').hidden = true
  main.classList.remove('playing')
  $('lobby').innerHTML =
    '<div class="fan">' +
    [0, 20, 28, 36, 44]
      .map(
        (c, i) =>
          '<span style="--a:' +
          (i - 2) * 9 +
          'deg;transform:rotate(var(--a))">' +
          image(c) +
          '</span>',
      )
      .join('') +
    '</div><div class="eyebrow">한게임 모드</div><h1>고스톱</h1><p>두 명이면 맞고, 세 명이면 고스톱. 먼저 점수를 내고 고와 스톱을 선택하세요.</p><label>인원<select id="count"><option value="2">2인 · 신맞고</option><option value="3">3인 · 고스톱</option></select></label><label>AI 난이도<select id="level"><option value="Easy">초급</option><option value="Medium">중급</option><option value="Hard">고급</option><option value="Hell">Hell</option></select></label><label>점당 칩<select id="stake">' +
    [1, 5, 10, 50].map((x) => '<option>' + x + '</option>').join('') +
    '</select></label><div class="row">' +
    btn('solo', 'AI 대전 시작', 'gold') +
    btn('invite', '친구 초대') +
    btn('tv', 'TV 모드') +
    (localStorage[key] ? btn('resume', '이전 판 계속') : '') +
    '</div><p>게스트는 이 기기에 저장됩니다. 상단 칩을 눌러 로그인하면 잔액이 서버에 저장됩니다.</p>'
  $('level').value = level
}
function solo(again) {
  if (!Wallet.chips) {
    Wallet.open()
    return
  }
  const seed = crypto.getRandomValues(new Uint32Array(1))[0],
    n = again ? g.n : +$('count').value
  const stake = again ? g.stake : +$('stake').value
  g = !again
    ? drawLead(seed, n, stake, [Wallet.chips, ...Array(n - 1).fill(1e9)])
    : start(
        seed,
        n,
        stake,
        again ? (g.winner < 0 ? g.lead : g.winner) : seed % n,
        again && g.winner < 0,
        [Wallet.chips, ...Array(n - 1).fill(1e9)],
      )
  g.roundId = crypto.randomUUID()
  g.level = level
  save()
  show()
}
function settle(game, ref) {
  const k = 'gs.paid.' + ref + '.' + me
  if (game.phase !== 'end' || localStorage[k]) return
  localStorage[k] = '1'
  Wallet.set(Wallet.chips + game.players[me].delta)
  Wallet.sync()
}
function save() {
  localStorage[key] = JSON.stringify(g)
  settle(g, g.roundId)
}

const hasMatch = (c) =>
  !!month(c) && g.board.some((v) => v.length && month(v[0]) === month(c))
function seat(p, i) {
  const s = score(p)
  const groups = s.groups
    .map((cards, k) => {
      const count = [s.b, s.a, s.r, s.pi][k]
      return (
        '<span class="group" data-kind="' +
        k +
        '" style="--weight:' +
        Math.max(1, cards.length * 0.78) +
        '"><span class="category">' +
        ['광', '열', '띠', '피'][k] +
        ' <b>' +
        count +
        '</b></span><span class="pile">' +
        cards.map((c) => '<span>' + image(c) + '</span>').join('') +
        '</span></span>'
      )
    })
    .join('')
  return btn(
    'seat' + i,
    groups +
      '<span class="player"><span>' +
      (g.lead === i ? '선 · ' : '') +
      name(i) +
      ' · ' +
      p.hand.length +
      '장</span><strong>' +
      s.points +
      '점</strong><small>' +
      [
        p.go && p.go + '고',
        p.shake && '흔들기 ×' + 2 ** p.shake,
        p.bust && p.bust + '뻑',
        ...s.labels,
        watched && watched.money[i],
      ]
        .filter(Boolean)
        .join(' ') +
      '</small></span>',
    'seat ' + (g.turn === i ? 'active' : ''),
  )
}
const main = document.querySelector('main')
let wide = localStorage.gsWide === '1',
  immersive = false
function layout() {
  const rotate = wide && innerHeight > innerWidth
  const horizontal = wide || innerWidth > innerHeight
  main.classList.toggle('rotate', rotate)
  main.classList.toggle('horizontal', horizontal)
  $('wide').setAttribute('aria-pressed', String(wide))
  $('wide').textContent = wide ? '자동 회전' : '가로'
  const full = !!(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    immersive
  )
  $('full').setAttribute('aria-pressed', String(full))
  $('full').textContent = full ? '전체 해제' : '전체화면'
  main.classList.toggle('immersive', immersive)
  // Fixed logical slots radiate from the deck. A capture never compacts the field.
  const cols = horizontal ? 13 : 7,
    rows = horizontal ? 2 : 4
  const cells = Array.from({ length: cols * rows }, (_, i) => ({
    x: (i % cols) - (cols - 1) / 2,
    y: Math.floor(i / cols) - (rows - 1) / 2,
  }))
    .filter(({ x }) => x !== 0)
    .sort(
      (a, b) =>
        Math.hypot(a.x, a.y * 1.65) - Math.hypot(b.x, b.y * 1.65) ||
        a.y - b.y ||
        a.x - b.x,
    )
  for (const [i, tile] of [...$('field').children].entries()) {
    const { x, y } = cells[i]
    tile.style.gridColumn = x + (cols + 1) / 2
    tile.style.gridRow = y + (rows + 1) / 2
  }
}
function rect(el) {
  const r = el.getBoundingClientRect()
  return main.classList.contains('rotate')
    ? { x: r.y, y: innerWidth - r.right, width: r.height, height: r.width }
    : {
        x: r.x - main.getBoundingClientRect().x,
        y: r.y - main.getBoundingClientRect().y,
        width: r.width,
        height: r.height,
      }
}
$('wide').onclick = () => {
  wide = !wide
  localStorage.gsWide = wide ? '1' : '0'
  layout()
}
$('full').onclick = async () => {
  const root = document.documentElement
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement)
      await (document.exitFullscreen || document.webkitExitFullscreen).call(
        document,
      )
    else if (immersive) immersive = false
    else
      await (root.requestFullscreen || root.webkitRequestFullscreen).call(root)
  } catch {
    immersive = !immersive
  }
  layout()
}
for (const event of ['fullscreenchange', 'webkitfullscreenchange'])
  document.addEventListener(event, () => {
    immersive = false
    layout()
  })
window.addEventListener('resize', layout)
layout()
const labels = {
  go: '고',
  stop: '스톱',
  animal: '열끗으로',
  pi: '쌍피로',
  win: '총통 승리',
  hold: '들고 치기',
}
function show() {
  clearTimeout(timer)
  $('lobby').innerHTML = ''
  $('table').hidden = false
  main.classList.add('playing')
  main.classList.toggle('three', g.n === 3)
  main.classList.toggle('drawing', g.phase === 'lead')
  const near = Math.max(me, 0),
    p = g.players[near],
    mine = g.turn === me,
    opts = mine ? choices(g) : [],
    end = g.phase === 'end'
  window.TableNotes?.update('gostop',g.n,score(p).points+'점 · 손패 '+p.hand.length+'장',
    g.phase==='go'?'고를 외치기 전에 상대가 한 번에 완성할 족보를 확인하세요.':'같은 달을 먹을 때 피와 족보 중 어느 쪽이 점수에 더 가까운지 보세요.',
    end?(g.winner<0?'draw':g.winner===me?'win':'loss'):null,id&&humans===g.n?'사람':level,
    {game:g,n:g.n,points:score(p).points,room:id,round:id?room?.round:0,friend:!!id,peers:opponents.filter((v,i)=>v&&i!==me)})
  if (g.phase === 'lead') {
    $('rivals').innerHTML = ''
    $('mine').innerHTML = ''
    $('hand').innerHTML = ''
    $('deck').hidden = true
    $('meta').textContent = '선 고르기 · 가장 높은 월이 먼저 냅니다'
    $('field').innerHTML = g.draw
      .map((c, i) =>
        g.picks.includes(i)
          ? '<div class="tile">' +
            image(c) +
            '<span class="badge">' +
            name(g.picks.indexOf(i)) +
            ' ' +
            month(c) +
            '월</span></div>'
          : btn('draw' + i, '花', 'tile back'),
      )
      .join('')
    $('notice').innerHTML = mine
      ? '뒤집을 패를 고르세요'
      : name(g.turn) + ' 선택 중'
    if (!watched) $('actions').innerHTML = ''
    layout()
    if (!id && !mine && !watched)
      timer = setTimeout(() => submit(ai(g, level)), pace(650))
    return
  }
  $('deck').hidden = false
  $('rivals').innerHTML = g.players
    .map((q, i) => (i === near ? '' : seat(q, i)))
    .join('')
  $('mine').innerHTML = seat(p, near)
  $('meta').textContent =
    (watched ? watched.title + ' · ' : '한게임 모드 · ') +
    g.n +
    '인　점당 ' +
    g.stake +
    '칩' +
    (g.carry ? '　나가리 ×2' : '') +
    (mission(g)
      ? '　미션 ' +
        mission(g).label +
        ' ×2 ' +
        (mission(g).met(score(p)) ? '✓' : '')
      : '')
  $('deck').innerHTML =
    (g.phase === 'pick' ? image(g.flip, 'mini') : '더미') + ' ' + g.deck.length
  const moves = opts.filter((a) => a.split(':')[0] === String(selected))
  const last = g.board.length - 1
  $('field').innerHTML = g.board
    .slice(0, last + 1)
    .map((v, i) => {
      const target =
        g.phase === 'pick'
          ? opts.includes(String(i))
          : v.length && moves.some((a) => +a.split(':')[1] === i)
      return (
        '<button data-act="slot' +
        i +
        '" aria-label="' +
        (v.length ? month(v[0]) + '월' : '빈자리') +
        ' ' +
        (i + 1) +
        '" class="tile ' +
        (target ? 'target ' : '') +
        (v.length ? '' : 'empty') +
        '" ' +
        (target ? '' : 'disabled') +
        '>' +
        v
          .map(
            (c, j) =>
              '<span style="position:absolute;inset:0;transform:translateX(' +
              j * 6 +
              '%)">' +
              image(c) +
              '</span>',
          )
          .join('') +
        (v.length > 1 ? '<span class="badge">' + v.length + '장</span>' : '') +
        '</button>'
      )
    })
    .join('')
  $('hand').innerHTML = [...(watched ? [] : p.hand)]
    .sort((a, b) => month(a) - month(b))
    .map((c) =>
      btn(
        'card' + c,
        image(c) +
          '<span class="badge">' +
          (month(c) || (c < 0 ? '뒤집기' : '보너스')) +
          '</span>',
        'tile ' +
          (selected === c ? 'selected ' : '') +
          (month(c) && hasMatch(c) ? 'match' : ''),
      ),
    )
    .join('')
  let hint = mine
    ? {
        play: selected == null ? '낼 패를 고르세요' : '빛나는 자리를 누르세요',
        pick: '뒤집은 패와 맞출 바닥패를 고르세요',
        cup: '국진을 어디에 넣을까요?',
        four: '총통입니다',
        go: g.phase === 'go' ? score(p).points + '점 · 스톱은 정산, 고는 계속' : '',
      }[g.phase]
    : name(g.turn) + ' 차례'
  let actions =
    mine && ['go', 'four', 'cup'].includes(g.phase)
      ? opts.map((a) => btn(a, labels[a])).join('')
      : ''
  const shake = moves.find((a) => a.endsWith(':shake'))
  if (shake) {
    hint = '흔들까요?'
    actions = btn(shake, '흔들기 ×2') + btn(moves[0], '그냥 내기')
  }
  const bomb = moves.find((a) => a.endsWith('bomb'))
  if (bomb) {
    actions += btn(bomb, '폭탄')
    if (moves.length === 2) actions += btn(moves[0], '한 장만 내기')
    hint = '폭탄 또는 한 장을 선택하세요'
  }
  if (end) {
    hint =
      (g.winner < 0 ? '무승부' : name(g.winner) + ' 승리') +
      '　' +
      g.players
        .map((q, i) => name(i) + ' ' + signed(q.delta) + '칩')
        .join(' / ')
    actions = watched
      ? ''
      : id && room.ready[me]
        ? '다음 판 대기 중'
        : btn('next', '다음 판')
  }
  if (id && !end && mine && room.k % room.n !== me) hint = '차례 동기화 중…'
  $('notice').innerHTML = [...g.log, hint]
    .map((x) =>
      watched && x !== hint ? x.replace(/([1-3])번/g, (_, k) => name(k - 1)) : x,
    )
    .join(' · ')
  if (!watched) $('actions').innerHTML = actions
  layout()
  if (!id && !mine && !end && !busy && !watched)
    timer = setTimeout(() => submit(ai(g, level)), pace(620))
}

const find = (a) => document.querySelector('[data-act="' + a + '"]')
async function animate(next) {
  const flying = []
  for (const e of next.events) {
    if (e.take) {
      const seat = find('seat' + e.seat)
      for (const el of [
        ...document.querySelectorAll('#field img'),
        ...flying,
      ]) {
        const card = e.take.find((c) => el.src.endsWith(face(c)))
        if (card == null) continue
        const dest = rect(
          seat.querySelector(
            '[data-kind="' + kind(card, next.players[e.seat]) + '"] .pile',
          ),
        )
        const r = rect(el)
        el.animate(
          [
            { transform: 'none' },
            {
              transform:
                'translate(' +
                (dest.x + dest.width / 2 - r.x) +
                'px,' +
                (dest.y - r.y) +
                'px) scale(.24)',
              opacity: 0.1,
            },
          ],
          { duration: pace(190), fill: 'forwards' },
        )
      }
      sound('sweep')
      await wait(194)
      continue
    }
    const target = find('slot' + e.i)
    if (!target) continue
    const source =
      e.from === 'deck'
        ? $('deck')
        : e.seat === me
          ? find('card' + e.c)
          : find('seat' + e.seat)
    const a = rect(source),
      b = rect(target),
      pan = Math.max(-1, Math.min(1, (b.x / innerWidth) * 2 - 1))
    const el = new Image()
    el.className = 'fly'
    el.src = face(e.c)
    Object.assign(el.style, {
      left: b.x + 'px',
      top: b.y + 'px',
      width: b.width + 'px',
      height: b.height + 'px',
    })
    main.append(el)
    flying.push(el)
    if (source.matches('.tile')) source.style.visibility = 'hidden'

    const dx = a.x + a.width / 2 - b.x - b.width / 2,
      dy = a.y - b.y
    throwSound(
      e.from === 'deck' && next.log.includes('쪽')
        ? 'kiss'
        : e.from === 'deck' && next.log.includes('따닥')
          ? 'doubleTap'
          : e.sound,
      pan,
    )
    el.animate(
      [
        {
          transform:
            'translate(' + dx + 'px,' + dy + 'px) rotate(-22deg) scale(.82)',
        },
        {
          offset: 0.4,
          transform:
            'translate(' +
            dx * 0.66 +
            'px,' +
            (dy * 0.66 - 24) +
            'px) rotate(12deg) scale(1.15)',
        },
        { offset: 0.8, transform: 'scale(1)' },
        { offset: 0.88, transform: 'scale(.95)' },
        { transform: 'none' },
      ],
      pace(186),
    )
    await wait(150)
    target.animate([{ filter: 'brightness(1.65)' }, { filter: 'none' }], pace(135))
    if (volume && e.sound !== 'miss') navigator.vibrate?.(12)
    await wait(100)
  }
  flying.forEach((el) => el.remove())
  const call = next.log.find(
    (x) =>
      /^(쪽|따닥|판쓸이|뻑|폭탄|수류탄|[0-9]+고)$/.test(x) &&
      (!g.log.includes(x) || next.events.length),
  )
  if (call) {
    const label = document.createElement('strong')
    label.className = 'call'
    label.textContent = call
    $('arena').append(label)
    const anim = label.animate(
      [
        { opacity: 0, scale: '.65' },
        { offset: 0.18, opacity: 1, scale: '1.12' },
        { offset: 0.7, opacity: 1, scale: '1' },
        { opacity: 0, scale: '1.05' },
      ],
      pace(680),
    )
    anim.onfinish = () => label.remove()
  }
  if (g.phase === 'lead' || next.phase === 'pick') sound('flip')
  if (next.log.includes('보너스')) sound('coin')
  if (next.lastGo !== g.lastGo && next.lastGo >= 0) sound('go')
  if (next.phase === 'end')
    sound((watched ? next.winner >= 0 : next.winner === me) ? 'win' : 'lose')
  else if (next.log.some((x) => /쪽|따닥|판쓸이/.test(x))) sound('combo')
}
function reset() {
  selected = null
}
async function submit(a) {
  if (busy) return
  if (id) {
    if (required(room) !== 'play' || room.k % room.n !== me) return
    return api.send(room.k, a).catch(fail)
  }
  busy = true
  try {
    const next = play(g, a)
    await animate(next)
    g = next
    save()
    reset()
  } catch (e) {
    fail(e)
  } finally {
    busy = false
    show()
  }
}
let backupTimer
function receive(data, uid, service) {
  clearTimeout(backupTimer)
  queue = queue
    .then(async () => {
      api = service
      opponents = window.MatchHistory?.seats(data) || []
      me = [data.host, data.seats?.[1], data.seats?.[2]].indexOf(uid)
      humans = 1 + Object.keys(data.seats || {}).length
      const { n, stake } = settings(id)
      if (!data.config) {
        $('lobby').innerHTML =
          '<h2>친구 대전 · ' +
          n +
          '인</h2><p>입장 ' +
          humans +
          ' / ' +
          n +
          '명　점당 ' +
          stake +
          '칩</p><input readonly id="link"><p>' +
          btn('copy', '초대 링크 복사') +
          btn('share', '공유') +
          '</p>' +
          (!me && humans >= 2
            ? btn(
                'begin',
                humans < n ? '빈자리 AI로 시작' : '대전 시작',
                'gold',
              )
            : '친구와 방장을 기다립니다.')
        $('link').value = location.href
        return
      }
      const first = !room
      room ??= session(id, data.seed, humans)
      while (data.moves?.['t' + room.k]) {
        const old = room.game,
          act = data.moves['t' + room.k].action
        advance(room, act)
        if (room.game !== old) {
          if (!first && old && old.phase !== 'end') {
            busy = true
            try {
              await animate(room.game)
            } finally {
              busy = false
            }
          }
          g = room.game
          reset()
          settle(g, id + '.' + room.round)
        }
      }
      if (g) show()
      else
        $('lobby').innerHTML =
          '<h2>대전 준비</h2><p>점당 ' +
          stake +
          '칩 · 각자 보유 칩 안에서 정산합니다.</p>' +
          (room.k % n === me
            ? btn('next', '참가 준비', 'gold')
            : '다른 참가자가 준비 중입니다.')
      const i=room.k%n, presence=data.presence?.[i]
      const backup=i<humans&&i!==me
      if(backup){
        if(!presence?.changed||presence.connections||required(room)==='ready')return
        const delay=presence.changed+8250-api.now()
        if(delay>0){
          clearTimeout(backupTimer)
          backupTimer=setTimeout(()=>receive(data,uid,service),delay)
          return
        }
      }
      const action=automatic(backup?{...room,level:'Medium'}:room,backup)
      if(action!=null){
        if(action!=='pass')await wait(480)
        try{await api.send(room.k,action,backup)}catch(e){if(!backup)throw e}
      }
    })
    .catch(fail)
}
async function click(a) {
  unlock(volume)
  if (a === 'sample') {
    throwSound('pair')
    return
  }
  if (a === 'copy') {
    try {
      await navigator.clipboard.writeText(location.href)
      find(a).textContent = '복사됨'
    } catch {
      $('link').select()
    }
    return
  }
  if (a === 'share') {
    if (navigator.share)
      await navigator.share({ title: '고스톱 친구 대전', url: location.href })
    else await click('copy')
    return
  }
  if (a === 'tv') return location.assign('card-tv.html?game=gostop')
  if (a === 'begin') return api.begin(humans)
  if (a === 'solo' || a === 'invite') {
    localStorage.gsLevel = level = $('level').value
    if (a === 'solo') {
      reset()
      solo(false)
      return
    }
    const url = new URL(location.href)
    url.searchParams.set(
      'go',
      roomId(+$('count').value, +$('stake').value, level),
    )
    url.searchParams.set('create', '1')
    location.assign(url)
    return
  }
  if (a === 'resume') {
    g = JSON.parse(localStorage[key])
    level = g.level
    reset()
    save()
    show()
    return
  }
  if (a === 'next') {
    reset()
    if (!id) return solo(true)
    if (!Wallet.chips) return Wallet.open()
    if (room.k % room.n === me && required(room) === 'ready')
      return api.send(room.k, String(Wallet.chips))
    $('error').textContent = '다른 참가자가 먼저 준비할 차례입니다.'
    return
  }
  if (a.startsWith('seat')) {
    const p = g.players[+a.slice(4)],
      s = score(p)
    info(
      '<h2>' +
        name(+a.slice(4)) +
        ' · ' +
        s.points +
        '점</h2>' +
        s.labels.join(' ') +
        s.groups
          .map(
            (v, i) =>
              '<p>' +
              ['광', '열끗', '띠', '피'][i] +
              ' ' +
              (i === 3 ? s.pi : v.length) +
              '</p>' +
              v.map((c) => image(c, 'mini')).join(''),
          )
          .join(''),
    )
    return
  }
  if (
    !g ||
    g.turn !== me ||
    busy ||
    g.phase === 'end' ||
    (id && room.k % room.n !== me)
  )
    return
  if (a.startsWith('card')) {
    if (g.phase !== 'play') return
    const c = +a.slice(4),
      opts = choices(g).filter((x) => +x.split(':')[0] === c)
    if (
      opts.length === 1 ||
      (!hasMatch(c) && !opts.some((x) => x.endsWith(':shake')))
    )
      return submit(opts[0])
    selected = selected === c ? null : c
    show()
    return
  }
  if (a.startsWith('slot'))
    a = g.phase === 'pick' ? a.slice(4) : selected + ':' + a.slice(4)
  if (choices(g).includes(a)) await submit(a)
}
// A drag uses the same legal destinations as tapping. Never auto-discard
// on a failed drop, and suppress the compatibility click after a drag.
let drag,
  ignoreUntil = 0
$('hand').addEventListener('pointerdown', (e) => {
  const tile = e.target.closest('[data-act]')
  if (
    !tile ||
    !e.isPrimary ||
    e.button !== 0 ||
    busy ||
    g.phase !== 'play' ||
    g.turn !== me
  )
    return
  const c = +tile.dataset.act.slice(4)
  if (!month(c)) return
  tile.setPointerCapture(e.pointerId)
  drag = { x: e.clientX, y: e.clientY, c, id: e.pointerId, tile }
})
$('hand').addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return
  if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) {
    const img = new Image()
    img.src = face(drag.c)
    img.className = 'fly'
    Object.assign(img.style, {
      width: '54px',
      height: '86px',
      opacity: '.89',
      transform: main.classList.contains('rotate')
        ? 'rotate(99deg)'
        : 'rotate(9deg)',
    })
    drag.ghost = img
    document.body.append(img)
    for (const a of choices(g))
      if (a.startsWith(drag.c + ':') && g.board[+a.split(':')[1]]?.length)
        find('slot' + a.split(':')[1])?.classList.add('target')
  }
  if (drag.ghost)
    Object.assign(drag.ghost.style, {
      left: e.clientX - 27 + 'px',
      top: e.clientY - 43 + 'px',
    })
})
function drop(e) {
  if (!drag || e.pointerId !== drag.id) return
  const { ghost, c } = drag
  drag = null
  if (!ghost) return
  ghost.remove()
  ignoreUntil = performance.now() + 350
  const slot = document
    .elementFromPoint(e.clientX, e.clientY)
    ?.closest('#field button')
  const unmatched = !hasMatch(c)
  const a = unmatched
    ? choices(g).find((x) => x.startsWith(c + ':'))
    : c + ':' + slot?.dataset.act.slice(4)
  if (
    e.type === 'pointerup' &&
    (!unmatched ||
      document.elementFromPoint(e.clientX, e.clientY)?.closest('#arena')) &&
    choices(g).includes(a) &&
    (!id || room.k % room.n === me)
  )
    submit(a)
  else show()
}
$('hand').addEventListener('pointerup', drop)
$('hand').addEventListener('pointercancel', drop)
$('hand').addEventListener('dragstart', (e) => e.preventDefault())
document.addEventListener('click', (e) => {
  if (performance.now() < ignoreUntil) return
  const a = e.target.closest('[data-act]')?.dataset.act
  if (a) {
    $('error').textContent = ''
    click(a).catch(fail)
  }
})
document.addEventListener('pointerdown', () => unlock(volume))
for (let i = 0; i < 50; i++) new Image().src = face(i)
if (id) {
  const url = new URL(location.href),
    create = url.searchParams.has('create')
  url.searchParams.delete('create')
  history.replaceState(null, '', url)
  $('lobby').textContent = '초대방 연결 중…'
  connect(id, create, receive, fail).catch(fail)
} else if (!globalThis.cardTvStage) setup()
// The same table seen from outside: show a position, or play the move that leads from one to the next.
export const tv = {
  show(game, seats) {
    me = -1
    watched = seats
    g = game
    show()
  },
  async play(from, to, seats) {
    this.show(from, seats)
    await animate(to)
  },
}

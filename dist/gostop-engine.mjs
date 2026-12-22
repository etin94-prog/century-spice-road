// All decisions are strings so a whole turn can be replayed by invited seats.
export const month = (c) =>
  c == null || c < 0 || c >= 48 ? 0 : c >= 44 ? 11 : c >= 40 ? 12 : 1 + (c >> 2)
export const kind = (c, p) =>
  c === 32 && p?.cup
    ? '3'
    : '023312330233123312331233123301331233123301230333'[c] || '3'
const value = (c) => (c === 49 ? 3 : [32, 43, 45, 48, 50].includes(c) ? 2 : 1)
const sets = {
  고도리: [4, 12, 29],
  홍단: [1, 5, 9],
  청단: [21, 33, 37],
  초단: [13, 17, 25],
}
export function score(p) {
  const groups = Array.from({ length: 4 }, (_, i) =>
    p.won.filter((c) => +kind(c, p) === i),
  )
  const [b, a, r] = groups.map((g) => g.length),
    pi = groups[3].reduce((n, c) => n + value(c), 0)
  const labels = Object.keys(sets).filter((k) =>
    sets[k].every((c) => p.won.includes(c)),
  )
  const points =
    [0, 0, 0, p.won.includes(40) ? 2 : 3, 4, 15][b] +
    Math.max(0, a - 4) +
    Math.max(0, r - 4) +
    Math.max(0, pi - 9) +
    labels.reduce((n, k) => n + (k === '고도리' ? 5 : 3), 0)
  return { groups, b, a, r, pi, labels, points }
}
const matches = (g, c) =>
  g.board.flatMap((v, i) => (v.length && month(v[0]) === month(c) ? [i] : []))
const same = (p, c) => p.hand.filter((x) => month(x) === month(c))
const remove = (a, c) => a.splice(a.indexOf(c), 1)
export function start(
  seed,
  n = 2,
  stake = 1,
  lead = 0,
  carry = false,
  limits = Array(n).fill(1e9),
) {
  const deck = Array.from({ length: n === 2 ? 50 : 51 }, (_, i) => i)
  let x = seed
  for (let i = deck.length - 1; i; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0
    const j = Math.floor(((i + 1) * x) / 4294967296)
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  const players = Array.from({ length: n }, () => ({
    hand: deck.splice(0, n === 2 ? 10 : 7),
    won: [],
    go: 0,
    last: 0,
    shake: 0,
    turns: 0,
    bust: 0,
    delta: 0,
  }))
  const g = {
    seed,
    n,
    stake,
    lead,
    turn: lead,
    carry,
    limits,
    players,
    deck,
    board: Array.from({ length: 24 }, () => []),
    owners: {},
    phase: 'play',
    events: [],
    log: [],
    lastGo: -1,
  }
  for (let i = 0; i < (n === 2 ? 8 : 6); i++) {
    while (deck.at(-1) >= 48) players[lead].won.push(deck.pop())
    g.board[i].push(deck.pop())
  }
  for (let i = 0; i < n; i++) {
    const j = (lead + i) % n,
      p = players[j]
    if (p.hand.some((c) => month(c) && same(p, c).length === 4))
      return finish(g, j, '총통', 10)
  }
  if (g.board.some(([c]) => c != null && matches(g, c).length === 4))
    return finish(g, lead, '바닥 총통', 10)
  return g
}
// First deal only. Reveal distinct months, highest month leads.
export function drawLead(seed, n, stake, limits) {
  const g = start(seed, n, stake, 0, false, limits)
  // Draw from a separate pack so selecting the lead never exposes the deal.
  const cards = Array.from({ length: 12 }, (_, i) => i * 4)
  let x = seed ^ 0x6a09e667
  for (let i = 11; i > 0; i--) {
    x = (Math.imul(x, 22695477) + 1) >>> 0
    const j = Math.floor(((i + 1) * x) / 4294967296)
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return { ...g, phase: 'lead', draw: cards.slice(0, n), picks: [], log: [] }
}
export function mission(g) {
  if (g.n !== 2) return null
  const label = [
    '무조건',
    '홍단',
    '청단',
    '초단',
    '고도리',
    '광 3장',
    '피 12장',
  ][g.seed % 7]
  return {
    label,
    met: (s) =>
      label === '무조건' ||
      s.labels.includes(label) ||
      (label === '광 3장' && s.b >= 3) ||
      (label === '피 12장' && s.pi >= 12),
  }
}
function pay(g, from, to, points) {
  const a = g.players[from],
    b = g.players[to]
  const amount = Math.min(
    points * g.stake,
    Math.max(0, g.limits[from] + a.delta),
    g.n === 2 ? Math.max(0, g.limits[to] - b.delta) : Infinity,
  )
  a.delta -= amount
  b.delta += amount
}
function finish(g, w, why, fixed) {
  g.phase = 'end'
  g.winner = w
  g.log.push(why)
  if (w < 0) return g
  const p = g.players[w],
    s = score(p)
  g.players.forEach((q, i) => {
    if (i === w) return
    const t = score(q),
      tags = []
    if (!fixed) {
      if (mission(g)?.met(s)) tags.push('미션')
      if (p.shake) tags.push(...Array(p.shake).fill('흔들기·폭탄'))
      if (s.a >= 7) tags.push('멍따')
      if (s.pi >= 10 && t.pi <= (g.n === 2 ? 7 : 5)) tags.push('피박')
      if (s.b >= 3 && !t.b) tags.push('광박')
      if (g.n === 2 && g.lastGo === i) tags.push('독박')
      for (let j = 2; j < p.go; j++) tags.push('다중 고')
    }
    if (g.carry) tags.push('나가리')
    const payer = g.n === 3 && g.lastGo >= 0 && g.lastGo !== w ? g.lastGo : i
    const base = fixed || s.points + p.go
    g.log.push(
      payer +
        1 +
        '번 부담 ' +
        base +
        '점 × ' +
        2 ** tags.length +
        ' ' +
        tags.join(' ') +
        (payer !== i ? ' 고박' : ''),
    )
    pay(g, payer, w, base * 2 ** tags.length)
  })
  return g
}
export function choices(g) {
  const p = g.players[g.turn]
  if (g.phase === 'lead')
    return g.draw.flatMap((_, i) => (g.picks.includes(i) ? [] : ['draw' + i]))
  if (g.phase === 'end') return []
  if (g.phase === 'go') return ['go', 'stop']
  if (g.phase === 'cup') return ['animal', 'pi']
  if (g.phase === 'four') return ['win', 'hold']
  if (g.phase === 'pick') return matches(g, g.flip).map(String)
  const out = []
  for (const c of new Set(p.hand)) {
    if (!month(c)) {
      out.push(String(c))
      continue
    }
    const m = matches(g, c),
      h = same(p, c)
    const slots =
      m.length === 2
        ? m
        : m.length
          ? [m[0]]
          : g.board.flatMap((v, i) => (v.length ? [] : [i]))
    for (const i of slots) {
      out.push(c + ':' + i)
      if (!m.length && h.length >= 3 && !p.shown?.includes(month(c)))
        out.push(c + ':' + i + ':shake')
    }
    if (
      (h.length === 3 && m.length === 1) ||
      (g.n === 2 && h.length === 2 && m.length === 2)
    )
      out.push(c + ':' + m[0] + ':bomb')
  }
  return out
}
function steal(g, count) {
  const p = g.players[g.turn]
  for (const q of g.players)
    if (q !== p)
      for (let i = 0; i < count; i++) {
        const c = q.won
          .filter((c) => kind(c, q) === '3')
          .sort((a, b) => value(a) - value(b))[0]
        if (c == null) break
        remove(q.won, c)
        p.won.push(c)
        if (c === 32) p.cup = true
        g.log.push('피 가져오기')
      }
}
function next(g) {
  if (g.players.every((p) => !p.hand.length))
    return finish(g, -1, '나가리 · 다음 판 2배')
  do g.turn = (g.turn + 1) % g.n
  while (!g.players[g.turn].hand.length)
  g.phase = 'play'
}
function check(g) {
  const p = g.players[g.turn],
    s = score(p).points
  if (p.bust >= 3) return finish(g, g.turn, '3뻑', 7)
  if (p.won.includes(32) && p.cup == null) {
    g.phase = 'cup'
    return
  }
  if (s >= (g.n === 2 ? 7 : 3) && s > p.last) {
    if (!p.hand.length) return finish(g, g.turn, '마지막 패')
    g.phase = 'go'
    return
  }
  next(g)
}
function resolve(g, target) {
  const p = g.players[g.turn],
    { card: c, slot: i, before, bomb, bonus } = g.pending,
    d = g.flip
  const last = !p.hand.length,
    identical = c >= 0 && month(c) === month(d)
  let take = [],
    tax = 0
  const scoop = (j) => {
    const pile = g.board[j],
      owner = g.owners[j]
    if (owner != null) {
      tax += owner === g.turn ? 2 : 1
      g.log.push(owner === g.turn ? '자뻑 회수' : '뻑 회수')
      delete g.owners[j]
    }
    take.push(...pile)
    g.board[j] = []
  }
  const award = (n) =>
    g.players.forEach((_, j) => {
      if (j !== g.turn) pay(g, j, g.turn, n)
    })
  const hit = matches(g, d).length > 0
  if (identical && before === 1 && !last) {
    g.board[i].push(d, ...bonus)
    g.owners[i] = g.turn
    p.bust++
    if (p.turns === p.bust) {
      award(7 * p.bust)
      g.log.push('첫 수부터 ' + p.bust + '뻑 · ' + 7 * p.bust + '점')
    }
    g.log.push('뻑')
    target = i
  } else {
    if (before) {
      if (bomb || before >= 3 || identical) matches(g, c).forEach(scoop)
      else scoop(i)
    }
    if (identical) {
      target = i
      if (!before) {
        scoop(i)
        if (!last) {
          tax++
          g.log.push('쪽')
        }
      }
      if (before === 2) {
        tax++
        g.log.push('따닥')
        if (p.turns === 1) award(7)
      }
      take.push(d)
    } else {
      const m = matches(g, d)
      if (m.length) {
        target = m.length === 2 ? target : m[0]
        ;(m.length === 2 ? [target] : m).forEach(scoop)
        take.push(d)
      } else {
        target = g.board.findIndex((v, j) => !v.length && j !== i)
        g.board[target].push(d)
      }
    }
    take.push(...bonus)
    if (bomb) tax++
    if (!last && g.board.every((v) => !v.length)) {
      tax++
      g.log.push('판쓸이')
    }
    p.won.push(...take)
    steal(g, tax + (g.n === 2 ? bonus.length : 0))
  }
  g.events.push({
    c: d,
    i: target,
    from: 'deck',
    sound: identical && before === 1 && !last ? 'bust' : hit ? 'flip' : 'miss',
  })
  if (take.length) g.events.push({ take, seat: g.turn })
  delete g.pending
  delete g.flip
  check(g)
}
export function play(state, action) {
  if (!choices(state).includes(action)) throw Error('선택할 수 없는 패입니다')
  const g = structuredClone(state),
    p = g.players[g.turn]
  g.events = []
  if (g.phase === 'lead') {
    g.picks.push(+action.slice(4))
    if (g.picks.length < g.n) {
      g.turn++
      return g
    }
    const months = g.picks.map((i) => month(g.draw[i])),
      lead = months.indexOf(Math.max(...months))
    const fresh = start(g.seed, g.n, g.stake, lead, false, g.limits)
    fresh.level = g.level
    fresh.roundId = g.roundId
    fresh.log.unshift(
      months.map((m, i) => i + 1 + '번 ' + m + '월').join(' / ') +
        ' · ' +
        (lead + 1) +
        '번 선',
    )
    return fresh
  }
  if (g.phase === 'go') {
    if (action === 'stop') return finish(g, g.turn, '스톱')
    p.last = score(p).points
    p.go++
    g.lastGo = g.turn
    g.log.push(p.go + '고')
    next(g)
    return g
  }
  if (g.phase === 'cup') {
    p.cup = action === 'pi'
    check(g)
    return g
  }
  if (g.phase === 'four') {
    if (action === 'win') finish(g, g.turn, '총통', 10)
    else g.phase = 'play'
    return g
  }
  if (g.phase === 'pick') {
    resolve(g, +action)
    return g
  }
  const [a, b, flag] = action.split(':'),
    c = +a,
    i = +b
  g.log = []
  remove(p.hand, c)
  if (c >= 48) {
    p.won.push(c)
    g.log.push('보너스')
    if (g.n === 2) steal(g, 1)
    const d = g.deck.pop()
    p.hand.push(d)
    if (month(d) && same(p, d).length === 4) {
      if (g.n === 2) g.phase = 'four'
      else finish(g, g.turn, '총통', 10)
    }
    return g
  }
  p.turns++
  const before = c < 0 ? 0 : matches(g, c).length,
    bomb = flag === 'bomb'
  if (c >= 0) {
    const cards = bomb ? [c, ...same(p, c)] : [c]
    for (const x of cards.slice(1)) {
      remove(p.hand, x)
      p.hand.push(-1)
    }
    if (flag === 'shake' || cards.length === 3) {
      p.shake++
      ;(p.shown ??= []).push(month(c))
      g.log.push(flag === 'shake' ? month(c) + '월 흔들기' : '폭탄')
    }
    if (cards.length === 2) g.log.push('수류탄')
    g.board[i].push(...cards)
    g.events.push({
      c,
      i,
      from: 'hand',
      seat: g.turn,
      sound: bomb ? 'bomb' : before ? 'pair' : 'miss',
    })
  }
  const bonus = []
  while (g.deck.at(-1) >= 48) bonus.push(g.deck.pop())
  g.pending = { card: c, slot: i, before, bomb, bonus }
  g.flip = g.deck.pop()
  if (!Number.isInteger(g.flip)) throw Error('덱 오류')
  if (month(c) !== month(g.flip) && matches(g, g.flip).length === 2)
    g.phase = 'pick'
  else resolve(g)
  return g
}
export function ai(g, level = 'Medium', random = Math.random) {
  const options = choices(g),
    p = g.players[g.turn],
    hard = level === 'Hard'||level==='Hell'
  if (g.phase === 'lead') return options[Math.floor(random() * options.length)]
  if(g.phase==='go'&&level==='Hell'){
    // A secured win takes priority. Only chase a bonus with a safe lead,
    // several remaining turns and more than one visible scoring capture.
    const threat=g.players.some(q=>q!==p&&score(q).points>=(g.n===2?4:1));
    const exposed=g.players.some(q=>q!==p&&q.go>0);
    if(threat||exposed||p.go||p.hand.length<4||g.n!==2)return 'stop'
    const ahead=new Set(p.hand.filter(c=>month(c)&&matches(g,c).some(i=>
      score({...p,won:p.won.concat(c,g.board[i])}).points>score(p).points)).map(month))
    return ahead.size>=3?'go':'stop'
  }
  if (g.phase==='go'&&level==='Hard')return 'stop'
  if (g.phase === 'go')
    return hard &&
      p.hand.length > 2 &&
      p.go < 2 &&
      g.players.every((q) => q === p || score(q).points < (g.n === 2 ? 5 : 2))
      ? 'go'
      : 'stop'
  if (g.phase === 'cup')
    return score({ ...p, cup: true }).points >=
      score({ ...p, cup: false }).points
      ? 'pi'
      : 'animal'
  if (g.phase === 'four') return 'win'
  const weight = (c) =>
    [6, 3, 2, 1][+kind(c, p)] +
    (value(c) - 1) * 3 +
    (hard
      ? Object.values(sets)
          .filter((s) => s.includes(c))
          .flat()
          .filter((x) => p.won.includes(x)).length * 4
      : 0)
  const known=level==='Hell'?[...p.hand,...g.board.flat(),...g.players.flatMap(q=>q.won)]:[]
  const rank = (a) => {
    if (g.phase === 'pick'){
      const pile=g.board[+a];
      if(level!=='Hell')return weight(pile[0]);
      const gain=q=>score({...q,won:q.won.concat(pile)}).points-score(q).points;
      return weight(pile[0])+6*gain(p)+3*Math.max(0,...g.players.filter(q=>q!==p).map(gain));
    }
    const [c, i, f] = a.split(':')
    if (+c >= 48 || f === 'bomb') return 40
    if (+c < 0) return 0
    if(level==='Hell'&&!g.board[i].length){
      // Prefer a dead month to leaving an opponent a live pair or a scoring set.
      const left=4-known.filter(k=>month(k)===month(+c)).length
      const danger=Math.max(...g.players.filter(q=>q!==p).map(q=>
        score({...q,won:q.won.concat(+c)}).points-score(q).points))
      return -weight(+c)-left*(1+danger*3)+(f==='shake'?.2:0)
    }
    if(level==='Hell'&&g.board[i].length){
      // Public scoring swing and denial. Never include an opponent's hand.
      const take=[+c,...g.board[i]];
      const margin=(q,cards)=>score({...q,won:q.won.concat(cards)}).points-score(q).points;
      const swing=margin(p,take);
      const deny=Math.max(...g.players.filter(q=>q!==p).map(q=>margin(q,g.board[i])));
      const pi=take.reduce((s,k)=>s+(kind(k,p)==='3'?value(k):0),0);
      const finish=score(p).points+swing>=(g.n===2?7:3)&&score(p).points+swing>p.last;
      const scarce=take.reduce((s,k)=>s+Object.values(sets).filter(set=>set.includes(k)&&g.players.some(q=>q!==p&&set.filter(z=>q.won.includes(z)).length===2)).length,0);
      // Prioritize contested months. A pair with all four cards visible
      // can usually wait. A stack also steals loose pi from each rival.
      const live=4-known.filter(k=>month(k)===month(+c)).length
      const stack=g.board[i].length>=3?8:0
      return weight(+c)+weight(g.board[i][0])+stack+live*(g.n===2?2:1)+pi*(g.n===2?4:2.4)+7*swing+6*deny+8*scarce+(finish?45:0);
    }
    if(level==='Hard'&&g.board[i].length){
      const taken=p.won.concat(+c,...g.board[i])
      return weight(+c)+weight(g.board[i][0])+5*(score({...p,won:taken}).points-score(p).points)+g.board[i].length
    }
    return g.board[i].length
      ? weight(+c) + weight(g.board[i][0]) + g.board[i].length
      : f === 'shake'
        ? 1
        : -weight(+c)
  }
  if(level==='Hell'){
    // Rank a placement once per card (all empty locations are equivalent).
    const seen=new Set()
    let best,high=-Infinity
    for(const a of options){
      const [card,slot,flag]=a.split(':')
      const key=slot!=null&&!g.board[slot]?.length?card+'-'+flag:a
      if(seen.has(key))continue
      seen.add(key)
      const v=rank(a)
      if(v>high){best=a;high=v}
    }
    return best
  }
  const unique = options.filter(
    (a, i) =>
      !a.includes(':') ||
      rank(a) > 0 ||
      options.findIndex((b) => b.split(':')[0] === a.split(':')[0]) === i,
  )
  return level === 'Easy'
    ? unique[Math.floor(random() * unique.length)]
    : unique.sort((a, b) => rank(b) - rank(a))[0]
}

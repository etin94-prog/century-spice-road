import assert from 'node:assert/strict'
import {
  drawLead,
  start,
  play,
  choices,
  ai,
  score,
  month,
} from '../dist/gostop-engine.mjs'
import {
  roomId,
  session,
  required,
  advance,
  automatic,
} from '../dist/gostop-room.mjs'
import { air } from '../dist/gostop-sound.mjs'
import { strike } from '../dist/rh-sound.mjs'
const points = (won) => score({ won }).points
assert.equal(points([0, 8, 40]), 2)
assert.equal(points([0, 8, 28, 40, 44]), 15)
assert.equal(points([4, 12, 29]), 5)
assert.equal(points([1, 5, 9]), 3)
assert.equal(points([21, 33, 37]), 3)
assert.equal(points([13, 17, 25]), 3)
assert.equal(points([43, 45, 48, 49, 3]), 1)
assert.equal(month(44), 11)
assert.equal(month(40), 12)
const fixture = (hand, board, flip) => {
  const g = start(1)
  g.phase = 'play'
  g.players[0].hand = hand
  g.deck = [flip]
  g.board = g.board.map((_, i) => board[i] || [])
  return g
}
let g = play(fixture([0, 5], [[1], [], [20]], 2), '0:0')
assert.deepEqual(g.board[0], [1, 0, 2])
assert.equal(g.owners[0], 0)
assert.equal(g.players[0].delta, 7)
g = play(fixture([0, 5], [[1], [2], [20]], 3), '0:1')
assert(g.log.includes('따닥'))
assert.deepEqual(g.board[2], [20])
g = play(fixture([0, 5], [[], [20]], 1), '0:4')
assert(g.log.includes('쪽'))
assert.deepEqual(g.board[1], [20])
g = play(fixture([0, 1, 2, 5], [[3], [20]], 8), '0:0:bomb')
assert.equal(g.players[0].shake, 1)
assert.deepEqual(g.players[0].hand, [5, -1, -1])
g = play(fixture([0, 5], [[8], [9]], 10), '0:4')
assert.equal(g.phase, 'pick')
g = play(g, '1')
assert.deepEqual(g.board[0], [8])
assert.deepEqual(g.board[4], [0])
let rng = 21
const random = () =>
  (rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0) / 4294967296
const seen = new Set()
for (let seed = 0; seed < 1200; seed++) {
  const n = 2 + (seed % 2)
  let g = drawLead(seed, n, 5, Array(n).fill(1000)),
    steps = 0
  while (g.phase !== 'end') {
    assert(++steps < 120)
    const opts = choices(g),
      a =
        seed % 4 === 0
          ? opts[Math.floor(random() * opts.length)]
          : ai(g, ['Easy', 'Medium', 'Hard'][seed % 3], random)
    const old = g
    g = play(g, a)
    seen.add(g.phase)
    if (old.phase === 'lead') continue
    for (const [i, v] of old.board.entries())
      for (const c of v)
        if (g.board.flat().includes(c))
          assert(g.board[i].includes(c), 'moved ' + c)
    const all = [
      ...g.deck,
      ...g.board.flat(),
      ...g.players.flatMap((p) => [...p.hand, ...p.won]),
      ...(g.pending ? [g.flip, ...g.pending.bonus] : []),
    ].filter((c) => c >= 0)
    assert.equal(all.length, 48 + n)
    assert.equal(new Set(all).size, all.length)
    assert.equal(
      g.players.reduce((n, p) => n + p.delta, 0),
      0,
    )
    assert(g.players.every((p) => p.delta >= -1000))
  }
}
for (const n of [2, 3]) {
  const id = roomId(n, 5, 'Hard'),
    s = session(id, 77, 2),
    copy = session(id, 77, 2)
  while (s.round < 4) {
    assert(s.k < 900)
    const action =
      automatic(s) ??
      (required(s) === 'ready' ? '1000' : ai(s.game, 'Medium', random))
    advance(s, action)
    advance(copy, action)
    assert.deepEqual(s, copy)
  }
}
for (const rate of [44100, 48000]) {
  const peak = (a) => Math.max(...a.map(Math.abs))
  assert(peak(air(rate, random)) > 0.05)
  assert(peak(strike('pair', 1, random, rate)) > 0.5)
}
console.log(
  '1200 games, fixed slots, conservation, scoring, room replay and audio passed',
  seen,
)

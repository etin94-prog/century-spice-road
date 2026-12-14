// Formerly repeated captures kept the final battle open beyond turn 400.
import assert from 'node:assert/strict'
import {play} from './gambonanza-p3.mjs'
const r=play(10,'interest')
console.log(r.phase,r.game,r.actions,r.m.longGames)
assert.equal(r.game,25)
assert.ok(['lost','clear'].includes(r.phase))
assert.ok(r.m.longGames>=1)
assert.equal(r.m.captureMismatch,0)

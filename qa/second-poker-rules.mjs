import assert from 'node:assert/strict';
import {pokerValue} from '../dist/second-poker-duels.js';
import {newGame,legal,move,cardScene} from '../dist/second-engine.js';

const score=cards=>pokerValue(cards).score;
const samples=[
 [0,3,6,9,25], [0,13,6,9,25], [0,13,6,19,25],
 [0,13,26,9,25], [0,14,28,42,4], [0,3,6,9,12],
 [0,13,26,9,22], [0,13,26,39,25], [0,1,2,3,4]
];
for(let i=1;i<samples.length;i++)assert(score(samples[i])>score(samples[i-1]));
assert(score([12,13,27,41,3])<score(samples[4]),'ace-low straight');
assert.equal(score([0,1,2,3,4]),score([13,14,15,16,17]));
assert(score([0,13,6,9,25])>score([0,13,6,8,25]));

const play=(s,key)=>{const m=legal(s).find(m=>m.key===key);assert.ok(m,key);move(s,m);};
const memory=newGame(5);
assert.equal(new Set([...memory.memory.board,...memory.memory.common]).size,19);
play(memory,'hide');assert.equal(cardScene(memory).filter(c=>c.value==='?').length,16);
const [a,b]=memory.memory.ai;
play(memory,'c'+a);assert(!legal(memory).some(m=>m.key==='c'+a));play(memory,'c'+b);
assert.deepEqual(memory.score,[10,10]);

const eq=newGame(6);
eq.equation.cards=[9,2,4,8];eq.equation.ai=[0,12,24,36];
eq.equation.declaration='low';eq.equation.best.low.tokens=['0','+','1','−','2','÷','3'];
play(eq,'swing');
for(const key of ['c0','+','c1','−','c2','÷','c3','submit'])play(eq,key);
for(const key of ['c0','+','c1','−','c2','÷','c3'])play(eq,key);
assert(!legal(eq).some(m=>m.key==='submit'));play(eq,'clear');
for(const key of ['c0','−','c3','+','c1','÷','c2','submit'])play(eq,key);
assert.match(eq.note,/10\.5/);assert.match(eq.note,/1\.5/);
console.log('Poker ranks, wheel, kickers, shared positions, distinct swing formulas and precedence passed');
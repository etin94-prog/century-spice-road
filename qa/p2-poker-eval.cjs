'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync(require.resolve('../dist/poker.js'),'utf8');
const mod={exports:{}};
Function('module','require',source.replace('return {start,deal,actions','return {trialScore,start,deal,actions'))(mod,require('node:module').createRequire(require.resolve('../dist/poker.js')));
const {evaluate,trialScore}=mod.exports;
let seed=1874136;
function check(cards){
  const actual=trialScore(cards[5],cards[6],cards);
  assert.equal(actual,evaluate(cards).score,cards.join());
}
for(const cards of [[0,1,2,3,4,20,33],[0,13,26,39,1,14,27],[0,13,26,1,14,27,40],[0,13,1,14,2,15,3],[0,14,28,42,4,18,7]])check(cards);
const deck=Array.from({length:52},(_,i)=>i);
for(let n=0;n<100000;n++){
  for(let i=0;i<7;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=i+Math.floor((52-i)*seed/2**32);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  check(deck.slice(0,7));
}
console.log('Poker trial scores match 100005 showdown evaluations');

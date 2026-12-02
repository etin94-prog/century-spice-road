// Card tables 3-14: seeded deals replay exactly, and the forehead-poker opponent opens the betting by level.
import assert from 'node:assert/strict';
import {newGame,legal,move,instruction} from '../dist/second-engine.js';
import {dailyGames,seedFor,dailyRecord} from '../dist/second-challenge.js';
const play=(s,k)=>{const m=legal(s).find(m=>m.key===String(k));assert.ok(m,s.id+' legal '+k);move(s,m);};
// 1. A daily seed fixes every deal and every reply for a whole match, whatever Math.random does.
for(const id of [3,4,6,7,8,9,10,11,12,13,14]){assert(dailyGames.has(id));const lines=[];
 for(const noise of [.11,.83]){Math.random=()=>noise;const s=newGame(id,seedFor(id,'2026-12-02'),'Hard'),log=[];
  for(let i=0;!s.end&&i<400;i++){const all=legal(s),forward=all.filter(m=>!['undo','clear','swing'].includes(m.key)),opts=forward.length?forward:all;move(s,opts.find(m=>m.key==='submit')||opts[(i*7+id)%opts.length]);log.push(JSON.stringify(s));}
  assert(s.end,'match '+id+' ends');lines.push(log.join('\n'));assert.equal(dailyRecord(s,null),s.score[0]);assert.equal(dailyRecord(s,99),99);}
 assert.equal(lines[0],lines[1],'seeded match '+id);}
assert(!dailyGames.has(5),'the timed memory table stays out of the daily');
// 2. Opening bets: more often on a low card as the level rises, bluffs exist and stay the minority.
const rates={};
for(const level of ['Easy','Medium','Hard','Hell']){let low=0,lowBet=0,high=0,highBet=0,bets=0,seed=77;
 for(let i=0;i<6000;i++){const s=newGame(3,seed=(Math.imul(seed,1664525)+1013904223)>>>0,level),mine=s.cards[0];
  if(s.cpuBet){bets++;assert.match(s.note,/먼저/);assert.match(instruction(s,0),/먼저/);}else assert.equal(s.note,'');
  if(mine<=4){low++;lowBet+=s.cpuBet;}if(mine>=8){high++;highBet+=s.cpuBet;}}
 rates[level]={value:lowBet/low,bluff:highBet/high,all:bets/6000};}
assert(rates.Easy.value<rates.Medium.value&&rates.Medium.value<rates.Hard.value&&rates.Hard.value<rates.Hell.value,'value bets scale with level');
assert(rates.Medium.bluff<rates.Hard.bluff&&rates.Hard.bluff<rates.Hell.bluff,'bluffs scale with level');
for(const level in rates){assert(rates[level].all>.15&&rates[level].all<.6);assert(rates[level].bluff>.02&&rates[level].bluff<rates[level].value);}
// 3. Stakes when the opponent opened: fold 1, call 3, re-raise 4 unless it lets go for 2.
const table=(mine,theirs,bet)=>{const s=newGame(3,5,'Hell');s.cards=[mine,theirs,1,1];s.cpuBet=bet;return s;};
{const s=table(9,2,true);play(s,0);assert.deepEqual(s.score,[9,11]);assert.match(s.note,/포기/);}
{const s=table(9,2,true);play(s,1);assert.deepEqual(s.score,[13,7]);}
{const s=table(2,9,true);play(s,1);assert.deepEqual(s.score,[7,13]);}
{const s=table(2,9,true);play(s,2);assert.deepEqual(s.score,[6,14]);}
{let folds=0;for(let i=0;i<200;i++){const s=table(9,2,true);s.rng=i;play(s,2);assert([12,14].includes(s.score[0]));folds+=s.score[0]===12;}assert(folds>150,'Hell lets a caught bluff go');}
{const s=table(9,2,false);play(s,1);assert.deepEqual(s.score,[12,8]);}
// A table saved before opening bets existed plays with the old stakes.
{const s=table(9,2,false);delete s.cpuBet;delete s.rng;Math.random=()=>.5;play(s,1);assert.deepEqual(s.score,[12,8]);play(s,'next');assert.equal(s.round,2);}
console.log(Object.entries(rates).map(([k,v])=>k+' low-card bet '+v.value.toFixed(2)+' bluff '+v.bluff.toFixed(2)).join(' · '));
console.log('Seeded card matches, daily records and forehead opening bets passed');

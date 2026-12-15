// Japan Shogi Association, https://www.shogi.or.jp/knowledge/shogi/05.php
import assert from 'node:assert/strict';
import {table,storage} from './ww-headless.mjs';
async function drop(own,role,opp=[]){
 const board=Array(81).fill(null);
 board[4]={r:'K',p:1};board[76]={r:'K',p:0};
 for(const [index,r] of own)board[index]={r,p:0};
 for(const [index,r] of opp)board[index]={r,p:1};
 const state={board,hands:[[role],[]],last:null,seen:[],log:[]};
 storage.set('ww-save-v1:17',JSON.stringify({v:1,level:'normal',t:0,duo:true,turn:0,state}));
 const t=await table(17,{duo:true,keep:true});
 const hand=t.buttons('.komadai.mine .koma-hand.koma-'+role)[0];
 assert(hand,'stand shows '+role);
 hand.click();
 return i=>t.ui.cell(i).matches('.target');
}
const pawn=await drop([[56,'P'],[57,'p']],'P');
assert(!pawn(38),'unpromoted pawn prevents same-file drop');
assert(pawn(39),'promoted pawn does not prevent drop');
assert(!pawn(1)&&pawn(10),'no dead pawn');
const lance=await drop([],'L');
assert(!lance(1)&&lance(10),'no dead lance');
const knight=await drop([],'N');
assert(!knight(1)&&!knight(10)&&knight(19),'no dead knight');
// The dropped pawn on 13 is protected by the gold on 22. Occupied escape squares.
const walls=[[3,'L'],[5,'L'],[12,'P'],[14,'P']];
const mate=await drop([[22,'G']],'P',walls);
assert(!mate(13)&&mate(21),'pawn drop mate forbidden');
const check=await drop([],'P',walls);
assert(check(13),'ordinary check with a pawn is allowed');
console.log('shogi: 7 drop tests passed');

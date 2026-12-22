// FIDE 3.8.2.1–2, arbiter manual 2025 p.24.
import {Chess} from '../dist/ww-chess-engine.js';
import assert from 'node:assert/strict';
let count=0;
for(const [rank,color,rights] of [[1,'w','KQ'],[8,'b','kq']]){
 for(const side of [0,1]){
   const last=side?'g':'c',rook=side?'f':'d';
   for(const attack of ['','a','b','c','d','e','f','g','h','blocked','moved']){
     const own='R3K2R',rank1=attack==='blocked'?(side?'R3KB1R':'R2BK2R'):own;
     let other=attack.length===1?'..k.....'.split(''):'2k5';
     if(Array.isArray(other)){
       if(attack==='c')other='.....k..'.split('');
       other[attack.charCodeAt()-97]='r';
       other=other.join('').replace(/\.+/g,m=>m.length)
     }
     const fen=(rank===1?[other,rank1]:[rank1.toLowerCase(),other.toUpperCase()]).join('/8/8/8/8/8/8/')+' '+color+' '+(attack==='moved'?'-':rights)+' - 0 1';
     const pos=new Chess(fen),move=pos.moves({square:'e'+rank,verbose:true}).find(m=>m.to===last+rank);
     const allowed=!attack||(attack.length===1&&!(side?'efg':'edc').includes(attack));
     assert.equal(!!move,allowed,fen+' '+last);
     if(move){pos.move(move);assert.equal(pos.get(rook+rank)?.type,'r')}
     count++
   }
 }
}
console.log(count,'castling checks');

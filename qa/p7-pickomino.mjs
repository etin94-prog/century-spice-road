// P7-1: 픽꼬미노 실패 처리. 타일 없음/있음/돌려놓은 타일이 최고인 경우.
import assert from 'node:assert/strict';
import {state} from '../dist/salon-core.mjs';
import {risk} from '../dist/salon-risk.mjs';
const bust = (setup) => {
  const s = state('worms', 2); risk.worms(s); setup(s);
  s.held = [1, 2, 3, 4, 5, 6]; s.roll = null; // 여섯 눈을 모두 확보 → 남은 2개는 반드시 실패

  risk.worms(s).moves.find(m => m.label === '나머지 굴리기').run();
  return s;
};
let s = bust(s => { s.stacks[s.p] = []; });
assert(!s.grill.includes(36) && s.grill.length === 15, '타일 없음: 최고 36 뒤집힘 ' + s.grill); console.log('ok 타일 없이 실패해도 최고 타일 뒤집기');
s = bust(s => { s.stacks[s.p] = [25]; s.grill = s.grill.filter(x => x !== 25); });
assert(s.grill.includes(25) && !s.grill.includes(36) && s.grill.length === 15, '타일 있음 ' + s.grill); console.log('ok 위 타일 반납 + 최고 타일 뒤집기');
s = bust(s => { s.stacks[s.p] = [36]; s.grill = s.grill.filter(x => x !== 36); });
assert(s.grill.includes(36) && s.grill.length === 16, '반납 타일이 최고 ' + s.grill); console.log('ok 반납 타일이 최고면 뒤집지 않음');
console.log('P7 pickomino 3 checks OK');

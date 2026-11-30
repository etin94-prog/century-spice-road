import {rounds} from './second-cards.js';
import {decorate} from './second-materials.js';
import {newGame,legal,move,computer,faces,isCard,cardScene,puzzleHint,instruction,catalog} from './second-engine.js';
const $=sel=>document.querySelector(sel), id=Number(new URLSearchParams(location.search).get('game')), game=catalog[id-1];
if(!game){location.replace('./#second');}else{
const key='second-table-v1-'+id, solo=id>=33;
let state,history=[],prefix=[],timer=null;
try{const saved=JSON.parse(localStorage.getItem(key));if(saved?.state.id===id){legal(saved.state);state=saved.state;history=saved.history||[];}}catch{}
state??=newGame(id);
const save=()=>{try{localStorage.setItem(key,JSON.stringify({state,history:history.slice(-20)}));}catch{}};
function btn(label,on,cls=''){const el=document.createElement('button');el.type='button';el.textContent=label;el.className=cls;el.onclick=on;return el;}
function block(parent,name,text){const el=document.createElement(name);el.textContent=text;parent.append(el);return el;}
function cue(type){if(typeof cardAudio!=='undefined')cardAudio.cue(type);}
function act(m){if(solo)history.push(structuredClone(state));history=history.slice(-20);move(state,m);prefix=[];save();if(state.end&&typeof cardAudio!=='undefined')cardAudio.result(['성공','승리'].includes(state.end)?'win':state.end==='무승부'?'draw':'loss');else cue(isCard(id)?'slide':'peg');paint();}
function paint(){
 clearTimeout(timer);const s=state,cpu=!solo&&!isCard(id)&&s.turn===1&&!s.end;
 const all=legal(s),matches=all.filter(a=>prefix.every((p,i)=>a.key.split('/')[i]===p));
 const choices=new Map();for(const a of matches){const token=a.key.split('/')[prefix.length];if(!choices.has(token))choices.set(token,a);}
 const area=$('#surface'),controls=$('#moves');area.replaceChildren();controls.replaceChildren();
 $('#stage').textContent=s.end?'대국 결과':cpu?'상대가 생각 중':instruction(s,prefix.length);
 $('#count').textContent=isCard(id)?'라운드 '+s.round+' / '+rounds(id):solo?s.steps+'수':'나 ●　상대 ◆';
 $('#notice').textContent=s.note||'';$('#score').textContent=isCard(id)||id<=2||id===29?'나 '+s.score[0]+'　·　상대 '+s.score[1]:'';
 const hint=solo?puzzleHint(s):'';$('#hint').textContent=[46,48].includes(id)?'':hint;
 function choose(token){if(cpu||s.end)return;const a=choices.get(token);if(!a)return;prefix.push(token);if(prefix.length===a.key.split('/').length)act(a);else{cue('chip');paint();}}
 if(isCard(id)){area.className='cards';for(const c of cardScene(s)){const tile=document.createElement('div');tile.className='playing'+(c.value==='?'?' back':'');block(tile,'small',c.name);block(tile,'strong',c.value);area.append(tile);}}
 else if(s.heaps){area.className='heaps';s.heaps.forEach((h,i)=>{const heap=document.createElement('div');block(heap,'small',(i+1)+'더미 · '+h);block(heap,'strong','●'.repeat(h)||'—');area.append(heap);});}
 else{const pieces=faces(s);area.className=pieces.length?'board g'+id:'instrument';area.style.setProperty('--n',s.n||3);area.style.setProperty('--rows',Math.ceil(pieces.length/(s.n||3))||1);
 pieces.forEach((v,i)=>{const token='c'+i, active=!cpu&&!s.end&&choices.has(token), selected=prefix.includes(token);
 const tile=btn(v.text,()=>choose(token),'cell '+v.cls+(selected?' picked':'')+(active?' legal':''));
 tile.disabled=!active;tile.setAttribute('aria-label',(Math.floor(i/(s.n||3))+1)+'행 '+(i%(s.n||3)+1)+'열 '+(v.text||'빈칸'));if(id===27){tile.style.gridColumn=String((i/9|0)*3+i%3+1);tile.style.gridRow=String((i%9/3|0)+1);}area.append(tile);});
 if(!pieces.length&&hint){block(area,'strong',hint);$('#hint').textContent='';}}
 document.querySelector('.sim-diagram')?.remove();decorate(s,area);
 if(!cpu&&!s.end)for(const [token,m] of choices){if(/^c\d+$/.test(token))continue;controls.append(btn(m.key.includes('/')?token:m.label,()=>choose(token)));}
 if(prefix.length)controls.append(btn('선택 취소',()=>{prefix=[];paint();},'quiet'));
 if(s.end){block(controls,'strong',s.end);controls.append(btn('다시 플레이',restart));}
 $('#undo').hidden=!solo||!history.length;$('#surface').setAttribute('aria-label',game.name+' 게임판');
 if(cpu){timer=setTimeout(()=>{if(!document.hidden){const m=computer(state,all);if(m)act(m);}},480);}
}
function restart(){state=newGame(id);history=[];prefix=[];save();paint();}
$('#undo').onclick=()=>{if(history.length){state=history.pop();prefix=[];save();paint();}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint();else clearTimeout(timer);});
document.title=game.name+' · Second 51 Worldwide Games';$('#name').textContent=String(id).padStart(2,'0')+' · '+game.name;
$('#type').textContent=game.group+'　/　'+(solo?'솔로':'AI 대전');$('#helpTitle').textContent=game.name;$('#ruleText').textContent=game.rule;
$('#origin').textContent=id<=2?'데블스 플랜 시즌 '+(id+1)+' · 1대1 결승 규칙':id<=9||id===11||id===13||id===43?'심리·추리 서바이벌에서 착안한 모바일 변형':'모바일 테이블 규칙';
const source=id<=2?(id===1?'https://www.puzzlthink.com/ko/survival-games/devils-plan-2/wallgo':'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/wallgo-2'):id===4||id===9||id===43?'https://www.youtube.com/watch?v=uU-m1XivK44':id===5?'https://www.netflix.com/title/81653386':null;
const reference=({6:'https://www.netflix.com/tudum/articles/the-devils-plan-release-date-news',11:'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/auction-bingo',13:'https://www.puzzlthink.com/ko/survival-games/devils-plan-3/heavy-13'})[id]||source;
if(reference){const a=document.createElement('a');a.href=reference;a.target='_blank';a.rel='noopener';a.textContent=id<=2?'대조한 방송 규칙':'참고한 방송';$('#origin').append(' · ',a);}
$('#rules').onclick=()=>$('#help').showModal();$('#reset').onclick=()=>$('#confirm').showModal();$('#yes').onclick=()=>{$('#confirm').close();restart();};paint();
}
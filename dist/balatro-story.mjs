// The story frame for an ordinary run: eight floors of the House's casino,
// one boss on each, and the House itself waiting at ante 8. Lines are shown
// one at a time in the guide bubble; each scene plays once per run.
export const chapters=[
 null,
 ['1장','입구의 홀'],
 ['2장','녹색 펠트 회랑'],
 ['3장','거울 바'],
 ['4장','시계탑 룰렛'],
 ['5장','가라앉은 금고'],
 ['6장','별빛 전망대'],
 ['7장','붉은 커튼 무대'],
 ['종장','하우스의 테이블']
]
export const chapterName=a=>chapters[a]?chapters[a].join(' · '):'엔드리스'

export const intro=[
 ['jimbo','쉿, 여기야. 끝없는 카지노 「하우스」의 문 앞이야.'],
 ['jimbo','이곳 주인 하우스는 조커들의 웃음을 칩으로 바꿔 금고에 가둬 버렸어. 아직 자유로운 조커는 나 하나뿐이지.'],
 ['jimbo','카지노는 여덟 층이야. 층마다 보스가 문을 지키고, 맨 꼭대기 테이블에 하우스가 앉아 있어.'],
 ['jimbo','점수로 문을 열자! 위쪽 여정 표시의 ♛까지 가면 갇힌 친구들을 되찾을 수 있어.']
]

export const openers={
 2:'첫 층을 넘었어! 펠트 냄새가 나는 회랑이야. 여기 딜러들은 목표 점수를 조금씩 올려 와.',
 3:'거울이 가득한 바야. 같은 수만 반복하면 금방 읽혀. 상점에서 덱을 다듬을 때야.',
 4:'벌써 절반이야! 시계 소리 들려? 여기서부터 목표 점수가 확 뛰어. 배수를 곱하는 조커를 찾아 둬.',
 5:'물에 잠긴 금고야… 저 아래에서 친구들 웃음소리가 들려. 조금만 기다려!',
 6:'행성이 보이는 전망대야. 주력 족보의 레벨을 올려 두면 끝까지 버틸 수 있어.',
 7:'커튼 너머가 마지막 층이야. 하우스가 우리를 지켜보고 있어. 덱을 마지막으로 점검하자.',
 8:'드디어 꼭대기야. 하우스는 다섯 가면 중 하나를 쓰고 나와. 어떤 가면이든 이기면 끝이야!'
}

export const taunts={
 club:'곤봉 패는 내가 다 짓눌러 주지. ♣로는 한 점도 못 낼걸.',
 goad:'가시 돋친 스페이드는 내 거야. ♠는 이번 판에서 쓸모없어.',
 head:'하트? 그런 건 이 테이블에서 뛰지 않아.',
 window:'창밖으로 다이아를 전부 던져 버렸지. ♦는 무효야.',
 hook:'패를 낼 때마다 내 갈고리가 손패 두 장씩 낚아채 간다.',
 psychic:'네 생각은 다 읽혀. 다섯 장을 꽉 채워 내지 않으면 받지 않겠어.',
 house:'첫 손패는 전부 뒤집어 둘게. 보이지 않는 카드로 싸워 봐.',
 wall:'내 벽은 높아. 목표 점수가 네 배지. 카드는 건드리지 않을 테니 넘어 보시지.',
 water:'버리기는 금지야. 받은 패로만 승부해.',
 eye:'같은 족보는 두 번 안 통해. 나는 한 번 본 건 잊지 않거든.',
 mouth:'처음 낸 족보만 받아 줄 거야. 첫 수를 신중하게 골라.',
 needle:'기회는 딱 한 번. 핸드 한 번으로 끝내 봐.',
 plant:'그림 카드? 내 덩굴이 다 감아 버렸어. J·Q·K는 무효야.',
 manacle:'수갑을 하나 채워 주지. 손에 쥘 수 있는 카드가 한 장 줄어.',
 pillar:'이번 앤티에 이미 낸 카드는 기둥에 새겨졌어. 다시는 못 써.',
 tooth:'카드 한 장 낼 때마다 1달러씩 깨물어 갈 거야.',
 flint:'부싯돌로 반을 갈라 주마. 기본 칩과 배수가 절반이야.',
 fish:'패를 내고 나면 새로 받는 카드는 물속처럼 흐릿할걸.',
 wheel:'바퀴가 돌 때마다 일곱 장에 한 장은 뒤집혀.',
 mark:'그림 카드에는 표식을 해 뒀어. 뒷면만 보일 거야.',
 ox:'네가 제일 아끼는 족보를 내면 지갑을 몽땅 털어 가겠어.',
 arm:'내 팔은 무거워. 낸 족보의 레벨을 하나씩 깎아 주지.',
 serpent:'뱀처럼 늘 세 장만 줄게. 많이 버려도 소용없어.',
 violet:'보랏빛 그릇은 바닥이 없지. 목표 점수 여섯 배를 채워 봐라.',
 verdant:'초록 잎이 모든 카드를 덮는다. 조커 하나를 내게 바쳐야 풀리지.',
 crimson:'붉은 심장이 뛸 때마다 네 조커 하나가 잠든다.',
 cerulean:'청록 종이 울리면 그 카드는 반드시 내야 해.',
 amber:'호박 속에 네 조커들을 섞어 굳혀 버리겠다. 순서도 얼굴도 보이지 않게.'
}

export const defeats={
 wall:'벽이… 무너지다니.',violet:'그릇이 넘쳐 버렸군…',needle:'한 방에…?',
 verdant:'잎이 시들어…',crimson:'심장이 멎는다…',cerulean:'종소리가 끊겼어…',amber:'호박이 깨졌다…'
}

const tipFor=k=>['club','goad','head','window'].includes(k)?'그 무늬는 빼고 족보를 만들자. 다른 무늬로 페어나 스트레이트를 노려!':
 ['plant','mark'].includes(k)?'그림 카드 없이도 숫자 카드로 충분해. 돌 카드나 낮은 카드 족보도 좋아!':
 ['wall','violet'].includes(k)?'카드는 그대로 계산돼. 대신 목표가 크니까 배수를 최대로 끌어올리자!':
 k==='needle'?'핸드는 한 번뿐이야. 버리기로 최고 족보를 맞춘 뒤 한 방에 내자!':
 k==='psychic'?'무조건 다섯 장이야. 풀하우스나 플러시처럼 다섯 장 족보를 노려 봐.':
 k==='water'?'버리기가 없으니 처음 손패에서 바로 쓸 족보를 찾아.':
 k==='eye'||k==='mouth'?'족보 선택이 곧 전략이야. 가장 센 족보부터 생각해 보자.':
 k==='verdant'?'조커를 하나 팔면 저주가 풀려. 가장 덜 중요한 조커를 골라 둬.':
 k==='amber'?'조커가 뒤집혀도 효과는 그대로야. 침착하게 가장 센 족보를 내자.':
 '규칙을 기억하고, 손패를 잘 보고 가자!'

// Lines for one scene, or null. who: 'jimbo' | 'boss' | 'house'.
export function scene(key,{ante,boss,bossName,rule}){
 if(key==='intro')return intro
 if(key.startsWith('ch'))return openers[ante]?[['jimbo',chapterName(ante)+' — '+openers[ante]]]:null
 if(key.startsWith('boss')){
  const t=taunts[boss]||'여기는 못 지나간다.'
  if(ante===8)return [
   ['house','여기까지 올라온 조커는 처음이군. 내가 하우스다. 모든 칩은 결국 내게 돌아오지.'],
   ['house','오늘의 가면은 「'+bossName+'」. '+t],
   ['jimbo','금고에 갇힌 친구들을 데리러 왔어! 규칙: '+rule+'.'],
   ['jimbo',tipFor(boss)+' 이번 한 판만 이기면 끝이야!']
  ]
  return [['boss',t],['jimbo','보스 규칙: '+rule+'. '+tipFor(boss)]]
 }
 if(key.startsWith('down')){
  const next=chapters[ante+1]
  return [['boss',defeats[boss]||'크윽… 이번엔 네가 이겼다.'],['jimbo',chapters[ante][0]+' 돌파! '+(next?'다음은 '+next.join(' · ')+'. 상점에서 준비하고 올라가자!':'')]]
 }
 if(key==='won')return [
  ['house','말도 안 돼… 하우스가 지다니.'],
  ['jimbo','금고 문이 열렸어! 들려? 친구들의 웃음소리야!'],
  ['jimbo','고마워. 네 덱이 이 카지노를 이겼어. 더 높이 가고 싶다면 무한 모드로 계속할 수 있어.']
 ]
 if(key==='lost')return [['jimbo','아쉽다… 이번 판은 하우스가 가져갔어. 덱은 다시 섞으면 돼. 한 번 더 올라가 보자!']]
 return null
}

// Which glyph rains and which family a boss belongs to, for its entrance.
export const bossLook={
 club:['♣','suit'],goad:['♠','suit'],head:['♥','suit'],window:['♦','suit'],plant:['✿','face'],mark:['✕','face'],
 house:['?','hide'],fish:['≈','hide'],wheel:['◐','hide'],wall:['▦','size'],violet:['◆','size'],needle:['│','size'],
 tooth:['$','money'],ox:['$','money'],hook:['⌐','hand'],psychic:['5','hand'],water:['≈','hand'],eye:['◉','hand'],mouth:['○','hand'],
 manacle:['⊗','hand'],pillar:['▮','hand'],arm:['↓','hand'],flint:['½','hand'],serpent:['§','hand'],
 verdant:['✿','final'],crimson:['♥','final'],cerulean:['♪','final'],amber:['●','final']
}

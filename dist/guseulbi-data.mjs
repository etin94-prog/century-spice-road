// 구슬비 공방 · 장치와 부적 목록.
// 장치의 훅은 엔진이 넘겨주는 E(낙하 한 번의 도구 모음)만 사용한다.
//   hit(E,g,b,depth)  구슬 b가 장치 g에 부딪혔을 때 (연쇄 발동이면 depth>0)
//   start(E,g) / end(E,g)  낙하 시작 / 종료
//   tick(E,g,dt)  낙하 중 매 물리 단계
//   stage(g)  새 장날이 시작될 때
// g.st는 판이 끝날 때까지 저장되는 상태, g.d는 낙하 한 번 동안만 쓰는 상태다.

export const TAGS={
 metal:{name:'금속',color:'#d9b25f'},
 life:{name:'생물',color:'#8fd67a'},
 fire:{name:'불',color:'#f2875a'},
 water:{name:'물',color:'#6fc3e8'},
 magic:{name:'요술',color:'#c59bf0'}
}

const count=(list,id)=>list.filter(o=>o.id===id).length

export const GADGETS={
 bell:{name:'방울',icon:'🔔',tag:'metal',rare:1,desc:'맞으면 +3냥.',
  hit(E,g,b){E.earn(g,3,b)}},
 spring:{name:'용수철',icon:'🌀',tag:'metal',rare:1,kick:540,desc:'맞으면 +2냥. 구슬을 세게 튕겨 낸다.',
  hit(E,g,b){E.earn(g,2,b)}},
 gear:{name:'톱니바퀴',icon:'⚙️',tag:'metal',rare:1,desc:'맞으면 +2냥. 맞닿은 톱니바퀴 하나당 +3냥.',
  hit(E,g,b){E.earn(g,2+3*count(E.near(g),'gear'),b)}},
 piggy:{name:'돼지 저금통',icon:'🐷',tag:'magic',rare:1,desc:'맞을 때마다 4냥 저축. 낙하가 끝나면 지급하고, 8번 넘게 맞았으면 두 배.',
  hit(E,g){g.d.save=(g.d.save||0)+4},
  end(E,g){if(g.d.save)E.earn(g,g.d.save*(g.d.hits>=8?2:1))},
  badge:g=>g.d.save?String(g.d.save):''},
 candle:{name:'촛불',icon:'🕯️',tag:'fire',rare:1,desc:'맞으면 +1냥. 맞을 때마다 1냥씩 강해진다(최대 +20). 장날이 바뀌면 꺼진다.',
  hit(E,g,b){E.earn(g,1+(g.st.n||0),b);g.st.n=Math.min(20,(g.st.n||0)+1)},
  stage(g){g.st.n=0},
  badge:g=>g.st.n?'+'+g.st.n:''},
 sprout:{name:'새싹',icon:'🌱',tag:'life',rare:1,desc:'맞을수록 자란다. 새싹 +1냥 → 8번째부터 +5냥 → 24번째부터 +14냥.',
  hit(E,g,b){g.st.n=(g.st.n||0)+1;E.earn(g,g.st.n<8?1:g.st.n<24?5:14,b)},
  face:g=>(g.st.n||0)<8?'🌱':g.st.n<24?'🌿':'🌳',
  badge:g=>(g.st.n||0)<24?String(g.st.n||0):''},
 dice:{name:'주사위',icon:'🎲',tag:'magic',rare:1,desc:'맞으면 눈 하나당 2냥(2~12냥).',
  hit(E,g,b){E.earn(g,2*(1+Math.floor(E.rng()*6)),b)}},
 fish:{name:'생선',icon:'🐟',tag:'life',rare:1,desc:'맞으면 +2냥. 고양이 옆에 두면 고양이가 좋아한다.',
  hit(E,g,b){E.earn(g,2,b)}},
 pinwheel:{name:'바람개비',icon:'🎐',tag:'magic',rare:1,fling:true,desc:'맞으면 +2냥. 구슬을 판 가운데 쪽으로 띄워 보낸다.',
  hit(E,g,b){E.earn(g,2,b)}},
 balloon:{name:'풍선',icon:'🎈',tag:'magic',rare:1,desc:'낙하마다 한 번, 터지면서 +20냥. 터진 뒤에는 구슬이 그냥 지나간다.',
  hit(E,g,b){if(!g.d.pop){g.d.pop=1;E.earn(g,20,b)}},
  solid:g=>!g.d.pop},
 blossom:{name:'외딴 꽃',icon:'🌸',tag:'water',rare:1,desc:'맞으면 +2냥. 맞닿은 빈 못 하나당 +2냥.',
  hit(E,g,b){E.earn(g,2+2*E.emptyNear(g),b)}},

 cat:{name:'고양이',icon:'🐱',tag:'life',rare:2,desc:'맞으면 +4냥. 맞닿은 생선 한 마리당 수익 두 배(최대 4마리).',
  hit(E,g,b){E.earn(g,4*2**Math.min(4,count(E.near(g),'fish')),b)}},
 prism:{name:'프리즘',icon:'🔷',tag:'water',rare:2,desc:'맞으면 +1냥, 구슬을 둘로 가른다(낙하마다 3번).',
  hit(E,g,b){E.earn(g,1,b);if(b&&g.d.used<3&&E.split(b))g.d.used++}},
 magnet:{name:'자석',icon:'🧲',tag:'metal',rare:2,pull:true,desc:'맞으면 +3냥. 가까운 구슬을 끌어당긴다.',
  hit(E,g,b){E.earn(g,3,b)}},
 furnace:{name:'화로',icon:'🔥',tag:'fire',rare:2,desc:'맞으면 +1냥. 구슬을 달궈 그 구슬의 배수 +0.5(구슬마다 2번).',
  hit(E,g,b){E.earn(g,1,b);if(b&&b.heat<2){b.heat++;b.mult+=.5}}},
 icicle:{name:'고드름',icon:'❄️',tag:'water',rare:2,desc:'맞으면 +1냥. 구슬에 서리가 껴 다음 6번의 충돌마다 +3냥.',
  hit(E,g,b){E.earn(g,1,b);if(b){b.frost=6;b.frostBy=g.slot;b.vx*=.6;b.vy*=.6}}},
 vault:{name:'금고',icon:'🔒',tag:'metal',rare:2,desc:'12번 맞으면 열리며 +100냥. 그리고 다시 잠긴다.',
  hit(E,g,b){g.st.n=(g.st.n||0)+1;if(g.st.n>=12){g.st.n=0;E.earn(g,100,b)}},
  badge:g=>(g.st.n||0)+'/12'},
 echo:{name:'메아리 수정',icon:'🔮',tag:'magic',rare:2,desc:'맞으면 맞닿은 장치 하나를 골라 대신 울린다.',
  hit(E,g,b,depth){const list=E.near(g).filter(o=>o.id!=='echo');if(list.length)E.fire(list[Math.floor(E.rng()*list.length)],b,depth+1)}},
 whirlwind:{name:'회오리',icon:'🌪️',tag:'magic',rare:2,desc:'맞으면 +3냥. 구슬을 판 꼭대기로 돌려보낸다(낙하마다 2번).',
  hit(E,g,b,depth){E.earn(g,3,b);if(b&&!depth&&g.d.used<2){g.d.used++;E.top(b)}}},
 egg:{name:'알',icon:'🥚',tag:'life',rare:2,desc:'15번 맞으면 병아리가 된다. 병아리는 +5냥, 낙하마다 2번 새 구슬을 낳는다.',
  hit(E,g,b){
   if(!g.st.hatched){g.st.n=(g.st.n||0)+1;E.earn(g,1,b);if(g.st.n>=15)g.st.hatched=1;return}
   E.earn(g,5,b)
   if(g.d.used<2&&E.spawn(g.x,g.y-24,(E.rng()-.5)*200,-180))g.d.used++
  },
  face:g=>g.st.hatched?'🐤':'🥚',
  badge:g=>g.st.hatched?'':(g.st.n||0)+'/15'},
 meteor:{name:'별똥',icon:'☄️',tag:'fire',rare:2,desc:'맞으면 +2냥. 낙하를 시작할 때 구슬 하나가 아무 곳에서나 더 떨어진다.',
  start(E){E.spawn(20+E.rng()*320,14,0,0)},
  hit(E,g,b){E.earn(g,2,b)}},
 lens:{name:'돋보기',icon:'🔍',tag:'fire',rare:2,desc:'맞으면 +1냥. 그 구슬이 다음에 울리는 장치의 수익이 세 배.',
  hit(E,g,b){E.earn(g,1,b);if(b)b.lens=true}},
 whirlpool:{name:'소용돌이',icon:'🌊',tag:'water',rare:2,desc:'구슬을 잠깐 붙잡아 돌린다. 도는 동안 +3냥씩 네 번.',
  hit(E,g,b,depth){if(b&&!depth&&!b.held)E.hold(b,g);else E.earn(g,3,b)}},
 tea:{name:'찻물',icon:'🍵',tag:'water',rare:2,desc:'맞으면 +3냥. 맞닿은 불 장치 하나당 +6냥.',
  hit(E,g,b){E.earn(g,3+6*E.near(g).filter(o=>o.def.tag==='fire').length,b)}},
 clover:{name:'네잎클로버',icon:'🍀',tag:'life',rare:2,desc:'맞으면 +1냥. 맞닿은 장치가 울릴 때마다 +2냥.',
  hit(E,g,b){E.earn(g,1,b)},
  beside(E,g){E.earn(g,2)}},
 cracker:{name:'폭죽',icon:'🧨',tag:'fire',rare:2,desc:'맞으면 +6냥. 낙하마다 2번, 터지면서 맞닿은 장치를 모두 울리고 구슬을 날린다.',
  hit(E,g,b,depth){E.earn(g,6,b);if(g.d.used<2){g.d.used++;E.blast(g,96,420);for(const o of E.near(g))E.fire(o,b,depth+1)}}},
 clock:{name:'괘종시계',icon:'⏰',tag:'metal',rare:2,desc:'맞으면 +1냥. 구슬이 판에 있는 동안 1.5초마다 +4냥.',
  hit(E,g,b){E.earn(g,1,b)},
  tick(E,g,dt){g.d.t=(g.d.t||0)+dt;if(g.d.t>=1.5){g.d.t-=1.5;E.earn(g,4)}}},

 tesla:{name:'번개탑',icon:'⚡',tag:'metal',rare:3,desc:'맞으면 +1냥. 같은 줄의 장치를 모두 울린다(낙하마다 4번).',
  hit(E,g,b,depth){E.earn(g,1,b);if(g.d.used<4){g.d.used++;for(const o of E.row(g))E.fire(o,b,depth+1)}}},
 crown:{name:'왕관',icon:'👑',tag:'magic',rare:3,desc:'맞으면 +1냥. 낙하가 끝나면 그 낙하 수익의 15%를 더 받는다.',
  hit(E,g,b){E.earn(g,1,b)},
  end(E,g){E.earn(g,E.gain()*.15,null,true)}},
 goblin:{name:'도깨비',icon:'👹',tag:'magic',rare:3,desc:'맞으면 +7냥. 넷 중 한 번은 구슬을 하나 더 던진다.',
  hit(E,g,b){E.earn(g,7,b);if(E.rng()<.25)E.spawn(g.x,g.y-24,(E.rng()-.5)*260,-220)}},
 anvil:{name:'모루',icon:'⚒️',tag:'metal',rare:3,forge:true,desc:'맞으면 +1냥. 맞닿은 금속 장치의 수익이 두 배.',
  hit(E,g,b){E.earn(g,1,b)}},
 star:{name:'금별',icon:'⭐',tag:'magic',rare:3,desc:'맞으면 +2냥. 구슬을 금구슬로 바꿔 그 구슬의 배수 두 배(구슬마다 1번).',
  hit(E,g,b){E.earn(g,2,b);if(b&&!b.gold){b.gold=1;b.mult*=2}}}
}

export const RELICS={
 twin:{name:'쌍둥이 구슬',icon:'👯',desc:'낙하마다 구슬이 하나 더 떨어진다.'},
 heavy:{name:'무쇠 구슬',icon:'⚫',desc:'모든 구슬의 배수 +0.5.'},
 feather:{name:'깃털 중력',icon:'🍃',desc:'구슬이 25% 느리게 떨어진다.'},
 pouch:{name:'넉넉한 주머니',icon:'👝',desc:'장날마다 낙하 +1번.'},
 smith:{name:'대장장이의 인장',icon:'🔨',tag:'metal',desc:'금속 장치의 수익 +60%.'},
 shepherd:{name:'목동의 피리',icon:'🎶',tag:'life',desc:'생물 장치의 수익 +60%.'},
 ember:{name:'불씨 부적',icon:'🧧',tag:'fire',desc:'불 장치의 수익 +60%.'},
 tide:{name:'밀물 부적',icon:'🐚',tag:'water',desc:'물 장치의 수익 +60%.'},
 wizard:{name:'요술 부적',icon:'🎩',tag:'magic',desc:'요술 장치의 수익 +60%.'},
 pins:{name:'못 수당',icon:'📌',desc:'빈 못에 맞을 때 1냥 대신 3냥.'},
 finale:{name:'막판 뒤집기',icon:'🎆',desc:'장날의 마지막 낙하는 모든 수익이 두 배.'},
 hello:{name:'첫인사',icon:'🙌',desc:'구슬마다 처음 울린 장치에서 +15냥.'},
 winder:{name:'태엽 감개',icon:'🗝️',desc:'장날을 시작할 때마다 태엽 +2.'},
 jackpot:{name:'대박 구멍',icon:'🕳️',desc:'출구의 보너스가 두 배.'},
 wall:{name:'탄성 벽',icon:'🧱',desc:'구슬이 벽에 튕길 때마다 +2냥.'},
 shelf:{name:'넓은 진열대',icon:'🗄️',desc:'장치를 고를 때 선택지가 4개.'}
}

// 배치 미리보기에서 직접 맞물리는 이웃을 구분한다.
export function linksTo(id,neighbor){
 return id==='gear'&&neighbor==='gear'||
  id==='cat'&&neighbor==='fish'||
  id==='tea'&&GADGETS[neighbor].tag==='fire'||
  id==='anvil'&&GADGETS[neighbor].tag==='metal'||
  id==='clover'||id==='cracker'||id==='echo'&&neighbor!=='echo'
}

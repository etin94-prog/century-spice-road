// Profiles follow the actual shelf order. Dimensions are visual depth in CSS px, and resonance in Hz.
(() => {
const rows=`orb 8 1470 씨앗 마지막 씨앗이 창고에 닿으면 한 번 더 둡니다
ink 1 510 변 세 번째 변은 상대가 상자를 닫을 기회를 줍니다
cube 8 845 주사위 보관할 눈과 다시 굴릴 눈을 나눠 보세요
disc 5 485 돌 상대가 한 수로 네 개를 이을 열부터 살피세요
orb 7 1740 구슬 위치까지 맞은 수와 색만 맞은 수를 구분하세요
disc 4 560 말 세 점을 한 줄로 만들고 상대 말을 제거하세요
hex 4 768 육각돌 같은 색의 양쪽 변을 연결하세요
disc 7 437 체커 잡을 수 있으면 먼저 잡고 연속 점프도 확인하세요
pawn 9 360 동물 토끼는 탈출하고 사냥개는 길을 막습니다
disc 4 690 바둑돌 빈 교차점에서 다섯 돌을 이을 길을 살피세요
tile 6 870 도미노 양끝과 눈이 같은 쪽을 먼저 확인하세요
orb 8 1450 구슬 여러 번 뛰려면 착지점 너머의 빈칸도 살피세요
pawn 10 741 경주말 이동한 뒤 상대 주사위가 닿는 자리인지 확인하세요
disc 6 516 스톤 두 눈의 순서를 바꾸면 중간 기착지도 달라집니다
disc 4 575 양면돌 직선으로 사이에 낀 상대 돌이 모두 뒤집힙니다
pawn 10 415 체스말 체크 상태에서는 먼저 왕을 안전하게 두세요
wedge 6 392 장기말 잡은 말은 내 차례에 다시 놓을 수 있습니다
wedge 5 502 소형말 같은 국면이 반복되는지 주의하세요
card 2 320 꽃패 같은 달의 바닥패를 확인하고 계속할지 결정하세요
tile 7 927 마작패 버린 패에 대기패가 있는지 확인하세요
card 2 303 액션패 다음 사람에게 넘어가는 효과를 확인하세요
card 2 273 묶음패 내기 전에 선택한 장수와 순위를 맞추세요
card 1 292 숫자패 같은 무늬의 양끝에서 한 단계만 이어집니다
card 1 370 속도패 중앙 두 장 중 한 단계 차이인 곳을 찾으세요
card 3 325 기억패 방금 뒤집은 두 장의 위치를 기억하세요
card 2 253 승부패 동점이면 이어지는 승부의 결과를 살피세요
card 2 334 순서패 새로 공개된 숫자가 가리키는 자리를 확인하세요
card 1 312 무늬패 가장 최근에 공개한 무늬를 기억하세요
orb 6 295 골프공 바람 방향과 남은 거리를 보고 힘을 조절하세요
orb 8 650 수구 첫 충돌에서 두 공의 중심을 잇는 선을 보세요
orb 12 154 볼링공 회전 방향을 바꿔 남은 핀을 노리세요
ink 3 343 다트 남은 점수와 배수 구역을 함께 확인하세요
disc 5 538 스트라이커 퀸을 넣은 뒤 커버가 필요한지 확인하세요
orb 5 238 테니스공 상대가 비운 쪽으로 공을 보내세요
orb 6 277 축구공 공이 닿기 전에 움직일 줄을 정하세요
disc 8 635 스톤 하우스 중심과의 거리를 비교하세요
pad 6 177 글러브 가드를 풀고 반격할 순간을 기다리세요
orb 7 327 야구공 타격 위치에 공이 도달할 때를 맞춰 보세요
disc 4 812 퍽 퍽 중심과 말렛이 닿는 방향을 보세요
pad 6 255 레이서 급커브에 들어가기 전에 속도를 낮추세요
orb 5 463 찌 찌의 움직임과 장력 변화를 함께 보세요
pad 6 231 차체 내 표식과 상대 표식을 먼저 구분하세요
pad 7 207 팀표식 나와 같은 팀의 색을 확인하세요
disc 4 608 표적 남은 기회와 연속 성공 수를 확인하세요
orb 8 1590 구슬 떨어질 열을 정하고 색 순서를 맞추세요
tile 5 419 길조각 출발점부터 이어지지 않는 길을 찾으세요
tile 7 970 짝패 위가 비고 양옆 중 한쪽이 열려야 합니다
card 2 261 열패 더미가 반복되면 다른 열로 옮길 패를 찾으세요
card 2 284 묶음패 빈 열을 채운 뒤 새 패를 받으세요
disc 4 724 바둑돌 양쪽 모두 통과하면 사석을 확인합니다
key 7 440 건반 도·미·솔 순서로 박자를 따라 치세요
pawn 8 425 벽돌 벽을 세우면 어느 영역이 끊기는지 살펴보세요
pawn 9 451 돌파말 벽을 넘을 기회와 남은 길을 비교하세요
card 2 280 베팅패 앞에 쌓인 판돈과 추가 부담을 비교하세요
card 3 285 양면패 뒤집으면 상대에게 보이는 면이 바뀝니다
card 2 332 기억패 뒤집히기 전에 순서와 문양을 기억하세요
card 2 306 수식패 선택한 숫자와 연산 순서를 확인하세요
card 1 298 예측패 높은 쪽과 낮은 쪽에 남은 수를 비교하세요
card 2 320 교체패 남길 카드와 바꿀 카드를 구분하세요
tile 5 885 흑백패 이번에 쓴 숫자는 손에서 빠집니다
card 2 270 입찰패 보상과 남은 입찰 숫자를 함께 보세요
disc 4 1060 빙고칩 한 칸으로 두 줄을 이을 자리를 찾으세요
card 2 268 현상금패 이번 상금과 이월액을 함께 확인하세요
tile 6 721 무게패 추가 배치가 비율에 미치는 영향을 보세요
card 2 255 경매패 얻는 점수인지 잃는 점수인지 먼저 보세요
orb 7 1310 유리돌 더미에서 가져갈 양을 고르고 확정하세요
orb 7 1320 마지막돌 마지막 돌을 가져가면 집니다
orb 7 1380 쌍구슬 양쪽을 고르면 같은 수만큼 사라집니다
tile 4 391 초콜릿 독이 든 마지막 칸은 상대에게 남기세요
pawn 7 488 핀 한 개 또는 붙은 두 개를 고르세요
pawn 6 492 쌍핀 두 핀이 사라진 뒤 남을 구간을 살피세요
tile 6 932 세로패 자신의 방향으로 빈 두 칸이 필요합니다
tile 5 946 가로패 첫 칸 옆의 빈 곳을 고르세요
disc 4 651 색돌 상대 색과 맞닿은 칸에는 놓을 수 없습니다
disc 4 694 인접돌 같은 색과 맞닿은 칸에는 놓을 수 없습니다
tile 4 410 역전패 세 개를 이은 사람이 집니다
tile 5 461 기호패 다섯 개를 잇는 쪽인지 막는 쪽인지 확인하세요
tile 4 413 삼목패 줄이 완성된 작은 판은 더 쓸 수 없습니다
tile 3 462 일렬패 양쪽 두 칸까지 확인하세요
tile 4 459 글자패 새 SOS가 만들어지면 한 번 더 둡니다
ink 2 570 연결선 같은 색 삼각형을 닫지 않도록 하세요
pawn 9 423 보병 직진은 이동이고 대각선은 잡기입니다
pawn 9 441 여왕말 이동 후 자신이 나갈 길도 남기세요
pawn 10 434 기사말 다음 칸에서 갈 곳이 적은 쪽을 살피세요
orb 8 1490 유리핀 뛰어넘는 구슬이 사라집니다
tile 6 1020 숫자판 빈칸에 맞닿은 숫자를 밀어 보세요
disc 6 398 원반 큰 원반은 작은 원반 위에 놓을 수 없습니다
pawn 8 507 개구리 앞칸과 한 마리 너머의 빈자리를 살피세요
orb 8 596 물통 옮길 때 한쪽이 비거나 가득 찰 때까지 붓습니다
tile 5 518 나룻배 농부 없이 남는 쪽의 염소를 살피세요
pad 5 1200 스위치 누른 칸과 상하좌우가 함께 반전됩니다
hex 4 1510 물감 왼쪽 위에서 이어지는 영역을 늘리세요
orb 7 1620 색구슬 연결된 묶음이 사라지면 위의 구슬이 내려옵니다
tile 4 955 단서패 세 기호의 속성은 모두 같거나 모두 달라야 합니다
pad 5 805 리듬키 불이 들어온 순서대로 누르세요
tile 3 976 후보패 같은 행과 열에서 이미 쓴 숫자를 지우세요
ink 2 540 연필 숫자는 채워진 칸이 이어진 길이입니다
disc 6 1120 추 양쪽 접시의 무게를 비교하세요
pawn 10 420 건물 앞 건물보다 낮으면 뒤에서 보이지 않습니다
tile 5 1010 마방패 각 행과 열의 합을 확인하세요
tile 5 987 계산패 묶인 영역의 목표와 연산을 함께 보세요
tile 4 919 연산패 중간 결과를 다시 사용해 목표에 맞추세요
tile 7 1080 유약타일 무늬줄의 빈칸보다 많으면 바닥으로 넘칩니다
card 2 296 원정패 투자로 손익이 함께 커집니다
pawn 9 458 등반말 실패하면 이번에 오른 진척을 잃습니다
hex 6 1420 클로버 오른쪽과 아래로 갈수록 숫자가 커져야 합니다
card 2 329 소머리패 여섯 번째로 붙으면 앞 카드를 모두 가져갑니다
pawn 11 397 일꾼 이동한 칸 옆에 건축할 곳도 살펴보세요
card 3 290 매물패 입찰을 포기할 때 돌아올 돈을 확인하세요
cube 9 813 카지노 같은 눈은 모두 함께 놓고 동수는 제외합니다
disc 5 1260 거절칩 이어진 숫자 중 가장 작은 숫자만 벌점입니다
card 2 341 전술패 이웃 경계석의 승부도 함께 확인하세요
card 2 316 색상패 점수를 더할 세 색을 골라 보세요
pawn 10 477 조형말 상대가 줄을 완성할 속성은 건네지 마세요
card 2 271 지폐 남은 현금이 가장 적으면 탈락합니다
card 2 326 라마패 같은 숫자는 한 번만 벌점으로 셉니다
card 2 348 규칙패 바뀐 규칙으로 누가 앞서는지 확인하세요
cube 8 887 벌레주사위 확보하려면 벌레 눈과 목표 합계가 필요합니다
card 2 259 더미패 정확히 10 차이라면 반대 방향으로도 놓을 수 있습니다
cube 8 471 나무큐브 빈자리의 행이나 열을 밀어 다섯 개를 이으세요
pawn 11 386 덮개 큰 말 아래 가려진 상대 말도 기억하세요
orb 7 1500 보석 같은 위험이 두 번째 나오기 전에 돌아가세요
card 2 357 속성패 두 개만 같은 속성이 있으면 세트가 아닙니다
hex 5 925 정원 같은 토양이 맞닿는 곳을 살피세요
tile 5 1005 등롱 가로와 세로에 서로 다른 색을 놓으세요
tile 7 1090 도자기 좌우 거울 자리에 같은 유약을 맞추세요
hex 7 982 산호 이웃과 높이가 한 단계 차이나게 두세요
rail 5 1160 철도 긴 철도망이 이어질 구간을 고르세요
rail 4 1025 우편선 출발지로 돌아오는 길을 이으세요
rail 6 1250 관측소 이어지는 관측소 수를 확인하세요
rail 6 1130 다리 이번 구간에서 받을 통행료를 확인하세요
orb 6 1440 약초 주문을 채운 뒤 남을 재료를 보세요
disc 7 1330 기어 교환에는 재료 두 개가 들어갑니다
tile 5 920 요리 특선 주문의 추가 점수를 확인하세요
card 3 362 문서 계약을 마친 뒤 남는 재고를 살피세요
cube 8 821 금고 같은 눈이 함께 나오면 누적한 보상을 잃습니다
cube 7 804 객차 다섯 개가 차면 자동으로 확보합니다
orb 7 1535 진주 지금 가져갈 점수와 다음 굴림의 위험을 비교하세요
cube 7 771 우편물 위험을 감수하기 전에 확보 점수를 확인하세요
card 3 314 경매품 현재 보상과 남은 입찰패를 비교하세요
card 2 335 신호패 전원이 제출하면 순위를 비교합니다
card 2 322 돛 풍향에 가까운 단독 순위를 노리세요`.split('\n');
const root=document.documentElement, shelf=root.dataset.shelf, game=new URLSearchParams(location.search).get('game');
const salon='azul lost stop lucky six santorini sale vegas thanks schotten coloretto quarto society lama red worms thegame quixo gobble inca set tidal-garden lantern-blocks ceramic-echo coral-terraces copper-lines postal-loop glacier-link tidal-bridges herb-consortium clockwork-bazaar cloud-kitchen paper-embassy comet-vault tea-train wind-pearl volcano-post museum-auction signal-court monsoon-regatta'.split(' ');
const id=shelf==='second-piano'?51:shelf==='vegas'?110:shelf==='salon'?game==='go'?50:103+salon.indexOf(game):shelf==='second'?51+Number(game):Number(game)-(Number(game)>23?2:0);
if(!rows[id-1])return;
const [form,d,hz,label,...tip]=rows[id-1].split(' ');
// Surface finish, measured separately from shape (a round stone and a ball differ).
const surfaces=`w i d s g w c w w s b g w r b w w w p c p
p p p p p p p u r l m w u u s h u r h f m m m g w c p p s k
w w p p p p p p c p m p m p
g g g h w w w w c c w w c w w i w w w
g c w w g w k c g p k i i m w c c w
c p w c p s p d m p p w p p p d p w w g p
c f c c m p g w f m c p m w g f m p f`.trim().split(/\s+/);
const finishes={
 // edge tint, specular strength, flex (degrees), contact tail in ms, secondary resonance
 w:['#78401f',.19,3,78,2.1],i:['#664f3c',.08,1,25,1.3],d:['#663420',.39,6,66,2.9],
 s:['#364554',.24,2,98,1.73],g:['#156276',.55,4,176,2.64],c:['#584e60',.43,3,129,3.22],
 b:['#564536',.34,4,90,1.91],r:['#30334c',.47,4,69,2.28],p:['#987658',.14,9,34,1.5],
 u:['#55352e',.18,6,57,1.39],l:['#312544',.46,1,164,1.62],m:['#905723',.49,3,199,3.16],
 h:['#582c19',.13,5,62,1.45],f:['#633b42',.11,7,49,1.27],k:['#433b31',.29,1,52,2.35]
};
const finish=surfaces[id-1];
const [rim,gloss,flex,tail,partial]=finishes[finish];
// Primary stock and relative heft for each title, in shelf order.
// Heft is an artistic tuning value, never used by a rules engine.
const stock=`seed9 oak8 bone12 resin8 glass7 oak12 enamel7 oak11 maple9 slate10 bone13 glass9 maple10 amber12 resin9 maple15 maple13 maple10 lacquer6 bone16
linen5 linen6 linen5 satin4 linen8 linen7 linen6 satin5 ball8 ball15 ball18 brass8 maple12 ball6 resin9 granite18 felt10 ball9 resin7 enamel12 maple6 resin11 resin13 brass7 glass8 maple13 bone14 linen5 satin6 slate13 ivory10
slate10 slate12 satin5 linen6 satin6 brass7 linen4 linen7 ivory8 linen6 oak8 linen5 brass14 linen7 glass11 crystal10 brass9 oak8 maple8 maple10 bone13 bone11 enamel8 resin9 oak10 amber9 oak12 resin6 ivory7 brass8 maple10 maple14 maple12 oak10 ivory12 oak15 enamel10 glass14 oak13 glass10 enamel6 crystal7 satin6 glass9 bone8 ink5 brass15 granite13 bone10 ivory9 maple9
ceramic13 parchment6 maple10 enamel12 linen6 granite16 parchment7 resin14 satin7 parchment6 linen5 maple17 satin6 amber8 linen4 bone15 linen6 maple15 resin13 crystal10 satin5 ceramic11 lacquer9 ceramic16 enamel10 brass12 lacquer10 crystal12 oak15 parchment6 brass10 ceramic12 linen7 crystal9 oak12 pearl11 granite15 parchment8 satin6 linen8`.split(/\s+/)[id-1];
const material=stock.replace(/\d+$/,''),heft=parseInt(stock.slice(material.length),10)/10;
const family=/^(linen|satin|ink|parchment)$/.test(material)?'sheet':
 /^(oak|maple|seed)$/.test(material)?'wood':
 /^(brass|glass|crystal|ceramic|pearl|enamel)$/.test(material)?'chime':
 /^(slate|granite|bone|ivory)$/.test(material)?'stone':'resin';
const stockSpec=Object.freeze({material,family,heft,
 edge:({sheet:.88,wood:1.03,stone:1.09,chime:1.04,resin:1})[family]*(.85+.15*heft),
 grip:({sheet:.86,wood:1.04,stone:1.14,chime:.92,resin:1})[family]});
root.dataset.material=material;
const profile={id,stock:stockSpec,form,depth:+d,hz:+hz,label,tip:tip.join(' '),finish,rim,gloss,flex,tail,partial};
root.dataset.finish=finish;
root.style.setProperty('--relief-rim',rim);
root.style.setProperty('--gloss',gloss);
root.dataset.relief=form;
root.dataset.profile=id;
root.style.setProperty('--edge-depth',Math.min(4,d*.42)+'px');
root.style.setProperty('--piece-shadow',Math.ceil(d*.7)+'px');
window.tableRelief=Object.freeze(profile);
})();

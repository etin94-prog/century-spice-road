const fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),dir=path.resolve(root,'../reports/quality'),read=f=>fs.readFileSync(path.join(dir,f),'utf8'),data=f=>JSON.parse(read(f+'.json'))
const notes=fs.readFileSync(path.join(__dirname,'quality-notes.txt'),'utf8').trim().split(/\r?\n/),motion=data('motion'),catalog=data('catalog')
const names=['인기 보드게임 40','51 Worldwide Games','Second 51']
const mat={ceramic:'도자기',stock:'종이',die:'주사위',wood:'목재',slate:'돌',brass:'황동',glass:'유리',pencil:'연필',turf:'잔디',felt:'펠트',lane:'레인',cork:'코르크',rubber:'고무',ice:'얼음',leather:'가죽',water:'물'}
const arts=[
'문양 타일과 원형 공방, 아래 판은 스크롤/원정별 작은 카드 열/등반 트랙이 여러 상자로 분리/꽃잎 타일과 천 주머니/행별 카드보다 숫자 패널이 큼/격자 바닥과 녹색 건설 터/매물과 화폐의 작은 카드 열/중앙 숫자 패와 빈 패널/돌별 구획과 작은 숫자/열별 빈 슬롯과 작은 카드/원목 홈과 높이 다른 말/가격 패와 색상 버튼 혼재/칩보다 문자 패널이 부각/규칙과 패가 작은 상자로 분리/눈금 주사위와 타일 열/방향 패와 작은 숫자판/사각 큐브와 목재 홈/덮개보다 좌표 버튼이 부각/보물과 귀환이 문자 중심/속성별 그림 카드 격자'.split('/'),
'오목한 구슬 홈/점선 종이와 연필/점수표와 굴림 버튼 분리/목재와 파란 판/구슬 색상 받침대/연결선과 밝은 말/마름모 색상 경계/체커판과 원형 말/동물 그림과 경로/나뭇결과 교차점/손패 타일과 넓은 여백/별 모양 구슬 홈/색상별 트랙/삼각 포인트와 돌/진녹색 판과 양면 돌/명암 있는 체스 말/각인된 장기말/작은 판과 넓은 여백/월별 그림 패/작은 손패와 넓은 중앙/색상 패와 방향 아이콘/칩 열과 빈 펠트/작은 베팅 상태판/겹친 숫자 패/문양별 빈 줄/중앙 패와 작은 손패/동일 뒷면 격자/중앙 패 더미/앞뒷면 타일/원형 카드 열/코스와 하단 게이지/펠트와 큐 방향선/레인 깊이와 볼/다트판과 점수창/목재판과 작은 원판/코트 원근과 작은 버튼/경기장과 원형 선수/얼음 트랙과 표적/링과 체력 막대/구장과 별도 주자판/링크와 퍽/타원 트랙과 랩 문자/수면과 단일 행동/초지와 상하 진영/격자와 작은 유닛/세로 줄무늬와 표적/구슬 홈과 아래 화살표/길 그림과 빈칸/겹친 패와 여백/상단에 밀집한 패/열 개의 좁은 열'.split('/'),
'밝은 격자와 구슬/짙은 격자와 구슬/두 장과 베팅 칩/작은 중앙 패 열/뒷면 카드 격자/수식 패와 하단 선택/기준 패와 방향 선택/유지·교환 패/흑백 패와 숫자열/보상 패와 입찰 열/숫자 칸과 입찰 패/보상·이월 카드/숫자와 원형 토큰/부호 패와 입찰 열/금빛 구슬 더미/푸른 구슬 더미/보라색 두 더미/초콜릿과 위험 칸/가로 한 줄 핀/가로 한 줄 핀/무늬 없는 사각 격자/무늬 없는 사각 격자/공통 목판과 빈칸/공통 목판과 빈칸/큰 삼목판/밝은 공통 격자/작은 색 분할 판/얇은 한 줄 판/공통 목판과 빈칸/금속 점과 연결선/입체 폰과 작은 판/작은 말과 넓은 격자/기사 말과 빈판/푸른 구슬과 빈 홈/명도 높은 숫자판/작은 원판과 긴 받침/가로 한 줄 개구리/중앙의 작은 계량통/강과 양쪽 강변/유리 전구 격자/색 구슬 격자/색 구슬 격자/그림 타일과 큰 문양/작은 중앙 표시등/옅은 숫자 타일/가장자리 단서와 격자/저울과 금빛 동전/측면 숫자와 작은 건물/옅은 숫자 타일/문자 타일과 하단 범례/숫자 네 장과 하단 목표'.split('/')]
const rows=catalog.map(([k,t,url],i)=>{
 const g=i<40?0:i<91?1:2,n=i-[0,40,91][g]+1,r=data(k),a=data('../angles/'+k),e=data('../edition-audit/'+k),{changes,still}=motion[k],{min,font}=r.metrics
 const [name,risk,fix]=notes[i].split('|')
 assert.equal(name,t);assert(r.ok&&a.ok&&e.ok&&r.camera==='75'&&r.cardWide&&r.cardFull.native&&r.seconds===8&&r.action&&r.levels.length===4&&e.pressed&&e.animation&&e.released&&e.events.some(x=>x[1]),k)
 assert.equal(new Set([55,75,90].map(v=>a[v].seen.join())).size,3,k)
 for(let suffix of ['', '-guide','-rotated'])assert(fs.existsSync(path.join(dir,k+suffix+'.jpg')))
 const art=arts[g][n-1]||[null,'좌표 격자와 작은 토큰','지도 위 노선과 작은 지점','주문서와 재료 패널','원형 슬롯과 굴림 버튼','금액별 입찰 버튼','목판과 교차점'][n===40?6:n>=37?5:n>=33?4:n>=29?3:n>=25?2:1]
 const shared=g===0&&(n>=21&&n<=24||n>=29&&n<=39)||g===2&&[19,20,21,22,23,24,26,29,41,42].includes(n)
 const distinct=[ [1,4,11,15,20,25,26,27,28,40],[1,2,5,6,7,8,9,10,12,13,14,15,16,17,18,19,27,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,48],[1,2,18,30,31,34,37,39,40,43,47,48]][g].includes(n)
 const sport=g===1&&n>=31&&n<=46,solo=g===2&&n>=33||g===1&&n>=48
 const rule=g===0?n===40?'대체 AI 6판':'자동 10판':g===2?n<=32?'AI 종국':n===42?'종료·득점':'풀이':n===22?'블랙잭 정산':n===23?'포커 판정':sport?'경기 종료':n>=48&&n!==49?'풀이':'종국'
 const extra=g===1&&[1,2,3,4,6,7,8,9,10,12,13,14,15,16,17,18,19,22,23,51].includes(n)||g===0&&n===6||g===2&&n<=2
 const solved=g===2&&[15,16,17,18,19,20,21,22,23,24,25,27,28,30,31].includes(n)
 const diff=k==='salon-azul'?'상승 표본':k==='salon-lost'?'역전 주의':solved?'해법 대조':solo?'퍼즐':'강도 미정'
 const ui=18-(min<28?7:min<36?5:min<44?2:0)-(font&&font<14?2:0)
 const vis=shared?11:distinct?17:14, sound=13, learn=(g===0?17:14)-(still>=5?5:still>=4?3:still>=3?1:0)
 const rules=n===40&&!g?13:extra||solved?18:16,level=diff==='상승 표본'?8:solved?7:diff==='역전 주의'?3:5
 const parts=[ui,vis,sound,learn,rules,level],score=parts.reduce((a,b)=>a+b)
 assert(mat[e.material]&&art&&fix)
 return {k,t,g,n,url,art,min,font,changes,still,rule:rule+(extra?'＋':''),diff,risk,fix,parts,score,sound:mat[e.material],shared}
})
assert.equal(rows.length,142)
const avg=a=>(a.reduce((sum,r)=>sum+r.score,0)/a.length).toFixed(1)
const count=(a,fn)=>a.filter(fn).length
const overview=a=>[a.length,avg(a),Math.min(...a.map(r=>r.score))+'–'+Math.max(...a.map(r=>r.score)),count(a,r=>r.score>=90),count(a,r=>r.min<36),count(a,r=>r.still>=5),count(a,r=>r.shared)].join('|')
const table=(a,fn)=>a.map(fn).join('\n')
const list=fn=>rows.filter(fn).map(r=>r.t+' '+r.min+'px').join(' · ')

let md=`# 142개 게임 모바일 품질 점검표

2026-12-12 · 로컬 dist 검토본 · 인기 40 + Worldwide 51 + Second 51 · 상용 목표 90/100

**평균 ${avg(rows)}점, 90점 이상 ${count(rows,r=>r.score>=90)}개.** 세 시점과 가로·전체화면은 전 종목에서 작동했다. 출시 전에는 작은 조작 영역, 움직임이 드문 영상, 종목별 판과 도구의 구별, 난이도 역전부터 개선할 필요가 있다. 아래 점수는 확인한 증거로 매긴 내부 평가다. 전체 상용 게임과의 우열은 입증되지 않았다.

[142개 게임 화면·영상 비교 열기](../reports/quality/index.html) · [세 시점 나란히 보기](../reports/angles/index.html) · [인기 40](#popular) · [Worldwide](#world) · [Second](#second)

|묶음|수|평균|범위|90 이상|36px 미만|저변화 5초 이상|판 반복 주의|
|---|---:|---:|---:|---:|---:|---:|---:|
${table([...names,'전체'],(t,i)=>'|'+t+'|'+overview(i===3?rows:rows.filter(r=>r.g===i))+'|')}

## 확인표와 판정 범위

- [x] **시점 142/142**. 상단 겹친 판 아이콘에서 55° 쿼터뷰, 90° 정면뷰(위에서 보기), 75° 살짝 쿼터뷰를 각각 선택했다. 새 저장소의 기본은 75°이며 마지막 선택은 게임 간 공유된다. 세 가지 렌더링 스타일이 달랐다. CSS로 판을 기울이는 방식이라 회전만으로 말의 뒷면이나 가려진 면이 새로 보이지 않는다.
- [x] **화면 142/142**. Edge 모바일 에뮬레이션 390×844에서 게임별로 직접 URL을 열어 가로 버튼 전환과 복귀, 브라우저 전체화면 진입과 복귀를 자동 검사했다. 두 모드에서 가로 넘침은 0px였다. 첫 실행 중 12건의 탭·캡처 시간 초과는 동시 작업을 줄이고 대기 시간을 늘린 재검사에서 통과했다. 기기 회전 잠금, 노치, iOS Safari, 프레임 저하는 추가 검사가 필요하다.
- [x] **화면·하단 UI**. 142개 첫 화면을 축소 비교하고 활성 버튼과 일부 안내 문구를 계측했다. 헤더를 제외한 판·행동 영역·푸터의 첫 화면 활성 버튼 중 가장 짧은 변을 반올림했다. 캔버스 내부, 비활성 상태, 보이지 않는 다음 단계의 터치 영역은 제외된다. 글자는 상태·지시·하단 문구 표본 최솟값이며 —는 표본 없음이다. 버튼 44px 미만이 72종, 안내 글자 표본 14px 미만이 29종이었다. 세로 첫 화면에 모든 행동이 항상 들어간다는 보장은 없다.
- [x] **손맛 신호 142/142**. 기존 동일 게임별 입력 검사에서 누름, 효과음 이벤트, 애니메이션, 해제를 확인했다. 재질은 등록된 음향 유형이다. 합성음 이벤트만으로 실제 음량과 거리감, 말이 손끝을 따르는지, 충돌·낙하의 자연스러움은 판단할 수 없다. 스포츠의 캔버스 표면 반응도 포함한다.
- [x] **학습 142/142**. 8초 영상의 재생 시간이 전진했고 전편을 프레임 단위로 표본 추출했다. 인기 40은 시범 후 원상 복구와 정답 입력을 확인했다. 나머지 102개는 축소 시범을 따라 한 뒤 실전 안내 대상이 나타나는 것까지 검사했다. 전 과정을 사람이 시청하거나 초심자가 독립적으로 완주한 결과는 아니다.
- [x] **동작**. 인기 39종은 각 10판 종료와 유한 점수, 9줄 바둑은 브라우저 상급 엔진 대신 Node 대체 AI로 6판을 검사했다. Worldwide는 자동 종국, 스포츠 시뮬레이션, 퍼즐 풀이, 블랙잭 정산·포커 판정 사례를 구분했다. Second는 1–32번 AI 종국과 33–51번 풀이·종료 검사를 통과했다. 일부 퍼즐은 준비된 배치를 사용했다.
- [ ] **정식 규칙 완전 일치·오류 없음**. 자동 종국은 내부 엔진이 판을 마칠 수 있다는 근거다. 원작별 판본을 확정하고 공식 규칙서와 예외 판정, 동점·무승부·중단 복원·온라인 재접속을 대조해야 한다. 표의 비고는 검토 위험과 제안이며 확인된 규칙 버그로 단정하지 않는다.
- [ ] **초보자 학습·난이도**. 전 종목에 Easy, Medium, Hard, Hell 표시가 있다. 실력 차이와 퍼즐 생성 난도는 별도 검증 대상이다. 초심자에게 영상만 보여준 뒤 첫 합법 수까지 걸린 시간, 도움 없이 끝낸 비율, 오답 후 재시도 성공률을 수집하고 단계마다 같은 조건으로 비교한다.

## 상용 기준과 점수 읽기

사용자가 정한 상용 기준은 90점이다. [Steam Tabletop Simulator](https://store.steampowered.com/app/286160/TabletopSimulator/)의 물리 상호작용은 잡기와 놓기, [Steam Wingspan](https://store.steampowered.com/app/1054490/)의 새별 애니메이션과 실제 소리는 개별 자산의 차이, [Nintendo 51 Worldwide Games](https://www.nintendo.com/en-gb/Games/Nintendo-Switch-games/51-Worldwide-Games-1748086.html)의 소개·단계별 학습·힌트는 초심자 안내의 비교 기준으로 삼았다. 공개된 기능 설명을 참고했으며 같은 기기에서 각 상용판을 플레이해 얻은 벤치마크는 없다.

**세부 점수 순서**는 UI·미술·손맛·학습·동작·난도다. 측정하지 못한 영역은 보수적으로 반영했다. 이번 검사만으로 받을 수 있는 항목별 최고점의 합은 실판 연습 91점, 축소 연습 88점이다. 특히 후자는 실기 평가와 추가 학습 검증 없이는 90점 도달 여부를 판정하기 어렵다. 점수 차이가 작으면 개별 항목과 비고를 우선한다.

|항목|배점|이번 평가에서 적용한 기준|
|---|---:|---|
|UI|20|시점·화면 통과 18에서 버튼 44 미만 2, 36 미만 5, 28 미만 7 중 하나 차감. 안내 글자 14 미만 추가 2 차감. 내부 설계 목표 단위는 CSS px|
|미술|20|판과 구성품의 형태가 뚜렷하면 17, 기본 카드·패널 위주면 14, 여러 게임에서 같은 판과 조작 배열이 두드러지면 11. 첫 화면 육안 평가|
|손맛|15|입력·등록음·동작·해제 확인 13. 실기 청취와 이동 일체감 2점은 보류|
|학습|20|실제 판 복원 연습 17, 축소판 연습 14. 최장 저변화 구간 3·4·5초 이상이면 각각 1·3·5 중 하나 차감|
|동작|20|종료 또는 풀이 16, 추가 판정·옵션·해법 검사 포함 시 18, 대체 엔진만 확인하면 13|
|난도|10|표시 확인 5, 해법 대조 7, 인접 단계 상승 표본 8, 역전 표본 3|

**영상 칸**은 31개 구간 중 변화 감지 횟수와 최장 저변화 초를 담았다. 초당 4장, 96×208 회색조, 세로 35–194행에서 명도 차 22 초과 픽셀이 76개를 넘을 때 변화로 셌다. 자막과 스크롤도 잡히며 작은 말은 놓칠 수 있다. **동작의 ＋**는 해당 종목에 추가 사례가 있음을 뜻한다. **3✓**는 55·75·90°와 기본 75° 통과, **가·전✓**는 가로 및 전체화면 통과다. 게임명은 세로 캡처로 연결된다. 캡처 링크는 이 작업공간의 reports 폴더에 의존한다.

## 우선 수정할 항목

1. **오터치** — ${list(r=>r.min<36)}. 한 줄 판은 가로로 확대하고 교차점은 터치 위쪽에 확대경과 착수 예고를 띄운다. 하단에 취소와 확정을 분리하고 44px를 목표로 한다. 36–43px 종목도 큰 글자 모드에서 재검사한다.
2. **영상** — 5초 이상 저변화 ${count(rows,r=>r.still>=5)}편(인기 38편과 Second 라이트 아웃)부터 선택 전, 들어 올림, 이동, 안착, 결과를 한 화면에서 이어 촬영한다. 자막은 손패를 가리지 않게 두고 일시정지와 단계 반복을 제공한다. 아줄은 6초 저변화, 젝스님트는 변화 15회·최장 1.75초로 재생과 13 선택 연습까지 확인됐다. 럭키 넘버스는 주머니와 꽃잎 타일이 보이지만 최장 4.75초라 공개 타일 교체 과정을 추가할 가치가 있다.
3. **하단 UX와 손맛** — 인기 40은 상단 설정·대국 버튼의 높이를 줄이고 현재 행동 하나를 하단에 고정한다. Worldwide는 반복되는 도구 버튼을 접고 판을 키운다. Second는 중앙 여백을 활용해 작은 기물을 확대하고 숫자 선택 열과 설명을 붙인다. 카드 미끄러짐, 나무가 닿는 짧은 충격, 유리 구슬이 굴러 멎는 소리를 속도와 거리에 맞춰 분리한다.
4. **난도** — [부분 대전 기록](../reports/quality/salon-ladder.txt)에서 아줄 상위 단계 승률은 순서대로 93·77·70%, 로스트 시티는 77·58·33%였다. 로스트 시티의 마지막 단계는 좌석과 패 분포를 맞춰 반복하고 투자·종료 판단을 복기한다. 캔트 스탑은 첫 두 비교에서 87·63%로 집계됐으나 Hell 비교가 끝나지 않았다. 장시간 전체 벤치마크는 중단해 일부 종목만 표본이 있다. [Second 15종](../reports/quality/second-solver.txt)은 상급 해법 일치와 하위 단계 상대 표본을 확인했다. 퍼즐은 AI 승률 대신 최소 풀이 수, 힌트 소모량, 제한 시간으로 구분한다.

`

for(let g=0;g<3;g++){
 md+='<a id="'+['popular','world','second'][g]+'"></a>\n\n## '+names[g]+'\n\n'
 md+='|순번|게임·화면|점수 / 90 대비|세부 점수|시점·화면|버튼·글자 px|첫 화면|음향·반응|영상 변화·초|연습·난도 4단계|동작|비고·학습 위험|구체적 수정안|\n|---:|---|---:|---|---|---|---|---|---|---|---|---|---|\n'
 md+=table(rows.filter(r=>r.g===g),r=>['',r.n,'['+r.t+'](../reports/quality/'+r.k+'.jpg)','**'+r.score+'** / '+(r.score-90),r.parts.join('·'),'3✓ [가·전✓](../reports/quality/'+r.k+'-rotated.jpg)',r.min+'·'+(r.font??'—'),r.art,r.sound+' ✓','['+r.changes+'회·'+r.still+'초](dist/art/tutorial-'+r.k+'.mp4)','['+(g?'축소':'실판')+'](../reports/quality/'+r.k+'-guide.jpg)·'+r.diff,r.rule,r.risk,r.fix,''].join('|'))+'\n\n'
}
md+='## 검증 자료\n\n[화면 검사 코드](qa/all-tables.cjs) · [시점 검사](qa/angles.cjs) · [영상 분석](qa/quality-media.cjs) · [영상 원자료](../reports/quality/motion.json) · [인기 대전](../reports/quality/salon-matches.txt) · [바둑 대체 엔진](../reports/quality/go-pair.txt) · [Worldwide 종국](../reports/quality/qa-world-rounds.txt) · [스포츠](../reports/quality/qa-world-arcade.txt) · [퍼즐](../reports/quality/qa-world-puzzles.txt) · [Second](../reports/quality/second-games.txt) · [추가 테스트 결과](../reports/quality/results.txt)\n\n라스베가스는 이 142개 목록에 없는 별도 페이지라 집계에서 제외했다. 기존 온라인 배포본과 로컬 검토본은 다를 수 있다.\n'
fs.writeFileSync(path.join(root,'TABLE-QUALITY-142-KO.md'),md)
const html=`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>142개 게임 검수</title>
<style>*{box-sizing:border-box}body{background:#102321;color:#f4ebd8;font:16px/1.6 system-ui;max-width:1300px;margin:auto;padding:16px}nav{position:sticky;top:0;background:#102321f5;padding:12px 0;z-index:1}select,input{max-width:100%;background:#204340;color:white;border:1px solid #518078;border-radius:8px;padding:10px;font:inherit}section{border-top:1px solid #64817d;padding-bottom:24px}h2,b{color:#edcb86}div{display:flex;gap:10px;overflow:auto}figure{min-width:165px;flex:1;margin:0}img,video{display:block;width:100%;aspect-ratio:390/844;border-radius:8px}figcaption{padding:6px 0}p{max-width:86ch}</style>
<h1>142개 게임 화면 비교</h1><p>로컬 검토본 · 평균 ${avg(rows)}점 · 상용 목표 90점. 사진을 누르면 원본으로 열립니다. 가로 화면은 회전 버튼을 누른 상태로 캡처했습니다.</p>
<nav><input type=search placeholder="게임 이름 검색" aria-label="게임 이름"><select aria-label="검토 항목"><option>전체</option><option>버튼 36px 미만</option><option>저변화 5초 이상</option><option>판 반복 주의</option></select> <output>142개</output></nav>
${table(rows,r=>`<section data-title="${r.t}" data-tags="${r.min<36?'1':''}${r.still>=5?'2':''}${r.shared?'3':''}"><h2>${r.t}　${r.score}점</h2>${names[r.g]} · 최소 버튼 ${r.min}px · ${r.sound} · 최장 저변화 ${r.still}초 · ${r.rule} · ${r.diff}
<div>${table(['75° 기본','55°','90° 위','가로 전환','연습'],(label,j)=>{const src=[r.k+'.jpg','../angles/'+r.k+'55.jpg','../angles/'+r.k+'90.jpg',r.k+'-rotated.jpg',r.k+'-guide.jpg'][j];return '<figure><figcaption>'+label+'</figcaption><a href="'+src+'"><img loading="lazy" alt="'+r.t+' '+label+'" src="'+src+'"></a></figure>'})}
<figure><figcaption>튜토리얼 · 8초</figcaption><video preload="none" controls playsinline src="../../spice-road-cards/dist/art/tutorial-${r.k}.mp4"></video></figure></div><p>${r.risk}<br><b>개선안</b>　${r.fix}</p></section>`)}
<script>const q=document.querySelector('input'),s=document.querySelector('select');q.oninput=s.onchange=()=>{let n=0;for(let el of document.querySelectorAll('section')){el.hidden=!el.dataset.title.includes(q.value.trim())||s.selectedIndex>0&&!el.dataset.tags.includes(s.selectedIndex);if(!el.hidden)n++;else el.querySelector('video').pause()}document.querySelector('output').value=n+'개';window.scrollTo(0,0)}</script></html>`
fs.writeFileSync(path.join(dir,'index.html'),html)
console.log(md.split('\n').slice(8,14),rows.filter(r=>['salon-six','salon-lucky','salon-azul','salon-lost'].includes(r.k)).map(r=>[r.t,r.score]))

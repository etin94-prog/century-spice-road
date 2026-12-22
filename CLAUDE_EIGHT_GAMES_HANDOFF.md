# Claude 인수인계 · 보드게임 8종

2026-12-17 KST 기준. 먼저 이 문서와 [측정 기록](qa/eight-rooms.ko.md)을 읽고 **티츄의 기존 Hell 대조 실험부터** 진행한다. 사용자는 실기기 검사를 제외했고 노트북 부하를 줄이기 위해 백그라운드 작업을 최대 2개로 제한했다. 기본은 순차 실행이다.

## 2026-12-17 후속 결과

- 티츄 Hell: 선언 정책과 파트너 지원을 넣었다. 새 Hell 대 Hard는 1,000점 완주 500개 시드에서 +37.6%p, 기준 Hell 대비는 +1.6%p로 **불확실**하다. 세부는 [측정 기록](qa/eight-rooms.ko.md)의 후속 측정 절.
- 포커 리밋: 단판 Hard 대비 −2.04 → +1.46%p, 5판 세션 +5.43%p. 기준 Hell 대비 칩은 판당 0.3~0.8 감소한다. 5판 세션 측정은 `P2_SESSION=5`.
- 초대방: 경계 상황 5종을 `qa/friends-edges.cjs`로 재현했다. 서버 관리형 방은 비용 결정이 필요해 [설계](docs/friends-secure-rooms.ko.md)만 남겼다.
- 장기 방: 기록 5,000개 이후 재대국은 같은 좌석으로 새 방에서 한다. `tools/stale-rooms.cjs`는 정리 후보를 출력만 한다.

## 시작 전

- 저장소는 [etin94-prog/century-spice-road](https://github.com/etin94-prog/century-spice-road), 서비스는 [게임 로비](https://etin94-prog.github.io/century-spice-road/)와 [친구 테이블](https://etin94-prog.github.io/century-spice-road/friends.html)이다.
- 8종 변경 기준 커밋은 `12ec531d8dc9b89fac31dc2313779555cf83afec`이다. [통합 배포](https://github.com/etin94-prog/century-spice-road/actions/runs/49819012489)는 성공했다. 이 커밋은 성능 비교 기준으로 고정하고 실제 작업은 최신 origin/main에서 한다.
- Windows의 `C:\Boardgame\spice-road-cards`는 인계 시점에 card-games-review 브랜치였으며 다른 작업자의 미커밋 변경이 많았다. OneDrive 사본은 사용하지 않는다. 기존 변경을 초기화하거나 일괄 스테이징하지 않는다. 다음 명령은 기존 작업과 분리된 새 체크아웃을 만든다. 이미 만든 경우 git worktree list에서 경로를 찾아 이어간다.

```powershell
Set-Location C:\Boardgame\spice-road-cards
git status -sb
git worktree list
git fetch origin main
git merge-base --is-ancestor 12ec531d origin/main
if ($LASTEXITCODE) { throw '8종 기준 커밋을 확인하세요' }
git worktree add -b claude/eight-followup C:\Boardgame\eight-followup origin/main
if ($LASTEXITCODE) { throw '기존 worktree와 브랜치를 확인하세요' }
Set-Location C:\Boardgame\eight-followup
git status -sb
```

## 이미 반영된 범위

| 게임 | 주요 구현 위치 | 다음 검증 포인트 |
|---|---|---|
| 센추리 | dist/strategy.js, ai-worker.js, view.js, expedition-view.js, online.js | 기본판과 2·3·12·13·123의 재접속, 대행, 재대국 |
| 스플랜더 | dist/splendor-engine.js, splendor-expansions.js, splendor-view.js, online.js | 귀족 경쟁, 네 확장 재대국과 이전 방 호환 |
| 카탄 | dist/catan-engine.js, catan-view.js | 친구방 iframe의 내 자원 공개 범위와 5개 모드 지도 입력 |
| 블랙잭 | dist/blackjack-engine.js, blackjack-view.js | 로컬 지갑과 친구방 연습 칩 분리, 보험·스플릿·연속 터치 |
| 포커 | dist/poker.js, card-table-view.js | 리밋·노리밋 단판과 5판·25판의 순위와 칩 수익 |
| 훌라 | dist/hula.js, card-table-view.js | 땡큐 우선권·등록·붙이기·스톱 |
| 티츄 | dist/tichu.js, tichu-view.js | 2대2 교환·폭탄·소원·용·파트너 지원 |
| 고스톱 | dist/gostop-engine.mjs, gostop-room.mjs, gostop.mjs | 2·3인, 방장 이탈, 새 판 준비와 정산 중복 |

- 카탄·블랙잭·포커·훌라·티츄는 dist/friends.html, friends.js, friends-engine.js, friends.css를 공유한다. 포커와 블랙잭은 방 전용 칩으로 최대 5판이다. 같은 계정의 실제 지갑을 변경하지 않는다.
- 센추리와 스플랜더는 기존 온라인 화면을 사용한다. 방장이 먼저 다음 방을 생성하고 친구가 결과 화면에서 합류한다. 입장 순서가 달라지면 좌석이 바뀔 수 있다. 고스톱의 새 판 참가 준비는 칩 사용이 있어 사람이 직접 한다.
- 전적은 dist/match-history.js, wallet.js, account-sync.js를 확인한다. Firebase 규칙은 database.rules.json에 있다. Pages 게시만으로 DB 규칙이 배포되지는 않는다.

## 후속 우선순위와 완료 조건

### 1. 티츄 Hell과 난이도 검증

- [ ] qa/p2-strength.cjs의 tichu, 선물 교환 대조 코드 및 dist/friends-engine.js의 auto를 먼저 읽는다. 로컬과 친구방의 그랜드·스몰 선언, 교환, 폭탄 개입, 용 전달 경로가 다르다. 팀원 손패나 덱 순서를 읽지 않고 공개된 패 수, 선언과 직전 수로 판단한다.
- [ ] 기존 티츄 Hell 대 Hard 단기 표본은 +4.33%p, 95% 구간 −1.10~9.75%p였다. 확실한 우세로 보고하지 않는다. 1,000점 완주 기준으로 양 팀을 교대해 새 Hell 대 기존 Hell과 새 Hell 대 Hard를 각각 측정한다. 개발용과 별개의 고정 시드로 재검증한다.
- [ ] 먼저 20개 시드로 속도와 규칙을 확인한 뒤 100개씩 순차적으로 확대한다. 동일 시드 중복을 제외하고 시드 단위 신뢰구간, 무승부, 평균 턴 수와 지연을 기록한다. 95% 구간의 하한이 0을 넘지 않으면 불확실로 남긴다. Hard를 약화시켜 격차를 만들지 않는다.
- [ ] 포커 리밋은 단판 −2.48%p, 25판 +15.97%p였다. 실제 친구방 5판을 위한 별도 세션 검사를 추가하고 칩 수익과 1위 비율을 분리한다. 나머지 게임도 기본판 소표본을 모든 확장·인원 결과로 일반화하지 않는다.

```powershell
# 저장소 루트, 별도 PowerShell 창에서 순서대로 실행
$env:P2_FULL='1'
$env:GRADE='Hell'
$env:P2_REF='12ec531d'
Remove-Item Env:AGAINST -ErrorAction SilentlyContinue
node qa/p2-strength.cjs tichu 20 910001
$env:AGAINST='Hard'
node qa/p2-strength.cjs tichu 20 910001
Remove-Item Env:P2_FULL,Env:GRADE,Env:P2_REF,Env:AGAINST -ErrorAction SilentlyContinue
```

AGAINST가 설정되면 양쪽 모두 현재 소스를 읽고 P2_REF는 무시된다. 수정 전 같은 코드끼리 비교한 결과는 기준선 확인용이다.

### 2. 초대방 신뢰 경계와 복귀

- [ ] 신규 방은 신뢰하는 친구용이다. 참가자 브라우저가 공통 시드와 전체 행동을 재생하므로 개발자 도구로 숨은 패를 유추할 수 있다. 공개 경쟁이나 지갑 연동 전 서버가 덱과 비공개 패를 관리하고 각 좌석에는 자기 패와 공개 상태만 전달하도록 설계한다. 비용 및 별도 서버가 필요하면 사용자에게 먼저 알린다.
- [ ] 현재 tables 아래 moves/tN은 N을 전체 인원으로 나눈 나머지 좌석에 쓰기 권한이 있다. 실제 행동 좌석이 다르면 wait로 진행한다. 임의로 wait를 제거하면 멈춘다. 이탈 대행은 연결이 없어진 뒤 서버 기준 8초, 클라이언트는 8.25초를 기다린다. 방장 종료, 복귀 직전 경합, 두 탭 동시 입력, 마지막 수 후 재로그인을 재현한다.
- [ ] 새 프로토콜은 기존 방과 분리한다. 다른 자리의 비공개 데이터 조회 거부, 불법 수·중복 전송 거부, 정산 1회, 이전 방 재생 성공을 에뮬레이터에서 입증한다.
- [ ] 모바일 가로에서 두 실제 브라우저 컨텍스트의 사람 입력부터 검증한다. 기존 자동 검사는 대부분 사람 자리에 봇이 수를 넣는다. 티츄 교환 순서, 카탄 지도 터치, 블랙잭 보험·스플릿, 포커 레이즈, 훌라 땡큐를 실제 버튼으로 누르는 검사를 추가한다.

### 3. 장기 방과 정리

- [ ] 서버 규칙은 방당 N < 10000이다. 대기 기록도 포함된다. 마지막 기록 근처에서 새 방으로 안전하게 전환하고 결과와 전적이 중복되지 않게 한다. 재대국 시 기존 참가자 좌석과 개별 난이도를 보존한다.
- [ ] 신규 방의 최근 링크는 브라우저에 7일, 최대 5개만 보관한다. 서버 자동 삭제는 없다. 서버 정리는 종료 시각과 마지막 접속 시각을 별도로 두고, 진행 중이거나 접속자가 있는 방을 제외한 목록을 먼저 출력한다. 운영 데이터 삭제는 별도 승인 후 진행한다.

## 검증과 배포

1. Node.js 22, Java 21, Playwright 1.55.0, Firebase CLI 14.15.2가 CI 기준이다. 브라우저는 설치된 Edge 또는 Playwright Chromium을 사용한다. Node가 playwright 모듈을 찾을 수 있도록 설치 경로나 NODE_PATH를 확인한다. 아래 두 브라우저 검사는 각각 자체 서버를 사용한다.
2. 실제 운영 방이나 개인 계정 대신 demo-century 에뮬레이터만 사용한다. 9099, 9000, 18388, 18195, 18679 포트가 기존 작업과 충돌하지 않는지 확인한다. 다음 명령을 한 번에 한 줄씩 실행하고 오류가 나면 원인을 확인한다.

```powershell
node qa/p2-tactics.cjs
node qa/p2-poker-eval.cjs
node qa/friends-engine.cjs
node qa/tichu.cjs
node qa/hula-thanks.cjs
node qa/poker-short-allin.cjs
node qa/blackjack.cjs
node qa/gostop.mjs
node qa/rules.cjs
node qa/expeditions.cjs
node qa/combinations.cjs
node qa/splendor.cjs
node qa/splendor-expansions.cjs
node qa/catan-expansions.cjs
$env:QA_CHANNEL='msedge'
$runtime = Join-Path $env:USERPROFILE '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
if (Test-Path "$runtime\playwright") { $env:NODE_PATH=$runtime }
node -p "require.resolve('playwright')"
$firebase = Join-Path $env:TEMP 'eight-suite-91\node_modules\.bin\firebase.cmd'
if (!(Test-Path -LiteralPath $firebase)) { $firebase = (Get-Command firebase.cmd -ErrorAction Stop).Source }
& $firebase emulators:exec --only auth,database --project demo-century "node qa/eight-rejoin.cjs && node qa/friends-browser.cjs"
```

3. 성능 검사는 별도 창에서 `node qa/serve.cjs`를 켜고 다른 창에서 `node qa/p2-mobile.cjs`를 실행한다. 끝나면 직접 시작한 서버만 종료한다. CPU 4배 감속 브라우저 측정은 실기기 결과와 구분한다.
4. 변경 파일과 검증 결과를 확인한다. 푸시 요청이 있으면 최신 main에 통합하고 GitHub Actions의 build와 deploy 성공까지 확인한다. 다른 세션의 푸시가 겹치면 새 main에 기준 커밋이 포함됐는지 확인한다. 기존 qa/salon-sample.mjs는 무작위 10판 표본으로 실패한 적이 있다. 실패 로그를 보존하고 기준을 낮추지 않는다.
5. 공개 링크에서 HTML이 참조하는 버전과 실제 JS를 확인한다. 사용자에게 게임별 통계, 실패·미검증 항목, 커밋, 배포 링크를 보고한다.

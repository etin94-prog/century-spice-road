# 코덱스 작업 시작 지점 · 구슬비 공방

2026-12-06 인수인계. Claude가 첫 버전을 만들어 배포했다. 이 문서를 읽고 아래 전용 작업 폴더에서 UI와 연출을 이어서 다듬는다.

## 절대경로

- 작업 폴더 `C:\Boardgame\guseulbi-release` (브랜치 `guseulbi-release`, 원격 배포 브랜치 `main`)
- 현재 문서 `C:\Boardgame\CODEX_GUSEULBI_HANDOFF.md`
- 저장소에 포함한 같은 문서 `C:\Boardgame\guseulbi-release\CODEX_GUSEULBI_HANDOFF.md`
- 게임 화면 `C:\Boardgame\guseulbi-release\dist\guseulbi.html`, `C:\Boardgame\guseulbi-release\dist\guseulbi.mjs`, `C:\Boardgame\guseulbi-release\dist\guseulbi.css`
- 규칙과 물리 `C:\Boardgame\guseulbi-release\dist\guseulbi-engine.mjs`
- 장치와 부적 목록 `C:\Boardgame\guseulbi-release\dist\guseulbi-data.mjs`
- 로비 표지 `C:\Boardgame\guseulbi-release\dist\guseulbi-cover.svg`
- 로비(카드 로그라이크 탭, 발라트로 다음 줄) `C:\Boardgame\guseulbi-release\dist\index.html`
- 엔진 검사 `C:\Boardgame\guseulbi-release\qa\guseulbi-run.mjs`
- 브라우저 검사 `C:\Boardgame\guseulbi-release\qa\guseulbi-browser.cjs`
- 현재 화면 캡처 20장(공개 주소에서 찍음, 저장소에는 넣지 않음) `C:\Boardgame\research_notes\Guseulbi` 아래 `phone-*.png`(390×844), `wide-*.png`(1280×800)

## 배포 상태

- GitHub 저장소 `etin94-prog/century-spice-road`.
- [푸시한 커밋 398d8d3](https://github.com/etin94-prog/century-spice-road/commit/398d8d34466341f40801072f574b4663e1c58269) · [Pages 실행 47631616515](https://github.com/etin94-prog/century-spice-road/actions/runs/47631616515) 성공.
- [공개 게임](https://etin94-prog.github.io/century-spice-road/guseulbi.html) · [로비](https://etin94-prog.github.io/century-spice-road/index.html#roguelike). 공개 주소에서 브라우저 검사가 통과했다.
- main에는 다른 게임의 커밋이 계속 올라온다. 작업 전에 반드시 최신 main으로 맞춘다.
- `C:\Boardgame\balatro`에도 같은 파일의 사본이 미커밋 상태로 있다. 다른 게임의 미커밋 변경과 섞여 있으니 그 폴더에서는 작업하지 않는다.
- 여러 게임이 main을 공유한다. 푸시 직전에 다시 fetch하고, 먼저 올라온 변경을 보존해 그 위에 얹는다. `dist/index.html`은 다른 작업도 자주 건드린다.
- main에 푸시하면 Actions가 전체 QA를 돌린 뒤 Pages에 올린다. 한 번에 40분쯤 걸리고 대기열을 공유한다. 이 워크플로에는 구슬비 공방 검사가 아직 들어 있지 않다.

## 이 PC에서 검사 시작

```powershell
Set-Location -LiteralPath 'C:\Boardgame\guseulbi-release'
git status -sb
git fetch origin main
git merge --ff-only origin/main
node qa/guseulbi-run.mjs 150
```

브라우저 검사는 서버를 띄운 뒤 실행한다. 8088 포트는 다른 폴더의 서버가 쓰고 있을 수 있으므로 다른 포트를 지정한다. Chrome 경로 환경 변수 이름은 `CHROME_BIN`이다(다른 게임의 `CHROME_PATH`와 다르다).

```powershell
$env:QA_HTTP_PORT = '8093'
Start-Process node -ArgumentList 'qa/serve.cjs' -WorkingDirectory 'C:\Boardgame\guseulbi-release'
$env:NODE_PATH = "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules"
$env:CHROME_BIN = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:GAME_URL = 'http://127.0.0.1:8093'
node qa/guseulbi-browser.cjs C:\Boardgame\research_notes\Guseulbi
```

마지막 인수는 캡처를 저장할 폴더다. 생략하면 캡처 없이 검사만 한다. 봇이 첫 장날에 지는 판도 정상 통과로 처리한다.

## 게임의 전제

- 구슬 낙하(파친코) 로그라이크 장르의 **오리지널 게임**이다. 사용자는 이 시스템을 기반으로 계속 확장할 계획이다.
- 이름, 장치 32종, 부적 16종, 판 3종, 화면 디자인은 모두 이 프로젝트에서 새로 만들었다. UI 작업도 자체 디자인으로 진행한다. 특정 상용 게임의 화면 구성, 그림, 소리, 이름, 아이템 목록을 옮겨 오지 않는다.
- 문구는 한국어다. 화폐 단위는 냥, 스테이지는 장날, 재화는 태엽, 아이템은 장치, 패시브는 부적이라고 부른다. 용어를 바꾸면 도감·놀이 방법·로비 문구까지 함께 바꾼다.

## 규칙 요약

1. 장날 8번. 장날마다 낙하 5번 안에 목표 금액(`QUOTAS`)을 벌어야 한다. 모자라면 판이 끝난다.
2. 낙하 전마다 장치 3개 중 하나를 골라 칸에 놓는다. 놓인 칸에 놓으면 교체된다. 건너뛰면 태엽 +1.
3. 판을 눌러 낙하 위치를 정하고 구슬을 떨어뜨린다. 빈 못은 1냥, 장치는 각자의 효과.
4. 바닥 출구 5칸에 배수가 있고, 구슬이 번 돈에 덤이 붙는다.
5. 목표를 일찍 채우면 남은 낙하 수만큼 태엽을 받는다. 태엽은 다시 뽑기(1)와 장치 옮기기(1)에 쓴다.
6. 장날을 넘길 때마다 부적 3개 중 하나를 고른다.

## 코드 구조

| 파일 | 역할 |
| --- | --- |
| `dist/guseulbi-engine.mjs` (286줄) | 화면 없이 도는 규칙과 물리. 좌표는 논리 크기 360×560. |
| `dist/guseulbi-data.mjs` (123줄) | `TAGS`, `GADGETS`, `RELICS`. 장치 효과는 훅 함수로 적는다. |
| `dist/guseulbi.mjs` (444줄) | 화면. DOM 패널과 캔버스 그리기, 입력, 저장, 소리. |
| `dist/guseulbi.css` (104줄) | 레이아웃과 색. |

### 엔진 (`guseulbi-engine.mjs`)

- 상수: `W=360, H=560, RB=7.5`(구슬), `RG=14`(장치), `RP=3.5`(못), `STAGES=8`, `BASE_DROPS=5`, `BIN_Y=500`, `TOP_Y=26`, `QUOTAS`(7행).
- `SLOTS`: 9줄 격자 50칸(짝수 줄 6칸, 홀수 줄 5칸, 가로 50·세로 44 간격). `BOARDS`의 `has`가 판마다 쓰는 칸을 고른다. `layout(id)`가 칸 목록과 인접 칸(거리 58 미만)을 돌려준다.
- 판 진행: `newRun` → `pick`/`unpick`/`reroll`/`skip` → `place` → `startDrop` → `stepDrop` 반복 → `endDrop`. `move`, `scrap`은 장치 옮기기와 치우기. `runDrop`은 화면 없이 낙하 한 번을 끝까지 돌린다.
- `run.phase`: `draft`(장치 고르기) → `place`(칸 고르기) → `aim`(겨냥) → 낙하 → `draft` 또는 `relic`(부적 고르기) 또는 `over`/`won`.
- 물리는 1/240초 고정 단계다. 구슬끼리는 충돌하지 않는다. 멈춘 구슬은 1초 뒤 튕겨 주고 25초가 지나면 거둔다. 동시 구슬 24개, 낙하당 생성 40개가 상한이다.
- 난수는 `run.rs`에 저장된다. 낙하 중에는 `sim.rs` 사본을 쓰고 `endDrop`에서 되돌려 쓴다. 그래서 낙하 도중 새로고침하면 그 낙하는 없던 일이 되고, 같은 자리에 다시 떨어뜨리면 결과가 같다.
- `sim.events`에 화면용 사건이 쌓인다. 종류는 `earn`, `hit`, `pin`, `wall`, `exit`, `blast`, `spawn`, `warp`. `sim.quiet`이면 쌓지 않는다.

### 장치 훅 (`guseulbi-data.mjs`)

- `hit(E,g,b,depth)` 구슬이 맞았을 때(연쇄 발동이면 `depth>0`, 이때 `b`의 위치는 그 장치 근처가 아닐 수 있다), `start`/`end` 낙하 시작·종료, `tick` 매 물리 단계, `stage` 새 장날, `beside` 인접 장치가 울렸을 때.
- `g.st`는 판 내내 저장되는 상태, `g.d`는 낙하 한 번 동안의 상태다.
- 화면용 선택 속성: `face(g)` 상태에 따라 바뀌는 아이콘, `badge(g)` 장치 아래 작은 글씨, `solid(g)` 충돌 여부.
- 엔진이 직접 읽는 속성: `kick`(세게 튕김), `fling`(가운데로 띄움), `pull`(끌어당김), `forge`(인접 금속 두 배).
- 계열은 `metal`, `life`, `fire`, `water`, `magic`. 희귀도 `rare`는 1~3.

### 화면 (`guseulbi.mjs`)

| 줄 | 내용 |
| --- | --- |
| 14–25 | 저장 불러오기와 쓰기. 키 `guseulbi-v1`. |
| 29–48 | 알림(`say`)과 합성음(`beep`, `fanfare`). |
| 50–73 | 처음 화면 `title()`. 판 고르기, 이어 하기, 기록. |
| 75–105 | 놀이 화면 뼈대 `play()`와 캔버스 크기 맞춤 `fit()`. |
| 107–161 | 카드 HTML과 `refresh()`. 단계별 패널 내용을 여기서 만든다. |
| 163–200 | 캔버스 입력 `down()`과 키보드(←/→ 겨냥, 스페이스 낙하). |
| 201–237 | 대화상자: 장치 살펴보기, 놀이 방법, 도감, 메뉴. |
| 238–251 | 기록 갱신 `record()`와 새 판 시작 `begin()`. |
| 252–296 | 버튼 행동 `act()`와 클릭 위임. 버튼은 `data-act`, 카드는 `data-pick`. |
| 297–327 | 사건 소비 `consume()`과 낙하 정산 `settle()`. |
| 328–417 | 캔버스 그리기 `draw()`, `ball()`. |
| 418–440 | 프레임 루프. 빠르기에 따라 물리 단계를 여러 번 돌린다. |

- 화면은 DOM 패널(상단 HUD, 아래 또는 오른쪽 패널, 대화상자)과 캔버스(판) 둘로 나뉜다. 카드·버튼·도감은 DOM이고, 못·장치·구슬·숫자 연출은 캔버스다.
- `window.guseulbi`에 `run`, `sim`, `ui`, `store`가 노출되어 있다. 브라우저 검사가 이것으로 상태를 읽는다.
- 저장 형식: `{run, best:{stage,total,wins,runs}, opt:{speed,sound}, taught}`. `run`은 엔진의 판 객체 그대로다. 필드를 바꾸면 `load()`의 검사(`run.v===1`)와 함께 버전을 올린다.

## 지켜야 할 것

- 엔진에서 `Math.random`과 DOM을 쓰지 않는다. 화면은 `run`을 엔진 함수로만 바꾼다(예외는 포기 시 `run.phase='over'` 한 줄).
- 캔버스 좌표는 항상 논리 크기 360×560이다. 화면 크기는 `fit()`이 `.board` 상자에 맞춰 정한다. 칸 위치나 반지름을 바꾸면 물리와 난이도가 달라지므로 엔진 검사를 다시 돌려 통과율을 본다.
- 세로 화면에서 `.side` 높이를 고정해 두었다(`min(296px,44dvh)`). 단계마다 패널 높이가 달라져 판 크기가 출렁이는 것을 막기 위해서다. 패널 내용을 늘리면 이 값과 함께 본다.
- 장치 아이콘은 이모지다. 비교적 최근 이모지는 일부 기기에서 안 보여서 일부러 피했다. 이모지를 추가할 때는 오래된 Android에서도 나오는 것만 쓴다.
- `qa/serve.cjs`는 파일 이름 규칙에 맞는 것만 내보낸다. `dist` 바로 아래 또는 `art/`, `audio/` 아래에 영문·숫자·`-`·`_`·`.` 이름으로 둔다.
- 화면 구조를 바꾸면 `qa/guseulbi-browser.cjs`가 쓰는 선택자(`[data-act]`, `[data-pick]`, `[data-board]`, `dialog`, `canvas`, `.title h1`, `.ledger`, `.codex`)를 함께 맞춘다.

## 현재 UI의 약점과 다음 작업 후보

사용자가 요청한 방향은 "UI 등 작업"이다. 아래는 Claude가 본 약점이고, 우선순위는 사용자와 정한다.

1. **넓은 화면이 허전하다.** 판이 가운데 열에 작게 놓이고 오른쪽 패널 아래가 비어 있다(`wide-*.png`). 부적과 수익 장부를 상시 보여 주는 열을 두거나 판을 키울 여지가 있다.
2. **가로 휴대폰은 검증하지 않았다.** 넓은 화면 규칙이 `min-width:860px`라서 844×390에서는 세로용 배치가 그대로 적용된다. 판이 매우 작아질 것으로 보인다.
3. **장치 그림이 이모지다.** 기기마다 모양이 다르고 게임만의 인상이 약하다. 다른 게임처럼 자체 스프라이트(WebP 시트)로 바꾸는 것이 가장 큰 개선이다. `draw()`의 `fillText` 한 곳과 카드의 `.ico`를 바꾸면 된다.
4. **연출이 단순하다.** 떠오르는 숫자, 고리, 장치 번쩍임뿐이다. 장날 통과, 큰 수익, 금고 개방, 부화, 분열 같은 순간의 연출과 낙하 결과 요약이 없다. `wall` 사건은 화면에서 아직 쓰지 않는다.
5. **소리가 합성음뿐이다.** `beep()` 하나로 모든 소리를 낸다. 음소거는 메뉴 안에만 있다.
6. **배치할 때 정보가 부족하다.** 칸을 고를 때 인접 범위나 시너지 대상이 보이지 않는다. 장치를 살펴볼 때도 판 위에 범위를 그려 주지 않는다.
7. **겨냥이 불편할 수 있다.** 터치로 끌면 손가락이 구슬을 가린다. 미세 조정 버튼이나 확대 표시가 없다.
8. **휴대폰 카드가 좁다.** 3열 카드에 설명이 4~5줄로 접힌다. 선택지가 4개(넓은 진열대 부적)면 2×2가 되어 패널을 스크롤해야 한다.
9. **첫 안내가 글뿐이다.** 놀이 방법 대화상자 하나다. 단계별 안내나 첫 판 유도가 없다.
10. **접근성.** 판 상태는 캔버스에만 그려져 화면 낭독기로 읽을 수 없다. 키보드로는 겨냥과 낙하만 되고 칸 선택은 안 된다. 동작 줄이기는 CSS 전환만 끄고 캔버스 연출은 그대로다.
11. **진행 정보.** 다음 장날 목표, 남은 낙하의 시각 표시, 낙하별 수익 기록이 없다.

UI 밖의 남은 일: 계정 동기화(지금은 이 브라우저에만 저장. 다른 게임은 `balatro-save.mjs`의 `connect`를 쓴다), 단일 파일판(`tools/build-*-local.mjs` 방식), 게임 안내 문서, Pages 워크플로에 `node qa/guseulbi-run.mjs` 추가.

## 난이도 참고

시너지를 고려하지 않는 봇의 장날별 통과율이다(150판, `node qa/guseulbi-run.mjs 150`).

| 봇 · 판 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 무작위 · 온 마당 | 62% | 31% | 13% | 5% | 2% | 1% | 1% | 1% |
| 꼼꼼 · 온 마당 | 95% | 79% | 51% | 31% | 20% | 11% | 8% | 5% |
| 꼼꼼 · 뒷산 | 84% | 66% | 46% | 19% | 12% | 6% | 3% | 1% |
| 꼼꼼 · 모래시계 | 89% | 66% | 47% | 31% | 21% | 12% | 10% | 7% |

사람이 해 본 결과는 아직 없다. 목표 금액은 `QUOTAS` 한 줄로 조정한다.

## 검사 범위

- `qa/guseulbi-run.mjs`: 같은 씨앗의 재현성, 저장 후 이어 하기의 결과 일치, 모든 장치와 부적을 한 판에 올렸을 때 낙하 종료, 봇 완주.
- `qa/guseulbi-browser.cjs`: 로비에서 진입, 판 고르기, 놀이 방법, 고르기·놓기·겨냥·낙하, 부적, 장치 살펴보기, 메뉴, 도감, 새로고침 후 이어 하기, 넓은 화면에서 판 끝까지. 콘솔 오류와 이 게임 파일의 요청 실패가 있으면 실패한다.
- 검사하지 않은 것: 가로 휴대폰, 실제 터치 기기, Safari, 소리, 장치 옮기기와 치우기의 화면 동작, 포기.

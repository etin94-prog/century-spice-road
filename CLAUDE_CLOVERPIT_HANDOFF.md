# 클로드 인수인계 · 카드 로그라이크 / 클로버핏

2026-12-07 작성 · 마지막으로 공개 플레이를 확인한 게임 코드 기준 `105df63`

## 바로 시작하기

사용자는 카드 로그라이크 안에서 CloverPit의 플레이, 부적, 해금, 확률, 감방, 이야기와 연출을 실제 플레이에 최대한 가깝게 재현한 뒤 계속 확장하려 한다. 기존 플레이와 수집 기록을 유지하고, 원작 자료로 확인한 사실과 웹 버전에서 정한 값을 구분해 한국어로 보고한다.

**작업할 곳은 `C:\Boardgame\cloverpit`이다.** 이 문서의 경로와 명령은 별도 표시가 없으면 이 폴더 기준이다. 시작할 때 아래 순서로 확인한다.

1. `git status -sb`, `git remote -v`, `git log -3 --oneline`으로 위치와 미커밋 변경을 확인한다.
2. `CLOVERPIT.md`에서 플레이 흐름을 읽고 `CLOVERPIT-CHARMS.md`에서 부적별 내부 키, 수치, 조건, 알려진 차이를 찾는다. [공개 게임](https://etin94-prog.github.io/century-spice-road/cloverpit.html)과 [게임 목록](https://etin94-prog.github.io/century-spice-road/#roguelike)도 참고한다.
3. 아래의 규칙 시험을 먼저 실행한다. 로컬 화면을 보려면 별도 터미널에서 `python -m http.server 8765 --bind 127.0.0.1 --directory dist`를 실행하고 [로컬 게임](http://127.0.0.1:8765/cloverpit.html)을 연다. Python이 없다면 기존 정적 서버로 `dist`를 제공해도 된다. 파일을 직접 열면 브라우저가 WebGL 이미지 재질을 차단할 수 있다.

### 폴더를 혼동하지 않기

- 전용 브랜치는 `codex/cloverpit`이고 원격은 [etin94-prog/century-spice-road](https://github.com/etin94-prog/century-spice-road)이다. 여러 게임이 배포 브랜치 `main`을 공유한다.
- `C:\Boardgame\spice-road`에도 이전 작업에서 복사한 파일이 있다. 공용 파일과 다른 게임의 미커밋 변경이 많다. `spice-road-claude`에도 별도 작업이 있다. 이 폴더들의 상태를 전용 작업 트리에 덮어쓰지 않는다.
- 최상위 사본은 `C:\Boardgame\CLAUDE_CLOVERPIT_HANDOFF.md`, 저장소용 원본은 `C:\Boardgame\cloverpit\CLAUDE_CLOVERPIT_HANDOFF.md`다. 이후 수정하면 두 문서의 날짜와 기준 커밋도 맞춘다.

## 2026-12-07 클로드 작업분 (미커밋)

원작 위키 수치로 핵심 규칙을 맞췄다. 자세한 값은 `CLOVERPIT.md`의 "2026-12-07 원작 수치 반영"에 있다. 같은 날 전체 화면 버튼과 가로 화면 전용 배치(`dist/cloverpit-machine.css` 끝부분, `cloverpit-view.js`의 `full` 동작)를 더해 `main`에 배포했다.

- 배당 공식에서 칸 수 곱 제거, 스핀·재입고 비용과 납부 보상을 기한표로 교체, 전화 세 종류의 선택지와 교체 비용, 특성 확률, 기억 카드 8종 추가. 수정 파일은 `dist/cloverpit-{data,catalog,engine,effects,view}.js`.
- 배당이 3~5배 낮아져 난도가 크게 올랐다. 단순 자동 진행은 300판 중 206판이 1기한에서 끝난다. 원작 체감과 같은지는 실플레이로 확인이 필요하다.
- `qa/cloverpit-parity.cjs`를 추가했다. `qa/cloverpit.cjs`와 `qa/cloverpit-reference.cjs`의 자동 진행은 새 전화 선택지를 고르고, 서랍 두 칸 뒤 오래된 상처 카드를 쓰며, 흰 전화를 노릴 때 납부액을 채운 뒤 남은 라운드를 돌린다.
- 남은 차이: 기억 카드 묶음 제안과 나머지 카드, 1기한 행운 스핀 고정 순서, 남긴 라운드의 코인 보상, 부적별 가격·수치 대조(아래 제안 1, 2는 그대로 유효).

## 마지막 배포에서 확인한 범위

- [26371cc](https://github.com/etin94-prog/century-spice-road/commit/26371cc)에서 해금, 확률, 부적 효과, 전화, 감방과 슬롯을 수정했다. [105df63](https://github.com/etin94-prog/century-spice-road/commit/105df63)에서 철문 밖 3D 통로와 승강기 조작을 추가했다.
- 개별 배포가 대기열에서 교체됐다. 두 변경을 포함한 [Pages 실행 47637634321](https://github.com/etin94-prog/century-spice-road/actions/runs/47637634321)이 성공했다. 당시 공개 게임 파일 15개를 로컬과 대조했다. 공개 주소에서 목록 진입, 감방 이동, 상점, 스핀, 새로고침 복원을 확인했다. 흰 열쇠 경로는 결말 직전 저장을 별도 브라우저에 주입해 통로 이동과 상승을 확인했다.
- 이번 문서 작성 때 규칙 시험 4개를 다시 실행해 통과했다. 브라우저와 공개 주소 결과는 직전 배포에서 얻은 기록이다. 작성 시 로컬에 기록된 `origin/main`과 비교했을 때 클로버핏 게임 파일의 차이는 없었다. 이후 원격 상태는 다시 확인한다.

## 구현 지도로 보는 수정 위치

| 파일 | 역할과 수정 지점 |
| --- | --- |
| `dist/index.html`, `dist/cloverpit.html` | 카드 로그라이크 진입 링크와 게임 스크립트 로드 순서. 정적 파일이 그대로 서비스된다. |
| `dist/cloverpit-data.js` | 무늬 순서, 기한별 부채·가격·보상, 패턴 좌표, 기존 부적과 대사. 일부 전화·결말은 엔진에서 추가한다. |
| `dist/cloverpit-catalog.js` | 원작 참고 항목 198개, 이름 있는 조합 27개, 특성·변형 명칭. 항목 배열은 이름, 티켓 가격, 설명, 아이콘, 충전 한도, 등급 또는 경로 순이다. |
| `dist/cloverpit-progress.js` | 별도 수치 조건을 쓰는 109개 항목. `rules`, `record`, `open`, `describe`, `scored`를 함께 확인한다. |
| `dist/cloverpit-engine.js` | `start/restart`, `act/applyAction`, 난수, 부채, 전화, 납부, 파산 타이머, 결말. `act`가 성공한 뒤 지급 능력과 해금을 갱신한다. |
| `dist/cloverpit-effects.js` | 부적의 실제 효과. 상점 후보, 충전, 판매, 수술, 스핀 전후 처리, 정산, 기한 종료가 분리돼 있다. 도감 문구만 바꿔서는 효과가 달라지지 않는다. |
| `dist/cloverpit-view.js` | 착석 화면, 픽셀 무늬, 대화창, 입력, 자동 저장, 합성음, 이야기와 결말 장면. 과대망상 카드 표시도 여기서 추가한다. |
| `dist/cloverpit-room.js` | 직접 구현한 WebGL 감방과 결말 통로. 시설 위치·충돌·선택, WASD, 터치 패드, 드래그, E 사용, WebGL 실패 시 바로가기. |
| `dist/cloverpit.css`, `cloverpit-cell.css`, `cloverpit-machine.css` | 같은 폴더에서 이 순서로 적용한다. 슬롯의 실제 버튼 위치와 모바일 크기는 마지막 파일에서 조절한다. |
| `dist/cloverpit-*.webp` | room은 착석 배경, hall은 복도 장면, cabinet은 기계 정면이다. atlas의 좌상·우상·좌하·우하는 벽, ATM, 서랍, 하늘이다. UV와 CSS 배경 위치를 함께 확인한다. |

**한 스핀을 추적할 때** `act('spin')` 경로에서 `generate → pre / stats / natural / shape / special → score → beforeScore / payout / afterScore` 순서로 읽는다. 마지막 스핀은 `settle → roundEnd`로 정산한다. 납부에는 별도 `paid` 처리가 있다. 화면은 엔진 결과를 먼저 저장하고 릴 애니메이션을 재생한다. 연출에서 당첨을 다시 계산하지 않는다.

## 저장 호환과 분기

- 브라우저의 같은 출처에 `board.cloverpit.v1` 한 칸을 쓴다. 로컬 서버, 파일 URL, 공개 사이트의 저장은 분리된다. 사용자 저장으로 시험하지 말고 새 Playwright 컨텍스트를 쓴다.
- 코인은 `BigInt`다. 복제와 저장에는 `Pit.encode/decode`를 쓴다. 난수는 `s.seed`로 재현된다. 규칙 변경 시 같은 시드와 입력 순서를 남긴다. 기존 부적 키, 무늬 인덱스, 저장 필드를 바꿀 때 이전 저장을 읽는 경로도 시험한다.
- `s.meta`는 판을 넘겨 유지한다. `meta.seen`은 발견, `meta.known`은 이전 저장의 발견 항목 보존에 사용한다. `meta.metrics`는 누적 또는 한 판 최고치, `s.metrics`는 이번 판 수치다. `run:` 조건은 서로 다른 판을 합산하지 않는다. `s.fx.daily`와 `s.fx.round`는 초기화 시점이 다르다.
- 기본 상점은 원작 참고 모드다. 기존 32개까지 합치면 도감 230개다. 팔다리는 한 항목으로 집계하지만 수술은 왼팔·오른팔·왼다리·오른다리를 구별한다. 198은 이 구현의 분류 기준이다.
- 서랍은 5~8기한 납부로 한 판에 한 칸씩 연다. 맡긴 물건의 다음 판 변환이나 특수 숫자로 조각을 얻는다. 팔다리와 두개골을 모으면 열쇠 지급 기한이 정해진다. 정확한 경계는 `piece`, `keyDay`, `key`에서 확인한다.
- 붉은 제안 수락 없이 붉은 전화 세 번을 실제로 확인하고 넘긴 뒤 네 번째 붉은 전화를 받으면 흰 전화와 999가 열린다. 이미 든 열쇠도 바뀐다. 일반 탈출은 `loop`, 지상층은 `dawn`, 추락은 `fall`, 종말 합성은 `apocalypse`다. 벽 숫자와 기이한 시계는 지상층과 연결된다.
- 현재는 철문에서 `exit`를 실행할 때 결말을 기록한다. 이후 3D 통로와 승강기는 재생 가능한 연출이다. `s.scene`은 저장되지만 걷던 좌표는 저장되지 않는다. 파산 카운트다운은 절대 시각 `expires`를 써서 새로고침해도 이어진다.

## 다음 작업 제안

아래 순서는 원작 일치도를 높이기 위한 제안이다. 사용자가 새 우선순위를 주면 그 요청부터 진행한다.

1. **부적 발동과 중첩을 수치로 검증한다.** 타로, 행운의 전달자, 스페이드 에이스는 `afterScore`의 발동 수 집계가 근사값이다. 먼저 고정 배열에서 단독 발동, 동시 발동, 반복 정산을 나눠 예상 배당과 다음 스핀 효과를 시험한다. 등급 카드, 변형이 겹친 칸, 판매·서랍·합성 후 남는 보너스도 확인한다.
2. **상점과 해금의 실제 경로를 확인한다.** 현재 등급 가중치 100/90/65/35, 특성 16%, 복수 변형 후보의 우선순위는 근사값이다. 조건값을 직접 주입하는 시험과 실제 구매·판매·패턴 발생으로 해금하는 시험을 구분한다. 원작 버전, DLC, 영상 시각, 관측 횟수와 확신 정도를 대조표에 추가한다.
3. **기억 카드와 전화를 확장한다.** 현재 빈 카드·인쇄소·금고·꿈·새벽·과대망상 6종이다. 수집가 조건은 이 6종을 기준으로 대체했다. 카드 추가 시 `unlocked`, 시작 보너스, 화면의 배열 순서 기반 잠금 안내, `cards` 판정의 고정 숫자 6을 같이 수정한다. 전화 선택지, 출현 빈도와 거절 처리도 확인한다.
4. **영상과 같은 시점에서 화면을 비교한다.** 묶음 선택, 레버 강조, 마지막 릴, 정산, 전화색 변화, 승강기 순으로 캡처한다. 감방과 통로는 3D이고 착석 슬롯과 시설 조작은 DOM 화면이다. 모바일 조작 영역, 시설 근접 선택, 좁은 화면의 긴 숫자, 저사양 WebGL 대체 경로를 확인한다.
5. **이야기와 연출을 보강한다.** 대사·녹음 기록은 한국어로 새로 쓴 텍스트이고 효과음은 합성음이다. 원작 전체 대사·음성·컷신의 일치 여부는 미확인이다. 분기 조건과 장면 순서를 먼저 대조하고 별도 제작한 이미지·소리로 보완한다.

부적 하나를 수정할 때는 도감 수치, 실제 효과, 해금 이벤트, 설명, 회귀 시험, `CLOVERPIT-CHARMS.md`의 해당 행을 함께 갱신한다. 대조표는 정적 문서다. 원작과 같은 결과를 확인한 사례와 자체 구현에서만 확인한 사례를 분리한다.

## 시험 실행

전용 폴더에서 PowerShell로 실행한다. 아래 규칙 시험은 Node.js만 있으면 된다. 직전 환경은 Node 24였다.

```powershell
Set-Location C:\Boardgame\cloverpit
foreach ($test in 'cloverpit','cloverpit-expansion','cloverpit-progress','cloverpit-reference','cloverpit-parity') {
  node "qa/$test.cjs"
  if ($LASTEXITCODE) { throw "$test failed" }
}
```

| 시험 | 보장 범위 |
| --- | --- |
| `cloverpit` | 패턴, 거래, 저장, 파산, 기존 모드 다회차 경로 |
| `cloverpit-expansion` | 198개 항목 실행·저장, 이름 있는 조합과 일부 효과. 모든 조합의 배당 일치는 미검증 |
| `cloverpit-progress` | 해금 임계값, 특수 숫자와 황금 변형 표본, 전화·부채·수술. 고정 시드 2만 회에서 666이 304회 나온 것은 웹 엔진 측정값 |
| `cloverpit-reference` | 새 저장에서 원작 참고 상점으로 두 탈출 결말에 도달하는지 자동 진행 |

브라우저 시험은 Playwright와 Chrome을 사용한다. 아래 `NODE_PATH`는 이 PC에서 사용한 경로다. 다른 환경에서는 설치된 Playwright 경로로 맞춘다. 이전에 설정된 `GAME_URL`이 있다면 로컬을 시험할 때 해제한다.

```powershell
$env:NODE_PATH = Join-Path $HOME '.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
$env:CLOVER_SHOTS = 'C:\Boardgame\reports'
Remove-Item Env:GAME_URL -ErrorAction SilentlyContinue
foreach ($test in 'browser','room-browser','cabinet-browser','story-browser') {
  node "qa/cloverpit-$test.cjs"
  if ($LASTEXITCODE) { throw "$test failed" }
}
```

- 순서대로 네 화면 크기의 기본 플레이, PC·모바일 감방, HTTP 재질·변기·레버, 목록 진입·서랍·두 결말·기한 만료를 검사한다. 이야기 시험은 분기 직전 상태를 주입한다. 브라우저 캡처는 같은 이름으로 갱신되므로 비교용 이전 화면은 먼저 별도 보관한다.
- `C:\Boardgame\reports\pit-public.cjs`와 `pit-version.cjs`는 이 PC에만 있는 공개 사이트 점검 도구다. `C:\Boardgame`에서 실행한다. 후자는 비교할 로컬 폴더와 캐시 구분값에 이전 버전이 들어 있으므로 새 배포에 맞춘다.
- 다음 배포 요청이 있을 때는 `git fetch origin main` 후 전용 브랜치의 차이를 살펴 최신 변경을 보존한다. 관련 파일만 커밋하고 `git push origin HEAD:refs/heads/main`으로 반영한다. 충돌 시 강제 푸시하지 않는다. 문서만 요청받은 경우 게임 재배포는 필요 없다.
- `.github/workflows/pages.yml`은 저장소 전체를 검사한다. 대기 작업이 취소되면 후속 커밋에 내 변경이 포함됐는지와 실제 배포 성공을 확인한다. 마지막으로 공개 파일과 플레이를 확인한다.

## 비교 자료

- [Steam 한국어 소개](https://store.steampowered.com/app/3314790/CloverPit/?l=koreana) · [사용자가 제공한 유튜브 검색](https://www.youtube.com/results?search_query=%ED%81%B4%EB%A1%9C%EB%B2%84%ED%95%8F+%EA%B3%B5%EB%9E%B5)
- [실제 플레이 1분 20초](https://www.youtube.com/watch?v=eb3afuBrdx4&t=80s) · [4분 15초](https://www.youtube.com/watch?v=eb3afuBrdx4&t=255s) · [비밀 결말 영상](https://www.youtube.com/watch?v=UJZ7QH9dfxo)
- [한국어 부적 목록](https://namu.moe/w/CloverPit/%EB%B6%80%EC%A0%81) · [영문 부적 목록](https://cloverpit.wiki.gg/wiki/Lucky_Charms) · [행운과 전화 분석](https://steamcommunity.com/sharedfiles/filedetails/?id=3577735332) · [흰 전화 분기](https://cloverpit.wiki.gg/wiki/999)
- 이 PC의 `C:\Boardgame\reports`에 비교용 `frames-80.jpg`, `frames-255.jpg`, `secret-end.jpg`와 구현 화면 `pit-bridge.png`가 있다. 참고용 영상 캡처는 배포 파일에서 제외한다.

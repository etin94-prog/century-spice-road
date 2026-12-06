# 감보난자 개발 인수인계

2026-12-06 기준. 사용자는 원작과 최대한 비슷한 기본판을 먼저 만든 뒤 이 시스템을 확장할 계획이다. 기존 카드 로그라이크 메뉴에서 발라트로 옆의 감보난자로 진입한다.

- [공개 실행 주소](https://etin94-prog.github.io/century-spice-road/gambonanza.html) · [런처](https://etin94-prog.github.io/century-spice-road/index.html#roguelike)
- [게임 안내](GAMBONANZA.md) · [규칙 대조](GAMBONANZA-AUDIT.md) · [화면 대조](GAMBONANZA-VISUALS.md) · [200종 연출 대조](GAMBONANZA-CUES.md) · [아이콘 모음](GAMBONANZA-ICONS.png)
- [사용자 지정 영상 56분 16초](https://www.youtube.com/watch?v=Azuw_D-_RW4&t=3376s) · [공식 상점과 예고편](https://store.steampowered.com/app/3509230/Gambonanza/) · [공개 도감](https://game.wiki/gambonanza/gambits)

## 처음 확인할 동작

1. 시작 화면에서 갬빗 도감을 열고 천둥을 검색한다. 아이콘을 누르면 그림, 낙뢰, 합성음이 재생된다. 5열 2행, 20페이지다. 미발견 갬빗도 확인할 수 있다.
2. 첫 대국 배우기에서 c2 → c3 → b4 → b5, 퀸 승급 후 d3을 잡는다. 상점에서 천둥을 사면 다음 판부터 폰 포획 시 상대 차례가 생략된다.
3. 진행 중 새로고침, 연출 건너뛰기, 음소거, 동작 줄이기를 확인한다. 판정과 저장이 재생보다 먼저 끝나므로 건너뛰거나 재접속해도 결과가 바뀌면 안 된다.

## 수정 위치

| 작업 | 파일과 주의점 |
| --- | --- |
| 룰과 AI | `dist/gambonanza-engine.mjs`에서 이동, 포획, 적 응수, 붕괴, 보상, 상점과 토큰을 처리한다. `record`가 한 입력의 이벤트를 수집한다. 미리보기와 AI 탐색에서 발동을 기록하지 않도록 주의한다. |
| 수치와 내용 | `dist/gambonanza-balance.mjs`에 진형과 추첨 가중치, `dist/gambonanza-data.mjs`에 이름·설명·가격, `dist/gambonanza-progress.mjs`에 해금 조건이 있다. 일반 런과 강화 AI의 기록 처리가 다르다. |
| 화면과 입력 | `dist/gambonanza.mjs`, `dist/gambonanza.css`, `dist/gambonanza.html`을 본다. `present`가 판정 후 연출과 렌더링을 조율한다. 도감은 `pageBook`, `showEntry`, `listen`에서 처리한다. |
| 아이콘·시간·음 | `dist/gambonanza-signatures.mjs`의 카드 ID별 그림, 색, 동작, MIDI 음높이, 접근·발동 ms를 조절한다. `dist/gambonanza-performance.mjs`의 `perform`과 `score`를 도감과 실전에서 공유한다. `dist/gambonanza-fx.mjs`는 실제 대상 좌표, 연속 발동, 기물 이동과 추첨을 담당한다. 기물과 토큰 그림은 `dist/gambonanza-art.mjs`에 있다. |
| 저장·런처 | `dist/gambonanza-save.mjs`와 공용 `dist/balatro-save.mjs`를 사용한다. 웹은 계정별 `__gambonanza-v1:<owner>`, 파일판은 `gambonanza-v1`에 저장한다. 기존 ID는 저장·해금과 연결된다. 변경 시 이전 세이브 변환을 검토한다. `dist/index.html`에는 진입 링크와 로비 동기화가 있다. `dist/wallet.js`, `dist/account-sync.js`는 다른 게임도 사용한다. |

## 확인된 범위와 다음 작업 후보

- 원작 공개 탐색 화면 493장은 10초 간격이다. 공식 영상과 공개 도감을 추가로 비교했다. 게임 그림은 직접 구성한 SVG이고 음향은 Web Audio 합성이다. 200개 설정이 42가지 동작 유형을 공유한다. 원작 개별 음원, 프레임별 모션, 정확한 발동 시간은 미확인이다. 상시 효과는 획득과 도감에서 확인할 수 있으며 모든 판정에 시각 이벤트가 있지는 않다.
- 원작 AI 동점 처리, 일부 보상과 추첨 가중치, 복합 발동 순서, 최신 버전의 전체 배치는 추정이 남아 있다. 규칙 대조표에서 근거를 확인하고 버전·영상 시각·관측 횟수를 함께 기록하면 후속 비교가 쉽다.
- 다음 연출 보정은 동일한 판에서 카드 강조 시작, 대상 도착, 충격음 시작, 잔상 종료를 각각 측정하는 방식이 적합하다. 연출에서 대국 난수를 소비하지 않는다. 카드별 시간을 바꾸면 대조표도 갱신한다.
- 자동 검사는 저장을 공유하지 않는 브라우저 환경에서 진행했다. 실계정 두 기기 사이의 충돌 복구, 모든 갬빗 조합, 실제 모바일 성능은 추가 확인이 필요하다.

## 2026-12-06 안정성·조작감 작업

범위는 버그, 안정성, 터치 조작감, 성능이다. 원작과 더 같게 맞추는 작업은 하지 않았다. [커밋 5f2441b](https://github.com/etin94-prog/century-spice-road/commit/5f2441b)는 Pages 실행 47652542989에서 공개 배포까지 확인했다.

| 변경 | 위치 |
| --- | --- |
| 진행 중인 런 저장이 손상되어 `R.migrate`가 예외를 내면 런만 버리고 최고 기록·클리어·발견 기록을 유지해 시작 화면을 연다. 이전에는 모듈 실행이 멈춰 화면이 열리지 않았다. | `dist/gambonanza.mjs` 상단 |
| 교착 시 되돌릴 `checkpoint`가 없는 이전 저장은 런 데이터를 비우지 않고 런 종료로 처리한다. | `dist/gambonanza-engine.mjs`의 `check` |
| 탭이나 앱을 벗어나면 진행 중인 연출을 끝내고 끌던 기물 잔상을 지운다. 판정은 이미 저장되어 있다. | `dist/gambonanza.mjs`의 `visibilitychange` |
| 터치로 상품 설명을 띄운 뒤 다른 곳을 누르면 설명과 구매 대기를 해제한다. | `dist/gambonanza.mjs`의 `pointerdown` 캡처 |
| `pointer:coarse`에서 상단·조작·업그레이드·다음 버튼 최소 42px, 상점 고정 버튼 터치 범위 약 45px, 고정 배경 해제, 길게 누르기 선택 방지. | `dist/gambonanza.css` 끝 |

검증 결과
- 기존 규칙 34개, 시드 15 봇 런, 브라우저 4개 해상도, 모션, 200종 연출 검사를 모두 통과했다.
- 엔진 무작위 검사 약 4,600판(난이도 0~5, 강화 AI 포함)에서 예외, NaN, 멈춘 단계, AI 탐색의 상태 변경, 같은 시드 재현 불일치, 저장 후 이어하기 불일치가 없었다. 가장 느린 입력은 11.6 ms였다.
- 390×844 터치 화면 무작위 입력 2,100회에서 페이지 오류가 없었다. 손상 저장 3종과 공개 사이트 첫 이동도 확인했다.
- CPU 4배 감속에서 일반 탭 처리는 약 0.1~0.3초다. 첫 탭은 AudioContext 생성 때문에 약 0.4초가 걸린다. 사용자 입력 안에서 만들어야 하므로 그대로 두었다.
- Playwright에서 `hasTouch`를 켜도 페이지 이동 뒤 `pointer:coarse`가 꺼지는 경우가 있다. 터치 CSS는 해당 미디어가 맞는 상태에서 계산값 42px를 확인했다. 실기기 확인은 남아 있다.

남은 판단
- 2026-12-07 사용자 요청으로 교착 판정을 바꿨다. 이제 위험 칸이 아닌 곳으로 갈 수 있는 이동이나, 위험 칸이 아닌 곳에 둘 수 있는 예비 투입이 하나라도 있으면 교착이 아니다(`check`). 예전에는 판이 비었을 때만 예비 투입을 셌다. 무작위 300판 기준 교착 144회 중 13회가 이 변경으로 빠진다. 남은 대기만 있는 경우(65회)와 위험 칸 이동만 있는 경우(36회)는 여전히 교착이다. 검사 `a reserve piece that can still land prevents a stalemate`를 추가했다.
- 2026-12-07 승리 정산 때 기물이 구멍 칸에 놓이던 문제를 고쳤다. `settle`이 기물을 배치 칸으로 되돌리기 전에 구멍·경고 칸·지연 붕괴를 비운다. 승리 연출은 이벤트로 재생되고 보상 화면에는 판이 없어 화면 차이는 없다. 정산 직후 예비 기물이 놓이는 칸이 달라져 봇 결과가 바뀌었다. 시드 1~40의 평균 승리는 10.4로 수정 전과 같다. 시드 15는 더 이상 클리어하지 않아 `qa/gambonanza-run.mjs` 기본 시드를 27로 바꿨다. 검사 `after a win no surviving piece returns onto a collapsed square`를 추가했고, mask 검사는 붕괴를 이벤트 기록으로 확인하도록 고쳤다.
- 손상 저장 처리와 checkpoint 없는 교착은 임시 스크립트로 확인했으며 `qa/` 검사에는 아직 추가하지 않았다.
- 배포 공용 단계인 "Check mobile touch and previous release rooms before publishing"이 커밋 5f2441b 단독 실행에서 한 번 실패했다. 감보난자 파일을 쓰지 않는 단계이며 다음 실행에서 통과했다. 로그는 로그인 없이 볼 수 없었다.

## 빌드와 검증

저장소 루트에서 실행한다. 단일 HTML은 생성물이므로 원본 모듈을 수정한 뒤 다시 만든다. 새 모듈을 추가하면 빌드 스크립트의 import map도 확인한다.

```powershell
node tools/build-gambonanza-local.mjs
node --test qa/gambonanza.mjs
node qa/gambonanza-run.mjs
node qa/gambonanza-browser.cjs
node qa/gambonanza-motion.cjs
node qa/gambonanza-cues.cjs
```

- 최초 배포 준비와 2026-12-06 안정성 작업 후 모두 규칙·연출 검사 34개가 통과했다. 2026-12-07 교착 판정 변경 후에는 35개가 통과했다. 같은 날 정산 구멍 수정 후에는 36개가 통과하고, 기본 시드 27은 491회 입력으로 25승을 기록했다. 시드 15는 487회 입력으로 25승을 기록했다.
- 브라우저 검사는 Playwright와 Chrome을 사용한다. 필요하면 `NODE_PATH`와 `CHROME_PATH`를 설정한다. 선택 환경변수 `GAMBONANZA_SHOTS`에 기존 폴더를 지정하면 화면을 저장한다.
- 화면 검사는 1366×768, 390×844, 320×640, 844×390에서 웹과 파일판을 나눠 검사한다. 모션 검사는 드래그·승리·천둥·추첨 복구를, 도감 검사는 200종 접근·SVG·동작 설정·합성 파형·음소거·취소를 확인한다. 원작과의 동일성을 판정하는 검사는 없다.
- 수동 웹 검사는 `node qa/serve.cjs` 실행 후 `http://127.0.0.1:8088/index.html#roguelike`에서 한다. 단일 실행본은 `gambonanza-local.html`이다.
- 공유 저장소의 최신 `origin/main`과 변경 파일을 확인한다. `main` 푸시 후 `.github/workflows/pages.yml`이 공용 검사를 거쳐 `dist`를 GitHub Pages에 배포한다. 푸시와 실제 공개 반영은 각각 확인한다.

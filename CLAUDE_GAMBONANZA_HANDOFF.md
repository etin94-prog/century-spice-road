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

- 최초 배포 준비 시 규칙·연출 검사 34개가 통과했다. 시드 15는 487회 입력으로 25승을 기록했다.
- 브라우저 검사는 Playwright와 Chrome을 사용한다. 필요하면 `NODE_PATH`와 `CHROME_PATH`를 설정한다. 선택 환경변수 `GAMBONANZA_SHOTS`에 기존 폴더를 지정하면 화면을 저장한다.
- 화면 검사는 1366×768, 390×844, 320×640, 844×390에서 웹과 파일판을 나눠 검사한다. 모션 검사는 드래그·승리·천둥·추첨 복구를, 도감 검사는 200종 접근·SVG·동작 설정·합성 파형·음소거·취소를 확인한다. 원작과의 동일성을 판정하는 검사는 없다.
- 수동 웹 검사는 `node qa/serve.cjs` 실행 후 `http://127.0.0.1:8088/index.html#roguelike`에서 한다. 단일 실행본은 `gambonanza-local.html`이다.
- 공유 저장소의 최신 `origin/main`과 변경 파일을 확인한다. `main` 푸시 후 `.github/workflows/pages.yml`이 공용 검사를 거쳐 `dist`를 GitHub Pages에 배포한다. 푸시와 실제 공개 반영은 각각 확인한다.

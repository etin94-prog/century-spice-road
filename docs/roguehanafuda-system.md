# 로그 화투 시스템 문서

2026-12-06 인수인계 기준

## 실행과 파일 구조

작업 디렉터리는 `C:\Boardgame\balatro`다. 카드 로그라이크 메뉴의 **로그 화투**는 `dist/index.html#roguelike`에서 `dist/roguehanafuda.html`로 연결된다. 설치 없이 확인하려면 [오프라인 실행본](C:/Boardgame/balatro/roguehanafuda-local.html)을 브라우저에서 연다.

| 파일 | 담당 영역 |
|---|---|
| [rh-data.mjs](C:/Boardgame/balatro/dist/rh-data.mjs) | 48장 분류, 족보, 점수와 배수, 유물, 꽃잎 강화, 집세표 |
| [rh-game.mjs](C:/Boardgame/balatro/dist/rh-game.mjs) | 계약, 월별 배분, 매칭과 낙장, 고·스톱, 정산, 보상, 상점, 업적 |
| [rh-ui.mjs](C:/Boardgame/balatro/dist/rh-ui.mjs) | 조작, 화면과 대화상자, 판정 연출, 저장 및 이어하기 |
| [rh-sound.mjs](C:/Boardgame/balatro/dist/rh-sound.mjs) · [rh.css](C:/Boardgame/balatro/dist/rh.css) | Web Audio 합성음과 타격 시점, 화면 배치와 반응형 스타일 |
| [build-rh.cjs](C:/Boardgame/balatro/tools/build-rh.cjs) | 모듈, 화투 그림, 스타일 등을 오프라인 HTML 한 파일로 묶음 |
| [rh-catalog.mjs](C:/Boardgame/balatro/tools/rh-catalog.mjs) | 구현 데이터에서 유물·강화·특약 도감 생성 |

`dist`에 있는 로그 화투 모듈이 편집 대상이다. 루트의 단일 HTML은 빌드 결과다. 기본 그림은 `dist/art/worldwide/hwatu-classic/`의 WebP 48장이다. 기존 SVG는 설정에서 선택할 수 있다. 로그 화투와 51 Games 하나후다가 `hwatu-theme.mjs`의 그림·타격음 설정을 같은 브라우저에서 공유한다. 기본 타격음은 ‘찰싹’이며 `rh-sound.mjs`에서 합성한다.

## 계약과 월별 진행

1. `profile`은 누적 꽃잎, 도전 층, 설정, 업적과 현재 계약 `run`을 담는다. `start`는 시드와 덱을 만들고, 특약이 있으면 선택을 받은 뒤 `deal`로 패를 돌린다.
2. `play`는 손패를 내고 해결 큐를 만든다. `advance`가 바닥 매칭, 뒤집기, 득점, 낙장을 한 단계씩 처리한다. 후보가 둘이면 `choose`에서 기다린다. 패는 바닥이나 손패 대신 표시되는 후보 줄에서 선택할 수 있다. `held`에는 뒤집기 결과가 나올 때까지 보류한 짝을 담는다.
3. `score`는 봉쇄와 카드 수, 인장, 강화, 유물과 고 배수를 계산한다. `decision`에서 스톱하면 정산하고 고를 누르면 득점 기준을 저장한 뒤 계속한다. 손패가 끝날 때까지 새 득점이 없으면 나가리로 정산한다.
4. 납부 후 월간 패와 추가 유물 보상, 계절 유물, 장터를 거쳐 다음 달로 넘어간다. 3·6·9·12월에 족보 봉쇄가 있다. `embargo`의 별도 난수 흐름으로 예고가 상점 구매와 재진열의 영향을 받지 않는다. 10층은 12월 뒤 재징수까지 납부해야 완주한다.

기본 집세는 월 순서대로 1, 3, 6, 6, 20, 24, 48, 90, 180, 180, 360, 360점이다. 층 할증은 `rent`에서 3층 계절 말 ×1.25, 4층부터 매월 ×1.25, 8층부터 매월 ×1.8을 곱한 뒤 반올림한다. 위험한 족보 특약은 1월을 두 배로 만든다. 상점 화투 팩은 4냥에 다섯 장 중 한 장을 고른다. 계절별 희귀도, 꽃잎 비용, 유물 조건의 상세 수치는 구현 데이터와 [생성 도감](C:/Boardgame/balatro/docs/roguehanafuda-catalog.md)에서 확인한다.

## 저장과 호환성

파일 실행본은 브라우저 `localStorage`의 `roguehanafuda-v1`에 프로필 JSON을 저장한다. 웹판은 `rh-save.mjs`에서 발라트로의 버전 관리 저장 방식을 사용한다. 계정 서버 레코드는 `roguehanafuda-v2`이며, 기존 웹 저장은 이전 형식에서 가져온다. 충돌 시 기기와 서버 중 하나를 고르면 다른 기록을 기기에 백업한다. 테스트에는 별도 Chrome 프로필을 사용하고, 세이브 분석 시 값을 먼저 백업한다. 기존 저장은 `shakeNeedsRelic` 같은 나중에 추가된 필드가 없을 수 있다.

`phase`, `pending`, `queue`, `held`, 패 ID를 함께 보존해야 선택과 판정 중 새로고침을 복원할 수 있다. 덱의 원본과 월별로 배분된 패는 별도 객체다. 변경 후에는 게임을 새로 시작하는 경우와 기존 선택 화면을 복원하는 경우를 둘 다 확인한다. 엔진 판정은 `rh-game.mjs`에 두고, UI는 저장된 상태에 맞춰 화면을 그린다.

## 타격 연출

손패는 바닥패 모서리가 보이도록 겹쳐 붙는다. 뒤집는 동안 짝을 유지한 뒤 획득 칸의 실제 좌표로 옮긴다. `prepareStrike`로 오디오 버퍼를 준비하고 애니메이션과 타격음이 같은 시간 기준을 사용하도록 예약한다. 속도 설정과 모션 줄이기 환경에서도 패가 남거나 판정이 멈추지 않는지 확인한다. 합성음은 [시연 영상](C:/Boardgame/balatro/docs/roguehanafuda-matgo.mp4)과 [효과음 예시](C:/Boardgame/balatro/docs/roguehanafuda-sound.wav)에서 들어볼 수 있다.

## 변경 후 빌드

`C:\Boardgame\balatro`에서 아래 명령을 실행한다. 유물·강화·특약을 바꿨으면 도감을, 합성음을 바꿨으면 오디오 예시를 함께 갱신한다.

```powershell
node tools/build-rh.cjs
node tools/rh-catalog.mjs
node tools/rh-preview.mjs
```

화투 그림을 다시 만들 때는 `sharp`를 설치한 환경에서 `node tools/build-hwatu-classic.cjs`를 실행한 뒤 오프라인 HTML을 빌드한다. 출처와 라이선스는 같이 배포하는 `dist/art/worldwide/hana-sources.md`에 있다. 표지까지 다시 생성하려면 `node tools/build-rh.cjs --cover`를 사용한다. 검사 기준과 작업 순서는 [클로드 인수인계 문서](C:/Boardgame/balatro/docs/roguehanafuda-handoff.md)에 있다.

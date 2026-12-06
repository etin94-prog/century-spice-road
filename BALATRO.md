# 발라트로

Board Game Table의 **카드 로그라이크 → 발라트로**에서 시작하는 한국어 1인용 게임이다. 그래픽과 사운드는 이 구현을 위해 별도로 제작했다.

### 계정 저장과 이어하기

- 한 판만 바꾸려면 **플레이 → 런 시작**을 선택한다. 해금과 통계는 유지된다.
- 처음 상태로 돌아가려면 **설정 → 발라트로 기록 초기화**에서 `초기화`를 입력하고 **전체 기록 초기화**를 누른다. 다음 런은 튜토리얼이 기본 선택된다. 화면·소리 설정, 공용 칩, 다른 게임은 유지된다.
- 로그인 중이면 서버 동기화를 먼저 마친다. 초기화와 복구 모두 같은 아이디의 다른 기기에도 동기화된다. **설정 → 초기화 전 기록 복구**는 초기화한 브라우저에만 보관되는 직전 기록 한 개와 현재 기록을 맞바꾼다.

- 웹에서 테이블 아이디로 로그인하면 진행 중인 런 한 개, 손패와 선택, 상점, 해금, 챌린지, 통계, 설정을 함께 저장한다. 메인 메뉴의 **이어하기**로 돌아간다. 새 런으로 교체하면 이전 런은 끝난다.
- 기기에 먼저 기록하고 같은 아이디의 서버 기록과 동기화한다. 다른 기기로 옮기기 전에 메인 메뉴나 설정의 **서버 저장 완료**를 확인한다. 연결이 끊기면 같은 브라우저에서 다시 열거나 설정의 **지금 동기화**를 누른다.
- 두 곳에서 진행한 경우 사용할 기록을 고른다. 선택하지 않은 기록은 해당 브라우저의 **설정 → 이전 기록 복구**에 최근 5개까지 남는다. 충돌 시 시드, 라운드, 점수와 시각을 확인한다. 서버 확인이 늦어지면 기다리거나 이 기기 기록으로 진행할 수 있다. 게스트와 파일 실행본은 기기에만 저장한다.
- 기존 브라우저 및 서버 기록은 첫 접속 때 가져온다. 원래 기록이 있는 브라우저에서 먼저 로그인한다. 서버는 기존 계정 저장 규칙을 그대로 사용하며 한 기록의 최대 크기는 20만 자다.

## 실행

저장소에서 `node qa/serve.cjs`를 실행하고 [카드 로그라이크](http://127.0.0.1:8088/index.html#roguelike)를 연다. 웹 배포에는 dist의 HTML, CSS, 모듈과 WebP를 함께 사용한다.

서버 없이 열려면 `node tools/build-balatro-local.mjs balatro-local.html`로 단일 HTML 파일을 만든다. 테이블 복귀 링크를 사용하려면 같은 디렉터리에 테이블의 index.html이 있어야 한다. 단일 파일은 생성 결과이므로 수정 후 다시 빌드한다.

## 범위와 차이

- 레드 덱과 화이트 스테이크로 시작한다. 플레이 메뉴의 해금 현황에서 덱 15종, 덱별 스테이크 8단계, 조커 45종과 상위 바우처 16종의 조건을 볼 수 있다.
- 서로 다른 덱 5개로 승리하면 챌린지 5개가 열린다. 새 챌린지를 완료할 때마다 다음 항목이 열리며 총 20개다. 시작 구성과 금지 목록은 잠긴 상태에서도 확인할 수 있다.
- 일반 런에서 발견, 누적 기록, 승리 스티커와 업적을 기록한다. 직접 입력한 시드는 해금에 반영하지 않는다. 챌린지는 별도 완료 기록과 관련 업적만 남긴다. 업적 31개는 브라우저 내부 기록이다.
- 이전 버전의 획득 조커와 덱별 승리 기록을 가져온다. 이전 저장에는 난이도와 직접 입력한 시드 여부가 없어 기존 승리는 화이트로, 진행 중인 런은 일반 런으로 처리한다. 파일 실행본과 배포 사이트는 저장 공간이 다르다.
- 12개 족보, 조커 150종, 행성 12종, 타로 22종, 유령 18종, 바우처 32종, 보스 28종, 태그 24종을 포함한다.
- [플레이 영상과 시드 재현 기록](docs/balatro-replay.md)에 316점과 630점 경로, 독립 시드 검사와 남은 차이를 정리했다.
- [원작 대조표](docs/balatro-comparison.md)에 수정한 규칙과 남은 차이를 정리했다. 원작의 동일 시드 결과까지 보장하지 않는다. 이전 저장은 기존 난수 상태를 읽지만 수정한 규칙은 이어하는 시점부터 적용된다.
- 조커 150종은 개별 그림을 사용한다. [추가 삽화 제작 기록](docs/balatro-portraits.md)을 참고한다. 효과음과 음악은 Web Audio로 합성한다.

## 검증

Codex와 Gemini의 독립 검수에는 [원작 대조 지시문](docs/balatro-audit-ko.md)을 사용한다. `node tools/balatro-audit.mjs`로 로컬 테스트, 화면 모음과 두 검수 양식을 만든다. `--engine-only`는 Chrome 없이 실행한다. 작성한 두 결과를 `--compare Codex.json Gemini.json`으로 대조한다. 자동 테스트 성공만으로 원작과의 일치를 판정하지 않는다.

- `node --test qa/balatro*.mjs`로 규칙과 난수 회귀 검사를 실행한다. `node qa/balatro-guided.cjs 사이트주소`는 첫 런, 터치 재정렬, 정산, 첫 상점 구매, 여제 사용과 이어하기를 실제 화면에서 확인한다.

- `node --test qa/balatro.mjs`로 족보, 점수, 저장 복구, 구매, 보스, 승리와 무한 모드 전환을 확인한다. 전체 조커 순회는 실행 오류와 비정상 점수를 잡는 검사이며 모든 조합의 원작 일치 여부를 검증하지 않는다.
- `node --test qa/balatro-progress.mjs`로 해금과 저장 이관, 챌린지별 구성 및 제한, 상점과 보스 예외를 확인한다.
- `node qa/balatro-run.mjs`는 전체 카드가 열린 테스트 환경에서 플라즈마 덱, 화이트 스테이크, RUN31 시드로 시작한다. 공개된 손패와 상점 상품만 보고 24라운드를 진행한다.
- `node qa/balatro-release.cjs 사이트주소`로 PC와 휴대폰 크기에서 메뉴, 일반 런, 이전 저장 이관, 챌린지 해금을 확인한다. 별도 브라우저의 테스트 저장에 승리 직전 상태를 설정해 완료 처리를 검증한다.
- 로컬 인증과 데이터베이스 에뮬레이터에서 `node qa/balatro-account.cjs`와 `node qa/account-sync.cjs`로 기기 간 복원, 계정 전환, 충돌 처리를 확인한다.
- Playwright와 Chrome이 있으면 `node qa/balatro-browser.cjs`로 4개 화면 크기를 확인한다. 기본 포트는 8194이며 BALATRO_URL로 변경한다. BALATRO_FILES=1이면 HTTP 응답을 로컬 dist 파일로 대체한다.
- `node qa/balatro-local.cjs balatro-local.html`로 오프라인 실행본을 확인한다.

## 참고 자료

[해금과 업적](https://teemo.dev/game-design/balatro/systems/unlocks-and-challenges/), [챌린지별 상세 규칙](https://teemo.dev/game-design/balatro/wiki/challenges/), [덱 및 스테이크](https://teemo.dev/game-design/balatro/systems/decks-stakes-and-vouchers-reference/), [상점 가격과 등장 조건](https://teemo.dev/game-design/balatro/systems/shop-generation-and-prices/)을 대조했다.

[공식 FAQ](https://www.playbalatro.com/faq), [한국어 공략 모음](https://danbain.tistory.com/entry/발라트로-공략-모음-—-족보부터-조커·덱·바우처까지-한눈에), [상점](https://balatrogame.fandom.com/wiki/The_Shop), [조커 목록](https://www.balatrobuddy.com/joker-database), [족보와 블라인드 점수](https://teemo.dev/game-design/balatro/systems/hands-blinds-and-scoring-reference/)를 참고했다.

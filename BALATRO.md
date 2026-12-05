# 발라트로

Board Game Table의 **카드 로그라이크 → 발라트로**에서 시작하는 한국어 1인용 게임이다. 그래픽과 사운드는 이 구현을 위해 별도로 제작했다.

### 계정 저장과 이어하기

- 웹에서 테이블 아이디로 로그인하면 진행 중인 런 한 개, 손패와 선택, 상점, 해금, 챌린지, 통계, 설정을 함께 저장한다. 메인 메뉴의 **이어하기**로 돌아간다. 새 런으로 교체하면 이전 런은 끝난다.
- 기기에 먼저 기록하고 같은 아이디의 서버 기록과 동기화한다. 다른 기기로 옮기기 전에 메인 메뉴나 설정의 **서버 저장 완료**를 확인한다. 연결이 끊기면 같은 브라우저에서 다시 열거나 설정의 **지금 동기화**를 누른다.
- 두 곳에서 진행한 경우 사용할 기록을 고른다. 선택하지 않은 기록 한 개는 해당 기기의 **설정 → 이전 기록 복구**에 남는다. 게스트와 파일 실행본은 기기에만 저장한다.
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
- 같은 버전과 시드에서 같은 행동을 하면 동일한 난수 순서를 사용한다. 원작 시드, 상점 출현 가중치, 일부 복사·재발동·보스 상호작용은 다를 수 있다. 매우 높은 무한 모드 점수는 자바스크립트 숫자 정밀도의 영향을 받는다.
- 일부 카드는 같은 초상화를 색상 변형해 사용한다. 효과음과 음악은 Web Audio로 합성한다.

## 검증

- `node --test qa/balatro.mjs`로 족보, 점수, 저장 복구, 구매, 보스, 승리와 무한 모드 전환을 확인한다. 전체 조커 순회는 실행 오류와 비정상 점수를 잡는 검사이며 모든 조합의 원작 일치 여부를 검증하지 않는다.
- `node --test qa/balatro-progress.mjs`로 해금과 저장 이관, 챌린지별 구성 및 제한, 상점과 보스 예외를 확인한다.
- `node qa/balatro-run.mjs`는 전체 카드가 열린 테스트 환경에서 플라즈마 덱, 화이트 스테이크, TABLE2 시드로 시작한다. 공개된 손패와 상점 상품만 보고 24라운드를 진행한다.
- `node qa/balatro-release.cjs 사이트주소`로 PC와 휴대폰 크기에서 메뉴, 일반 런, 이전 저장 이관, 챌린지 해금을 확인한다. 별도 브라우저의 테스트 저장에 승리 직전 상태를 설정해 완료 처리를 검증한다.
- 로컬 인증과 데이터베이스 에뮬레이터에서 `node qa/balatro-account.cjs`와 `node qa/account-sync.cjs`로 기기 간 복원, 계정 전환, 충돌 처리를 확인한다.
- Playwright와 Chrome이 있으면 `node qa/balatro-browser.cjs`로 4개 화면 크기를 확인한다. 기본 포트는 8194이며 BALATRO_URL로 변경한다. BALATRO_FILES=1이면 HTTP 응답을 로컬 dist 파일로 대체한다.
- `node qa/balatro-local.cjs balatro-local.html`로 오프라인 실행본을 확인한다.

## 참고 자료

[해금과 업적](https://teemo.dev/game-design/balatro/systems/unlocks-and-challenges/), [챌린지별 상세 규칙](https://teemo.dev/game-design/balatro/wiki/challenges/), [덱 및 스테이크](https://teemo.dev/game-design/balatro/systems/decks-stakes-and-vouchers-reference/), [상점 가격과 등장 조건](https://teemo.dev/game-design/balatro/systems/shop-generation-and-prices/)을 대조했다.

[공식 FAQ](https://www.playbalatro.com/faq), [한국어 공략 모음](https://danbain.tistory.com/entry/발라트로-공략-모음-—-족보부터-조커·덱·바우처까지-한눈에), [상점](https://balatrogame.fandom.com/wiki/The_Shop), [조커 목록](https://www.balatrobuddy.com/joker-database), [족보와 블라인드 점수](https://teemo.dev/game-design/balatro/systems/hands-blinds-and-scoring-reference/)를 참고했다.

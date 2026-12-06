# 클로드 인수인계 · 카드 로그라이크의 로그 화투

2026-12-06 인수인계 기준

## 작업 시작

작업 디렉터리는 `C:\Boardgame\balatro`다. [시스템 문서](C:/Boardgame/balatro/docs/roguehanafuda-system.md)를 먼저 읽고 [오프라인 게임](C:/Boardgame/balatro/roguehanafuda-local.html)을 열어 본다. 원작과 대조할 때는 [근거와 검증 보고서](C:/Boardgame/balatro/ROGUEHANAFUDA.md)와 [유물·강화 도감](C:/Boardgame/balatro/docs/roguehanafuda-catalog.md)을 참조한다.

인수인계 시점에 `dist/index.html`에 변경이 있고, 로그 화투 모듈·테스트·문서·오프라인 실행본은 상당수가 Git 미추적 상태다. 같은 작업 디렉터리에 다른 게임 변경도 있다. 작업 시작 시 아래 명령으로 변경 범위를 확인한다. 인수인계 문서 작성 과정에서 커밋이나 배포는 하지 않았다.

```powershell
Set-Location C:\Boardgame\balatro
git status --short
node tools/build-rh.cjs
```

## 넘겨받는 상태

- 기본 유물 53종, 선택형 자체 유물 15종, 족보 개방 6종, 로컬 업적 21종을 구현했다. 세 판짜리 입문 연습과 기존 계약의 저장은 분리되어 있다.
- 마지막 재대조에서 계절별 봉쇄 예고, 고 횟수에 따른 월말 유물, 화투 팩 수량과 가격, 골드 정산, 월별 덱과 꽃잎 화면을 보완했다.
- 겹친 바닥패 선택이 막히던 문제는 펼쳐진 후보 줄로 해결했다. 손패 위에 포인터가 올라가도 클릭 위치가 움직이지 않게 했다. 정산까지 이어지는 재현은 아래 브라우저 검사에 포함되어 있다.

## 검증 방법과 마지막 결과

Node에서 실행하는 규칙 검사다.

```powershell
node qa/rh-rules.mjs
node qa/rh-parity.mjs
node qa/rh-season.mjs
node qa/rh-campaign.mjs 400 all
node qa/rh-campaign.mjs 150 all grown
```

Chrome과 Node에서 불러올 수 있는 `playwright`가 있으면 아래 명령으로 실제 게임 화면을 검사한다. 기존 Codex 환경에서는 번들 Node 모듈 경로를 `NODE_PATH`로 지정했다. 클로드 환경에서는 설치되어 있는 경로를 확인한다.

```powershell
node -e "console.log(require.resolve('playwright'))"
node qa/rh-browser.cjs
node qa/rh-extra-browser.cjs
node qa/rh-impact.cjs
node qa/rh-playthrough.cjs 70
node qa/rh-playthrough.cjs 1 390
```

| 범위 | 마지막 기록 |
|---|---|
| PC 계약 | 시드 70으로 158단계. 12월 집세 360점을 384점으로 납부하고 완주했다. |
| 모바일 터치 | Chrome 390px, 시드 1로 87단계. 7월 퇴거와 결산 다시 열기를 확인했다. |
| 저장 복원 | 두 계약에서 패를 고르는 중 새로고침한 뒤 계속 진행했다. |
| 짧은 화면 검사 | 1366×768, 1024×768, 844×390, 390×844, 320×640에서 첫 달과 장터 이동을 확인했다. |
| 규칙 엔진 | 6,050회 자동 진행. 최대 강화 조건에서 모든 층의 완주 사례가 나왔고 10층은 150회 중 3회 완주했다. |

전체 계약 검사는 시드만 고정하고 게임 버튼과 터치로 진행한다. Chrome이 느려져 타임아웃이 나면 여러 검사를 동시에 열기보다 한 검사씩 실행한다. 재현 중 문제가 생기면 `RH_SHOTS`에 기존 출력 폴더의 절대 경로를 지정해 화면을 남길 수 있다.

## 다음 변경에서 확인할 사항

1. 원작 공개 자료로 확인되는 룰과 이 구현의 추정값은 [대조 보고서](C:/Boardgame/balatro/ROGUEHANAFUDA.md)에 구분해 기록되어 있다. 추가 유물의 정확한 확률, 9층 골드 감소량, 쿠폰 예외의 전체 범위와 일부 유물 발동 조건은 후속 검증 대상이다. 근거가 추가되면 데이터, 관련 테스트, 문서를 함께 갱신한다.
2. 고층은 강화와 덱 구성에 민감하다. 엔진 자동 진행은 단순 전략을 쓴다. 밸런스를 바꿀 때 같은 시드로 전후를 비교하고 실제 브라우저에서 고·스톱과 상점 이용을 재현한다.
3. 모바일 터치는 Chrome에서 검증했다. 실제 스마트폰 스피커와 진동 체감은 기기에서 확인해야 한다. 타격음을 수정할 때는 패 접촉 타이밍과 배속, 모션 줄이기 환경도 검사한다.
4. 유물이나 점수 규칙을 수정하면 `rh-data.mjs`와 `rh-game.mjs`에서 효과를 찾고, `rh-ui.mjs`의 표시 문구를 함께 확인한다. 단일 실행본을 다시 빌드하고 기존 저장과 새 계약 양쪽을 재현한다.

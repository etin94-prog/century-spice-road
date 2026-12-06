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
node qa/rh-account.mjs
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

이 PC에서는 `NODE_PATH`를 `%TEMP%\cept-qa-deps\node_modules`(playwright 1.56.1, 설치된 Chrome 사용)로 지정해 실행했다. 2026-12-06 클로드 재검사에서 위 명령이 모두 통과했고 PC·모바일 기록도 표와 같았다. 이때 `rh-browser.cjs`의 웹판 구간(1366·844·1024px)만 실패했다. 게임 문제가 아니라 웹판 저장이 `rh-save.mjs`로 옮겨진 뒤 검사가 여전히 `roguehanafuda-v1`을 읽었기 때문이다. 웹판 게스트 저장은 `__roguehanafuda-v2:` 키에 `{rev,at,base,data}` 형태로 들어간다. 검사가 이 키의 `data`를 읽도록 고쳤다. 오프라인 파일은 계속 `roguehanafuda-v1`에 프로필을 그대로 저장한다.

전체 계약 검사는 시드만 고정하고 게임 버튼과 터치로 진행한다. Chrome이 느려져 타임아웃이 나면 여러 검사를 동시에 열기보다 한 검사씩 실행한다. 재현 중 문제가 생기면 `RH_SHOTS`에 기존 출력 폴더의 절대 경로를 지정해 화면을 남길 수 있다.

## 다음 변경에서 확인할 사항

1. 2026-12-06 Steam 뉴스 API(`ISteamNews/GetNewsForApp`, appid 4306590)를 다시 확인했다. 공지는 7개이며 마지막은 2026-10-27 0.3.6이다. 0.3.6의 신규·삭제 유물, 등급 이동, 7·9층 조항, 인장·뻑 강화, 계절 확률, 예지 뻑 경고, 면제권 경고를 구현과 하나씩 대조했고 어긋난 항목은 없었다. SteamDB 패치 목록은 자동 요청을 403으로 막는다. 새 공지는 같은 API로 확인한다.
2. 원작 공개 자료로 확인되는 룰과 이 구현의 추정값은 [대조 보고서](C:/Boardgame/balatro/ROGUEHANAFUDA.md)에 구분해 기록되어 있다. 추가 유물의 정확한 확률, 9층 골드 감소량, 쿠폰 예외의 전체 범위와 일부 유물 발동 조건은 후속 검증 대상이다. 근거가 추가되면 데이터, 관련 테스트, 문서를 함께 갱신한다.
3. 고층은 강화와 덱 구성에 민감하다. 엔진 자동 진행은 단순 전략을 쓴다. 밸런스를 바꿀 때 같은 시드로 전후를 비교하고 실제 브라우저에서 고·스톱과 상점 이용을 재현한다. 2026-12-06에 `qa/rh-balance.mjs`(상황별 패 가치, 폭탄 사용, `safe`·`greedy` 고 정책)를 추가했다. 기존 `rh-campaign.mjs`는 짝이 없을 때 가장 값진 패를 버린다. 기록 비교를 위해 그대로 두었다. 점검 결과 집세 배수는 완주율에 거의 영향을 주지 않았다(8층 1.8→1.5에서 4.7→6.7%). 그래서 층 할증의 올림만 반올림으로 바꿨다. 자세한 수치는 [대조 보고서](C:/Boardgame/balatro/ROGUEHANAFUDA.md)의 고층 밸런스 점검에 있다. 난이도를 더 조절하려면 계절 말 봉쇄 개수나 고 강요 상황(나가리)이 더 효과적인 수단이다. 둘 다 원작 규칙에 가까우므로 근거를 확인한 뒤 바꾼다.
4. 모바일 터치는 Chrome에서 검증했다. 실제 스마트폰 스피커와 진동 체감은 기기에서 확인해야 한다. 타격음을 수정할 때는 패 접촉 타이밍과 배속, 모션 줄이기 환경도 검사한다.
5. 유물이나 점수 규칙을 수정하면 `rh-data.mjs`와 `rh-game.mjs`에서 효과를 찾고, `rh-ui.mjs`의 표시 문구를 함께 확인한다. 단일 실행본을 다시 빌드하고 기존 저장과 새 계약 양쪽을 재현한다.

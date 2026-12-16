# Claude 인수인계 · 카드 로그라이크 9종 후속 고도화

2026-12-17 · 작성 Codex · 구현 담당 Claude에게 전달할 지시문

## 첫 작업

첨탑(E10)을 제외하고 발라트로 포함 9종의 아래 체크박스를 실제로 수행하세요. 먼저 클로버핏에서 동일 조건의 저축과 부적 선택이 갈린 판을 분리하세요. 그 결과에 따라 UI 또는 수치 중 바꿀 변수를 고르세요. 이전 [P3 지시문](card-roguelike-P3-Claude.md)의 범위와 순서는 이전 회차에만 적용합니다. 새 작업의 평가 기준과 이력은 [공용 품질표 5.20](card-roguelike-quality-scorecard.md#handoff-20261217)에 기록하세요.

- 저장소 `etin94-prog/century-spice-road` · 로컬 `C:\Boardgame\card-roguelike-p3`. 부모 폴더에서 작업하지 마세요. 시작 시 `git status -sb`, `git log -3 --oneline`, `git fetch origin main`을 확인하세요. 미커밋 문서와 다른 사람의 변경은 보존하세요.
- 2차 원화 구현 `0a37f2bb`, 푸시 `731388ac`, [성공한 Pages 실행](https://github.com/etin94-prog/century-spice-road/actions/runs/49819012489) `fd6bc9da`. 배포 직후 31개 파일 대조 완료. 최신 main이 이보다 앞서면 대상 파일 차이를 다시 확인하세요. 이번 범위에서 다른 보드게임, 첨탑, 공용 배포 검사를 임의로 바꾸지 마세요.
- [게임 메뉴](https://etin94-prog.github.io/century-spice-road/index.html#roguelike) · [기본 원화](rogue-art-prompts.md) · [추가 원화와 좌표](rogue-folio-prompts.md). 지역·보스·효과는 `dist/rogue-stage.js`, 연습은 `dist/rogue-lesson.js`, 내장은 `tools/inline-stage.cjs`를 함께 확인하세요. 시트 11개는 249칸이며, 개별 원화가 모든 콘텐츠에 배정된 것은 아닙니다.
- 검증은 낮은 우선순위로 1개씩, 동시에 최대 2개 작업. CPU 부하가 크면 병렬 실행을 멈추고 한 작업만 유지하세요. 긴 검사와 로컬 브라우저 실행을 겹치지 마세요. 매 게임마다 재현 → 한 변수 수정 → 같은 조건 재검사 → 별도 표본 확인 → 기록 순서로 진행하세요. 저장 유실·진행 차단·중복 지급은 발견 즉시 먼저 수정하세요.
- 사람이 필요한 항목은 미확인으로 기록하고 나머지 독립 작업을 이어가세요. 사람 응답이나 기기 온도를 추정하지 마세요. 결과를 문서에 남기고 푸시와 배포는 해당 작업 요청에 포함될 때 진행하세요.

## 기준과 판정

9종 모두 G0. 기능이 작동하며 실제 사용자 검증에 들어갈 수 있는 상태입니다. G1은 75점과 각 영역 60% 이상, 신규 사용자의 무도움 핵심 행동 성공이 필요합니다. G2는 85점과 게임별 신규 10명 중 7명 이상 자발 재도전, G3는 같은 조건의 비교작 이상 총점과 세 영역 우세입니다. 게임성 25, 시스템 20, 조작감 15, 화면·UI 20, 표현 10, 출시 완성도 10의 배점을 유지하세요. 비교작은 게임별 대응작과 같은 상황을 정하고 자체 설계인 구슬비는 비교 대상을 시험 전에 선정하세요.

- 5.16의 과거 P3+ 9,168회 중 선택용 3101번대와 분리한 4101번대 표본을 아래에 인용합니다. 화살표는 같은 시드의 기준 전략 → 선택 전략입니다. 배포 전후 개선량이나 사람 승률이 아닙니다. 기존 자료는 `.rogue-qa/plus-results.json`입니다. 로컬 전용으로 다른 장치에서는 없을 수 있습니다.
- 재검증 전 기존 결과를 별도 경로에 보관하세요. `rogue-plus.mjs`는 같은 파일명을 덮어씁니다. 기존 검증 시드로 수정 방향을 정했다면 그 시드는 이제 개발용입니다. 새 검증용 시드는 기존 범위와 겹치지 않게 먼저 정하고 기록하세요. 현재 실행기는 시작 시드가 고정이므로 새 실험은 QA 전용 옵션과 별도 출력 경로부터 추가하세요.
- 기록할 값은 시작 조건, 정책, 지원 여부, 진행 단계, 목표 도달, 실패 원인, 같은 시드에서 개선·동률·악화한 수입니다. 결과가 엇갈리면 단일 최적 전략을 권하지 말고 기본 경제 수치는 유지하세요. 정산 불일치나 저장 손실은 1건도 허용하지 않습니다.

## 실행 순서와 작업표

순서는 증거가 약하거나 상충하는 대상을 앞에 두었습니다. 아래는 게임별 P3 두 건, P4 두 건, P5 한 건입니다. 각 게임의 첫 두 줄은 완료된 항목을 재구현하지 않기 위한 기준입니다.

<a id="E3"></a>
### 1. 클로버핏 · E3

**현재 수준** 기한·입금·결말 흐름은 작동한다. 부적이 저축보다 언제 유리한지 입증이 부족하다.

**근거** 첫 지원을 켠 160쌍에서 세 번째 납부 10→9, 총 납부 84→82, 진척 동률 118쌍. 결말 도달률과 구분한다.

- 수정 후보 [cloverpit-view.js](../dist/cloverpit-view.js) · [cloverpit-engine.js](../dist/cloverpit-engine.js) · [cloverpit-effects.js](../dist/cloverpit-effects.js) · [cloverpit-machine.css](../dist/cloverpit-machine.css)
- 전략 [cloverpit-p3](../qa/cloverpit-p3.cjs) · `node qa/rogue-plus.mjs cloverpit`
- 화면 ID `cloverpit` · 웹 ID `cloverpit` · 웹 전용

- [x] E3-P3a 첫 두 기한에서 현금·예금·남은 회전·다음 단가·부적 비용을 기록하고 저축과 부적의 선택이 실제로 갈린 판만 따로 집계한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/cloverpit-e3.cjs`
- [x] E3-P3b 부적 구매 전후 확보할 수 있는 회전 수와 납부 부족액을 대조한다. 둘째 기한 지원만 따로 바꾸고 셋째 납부와 파산이 함께 개선되는지 확인한다. · 둘째 지원은 셋째 납부를 함께 개선하지 않아 보류, 대신 "지금 효과 없음" 표시 채택
- [x] E3-P4a 기한 직전 마지막 입금, 무료 회전, 문 열기 직후 앱을 종료·재개한다. 예금·열쇠 색·해금·잔여 회전이 일치해야 한다. · `qa/cloverpit-p4a.cjs` 40시드 통과
- [x] E3-P4b 동시 당첨 중 릴 정지음·전화음·마감 경고를 분리한다. 4개 결말에서 음악 전환과 음소거 복귀를 확인한다. · 마지막 스핀 경고 미발동·초읽기 음색 중복 수정. 청취는 아래 사람 항목
- [ ] E3-P5 같은 잔액에서 지금 입금과 한 번 더 돌리기의 손익을 설명하고 다음 기한에 선택을 바꾸는지 관찰한다. · 자동 준비 완료(ATM 이자·회전 손익 안내)
  - [ ] 사람 · 신규 사용자 관찰과 스피커·이어폰 청취

<a id="E9"></a>
### 2. 구슬비 공방 · E9

**현재 수준** 장치 조합·4개 보드는 갖췄다. 보드별 난이도와 배치 효과의 설명력이 고르지 않다.

**근거** 각 64쌍에서 완주가 마당 5→7, 뒷산 0→3, 모래시계 1→4, 수로 13→27. 모래시계 장날 합계 189→177, 25쌍 악화.

- 수정 후보 [guseulbi.mjs](../dist/guseulbi.mjs) · [guseulbi-engine.mjs](../dist/guseulbi-engine.mjs) · [guseulbi-data.mjs](../dist/guseulbi-data.mjs) · [guseulbi-art.mjs](../dist/guseulbi-art.mjs)
- 전략 [guseulbi-p3](../qa/guseulbi-p3.mjs) · `node qa/rogue-plus.mjs yard hill glass canal`
- 화면 ID `guseulbi` · 웹 ID `guseulbi` · 웹 전용

- [x] E9-P3a 보드별로 같은 장치·출발점에서 낙하 위치만 바꾼다. 장날 2~4의 수익, 막힌 경로와 추가 낙하 비용을 분리한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) 다음 낙하 지점 표시 채택
- [x] E9-P3b 일반판과 85% 지원판을 나눈다. 모래시계 태엽 절약과 추가 낙하의 중앙 진척·완주·조기 탈락을 함께 비교하고 수로 보상 하향은 보류한다. · 방향 엇갈려 수치 보류, 수로 하향 보류
- [x] E9-P4a 낙하 중 회전·잠금·강제 종료, 장치 교체 취소와 마지막 장날 정산을 시험한다. 재개 시 낙하 횟수와 장부가 중복되지 않아야 한다. · `qa/guseulbi-p4a.mjs` 통과
- [x] E9-P4b 유리·금속·물 장치가 연쇄될 때 효과음이 목표 경고를 가리는지 듣고, 배경과 궤적 명암을 보드별로 점검한다. · 목표 종소리·효과음 양보 추가, 대비 4.5:1 이상. 청취는 사람 항목
- [ ] E9-P5 직전 낙하의 수익 원인을 찾고 같은 장치 하나를 옮겨 다음 경로와 수익 변화를 예측하게 한다. · 자동 준비 완료(이동 중 낙하 지점 표시)
  - [ ] 사람 · 신규 사용자 예측 과제와 연쇄음 청취

<a id="E6"></a>
### 3. 인스크립션 · E6

**현재 수준** 막 전환과 결말 경로가 확인됐다. 반복 사망이 다음 전략 학습으로 이어지는지는 불확실하다.

**근거** 12쌍에서 직접→방어의 결말 필요 여정 합계는 692→669로 감소했지만 7쌍 악화, 20회 내 결말은 3→2.

- 수정 후보 [ins-ui.mjs](../dist/ins-ui.mjs) · [ins-battle.mjs](../dist/ins-battle.mjs) · [ins-game.mjs](../dist/ins-game.mjs) · [ins-cards.mjs](../dist/ins-cards.mjs)
- 전략 [ins-p3](../qa/ins-p3.mjs) · `node qa/rogue-plus.mjs ins`
- 화면 ID `ins` · 웹 ID `inscryption` · `node tools/build-ins-local.mjs`

- [x] E6-P3a 7개 악화 시드의 첫 사망 막·희생 수·빈 열·저울 차이와 반복 원인을 재현한다. 초기 지원과 반복 패배 지원은 분리한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/ins-e6.mjs` 과희생·공격 수단 소멸 반복
- [x] E6-P3b 반복 사망 뒤 단서 한 줄의 위치를 바꿔 비교한다. 여정 중앙값·긴 꼬리·20회 안에 끝낸 비율을 동시에 기록한다. · 사망 화면 위치 채택(긴 꼬리 감소), 전투 시작 위치 기각. 개발 20회 내 비율 하락 기록
- [x] E6-P4a 희생 선택 취소, 사망 카드 확정, 막 전환 직후 복귀 시 카드·해금·저울과 남은 목숨을 비교한다. · `qa/ins-p4a.mjs`, 사망 카드 이중 확정 수정
- [x] E6-P4b 추가 생물 10종 외 자주 등장하는 카드의 실루엣과 인장 겹침, 보스 2단계 표정 및 촛불 소멸음의 구별을 확인한다. · 보스 얼굴 확대·단계 테두리, 인장 없음 표시, 촛불 하강음. 청취는 사람 항목
- [ ] E6-P5 사망 원인을 말한 뒤 다른 배치에서 빈 열과 희생 대상을 바꾸는지, 같은 이유로 다시 사망하는지 본다. · 자동 준비 완료(사망 화면 원인 한 줄)
  - [ ] 사람 · 신규 사용자 관찰, 촛불음·보스 표정 청취·시인성

<a id="E5"></a>
### 4. Passant · E5

**현재 수준** 메이트와 점수 승리 경로가 작동한다. 고난도에 대한 근거가 특히 적다.

**근거** 난도 1은 6쌍에서 44→56승, 완주 0→1. 난도 2는 선택 전략이 원래 메이트와 같아 34→34승, 완주 0→0이다.

- 수정 후보 [passant.mjs](../dist/passant.mjs) · [passant-run.mjs](../dist/passant-run.mjs) · [passant-chess.mjs](../dist/passant-chess.mjs) · [passant-art.mjs](../dist/passant-art.mjs)
- 전략 [passant-p3](../qa/passant-p3.mjs) · `node qa/rogue-plus.mjs passant1 passant2`
- 화면 ID `passant` · 웹 ID `passant` · `node tools/build-passant-local.mjs`

- [x] E5-P3a 난도 2에서 메이트·점수·배지 전략을 각각 다른 정책으로 대조한다. 새 시드 30쌍을 1차 제안으로 두고 CPU 시간을 먼저 측정한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/passant-e5.mjs` 검증 메이트 122·점수 185·배지 207승, 완주 1
- [x] E5-P3b 패배를 시간·체크·점수·특수 이동 오인으로 분리한다. 합법 수 미리보기와 남은 턴 표시 중 한 가지만 바꿔 오판을 비교한다. · 특수 기물 위협 표시 채택(두 표본 오인 정책 회복), 시간 패배 0
- [x] E5-P4a 무르기, 구제 동전, 상점 잠금, 승진 확정 전후 재개 시 기물·차례·잔액·사용 횟수가 일치해야 한다. · `qa/passant-p4a.mjs`, 구제 동전은 강제 상태로만 확인
- [x] E5-P4b 도감과 실제 판의 특수 기물을 대조한다. 보스 얼굴 때문에 규칙 아이콘이 가려지면 보조 표식을 병기하고 무르기 경로를 짧게 표시한다. · 도감 그림+판 기물 병기, 무르기 경로 표시
- [ ] E5-P5 처음 보는 특수 기물로 합법 수를 찾고 메이트와 점수 중 유리한 승리 조건을 스스로 고르게 한다. · 자동 준비 완료(특수 위협 표시)
  - [ ] 사람 · 신규 사용자 관찰(분모 표시)

<a id="E4"></a>
### 5. 감보난자 · E4

**현재 수준** 25승 완주와 정지 방지 검사를 통과했다. 기물 중심 전략의 후반 전환이 약하다.

**근거** 32쌍에서 기물→혼합 238→336승, 완주 0→2. 혼합 실패 30판은 전멸 15판·교착 15판이다.

- 수정 후보 [gambonanza.mjs](../dist/gambonanza.mjs) · [gambonanza-engine.mjs](../dist/gambonanza-engine.mjs) · [gambonanza-balance.mjs](../dist/gambonanza-balance.mjs) · [gambonanza-fx.mjs](../dist/gambonanza-fx.mjs)
- 전략 [gambonanza-p3](../qa/gambonanza-p3.mjs) · `node qa/rogue-plus.mjs gambonanza`
- 화면 ID `gambonanza` · 웹 ID `gambonanza` · `node tools/build-gambonanza-local.mjs`

- [x] E4-P3a 5·10·15·20승 시점의 예비 수·자금·보호 수단·상점 구매를 적고 전멸과 세 번째 교착을 분리한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/gambonanza-e4.mjs` 기물 정책 갬빗 0장·10승 전 기물 붕괴, 교착은 수적 열세
- [x] E4-P3b 보상 일괄 증액은 이전 실험에서 효과가 없었다. 상점 전환 안내 시점 또는 공급 구성 하나만 바꿔 기물 전략과 혼합 전략을 함께 검사한다. · 예비 1기 이후 갬빗 안내 채택(기물 두 표본 개선, 혼합 중립), 공급 변경 기각
- [x] E4-P4a 가장자리 드래그 취소, 붕괴 예고 직후 저장, 세 번째 교착, 25승 이후 결과 전환을 검사한다. 무한 대기와 중복 보상은 0건이어야 한다. · `qa/gambonanza-p4a.mjs`, `qa/gambonanza-p4a-browser.cjs`, 짧은 화면 정산 스크롤 수정. 회전 모드 탭 무시는 미해결 기록
- [x] E4-P4b 보스 8종의 기본·위기 표정과 붕괴 표식을 겹쳐 본다. 숨김 상태에서 신규 그림이 기물 종류를 노출하지 않아야 한다. · 32장 캡처, 겹침·노출 0
- [ ] E4-P5 다음에 사라질 칸을 짚고 예비 기물 투입과 후퇴 중 한 가지로 위험을 피하게 한다. · 자동 준비 완료(붕괴 예고·투입 안내 기존)
  - [ ] 사람 · 신규 사용자 관찰(분모 표시)

<a id="E8"></a>
### 6. 로그 화투 · E8

**현재 수준** 12개월 계약과 족보 보상은 작동한다. 강제 고와 자발적 고를 나눠 손익을 설명해야 한다.

**근거** 150쌍에서 패 가치→족보 634→694개월, 완주 1→3. 족보 정책 실패 중 강제 고 뒤 나가리 72건, 집세 미달 48건, 무족보 나가리 27건.

- 수정 후보 [rh-ui.mjs](../dist/rh-ui.mjs) · [rh-game.mjs](../dist/rh-game.mjs) · [rh-data.mjs](../dist/rh-data.mjs) · [rh-sound.mjs](../dist/rh-sound.mjs)
- 전략 [rh-p3](../qa/rh-p3.mjs) · `node qa/rogue-plus.mjs rh`
- 화면 ID `rh` · 웹 ID `roguehanafuda` · `node tools/build-rh.cjs`

- [x] E8-P3a 2~3월의 봉쇄·강제 고·자발 고·면제권 종료를 나눠 로그를 남기고 나가리 이월 전후의 집세를 재계산한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/rh-e8.mjs` 강제 고 나가리는 첫 기회 면제권 0·집세 17%
- [x] E8-P3b 현재 스톱 수익과 고 이후 실제 차액을 복기한다. 선택권이 없던 판은 자발 고 손익에서 빼고 지원 여부를 분리한다. · 정산 화면 강제/자발 고 복기 줄, 면제권 유무 표본 분리
- [x] E8-P4a 동월 패 겹침과 취소, 만능패 1장 획득, 나가리 이월, 12월과 재징수 복귀 시 월·집세·유물 중복을 검사한다. · `qa/rh-p4a.mjs`, `qa/rh-p4a-browser.cjs`, 13월은 `rh-season` 고정 검사
- [x] E8-P4b 유물·계절 그림 아래 월과 패 종류가 읽히는지 점검한다. 폭탄·광·고가 연달아 나올 때 효과음 우선순위를 정한다. · 우선순위·양보 구현(`qa/rh-sound-priority.mjs`), 월·종류 표시 캡처 확인
- [ ] E8-P5 정산을 보고 다음 판에서 고와 스톱을 고른 이유를 듣고 자발 고의 실제 순손익과 예측을 비교한다. · 자동 준비 완료(정산 복기 줄)
  - [ ] 사람 · 신규 사용자 관찰(분모 표시)

<a id="E2"></a>
### 7. 집주인이 너무해 · E2

**현재 수준** 성장 전략의 중반 이득이 보인다. 월세 6~9회에 필요한 덱 전환을 혼자 판단할 수 있는지가 관건이다.

**근거** 1층 80쌍에서 즉시→성장 438→528회 납부, 완주 0→6. 성장 정책 6~9회 납부 시도에서 24+12+11+16=63건 실패.

- 수정 후보 [landlord.mjs](../dist/landlord.mjs) · [landlord-run.mjs](../dist/landlord-run.mjs) · [landlord-spin.mjs](../dist/landlord-spin.mjs) · [landlord-show.mjs](../dist/landlord-show.mjs) · [landlord-touch.css](../dist/landlord-touch.css)
- 전략 [landlord-p3](../qa/landlord-p3.mjs) · `node qa/rogue-plus.mjs landlord`
- 화면 ID `landlord` · 웹 ID `landlord` · `node tools/build-landlord-local.mjs`

- [x] E2-P3a 월세 5회 납부 뒤부터 회전당 필요액과 실제 순수입을 기록하고 미납 원인을 조합 부족·제거 비용·회전 부족으로 분류한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/landlord-e2.mjs` 대부분 회전 부족(근소 미달)
- [x] E2-P3b 제거 전 예상 기여도와 실제 삭제 후 수익을 비교한다. 즉시·성장·소비 정책별로 6~9회 통과와 완주를 함께 본다. · 제거 단기 효과 0, 기여 기준 제거는 소비 정책 악화로 기각
- [x] E2-P4a 마지막 회전과 이중 납부 방지, 집주인 격퇴 및 무한 전환 복귀, 740×360 결산 버튼 노출을 회귀 검사한다. · `qa/landlord-p4a.mjs`, `landlord-touch`
- [x] E2-P4b 새 심볼과 기존 심볼의 배율 숫자 가림, 파괴·생성·복사 순서와 고액 지급음을 대조한다. · 재생 순서 일치, 고액 지급 화음 추가, 숫자 가림 없음
- [ ] E2-P5 같은 릴에서 제거할 심볼을 고르고 기여 내역을 본 후 다음 선택이 달라지는지 확인한다. · 자동 준비 완료(정산 내역·재생)
  - [ ] 사람 · 신규 사용자 관찰(분모 표시)

<a id="E1"></a>
### 8. 발라트로 · E1

**현재 수준** 족보 강화와 경제 선택의 결과 차이가 뚜렷하다. 정산을 예측하고 전략을 전환하는 학습이 남았다.

**근거** 80쌍에서 경제→족보 838→1,432라운드, 완주 2→10. 61쌍 개선, 5쌍 악화. 족보 전략의 앤티 6~8 탈락은 18+15+13=46건.

- 수정 후보 [balatro.mjs](../dist/balatro.mjs) · [balatro-engine.mjs](../dist/balatro-engine.mjs) · [balatro-score.mjs](../dist/balatro-score.mjs) · [balatro-fx.mjs](../dist/balatro-fx.mjs)
- 전략 [balatro-p3](../qa/balatro-p3.mjs) · `node qa/rogue-plus.mjs balatro`
- 화면 ID `balatro` · 웹 ID `balatro` · `node tools/build-balatro-local.mjs`

- [x] E1-P3a 앤티 2의 이자 유지와 구매 전환, 앤티 6~8의 보스 제약과 조커 순서를 따로 비교한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/balatro-e1.mjs`
- [x] E1-P3b 같은 손패에서 조커 둘의 순서만 바꿔 칩·배수·곱연산·재발동 중 처음 갈린 지점을 복기로 보여준다. 최종 점수와 각 계산 단계를 대조한다. · `splitNote`, `qa/balatro-split.mjs`
- [x] E1-P4a 조커 드래그 중 화면 회전, 정산 중 재개, 상점 결제, 앤티 8 보상 및 무한 전환에서 중복 지급을 검사한다. · `qa/balatro-p4a.mjs`, `qa/balatro-p4a-browser.cjs`
- [x] E1-P4b 보스 가면으로 무효 문양이 가려지는지 확인한다. 타로 10종 외 남은 그림과 희귀 조커 효과는 오인 빈도가 높은 순서로 보완한다. · 가림 없음 확인, 보완 순서는 사람 오인 기록 필요
  - [ ] 사람 · 그림·희귀 조커 오인 빈도 기록
- [ ] E1-P5 처음 보는 조커 조합의 발동 순서를 예측하고 다음 상점에서 이자 보존과 구매 중 하나를 근거와 함께 선택하게 한다. · 자동 준비 완료(갈린 지점 안내·이자 예산)
  - [ ] 사람 · 신규 사용자 관찰(분모 표시)

<a id="E7"></a>
### 9. 블랙잭 던전 · E7

**현재 수준** 방어 전략의 이득이 가장 일관되게 확인된 사례다. 비공개 정보와 피해 순서의 전달력이 남았다.

**근거** 120쌍에서 17점 고정→방어 533→1,818전 승리, 완주 0→29, 111쌍 개선. 버스트 피해 합계 20,482→6,104.

- 수정 후보 [gamblers.mjs](../dist/gamblers.mjs) · [dng-world.mjs](../dist/dng-world.mjs) · [dng-battle.mjs](../dist/dng-battle.mjs) · [dng-cards.mjs](../dist/dng-cards.mjs)
- 전략 [dng-p3](../qa/dng-p3.mjs) · `node qa/rogue-plus.mjs dng`
- 화면 ID `dng` · 웹 ID `gamblers` · `node tools/build-dng-local.mjs`

- [x] E7-P3a 첫 깊이의 버스트·한도 내 패배를 나누고 방어가 불리했던 8쌍에서 실드·관통·한도 변경을 대조한다. · 2026-12-17 [5.21](card-roguelike-quality-scorecard.md#claude-20261217) `qa/dng-e7.mjs` 한도 내 근소 패배가 원인
- [x] E7-P3b 공개 카드로 계산한 초과 위험과 실제로 가능한 손패 행동을 구분한다. 복기에서 흡수→관통→체력 변화를 전투 기록과 대조한다. · `hitLine`, `qa/dng-e7-record.mjs`
- [x] E7-P4a 비공개 카드와 연쇄 정산 중 종료, 보상 선택 직후 복귀를 검사한다. 적 정보 조기 노출과 덱 중복 추가는 0건이어야 한다. · `qa/dng-p4a.mjs`, `qa/dng-p4a-browser.cjs` 0건
- [x] E7-P4b 보스 ID 14개별 체력 절반 전후 초상, 등장음과 승패음 전환, 일반 적·부적 가독성을 점검한다. · `qa/dng-p4b-browser.cjs`, 가독성·청취는 사람 확인
  - [ ] 사람 · 일반 적·부적 가독성, 등장·승패음 청취
- [ ] E7-P5 다른 한도에서 히트·스탠드 근거를 말하고 패배 후 실드 사용을 바꾸는지 검사한다. · 자동 준비 완료(손패 가능 장수·피해 순서 기록)
  - [ ] 사람 · 신규 사용자 관찰(분모 표시)

## 검증과 완료 조건

### P3 전략 실험

- [ ] 기본값 결과와 수정 결과를 같은 시드에서 대조하고 별도 표본도 확인하세요. 표본 확대 시에는 이전 집계기의 고정 수와 섞지 마세요. 기존 13조건이 모두 같은 기준에서 준비됐을 때만 `node qa/rogue-plus-report.mjs`를 사용하세요. 해당 집계기는 9,168회를 검사합니다.
- [ ] 보상·경제 변경은 기존 대안 두 가지의 생존 여부와 원치 않는 이득을 확인한 뒤 채택하세요. 특히 지원 모드를 일반판으로 합산하지 마세요. 감보난자는 `node qa/gambonanza-stall.mjs`도 실행하세요.

### P4 브라우저와 복귀

Node, Chrome, Playwright와 단일본 빌드에 필요한 sharp를 확인하세요. 아래는 클로버핏 예시입니다. 웹 ID와 화면 ID가 다른 게임에서는 위 표를 따르세요. 각 명령의 종료 코드가 0인지 확인한 후 다음 명령으로 넘어가세요.

```powershell
[System.Diagnostics.Process]::GetCurrentProcess().PriorityClass='BelowNormal'
node qa/rogue-p4.cjs cloverpit --novice
node qa/rogue-p4.cjs cloverpit
node qa/rogue-nine.cjs cloverpit
node qa/rogue-presentation.cjs cloverpit
node qa/rogue-stage-audio.cjs cloverpit
```

- [ ] 1366×768, 390×844, 844×390에서 실제 선택·취소·두 번 누르기·음소거·방향 전환·저장 복귀를 검사하세요. 집주인은 `node qa/landlord-touch.cjs`도 실행하세요. 7종 단일본은 위 빌더 실행 뒤 `node qa/rogue-nine.cjs --bundles 웹ID`를 사용하세요. 공통 파일 변경 시 7종 모두 재빌드하고 `node qa/rogue-eight-local.cjs --with-balatro`를 실행하세요.
- [ ] 공통 변경 후 `node qa/rogue-transitions.mjs`, `node qa/rogue-midrun.mjs`, `node qa/rogue-reviews.cjs`를 순서대로 실행하세요. 일괄 검증은 `./qa/rogue-automation.ps1 -Plus`이며 긴 작업입니다. 동일 조건을 중복 실행하지 마세요.
- [ ] 실기기에서는 OS·기종·브라우저를 적고 새 시험 프로필을 사용하세요. 마지막 확정 행동 직후와 연출 도중 앱을 종료해 재실행하고 진행·결제·해금 기록을 대조하세요. 실제 게임 중 30분 연속 플레이를 제안합니다. 시작·중간·종료 시 프레임 지연, 발열 경고, 오디오 끊김을 기록하고 센서값이 없으면 미측정으로 두세요.
- [ ] 스피커와 이어폰에서 평상시·보스·승리·패배를 화면 없이 구분할 수 있는지, 음악과 타격음 중 경고를 놓치는지 확인하세요. 동작 줄이기·경량 모드·무음에서도 필요한 상태가 문자나 모양으로 남아야 합니다. 자동 연출 검사만 다시 할 때는 `ROGUE_STAGE_SECONDS` 환경변수를 300으로 설정해 게임별로 실행하세요. 이 검사는 출력 음소거 상태입니다.

### P5 사용자 시험과 판정

- [ ] `node qa/scene-serve.cjs` 실행 후 [고정 장면](http://127.0.0.1:18940/__scenes)을 사용하세요. 게임별 신규 10명을 목표로 첫 행동을 설명 없이 관찰하고 별도 장면에서 응용 과제를 진행하세요. 유도 질문이나 재시작 요구 전에 자발적 재시도 여부를 기록하세요.
- [ ] 실패 시 첫 오입력과 이해하지 못한 정보를 기록하세요. 도움을 받은 뒤의 성공과 첫 무도움 성공은 분리하세요. 표본이 적으면 분모를 그대로 표시하세요. 비교작은 같은 기기·입력·제한시간·과제 난이도에 맞추고 순서를 교차하세요. 대응 상황이 없으면 G3는 보류하세요.
- [ ] 공용 품질표 2장의 기준으로 채점하세요. 재미·손맛·소리는 사람 평가가 없으면 상한 80, 근거가 없으면 미측정입니다. 게임별 결과와 재현 경로를 남긴 후 완료 항목에 날짜·커밋·검사 ID를 붙이세요.

## 매 작업 후 남길 기록

```text
게임 / 과제 ID / 날짜 / 빌드 / 담당
환경 / 시드 / 전략 / 지원 설정 / 표본 수
재현 순서 / 기대 / 실제 / 변경 파일과 변수 한 가지
수정 전후 / 별도 표본 / 실패·복구 / 부작용 / 채택·철회
사람 무도움 성공 수 / 자발 재도전 수 / 실기기와 청취 결과
남은 미확인 / 다음 작업 / 증거 경로
```

배포를 요청받으면 원격 최신 변경과 겹치는 파일을 확인하고 강제 푸시 없이 진행하세요. 직전 배포에서 별도 게임의 터치 검사와 무작위 대전이 실패한 이력이 있습니다. 재현과 로그를 먼저 확인하고 검사 기준은 유지하세요. 성공한 실행의 SHA와 실제 게시 파일을 대조하세요.

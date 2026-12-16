# 142종 미체크 전체 목록

2026-12-15 · [원본 평가 문서](QA-142-SCORE-KO.md) · [진행 중 구성품 대조표](QA-142-P4C-KO.csv)

원문 미체크 표시 236개를 게임별 142개와 공통·이력 94개로 나누었다. 이 중 16개는 완료 행에 이어지는 미완료 문구다. 이후 수정 및 중복을 포함하므로 현재 결함 수로 합산하지 않는다. 원문 줄 번호는 이 목록 작성 시점 기준이다.

## P5 · 2026-12-15

[게임별 근거](QA-142-P5-EVIDENCE-KO.csv) · [10항목 평점](QA-142-P5-SCORE-KO.csv) · [구성품 459개](QA-142-P5-PARTS-KO.csv)

P5-1·2의 체크는 터치 자동 확대 경로만 해당한다. 기본 크기 44px 미만 51종과 24px 미만 17종은 남아 있다.

- [x] P5-1 24px 미만 우선 17종 — 17종 44화면에서 기본 터치 확대·취소, 17종 확정 1회 확인. 원판 크기 유지.
- [x] P5-2 44px 미만 잔여 34종 — 34종 54화면 추가. 총 98화면 자동 확대·취소 및 844폭 표본 30종 확정 검사 통과. 원판의 44px 미만은 별도.
- [x] P5-3 이동음 7종 — 6종 드래그 마찰음 및 피아노 건반 연속 발음 확인. 수열 기억의 재시작 버튼은 제외.
- [ ] P5-4 특수 국면 구성품 — 142종 284개 표본 및 체커 단일·연속 잡기 승급 확인. 459개 중 110개 명칭·색상 일치, 349개 개별 대응 미확정. 전 국면 완료 아님.
- [x] P5-5 재질 반응 — 8종 재질에 따른 반동 감쇠·이동 저항 차등 구현. 최종 동작 검사는 P5-10.
- [x] P5-6 음량과 중첩 — 8종 재질음 및 141종 P4G 접촉음 샘플 청취. 두 게임 8중 동시 재생 시 0.400→0.186 감쇠 확인. 전체 실시간 청취는 별도.
- [ ] P5-7 규칙 대조 — 6개 규칙 검사 묶음 통과. WCDF 체커·컬러레또·AGA 바둑 쟁점 대조. 나머지 판본 원문 대조 미완료.
- [ ] P5-8 AI 반복 대전 — 아마존 700판, 럭키 넘버스 300판, 만칼라 300판 검증. 전체 AI 난이도 재평가 미완료.
- [ ] P5-9 튜토리얼 — 100종 힌트·따라 하기 좌표·수별 시범, 살롱 시범 일시정지, 피아노 오답 순번, 라스베가스 동점 예시 구현. 초보자 독립 평가는 미완료.
- [x] P5-10 142종 회귀 — 142종 공통 회귀 통과. 리치 마작 보완 후 재검사, 종이 소리 수정 뒤 카드 3종 재실행.
- [ ] P5-11 재평가 — 10항목 중 3항목 계측 갱신, 평균 82.2점. 90점 이상 0종. 전체 항목 독립 재채점 미완료.

## P4G 진행 화면 재검사 · 2026-12-15

[공통 검사와 점수](QA-142-P4G-SCORE-KO.csv) · [게임별 진행 표본](QA-142-P4G-KO.csv) · [접촉음 모음](qa-results/p4g/contact.wav)

- [x] P4F 미검사 게임을 포함해 142종 공통 회귀 검사 완료. 목록 모형 459개와 진행 중 가로 화면 284개에서의 렌더링 신호를 별도로 검사했다.
- [x] 진행 화면 284개 입력 및 접촉 애니메이션 확인. 141종의 재질음과 피아노 발음 확인. 벽바둑·럭키 넘버스·산토리니·돼지 꼬리·요트 다이스·레드 세븐 등 수정 후 재검사.
- [x] 엔진 122종 종료, 솔리테어 2종 마지막 수 별도 검사, 18종은 실행 화면 입력만 검사. 가중 82.2점, 6영역 81.6점.
- [ ] 44px 미만 51종 중 24px 미만 17종 우선. 남은 특수 국면, 이동음 미관측 7종, 실시간 청취 및 독립 재평가. 자세한 근거는 종합 평가 P4G 절 참고.

## P4F 구성품·동작·효과음 · 2026-12-15

- [x] 클로버의 판 위·이동 중 입체 형상 통합. 체커와 유리 구슬 등 집기 모델 구분. 코인·칩·도미노·상아 패 형상 보완.
- [x] 라스베가스 이동 궤적·착지, 럭키 넘버스 배치 및 재질별 반동·마찰음·접촉음 수정.
- [x] 구성품 459개 형상 생성 검사, 12종 브라우저 입력, 4종 동작 줄이기, 재질 8종 파형 샘플 확인.
- [ ] 전 국면 실제 연결과 이동 확인, 재질별 청취. 미검사 게임 회귀 검증은 P4G에서 완료. 세부 근거는 [종합 평가](QA-142-SCORE-KO.md) P4F 절 참고.

## P4E 후속 처리 · 2026-12-15

[게임별 검사표](QA-142-P4E-KO.csv) · [공통 점수와 계측 회차](QA-142-P4E-SCORE-KO.csv) · [작업 이력](QA-142-SCORE-KO.md)

- [x] 체커 일반·승급 말, 헥스, 나인 멘스 모리스, 오목·9줄 바둑 등 모델 수정. 체커의 승급 직후 실제 판은 추가 확인 필요.
- [x] 실전 판 확대와 취소 51종 95개 화면, 30종에서 확정 1회 전달 확인. 확대 확정 시 착지 표시와 접촉음 연결.
- [x] 6볼 퍼즐 원본 낙하 키 확대 및 6개 화면 검사. 리치 마작의 작은 대상은 재현 보류.
- [x] 시범 위치와 혼자 풀기 정답 숨김 13종 표본. 케일스와 도슨 케일스 시범 분리.
- [x] 수순 보관·재생 속도·복귀·삭제 20종 검사. 오더 앤 카오스 난이도 수정 및 2회 합계 1,000판.
- [x] 11종 공통 검사 재실행. 131종은 P4D 유지.
- [ ] 원본 44px 미만 52종 중 24px 미만 18종 우선. 국면별 모델, 효과음 청취, 판본·학습·AI, 복기 확대 및 독립 평가는 종합 평가 P4E 절 참고.

## P4D 후속 처리 · 2026-12-15

아래 원본 목록은 작성 당시 상태를 보존한다. 이 절에서 완료한 검사의 범위를 확인할 수 있다.

- [x] P4-1 [31종 50개 식별자](QA-31-P4D-KO.csv)를 재현하고 기능별로 분류했다. review-range.webp는 초원 배경이며 구성품 모델 대상에서 제외했다. 현재 코드의 직접 참조는 찾지 못했다.
- [x] P4-2~3 소유 도장·화투 패 받침·입력 대기 소켓 추가. 3건 모두 실전 화면에서 렌더 확인.
- [x] P4-4~5 마찰음 및 복귀 처리 개선. 6종에서 입력 후 접촉 이벤트와 잔여 효과 제거 확인.
- [x] P4-6 24px 미만 대상 19종의 확대 터치, 취소, 확정 재검증.
- [x] P4-7 6종 오답 안내·재도전 표본 검사.
- [x] P4-8~9 8개 회귀 스크립트 통과, 오더 앤 카오스와 SOS의 1,160국면 계산 대조 및 난이도 1,000판.
- [x] P4-10 공개 정보 대전 20종의 수순 복원 및 자동 재생·복귀.
- [x] P4-11 공통 검사 142/142 및 [평가표 갱신](QA-142-P4D-SCORE-KO.csv). 하나후다 가로 3종 손패 8장 확인.
- [ ] 전 구성품의 모든 국면 연결 대조, 작은 조작부 개선, 판본·난이도 확대, 독립 재평가와 각 항목 90점 목표. [종합 평가](QA-142-SCORE-KO.md) 마지막 P4D 절 참고.

## 현재 확인할 범위

기존 336건은 대조 완료. 30개 파일 중 29개는 참조를 찾았으며 review-range.webp는 배경으로 분류했다. 이번 원본 44px 미만 53종(리치 마작 조건부 1종 포함) 중 19종은 24px 미만이다. 51종의 확대 선택은 검증했고 6볼 퍼즐은 시간제라 수동 확대를 유지한다. 실기기는 요청에 따라 보류한다.

## P4C에서 발견한 후보 31종 · P4D 대조 완료

조작 버튼과 빈칸, 상태 표시가 섞여 있다. 각 식별자는 실제 구성품인지 먼저 확인한다.

|번호|게임|대조할 식별자|근거|
|---|---|---|---|
|2|점과 상자|`span.piece.box.own1`|[관찰 기록](qa-results/studio142/p4c-confirm/ww-2.json)|
|3|요트 다이스|`button.piece.primary.record`|[관찰 기록](qa-results/studio142/p4c-turns/ww-3.json)|
|8|체커|`button.piece.cell.target`|[관찰 기록](qa-results/studio142/p4c-turns/ww-8.json)|
|9|토끼와 사냥개|`button.piece.cell.target`<br>`span.piece.cell.last-move`|[관찰 기록](qa-results/studio142/p4c-turns/ww-9.json)|
|11|도미노|`button.piece.primary`|[관찰 기록](qa-results/studio142/p4c-turns/ww-11.json)|
|12|차이니즈 체커|`button.piece.cell.target`|[관찰 기록](qa-results/studio142/p4c-turns/ww-12.json)|
|14|백개먼|`span.piece.point.last-move`<br>`span.piece.point.by-ai`<br>`button.piece.move-chip`|[관찰 기록](qa-results/studio142/p4c-turns/ww-14.json)|
|16|체스|`button.piece.cell.target`|[관찰 기록](qa-results/studio142/p4c-turns/ww-16.json)|
|17|쇼기|`button.piece.cell.target`|[관찰 기록](qa-results/studio142/p4c-turns/ww-17.json)|
|19|하나후다 · 코이코이|`button.piece.hana-empty`|[관찰 기록](qa-results/studio142/p4c-turns/ww-19.json)|
|22|대부호|`button.piece`|[관찰 기록](qa-results/studio142/p4c-turns/ww-24.json)|
|26|전쟁|`button.piece.war-auto.on`|[관찰 기록](qa-results/studio142/p4c-turns/ww-28.json)|
|50|9줄 바둑|`span.piece.t7`|[관찰 기록](qa-results/studio142/p4c-confirm/salon-go.json)|
|52|벽바둑|`button.cell`<br>`button.cell.picked`<br>`button.cell.wall-t.wall-l`<br>`button.cell.last-cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-1.json)|
|53|벽바둑 2|`button.cell`<br>`button.cell.wall-l.last-cell`<br>`button.cell.picked`<br>`button.cell.wall-l`<br>`button.cell.last-cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-2.json)|
|69|촘프|`button.cell.last-cell.landed`<br>`button.cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-18.json)|
|72|도미니어링|`button.cell.picked`|[관찰 기록](qa-results/studio142/p4c-turns/second-21.json)|
|73|크램|`button.cell.picked`|[관찰 기록](qa-results/studio142/p4c-turns/second-22.json)|
|74|스노트|`button.cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-23.json)|
|75|콜|`button.cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-24.json)|
|76|미제르 삼목|`button.cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-25.json)|
|77|오더 앤 카오스|`button.cell`<br>`button.cell.picked`|[관찰 기록](qa-results/studio142/p4c-turns/second-26.json)|
|78|노택토|`button.cell.sub0`<br>`button.cell.sub1`<br>`button.cell.sub2`<br>`button.cell.sub0.spent-board`<br>`button.cell.sub1.spent-board`|[관찰 기록](qa-results/studio142/p4c-turns/second-27.json)|
|79|트레블크로스|`button.cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-28.json)|
|80|SOS|`button.cell`<br>`button.cell.picked`|[관찰 기록](qa-results/studio142/p4c-turns/second-29.json)|
|82|헥사페시|`button.cell.last-cell`|[관찰 기록](qa-results/studio142/p4c-turns/second-31.json)|
|83|아마존|`button.cell.last-cell`<br>`button.cell.legal`<br>`button.cell.picked`|[관찰 기록](qa-results/studio142/p4c-confirm/second-32.json)|
|95|수열 기억|`i.bulb`|[관찰 기록](qa-results/studio142/p4c-turns/second-44.json)|
|107|젝스님트|`button.move.t0`|[관찰 기록](qa-results/studio142/p4c-turns/salon-six.json)|
|118|픽꼬미노|`button.move.t0`|[관찰 기록](qa-results/studio142/p4c-confirm/salon-worms.json)|
|123|세트|`button.move.t0`|[관찰 기록](qa-results/studio142/p4c-turns/salon-set.json)|

## 원본 크기 24px 미만 19종

점과 상자, 나인 멘스 모리스, 헥스, 체커, 오목, 차이니즈 체커, 돼지 꼬리, 6볼 퍼즐, 9줄 바둑, 케일스, 도슨 케일스, 노택토, 트레블크로스, 산토리니, 퀵소, 구리 철도, 달빛 우편국, 빙하 관측소, 밀물 다리

## 게임별 미체크 142개

### Worldwide 51

- [ ] 001 만칼라 · 마지막 구슬의 도착 칸과 추가 차례를 미리 표시 · [측정](qa-results/relief142/ww-1.json) · [화면](qa-results/relief142/ww-1.png) · [원문 899행](QA-142-SCORE-KO.md#L899)
- [ ] 002 점과 상자 · 손가락 아래의 선을 확대하고 상대에게 내줄 상자 예고 · [측정](qa-results/relief142/ww-2.json) · [화면](qa-results/relief142/ww-2.png) · [원문 900행](QA-142-SCORE-KO.md#L900)
- [ ] 003 요트 다이스 · 선택한 조합의 합계와 보너스까지 남은 점수 강조 · [측정](qa-results/relief142/ww-3.json) · [화면](qa-results/relief142/ww-3.png) · [원문 901행](QA-142-SCORE-KO.md#L901)
- [ ] 004 사목 · 마지막 돌과 상대의 즉시 승리 위협을 복기에서 연결 · [측정](qa-results/relief142/ww-4.json) · [화면](qa-results/relief142/ww-4.png) · [원문 902행](QA-142-SCORE-KO.md#L902)
- [ ] 005 히트 앤 블로 · 기호로도 이전 추측과 일치 개수를 대조 · [측정](qa-results/relief142/ww-5.json) · [화면](qa-results/relief142/ww-5.png) · [원문 903행](QA-142-SCORE-KO.md#L903)
- [ ] 006 나인 멘스 모리스 · 이동과 제거 단계에서 완성한 세 점을 선으로 표시 · [측정](qa-results/relief142/ww-6.json) · [화면](qa-results/relief142/ww-6.png) · [원문 904행](QA-142-SCORE-KO.md#L904)
- [ ] 007 헥스 · 목표 변과 교환 뒤 색을 미리 표시 · [측정](qa-results/relief142/ww-7.json) · [화면](qa-results/relief142/ww-7.png) · [원문 905행](QA-142-SCORE-KO.md#L905)
- [ ] 008 체커 · 연속 점프 경로와 강제 포획을 선택 전에 강조 · [측정](qa-results/relief142/ww-8.json) · [화면](qa-results/relief142/ww-8.png) · [원문 906행](QA-142-SCORE-KO.md#L906)
- [ ] 009 토끼와 사냥개 · 양 진영의 다른 승리 조건을 판 양끝에 표시 · [측정](qa-results/relief142/ww-9.json) · [화면](qa-results/relief142/ww-9.png) · [원문 907행](QA-142-SCORE-KO.md#L907)
- [ ] 010 오목 · 착점 확대와 금수 사유를 같은 위치에 표시 · [측정](qa-results/relief142/ww-10.json) · [화면](qa-results/relief142/ww-10.png) · [원문 908행](QA-142-SCORE-KO.md#L908)
- [ ] 011 도미노 · 맞는 끝으로 패 이동을 예고 · [측정](qa-results/relief142/ww-11.json) · [화면](qa-results/relief142/ww-11.png) · [원문 909행](QA-142-SCORE-KO.md#L909)
- [ ] 012 차이니즈 체커 · 여러 번 건너뛰는 경로를 단계별로 표시 · [측정](qa-results/relief142/ww-12.json) · [화면](qa-results/relief142/ww-12.png) · [원문 910행](QA-142-SCORE-KO.md#L910)
- [ ] 013 루도 · 이동 후 피격 가능 칸과 안전 칸을 구별 · [측정](qa-results/relief142/ww-13.json) · [화면](qa-results/relief142/ww-13.png) · [원문 911행](QA-142-SCORE-KO.md#L911)
- [ ] 014 백개먼 · 두 주사위의 사용 순서별 합법 경로를 비교 · [측정](qa-results/relief142/ww-14.json) · [화면](qa-results/relief142/ww-14.png) · [원문 912행](QA-142-SCORE-KO.md#L912)
- [ ] 015 리버시 · 뒤집힐 방향과 개수를 누르는 동안 예고 · [측정](qa-results/relief142/ww-15.json) · [화면](qa-results/relief142/ww-15.png) · [원문 913행](QA-142-SCORE-KO.md#L913)
- [ ] 016 체스 · 좌측 상태 문구와 도구를 분리하고 체크 경로 강조 · [측정](qa-results/relief142/ww-16.json) · [화면](qa-results/relief142/ww-16.png) · [원문 914행](QA-142-SCORE-KO.md#L914)
- [ ] 017 쇼기 · 승격 전후 이동과 잡은 말 재투입 위치를 확대 · [측정](qa-results/relief142/ww-17.json) · [화면](qa-results/relief142/ww-17.png) · [원문 915행](QA-142-SCORE-KO.md#L915)
- [ ] 018 미니 쇼기 · 일반 쇼기와 다른 반복 패배 조건을 직전에 안내 · [측정](qa-results/relief142/ww-18.json) · [화면](qa-results/relief142/ww-18.png) · [원문 916행](QA-142-SCORE-KO.md#L916)
- [ ] 019 하나후다 · 코이코이 · 월별 짝과 코이코이 위험 표시 · [측정](qa-results/relief142/ww-19.json) · [화면](qa-results/relief142/ww-19.png) · [원문 917행](QA-142-SCORE-KO.md#L917)
- [ ] 020 리치 마작 · 대기패·후리텐 근거를 한 번에 조회 · [측정](qa-results/relief142/ww-20.json) · [화면](qa-results/relief142/ww-20.png) · [원문 918행](QA-142-SCORE-KO.md#L918)
- [ ] 021 라스트 카드 · 중첩 규칙과 다음 차례의 부담을 카드 위에 표시 · [측정](qa-results/relief142/ww-21.json) · [화면](qa-results/relief142/ww-21.png) · [원문 919행](QA-142-SCORE-KO.md#L919)
- [ ] 022 대부호 · 옵션을 접고 여러 장 선택 결과를 고정 · [측정](qa-results/relief142/ww-24.json) · [화면](qa-results/relief142/ww-24.png) · [원문 920행](QA-142-SCORE-KO.md#L920)
- [ ] 023 세븐스 · 7에서 이어진 끝 숫자와 남은 패스를 상시 표시 · [측정](qa-results/relief142/ww-25.json) · [화면](qa-results/relief142/ww-25.png) · [원문 921행](QA-142-SCORE-KO.md#L921)
- [ ] 024 스피드 · 빠른 입력 실패 시 맞는 더미와 직전 순위를 표시 · [측정](qa-results/relief142/ww-26.json) · [화면](qa-results/relief142/ww-26.png) · [원문 922행](QA-142-SCORE-KO.md#L922)
- [ ] 025 짝 맞추기 · 작은 화면에서 마지막 공개 쌍을 더 오래 유지 · [측정](qa-results/relief142/ww-27.json) · [화면](qa-results/relief142/ww-27.png) · [원문 923행](QA-142-SCORE-KO.md#L923)
- [ ] 026 전쟁 · 연속 동점 연출과 자동 속도 조절 강화 · [측정](qa-results/relief142/ww-28.json) · [화면](qa-results/relief142/ww-28.png) · [원문 924행](QA-142-SCORE-KO.md#L924)
- [ ] 027 타코야키 · 연쇄로 열린 숫자 경로를 차례로 강조 · [측정](qa-results/relief142/ww-29.json) · [화면](qa-results/relief142/ww-29.png) · [원문 925행](QA-142-SCORE-KO.md#L925)
- [ ] 028 돼지 꼬리 · 줄 사이 간격과 최근 공개 무늬 확대 · [측정](qa-results/relief142/ww-30.json) · [화면](qa-results/relief142/ww-30.png) · [원문 926행](QA-142-SCORE-KO.md#L926)
- [ ] 029 골프 · 바람·거리·클럽별 착지 오차를 복기 · [측정](qa-results/relief142/ww-31.json) · [화면](qa-results/relief142/ww-31.png) · [원문 927행](QA-142-SCORE-KO.md#L927)
- [ ] 030 당구 · 작은 공 접점 확대와 첫 충돌 뒤 경로 예측 · [측정](qa-results/relief142/ww-32.json) · [화면](qa-results/relief142/ww-32.png) · [원문 928행](QA-142-SCORE-KO.md#L928)
- [ ] 031 볼링 · 핀 잔여 배치와 회전 방향을 투구 직후 표시 · [측정](qa-results/relief142/ww-33.json) · [화면](qa-results/relief142/ww-33.png) · [원문 929행](QA-142-SCORE-KO.md#L929)
- [ ] 032 다트 · 남은 점수별 마무리 경로와 적중 오차 표시 · [측정](qa-results/relief142/ww-34.json) · [화면](qa-results/relief142/ww-34.png) · [원문 930행](QA-142-SCORE-KO.md#L930)
- [ ] 033 캐롬 · 퀸 커버 차례와 반칙으로 복귀한 원반 강조 · [측정](qa-results/relief142/ww-35.json) · [화면](qa-results/relief142/ww-35.png) · [원문 931행](QA-142-SCORE-KO.md#L931)
- [ ] 034 토이 테니스 · 반대쪽 이동과 스윙 타이밍을 동작 예시로 연결 · [측정](qa-results/relief142/ww-36.json) · [화면](qa-results/relief142/ww-36.png) · [원문 932행](QA-142-SCORE-KO.md#L932)
- [ ] 035 토이 축구 · 선택한 줄과 킥 방향에 색·화살표를 함께 표시 · [측정](qa-results/relief142/ww-37.json) · [화면](qa-results/relief142/ww-37.png) · [원문 933행](QA-142-SCORE-KO.md#L933)
- [ ] 036 토이 컬링 · 하우스 경계 판정과 남은 투구별 득점 미리보기 · [측정](qa-results/relief142/ww-38.json) · [화면](qa-results/relief142/ww-38.png) · [원문 934행](QA-142-SCORE-KO.md#L934)
- [ ] 037 토이 복싱 · 가드 유지와 반격 가능 시점의 시각 신호 강화 · [측정](qa-results/relief142/ww-39.json) · [화면](qa-results/relief142/ww-39.png) · [원문 935행](QA-142-SCORE-KO.md#L935)
- [ ] 038 토이 야구 · 타격이 빠른지 늦은지 타석마다 짧게 피드백 · [측정](qa-results/relief142/ww-40.json) · [화면](qa-results/relief142/ww-40.png) · [원문 936행](QA-142-SCORE-KO.md#L936)
- [ ] 039 에어 하키 · 말렛 아래 퍽이 가릴 때 접촉점 표시 · [측정](qa-results/relief142/ww-41.json) · [화면](qa-results/relief142/ww-41.png) · [원문 937행](QA-142-SCORE-KO.md#L937)
- [ ] 040 슬롯 카 · 커브 진입과 이탈 원인을 랩별로 비교 · [측정](qa-results/relief142/ww-42.json) · [화면](qa-results/relief142/ww-42.png) · [원문 938행](QA-142-SCORE-KO.md#L938)
- [ ] 041 낚시 · 수면 효과에 묻히는 입질과 장력 경고를 진동과 동기화 · [측정](qa-results/relief142/ww-43.json) · [화면](qa-results/relief142/ww-43.png) · [원문 939행](QA-142-SCORE-KO.md#L939)
- [ ] 042 배틀 탱크 · 아군 표식과 점수 대비 강화 · [측정](qa-results/relief142/ww-44.json) · [화면](qa-results/relief142/ww-44.png) · [원문 940행](QA-142-SCORE-KO.md#L940)
- [ ] 043 팀 탱크 · 내 캐릭터와 동료의 식별 기호를 고정 · [측정](qa-results/relief142/ww-45.json) · [화면](qa-results/relief142/ww-45.png) · [원문 941행](QA-142-SCORE-KO.md#L941)
- [ ] 044 사격 갤러리 · 남은 기회와 연속 성공 보너스의 시각 피드백 강화 · [측정](qa-results/relief142/ww-46.json) · [화면](qa-results/relief142/ww-46.png) · [원문 942행](QA-142-SCORE-KO.md#L942)
- [ ] 045 6볼 퍼즐 · 열 선택 및 회전 결과를 반투명 구슬로 예고 · [측정](qa-results/relief142/ww-47.json) · [화면](qa-results/relief142/ww-47.png) · [원문 943행](QA-142-SCORE-KO.md#L943)
- [ ] 046 슬라이딩 퍼즐 · 출발 전 끊긴 지점을 짧게 강조하는 단계 힌트 제공 · [측정](qa-results/relief142/ww-48.json) · [화면](qa-results/relief142/ww-48.png) · [원문 944행](QA-142-SCORE-KO.md#L944)
- [ ] 047 마작 솔리테어 · 작은 패 확대와 막힌 방향 설명 추가 · [측정](qa-results/relief142/ww-49.json) · [화면](qa-results/relief142/ww-49.png) · [원문 945행](QA-142-SCORE-KO.md#L945)
- [ ] 048 클론다이크 솔리테어 · 같은 더미 순환이 반복되면 이전 분기로 안내 · [측정](qa-results/relief142/ww-50.json) · [화면](qa-results/relief142/ww-50.png) · [원문 946행](QA-142-SCORE-KO.md#L946)
- [ ] 049 스파이더 솔리테어 · 이동 가능 묶음과 빈 열 보충 순서를 함께 표시 · [측정](qa-results/relief142/ww-51.json) · [화면](qa-results/relief142/ww-51.png) · [원문 947행](QA-142-SCORE-KO.md#L947)
- [ ] 050 9줄 바둑 · 통과 영역을 접고 전체 판과 사석 근거 표시 · [측정](qa-results/relief142/salon-go.json) · [화면](qa-results/relief142/salon-go.png) · [원문 948행](QA-142-SCORE-KO.md#L948)
- [ ] 051 테이블 피아노 · 시범을 구간별로 따라 치고 박자 오차를 확인하게 구성 · [측정](qa-results/relief142/piano.json) · [화면](qa-results/relief142/piano.png) · [원문 949행](QA-142-SCORE-KO.md#L949)

### Second 51

- [ ] 052 벽바둑 · 벽 설치 뒤 영역 변화를 미리 표시 · [측정](qa-results/relief142/second-1.json) · [화면](qa-results/relief142/second-1.png) · [원문 950행](QA-142-SCORE-KO.md#L950)
- [ ] 053 벽바둑 2 · 돌파 가능 횟수와 벽 통과 경로 강조 · [측정](qa-results/relief142/second-2.json) · [화면](qa-results/relief142/second-2.png) · [원문 951행](QA-142-SCORE-KO.md#L951)
- [ ] 054 이마 포커 · 베팅 후 예상 손익과 상대 반응을 복기 · [측정](qa-results/relief142/second-3.json) · [화면](qa-results/relief142/second-3.png) · [원문 952행](QA-142-SCORE-KO.md#L952)
- [ ] 055 양면 포커 · 공개할 면과 상대에게 노출되는 정보를 미리 표시 · [측정](qa-results/relief142/second-4.json) · [화면](qa-results/relief142/second-4.png) · [원문 953행](QA-142-SCORE-KO.md#L953)
- [ ] 056 기억 포커 · 뒤집히기 전 남은 시간과 문양 대비 강화 · [측정](qa-results/relief142/second-5.json) · [화면](qa-results/relief142/second-5.png) · [원문 954행](QA-142-SCORE-KO.md#L954)
- [ ] 057 방정식 포커 · 선택한 항으로 완성되는 식을 확대 · [측정](qa-results/relief142/second-6.json) · [화면](qa-results/relief142/second-6.png) · [원문 955행](QA-142-SCORE-KO.md#L955)
- [ ] 058 하이로 포커 · 동률 처리와 남은 범위를 표시 · [측정](qa-results/relief142/second-7.json) · [화면](qa-results/relief142/second-7.png) · [원문 956행](QA-142-SCORE-KO.md#L956)
- [ ] 059 페어 드로 포커 · 남길 패에 테두리와 교체 결과 표시 · [측정](qa-results/relief142/second-8.json) · [화면](qa-results/relief142/second-8.png) · [원문 957행](QA-142-SCORE-KO.md#L957)
- [ ] 060 흑과 백 · 낸 패와 남은 패를 분리 · [측정](qa-results/relief142/second-9.json) · [화면](qa-results/relief142/second-9.png) · [원문 958행](QA-142-SCORE-KO.md#L958)
- [ ] 061 공개 현상금 · 남은 입찰 카드를 한 줄에 정렬 · [측정](qa-results/relief142/second-10.json) · [화면](qa-results/relief142/second-10.png) · [원문 959행](QA-142-SCORE-KO.md#L959)
- [ ] 062 경매 빙고 · 입찰 대상과 빙고 완성 가능 줄을 연결 · [측정](qa-results/relief142/second-11.json) · [화면](qa-results/relief142/second-11.png) · [원문 960행](QA-142-SCORE-KO.md#L960)
- [ ] 063 이월 경매 · 누적 상금 이동과 다음 보상을 강조 · [측정](qa-results/relief142/second-12.json) · [화면](qa-results/relief142/second-12.png) · [원문 961행](QA-142-SCORE-KO.md#L961)
- [ ] 064 무거운 13 · 하단의 추가 놓을 카드와 비율 선택을 고정 · [측정](qa-results/relief142/second-13.json) · [화면](qa-results/relief142/second-13.png) · [원문 962행](QA-142-SCORE-KO.md#L962)
- [ ] 065 양날의 경매 · 손실 입찰 여부를 색과 기호로 중복 표시 · [측정](qa-results/relief142/second-14.json) · [화면](qa-results/relief142/second-14.png) · [원문 963행](QA-142-SCORE-KO.md#L963)
- [ ] 066 님 · 한 더미에서 가져갈 수량을 드래그로 예고 · [측정](qa-results/relief142/second-15.json) · [화면](qa-results/relief142/second-15.png) · [원문 964행](QA-142-SCORE-KO.md#L964)
- [ ] 067 미제르 님 · 마지막 구슬 패배를 잔여 한 개에서 강조 · [측정](qa-results/relief142/second-16.json) · [화면](qa-results/relief142/second-16.png) · [원문 965행](QA-142-SCORE-KO.md#L965)
- [ ] 068 위토프의 게임 · 양쪽에서 같은 양을 빼는 동작을 동시 표시 · [측정](qa-results/relief142/second-17.json) · [화면](qa-results/relief142/second-17.png) · [원문 966행](QA-142-SCORE-KO.md#L966)
- [ ] 069 촘프 · 사라질 직사각형과 독 칸 강조 · [측정](qa-results/relief142/second-18.json) · [화면](qa-results/relief142/second-18.png) · [원문 967행](QA-142-SCORE-KO.md#L967)
- [ ] 070 케일스 · 판 확대 전에도 인접 두 개 선택 범위를 확대 · [측정](qa-results/relief142/second-19.json) · [화면](qa-results/relief142/second-19.png) · [원문 968행](QA-142-SCORE-KO.md#L968)
- [ ] 071 도슨 케일스 · 인접 두 핀을 미리 묶고 분리된 구간 표시 · [측정](qa-results/relief142/second-20.json) · [화면](qa-results/relief142/second-20.png) · [원문 969행](QA-142-SCORE-KO.md#L969)
- [ ] 072 도미니어링 · 놓일 두 칸에 반투명 도미노 표시 · [측정](qa-results/relief142/second-21.json) · [화면](qa-results/relief142/second-21.png) · [원문 970행](QA-142-SCORE-KO.md#L970)
- [ ] 073 크램 · 첫 칸 선택 시 두 번째 칸 후보를 방향별로 구별 · [측정](qa-results/relief142/second-22.json) · [화면](qa-results/relief142/second-22.png) · [원문 971행](QA-142-SCORE-KO.md#L971)
- [ ] 074 스노트 · 상대 돌과 인접해 놓지 못하는 사유 표시 · [측정](qa-results/relief142/second-23.json) · [화면](qa-results/relief142/second-23.png) · [원문 972행](QA-142-SCORE-KO.md#L972)
- [ ] 075 콜 · 같은 색 인접 금지 영역을 선택 중 음영 처리 · [측정](qa-results/relief142/second-24.json) · [화면](qa-results/relief142/second-24.png) · [원문 973행](QA-142-SCORE-KO.md#L973)
- [ ] 076 미제르 삼목 · 세 개를 만들면 지는 역전 규칙을 계속 표시 · [측정](qa-results/relief142/second-25.json) · [화면](qa-results/relief142/second-25.png) · [원문 974행](QA-142-SCORE-KO.md#L974)
- [ ] 077 오더 앤 카오스 · 현재 역할과 다섯 줄 후보를 함께 표시 · [측정](qa-results/relief142/second-26.json) · [화면](qa-results/relief142/second-26.png) · [원문 975행](QA-142-SCORE-KO.md#L975)
- [ ] 078 노택토 · 사용이 끝난 판과 마지막 유효 판을 구분 · [측정](qa-results/relief142/second-27.json) · [화면](qa-results/relief142/second-27.png) · [원문 976행](QA-142-SCORE-KO.md#L976)
- [ ] 079 트레블크로스 · 가로 폭을 늘리고 인접 세 칸 강조 · [측정](qa-results/relief142/second-28.json) · [화면](qa-results/relief142/second-28.png) · [원문 977행](QA-142-SCORE-KO.md#L977)
- [ ] 080 SOS · 완성한 SOS와 추가 턴을 선으로 연결 · [측정](qa-results/relief142/second-29.json) · [화면](qa-results/relief142/second-29.png) · [원문 978행](QA-142-SCORE-KO.md#L978)
- [ ] 081 심 삼각형 · 선 교차 시 선택한 양끝과 위험 삼각형 강조 · [측정](qa-results/relief142/second-30.json) · [화면](qa-results/relief142/second-30.png) · [원문 979행](QA-142-SCORE-KO.md#L979)
- [ ] 082 헥사페시 · 전진과 대각 포획을 서로 다른 표식으로 안내 · [측정](qa-results/relief142/second-31.json) · [화면](qa-results/relief142/second-31.png) · [원문 980행](QA-142-SCORE-KO.md#L980)
- [ ] 083 아마존 · 이동과 봉쇄 단계를 나누고 고립 영역을 복기 · [측정](qa-results/relief142/second-32.json) · [화면](qa-results/relief142/second-32.png) · [원문 981행](QA-142-SCORE-KO.md#L981)
- [ ] 084 기사의 여행 · 방문 순서와 남은 출구 수를 선택 힌트로 제공 · [측정](qa-results/relief142/second-33.json) · [화면](qa-results/relief142/second-33.png) · [원문 982행](QA-142-SCORE-KO.md#L982)
- [ ] 085 페그 솔리테어 · 뛰어넘을 구슬과 착지 홈을 동시에 강조 · [측정](qa-results/relief142/second-34.json) · [화면](qa-results/relief142/second-34.png) · [원문 983행](QA-142-SCORE-KO.md#L983)
- [ ] 086 15 퍼즐 · 숫자 크기와 목표 배열 미리보기 강화 · [측정](qa-results/relief142/second-35.json) · [화면](qa-results/relief142/second-35.png) · [원문 984행](QA-142-SCORE-KO.md#L984)
- [ ] 087 하노이의 탑 · 세 기둥과 원반 전체, 놓을 높이를 표시 · [측정](qa-results/relief142/second-36.json) · [화면](qa-results/relief142/second-36.png) · [원문 985행](QA-142-SCORE-KO.md#L985)
- [ ] 088 개구리 건너기 · 진행 방향과 건너뛸 수 있는 거리를 강조 · [측정](qa-results/relief142/second-37.json) · [화면](qa-results/relief142/second-37.png) · [원문 986행](QA-142-SCORE-KO.md#L986)
- [ ] 089 물통 계량 · 이동 후 수위와 남는 양을 화살표로 표시 · [측정](qa-results/relief142/second-38.json) · [화면](qa-results/relief142/second-38.png) · [원문 987행](QA-142-SCORE-KO.md#L987)
- [ ] 090 강 건너기 · 남겨질 조합의 위험을 출발 전에 예고 · [측정](qa-results/relief142/second-39.json) · [화면](qa-results/relief142/second-39.png) · [원문 988행](QA-142-SCORE-KO.md#L988)
- [ ] 091 라이트 아웃 · 탭 직전 반전될 십자 범위를 제시 · [측정](qa-results/relief142/second-40.json) · [화면](qa-results/relief142/second-40.png) · [원문 989행](QA-142-SCORE-KO.md#L989)
- [ ] 092 색 홍수 · 색상 이외 패턴과 합쳐질 영역 미리보기 · [측정](qa-results/relief142/second-41.json) · [화면](qa-results/relief142/second-41.png) · [원문 990행](QA-142-SCORE-KO.md#L990)
- [ ] 093 사메게임 · 제거 수·낙하 후 열 이동을 사전 표시 · [측정](qa-results/relief142/second-42.json) · [화면](qa-results/relief142/second-42.png) · [원문 991행](QA-142-SCORE-KO.md#L991)
- [ ] 094 결합 탐정 · 오답에서 서로 다른 속성을 하나씩 비교 · [측정](qa-results/relief142/second-43.json) · [화면](qa-results/relief142/second-43.png) · [원문 992행](QA-142-SCORE-KO.md#L992)
- [ ] 095 수열 기억 · 입력 리듬과 실패 지점을 순서대로 재생 · [측정](qa-results/relief142/second-44.json) · [화면](qa-results/relief142/second-44.png) · [원문 993행](QA-142-SCORE-KO.md#L993)
- [ ] 096 미니 스도쿠 · 후보 숫자 메모와 행·열 충돌을 분리 · [측정](qa-results/relief142/second-45.json) · [화면](qa-results/relief142/second-45.png) · [원문 994행](QA-142-SCORE-KO.md#L994)
- [ ] 097 네모 로직 · 완성된 줄 자동 흐림과 빈칸 확정 표시 · [측정](qa-results/relief142/second-46.json) · [화면](qa-results/relief142/second-46.png) · [원문 995행](QA-142-SCORE-KO.md#L995)
- [ ] 098 천칭 추론 · 이전 계량 결과 비교와 후보 제외 기록 제공 · [측정](qa-results/relief142/second-47.json) · [화면](qa-results/relief142/second-47.png) · [원문 996행](QA-142-SCORE-KO.md#L996)
- [ ] 099 마천루 · 해당 방향의 보이는 층을 옆에서 미리보기 · [측정](qa-results/relief142/second-48.json) · [화면](qa-results/relief142/second-48.png) · [원문 997행](QA-142-SCORE-KO.md#L997)
- [ ] 100 마방진 · 각 방향 합계와 목표 숫자 차이를 가장자리에 표시 · [측정](qa-results/relief142/second-49.json) · [화면](qa-results/relief142/second-49.png) · [원문 998행](QA-142-SCORE-KO.md#L998)
- [ ] 101 켄켄 미니 · 케이지 경계와 목표를 칸 안에 병기 · [측정](qa-results/relief142/second-50.json) · [화면](qa-results/relief142/second-50.png) · [원문 999행](QA-142-SCORE-KO.md#L999)
- [ ] 102 표적 수식 · 연산 중간값과 남은 수를 수식 한 줄로 표현 · [측정](qa-results/relief142/second-51.json) · [화면](qa-results/relief142/second-51.png) · [원문 1000행](QA-142-SCORE-KO.md#L1000)

### 인기 보드게임 40

- [ ] 103 아줄 · 공방 전체와 내 무늬줄을 동시에 볼 축소 모드 제공 · [측정](qa-results/relief142/salon-azul.json) · [화면](qa-results/relief142/salon-azul.png) · [원문 1001행](QA-142-SCORE-KO.md#L1001)
- [ ] 104 로스트 시티 · 투자 배율과 손익분기점을 선택 중 표시 · [측정](qa-results/relief142/salon-lost.json) · [화면](qa-results/relief142/salon-lost.png) · [원문 1002행](QA-142-SCORE-KO.md#L1002)
- [ ] 105 캔트 스탑 · 전체 경로와 실패 시 잃는 진척을 한 화면에 요약 · [측정](qa-results/relief142/salon-stop.json) · [화면](qa-results/relief142/salon-stop.png) · [원문 1003행](QA-142-SCORE-KO.md#L1003)
- [ ] 106 럭키 넘버스 · 공개 타일과 뽑기 더미를 고정 · [측정](qa-results/relief142/salon-lucky.json) · [화면](qa-results/relief142/salon-lucky.png) · [원문 1004행](QA-142-SCORE-KO.md#L1004)
- [ ] 107 젝스님트 · 예상 배치와 먹는 줄을 동시에 표시 · [측정](qa-results/relief142/salon-six.json) · [화면](qa-results/relief142/salon-six.png) · [원문 1005행](QA-142-SCORE-KO.md#L1005)
- [ ] 108 산토리니 · 5×5 전체를 고정하고 일꾼 이동과 건축 높이 강조 · [측정](qa-results/relief142/salon-santorini.json) · [화면](qa-results/relief142/salon-santorini.png) · [원문 1006행](QA-142-SCORE-KO.md#L1006)
- [ ] 109 포 세일 · 매물 그림과 포기 시 돌려받는 금액 표시 · [측정](qa-results/relief142/salon-sale.json) · [화면](qa-results/relief142/salon-sale.png) · [원문 1007행](QA-142-SCORE-KO.md#L1007)
- [ ] 110 라스베가스 · 다중 지폐 끝과 각 카지노 동률 제거 결과를 고정 · [측정](qa-results/relief142/vegas.json) · [화면](qa-results/relief142/vegas.png) · [원문 1008행](QA-142-SCORE-KO.md#L1008)
- [ ] 111 노 땡스! · 획득 전 연속 숫자 감점과 칩 이득 비교 · [측정](qa-results/relief142/salon-thanks.json) · [화면](qa-results/relief142/salon-thanks.png) · [원문 1009행](QA-142-SCORE-KO.md#L1009)
- [ ] 112 쇼텐토텐 · 아홉 경계석 요약과 선점 근거를 나란히 표시 · [측정](qa-results/relief142/salon-schotten.json) · [화면](qa-results/relief142/salon-schotten.png) · [원문 1010행](QA-142-SCORE-KO.md#L1010)
- [ ] 113 컬러레또 · 상위 세 색과 조커 적용 후 점수를 미리 표시 · [측정](qa-results/relief142/salon-coloretto.json) · [화면](qa-results/relief142/salon-coloretto.png) · [원문 1011행](QA-142-SCORE-KO.md#L1011)
- [ ] 114 쿼토 · 진열대 전체와 상대에게 건네는 속성을 요약 · [측정](qa-results/relief142/salon-quarto.json) · [화면](qa-results/relief142/salon-quarto.png) · [원문 1012행](QA-142-SCORE-KO.md#L1012)
- [ ] 115 하이 소사이어티 · 실제 낸 금액과 잔여 현금, 탈락 위험 표시 · [측정](qa-results/relief142/salon-society.json) · [화면](qa-results/relief142/salon-society.png) · [원문 1013행](QA-142-SCORE-KO.md#L1013)
- [ ] 116 라마 · 중복 벌점과 라운드 이탈 손익을 패 옆에 표시 · [측정](qa-results/relief142/salon-lama.json) · [화면](qa-results/relief142/salon-lama.png) · [원문 1014행](QA-142-SCORE-KO.md#L1014)
- [ ] 117 레드 세븐 · 선택 후 우세 여부와 동률 해소 카드를 표시 · [측정](qa-results/relief142/salon-red.json) · [화면](qa-results/relief142/salon-red.png) · [원문 1015행](QA-142-SCORE-KO.md#L1015)
- [ ] 118 픽꼬미노 · 눈 묶음을 직접 고르고 가능한 획득 타일을 강조 · [측정](qa-results/relief142/salon-worms.json) · [화면](qa-results/relief142/salon-worms.png) · [원문 1016행](QA-142-SCORE-KO.md#L1016)
- [ ] 119 더 게임 · 오름·내림 방향과 10 역행 가능 카드를 연결 · [측정](qa-results/relief142/salon-thegame.json) · [화면](qa-results/relief142/salon-thegame.png) · [원문 1017행](QA-142-SCORE-KO.md#L1017)
- [ ] 120 퀵소 · 가능한 밀기 방향과 완성 줄 예고 · [측정](qa-results/relief142/salon-quixo.json) · [화면](qa-results/relief142/salon-quixo.png) · [원문 1018행](QA-142-SCORE-KO.md#L1018)
- [ ] 121 고블렛 고블러스 · 말을 판으로 직접 이동하고 덮인 말의 크기 표시 · [측정](qa-results/relief142/salon-gobble.json) · [화면](qa-results/relief142/salon-gobble.png) · [원문 1019행](QA-142-SCORE-KO.md#L1019)
- [ ] 122 잉카의 황금 · 누적 보석과 위험 중복을 길 위에 시각화 · [측정](qa-results/relief142/salon-inca.json) · [화면](qa-results/relief142/salon-inca.png) · [원문 1020행](QA-142-SCORE-KO.md#L1020)
- [ ] 123 세트 · 12장 전체를 고정하고 오답 속성 비교 제공 · [측정](qa-results/relief142/salon-set.json) · [화면](qa-results/relief142/salon-set.png) · [원문 1021행](QA-142-SCORE-KO.md#L1021)
- [ ] 124 조수 정원 · 물길 연결과 고립 칸을 실제 정원처럼 구분 · [측정](qa-results/relief142/salon-tidal-garden.json) · [화면](qa-results/relief142/salon-tidal-garden.png) · [원문 1022행](QA-142-SCORE-KO.md#L1022)
- [ ] 125 등롱 골목 · 다른 색 등롱이 한 줄로 이어질 때의 보상 표시 · [측정](qa-results/relief142/salon-lantern-blocks.json) · [화면](qa-results/relief142/salon-lantern-blocks.png) · [원문 1023행](QA-142-SCORE-KO.md#L1023)
- [ ] 126 메아리 도예 · 거울 위치의 도자기 무늬와 대칭 득점을 색띠로 표시 · [측정](qa-results/relief142/salon-ceramic-echo.json) · [화면](qa-results/relief142/salon-ceramic-echo.png) · [원문 1024행](QA-142-SCORE-KO.md#L1024)
- [ ] 127 산호 계단 · 산호의 층별 윤곽과 배치 후 점수 표시 · [측정](qa-results/relief142/salon-coral-terraces.json) · [화면](qa-results/relief142/salon-coral-terraces.png) · [원문 1025행](QA-142-SCORE-KO.md#L1025)
- [ ] 128 구리 철도 · 출발·도착역과 연결 가능 구간을 밝은 동선으로 표시 · [측정](qa-results/relief142/salon-copper-lines.json) · [화면](qa-results/relief142/salon-copper-lines.png) · [원문 1026행](QA-142-SCORE-KO.md#L1026)
- [ ] 129 달빛 우편국 · 순환로를 닫을 마지막 구간과 봉투의 이동 경로 표시 · [측정](qa-results/relief142/salon-postal-loop.json) · [화면](qa-results/relief142/salon-postal-loop.png) · [원문 1027행](QA-142-SCORE-KO.md#L1027)
- [ ] 130 빙하 관측소 · 경로를 굵게 하고 관측소 간 연결 상태 표시 · [측정](qa-results/relief142/salon-glacier-link.json) · [화면](qa-results/relief142/salon-glacier-link.png) · [원문 1028행](QA-142-SCORE-KO.md#L1028)
- [ ] 131 밀물 다리 · 다음 밀물에 유리한 다리를 강조 · [측정](qa-results/relief142/salon-tidal-bridges.json) · [화면](qa-results/relief142/salon-tidal-bridges.png) · [원문 1029행](QA-142-SCORE-KO.md#L1029)
- [ ] 132 약초 상회 · 주문에 부족한 약초 수량과 교환 후 재고를 나란히 표시 · [측정](qa-results/relief142/salon-herb-consortium.json) · [화면](qa-results/relief142/salon-herb-consortium.png) · [원문 1030행](QA-142-SCORE-KO.md#L1030)
- [ ] 133 태엽 시장 · 장기 계약의 부품 계열별 투자 이득을 기어로 표시 · [측정](qa-results/relief142/salon-clockwork-bazaar.json) · [화면](qa-results/relief142/salon-clockwork-bazaar.png) · [원문 1031행](QA-142-SCORE-KO.md#L1031)
- [ ] 134 구름 주방 · 다음 특선의 변경 시점과 완성 요리 미리보기 제공 · [측정](qa-results/relief142/salon-cloud-kitchen.json) · [화면](qa-results/relief142/salon-cloud-kitchen.png) · [원문 1032행](QA-142-SCORE-KO.md#L1032)
- [ ] 135 종이 대사관 · 비축량이 명성으로 전환되는 과정을 인장으로 표현 · [측정](qa-results/relief142/salon-paper-embassy.json) · [화면](qa-results/relief142/salon-paper-embassy.png) · [원문 1033행](QA-142-SCORE-KO.md#L1033)
- [ ] 136 혜성 금고 · 목표치까지 남은 거리와 초과 위험을 칩으로 표시 · [측정](qa-results/relief142/salon-comet-vault.json) · [화면](qa-results/relief142/salon-comet-vault.png) · [원문 1034행](QA-142-SCORE-KO.md#L1034)
- [ ] 137 찻잎 열차 · 서로 다른 눈이 블렌딩되는 과정을 객차에 표시 · [측정](qa-results/relief142/salon-tea-train.json) · [화면](qa-results/relief142/salon-tea-train.png) · [원문 1035행](QA-142-SCORE-KO.md#L1035)
- [ ] 138 바람 진주 · 연속 성공에 따른 진주 누적과 위험을 서로 다른 형태로 표시 · [측정](qa-results/relief142/salon-wind-pearl.json) · [화면](qa-results/relief142/salon-wind-pearl.png) · [원문 1036행](QA-142-SCORE-KO.md#L1036)
- [ ] 139 화산 우체국 · 안전한 낮은 눈과 고보상의 높은 눈을 화산 위험계로 비교 · [측정](qa-results/relief142/salon-volcano-post.json) · [화면](qa-results/relief142/salon-volcano-post.png) · [원문 1037행](QA-142-SCORE-KO.md#L1037)
- [ ] 140 자정 경매 · 수집한 골동품 색과 남는 잔돈을 비교 · [측정](qa-results/relief142/salon-museum-auction.json) · [화면](qa-results/relief142/salon-museum-auction.png) · [원문 1038행](QA-142-SCORE-KO.md#L1038)
- [ ] 141 신호의 궁정 · 두 번째로 높은 값이 이기는 이유를 순위 공개로 설명 · [측정](qa-results/relief142/salon-signal-court.json) · [화면](qa-results/relief142/salon-signal-court.png) · [원문 1039행](QA-142-SCORE-KO.md#L1039)
- [ ] 142 계절풍 레가타 · 매 라운드 달라진 목표와 점수 변화를 항로에 표시 · [측정](qa-results/relief142/salon-monsoon-regatta.json) · [화면](qa-results/relief142/salon-monsoon-regatta.png) · [원문 1040행](QA-142-SCORE-KO.md#L1040)

## 공통 및 이전 단계의 미체크 94개

### 5. 구현 순서와 종료 조건

- [ ] P0 가림 후보는 스크롤 가능한 영역과 실제 차단을 구분하고 직접 누르기로 재검증한다. · [원문 600행](QA-142-SCORE-KO.md#L600)
- [ ] P1 각 비고의 규칙별 동작과 예외를 별도로 완료 처리한다. 영상·공통 UI만으로 원 비고를 닫지 않는다. · [원문 601행](QA-142-SCORE-KO.md#L601)
- [ ] P2 사람 시험을 통과한 뒤에만 체감 점수를 확정한다. 예상 점수는 합산하지 않는다. · [원문 602행](QA-142-SCORE-KO.md#L602)

### 5. 목표까지 일정 및 체크박스

- [ ] P0-1 142종 회귀와 임시 차단 해소 · 1~3일 · [원문 848행](QA-142-SCORE-KO.md#L848)
- [ ] 기존 입력 검사 → 필수 조작 차단 0건 · [원문 849행](QA-142-SCORE-KO.md#L849)
- [ ] 재현 화면에서 누름·취소·회전 복귀를 반복 · [원문 850행](QA-142-SCORE-KO.md#L850)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 851행](QA-142-SCORE-KO.md#L851)
- [ ] P0-2 공식 규칙과 비공개 정보 대조 · 8~15일 · [원문 852행](QA-142-SCORE-KO.md#L852)
- [ ] 엔진 테스트 → 게임별 정상·예외·종료 검증 · [원문 853행](QA-142-SCORE-KO.md#L853)
- [ ] 판본·자체 변형 구분, 실패 사례를 테스트에 고정 · [원문 854행](QA-142-SCORE-KO.md#L854)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 855행](QA-142-SCORE-KO.md#L855)
- [ ] P1-1 게임별 모델·재질·빛·깊이 · 36~71일 · [원문 856행](QA-142-SCORE-KO.md#L856)
- [ ] 공통 모델과 개별 설정 → 전용 구성품 검수 142/142 · [원문 857행](QA-142-SCORE-KO.md#L857)
- [ ] 세 시점, 좁은 가로·세로, 확대에서 그림자와 판독성 승인 · [원문 858행](QA-142-SCORE-KO.md#L858)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 859행](QA-142-SCORE-KO.md#L859)
- [ ] P1-2 규칙에 맞는 조작과 경로·복기 · 36~71일 · [원문 860행](QA-142-SCORE-KO.md#L860)
- [ ] 상태별 예고 일부 → 원 비고 전수 통과 · [원문 861행](QA-142-SCORE-KO.md#L861)
- [ ] 경로 예고와 실제 결과 일치, 불법 수 및 취소 시 원상 복귀 · [원문 862행](QA-142-SCORE-KO.md#L862)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 863행](QA-142-SCORE-KO.md#L863)
- [ ] P1-3 효과음·애니메이션 동기화 · 14~28일 · [원문 864행](QA-142-SCORE-KO.md#L864)
- [ ] 발음 호출 및 접촉 효과 → 실기기 음향·시각 일치 · [원문 865행](QA-142-SCORE-KO.md#L865)
- [ ] 음소거·효과 감소·연속 입력·진동 취소 및 영상 대조 · [원문 866행](QA-142-SCORE-KO.md#L866)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 867행](QA-142-SCORE-KO.md#L867)
- [ ] P1-4 튜토리얼·초심자 관문 · 10~20일 · [원문 868행](QA-142-SCORE-KO.md#L868)
- [ ] 영상 보유 → 도움 없는 첫 수 · [원문 869행](QA-142-SCORE-KO.md#L869)
- [ ] 각 게임 시범·오답·재개와 처음 접하는 사람의 행동 확인 · [원문 870행](QA-142-SCORE-KO.md#L870)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 871행](QA-142-SCORE-KO.md#L871)
- [ ] P1-5 전략 및 난이도 · 10~20일 · [원문 872행](QA-142-SCORE-KO.md#L872)
- [ ] 기존 표본 → 난이도별 우위 재현 · [원문 873행](QA-142-SCORE-KO.md#L873)
- [ ] 대전은 선후공 교대 100판 이상, 퍼즐은 해결 수·시간 비교 · [원문 874행](QA-142-SCORE-KO.md#L874)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 875행](QA-142-SCORE-KO.md#L875)
- [ ] P2-1 실기기·장시간 사용 · 7~14일 · [원문 876행](QA-142-SCORE-KO.md#L876)
- [ ] Edge 에뮬레이션 → iOS·Android 및 데스크톱 · [원문 877행](QA-142-SCORE-KO.md#L877)
- [ ] 전체화면·가로·잠금·절전 복귀, 30분 대전, 프레임 지연 계측 · [원문 878행](QA-142-SCORE-KO.md#L878)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 879행](QA-142-SCORE-KO.md#L879)
- [ ] P2-2 독립 재평가·상용 비교 · 7~14일 · [원문 880행](QA-142-SCORE-KO.md#L880)
- [ ] 개발 점수 → 10항목 각각 90점 이상 검증 · [원문 881행](QA-142-SCORE-KO.md#L881)
- [ ] 10명 중 7명 자발적 재도전, 동일 과제 상용작 대조, 미달 행 재작업 · [원문 882행](QA-142-SCORE-KO.md#L882)
- [ ] 실패 사례와 수정 전후 측정값을 연결하고 이전 단계의 회귀가 없는지 확인 · [원문 883행](QA-142-SCORE-KO.md#L883)
- [ ] R3 전용 조형·소리 체감·전략별 수동 확인 및 미해결 비고 재시험 · [원문 889행](QA-142-SCORE-KO.md#L889)

### 2026-12-13 · 후속 구현 및 회귀 기록 · Codex

- [ ] P0-2 공식 판본 대조 및 비공개 정보 확인 · [원문 1047행](QA-142-SCORE-KO.md#L1047)
- [ ] P1 전용 구성품, 조작, 소리, 학습과 난이도 검수 · [원문 1048행](QA-142-SCORE-KO.md#L1048)
- [ ] P2 스마트폰 실물과 사용자 검증, 상용 비교 · [원문 1049행](QA-142-SCORE-KO.md#L1049)
- [ ] P0-2 6볼을 포함한 전체 게임의 판본별 규칙과 모든 비공개 정보 경계 확인. 위 자료는 세 게임의 일부 조건에 한정함. · [원문 1064행](QA-142-SCORE-KO.md#L1064)

### 2026-12-13 · 접촉 피드백 및 전체화면 재검증 · Codex

- [ ] 44px 미만 요소가 있는 84종 중 24px 미만은 18종. 실제 오입력과 대체 입력 판정 필요. · [원문 1091행](QA-142-SCORE-KO.md#L1091)
- [ ] 모든 비고의 조건별 판정, 전용 모델·공식 규칙·실기기·청취·사용자 평가와 상용 비교는 이전 구현 일정에 따라 계속 검증한다. · [원문 1092행](QA-142-SCORE-KO.md#L1092)

### 2026-12-13 · 8단계 개선 작업 기록

- [ ] 전체 실물 모형과 대조. · [원문 1247행](QA-142-SCORE-KO.md#L1247)
- [ ] 모든 게임의 상대 수와 연속 이동 애니메이션 검수. · [원문 1248행](QA-142-SCORE-KO.md#L1248)
- [ ] 실기기 촉감 및 청감. · [원문 1249행](QA-142-SCORE-KO.md#L1249)
- [ ] 44px 미만 원본 버튼 전수 개선. · [원문 1250행](QA-142-SCORE-KO.md#L1250)
- [ ] 전용 심화 시나리오와 초보자 완주 검증. · [원문 1251행](QA-142-SCORE-KO.md#L1251)
- [ ] 6~8단계 규칙·AI, 브라우저 재검증, 재평가 및 배포 확인 중. · [원문 1252행](QA-142-SCORE-KO.md#L1252)

### 6단계 · 2026-12-13 규칙과 AI

- [ ] 전 종목 판본별 원문, 비공개 정보, 난이도 전 조합의 독립 대국 검증. · [원문 1259행](QA-142-SCORE-KO.md#L1259)

### 7~8단계 · 142종 재검증 및 잠정 재평가

- [ ] 원래 터치 영역 44px 미만 85종, 이 중 24px 미만 18종. 44px 미만 게임 수는 이전 84종보다 1종 늘었다. 레드 세븐의 규칙 카드와 선택 메뉴를 우선 점검한다. 밀집 격자 외 소형 컨트롤의 확대·접근성 경로도 추가한다. · [원문 1273행](QA-142-SCORE-KO.md#L1273)
- [ ] 모든 구성품의 전용 모델과 상대 수 연속 연출, 초심자·실기기 30분 완주, 공식 원문·비공개 정보 전수 대조, 전 난이도·상용작 동일 과제 평가는 계속 필요하다. · [원문 1274행](QA-142-SCORE-KO.md#L1274)

### 2026-12-13 · 구성품 모델과 연습 모드 후속 작업

- [ ] 142종 모두의 개별 말·카드·판 전면 교체와 실물 대조. · [원문 1433행](QA-142-SCORE-KO.md#L1433)
- [ ] 상대 수 경로와 게임별 무게 조절. · [원문 1434행](QA-142-SCORE-KO.md#L1434)
- [ ] 실기기 청감·진동 조정. · [원문 1435행](QA-142-SCORE-KO.md#L1435)
- [ ] 작은 원본 타깃 전수 재배치. · [원문 1436행](QA-142-SCORE-KO.md#L1436)
- [ ] 초보자 독립 완주와 42종 별도 연습 심화. · [원문 1437행](QA-142-SCORE-KO.md#L1437)

### 6단계 · 레슨과 규칙 검증

- [ ] 모든 게임의 공식 판본과 예외 사례 전수 대조, 대전형 게임의 선후공 교차 난이도 검증, 실제 초심자 무도움 완주. 바둑은 [영국바둑협회의 계가 방식 비교](https://www.britgo.org/rules/compare.html)를 참고했다. 면적 계가와 프로젝트의 덤 설정을 구분한다. · [원문 1445행](QA-142-SCORE-KO.md#L1445)

### 7~8단계 · 플레이 화면 검증과 재평가 (2026-12-13)

- [ ] 44px 미만 조작부 52종 중 24px 미만 18종이 남았다. 작은 조작부가 있는 대표 화면에서 확대 패널 열기·화면 내 배치·활성 버튼 44px·취소를 모두 확인한 게임은 52종이다. · [원문 1452행](QA-142-SCORE-KO.md#L1452)
- [ ] 모든 구성품의 전용 모델과 실제 이동 경로, 직접 드래그로 완주, 초보자 사용성, 기기별 지연과 청감, 장기 성능, 상용작과의 동일 조건 비교는 미완료다. · [원문 1455행](QA-142-SCORE-KO.md#L1455)

### 2026-12-13 · 실제 플레이 화면 후속 교체

- [ ] 게임별 실물 수준 전면 교체, 상대 수 전체와 드래그 완주, 사용자 체감 비교는 별도 검증이 남았다. · [원문 1618행](QA-142-SCORE-KO.md#L1618)

### 2026-12-15 · 실제 구성품과 플레이 동작 8단계 검수

- [ ] 세부 목표는 2단계 조각, 3단계 판, 4단계 동작·음향, 5단계 학습, 6단계 규칙·AI, 7단계 성능·기기, 8단계 재도전·재평가 순으로 기록한다. · [원문 1631행](QA-142-SCORE-KO.md#L1631)
- [ ] 모든 조각에 독립된 3D 데이터와 실물 대조가 끝난 상태는 아니다. · [원문 1633행](QA-142-SCORE-KO.md#L1633)
- [ ] 게임 진행 중 모든 화면과 모바일 실기기 확인. · [원문 1634행](QA-142-SCORE-KO.md#L1634)
- [ ] 실기기 청감과 이동 판정이 서로 맞는지 전 수 확인. · [원문 1636행](QA-142-SCORE-KO.md#L1636)
- [ ] 초심자 무도움 실전 완주. · [원문 1637행](QA-142-SCORE-KO.md#L1637)
- [ ] 전 판본 원문 대조 및 전 AI 승률. · [원문 1638행](QA-142-SCORE-KO.md#L1638)
- [ ] 실제 휴대폰과 상용작 비교. · [원문 1639행](QA-142-SCORE-KO.md#L1639)
- [ ] 전체 교체 목표는 진행 중이다. 투명 이미지의 윤곽·두께와 절차적으로 생성한 입체 형상을 함께 쓴다. 모든 면을 회전해서 볼 수 있는 개별 입체 모델로 전환하고 게임별로 검수하는 작업이 남았다. · [원문 1644행](QA-142-SCORE-KO.md#L1644)

### 단일 탭 재평가 결과 · 2026-12-15

- [ ] 온전한 실물 세트 대조, 모든 상태에서의 겹침과 조작, 실제 기기에서 소리와 진동, 실사용자 학습·재방문 및 전 규칙의 공식 판본 일치가 남았다. 전수 검사는 공통 연습의 스크립트 정답 진행, 별도 복습의 첫 과제, 대표 수를 검사한 것이다. 대국 전체 검증과 구분한다. · [원문 1650행](QA-142-SCORE-KO.md#L1650)

### P2-8 · 142종 화면별 검증

- [ ] 142종 모든 구성품의 독립 모델 전환, 상태별 수량 대조, 실기기 발열·프레임·손 조작·청감, 상용작과 비교 재채점. 기존 평점은 참고값으로 유지한다. · [원문 1826행](QA-142-SCORE-KO.md#L1826)

### P3 · 실기기 제외 후속 재검증

- [ ] 조각은 대표 상태의 이미지·캔버스 표시를 검사했다. 전 상태의 구성품 목록 대조, 각각의 독립 조형 완성도와 체감 음질·재미는 미확인이다. 실기기 측정은 이번 범위에서 제외했다. · [원문 1991행](QA-142-SCORE-KO.md#L1991)

### P4 구현 및 검증 기록

- [ ] P4-2 구성품 모델 · 선택 목록 459개 WebGL 렌더 통과. 형태 공유·색상·인쇄 변형 포함. 실제 판은 142종 모두 적어도 한 종류의 렌더 흔적을 관찰. 빈칸·버튼·부모 요소까지 포함하는 클래스별 표본을 qa-results/p4/observed.csv에 분리. 전부 교체 증명은 보류. · [원문 2152행](QA-142-SCORE-KO.md#L2152)
- [ ] P4-3 게임판 · 홈·패 받침·레일 단면, 구성품 모서리 장식, 카지노 6곳 야경, 19종 부조 추가. 초기판 142종 감지. 판 고유 구조 전수 검토 대기. · [원문 2153행](QA-142-SCORE-KO.md#L2153)
- [ ] P4-4 조작 물리 · 속도와 관성을 반영한 복귀·착지 보간 적용. 대표 입력과 애니메이션 142종 통과. 모든 이동·취소·승급 연출 검증은 남음. · [원문 2154행](QA-142-SCORE-KO.md#L2154)
- [ ] P4-5 소리 · 재질별 2차 접촉음, 141종 합성음 및 피아노 이벤트 확인. 새 접촉음의 청취 평가는 미실시. · [원문 2155행](QA-142-SCORE-KO.md#L2155)
- [ ] P4-6 화면 · 초기 75도와 55·90·75도 전환, 전체화면 진입·복귀 및 세 화면 표본 통과. 44px 미만 52종, 24px 미만 19종. 확대 패널과 원본 크기를 별도로 평가. 52종에서 취소·확정을 모의 터치로 통과했다. 레드 세븐 568×320에서 카드 가로폭을 확보하도록 좁은 영역은 한 열로 배치했다. 5회 23개 선택지에서 스크롤 후 중앙 터치 가능·너비·높이·글자 가로 넘침을 검사했다. · [원문 2156행](QA-142-SCORE-KO.md#L2156)
- [ ] P4-7 학습 · 배치·이동·제거 시범과 목표 강조. 공통 연습 100종, 별도 복습 42종 자동 검사. 모든 영상의 장면·설명 일치와 초심자 이해도는 미확인. · [원문 2157행](QA-142-SCORE-KO.md#L2157)
- [ ] P4-8 규칙 · ww-rules, repair-rules, Second 51종 초기화·32종 대전, 인기 게임 39종 각 10판과 수업 검사 통과. 컬러레또 3~5인 경계값 검사와 오표기 수정. 전체 원문 대조는 미완료. [출판사 규칙서](https://www.riograndegames.com/wp-content/uploads/2013/02/Coloretto-Rules_USA.pdf) · [원문 2158행](QA-142-SCORE-KO.md#L2158)
- [ ] P4-9 난이도 · Second 15~17 중급 조정. 15~25·27·28·30·31은 각각 5조합 × 100판. 26·29·32는 2판씩 예비 측정만 수행. 나머지 AI 대전의 난이도 체감은 보류. · [원문 2159행](QA-142-SCORE-KO.md#L2159)
- [ ] P4-10 기록 · 공통 연습 100종의 최근 10회 기록과 성공률, 복습 위치 저장. 모든 게임의 실제 수순 재생·도전 과제는 미완료. · [원문 2160행](QA-142-SCORE-KO.md#L2160)
- [ ] P4-11 재평가 · 세 화면 자동 검사 142종 및 기존 산식 재계산. 모든 항목 신규 평가와 90점 목표는 미완료. · [원문 2161행](QA-142-SCORE-KO.md#L2161)

### P4 세부 작업 확인표

- [ ] 소속 미확정 파일 30개와 관찰 클래스 566개 중 렌더 흔적을 직접 매칭하지 못한 336개 검토. 빈칸과 부모 컨테이너가 포함되므로 누락 모델 수로 해석하지 않는다. · [원문 2171행](QA-142-SCORE-KO.md#L2171)
- [ ] 실전 상태별 대응을 대조하고 숨김·승격·반전·더미 소진·종료 연출에 남은 미교체 항목 보완 · [원문 2172행](QA-142-SCORE-KO.md#L2172)
- [ ] 실전 수순 재생, 전체 규칙 원문 대조, 비표본 난이도 대전, 체감 평가 및 90점 재심사 · [원문 2173행](QA-142-SCORE-KO.md#L2173)

### P4B 실전 구성품 대조 및 후속 개선

- [ ] P4-5 접촉 이벤트와 합성 파형 검사를 실시. 142종 전체의 음색·상황별 청취 비교 미완료 · [원문 2340행](QA-142-SCORE-KO.md#L2340)
- [ ] P4-8 [세계오셀로연맹 규칙](https://www.worldothello.org/about/about-othello/othello-rules/official-rules/english)에서 첫 수와 전 방향 뒤집기, [라스베가스 규칙서](https://www.ravensburger.org/spielanleitungen/ecm/Spielanleitungen/26938_Vegas_EN.pdf)에서 기본판 배치·정산 비교. 전체 판본 검토는 미완료 · [원문 2343행](QA-142-SCORE-KO.md#L2343)
- [ ] P4-10 선택형 조작 기록, 현재 탭 최근 16회·재생·삭제. 축약 배치와 입력 경로만 담으며 장기 대국 저장과 엔진 수순 재현은 지원하지 않는다. · [원문 2345행](QA-142-SCORE-KO.md#L2345)
- [ ] 전 항목 90점. 새 평가가 필요한 7개 항목은 기존 점수 유지 · [원문 2347행](QA-142-SCORE-KO.md#L2347)

### P4C 진행 중 구성품 및 확대판 검증

- [ ] 31종에서 대상 칸·행동 버튼·빈칸·상태 표시 등 입력 뒤 새로 생긴 식별자 중 렌더 신호 없는 경우를 CSV에 남겼다. 3D 누락 수로 해석하지 않는다. 검사 중 일부 게임을 수정했으며 모든 게임을 최종 코드로 다시 완주하지 않았다. · [원문 2539행](QA-142-SCORE-KO.md#L2539)
- [ ] P4-4~5 모든 상태의 반동·취소·접촉음 청취 비교, P4-7~9 전체 판본·학습·AI 검증, P4-10 엔진 수순 복원 및 P4-11 신규 체감 평가가 남았다. 기존 가중 82.2점과 6영역 81.6점은 이전 평가 기준값이다. 이번 검증으로 새 점수를 부여하지 않았다. · [원문 2540행](QA-142-SCORE-KO.md#L2540)

## P5B 후속 검수 · 2026-12-15

- [x] P5-1·2 기본 조작 크기. 기존 24px 미만 17종 포함 51종. 390×844, 568×320, 844×390에서 보조 확대를 열지 않고 버튼 크기, 가로 넘침, 판의 첫·중간·마지막 대상 중심 도달을 검사했다. qa-results/studio142/p4d-reach 기준 153/153. 전체 목표점과 실기기 검사는 별개다.
- [x] P5-4 미대응 349개 대조표 작성. 미확정 범위는 아래에 기록했다.
- [x] P5-10·11 공통 142종 재검사와 기존 산식 재채점.

## P5B 기본판·구성품·소리 재검증 · 2026-12-16

[게임별 결과와 90점 차이](QA-142-P5B-RESULT-KO.md) · [349개 근거](QA-142-P5B-PARTS-KO.csv) · [점수표](QA-142-P5B-SCORE-KO.csv) · [실시간 효과음 표본](QA-142-P5B-AUDIO-KO.csv)

- [x] P5-1·2 기존 17종과 34종을 합친 51종에서 기본 조작 크기를 확보했다. 390×844, 568×320, 844×390의 153화면 최소 44 CSS px. 화면 밖의 칸은 스크롤하며 시점 메뉴에서 전체 판 맞춤으로 복귀할 수 있다. 각 게임 첫·중간·마지막 대상 중심점, 노선 4종은 모든 조작 칸을 검사했다. 가로 모의 터치 51종 통과. 사목·오목·헥스에서 여백이 충분할 때 축소 안내판으로 이동도 확인했다.
- [x] P5-3·5·6 경기 장면 284개에서 입력 처리, 잔상 제거, 덮인 카드 정보 노출 검사를 실행했다. 최종 기본 검사 282장면에 파형이 남았다. 잉카의 황금과 조수 정원 각각 1장면은 별도 재실행에서 출력음을 확인했다. qa-results/studio142/p4d-repeat-p5bparts에 최초 재실행을 따로 보관했다. 게임별 한 표본씩 실제 Web Audio 출력 경로의 효과음을 발췌해 142종을 청취했다. 두 채널 평균의 최고 절댓값은 0.5795, 클리핑 표본은 0건이다. 녹음은 qa-results/p5b/mix-*.wav에 있으며 CSV에서 시작 초를 찾을 수 있다. 배경 음악·음성·스피커는 검사 범위에 포함하지 않았다.
- [ ] P5-3·5·6 장시간 연쇄음과 자동 이동음 평가가 남았다. 피아노는 빠른 건반 해제 시 소리가 튀지 않도록 감쇠와 합산 출력을 변경했다. 변경 후 두 장면의 피크는 0.0634와 0.2497이었다. 스파이더에서 2장면의 최대 진폭은 카드 마찰음을 추가한 뒤 0.0014에서 0.0053으로 올랐으나 여전히 상대적으로 작다.
- [x] P5-4 기존 대조 보류 349개 전수 분류. 동일 이름 신호 87개, 시험용 조건 5개, 공용·변형 후보 165개, 요소 단서 20개, 화면 가시성 미확인 3개, 미관측 69개. 쇼기 승격면·잡은 말, 벽바둑 2종 양방향 벽, 넘어진 핀, SOS 글자, 말렛, 검은 건반, 카드 뒷면 등을 실제 플레이에 연결했다. 결합 탐정은 게임 규칙과 표시가 삼각형이어서 기존 마름모 명세를 수정했다. 네모 로직은 빈칸 표시 추가·해제를 확인했다.
- [ ] P5-4 개별 확인 보류 257개. 같은 판의 일부인 선·포켓·목표변, 희귀 상태, 게임별 인쇄면을 각각 대조해야 한다. 예를 들어 캔버스에서 그리는 배경 선과 움직이는 모형을 구분하고, 중복되는 카드 이름은 실제 공개 면과 수량을 확인해야 한다. 전체 모형 보기 459개 통과는 실전 개별 증거로 사용하지 않았다.
- [x] P5-7·9 규칙·학습 검사 8묶음 통과. [일본쇼기연맹 반칙 규정](https://www.shogi.or.jp/knowledge/shogi/05.php)에 근거해 보의 중복 배치와 승격 후 예외, 끝줄·끝 두 줄의 배치 제한, 보를 놓아 외통을 만드는 경우와 보통 장군을 나눠 7개 검사를 추가했다. qa-results/p5b의 로그에 근거를 남겼다.
- [x] P5-8 케일스·도슨 케일스·도미니어링·크램·스노트·콜 1,800판 및 콜 변경 후 300판. 콜은 상대가 사용할 수 있는 자리와 내 다음 합법 자리 수를 평가한다. 보통 대 쉬움 65승, 어려움 대 보통 68승, 최상 대 어려움 64승. 승률은 양 좌석 합산이며 선후에 따른 편차가 크다.
- [ ] P5-7·8·9 전 판본 규칙 원문 대조, 나머지 대전 게임과 인원별 난이도, 독립 초심자 학습 전이 평가가 남았다. 자동 실습 통과로 사람의 이해도를 판단하지 않았다.
- [x] P5-10·11 공통 검사 142/142종. 3가지 크기, 기본 75도와 55·90·75도 전환, 전체화면 진입·복귀, 입력·소리·모션·실습 등. 초기 회귀 검사 후 수정 게임을 선별 재검사해 최신 결과를 합쳤다. 실기기 미사용. 로컬 Edge 한 탭, 백그라운드 최대 2작업, 부하 시 대기했다.
- [ ] P5-11 기존 점수 기준 가중 평균 82.2 → 82.4, 6영역 평균 81.6 → 81.8. 90점 이상 0종. 완성도·조작감·편의성을 갱신했고 7항목의 독립 재평가가 남았다. 평균 비교에서 51종 상승, 91종 유지, 하락 0종이다. 점수 상한을 변경하지 않았다.

재현 순서는 node qa/studio142.cjs의 p4d-reach(qa-results/p5/targets의 키로 ONLY 제한), p4d-p5b, p4d-p5bparts, p4d-p5bseek(ONLY=^salon-) 검사 후 node qa/p4d-score.cjs --p5b --publish, node qa/p5b-parts.cjs --publish, node qa/p5b-audio.cjs, node qa/p5b-report.cjs 순이다. ONLY를 설정하면 기존 증거를 덮어쓰므로 재검사 전에 원본을 별도로 보관한다.

## P5C 후속

- [x] 우선 69개 실전·조건부 렌더 대조 및 판면 요소 분리
- [x] 257개 기존 보류 항목의 장면별 신호 검색
- [x] 142종 459개 모델 생성 회귀검사
- [x] 카드 및 보드 규칙, 승급, 실습 관련 8개 스크립트
- [x] 142종 조작음 발췌 청취

## P5C 실전 대조 결과 · 2026-12-16

- [x] P5-4 우선 69개 포함 257개를 [대조표](QA-142-P5C-PARTS-KO.csv)에 기록했다. 모델 후보 87개, 인쇄면 후보 138개, 캔버스 실행 22개, 조건부 7개, 표시 요소 3개다.
- [x] P5-1·2·10 142종 공통 검사 통과. 568×320 가로에서 리치 마작과 마작 짝맞추기, 피아노를 다시 확인했다.
- [x] P5-3·5·6 284장면 파형 계측, 141종 합성 연속음 및 피아노 20회 모의 터치, 142종 조작음 발췌 청취.
- [x] P5-7·8·9 규칙·학습 등 회귀검사 8개 통과, 추가 AI 대전 4종 1,200판.
- [x] P5-11 [재평가](QA-142-P5C-RESULT-KO.md) 가중 82.4점, 6영역 81.8점. 90점 이상 0종. 계측 3항목만 갱신했다.
- [ ] 모든 국면의 전용 3D 일치와 연쇄음 청취, 판본별 공식 원문, 전 인원·난이도, 독립 초심자 검증, 7항목 독립 채점과 90점 목표가 남았다.

## P6 개발 및 검증 기록

아래 단계는 구현한 범위와 검증 결과를 따로 기록한다. P5C 배포본 7d6e39f6을 기준으로 한다.
- [x] P6-1 [459개 기준표](QA-142-P6-MAP-KO.csv) 작성. P5C 자료에서 캐롬 스트라이커와 캔트 스탑 주사위는 직접 연결을 확인하지 못했다. 쇼기 말과 만칼라 씨앗의 공용 형상도 후속 확인 대상으로 분리했다.
- [x] P6-2 게임 142종의 재질·무게 지정 및 형상 보강. 459개 모델 호출의 유효성 검사 통과. 개별 고유 조형과 실전 노출은 별도 판정.
- [x] P6-3 이동 관성·착지 반동·재질별 반응 구현. 손맛의 주관 평가는 보류.
- [x] P6-4 재질별 배음·감쇠·접촉음 조정. 426개 합성 신호의 단일 피크 최대 0.2241 미만. 동시 재생 및 청취 별도.
- [x] P6-5 조작 바 재질 경계, 키보드 초점, 누름 피드백 구현. 작은 가로 화면은 통합 검사로 확인.
- [x] P6-6 동작 시범에서 현재 수의 시작 배치를 복원해 직접 연습, 진행 표시 추가. 영상 탐색 시 예측 정지 해제. 신규 영상 제작은 제외.
- [x] P6-7 회귀 검사 9묶음 실행. FIDE 3.8.2 캐슬링 44건 추가. 142종 전체 공식 판본 대조는 미완료.
- [x] P6-8 SOS 종반 탐색을 중급 2칸·고급 4칸·최상급 7칸으로 분리. Second 15·16·17·29 네 종 1,200판 검증. SOS 최상급 44승 43무 13패. 다른 게임으로 일반화하지 않음.
- [x] P6-9 시범 100종 수순 검사, 살롱 레슨 엔진 반복, 142개 MP4 헤더 점검. 인기 게임 오답 시 준비 배치 복구 추가.
- [ ] P6-9 초심자 독립 완주 관찰과 영상 전 구간 육안 평가.
- [x] P6-10 렌더링 버퍼 최대 512KiB 재사용 및 셰이더 위치 캐시, 자동 프레임 간격 수집 구현.

- [x] P6-11 [142종 재검증과 점수표](QA-142-P6-RESULT-KO.md) · 자동 검사 142/142 통과. 가중 82.4점, 6영역 81.8점, 90점 이상 0종. 완성도·조작감·편의성 계측 갱신.
- [ ] [구성품 실전 대조](QA-142-P6-PARTS-KO.csv) 동명 166/459개 확인, 293개 별칭·인쇄면·특수 국면 확인 및 누락 형상 교체.
- [ ] 실제 연쇄음 청취, 142종 판본별 규칙과 AI 난이도, 초심자 독립 완주, 영상 전체 재생 및 7항목 독립 재평가.

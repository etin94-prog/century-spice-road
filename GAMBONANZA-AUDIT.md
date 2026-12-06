# 감보난자 원작 대조표

2026년 12월 6일 기준. [실행](gambonanza-local.html) · [구현 안내](GAMBONANZA.md) · [화면 비교](GAMBONANZA-VISUALS.md) · [갬빗 연출 비교](GAMBONANZA-CUES.md)

[요청 영상 56분 16초](https://www.youtube.com/watch?v=Azuw_D-_RW4&t=3376s)를 포함해 공개 탐색 화면 493장과 [킹 진행 A](https://www.youtube.com/watch?v=8vJ0hQNFmwQ), [킹 진행 B](https://www.youtube.com/watch?v=zMeEfR7_124)를 참고했다. 탐색 화면 사이의 모든 수와 입력은 볼 수 없었다. 버전이 충돌하면 [개발자 공지](https://steamcommunity.com/app/3509230/announcements/)를 우선했다. 비교에 반영한 마지막 공지는 [1.5.7](https://store.steampowered.com/news/app/3509230/view/687520963569388057)이다.

## 전투와 진행

| 항목 | 적용한 동작 | 근거와 남은 차이 |
| --- | --- | --- |
| 진형 | 30개 대국마다 별도 후보에서 추첨한다. 공개 배치 104개에 두 번째 보스의 영상 판독 1개를 추가했다. | [배치 도감](https://gambonanza.fandom.com/wiki/Board_Formations)과 [21분 20초](https://www.youtube.com/watch?v=Azuw_D-_RW4&t=1280s). 영상의 특성 판독, 추가 배치와 출현 비율은 미확인이다. 각 후보를 같은 확률로 뽑는다. |
| 일반 AI | 포획 가치, 위협받는 기물, 승급, 다음 공격과 시드별 변동을 평가한다. 위험한 교환이나 추락을 허용한다. | 원작의 평가식과 시드 대응은 공개되지 않았다. 같은 화면에서 다른 수가 나올 수 있다. |
| 강화 AI | 응수 뒤 가장 큰 교환 손실과 재포획 가능성, 보호 칸, 붕괴와 속박을 평가한다. 엘리트를 빼고 기록과 해금 진행을 끈다. | [공식 1.4](https://store.steampowered.com/news/app/3509230/view/707779551921438847). 탐색 깊이, 특수 효과 예측, 추가 보상 제한의 범위는 근사했다. 전투 자금은 정상 지급한다. |
| 붕괴와 교착 | 포획 없는 일반 5턴, 강화 10턴 뒤 예고한다. 위험 칸 외에 이동할 곳이 없으면 교착으로 보고 배치를 복구한다. 한 스테이지에서 세 번째 교착이면 패배한다. | 강화 지연량은 추정이다. [교착](https://gambonanza.fandom.com/wiki/Stalemate) 때 영구 해금과 발견 기록은 유지한다. 판에 아군이 없고 예비 투입만 가능하면 투입을 허용한다. |
| 적 특성 | 엘리트는 마지막에 잡는다. 소환은 대기, 변신은 투입, 붕괴자는 다른 적 포획에 반응한다. 케브의 정지는 세 번 대기하면 함께 풀린다. | [정지](https://gambonanza.fandom.com/wiki/Stasis)와 [돌연변이](https://gambonanza.fandom.com/wiki/Mutation). 기존 특성이 없는 진형에 돌연변이를 추가한다. |
| 보스 | 가면은 흰색부터 시작해 적 선공이면 첫 플레이어 턴에 검은색이다. 응수 뒤 해당 칸이 무너진다. 탈은 가운데 세 줄을 덮는다. 유디트는 위치와 특성을 보여 준다. 메카그누스는 예비까지 섞는다. | [가면](https://gambonanza.fandom.com/wiki/Botezzaro) · [탈](https://gambonanza.fandom.com/wiki/Tal_the_Cursed). 피셔는 [보스 목록](https://game.wiki/gambonanza/bosses)에 따라 적이 잡을 때 예비를 없앤다. [개별 문서](https://gambonanza.fandom.com/wiki/Jawby_Fisher)는 반대로 설명한다. |
| 난이도 | 폰부터 퀸은 25승, 킹은 30승이다. 기본 예비 7칸, 룩부터 4칸이다. 룩부터 첫 릴 선택, 나이트부터 시작 자금 $10, 비숍부터 적 선공, 퀸부터 갬빗 수명 5판을 적용한다. | [난이도 누적](https://gambonanza.fandom.com/wiki/King_Difficulty). 제한 승급은 킹과 서로 다른 두 후보로 해석하고 폰도 추첨에 넣었다. |
| 수집 | 200종 중 104종에 조건이 있다. 보스 도감, 설정, 시작 폰, 감사 명단, 상점의 숨은 해금과 보유 카드의 최고 클리어 난이도를 기록한다. | [비밀 해금](https://steamcommunity.com/sharedfiles/filedetails/?id=3725879991). 첫 튜토리얼 승리를 학습 완료로 간주한다. 메뉴 동작과 시간은 이식 과정에서 조정했다. 외부 업적, 전체 원작 연출은 포함하지 않았다. |

## 돈과 추첨

| 항목 | 현재 값 | 신뢰 범위 |
| --- | --- | --- |
| 정산 | 판 순서대로 $2, $3, $4, $5, $6에 직접 잡은 적당 $1, 황금 기물당 $2, 이자와 갬빗 수익을 더한다. | 영상에서 1·3번째 판 수당과 포획을 읽었다. 2·4번째는 보간했고 보스는 세 거래 구간에서 역산했다. [첫 정산](https://www.youtube.com/watch?v=Azuw_D-_RW4&t=300s) |
| 이자 | 폰은 $5당 $1, 나머지는 $15당 $1, 최대 $5다. 튜토리얼 첫 정산은 영상의 $8 → $12에 맞춰 이자를 제외했다. | [이자 표](https://gambonanza.fandom.com/wiki/Big_interest). 이전 영상과 현행 수치가 다르다. |
| 상점 | 기물 1개, 갬빗 2개, 토큰 3개가 기본이다. 고정 상품을 유지한다. 갱신 비용은 $2부터 $2씩 오르고 토큰과 판매된 토큰 자리는 유지한다. | [연속 갱신](https://www.youtube.com/watch?v=Azuw_D-_RW4&t=1990s). 상점 잠금의 모든 조합은 미확인이다. |
| 가격 | 폰·킹·비숍·나이트·룩·퀸 순으로 $2·3·4·6·7·10. 출전 확장 $10부터 $5씩 증가해 기본 9칸까지. 묘지는 처음 무료, 한 번 살 때마다 공통 $3 증가. | 영상 거래 차액과 [묘지](https://gambonanza.fandom.com/wiki/Graveyard). 룩 가격, 최대 출전 수, 할인 중첩은 추정이다. |
| 토큰 진열 | 슬롯 I·II·III $4·7·10, 타일 I·II $4·6, 캡슐 $5. 여섯 종류를 독립 균등 추첨한다. | 상점 24곳의 72개가 순서대로 12·13·11·16·11·9개였다. 중복을 허용한다. 균등 분포는 가정이다. |
| 캡슐 | 일반·희귀·영웅·전설 가중치 40·30·20·11. 약 39.60%, 29.70%, 19.80%, 10.89%다. 추첨한 등급에서 최대 세 장을 제시한다. | [토큰 문서](https://gambonanza.fandom.com/wiki/Gambit_Token)의 반올림 수치에 맞췄다. 행운 동전은 전설 확정이다. |
| 상점 갬빗 | 기본 45·45·10·0%, 동굴 보유 시 43·42·10·5%. 등급 안에서 균등하게 뽑는다. 빈 등급은 제외하고 다시 정규화한다. | 읽힌 툴팁은 6·13·2·0개였다. 선택 편향이 커 기존 추정 60·30·10과 관측 비율을 절반씩 섞어 반올림했다. 동굴의 전설 허용 외 세부 비율도 추정이다. |
| 기물 | 상점은 가능한 종류에서 균등 추첨한다. 시작·토큰 릴은 폰·나이트·비숍·킹·룩·퀸 순으로 30·20·20·15·10·5%다. | 상점 표본은 20개다. 릴은 MissingNo.의 공개 변환 분포를 임시로 쓴다. 세 분포를 따로 조정할 수 있다. |
| 토큰 사용 | 슬롯은 릴 중 한 기물만 받는다. 타일은 두세 출구 중 한 곳에 도달해 한 칸만 설치한다. | 공의 출발 위치는 입력 시점으로 정한다. 핀마다 좌우로 갈리는 경로로 근사했다. 실제 충돌 물리는 미확인이다. |

수치 조정은 [밸런스 파일](dist/gambonanza-balance.mjs), 효과 순서는 [규칙 엔진](dist/gambonanza-engine.mjs), 조건은 [해금 파일](dist/gambonanza-progress.mjs)에서 확인할 수 있다.

## 갬빗 200종

이름 링크는 대조한 개별 문서로 연결된다. 효과는 현재 구현을 요약했다. 변경 열은 첫 구현의 도감 설명·등급·가격과 비교한다. ‘유지’인 카드도 공통 판정 순서가 바뀔 수 있다. 각 조합을 원작에서 실측했다는 뜻은 아니다.

망아지와 열한번째왕은 개별 문서와 패치가 달라 패치의 1/2을 적용했다. 드루이드의 두 판정이 동시에 성공하면 황금을 우선한다. 수수께끼의 칸 색은 다음 판까지 유지한다. 유전의 기물별 후보는 한국어 효과에 해당 기물이 명시된 카드로 추렸다. 비밀 해금과 효과가 동시에 겹칠 때의 순서는 추가 검증이 필요하다.

기존 저장의 군마·방패·트로이는 광대·성배·MissingNo.로 연결한다. 상점의 기존 표시 가격과 이미 받은 보상은 유지한다. 중간 저장에 포획 합계가 없으면 남은 기물의 기록으로 복원하므로 이미 잃은 기물의 포획은 누락될 수 있다.

| 번호 | 이름과 출처 | 등급 · 기본가 | 효과 | 해금 | 첫 구현 대비 |
| ---: | --- | --- | --- | --- | --- |
| 1 | [곤충채집](https://gambonanza.fandom.com/wiki/Bug_Catcher's_Gambit) | 일반 $4 | 폰으로 잡으면 $2 | 기본 | 유지 |
| 2 | [다람쥐](https://gambonanza.fandom.com/wiki/Squirrel's_Gambit) | 일반 $6 | 폰 획득 시 $1 | 기본 | 유지 |
| 3 | [숨은퀸](https://gambonanza.fandom.com/wiki/Hidden_Queen's_Gambit) | 희귀 $8 | 첫 턴 동안 모든 폰이 퀸처럼도 이동 | 폰으로 퀸 잡기 | 효과 설명 |
| 4 | [밀렵꾼](https://gambonanza.fandom.com/wiki/Poacher's_Gambit) | 희귀 $6 | 폰을 잃은 자리에 함정 | 함정 5칸에서 폰 잃기 | 유지 |
| 5 | [첩자](https://gambonanza.fandom.com/wiki/Spy's_Gambit) | 영웅 $8 | 투입한 열에 함정 생성 | 한 판 투입 × 5 | 유지 |
| 6 | [레몽](https://gambonanza.fandom.com/wiki/Lemmong's_Gambit) | 영웅 $5 | 시작 시 폰 획득 | 기본 | 유지 |
| 7 | [증식](https://gambonanza.fandom.com/wiki/Proliferation's_Gambit) | 일반 $8 | 첫 수가 폰이면 폰 획득 | 기본 | 유지 |
| 8 | [영웅망토](https://gambonanza.fandom.com/wiki/Super_Hero_Cape's_Gambit) | 영웅 $6 | 폰을 잡히면 다른 폰 승격 | 보호 칸 투입 | 유지 |
| 9 | [천둥](https://gambonanza.fandom.com/wiki/Thunder's_Gambit) | 전설 $9 | 폰으로 잡으면 적 차례 생략 | 기본 | 유지 |
| 10 | [대진화](https://gambonanza.fandom.com/wiki/Marvellous_Evolution's_Gambit) | 전설 $12 | 판매 시 모든 폰을 퀸으로 변환 | 퀸 판매 × 10 | 유지 |
| 11 | [결승기](https://gambonanza.fandom.com/wiki/Race_Flag's_Gambit) | 일반 $4 | 승격 시 $3 | 기본 | 유지 |
| 12 | [애벌레](https://gambonanza.fandom.com/wiki/Caterpillar's_Gambit) | 일반 $6 | 승급 시 1/2로 폰 획득 | 기본 | 효과 설명 |
| 13 | [떨어지는왕관](https://gambonanza.fandom.com/wiki/Falling_Crown's_Gambit) | 영웅 $10 | 대기 시 폰 하나 승격 | 기본 | 유지 |
| 14 | [엑스칼리버](https://gambonanza.fandom.com/wiki/Excalibur's_Gambit) | 영웅 $6 | 킹 옆으로 이동한 폰 승격 | 기본 | 기존 $8 |
| 15 | [요정](https://gambonanza.fandom.com/wiki/Fairy's_Gambit) | 희귀 $8 | 승격 시 축복 칸 생성 | 축복 8칸에서 승급 | 유지 |
| 16 | [겨울투구](https://gambonanza.fandom.com/wiki/Winter_Helmet's_Gambit) | 희귀 $5 | 승격 시 모든 환영 실체화 | 환영 폰 승급 | 유지 |
| 17 | [광대](https://gambonanza.fandom.com/wiki/Clown's_Gambit) | 일반 $6 | 퀸 외 승급 시 일반 칸 하나 변경 · 룩 보호, 나이트 함정, 비숍 축복, 킹 황금, 폰 환영 | 퀸 외 승급 × 10 | 교체 · 군마 |
| 18 | [낙하산](https://gambonanza.fandom.com/wiki/Skydiver's_Gambit) | 전설 $6 | 투입한 폰 승격 | 기본 | 유지 |
| 19 | [대표이사](https://gambonanza.fandom.com/wiki/CEO's_Gambit) | 전설 $10 | 승격 영구 유지 | 기본 | 유지 |
| 20 | [훈장](https://gambonanza.fandom.com/wiki/Medal's_Gambit) | 영웅 $6 | 승격 기물이 잡으면 승격 유지 | 승급 기물로 포획 × 20 | 유지 |
| 21 | [지하성](https://gambonanza.fandom.com/wiki/Dungeon's_Gambit) | 일반 $6 | 룩 투입 시 룩 획득 (판당 1회) | 기본 | 유지 |
| 22 | [흑기사](https://gambonanza.fandom.com/wiki/Dark_Knight's_Gambit) | 영웅 $7 | 룩을 잡힌 자리에 보호 칸 | 기본 | 유지 |
| 23 | [성기사](https://gambonanza.fandom.com/wiki/Templar's_Gambit) | 희귀 $8 | 룩 획득 시 1/3로 보호 칸 생성 | 기본 | 효과 설명 · 영웅에서 변경 |
| 24 | [불침번](https://gambonanza.fandom.com/wiki/Fire_Watch's_Gambit) | 희귀 $6 | 시작 시 고립된 룩마다 $3 | 기본 | 유지 |
| 25 | [용병](https://gambonanza.fandom.com/wiki/Mercenary's_Gambit) | 일반 $6 | 룩이 킹 옆으로 이동하면 룩과 인접 킹을 함께 보호 | 킹 옆에 룩 이동 × 20 | 효과 설명 |
| 26 | [철거공](https://gambonanza.fandom.com/wiki/Wrecking_Ball's_Gambit) | 일반 $6 | 룩을 잡히면 킹 획득 | 기본 | 유지 |
| 27 | [정찰병](https://gambonanza.fandom.com/wiki/Scout's_Gambit) | 일반 $8 | 룩으로 인접 기물이 없는 적을 잡으면 갬빗 획득 | 기본 | 효과 설명 · 기존 $7 |
| 28 | [수호자](https://gambonanza.fandom.com/wiki/Protector's_Gambit) | 희귀 $7 | 첫 턴에 아군 룩 보호 | 기본 | 효과 설명 |
| 29 | [깃발](https://gambonanza.fandom.com/wiki/Banner's_Gambit) | 희귀 $7 | 룩과 같은 행이나 열에서 잡은 기물 보호 (판당 1회) | 룩 보호 × 10 | 유지 |
| 30 | [성배](https://gambonanza.fandom.com/wiki/Graal's_Gambit) | 영웅 $8 | 다른 갬빗을 얻으면 일반 칸 하나를 축복 칸으로 변경 | 한 런 갬빗 획득 × 25 | 교체 · 방패 |
| 31 | [루도](https://gambonanza.fandom.com/wiki/Ludo's_Gambit) | 일반 $6 | 나이트로 잡으면 나이트 획득 (판당 1회) | 기본 | 유지 |
| 32 | [망아지](https://gambonanza.fandom.com/wiki/Foal's_Gambit) | 희귀 $6 | 나이트 구매 시 1/2로 폰 획득 | 기본 | 효과 설명 |
| 33 | [앞발](https://gambonanza.fandom.com/wiki/Rear_up's_Gambit) | 희귀 $9 | 승급 시 판 위 나이트마다 $4 | 기본 | 효과 설명 |
| 34 | [마름쇠](https://gambonanza.fandom.com/wiki/Makibishi's_Gambit) | 영웅 $8 | 나이트로 잡으면 인접한 적 속박 (판당 1회) | 나이트 포획 × 20 | 유지 |
| 35 | [카우보이](https://gambonanza.fandom.com/wiki/Cowboy_Horse's_Gambit) | 영웅 $7 | 나이트로 잡은 칸에 1/3로 함정 | 나이트로 검은 칸에서 포획 × 30 | 유지 |
| 36 | [채찍](https://gambonanza.fandom.com/wiki/Whip's_Gambit) | 영웅 $8 | 나이트로 잡으면 예비 폰 하나를 나이트로 변환 | 기본 | 효과 설명 |
| 37 | [회전목마](https://gambonanza.fandom.com/wiki/Carrousel's_Gambit) | 일반 $6 | 토큰 구매 시 1/2로 나이트 획득 | 기본 | 효과 설명 |
| 38 | [편자](https://gambonanza.fandom.com/wiki/Horseshoe's_Gambit) | 희귀 $6 | 나이트를 잡히면 $3 | 기본 | 유지 |
| 39 | [미싱넘버](https://gambonanza.fandom.com/wiki/MissingNo.'s_Gambit) | 일반 $6 | 판매 시 모든 아군 기물을 각각 무작위 종류로 변환 | 메카그누스 배치 중 가려진 기물 판매 | 교체 · 트로이 |
| 40 | [묵시록](https://gambonanza.fandom.com/wiki/Knights_of_the_Apocalypse's_Gambit) | 전설 $10 | 양측 포획 시 환영 나이트 획득 | 한 판 나이트 손실 × 4 | 유지 |
| 41 | [교회](https://gambonanza.fandom.com/wiki/Church's_Gambit) | 일반 $4 | 시작 시 비숍마다 $2 | 기본 | 유지 |
| 42 | [희생양](https://gambonanza.fandom.com/wiki/Scapegoat's_Gambit) | 희귀 $7 | 비숍을 잡히면 무작위 기물 획득 | 기본 | 일반에서 변경 |
| 43 | [홀](https://gambonanza.fandom.com/wiki/Scepter's_Gambit) | 일반 $6 | 붕괴 시작 시 비숍 획득 | 기본 | 유지 |
| 44 | [총사](https://gambonanza.fandom.com/wiki/Musketeer's_Gambit) | 희귀 $7 | 비숍으로 잡으면 킹 획득, 1/5로 황금 킹 | 기본 | 효과 설명 |
| 45 | [조커](https://gambonanza.fandom.com/wiki/Joker's_Gambit) | 전설 $9 | 비숍 이동 시 도착 칸을 무작위 특수 칸으로 변경 | 기본 | 효과 설명 |
| 46 | [가마솥](https://gambonanza.fandom.com/wiki/Cauldron's_Gambit) | 희귀 $6 | 비숍으로 둘 잡을 때마다 둘 중 하나 획득 | 비숍 포획 × 10 | 유지 |
| 47 | [양초](https://gambonanza.fandom.com/wiki/Candle's_Gambit) | 희귀 $7 | 비숍 판매 시 축복 칸 생성 | 한 런 비숍 판매 × 5 | 유지 |
| 48 | [역병가면](https://gambonanza.fandom.com/wiki/Plague_Mask's_Gambit) | 일반 $5 | 판매하는 기물을 비숍으로도 취급 | 비숍 5개 배치 | 효과 설명 |
| 49 | [퇴마사](https://gambonanza.fandom.com/wiki/Exorcist's_Gambit) | 희귀 $8 | 검은 칸에서 비숍으로 잡은 적을 환영으로 획득 | 검은 칸 비숍 포획 × 30 | 유지 |
| 50 | [탐식](https://gambonanza.fandom.com/wiki/Gluttony's_Gambit) | 영웅 $8 | 비숍으로 잡으면 $1을 잃고 비숍 판매가 +$1. 다음 배치 종료 시 초기화 | 포획 × 200 | 효과 설명 |
| 51 | [가족](https://gambonanza.fandom.com/wiki/Family's_Gambit) | 일반 $5 | 종료 시 킹과 인접한 아군마다 $5 | 기본 | 효과 설명 |
| 52 | [왕좌](https://gambonanza.fandom.com/wiki/Throne's_Gambit) | 일반 $6 | 승격 시 킹 획득 | 기본 | 유지 |
| 53 | [부서진왕관](https://gambonanza.fandom.com/wiki/Fallen_Crown's_Gambit) | 희귀 $8 | 킹을 잡히면 폰 획득 | 기본 | 유지 |
| 54 | [열한번째왕](https://gambonanza.fandom.com/wiki/King_XI's_Gambit) | 영웅 $7 | 킹이 흰 칸으로 이동하면 1/2로 황금 칸 생성 | 기본 | 효과 설명 |
| 55 | [황제](https://gambonanza.fandom.com/wiki/Emperor's_Gambit) | 전설 $6 | 킹 이동 시 1/2로 $1 | 기본 | 유지 |
| 56 | [왕세](https://gambonanza.fandom.com/wiki/Zocman_Tax's_Gambit) | 희귀 $8 | 대기 시 판 위 킹마다 $1 | 기본 | 유지 |
| 57 | [마검](https://gambonanza.fandom.com/wiki/Dainsleif's_Gambit) | 영웅 $8 | 킹 황금화 시 적 차례 생략 | 한 런 킹 구매 × 10 | 유지 |
| 58 | [근위대](https://gambonanza.fandom.com/wiki/King's_Guard's_Gambit) | 영웅 $8 | 킹을 위협하는 적을 다른 기물로 잡으면 적 차례 생략 | 킹을 위협한 적 잡기 | 유지 |
| 59 | [태양](https://gambonanza.fandom.com/wiki/Sun's_Gambit) | 희귀 $8 | 킹 획득 시 황금 칸 생성 | 킹 승급 × 3 | 유지 |
| 60 | [백합](https://gambonanza.fandom.com/wiki/Fleur_de_Lys'_Gambit) | 전설 $12 | 시작 시 킹 옆 아군 황금화 | 킹 옆에 아군 3개 배치 | 유지 |
| 61 | [저울](https://gambonanza.fandom.com/wiki/Balance_Scale's_Gambit) | 일반 $6 | 룩 판매 시 나이트, 비숍 판매 시 킹 획득 | 기본 | 효과 설명 · 기존 $5 |
| 62 | [아프로디테](https://gambonanza.fandom.com/wiki/Aphrodite's_Gambit) | 희귀 $7 | 퀸으로 잡은 적을 1/4로 획득 | 기본 | 유지 |
| 63 | [번데기](https://gambonanza.fandom.com/wiki/Chrysalis'_Gambit) | 희귀 $7 | 대기 시 1/3로 무작위 기물 획득 | 기본 | 효과 설명 · 기존 $6 |
| 64 | [병아리](https://gambonanza.fandom.com/wiki/Chicken's_Gambit) | 일반 $6 | 퀸 위협 시 폰 획득 (판당 1회) | 기본 | 유지 |
| 65 | [유령신부](https://gambonanza.fandom.com/wiki/Phantom_Bride's_Gambit) | 희귀 $8 | 대기 시 1/2로 환영 퀸 획득 | 기본 | 유지 |
| 66 | [공주](https://gambonanza.fandom.com/wiki/Princess's_Gambit) | 희귀 $7 | 퀸 투입 시 인접 아군 축복 | 기본 | 기존 $8 |
| 67 | [여왕개미](https://gambonanza.fandom.com/wiki/Queen_Ant's_Gambit) | 일반 $6 | 퀸을 잡히면 폰 셋 획득 (판당 1회) | 기본 | 유지 |
| 68 | [발키리](https://gambonanza.fandom.com/wiki/Valkyrie's_Gambit) | 일반 $7 | 퀸 투입 시 폰 하나 무작위 변환 | 기본 | 유지 |
| 69 | [흑마녀](https://gambonanza.fandom.com/wiki/Black_Witch's_Gambit) | 희귀 $7 | 퀸으로 검은 칸에서 잡으면 폰 하나 무작위 변환 | 설정 조사 | 유지 |
| 70 | [흰왕관](https://gambonanza.fandom.com/wiki/White_Crown's_Gambit) | 전설 $7 | 퀸으로 흰 칸에서 잡으면 예비 하나 복제 | 흰 칸 퀸 포획 × 30 | 유지 |
| 71 | [작은성](https://gambonanza.fandom.com/wiki/Minirook's_Gambit) | 희귀 $8 | 폰은 갬빗 판정에서 룩으로만 취급되며 승급할 수 없음 | 폰·룩 동시 출전 턴 × 20 | 효과 설명 |
| 72 | [교황](https://gambonanza.fandom.com/wiki/Pope's_Gambit) | 영웅 $9 | 비숍을 퀸으로도 취급 | 비숍·퀸 동시 출전 턴 × 100 | 유지 |
| 73 | [페가수스](https://gambonanza.fandom.com/wiki/Pegasus'_Gambit) | 영웅 $9 | 승격 기물을 나이트로도 취급 | 나이트·승급 기물 동시 출전 턴 × 100 | 유지 |
| 74 | [무정부](https://gambonanza.fandom.com/wiki/Anarchist's_Gambit) | 영웅 $8 | 모든 기물을 킹으로도 취급 | 킹 5개로 승리 | 유지 |
| 75 | [자리비움](https://gambonanza.fandom.com/wiki/AFK's_Gambit) | 영웅 $6 | 구매나 새로 뽑기 없이 상점 세 곳을 연속 통과하면 소멸하고 전설 갬빗 2개와 기물 3개 획득 | 전투 중 40초간 대기 | 효과 설명 |
| 76 | [용기사](https://gambonanza.fandom.com/wiki/Brave_Knight's_Gambit) | 영웅 $9 | 폰이 나이트처럼도 이동 | 폰·나이트 동시 출전 턴 × 50 | 유지 |
| 77 | [여신](https://gambonanza.fandom.com/wiki/Goddess's_Gambit) | 영웅 $8 | 퀸이 나이트처럼도 이동 | 예비 퀸 3개로 시작 | 효과 설명 |
| 78 | [남작](https://gambonanza.fandom.com/wiki/Baron's_Gambit) | 영웅 $9 | 룩이 킹처럼도 이동 | 룩·킹 동시 출전 턴 × 100 | 유지 |
| 79 | [여제](https://gambonanza.fandom.com/wiki/Empress's_Gambit) | 전설 $8 | 나이트가 룩처럼도 이동 | 룩·나이트 동시 출전 턴 × 25 | 유지 |
| 80 | [용마](https://gambonanza.fandom.com/wiki/Dragon_Horse's_Gambit) | 영웅 $11 | 비숍이 킹처럼도 이동 | 런 완료 | 유지 |
| 81 | [바나나](https://gambonanza.fandom.com/wiki/Banana_Peel's_Gambit) | 일반 $6 | 행동 후 1/10로 적 차례 생략 | 기본 | 유지 |
| 82 | [캐슬링](https://gambonanza.fandom.com/wiki/Castling's_Gambit) | 희귀 $6 | 판에 룩과 킹이 있으면 1/3로 적 차례 생략 | 기본 | 유지 |
| 83 | [은포크](https://gambonanza.fandom.com/wiki/Silver_Fork's_Gambit) | 희귀 $7 | 이동한 나이트가 둘 이상 위협하면 1/2로 적 차례 생략 | 기본 | 유지 |
| 84 | [악마](https://gambonanza.fandom.com/wiki/Demon's_Gambit) | 희귀 $8 | 검은 칸에서 잡히면 다음 적 차례 생략 | 기본 | 유지 |
| 85 | [모래시계](https://gambonanza.fandom.com/wiki/Hourglass's_Gambit) | 전설 $7 | 대국을 넘어 누적 5턴마다 적 차례 생략 | 기본 | 효과 설명 |
| 86 | [흑마](https://gambonanza.fandom.com/wiki/Black_Stallion's_Gambit) | 영웅 $7 | 나이트로 검은 칸에서 잡으면 적 차례 생략 | 기본 | 유지 |
| 87 | [마임](https://gambonanza.fandom.com/wiki/Mime's_Gambit) | 영웅 $7 | 비숍으로 흰 칸에서 잡으면 적 차례 생략 | 기본 | 유지 |
| 88 | [왕관](https://gambonanza.fandom.com/wiki/Crown's_Gambit) | 영웅 $7 | 승격 시 적 차례 생략 | 기본 | 유지 |
| 89 | [투석기](https://gambonanza.fandom.com/wiki/Catapult's_Gambit) | 영웅 $8 | 룩으로 고립된 적을 잡으면 적 차례 생략 | 기본 | 유지 |
| 90 | [종자](https://gambonanza.fandom.com/wiki/Squire's_Gambit) | 영웅 $8 | 폰 옆으로 나이트 이동 시 1/2로 적 차례 생략 | 상대 차례 생략 × 50 | 유지 |
| 91 | [개구리](https://gambonanza.fandom.com/wiki/Frog's_Gambit) | 영웅 $9 | 투입 시 1/2로 적 차례 생략 | 기본 | 유지 |
| 92 | [지원군](https://gambonanza.fandom.com/wiki/Backup's_Gambit) | 일반 $5 | 투입 시 $2 | 기본 | 유지 |
| 93 | [흑마법](https://gambonanza.fandom.com/wiki/Warlock's_Gambit) | 영웅 $8 | 검은 칸 투입 시 검은 칸에 축복 칸 생성 | 기본 | 유지 |
| 94 | [장애물](https://gambonanza.fandom.com/wiki/Show_Jumping's_Gambit) | 영웅 $8 | 나이트 투입 시 갬빗 획득 | 나이트 투입 시 1/4 | 효과 설명 |
| 95 | [강하](https://gambonanza.fandom.com/wiki/Super_Landing's_Gambit) | 희귀 $8 | 투입 시 인접 아군 보호 | 보호 칸 투입 | 유지 |
| 96 | [보급품](https://gambonanza.fandom.com/wiki/Supply_Box's_Gambit) | 희귀 $6 | 투입 때도 칸 효과 발동 | 특수 칸 투입 × 20 | 유지 |
| 97 | [뜀틀](https://gambonanza.fandom.com/wiki/Trampoline's_Gambit) | 영웅 $8 | 투입 시 1/2로 해당 기물 복제 | 한 판 투입 × 5 | 효과 설명 · 희귀에서 변경 |
| 98 | [유성](https://gambonanza.fandom.com/wiki/Shooting_Star's_Gambit) | 영웅 $8 | 첫 투입 기물 황금화 | 투입 × 30 | 유지 |
| 99 | [영혼](https://gambonanza.fandom.com/wiki/Soul's_Gambit) | 희귀 $9 | 시작 시 아군 하나를 환영으로 바꾸고 원본 획득 | 5스테이지 진입 | 유지 |
| 100 | [리치](https://gambonanza.fandom.com/wiki/Lich's_Gambit) | 영웅 $9 | 출전 한도에 여유가 있으면 투입한 기물 옆 빈칸에 환영 복제 | 환영 투입 × 10 | 효과 설명 · 희귀에서 변경 · 기존 $6 |
| 101 | [성유물](https://gambonanza.fandom.com/wiki/Relic's_Gambit) | 희귀 $8 | 비숍을 잡힌 자리에 환영 칸 | 기본 | 유지 |
| 102 | [비명](https://gambonanza.fandom.com/wiki/Scream's_Gambit) | 희귀 $8 | 환영 칸이 1/2로 두 번 발동 | 기본 | 유지 |
| 103 | [도깨비불](https://gambonanza.fandom.com/wiki/Will_O_Wisp's_Gambit) | 영웅 $6 | 흰 칸에서 잡으면 1/3로 환영 칸 생성 | 기본 | 유지 |
| 104 | [부활석](https://gambonanza.fandom.com/wiki/Resurrection_Stone's_Gambit) | 희귀 $6 | 환영 칸이 1/4로 실체 복제 | 환영 칸 발동 × 10 | 유지 |
| 105 | [라벤더](https://gambonanza.fandom.com/wiki/Lavander's_Gambit) | 전설 $10 | 종료 후에도 환영 보존 | 감사 명단 조사 | 유지 |
| 106 | [겨울왕](https://gambonanza.fandom.com/wiki/Winter_King's_Gambit) | 희귀 $8 | 환영으로 잡은 적을 환영으로 획득 | 환영 포획 × 30 | 효과 설명 |
| 107 | [강령술](https://gambonanza.fandom.com/wiki/Necromancer's_Gambit) | 희귀 $6 | 환영으로 잡으면 실체화 | 환영 포획 × 20 | 유지 |
| 108 | [위자](https://gambonanza.fandom.com/wiki/Ouija's_Gambit) | 희귀 $6 | 소멸하는 환영마다 $2 | 예비 환영 7개 동시 소멸 | 유지 |
| 109 | [혼등](https://gambonanza.fandom.com/wiki/Soul's_Lantern's_Gambit) | 희귀 $6 | 환영을 정상 판매가의 절반에 판매 | 환영 판매 × 5 | 유지 |
| 110 | [발할라](https://gambonanza.fandom.com/wiki/Valhalla's_Gambit) | 영웅 $8 | 추락한 기물을 환영으로 획득 | 아군 추락 × 20 | 기존 $10 |
| 111 | [덫사냥꾼](https://gambonanza.fandom.com/wiki/Trapper's_Gambit) | 희귀 $6 | 적 속박 시 $2 | 기본 | 유지 |
| 112 | [현상수배](https://gambonanza.fandom.com/wiki/Dead_or_Alive's_Gambit) | 영웅 $8 | 적 속박 시 갬빗 획득 | 기본 | 효과 설명 |
| 113 | [아르테미스](https://gambonanza.fandom.com/wiki/Artemis'_Gambit) | 일반 $6 | 속박 1턴 연장 | 적 속박 × 20 | 유지 |
| 114 | [곰덫](https://gambonanza.fandom.com/wiki/Bear_Trap's_Gambit) | 영웅 $6 | 속박 시 적 하나 추가 속박 | 적 속박 × 30 | 희귀에서 변경 |
| 115 | [전리품](https://gambonanza.fandom.com/wiki/Hunter_Trophy's_Gambit) | 전설 $6 | 속박한 적 복제 | 속박된 적 포획 × 30 | 유지 |
| 116 | [낡은방패](https://gambonanza.fandom.com/wiki/Old_Shield's_Gambit) | 일반 $6 | 위협받는 아군을 1/7로 보호 | 런 패배 × 5 | 유지 |
| 117 | [거품방패](https://gambonanza.fandom.com/wiki/Bubble_Shield's_Gambit) | 희귀 $7 | 보호 시 1/2로 추가 보호 | 보호 칸 설치 × 30 | 유지 |
| 118 | [영웅갑옷](https://gambonanza.fandom.com/wiki/Hero's_Armor's_Gambit) | 전설 $10 | 보호 1턴 연장 | 기물 보호 × 30 | 유지 |
| 119 | [벙커](https://gambonanza.fandom.com/wiki/Bunker's_Gambit) | 일반 $5 | 아군 보호 시 $1 | 붕괴 중 보호 | 효과 설명 |
| 120 | [세라핌](https://gambonanza.fandom.com/wiki/Seraph's_Gambit) | 전설 $9 | 보호 시 1/2로 복제 (기물당 1회) | 한 런 보호 × 30 | 유지 |
| 121 | [기묘한항아리](https://gambonanza.fandom.com/wiki/Weird_Pot's_Gambit) | 일반 $7 | 축복 시 1/3로 판매가 획득 | 기본 | 유지 |
| 122 | [사제](https://gambonanza.fandom.com/wiki/Priest's_Gambit) | 일반 $7 | 축복 1턴 연장 | 축복 칸 설치 × 20 | 유지 |
| 123 | [기적](https://gambonanza.fandom.com/wiki/Miracle's_Gambit) | 희귀 $5 | 축복 기물이 잡히면 1/2로 복제 | 축복 기물 피포획 × 20 | 효과 설명 |
| 124 | [고대우상](https://gambonanza.fandom.com/wiki/Old_Idol's_Gambit) | 일반 $6 | 위협받는 아군을 1/5로 축복 | 첫 대국을 마친 뒤 시작 화면의 폰 조사 | 유지 |
| 125 | [펜던트](https://gambonanza.fandom.com/wiki/Pendant's_Gambit) | 희귀 $8 | 축복 시 다른 아군 하나도 축복 | 축복 칸 발동 × 20 | 효과 설명 |
| 126 | [한정판](https://gambonanza.fandom.com/wiki/Limited_Edition's_Gambit) | 일반 $4 | 판마다 판매가 $3 상승 | 기본 | 유지 |
| 127 | [유전](https://gambonanza.fandom.com/wiki/Eugenic's_Gambit) | 일반 $6 | 판매하면 표시 기물과 관련된 갬빗 획득. 상점을 나갈 때 기물 변경 | 기본 | 효과 설명 |
| 128 | [용알](https://gambonanza.fandom.com/wiki/Dragon_Egg's_Gambit) | 전설 $8 | 판매하면 표시 등급 갬빗 2개 획득. 상점 두 번마다 등급 변경 | 기본 | 효과 설명 |
| 129 | [뇌물](https://gambonanza.fandom.com/wiki/Bribe's_Gambit) | 영웅 $6 | 갬빗 판매 시 적 차례 한 번 생략 | 갬빗 판매 × 30 | 유지 |
| 130 | [보스의이빨](https://gambonanza.fandom.com/wiki/Boss_Tooth's_Gambit) | 일반 $6 | 보스 승리마다 판매가 $10 상승 | 보스 승리 시 1/10 | 유지 |
| 131 | [그림자](https://gambonanza.fandom.com/wiki/Shadow's_Gambit) | 일반 $6 | 모두 검은 칸에서 끝내면 $10 | 기본 | 유지 |
| 132 | [빛지기](https://gambonanza.fandom.com/wiki/Whitelighter's_Gambit) | 일반 $6 | 모두 흰 칸에서 시작하면 $7 | 기본 | 유지 |
| 133 | [밀어넣기](https://gambonanza.fandom.com/wiki/Oshiya's_Gambit) | 일반 $5 | 출전 한도 +1 | 기본 | 유지 |
| 134 | [스파르타](https://gambonanza.fandom.com/wiki/Spartan's_Gambit) | 일반 $6 | 초기 배치를 유지하면 $7 | 기본 | 유지 |
| 135 | [생존자](https://gambonanza.fandom.com/wiki/Survivor's_Gambit) | 일반 $6 | 판 위 하나로 승리하면 $10 | 기본 | 유지 |
| 136 | [할머니편지](https://gambonanza.fandom.com/wiki/GrandMa's_Letter's_Gambit) | 일반 $8 | 시작 시 1/5로 $5, 1/3로 $2 | 기본 | 유지 |
| 137 | [할머니선물](https://gambonanza.fandom.com/wiki/GrandMa's_Gift's_Gambit) | 희귀 $6 | 시작 시 갬빗 획득 | 기본 | 유지 |
| 138 | [투자자](https://gambonanza.fandom.com/wiki/Investor's_Gambit) | 일반 $6 | 시작 시 $4, 1/7로 소멸하며 $20 손실 | 기본 | 유지 |
| 139 | [유령](https://gambonanza.fandom.com/wiki/Ghost's_Gambit) | 영웅 $6 | 아군 통과 가능 | 기본 | 유지 |
| 140 | [잠꾸러기](https://gambonanza.fandom.com/wiki/Sleepy's_Gambit) | 일반 $6 | 시작 시 예비마다 $1 | 예비를 채워 시작 | 유지 |
| 141 | [생명열쇠](https://gambonanza.fandom.com/wiki/Key_of_Life's_Gambit) | 일반 $9 | 잡으면 1/2로 기물 획득 (판당 1회) | 기본 | 효과 설명 |
| 142 | [구명줄](https://gambonanza.fandom.com/wiki/Lifeline's_Gambit) | 희귀 $7 | 예비가 비면 소멸하고 기물 셋 획득 | 기본 | 유지 |
| 143 | [거울](https://gambonanza.fandom.com/wiki/Mirror's_Gambit) | 일반 $6 | 같은 종류를 잡으면 1/2로 복제 | 기본 | 유지 |
| 144 | [현자의돌](https://gambonanza.fandom.com/wiki/Philosopher's_Stone's_Gambit) | 희귀 $8 | 갬빗 판매 시 기물 획득 | 기본 | 유지 |
| 145 | [화학자](https://gambonanza.fandom.com/wiki/Chemist's_Gambit) | 일반 $6 | 처음 발동한 특수 칸을 다른 칸에 복사 | 기본 | 유지 |
| 146 | [회오리](https://gambonanza.fandom.com/wiki/Twister's_Gambit) | 일반 $6 | 특수 칸 발동 시 $1 | 기본 | 유지 |
| 147 | [도약](https://gambonanza.fandom.com/wiki/Jump's_Gambit) | 희귀 $8 | 구멍 통과 가능 | 기본 | 유지 |
| 148 | [전투도끼](https://gambonanza.fandom.com/wiki/War_Axe's_Gambit) | 일반 $6 | 붕괴 중 포획 시 $3 | 붕괴 중 포획 × 10 | 유지 |
| 149 | [심해](https://gambonanza.fandom.com/wiki/Creature_of_the_Depths'_Gambit) | 일반 $7 | 기물이 추락할 때마다 $4 | 아군 추락 × 20 | 효과 설명 |
| 150 | [기수](https://gambonanza.fandom.com/wiki/Jockey's_Gambit) | 일반 $7 | 나이트를 잡히면 무작위 기물 획득 | 붕괴 진입 × 10 | 효과 설명 · 기존 $6 |
| 151 | [미다스](https://gambonanza.fandom.com/wiki/King_Midas's_Gambit) | 일반 $6 | 종료 후 황금 유지 | 기본 | 유지 |
| 152 | [행운의바퀴](https://gambonanza.fandom.com/wiki/Fortune_Wheel's_Gambit) | 일반 $9 | 시작 시 1/7로 전원 황금화 | 기본 | 유지 |
| 153 | [유산](https://gambonanza.fandom.com/wiki/Inheritance's_Gambit) | 희귀 $8 | 잡히면 다른 아군 하나 황금화 | 기본 | 유지 |
| 154 | [정동석](https://gambonanza.fandom.com/wiki/Geode's_Gambit) | 일반 $5 | 황금 기물을 잃으면 $5 | 황금 기물 손실 × 10 | 유지 |
| 155 | [시종유령](https://gambonanza.fandom.com/wiki/Chamberlain_Ghost's_Gambit) | 일반 $7 | 붕괴 시작 시 모든 아군 비숍 황금화 | 비숍 4개로 붕괴 진입 | 효과 설명 |
| 156 | [황금계단](https://gambonanza.fandom.com/wiki/Golden_Stair's_Gambit) | 희귀 $8 | 황금 칸 발동 시 1/3로 황금 칸 생성 | 황금 칸 발동 × 50 | 유지 |
| 157 | [드루이드](https://gambonanza.fandom.com/wiki/Druid's_Gambit) | 희귀 $5 | 받은 기물의 황금과 환영을 각각 1/3로 판정. 겹치면 황금 우선 | 보스 도감 조사 | 효과 설명 |
| 158 | [황금우상](https://gambonanza.fandom.com/wiki/Golden_Idol's_Gambit) | 영웅 $8 | 황금화 시 1/2로 다른 아군 하나도 황금화 | 황금 칸 설치 × 20 | 효과 설명 |
| 159 | [금탐색자](https://gambonanza.fandom.com/wiki/Gold_Seeker's_Gambit) | 일반 $6 | 황금 기물로 잡으면 $2 | 황금 기물 포획 × 15 | 효과 설명 |
| 160 | [억만장자](https://gambonanza.fandom.com/wiki/Billionaire's_Gambit) | 희귀 $7 | 매 턴 끝 1/4로 황금 기물마다 $1 | $300 보유 | 유지 |
| 161 | [묘지기](https://gambonanza.fandom.com/wiki/Gravekeeper's_Gambit) | 일반 $5 | 잡히면 $2 | 기본 | 유지 |
| 162 | [희생](https://gambonanza.fandom.com/wiki/Sacrifice's_Gambit) | 희귀 $6 | 세 기물을 잃을 때마다 갬빗 획득 | 기본 | 유지 |
| 163 | [광전사](https://gambonanza.fandom.com/wiki/Berzerker's_Gambit) | 일반 $6 | 첫 수에 잡으면 $4 | 기본 | 유지 |
| 164 | [시간균열](https://gambonanza.fandom.com/wiki/Chronobreak's_Gambit) | 일반 $6 | 첫 행동 기물 축복 | 기본 | 유지 |
| 165 | [도박사](https://gambonanza.fandom.com/wiki/Gambler's_Gambit) | 전설 $6 | 확률 두 배 | 기본 | 유지 |
| 166 | [미끼](https://gambonanza.fandom.com/wiki/Bait's_Gambit) | 일반 $6 | 적 응수 뒤 한 적이 아군 둘 이상을 위협하면 1/3로 그 적을 두 턴 속박 | 위협받은 기물 × 100 | 효과 설명 |
| 167 | [등가교환](https://gambonanza.fandom.com/wiki/Equivalent_Exchange's_Gambit) | 희귀 $8 | 기물 셋 판매마다 갬빗 획득 | 현자의돌 판매 | 유지 |
| 168 | [물물교환](https://gambonanza.fandom.com/wiki/Barter_Trade's_Gambit) | 영웅 $8 | 비숍 판매 시 무작위 기물 획득 (상점마다 5회) | 비숍 판매 시 1/20 | 효과 설명 |
| 169 | [모방자](https://gambonanza.fandom.com/wiki/Copycat's_Gambit) | 영웅 $7 | 판매 시 모든 비숍을 표시된 한 종류로 변환 (상점마다 변경) | 갬빗 판매 × 10 | 효과 설명 |
| 170 | [말상인](https://gambonanza.fandom.com/wiki/Horse_Dealer's_Gambit) | 희귀 $6 | 나이트 판매가 두 배 | 나이트 판매 × 10 | 유지 |
| 171 | [중독](https://gambonanza.fandom.com/wiki/Addiction's_Gambit) | 일반 $6 | 토큰 진열 +1 | 기본 | 유지 |
| 172 | [재고정리](https://gambonanza.fandom.com/wiki/Stock_Clearance's_Gambit) | 일반 $6 | 기물 진열 +1 | 기본 | 유지 |
| 173 | [할인권](https://gambonanza.fandom.com/wiki/Shop_Card's_Gambit) | 일반 $4 | 상점 가격 30% 할인 | 기본 | 유지 |
| 174 | [단골](https://gambonanza.fandom.com/wiki/Commercial_Favour's_Gambit) | 일반 $7 | 토큰 구매 시 기물 획득 | 토큰 구매 × 20 | 유지 |
| 175 | [상인가면](https://gambonanza.fandom.com/wiki/Merchant_Mask's_Gambit) | 일반 $8 | 기물 판매가 +$2 | 3스테이지부터 상점 갱신 조사 | 유지 |
| 176 | [환생](https://gambonanza.fandom.com/wiki/Reincarnation's_Gambit) | 일반 $7 | 비숍을 얻을 때 다른 무작위 기물로 대체 | 비숍 판매 × 30 | 효과 설명 · 기존 $8 |
| 177 | [경이의동굴](https://gambonanza.fandom.com/wiki/Cave_of_Wonder's_Gambit) | 희귀 $10 | 상점에 전설 갬빗 등장 가능 | 캡슐로 전설 획득 | 유지 |
| 178 | [행운동전](https://gambonanza.fandom.com/wiki/Lucky_Coin's_Gambit) | 전설 $9 | 캡슐에서 항상 전설 등장 | 캡슐 사용 × 20 | 유지 |
| 179 | [양](https://gambonanza.fandom.com/wiki/Yang's_Gambit) | 영웅 $7 | 검은 칸을 1/2로 흰 칸으로도 취급 | 검은 가면 격파 | 효과 설명 |
| 180 | [음](https://gambonanza.fandom.com/wiki/Yin's_Gambit) | 영웅 $7 | 흰 칸을 1/2로 검은 칸으로도 취급 | 흰 가면 격파 | 효과 설명 |
| 181 | [발명가](https://gambonanza.fandom.com/wiki/Inventor's_Gambit) | 희귀 $6 | 대기 시 1/3로 갬빗 획득 | 기본 | 유지 |
| 182 | [모병관](https://gambonanza.fandom.com/wiki/Recruiter_Hat's_Gambit) | 영웅 $7 | 대기 시 1/3로 예비 하나 복제 | 기본 | 유지 |
| 183 | [선](https://gambonanza.fandom.com/wiki/Zen's_Gambit) | 희귀 $6 | 붕괴 중 대기하면 기물 획득 | 기본 | 유지 |
| 184 | [기도](https://gambonanza.fandom.com/wiki/Prayer's_Gambit) | 희귀 $7 | 대기 시 1/3로 가장 많은 예비 종류 획득 | 기본 | 유지 |
| 185 | [코코넛](https://gambonanza.fandom.com/wiki/Coconut_Juice's_Gambit) | 전설 $6 | 대기 횟수 무제한 | 기본 | 유지 |
| 186 | [난제](https://gambonanza.fandom.com/wiki/Impossible_Choice's_Gambit) | 일반 $8 | 대기 시 적을 위협하는 아군 하나의 판매가 획득 | 위협받을 때 대기 | 유지 |
| 187 | [인내](https://gambonanza.fandom.com/wiki/Patience's_Gambit) | 희귀 $8 | 대기하면 다음 턴 확률 두 배 | 케브 격파 | 유지 |
| 188 | [제비꽃](https://gambonanza.fandom.com/wiki/Violet's_Gambit) | 희귀 $6 | 대기 시 마지막으로 잡힌 아군을 환영으로 획득 | 대기 × 20 | 유지 |
| 189 | [마법붓](https://gambonanza.fandom.com/wiki/Magic_Brush's_Gambit) | 전설 $9 | 대기 시 일반 칸 하나 변경 | 특수 칸 20개에서 대기 | 유지 |
| 190 | [황금클로버](https://gambonanza.fandom.com/wiki/Golden_Clover's_Gambit) | 일반 $6 | 확률 성공 시 $3 | 확률 효과 성공 × 3 | 유지 |
| 191 | [루우우욱](https://gambonanza.fandom.com/wiki/THE_ROOOOOK's_Gambit) | 일반 $7 | 룩을 잡히면 $1 | 룩 피포획 × 20 | 유지 |
| 192 | [초속기보](https://gambonanza.fandom.com/wiki/Hyper_Bullet's_Gambit) | 희귀 $6 | 적 차례 생략 시 $1 | $10 미만에서 상대 차례 생략 × 20 | 유지 |
| 193 | [중국식오프닝](https://gambonanza.fandom.com/wiki/Chinese_Opening's_Gambit) | 영웅 $8 | 첫 수가 폰이면 갬빗 획득 | 폰으로 첫 수 × 20 | 효과 설명 · 기존 $6 |
| 194 | [수수께끼](https://gambonanza.fandom.com/wiki/Enigma's_Gambit) | 희귀 $6 | 적을 잡은 칸의 흑백을 뒤집음 | 검은 칸에서 행동 × 100 | 효과 설명 |
| 195 | [전격전](https://gambonanza.fandom.com/wiki/Savage_Checkmate's_Gambit) | 일반 $7 | 7턴 미만 승리 시 $5 | 7턴 미만 승리 × 20 | 유지 |
| 196 | [베스](https://gambonanza.fandom.com/wiki/Beth's_Gambit) | 희귀 $7 | 퀸으로 마지막 적을 잡으면 $2 | 퀸으로 마지막 포획 × 7 | 유지 |
| 197 | [체스전설](https://gambonanza.fandom.com/wiki/Chess_GOAT's_Gambit) | 영웅 $8 | 나이트 이동 시 $1 | 나이트 이동 × 50 | 효과 설명 |
| 198 | [니모](https://gambonanza.fandom.com/wiki/Nemo's_Pawns'_Gambit) | 영웅 $8 | 폰만 배치해 시작하면 무작위 갬빗 2개 획득 | 폰만 배치 × 20 | 효과 설명 |
| 199 | [안나](https://gambonanza.fandom.com/wiki/Anna's_Family's_Gambit) | 영웅 $9 | 승급하면 승급 기물 복제 | 다른 폰 보유 중 승급 × 20 | 효과 설명 · 기존 $7 |
| 200 | [디나](https://gambonanza.fandom.com/wiki/Dina's_Gaze's_Gambit) | 희귀 $6 | 잡으면 1/4로 적 하나 속박 | 속박으로 상대 차례 차단 × 10 | 유지 |

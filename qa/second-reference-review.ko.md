# Second 51 플레이 화면과 규칙 대조

| 종목 | 대조한 동작 | 반영 사항과 모바일판 범위 |
|---|---|---|
| 01·02 벽바둑 | 이동 뒤 도착 칸의 한 변에 벽을 설치한다. 2편의 사각 말은 직선, 원형 말은 한 칸 또는 직각으로 두 칸 이동한다. | 1대1 설치·이동·영역 정산 테스트를 유지했다. 1편의 원형 말과 2편의 사각 말을 실제 판 위의 별도 부품으로 표현했다. 방송의 3인 예선은 포함하지 않는다. [1편 규칙](https://www.puzzlthink.com/ko/survival-games/devils-plan-2/wallgo) · [2편 규칙](https://www.puzzlthink.com/ko/survival-games/devils-plan-3/wallgo-2) |
| 04 양면 포커 | 방송 화면에서 앞면과 뒷면의 베팅 자리가 구분된다. 두 수의 합으로 판정하던 기존 모바일 방식에는 면 선택이 빠져 있었다. | 공개 앞면과 개인 뒷면, 서로 다른 홀짝, 앞면·뒷면·양면 선택을 반영했다. 고른 면에 칩을 표시한다. 라운드 수·베팅액·카드 공급 방식은 모바일 변형이다. 기존 저장판은 현재 패 종료 후 새 방식으로 전환된다. [tvN 플레이 영상](https://www.youtube.com/watch?v=uU-m1XivK44&t=8744s) · [그랜드 파이널 규칙](https://www.puzzlthink.com/ko/survival-games/the-genius-4/double-sided-poker) |
| 09 흑과 백 | 상대가 낸 타일의 색과 판정 결과로 남은 수를 추론한다. 기존 앱은 라운드 종료 시 상대 숫자를 보여주고 선공을 기계적으로 교대했다. | 짝수 흑·홀수 백으로 표시하고 결과창과 기록에서 상대 숫자를 숨겼다. 승자가 다음 선공, 무승부면 선공 유지다. 모바일판은 아홉 번의 총점 동률을 무승부로 끝낸다. [tvN 대국 영상](https://www.youtube.com/watch?v=uU-m1XivK44&t=3784s) · [규칙 대조](https://www.puzzlthink.com/ko/survival-games/the-genius-4/black-and-white) |
| 11 경매 빙고 · 13 무거운 13 | 낙찰 칸의 빙고 줄, 받침대 누적 13과 기존 돌 개수의 벌점을 확인했다. | 2인·공개 3×3 경매판 및 2인·7라운드 받침대 버전을 유지했다. 실제 쌓인 돌마다 무게가 보이게 했다. [경매 빙고](https://www.puzzlthink.com/ko/survival-games/devils-plan-3/auction-bingo) · [무거운 13](https://www.puzzlthink.com/ko/survival-games/devils-plan-3/heavy-13) |
| 26 오더 앤 카오스 | 여섯 돌이 한 줄일 때 승리하는 판본과 정확히 다섯이어야 하는 판본이 있다. | 모바일판은 다섯 이상이 이어지면 질서 승리다. [판본 차이](https://en.wikipedia.org/wiki/Order_and_Chaos) |
| 43 결합 탐정 | 세 장의 개수·색·모양이 각 속성별로 모두 같거나 모두 달라야 한다. | 모바일판은 아홉 장 중 세 장 선택, 다섯 문제 풀이 방식이다. [3속성 판정 예시](https://www.setgame.com/sites/default/files/instructions/SET%20JR%20INSTRUCTIONS%20-%20ENGLISH.pdf) |
| 19·20 케일스 · 28 트레블크로스 | 한 줄에서 이웃한 핀 또는 연속한 세 칸을 판단한다. 기존 화면은 한 줄을 두 행으로 접어 6·7번 칸의 인접 관계를 가렸다. | 실제 판을 한 줄로 펼치고 칸 번호와 확대 스크롤을 맞췄다. [조합 게임의 줄 판 예시](https://en.wikipedia.org/wiki/Treblecross) |
| 27 노택토 | 세 개가 이어진 작은 판에는 더 놓을 수 없다. | 기존 합법수 판정에 더해 닫힌 판 전체에 음영과 무늬를 입혔다. [게임 고안자의 규칙](https://www.gathering4gardner.org/g4g10gift/games/Plambeck_Thane_E-The_Secrets_of_Notakto.pdf) |
| 35·42·46·48·50 숫자·격자 퍼즐 | 빈칸 옆 조각 이동, 같은 색 이웃 제거, 묶음 길이, 시야에서 보이는 건물 수, 숫자 구역 조건을 비교했다. | 모바일판의 사메게임 점수식, 합만 쓰는 미니 켄켄 등 각 게임의 세부 조건은 앱의 규칙창을 따른다. [Simon Tatham 퍼즐별 설명서](https://www.chiark.greenend.org.uk/~sgtatham/puzzles/doc/indexpage.html) |

## 방송판과 차이가 큰 종목

05 기억 포커는 두 위치에 놓인 숫자를 기억하는 소형 게임이다. 방송에서는 16장 위치를 기억한 뒤 공유 카드를 포함해 포커 조합을 만든다. 06 방정식 포커는 공통 숫자와 연산 하나로 공개 표적에 접근하는 게임이다. 시즌 1의 수식 하이로우는 식을 만들어 20 또는 1에 접근하고 하이·로우·스윙을 선언한다. 두 앱 모두 규칙창에 모바일 변형을 표시한다. [기억 포커 대조](https://hanpanhae.kr/games/mempoker/) · [수식 하이로우 대조](https://www.puzzlthink.com/ko/survival-games/devils-plan-1/equation-high-low)

## 검증 범위

51종은 게임 로직 완주와 모바일 브라우저의 실제 터치 경로로 검사했다. 방송 규칙 및 참고자료 대조 범위는 위 표와 같다. 영상은 앱을 844×390 가로 화면에서 직접 실행하고 터치한 무음 녹화다. 방송 영상이나 출연자 이미지는 사용하지 않았다.

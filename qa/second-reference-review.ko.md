# Second 51 플레이 화면과 규칙 대조

| 종목 | 대조한 동작 | 반영 사항과 모바일판 범위 |
|---|---|---|
| 01·02 벽바둑 | 이동 뒤 도착 칸의 한 변에 벽을 설치한다. 2편의 사각 말은 직선, 원형 말은 한 칸 또는 직각으로 두 칸 이동한다. | 1대1 설치·이동·영역 정산 테스트를 유지했다. 1편의 원형 말과 2편의 사각 말을 실제 판 위의 별도 부품으로 표현했다. 방송의 3인 예선은 포함하지 않는다. [1편 규칙](https://www.puzzlthink.com/ko/survival-games/devils-plan-2/wallgo) · [2편 규칙](https://www.puzzlthink.com/ko/survival-games/devils-plan-3/wallgo-2) |
| 04 양면 포커 | 방송 화면에서 앞면과 뒷면의 베팅 자리가 구분된다. 두 수의 합으로 판정하던 기존 모바일 방식에는 면 선택이 빠져 있었다. | 공개 앞면과 개인 뒷면, 서로 다른 홀짝, 앞면·뒷면·양면 선택을 반영했다. 고른 면에 칩을 표시한다. 라운드 수·베팅액·카드 공급 방식은 모바일 변형이다. 기존 저장판은 현재 패 종료 후 새 방식으로 전환된다. [tvN 플레이 영상](https://www.youtube.com/watch?v=uU-m1XivK44&t=8744s) · [그랜드 파이널 규칙](https://www.puzzlthink.com/ko/survival-games/the-genius-4/double-sided-poker) |
| 09 흑과 백 | 상대가 낸 타일의 색과 판정 결과로 남은 수를 추론한다. 기존 앱은 라운드 종료 시 상대 숫자를 보여주고 선공을 기계적으로 교대했다. | 짝수 흑·홀수 백으로 표시하고 결과창과 기록에서 상대 숫자를 숨겼다. 승자가 다음 선공, 무승부면 선공 유지다. 모바일판은 아홉 번의 총점 동률을 무승부로 끝낸다. [tvN 대국 영상](https://www.youtube.com/watch?v=uU-m1XivK44&t=3784s) · [규칙 대조](https://www.puzzlthink.com/ko/survival-games/the-genius-4/black-and-white) |
| 11 경매 빙고 · 13 무거운 13 | 낙찰 칸의 빙고 줄, 받침대 누적 13과 기존 돌 개수의 벌점을 확인했다. | 2인·공개 3×3 경매판 및 2인·7라운드 받침대 버전을 유지했다. 실제 쌓인 돌마다 무게가 보이게 했다. [경매 빙고](https://www.puzzlthink.com/ko/survival-games/devils-plan-3/auction-bingo) · [무거운 13](https://www.puzzlthink.com/ko/survival-games/devils-plan-3/heavy-13) |
| 26 오더 앤 카오스 | 여섯 돌이 한 줄일 때 승리하는 판본과 정확히 다섯이어야 하는 판본이 있다. | 모바일판은 다섯 이상이 이어지면 질서 승리다. [판본 차이](https://en.wikipedia.org/wiki/Order_and_Chaos) |
| 43 결합 탐정 | 세 장의 개수·색·모양이 각 속성별로 모두 같거나 모두 달라야 한다. | 모바일판은 아홉 장 중 세 장 선택, 다섯 문제 풀이 방식이다. [3속성 판정 예시](https://www.setgame.com/sites/default/files/instructions/SET%20JR%20INSTRUCTIONS%20-%20ENGLISH.pdf) |

## 검증 범위

51종은 게임 로직 완주와 모바일 브라우저의 실제 터치 경로로 검사했다. 방송 규칙 및 참고자료 대조 범위는 위 표와 같다. 영상은 앱을 844×390 가로 화면에서 직접 실행하고 터치한 무음 녹화다. 방송 영상이나 출연자 이미지는 사용하지 않았다.

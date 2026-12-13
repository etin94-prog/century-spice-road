# 142개 게임의 구성품 변경 내역

기존 삽화의 숫자와 의미를 보존하고, 각 게임에서 쓰는 부품에 맞춰 SVG 표면과 별도 도안을 연결했다. 전용 파일 399개는 세 컬렉션의 공용 배포 폴더에 있다. 같은 경기의 비공개 패에는 같은 뒷면을 쓴다.

- **표면**은 기존 그림 위에 입힌 금속 테두리, 문양, 유광 또는 판의 마감이다. 원래 기물의 형태는 유지된다.
- **추가 도안**은 카드 뒷면, 말, 보석, 타일, 핀, 노선 등의 개별 이미지다. 특정 수를 둔 뒤에만 표시되는 도안도 포함한다. 도안이 여러 개면 대표 파일 하나를 연결했다. ‘기존’ 표시는 앞 단계에서 제작한 WebP 부품을 이번 판에서도 사용한 경우다.
- **경기 기물**은 캔버스의 실제 렌더링에 추가한 부분이다. 조작 좌표와 충돌 범위는 종전과 같다.

모바일 Edge 390×844에서 게임마다 기본 SVG 디코딩과 화면 요소의 스타일 연결을 검사했다. 첫 터치의 효과음과 애니메이션, 손을 뗀 뒤의 상태를 확인했다. 표의 수치는 첫 조작 전과 후의 스타일 적용 건수다. 화면 밖 부품과 가상 요소도 포함한다. 숫자가 모든 추가 도안의 실사용이나 실기기 품질을 보증하지는 않는다.


## 인기 보드게임 40

|종목|표면|추가 도안 또는 경기 기물|첫 조작 전 → 후|
|---|---|---|---|
|아줄|[salon-azul](dist/art/editions/salon-azul.svg)|기존 도자기 타일 5종|5 → 5|
|로스트 시티|[salon-lost](dist/art/editions/salon-lost.svg)|[패 뒷면](dist/art/editions/salon-lost-back.svg)|32 → 17|
|캔트 스탑|[salon-stop](dist/art/editions/salon-stop.svg)|[주사위 6종](dist/art/editions/salon-stop-ivory-1.svg)|188 → 192|
|럭키 넘버스|[salon-lucky](dist/art/editions/salon-lucky.svg)|[숫자판 1종](dist/art/editions/salon-lucky-number.svg)|9 → 9|
|젝스님트|[salon-six](dist/art/editions/salon-six.svg)|[패 뒷면](dist/art/editions/salon-six-back.svg)|18 → 8|
|산토리니|[salon-santorini](dist/art/editions/salon-santorini.svg)|[받침 1종](dist/art/editions/salon-santorini-foot.svg)|25 → 25|
|포 세일|[salon-sale](dist/art/editions/salon-sale.svg)|[패 뒷면](dist/art/editions/salon-sale-back.svg)|26 → 7|
|노 땡스!|[salon-thanks](dist/art/editions/salon-thanks.svg)|[패 뒷면](dist/art/editions/salon-thanks-back.svg)|5 → 6|
|쇼텐토텐|[salon-schotten](dist/art/editions/salon-schotten.svg)|[패 뒷면](dist/art/editions/salon-schotten-back.svg)|25 → 28|
|컬러레또|[salon-coloretto](dist/art/editions/salon-coloretto.svg)|[패 뒷면](dist/art/editions/salon-coloretto-back.svg)|5 → 7|
|쿼토|[salon-quarto](dist/art/editions/salon-quarto.svg)|[네 속성을 조합한 말 16종](dist/art/editions/salon-quarto-1111.svg)|48 → 16|
|하이 소사이어티|[salon-society](dist/art/editions/salon-society.svg)|[패 뒷면](dist/art/editions/salon-society-back.svg)|14 → 15|
|라마|[salon-lama](dist/art/editions/salon-lama.svg)|[패 뒷면](dist/art/editions/salon-lama-back.svg)|15 → 5|
|레드 세븐|[salon-red](dist/art/editions/salon-red.svg)|[패 뒷면](dist/art/editions/salon-red-back.svg)|8 → 6|
|픽꼬미노|[salon-worms](dist/art/editions/salon-worms.svg)|[주사위 6종](dist/art/editions/salon-worms-ivory-1.svg)|29 → 19|
|더 게임|[salon-thegame](dist/art/editions/salon-thegame.svg)|[패 뒷면](dist/art/editions/salon-thegame-back.svg)|19 → 29|
|퀵소|[salon-quixo](dist/art/editions/salon-quixo.svg)|[나무 큐브 3종](dist/art/editions/salon-quixo-blank.svg)|25 → 25|
|고블렛 고블러스|[salon-gobble](dist/art/editions/salon-gobble.svg)|[받침 1종](dist/art/editions/salon-gobble-foot.svg)|36 → 33|
|잉카의 황금|[salon-inca](dist/art/editions/salon-inca.svg)|[패 뒷면](dist/art/editions/salon-inca-back.svg)|9 → 7|
|세트|[salon-set](dist/art/editions/salon-set.svg)|[패 뒷면](dist/art/editions/salon-set-back.svg)|14 → 15|
|조수 정원|[salon-tidal-garden](dist/art/editions/salon-tidal-garden.svg)|[유약 타일 4종](dist/art/editions/salon-tidal-garden-glaze-0.svg)|3 → 3|
|등롱 골목|[salon-lantern-blocks](dist/art/editions/salon-lantern-blocks.svg)|[유약 타일 4종](dist/art/editions/salon-lantern-blocks-glaze-0.svg)|3 → 3|
|메아리 도예|[salon-ceramic-echo](dist/art/editions/salon-ceramic-echo.svg)|[유약 타일 4종](dist/art/editions/salon-ceramic-echo-glaze-0.svg)|3 → 3|
|산호 계단|[salon-coral-terraces](dist/art/editions/salon-coral-terraces.svg)|[유약 타일 4종](dist/art/editions/salon-coral-terraces-glaze-0.svg)|3 → 3|
|구리 철도|[salon-copper-lines](dist/art/editions/salon-copper-lines.svg)|[노선 5종](dist/art/editions/salon-copper-lines-rail-empty.svg)|25 → 25|
|달빛 우편국|[salon-postal-loop](dist/art/editions/salon-postal-loop.svg)|[노선 5종](dist/art/editions/salon-postal-loop-rail-empty.svg)|25 → 24|
|빙하 관측소|[salon-glacier-link](dist/art/editions/salon-glacier-link.svg)|[노선 5종](dist/art/editions/salon-glacier-link-rail-empty.svg)|25 → 25|
|밀물 다리|[salon-tidal-bridges](dist/art/editions/salon-tidal-bridges.svg)|[노선 5종](dist/art/editions/salon-tidal-bridges-rail-empty.svg)|25 → 24|
|약초 상회|[salon-herb-consortium](dist/art/editions/salon-herb-consortium.svg)|[재료 받침 1종](dist/art/editions/salon-herb-consortium-holder.svg)|36 → 36|
|태엽 시장|[salon-clockwork-bazaar](dist/art/editions/salon-clockwork-bazaar.svg)|[재료 받침 1종](dist/art/editions/salon-clockwork-bazaar-holder.svg)|36 → 36|
|구름 주방|[salon-cloud-kitchen](dist/art/editions/salon-cloud-kitchen.svg)|[재료 받침 1종](dist/art/editions/salon-cloud-kitchen-holder.svg)|36 → 36|
|종이 대사관|[salon-paper-embassy](dist/art/editions/salon-paper-embassy.svg)|[재료 받침 1종](dist/art/editions/salon-paper-embassy-holder.svg)|36 → 36|
|혜성 금고|[salon-comet-vault](dist/art/editions/salon-comet-vault.svg)|[주사위 6종](dist/art/editions/salon-comet-vault-die-1.svg)|0 → 2|
|찻잎 열차|[salon-tea-train](dist/art/editions/salon-tea-train.svg)|[주사위 6종](dist/art/editions/salon-tea-train-die-1.svg)|0 → 2|
|바람 진주|[salon-wind-pearl](dist/art/editions/salon-wind-pearl.svg)|[주사위 6종](dist/art/editions/salon-wind-pearl-die-1.svg)|0 → 2|
|화산 우체국|[salon-volcano-post](dist/art/editions/salon-volcano-post.svg)|[주사위 6종](dist/art/editions/salon-volcano-post-die-1.svg)|0 → 2|
|자정 경매|[salon-museum-auction](dist/art/editions/salon-museum-auction.svg)|[패 뒷면](dist/art/editions/salon-museum-auction-back.svg)|16 → 7|
|신호의 궁정|[salon-signal-court](dist/art/editions/salon-signal-court.svg)|[패 뒷면](dist/art/editions/salon-signal-court-back.svg)|14 → 7|
|계절풍 레가타|[salon-monsoon-regatta](dist/art/editions/salon-monsoon-regatta.svg)|[패 뒷면](dist/art/editions/salon-monsoon-regatta-back.svg)|14 → 7|
|9줄 바둑|[salon-go](dist/art/editions/salon-go.svg)|기존 흑돌·백돌|1 → 1|

## 51 Worldwide Games

|종목|표면|추가 도안 또는 경기 기물|첫 조작 전 → 후|
|---|---|---|---|
|만칼라|[ww-1](dist/art/editions/ww-1.svg)|[보석 4종](dist/art/editions/ww-1-pit-amber.svg)|62 → 62|
|점과 상자|[ww-2](dist/art/editions/ww-2.svg)|[부품 1종](dist/art/editions/ww-2-dots-dot.svg)|59 → 59|
|요트 다이스|[ww-3](dist/art/editions/ww-3.svg)|[주사위 6종](dist/art/editions/ww-3-die-face-1-not-idle.svg)|17 → 17|
|사목|[ww-4](dist/art/editions/ww-4.svg)|기존 체리·꿀색 원반|1 → 1|
|히트 앤 블로|[ww-5](dist/art/editions/ww-5.svg)|[색 구슬 6종](dist/art/editions/ww-5-gem-gem0-before.svg)|52 → 52|
|나인 멘스 모리스|[ww-6](dist/art/editions/ww-6.svg)|[원형 말 2종](dist/art/editions/ww-6-ray-black-tray-stone-cell-black-stone-before.svg)|19 → 19|
|헥스|[ww-7](dist/art/editions/ww-7.svg)|[육각 말 2종](dist/art/editions/ww-7-hex-cell-tone1-not-aim-before.svg)|1 → 1|
|체커|[ww-8](dist/art/editions/ww-8.svg)|[체커 말 2종](dist/art/editions/ww-8-checker-cell-black-stone-before.svg)|88 → 88|
|토끼와 사냥개|[ww-9](dist/art/editions/ww-9.svg)|[받침 1종](dist/art/editions/ww-9-foot.svg)|5 → 5|
|오목|[ww-10](dist/art/editions/ww-10.svg)|기존 흑돌·백돌|1 → 1|
|도미노|[ww-11](dist/art/editions/ww-11.svg)|[패 측면 1종](dist/art/editions/ww-11-edge.svg)|10 → 11|
|차이니즈 체커|[ww-12](dist/art/editions/ww-12.svg)|[유리 구슬 2종](dist/art/editions/ww-12-star-cell-black-stone-before.svg)|13 → 13|
|루도|[ww-13](dist/art/editions/ww-13.svg)|[주사위 6종](dist/art/editions/ww-13-die-face-1-not-idle.svg)|225 → 226|
|백개먼|[ww-14](dist/art/editions/ww-14.svg)|[주사위 8종](dist/art/editions/ww-14-die-face-1-not-idle.svg)|31 → 33|
|리버시|[ww-15](dist/art/editions/ww-15.svg)|기존 흑백 원반|1 → 1|
|체스|[ww-16](dist/art/editions/ww-16.svg)|[받침 1종](dist/art/editions/ww-16-foot.svg)|64 → 64|
|쇼기|[ww-17](dist/art/editions/ww-17.svg)|[쐐기형 말 1종](dist/art/editions/ww-17-shogi-engraved-before.svg)|121 → 121|
|미니 쇼기|[ww-18](dist/art/editions/ww-18.svg)|[쐐기형 말 1종](dist/art/editions/ww-18-shogi-engraved-before.svg)|37 → 37|
|하나후다 · 코이코이|[ww-19](dist/art/editions/ww-19.svg)|[패 뒷면](dist/art/editions/ww-19-back.svg)|16 → 20|
|리치 마작|[ww-20](dist/art/editions/ww-20.svg)|[패 측면 1종](dist/art/editions/ww-20-edge.svg)|15 → 15|
|라스트 카드|[ww-21](dist/art/editions/ww-21.svg)|[패 뒷면](dist/art/editions/ww-21-back.svg)|22 → 24|
|블랙잭|[ww-22](dist/art/editions/ww-22.svg)|[패 뒷면](dist/art/editions/ww-22-back.svg)|6 → 5|
|포커 · 텍사스 홀덤|[ww-23](dist/art/editions/ww-23.svg)|[패 뒷면](dist/art/editions/ww-23-back.svg)|9 → 9|
|대부호|[ww-24](dist/art/editions/ww-24.svg)|[패 뒷면](dist/art/editions/ww-24-back.svg)|28 → 28|
|세븐스|[ww-25](dist/art/editions/ww-25.svg)|[패 뒷면](dist/art/editions/ww-25-back.svg)|28 → 27|
|스피드|[ww-26](dist/art/editions/ww-26.svg)|[패 뒷면](dist/art/editions/ww-26-back.svg)|11 → 11|
|짝 맞추기|[ww-27](dist/art/editions/ww-27.svg)|[패 뒷면](dist/art/editions/ww-27-back.svg)|20 → 20|
|전쟁|[ww-28](dist/art/editions/ww-28.svg)|[패 뒷면](dist/art/editions/ww-28-back.svg)|4 → 4|
|타코야키|[ww-29](dist/art/editions/ww-29.svg)|[패 뒷면](dist/art/editions/ww-29-back.svg)|21 → 21|
|돼지 꼬리|[ww-30](dist/art/editions/ww-30.svg)|[패 뒷면](dist/art/editions/ww-30-back.svg)|52 → 50|
|골프|[ww-31](dist/art/editions/ww-31.svg)|골프공 딤플|1 → 1|
|당구|[ww-32](dist/art/editions/ww-32.svg)|당구공 반사광|1 → 1|
|볼링|[ww-33](dist/art/editions/ww-33.svg)|볼링공과 핀|1 → 1|
|다트|[ww-34](dist/art/editions/ww-34.svg)|다트 보드의 황동 고정점|1 → 1|
|캐롬|[ww-35](dist/art/editions/ww-35.svg)|캐롬 알의 이중 홈|1 → 1|
|토이 테니스|[ww-36](dist/art/editions/ww-36.svg)|테니스공의 솔기|1 → 1|
|토이 축구|[ww-37](dist/art/editions/ww-37.svg)|축구공 광택|1 → 1|
|토이 컬링|[ww-38](dist/art/editions/ww-38.svg)|컬링 스톤 측면|1 → 1|
|토이 복싱|[ww-39](dist/art/editions/ww-39.svg)|복서 피규어의 반사광|1 → 1|
|토이 야구|[ww-40](dist/art/editions/ww-40.svg)|야구공 광택|1 → 1|
|에어 하키|[ww-41](dist/art/editions/ww-41.svg)|퍽 동심원|1 → 1|
|슬롯 카|[ww-42](dist/art/editions/ww-42.svg)|차량 줄무늬|1 → 1|
|낚시|[ww-43](dist/art/editions/ww-43.svg)|송어 비늘|1 → 1|
|배틀 탱크|[ww-44](dist/art/editions/ww-44.svg)|차량 도색|1 → 1|
|팀 탱크|[ww-45](dist/art/editions/ww-45.svg)|팀별 차량 도색|1 → 1|
|사격 갤러리|[ww-46](dist/art/editions/ww-46.svg)|과녁 금속 테두리|1 → 1|
|6볼 퍼즐|[ww-47](dist/art/editions/ww-47.svg)|[퍼즐 구슬 6종](dist/art/editions/ww-47-ball-gem0.svg)|4 → 4|
|슬라이딩 퍼즐|[ww-48](dist/art/editions/ww-48.svg)|[패 측면 1종](dist/art/editions/ww-48-edge.svg)|11 → 11|
|마작 솔리테어|[ww-49](dist/art/editions/ww-49.svg)|[패 측면 1종](dist/art/editions/ww-49-edge.svg)|44 → 44|
|클론다이크 솔리테어|[ww-50](dist/art/editions/ww-50.svg)|[패 뒷면](dist/art/editions/ww-50-back.svg)|29 → 30|
|스파이더 솔리테어|[ww-51](dist/art/editions/ww-51.svg)|[패 뒷면](dist/art/editions/ww-51-back.svg)|55 → 55|

## Second Worldwide Games

|종목|표면|추가 도안 또는 경기 기물|첫 조작 전 → 후|
|---|---|---|---|
|벽바둑|[second-1](dist/art/editions/second-1.svg)|[부품 2종](dist/art/editions/second-1-cell-sculpt-lacquer-0-not-square.svg)|53 → 55|
|벽바둑 2|[second-2](dist/art/editions/second-2.svg)|[부품 2종](dist/art/editions/second-2-cell-sculpt-lacquer-0-not-square.svg)|53 → 53|
|이마 포커|[second-3](dist/art/editions/second-3.svg)|[패 뒷면](dist/art/editions/second-3-back.svg)|5 → 5|
|양면 포커|[second-4](dist/art/editions/second-4.svg)|[패 뒷면](dist/art/editions/second-4-back.svg)|4 → 4|
|기억 포커|[second-5](dist/art/editions/second-5.svg)|[패 뒷면](dist/art/editions/second-5-back.svg)|19 → 19|
|방정식 포커|[second-6](dist/art/editions/second-6.svg)|[패 뒷면](dist/art/editions/second-6-back.svg)|8 → 8|
|하이로 포커|[second-7](dist/art/editions/second-7.svg)|[패 뒷면](dist/art/editions/second-7-back.svg)|3 → 3|
|페어 드로 포커|[second-8](dist/art/editions/second-8.svg)|[패 뒷면](dist/art/editions/second-8-back.svg)|4 → 4|
|흑과 백|[second-9](dist/art/editions/second-9.svg)|[패 뒷면](dist/art/editions/second-9-back.svg)|11 → 11|
|공개 현상금|[second-10](dist/art/editions/second-10.svg)|[패 뒷면](dist/art/editions/second-10-back.svg)|11 → 11|
|경매 빙고|[second-11](dist/art/editions/second-11.svg)|[패 뒷면](dist/art/editions/second-11-back.svg)|10 → 10|
|이월 경매|[second-12](dist/art/editions/second-12.svg)|[패 뒷면](dist/art/editions/second-12-back.svg)|12 → 12|
|무거운 13|[second-13](dist/art/editions/second-13.svg)|[패 뒷면](dist/art/editions/second-13-back.svg)|10 → 10|
|양날의 경매|[second-14](dist/art/editions/second-14.svg)|[패 뒷면](dist/art/editions/second-14-back.svg)|11 → 11|
|님|[second-15](dist/art/editions/second-15.svg)|[보석 1종](dist/art/editions/second-15-heap-choice-heap-token.svg)|18 → 18|
|미제르 님|[second-16](dist/art/editions/second-16.svg)|[보석 1종](dist/art/editions/second-16-heap-choice-heap-token.svg)|18 → 18|
|위토프의 게임|[second-17](dist/art/editions/second-17.svg)|[보석 1종](dist/art/editions/second-17-heap-choice-heap-token.svg)|20 → 20|
|촘프|[second-18](dist/art/editions/second-18.svg)|[초콜릿 1종](dist/art/editions/second-18--sculpt-atelier-relief-not-component-painted.svg)|49 → 25|
|케일스|[second-19](dist/art/editions/second-19.svg)|[부품 1종](dist/art/editions/second-19-sculpt-not-fallen.svg)|24 → 24|
|도슨 케일스|[second-20](dist/art/editions/second-20.svg)|[부품 1종](dist/art/editions/second-20-sculpt-not-fallen.svg)|24 → 20|
|도미니어링|[second-21](dist/art/editions/second-21.svg)|[부품 2종](dist/art/editions/second-21-cell-side0.svg)|25 → 25|
|크램|[second-22](dist/art/editions/second-22.svg)|[부품 2종](dist/art/editions/second-22-cell-side0.svg)|25 → 25|
|스노트|[second-23](dist/art/editions/second-23.svg)|[부품 2종](dist/art/editions/second-23-cell-sculpt-lacquer-0-not-square.svg)|25 → 27|
|콜|[second-24](dist/art/editions/second-24.svg)|[부품 2종](dist/art/editions/second-24-cell-sculpt-lacquer-0-not-square.svg)|25 → 27|
|미제르 삼목|[second-25](dist/art/editions/second-25.svg)|[부품 2종](dist/art/editions/second-25-cell-sculpt-lacquer-0-not-square.svg)|9 → 11|
|오더 앤 카오스|[second-26](dist/art/editions/second-26.svg)|[부품 2종](dist/art/editions/second-26-cell-sculpt-lacquer-0-not-square.svg)|36 → 36|
|노택토|[second-27](dist/art/editions/second-27.svg)|[부품 2종](dist/art/editions/second-27-cell-sculpt-lacquer-0-not-square.svg)|27 → 29|
|트레블크로스|[second-28](dist/art/editions/second-28.svg)|[부품 2종](dist/art/editions/second-28-cell-sculpt-lacquer-0-not-square.svg)|12 → 14|
|SOS|[second-29](dist/art/editions/second-29.svg)|[패 측면 1종](dist/art/editions/second-29-edge.svg)|25 → 25|
|심 삼각형|[second-30](dist/art/editions/second-30.svg)|[꼭짓점 핀 1종](dist/art/editions/second-30-sim-vertex.svg)|6 → 6|
|헥사페시|[second-31](dist/art/editions/second-31.svg)|[받침 1종](dist/art/editions/second-31-foot.svg)|9 → 9|
|아마존|[second-32](dist/art/editions/second-32.svg)|[받침 1종](dist/art/editions/second-32-foot.svg)|36 → 36|
|기사의 여행|[second-33](dist/art/editions/second-33.svg)|[받침 1종](dist/art/editions/second-33-foot.svg)|25 → 25|
|페그 솔리테어|[second-34](dist/art/editions/second-34.svg)|[부품 1종](dist/art/editions/second-34-sculpt-atelier-relief.svg)|38 → 38|
|15 퍼즐|[second-35](dist/art/editions/second-35.svg)|[부품 1종](dist/art/editions/second-35-xed-not-inked-square-not-selected-not-picked.svg)|15 → 15|
|하노이의 탑|[second-36](dist/art/editions/second-36.svg)|[원반 6종](dist/art/editions/second-36-spindle-ring-r1.svg)|4 → 4|
|개구리 건너기|[second-37](dist/art/editions/second-37.svg)|[받침 1종](dist/art/editions/second-37-foot.svg)|7 → 7|
|물통 계량|[second-38](dist/art/editions/second-38.svg)|[계량 물통 2종](dist/art/editions/second-38-glass-short.svg)|2 → 2|
|강 건너기|[second-39](dist/art/editions/second-39.svg)|[나룻배 1종](dist/art/editions/second-39-boat-art.svg)|5 → 1|
|라이트 아웃|[second-40](dist/art/editions/second-40.svg)|[받침 1종](dist/art/editions/second-40-foot.svg)|25 → 25|
|색 홍수|[second-41](dist/art/editions/second-41.svg)|[퍼즐 보석 4종](dist/art/editions/second-41-cut-0.svg)|72 → 72|
|사메게임|[second-42](dist/art/editions/second-42.svg)|[퍼즐 보석 4종](dist/art/editions/second-42-cut-0.svg)|72 → 69|
|결합 탐정|[second-43](dist/art/editions/second-43.svg)|[부품 1종](dist/art/editions/second-43-xed-not-inked-square-not-selected-not-picked.svg)|9 → 9|
|수열 기억|[second-44](dist/art/editions/second-44.svg)|[색 전구 6종](dist/art/editions/second-44-bulb-style-lamp-1-webp-moves-lamp1.svg)|3 → 1|
|미니 스도쿠|[second-45](dist/art/editions/second-45.svg)|[부품 1종](dist/art/editions/second-45-xed-not-inked-square-not-selected-not-picked.svg)|16 → 16|
|네모 로직|[second-46](dist/art/editions/second-46.svg)|[부품 1종](dist/art/editions/second-46-xed-not-inked-square-not-selected-not-picked.svg)|25 → 25|
|천칭 추론|[second-47](dist/art/editions/second-47.svg)|[추 1종](dist/art/editions/second-47-coin-relief.svg)|18 → 18|
|마천루|[second-48](dist/art/editions/second-48.svg)|[받침 1종](dist/art/editions/second-48-foot.svg)|16 → 16|
|마방진|[second-49](dist/art/editions/second-49.svg)|[부품 1종](dist/art/editions/second-49-xed-not-inked-square-not-selected-not-picked.svg)|9 → 9|
|켄켄 미니|[second-50](dist/art/editions/second-50.svg)|[부품 1종](dist/art/editions/second-50-xed-not-inked-square-not-selected-not-picked.svg)|16 → 16|
|표적 수식|[second-51](dist/art/editions/second-51.svg)|[부품 1종](dist/art/editions/second-51-xed-not-inked-square-not-selected-not-picked.svg)|4 → 4|

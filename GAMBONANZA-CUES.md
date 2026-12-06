# 갬빗 200종 그림과 발동 대조표

[실행](gambonanza-local.html) · [200종 그림 한눈에 보기](GAMBONANZA-ICONS.png) · [화면 비교](GAMBONANZA-VISUALS.md) · [규칙 비교](GAMBONANZA-AUDIT.md)

시작 화면에서 **갬빗 도감**을 열고 아이콘을 누르면 해당 갬빗의 그림, 소리, 접근과 발동 시간을 볼 수 있다. 같은 아이콘을 다시 누르면 처음부터 재생한다. 미발견 갬빗도 시험할 수 있다. 재생은 대국의 난수, 구매, 해금 기록에 영향을 주지 않는다. 소리 버튼은 게임의 소리 설정과 공유한다.

## 비교한 자료

- [요청 영상](https://www.youtube.com/watch?v=Azuw_D-_RW4&t=3376s)의 공개 탐색 화면 493장은 10초 간격이다. 갬빗 선반과 천둥의 번개, 기물 부근의 흰 파편을 참고했다. 이 간격으로 개별 발동 시간을 측정할 수 없다.
- [공식 Steam 상점](https://store.steampowered.com/app/3509230/Gambonanza/)의 무음 소개 클립과 별도 예고편을 비교했다. 대국 클립의 약 1.95~2.25초와 5.53~5.80초 전후에서 이동과 흰 잔상이 보인다. 예고편 22.5초의 도감은 두 줄에 다섯 칸씩이다. 이 배치에 이름 검색과 개별 재생을 추가했다.
- 예고편의 약 59.6초 스테레오 혼합 음원에서 10ms 단위로 고주파 변화량을 살폈다. 12.90, 13.66, 14.49, 16.55, 18.63, 24.73, 29.89초 부근에 짧은 변화가 있었다. 첫 구간의 35% 이상으로 유지된 시간은 약 20~90ms였다. 음악과 화면 전환이 섞여 개별 갬빗에 대응시킬 수 없다. 합성 타격음의 초반 길이에만 참고했다.
- [공개 도감](https://game.wiki/gambonanza/gambits) 그림을 대조하고 교체된 광대, 성배, 미싱넘버는 각 파일 페이지를 따로 확인했다. 아래 링크는 비교용 원본이다. 게임에는 직접 구성한 28×32 SVG 그림과 Web Audio 합성음을 넣었다.
- [1.5.4b 패치 기록](https://steamdb.info/patchnotes/25623616/)에 누락 연출 보완이 명시된 마검, 열한번째왕, 부활석, 안나, 선, 기수, 공주, 흑마법에는 추가 동작을 넣었다. 공지에는 각 프레임이나 음원 정보가 없다.

## 읽는 법

아래 수치는 이 구현에서 정한 값이다. 200종 모두 원작의 정확한 파형과 프레임별 일치 여부는 미확인이다. 접근은 아이콘이 목표에 도착할 때까지, 발동은 도착 후 사라질 때까지의 기본 시간이다. 음은 MIDI 번호이며 첫 음은 접근, 다음 음부터는 충격과 잔향에 쓴다. 42개 동작 유형에서 이동 경로와 문양을 공유하며 카드별 그림, 색, 음형, 시간의 조합을 다르게 구성했다.

실전에서는 엔진이 기록한 순서대로 재생한다. 한 입력에 발동이 네 번 이상이면 최대 2.4배까지 가속한다. 이동 보너스는 해당 경로에 필요한 경우에만 표시한다. 용량이나 기물 분류처럼 계속 적용되는 효과는 획득 표시와 도감에서 확인할 수 있다. 모든 판정마다 별도 장면이 뜨지는 않는다. 동작 줄이기를 켜면 도감은 정지 그림과 소리로 확인할 수 있다.

그림과 기본 시간은 [개별 설정](dist/gambonanza-signatures.mjs), 문양과 합성음은 [재생 코드](dist/gambonanza-performance.mjs)에 있다. 원본 자료가 추가되면 해당 행의 값과 코드를 함께 갱신한다.

| 번호 | 갬빗 | 비교 그림 | 동작 | 접근 ms | 발동 ms | 음 |
| ---: | --- | --- | --- | ---: | ---: | --- |
| 1 | 곤충채집 | [bug](https://media.game.wiki/gambonanza/i/icon-gambit-hunter-b1ae78bd.png) | snare | 125 | 190 | 72 79 75 |
| 2 | 다람쥐 | [squirrel](https://media.game.wiki/gambonanza/i/icon-gambit-squirrel-97095541.png) | scatter | 146 | 220 | 69 76 81 |
| 3 | 숨은퀸 | [hidden](https://media.game.wiki/gambonanza/i/icon-gambit-hiddenqueen-b04c2e3a.png) | veil | 172 | 286 | 52 64 71 |
| 4 | 밀렵꾼 | [poach](https://media.game.wiki/gambonanza/i/icon-gambit-poacher-0e190a44.png) | snare | 112 | 246 | 54 46 38 |
| 5 | 첩자 | [spy](https://media.game.wiki/gambonanza/i/icon-gambit-spy-b302f1c8.png) | scan | 136 | 240 | 75 82 75 |
| 6 | 레몽 | [lemon](https://media.game.wiki/gambonanza/i/icon-gambit-peon-77772729.png) | summon | 167 | 248 | 62 66 74 |
| 7 | 증식 | [multiply](https://media.game.wiki/gambonanza/i/icon-gambit-proliferation-55675dbb.png) | split | 138 | 275 | 67 71 74 79 |
| 8 | 영웅망토 | [cape](https://media.game.wiki/gambonanza/i/icon-gambit-superhero-cape-ec6c21af.png) | rise | 162 | 312 | 53 60 65 72 |
| 9 | 천둥 | [thunder](https://media.game.wiki/gambonanza/i/icon-gambit-thunder-73f4a8e6.png) | bolt | 92 | 265 | 86 62 38 |
| 10 | 대진화 | [evolution](https://media.game.wiki/gambonanza/i/icon-gambit-glorious-evolution-98d67456.png) | prism | 188 | 346 | 48 55 64 76 |
| 11 | 결승기 | [flag](https://media.game.wiki/gambonanza/i/icon-gambit-finish-line-8b570671.png) | wave | 135 | 208 | 65 72 77 |
| 12 | 애벌레 | [larva](https://media.game.wiki/gambonanza/i/icon-gambit-caterpillar-9ae0eb0e.png) | summon | 173 | 242 | 59 63 66 |
| 13 | 떨어지는왕관 | [falling](https://media.game.wiki/gambonanza/i/icon-gambit-fallingcrown-c3007c1d.png) | drop | 95 | 266 | 79 67 60 |
| 14 | 엑스칼리버 | [sword](https://media.game.wiki/gambonanza/i/icon-gambit-excalibur-dd3b9f3f.png) | slash | 108 | 254 | 66 78 85 |
| 15 | 요정 | [fairy](https://media.game.wiki/gambonanza/i/icon-gambit-fairy-daed2883.png) | halo | 180 | 330 | 81 88 93 |
| 16 | 겨울투구 | [winter](https://media.game.wiki/gambonanza/i/icon-gambit-winterhelmet-f31c3d2f.png) | frost | 159 | 320 | 74 81 86 93 |
| 17 | 광대 | [clown](https://gambonanza.fandom.com/wiki/File:Clown%27s_Gambit.PNG) | confetti | 138 | 302 | 65 72 69 77 |
| 18 | 낙하산 | [diver](https://media.game.wiki/gambonanza/i/icon-gambit-skydiver-368226cd.png) | drop | 195 | 244 | 84 77 69 |
| 19 | 대표이사 | [ceo](https://media.game.wiki/gambonanza/i/icon-gambit-ceo-ca1d6817.png) | stamp | 141 | 230 | 48 60 64 |
| 20 | 훈장 | [medal](https://media.game.wiki/gambonanza/i/icon-gambit-medal-9a3c9a3e.png) | halo | 164 | 298 | 67 74 79 83 |
| 21 | 지하성 | [dungeon](https://media.game.wiki/gambonanza/i/icon-gambit-dungeon-4898d8b9.png) | gate | 190 | 311 | 41 48 53 |
| 22 | 흑기사 | [dark](https://media.game.wiki/gambonanza/i/icon-gambit-knight-de4d8d52.png) | guard | 159 | 290 | 44 39 51 |
| 23 | 성기사 | [templar](https://media.game.wiki/gambonanza/i/icon-gambit-templar-8c4ed217.png) | guard | 166 | 302 | 57 64 69 |
| 24 | 불침번 | [watch](https://media.game.wiki/gambonanza/i/icon-gambit-firewatch-2715e0b5.png) | scan | 175 | 256 | 51 58 63 |
| 25 | 용병 | [merc](https://media.game.wiki/gambonanza/i/icon-gambit-mercenary-a9330019.png) | guard | 127 | 271 | 55 59 67 |
| 26 | 철거공 | [wreck](https://media.game.wiki/gambonanza/i/icon-gambit-wrecking-2dbe7d19.png) | crash | 142 | 321 | 40 34 28 |
| 27 | 정찰병 | [scout](https://media.game.wiki/gambonanza/i/icon-gambit-scout-1ede4736.png) | scan | 149 | 218 | 60 67 76 |
| 28 | 수호자 | [protector](https://media.game.wiki/gambonanza/i/icon-gambit-protector-1f5b8a4f.png) | guard | 141 | 278 | 50 57 62 |
| 29 | 깃발 | [banner](https://media.game.wiki/gambonanza/i/icon-gambit-banner-6e9f22f7.png) | wave | 152 | 252 | 60 65 72 |
| 30 | 성배 | [graal](https://gambonanza.fandom.com/wiki/File:Graal%27s_Gambit.PNG) | halo | 182 | 340 | 69 76 81 88 |
| 31 | 루도 | [ludo](https://media.game.wiki/gambonanza/i/icon-gambit-ludo-3e64ffc0.png) | split | 128 | 210 | 62 69 74 |
| 32 | 망아지 | [foal](https://media.game.wiki/gambonanza/i/icon-gambit-foal-4a38a1a5.png) | summon | 158 | 222 | 58 65 70 |
| 33 | 앞발 | [rear](https://media.game.wiki/gambonanza/i/icon-gambit-rear-332afddf.png) | rise | 124 | 242 | 55 62 70 |
| 34 | 마름쇠 | [spike](https://media.game.wiki/gambonanza/i/icon-gambit-makibishi-0cd22070.png) | snare | 91 | 216 | 78 70 42 |
| 35 | 카우보이 | [cowboy](https://media.game.wiki/gambonanza/i/icon-gambit-cowboy-horse-4fe8bedb.png) | snare | 118 | 247 | 57 64 52 |
| 36 | 채찍 | [whip](https://media.game.wiki/gambonanza/i/icon-gambit-whip-a98c3036.png) | lash | 86 | 201 | 81 65 45 |
| 37 | 회전목마 | [carousel](https://media.game.wiki/gambonanza/i/icon-gambit-carrousel-a01bb085.png) | orbit | 203 | 348 | 72 76 79 84 |
| 38 | 편자 | [shoe](https://media.game.wiki/gambonanza/i/icon-gambit-horseshoe-05f8b4a5.png) | coin | 122 | 216 | 74 86 79 |
| 39 | 미싱넘버 | [missing](https://gambonanza.fandom.com/wiki/File:MissingNo.%27s_Gambit.PNG) | glitch | 109 | 352 | 82 47 88 41 |
| 40 | 묵시록 | [apocalypse](https://media.game.wiki/gambonanza/i/icon-gambit-apocalypse-42acff25.png) | veil | 185 | 310 | 45 52 57 69 |
| 41 | 교회 | [church](https://media.game.wiki/gambonanza/i/icon-gambit-church-8d235e6a.png) | coin | 188 | 322 | 60 67 72 76 |
| 42 | 희생양 | [goat](https://media.game.wiki/gambonanza/i/icon-gambit-scapegoat-30241338.png) | summon | 160 | 245 | 50 57 61 |
| 43 | 홀 | [scepter](https://media.game.wiki/gambonanza/i/icon-gambit-scepter-1957ce43.png) | rise | 175 | 268 | 65 69 77 |
| 44 | 총사 | [musk](https://media.game.wiki/gambonanza/i/icon-gambit-musketeer-5045f510.png) | summon | 135 | 244 | 63 70 75 |
| 45 | 조커 | [joker](https://media.game.wiki/gambonanza/i/icon-gambit-joker-21a4d9b5.png) | confetti | 151 | 255 | 76 73 81 78 |
| 46 | 가마솥 | [pot](https://media.game.wiki/gambonanza/i/icon-gambit-cauldron-8d97b05e.png) | bubble | 170 | 306 | 47 54 66 |
| 47 | 양초 | [candle](https://media.game.wiki/gambonanza/i/icon-gambit-candle-1ea92395.png) | flame | 153 | 299 | 67 74 86 |
| 48 | 역병가면 | [plague](https://media.game.wiki/gambonanza/i/icon-gambit-plague-mask-0b4ff3a1.png) | veil | 179 | 270 | 42 49 54 |
| 49 | 퇴마사 | [exorcist](https://media.game.wiki/gambonanza/i/icon-gambit-exorcist-ae9fc5eb.png) | banish | 145 | 277 | 65 53 77 |
| 50 | 탐식 | [glutton](https://media.game.wiki/gambonanza/i/icon-gambit-gluttony-e82dedac.png) | drain | 153 | 249 | 39 35 46 |
| 51 | 가족 | [family](https://media.game.wiki/gambonanza/i/icon-gambit-family-048156ba.png) | coin | 189 | 307 | 64 67 71 76 |
| 52 | 왕좌 | [throne](https://media.game.wiki/gambonanza/i/icon-gambit-throne-2cca4b76.png) | summon | 176 | 285 | 48 55 60 64 |
| 53 | 부서진왕관 | [fallen](https://media.game.wiki/gambonanza/i/icon-gambit-fallen-crown-42d9e93d.png) | drop | 146 | 241 | 64 58 47 |
| 54 | 열한번째왕 | [xi](https://media.game.wiki/gambonanza/i/icon-gambit-golden-king-93bf851a.png) | gild | 146 | 283 | 69 73 76 81 |
| 55 | 황제 | [emperor](https://media.game.wiki/gambonanza/i/icon-gambit-emperor-927a2fb6.png) | coin | 141 | 229 | 53 60 65 |
| 56 | 왕세 | [tax](https://media.game.wiki/gambonanza/i/icon-gambit-zocman-tax-39f865d5.png) | coin | 124 | 202 | 70 74 77 |
| 57 | 마검 | [blade](https://media.game.wiki/gambonanza/i/icon-gambit-dainsleif-3c273ab8.png) | slash | 93 | 301 | 42 54 78 |
| 58 | 근위대 | [guard](https://media.game.wiki/gambonanza/i/icon-gambit-king-guard-1e41fc6b.png) | guard | 111 | 276 | 50 62 69 |
| 59 | 태양 | [sun](https://media.game.wiki/gambonanza/i/icon-gambit-sun-dc2035ca.png) | sun | 161 | 319 | 72 79 84 91 |
| 60 | 백합 | [lily](https://media.game.wiki/gambonanza/i/icon-gambit-fleur-de-lys-1079f72e.png) | bloom | 189 | 313 | 76 81 88 |
| 61 | 저울 | [scale](https://media.game.wiki/gambonanza/i/icon-gambit-balance-88023489.png) | swap | 184 | 286 | 55 67 60 |
| 62 | 아프로디테 | [love](https://media.game.wiki/gambonanza/i/icon-gambit-aphrodite-c6c0acfe.png) | heart | 185 | 321 | 69 76 80 88 |
| 63 | 번데기 | [chrys](https://media.game.wiki/gambonanza/i/icon-gambit-chrysalis-7a47bd1b.png) | hatch | 212 | 334 | 51 58 70 |
| 64 | 병아리 | [chicken](https://media.game.wiki/gambonanza/i/icon-gambit-chicken-4b9a5a56.png) | hatch | 106 | 227 | 79 83 88 83 |
| 65 | 유령신부 | [bride](https://media.game.wiki/gambonanza/i/icon-gambit-bride-10baad3f.png) | veil | 207 | 327 | 64 68 75 |
| 66 | 공주 | [princess](https://media.game.wiki/gambonanza/i/icon-gambit-princess-442dd1a7.png) | halo | 160 | 333 | 74 81 86 |
| 67 | 여왕개미 | [ant](https://media.game.wiki/gambonanza/i/icon-gambit-ant-queen-f3ebc1ac.png) | split | 123 | 251 | 70 74 77 82 |
| 68 | 발키리 | [valk](https://media.game.wiki/gambonanza/i/icon-gambit-valkyrie-c795ff02.png) | prism | 147 | 310 | 62 69 81 |
| 69 | 흑마녀 | [witch](https://media.game.wiki/gambonanza/i/icon-gambit-witch-1a6265fa.png) | hex | 183 | 319 | 66 61 54 |
| 70 | 흰왕관 | [white](https://media.game.wiki/gambonanza/i/icon-gambit-white-crown-00d19f8a.png) | split | 163 | 289 | 72 84 91 |
| 71 | 작은성 | [mini](https://media.game.wiki/gambonanza/i/icon-gambit-minirook-4fc6ecff.png) | shift | 122 | 225 | 53 65 |
| 72 | 교황 | [pope](https://media.game.wiki/gambonanza/i/icon-gambit-pope-63adecb4.png) | shift | 189 | 273 | 60 67 72 |
| 73 | 페가수스 | [pegasus](https://media.game.wiki/gambonanza/i/icon-gambit-pegasus-fef9d194.png) | rise | 150 | 308 | 64 71 83 |
| 74 | 무정부 | [anarchy](https://media.game.wiki/gambonanza/i/icon-gambit-anarchist-e51f53a5.png) | crash | 120 | 253 | 38 45 50 |
| 75 | 자리비움 | [afk](https://media.game.wiki/gambonanza/i/icon-gambit-afk-bdb80c20.png) | summon | 230 | 390 | 48 55 60 72 |
| 76 | 용기사 | [brave](https://media.game.wiki/gambonanza/i/icon-gambit-braveknight-258f5909.png) | shift | 146 | 271 | 57 64 76 |
| 77 | 여신 | [goddess](https://media.game.wiki/gambonanza/i/icon-gambit-goddess-863a5f08.png) | sun | 195 | 352 | 65 72 77 84 |
| 78 | 남작 | [baron](https://media.game.wiki/gambonanza/i/icon-gambit-baron-d1f2eda5.png) | shift | 137 | 265 | 48 55 63 |
| 79 | 여제 | [empress](https://media.game.wiki/gambonanza/i/icon-gambit-empress-a7c6ff29.png) | shift | 149 | 260 | 61 68 73 |
| 80 | 용마 | [dragon](https://media.game.wiki/gambonanza/i/icon-gambit-kingdragon-f45a7ab9.png) | shift | 177 | 294 | 43 50 62 |
| 81 | 바나나 | [banana](https://media.game.wiki/gambonanza/i/icon-gambit-banana-24a54527.png) | wave | 128 | 226 | 76 71 67 |
| 82 | 캐슬링 | [castle](https://media.game.wiki/gambonanza/i/icon-gambit-castling-a04e2816.png) | split | 156 | 306 | 55 62 74 |
| 83 | 은포크 | [fork](https://media.game.wiki/gambonanza/i/icon-gambit-fork-6c1dab9d.png) | split | 99 | 240 | 71 78 83 |
| 84 | 악마 | [demon](https://media.game.wiki/gambonanza/i/icon-gambit-demon-fcb3cec8.png) | hex | 132 | 302 | 46 40 34 |
| 85 | 모래시계 | [hour](https://media.game.wiki/gambonanza/i/icon-gambit-hourglass-5dc3a24f.png) | rewind | 205 | 338 | 84 72 60 72 |
| 86 | 흑마 | [stallion](https://media.game.wiki/gambonanza/i/icon-gambit-stallion-8c64b4fe.png) | dash | 102 | 234 | 46 53 58 |
| 87 | 마임 | [mime](https://media.game.wiki/gambonanza/i/icon-gambit-mime-507a2612.png) | veil | 134 | 237 | 65 60 72 |
| 88 | 왕관 | [crown](https://media.game.wiki/gambonanza/i/icon-gambit-crown-20055956.png) | rise | 156 | 270 | 67 74 86 |
| 89 | 투석기 | [catapult](https://media.game.wiki/gambonanza/i/icon-gambit-catapult-046b0888.png) | arc | 192 | 270 | 43 67 45 |
| 90 | 종자 | [squire](https://media.game.wiki/gambonanza/i/icon-gambit-squire-50fefe30.png) | guard | 132 | 222 | 57 62 69 |
| 91 | 개구리 | [frog](https://media.game.wiki/gambonanza/i/icon-gambit-frog-1310f5c3.png) | arc | 137 | 260 | 53 65 56 |
| 92 | 지원군 | [backup](https://media.game.wiki/gambonanza/i/icon-gambit-toy-soldier-027a7bb8.png) | coin | 148 | 211 | 55 62 67 |
| 93 | 흑마법 | [warlock](https://media.game.wiki/gambonanza/i/icon-gambit-warlock-81e1f9ba.png) | hex | 192 | 330 | 49 56 63 68 |
| 94 | 장애물 | [show](https://media.game.wiki/gambonanza/i/icon-gambit-obstacle-45fb9ec0.png) | summon | 142 | 248 | 69 74 81 |
| 95 | 강하 | [super](https://media.game.wiki/gambonanza/i/icon-gambit-superherolanding-6bdfa9da.png) | drop | 86 | 286 | 79 67 43 |
| 96 | 보급품 | [supply](https://media.game.wiki/gambonanza/i/icon-gambit-supplybox-e5cbc9f6.png) | drop | 202 | 231 | 76 69 62 |
| 97 | 뜀틀 | [spring](https://media.game.wiki/gambonanza/i/icon-gambit-trampoline-e673ca93.png) | arc | 143 | 252 | 48 72 84 |
| 98 | 유성 | [star](https://media.game.wiki/gambonanza/i/icon-gambit-shootingstar-666b2be9.png) | comet | 103 | 307 | 93 86 81 |
| 99 | 영혼 | [soul](https://media.game.wiki/gambonanza/i/icon-gambit-soul-8de3f62e.png) | veil | 193 | 329 | 60 72 79 |
| 100 | 리치 | [lich](https://media.game.wiki/gambonanza/i/icon-gambit-lich-cb3e18a2.png) | summon | 171 | 324 | 42 49 61 |
| 101 | 성유물 | [relic](https://media.game.wiki/gambonanza/i/icon-gambit-relic-7d7213de.png) | halo | 171 | 335 | 60 67 79 |
| 102 | 비명 | [scream](https://media.game.wiki/gambonanza/i/icon-gambit-scream-8f1642ed.png) | wave | 120 | 312 | 82 76 59 |
| 103 | 도깨비불 | [wisp](https://media.game.wiki/gambonanza/i/icon-gambit-willowisp-c2fd6c9d.png) | flame | 162 | 269 | 77 84 89 |
| 104 | 부활석 | [stone](https://media.game.wiki/gambonanza/i/icon-gambit-resurrectionstone-e6ce923c.png) | prism | 152 | 273 | 47 54 59 |
| 105 | 라벤더 | [lavender](https://media.game.wiki/gambonanza/i/icon-gambit-lavander-38359dad.png) | veil | 195 | 316 | 69 73 80 |
| 106 | 겨울왕 | [ice](https://media.game.wiki/gambonanza/i/icon-gambit-king-of-winter-796111b2.png) | frost | 146 | 307 | 84 79 91 |
| 107 | 강령술 | [necro](https://media.game.wiki/gambonanza/i/icon-gambit-necromancer-7613c6b4.png) | banish | 153 | 320 | 51 44 39 |
| 108 | 위자 | [ouija](https://media.game.wiki/gambonanza/i/icon-gambit-ouija-b0c99e46.png) | scan | 215 | 355 | 53 60 58 |
| 109 | 혼등 | [lantern](https://media.game.wiki/gambonanza/i/icon-gambit-soullantern-b7e473a0.png) | flame | 192 | 303 | 55 67 74 |
| 110 | 발할라 | [valhalla](https://media.game.wiki/gambonanza/i/icon-gambit-valhalla-f7f0ed22.png) | rise | 203 | 378 | 57 64 69 76 |
| 111 | 덫사냥꾼 | [trapper](https://media.game.wiki/gambonanza/i/icon-gambit-trapper-69622cb8.png) | snare | 124 | 206 | 59 47 52 |
| 112 | 현상수배 | [wanted](https://media.game.wiki/gambonanza/i/icon-gambit-deadoralive-352e5793.png) | stamp | 135 | 224 | 50 43 38 |
| 113 | 아르테미스 | [artemis](https://media.game.wiki/gambonanza/i/icon-gambit-artemis-a6dc684e.png) | snare | 144 | 244 | 67 79 62 |
| 114 | 곰덫 | [bear](https://media.game.wiki/gambonanza/i/icon-gambit-steel-jaw-trap-119db7f2.png) | snare | 96 | 187 | 51 38 42 |
| 115 | 전리품 | [trophy](https://media.game.wiki/gambonanza/i/icon-gambit-hunter-trophy-084936cc.png) | summon | 180 | 303 | 64 71 76 |
| 116 | 낡은방패 | [oldShield](https://media.game.wiki/gambonanza/i/icon-gambit-old-shield-1f491299.png) | guard | 133 | 201 | 45 40 52 |
| 117 | 거품방패 | [bubble](https://media.game.wiki/gambonanza/i/icon-gambit-bubble-shield-c8954fa8.png) | bubble | 195 | 328 | 79 86 91 |
| 118 | 영웅갑옷 | [armor](https://media.game.wiki/gambonanza/i/icon-gambit-hero-armor-94e449cd.png) | guard | 123 | 238 | 52 59 64 |
| 119 | 벙커 | [bunker](https://media.game.wiki/gambonanza/i/icon-gambit-bunker-cfe9e3ee.png) | gild | 164 | 259 | 44 56 63 |
| 120 | 세라핌 | [seraph](https://media.game.wiki/gambonanza/i/icon-gambit-seraphin-cf792edd.png) | halo | 202 | 387 | 72 79 84 91 |
| 121 | 기묘한항아리 | [jar](https://media.game.wiki/gambonanza/i/icon-gambit-weird-pot-b7470b58.png) | gild | 158 | 260 | 62 74 81 |
| 122 | 사제 | [priest](https://media.game.wiki/gambonanza/i/icon-gambit-priest-6b2d2c48.png) | halo | 186 | 330 | 55 62 74 |
| 123 | 기적 | [miracle](https://media.game.wiki/gambonanza/i/icon-gambit-miracle-0cbdd906.png) | sun | 214 | 360 | 65 72 77 84 |
| 124 | 고대우상 | [idol](https://media.game.wiki/gambonanza/i/icon-gambit-old-idol-93006bc0.png) | scan | 172 | 285 | 48 55 66 |
| 125 | 펜던트 | [pendant](https://media.game.wiki/gambonanza/i/icon-gambit-pendant-7af21e5d.png) | halo | 189 | 302 | 76 83 88 |
| 126 | 한정판 | [limited](https://media.game.wiki/gambonanza/i/icon-gambit-collector-97408d42.png) | stamp | 125 | 240 | 67 60 72 |
| 127 | 유전 | [genes](https://media.game.wiki/gambonanza/i/icon-gambit-eugenics-fd50a01a.png) | helix | 217 | 384 | 64 73 67 76 |
| 128 | 용알 | [egg](https://media.game.wiki/gambonanza/i/icon-gambit-dragon-egg-ab73bbcc.png) | hatch | 181 | 289 | 69 72 81 |
| 129 | 뇌물 | [bribe](https://media.game.wiki/gambonanza/i/icon-gambit-bribe-933995b1.png) | gild | 139 | 228 | 56 68 75 |
| 130 | 보스의이빨 | [tooth](https://media.game.wiki/gambonanza/i/icon-gambit-tooth-22216946.png) | stamp | 106 | 190 | 86 74 57 |
| 131 | 그림자 | [shadow](https://media.game.wiki/gambonanza/i/icon-gambit-shadow-27fa0a84.png) | veil | 175 | 303 | 58 51 46 |
| 132 | 빛지기 | [light](https://media.game.wiki/gambonanza/i/icon-gambit-whitelighter-95663006.png) | sun | 174 | 304 | 74 81 86 |
| 133 | 밀어넣기 | [porter](https://media.game.wiki/gambonanza/i/icon-gambit-oshiya-a5fbe6c5.png) | gate | 158 | 280 | 60 72 67 |
| 134 | 스파르타 | [sparta](https://media.game.wiki/gambonanza/i/icon-gambit-spartan-a51c49e1.png) | guard | 119 | 237 | 43 50 55 |
| 135 | 생존자 | [survivor](https://media.game.wiki/gambonanza/i/icon-gambit-survivor-1541036d.png) | wave | 150 | 254 | 57 60 64 |
| 136 | 할머니편지 | [letter](https://media.game.wiki/gambonanza/i/icon-gambit-grandma-letter-c0284fcd.png) | confetti | 165 | 286 | 72 76 83 |
| 137 | 할머니선물 | [gift](https://media.game.wiki/gambonanza/i/icon-gambit-grandma-450bea01.png) | confetti | 169 | 326 | 67 71 74 86 |
| 138 | 투자자 | [invest](https://media.game.wiki/gambonanza/i/icon-gambit-investor-e7ad93c8.png) | gild | 198 | 323 | 57 64 76 81 |
| 139 | 유령 | [ghost](https://media.game.wiki/gambonanza/i/icon-gambit-ghost-02654b05.png) | veil | 215 | 355 | 79 73 67 |
| 140 | 잠꾸러기 | [sleep](https://media.game.wiki/gambonanza/i/icon-gambit-sleepy-16a58ee0.png) | gild | 222 | 356 | 68 63 56 |
| 141 | 생명열쇠 | [key](https://media.game.wiki/gambonanza/i/icon-gambit-key-of-life-d0a9f0dc.png) | summon | 150 | 294 | 70 77 82 |
| 142 | 구명줄 | [life](https://media.game.wiki/gambonanza/i/icon-gambit-lifeline-5ae6488b.png) | summon | 167 | 291 | 62 69 74 |
| 143 | 거울 | [mirror](https://media.game.wiki/gambonanza/i/icon-gambit-mirror-50427226.png) | split | 182 | 318 | 78 85 78 |
| 144 | 현자의돌 | [alchemy](https://media.game.wiki/gambonanza/i/icon-gambit-philosopher-c8c5a852.png) | prism | 183 | 324 | 54 61 70 |
| 145 | 화학자 | [chemist](https://media.game.wiki/gambonanza/i/icon-gambit-alchemist-2d9da9f9.png) | bubble | 165 | 312 | 67 75 82 |
| 146 | 회오리 | [twist](https://media.game.wiki/gambonanza/i/icon-gambit-twister-fb0acdcf.png) | orbit | 210 | 349 | 62 69 78 85 |
| 147 | 도약 | [jump](https://media.game.wiki/gambonanza/i/icon-gambit-jump-ecb8e0ad.png) | arc | 129 | 225 | 58 70 82 |
| 148 | 전투도끼 | [axe](https://media.game.wiki/gambonanza/i/icon-gambit-war-axe-6536fc70.png) | slash | 94 | 210 | 46 37 32 |
| 149 | 심해 | [depth](https://media.game.wiki/gambonanza/i/icon-gambit-depthcreature-f285c843.png) | drain | 211 | 371 | 64 55 43 36 |
| 150 | 기수 | [jokey](https://media.game.wiki/gambonanza/i/icon-gambit-jokey-de0e6c73.png) | summon | 146 | 282 | 64 67 71 79 |
| 151 | 미다스 | [midas](https://media.game.wiki/gambonanza/i/icon-gambit-midas-f55c9cf2.png) | gild | 172 | 324 | 61 68 73 80 |
| 152 | 행운의바퀴 | [wheel](https://media.game.wiki/gambonanza/i/icon-gambit-fortune-wheel-7d19054a.png) | orbit | 225 | 391 | 64 69 76 81 |
| 153 | 유산 | [inherit](https://media.game.wiki/gambonanza/i/icon-gambit-greed-72731205.png) | gild | 169 | 290 | 54 66 73 |
| 154 | 정동석 | [geode](https://media.game.wiki/gambonanza/i/icon-gambit-golden-treasure-80f02597.png) | prism | 151 | 292 | 63 70 82 |
| 155 | 시종유령 | [chamber](https://media.game.wiki/gambonanza/i/icon-gambit-chamberlain-82071d79.png) | gild | 197 | 308 | 58 65 70 82 |
| 156 | 황금계단 | [stair](https://media.game.wiki/gambonanza/i/icon-gambit-golden-stairs-847a0259.png) | rise | 173 | 287 | 60 64 67 72 76 |
| 157 | 드루이드 | [druid](https://media.game.wiki/gambonanza/i/icon-gambit-druid-a9aa09ec.png) | bloom | 199 | 330 | 55 62 71 74 |
| 158 | 황금우상 | [goldSeek](https://media.game.wiki/gambonanza/i/icon-gambit-golden-idol-b21acc0b.png) | gild | 147 | 287 | 76 83 88 |
| 159 | 금탐색자 | [goldPay](https://media.game.wiki/gambonanza/i/icon-gambit-goldseeker-3bd93382.png) | coin | 120 | 212 | 68 75 80 |
| 160 | 억만장자 | [billion](https://media.game.wiki/gambonanza/i/icon-gambit-billionaire-bcb323d6.png) | coin | 180 | 289 | 59 66 71 78 |
| 161 | 묘지기 | [grave](https://media.game.wiki/gambonanza/i/icon-gambit-gravekeeper-58a84d21.png) | coin | 173 | 245 | 44 51 56 |
| 162 | 희생 | [sacrifice](https://media.game.wiki/gambonanza/i/icon-gambit-sacrifice-ced81837.png) | gate | 214 | 362 | 48 55 63 75 |
| 163 | 광전사 | [rage](https://media.game.wiki/gambonanza/i/icon-gambit-berzerker-1841f0fb.png) | crash | 91 | 230 | 41 48 36 |
| 164 | 시간균열 | [chrono](https://media.game.wiki/gambonanza/i/icon-gambit-chronobreak-fcca0d7c.png) | rewind | 192 | 326 | 84 79 72 67 |
| 165 | 도박사 | [gambler](https://media.game.wiki/gambonanza/i/icon-gambit-gambler-2d2b7169.png) | orbit | 168 | 273 | 61 68 76 |
| 166 | 미끼 | [bait](https://media.game.wiki/gambonanza/i/icon-gambit-bait-453cb0e2.png) | snare | 152 | 290 | 70 58 65 |
| 167 | 등가교환 | [exchange](https://media.game.wiki/gambonanza/i/icon-gambit-equivalent-exchange-1eeb033c.png) | swap | 196 | 308 | 60 67 64 72 |
| 168 | 물물교환 | [barter](https://media.game.wiki/gambonanza/i/icon-gambit-barter-5899ea68.png) | swap | 143 | 237 | 65 72 60 |
| 169 | 모방자 | [copycat](https://media.game.wiki/gambonanza/i/icon-gambit-copycat-1712e021.png) | split | 179 | 310 | 68 80 68 80 |
| 170 | 말상인 | [dealer](https://media.game.wiki/gambonanza/i/icon-gambit-monger-48f727e8.png) | coin | 143 | 213 | 53 57 69 |
| 171 | 중독 | [addict](https://media.game.wiki/gambonanza/i/icon-gambit-addiction-8778428c.png) | reel | 202 | 339 | 72 76 79 91 |
| 172 | 재고정리 | [stock](https://media.game.wiki/gambonanza/i/icon-gambit-stock-92b23ba0.png) | drop | 152 | 236 | 45 52 60 |
| 173 | 할인권 | [discount](https://media.game.wiki/gambonanza/i/icon-gambit-shopcard-982872c4.png) | stamp | 111 | 200 | 79 67 74 |
| 174 | 단골 | [favor](https://media.game.wiki/gambonanza/i/icon-gambit-commercial-favour-55c910a9.png) | heart | 155 | 246 | 69 72 81 |
| 175 | 상인가면 | [mask](https://media.game.wiki/gambonanza/i/icon-gambit-merchant-mask-1b489bf9.png) | coin | 158 | 255 | 51 63 66 |
| 176 | 환생 | [rebirth](https://media.game.wiki/gambonanza/i/icon-gambit-reincarnation-40a0acd3.png) | rewind | 180 | 312 | 54 61 66 78 |
| 177 | 경이의동굴 | [cave](https://media.game.wiki/gambonanza/i/icon-gambit-caveofwander-8a2c5e2b.png) | gate | 207 | 358 | 44 51 59 68 |
| 178 | 행운동전 | [lucky](https://media.game.wiki/gambonanza/i/icon-gambit-lucky-coin-51a7e150.png) | coin | 171 | 304 | 74 81 86 93 |
| 179 | 양 | [yang](https://media.game.wiki/gambonanza/i/icon-gambit-yang-3556ab11.png) | orbit | 157 | 260 | 72 79 67 |
| 180 | 음 | [yin](https://media.game.wiki/gambonanza/i/icon-gambit-yin-56401b82.png) | orbit | 157 | 261 | 67 60 72 |
| 181 | 발명가 | [invent](https://media.game.wiki/gambonanza/i/icon-gambit-inventor-0129f540.png) | sun | 177 | 285 | 64 76 83 |
| 182 | 모병관 | [recruit](https://media.game.wiki/gambonanza/i/icon-gambit-recruiterhat-ed6b4dc4.png) | summon | 162 | 243 | 55 60 67 |
| 183 | 선 | [zen](https://media.game.wiki/gambonanza/i/icon-gambit-zen-22b2fbe3.png) | bloom | 205 | 366 | 48 60 67 72 |
| 184 | 기도 | [pray](https://media.game.wiki/gambonanza/i/icon-gambit-prayer-8f2ffc31.png) | halo | 206 | 342 | 62 69 74 81 |
| 185 | 코코넛 | [coconut](https://media.game.wiki/gambonanza/i/icon-gambit-coconutjuice-f0dc09bc.png) | bubble | 146 | 224 | 54 58 66 |
| 186 | 난제 | [choice](https://media.game.wiki/gambonanza/i/icon-gambit-impossible-choice-763a1dc6.png) | scan | 174 | 250 | 60 66 61 |
| 187 | 인내 | [patience](https://media.game.wiki/gambonanza/i/icon-gambit-patience-08a1beb1.png) | rewind | 211 | 341 | 57 64 69 76 |
| 188 | 제비꽃 | [violet](https://media.game.wiki/gambonanza/i/icon-gambit-violet-fe81731c.png) | veil | 185 | 303 | 68 75 87 |
| 189 | 마법붓 | [brush](https://media.game.wiki/gambonanza/i/icon-gambit-magicalbrush-8678b182.png) | wave | 134 | 269 | 71 75 83 |
| 190 | 황금클로버 | [clover](https://media.game.wiki/gambonanza/i/icon-gambit-golden-clover-4668f272.png) | coin | 128 | 214 | 76 80 83 |
| 191 | 루우우욱 | [roooook](https://media.game.wiki/gambonanza/i/icon-gambit-therook-3e719150.png) | coin | 160 | 218 | 48 60 72 |
| 192 | 초속기보 | [bullet](https://media.game.wiki/gambonanza/i/icon-gambit-bullet-831db73f.png) | dash | 78 | 179 | 84 72 48 |
| 193 | 중국식오프닝 | [opening](https://media.game.wiki/gambonanza/i/icon-gambit-cn-opening-bd36c42e.png) | gate | 150 | 284 | 62 66 74 78 |
| 194 | 수수께끼 | [enigma](https://media.game.wiki/gambonanza/i/icon-gambit-enigma-c8aac49d.png) | flip | 110 | 255 | 72 66 78 |
| 195 | 전격전 | [savage](https://media.game.wiki/gambonanza/i/icon-gambit-savagemat-9e4625a5.png) | coin | 106 | 223 | 47 59 71 |
| 196 | 베스 | [beth](https://media.game.wiki/gambonanza/i/icon-gambit-beth-00544c44.png) | coin | 137 | 242 | 65 69 81 |
| 197 | 체스전설 | [champ](https://media.game.wiki/gambonanza/i/icon-gambit-goat-7b999c93.png) | coin | 107 | 204 | 67 74 83 |
| 198 | 니모 | [nemo](https://media.game.wiki/gambonanza/i/icon-gambit-nemo-f176946e.png) | split | 189 | 336 | 60 67 76 84 |
| 199 | 안나 | [anna](https://media.game.wiki/gambonanza/i/icon-gambit-annafamily-23d95224.png) | split | 165 | 329 | 69 76 81 85 |
| 200 | 디나 | [dina](https://media.game.wiki/gambonanza/i/icon-gambit-dina-a1ab69af.png) | scan | 113 | 251 | 77 70 65 |

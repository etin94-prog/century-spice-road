# 카드 로그라이크 9종 원화 제작 기록

2026-12-16 · 내장 image_gen 사용. 기존 게임의 캐릭터나 이미지를 참조 파일로 사용하지 않았다.

|행|왼쪽|가운데|오른쪽|
|---|---|---|---|
|1|gamblers|inscryption|passant|
|2|guseulbi|landlord|cloverpit|
|3|gambonanza|balatro|roguehanafuda|

각 셀은 해당 게임의 ID를 파일명에 쓴다. 원본 시트의 경계선을 제외하고 sharp로 WebP로 인코딩했다. 좌표는 0부터 센다.

- `dist/guardian-{id}.webp` 412×412. 왼쪽 x = 열 × 418 + 3, 위쪽 y = 행 × 418 + 3, 품질 83.
- `dist/vista-{id}.webp` 583×287. 왼쪽 x = 열 × 591 + 4, 위쪽 y = 행 × 296 + 4, 품질 81.

## 초상과 소품

Use case: stylized-concept. Create a SINGLE production game sprite atlas, square, strict 3x3 array of nine equal square full-bleed painted vignettes, absolutely no gaps, no frames, no writing, letters, numerals or logos. Premium fantasy boardgame gouache, crisp striking silhouettes, luminous rim light, intricate richly shaded brushwork. For each tile place one large original expressive guardian face centered at 50% horizontally and 40% vertically, a distinctive object centered at 50% horizontally and 77% vertically directly in front of the guardian, atmospheric landscape behind. Each cell independent.
Top row left: emerald hooded goblin dealer with gold monocle and two overlapping diamond cards in torchlit tavern. Middle: shadowy barn owl, lit ivory candle in pine forest cabin. Right: ice blue crowned marble horse and small white chess knight, blue snowy citadel.
Middle row left: turquoise water dragon with large glass marble, waterfalls. Center: jovial mustached Victorian property tycoon with top hat and gold house key, red sunset rooftops. Right: sinister green mechanical slot automaton face with bright glowing four leaf clover, dingy arcade.
Bottom row left: magenta armored elephant king with golden chess rook in candy carnival. Middle: indigo starry celestial masked sun prince with bright red poker chip, art deco casino. Right: graceful white red-crowned crane with red plum blossom on branch in Korean pine mountain sunrise.
Keep subjects well within their cell, no overlap.

## 배경

Use case: stylized-concept. A wide 2:1 single landscape sprite sheet, exactly THREE columns by THREE rows, nine equal wide rectangular panoramic landscape paintings, each a separate full bleed world, edge to edge, no gutters, no borders, absolutely no lettering. Premium fantasy board game gouache loading screen art, cinematic luminous atmosphere and sharp silhouettes, jewel tones, strong bright glowing focal point at exact center of each tile, darker sides. No people or characters.
Row 1: emerald underground tavern interior with warm golden lanterns and barrels | eerie dark pine forest cabin with one glowing window under full moon | grand ice blue citadel atop floating snowy chessboard mountain with rook towers.
Row 2: turquoise Korean garden waterfall with glass orbs and arched bridge | plum crimson Victorian city at sunset with golden row houses | abandoned mechanical arcade with neon green clover lights in fog.
Row 3: pink and gold carnival with striped tents ferris wheel and chess towers | indigo and gold art deco casino boulevard glowing starry night | Korean red plum blossoms framing a sunrise over soft pine mountains and a pavilion in soft ivory mist.
Each horizontal row has three different worlds. Align tile boundaries precisely at one third and two thirds on each axis.

// Each record is id, sprite, base payout, Korean name and rule.
export const tiers=['일반','고급','희귀','전설','특수']
export const S={}
export {I,E} from './landlord-items.mjs'
function read(dst,r,rows){
 for(const line of rows.trim().split('\n')){
  const [id,icon,v,name,...rule]=line.split(' ')
  dst[id]={id,icon:+icon,v:+v,name:name.replaceAll('_',' '),desc:rule.join(' '),r}
 }
}
read(S,0,`
coin 0 1 동전
cat 1 1 고양이 인접 우유를 마시고 개당 +9.
cherry 2 1 체리
flower 3 1 꽃
pearl 4 1 진주
milk 5 1 우유
mouse 6 1 생쥐 인접 치즈를 먹고 개당 +20.
cheese 7 1 치즈
bee 8 1 벌 인접 꽃과 벌집은 ×2. 그 수만큼 자신도 +1.
seed 11 1 씨앗 25%로 꽃 또는 과일로 자란다.
banana 16 1 바나나 파괴 시 껍질을 남긴다.
peel 17 1 바나나_껍질 인접 도둑을 파괴하고 사라진다.
egg 24 1 달걀 10%로 병아리가 된다.
dog 29 1 개 사람이 인접하면 +2.
monkey 30 1 원숭이 인접 바나나와 코코넛을 먹고 각각 가치의 6배를 받는다.
candy 32 1 사탕
kid 33 1 꼬마 인접 사탕, 선물, 피냐타, 비눗방울을 터뜨려 개당 +6.
gift 35 0 선물 12회 등장하면 파괴. 파괴 시 +10.
key 36 1 열쇠 인접 잠긴 상자를 모두 열고 사라진다.
box 37 1 잠금_상자 파괴 시 +15.
ore 40 1 광석 파괴 시 무작위 광물 1개를 남긴다.
miner 47 1 광부 인접 광석을 깨고 개당 +20.
die 48 0 삼면체 매번 1~3 지급.
beer 50 1 맥주
oyster 64 1 굴 20%로 진주 생성. 제거 시에도 진주 생성.
anchor 65 1 닻 모서리에서 +4.
crab 66 1 게 같은 줄의 다른 게마다 +3.
fish 67 1 금붕어 인접 비눗방울을 먹고 개당 +15.
bubble 68 2 비눗방울 3회 지급 후 파괴.
turtle 70 0 거북이 3회마다 +4.
crow 72 2 까마귀 4회마다 −3.
owl 73 1 부엉이 3회마다 +1.
magpie 74 -1 까치 4회마다 +9.
goose 76 1 거위 1%로 황금알 생성.
snail 78 0 달팽이 4회마다 +5.
urn 88 1 항아리 파괴 시 영혼 생성.
dwarf 96 1 드워프 인접 맥주와 와인을 마시고 각각 가치의 10배를 받는다.
bulb 110 1 전구 인접 보석 ×2. 총 5개 강화 후 파괴.
coal 128 0 석탄 20회 등장 후 다이아몬드로 변한다.
cult 129 0 광신도 화면의 다른 광신도마다 +1. 셋 이상이면 추가 +1.
hunter 130 1 현상금_사냥꾼 인접 도둑을 잡고 개당 +20.
gambler 131 1 도박사 등장할 때마다 상금 +2. 주사위가 1이나 5면 파괴. 파괴 시 상금 지급.
pebble 183 1 반짝이는_돌 행운 ×1.1.
`)
read(S,1,`
bear 10 2 곰 인접 꿀을 먹고 개당 +40.
rain 12 2 비 인접 꽃 ×2. 인접 씨앗 성장 확률 +50%p.
wolf 15 2 늑대
orange 18 2 오렌지
coconut 19 1 코코넛 파괴 시 반쪽 2개 생성.
half 20 2 코코넛_반쪽
peach 21 2 복숭아 파괴 시 씨앗 생성.
chick 25 1 병아리 10%로 닭이 된다.
rabbit 27 1 토끼 10회 지급 후 영구 +2.
fluff 28 2 토끼털 행운 ×1.2.
pinata 34 1 피냐타 파괴 시 사탕 7개 생성.
safe 39 1 금고 파괴 시 +30.
sapphire 41 2 사파이어
five 49 0 오면체 매번 1~5 지급.
wine 51 2 와인 8회 지급 후 영구 +1.
heart 56 1 하트 인접 빨간 무늬 +1. 빨간 무늬가 셋 이상이면 자신도 +1.
spade 57 1 스페이드 인접 검은 무늬 +1. 검은 무늬가 셋 이상이면 자신도 +1.
diamondSuit 58 1 다이아 인접 빨간 무늬 +1. 빨간 무늬가 셋 이상이면 자신도 +1.
club 59 1 클럽 인접 검은 무늬 +1. 검은 무늬가 셋 이상이면 자신도 +1.
jelly 69 2 해파리 제거 시 제거 토큰 1개.
sloth 79 0 나무늘보 2회마다 +4.
bigUrn 88 2 큰_항아리 파괴 시 영혼 2개 생성.
bigOre 40 2 큰_광석 파괴 시 무작위 광물 2개 생성.
ninja 98 2 닌자 화면의 다른 닌자마다 −1.
thief 99 -1 도둑 파괴 시 등장 횟수 × 4 지급.
soap 132 1 비누 매번 비눗방울 생성. 3회 후 파괴.
rich 133 0 억만장자 인접 치즈와 와인 ×2. 파괴 시 +39.
bronze 134 0 청동_화살 무작위 방향의 심볼 ×2. 과녁을 파괴한다.
seven 135 0 화학_7 파괴되며 +7과 행운의 7 하나. 세 개를 모으면 +77.
golem 136 0 골렘 5회 후 파괴. 파괴 시 광석 5개 생성.
punk 137 2 불량배 인접 항아리와 무덤을 깨고 개당 +6.
doll 138 0 마트료시카 3회 후 파괴. 파괴 시 다음 인형 생성.
puffer 139 2 복어 제거 시 다시 뽑기 토큰 1개.
sand 140 2 모래_달러 제거 시 +10.
target 141 2 과녁 파괴 시 +10.
voidBeast 142 0 공허_생물 인접 빈칸마다 +1. 없으면 파괴. 파괴 시 +8.
voidFruit 143 0 공허_과일 인접 빈칸마다 +1. 없으면 파괴. 파괴 시 +8.
voidGem 167 0 공허_보석 인접 빈칸마다 +1. 없으면 파괴. 파괴 시 +8.
buff 168 0 강화_캡슐 인접 심볼 ×2 후 파괴.
money 169 0 재산_캡슐 파괴되며 +10.
lucky 170 0 행운_캡슐 파괴되며 다음 선택에 희귀 이상 하나 보장.
item 171 0 물품_캡슐 파괴되며 일반 아이템 1개 획득.
remove 172 0 제거_캡슐 파괴되며 제거 토큰 +1.
reroll 173 0 재선택_캡슐 파괴되며 다시 뽑기 +1.
time 174 0 시간_캡슐 파괴되며 파괴 이력에서 시간 캡슐 외 심볼 하나를 복원.
tedium 175 0 따분한_캡슐 파괴되며 +5. 다음 선택에 일반 하나 출현.
essence 174 -12 정수_캡슐 파괴되며 정수 토큰 +1.
hustle 169 -7 허슬_캡슐 파괴되며 당구공 획득.
destroy 176 3 파괴의_저주 30%로 인접 심볼 하나 파괴.
drain 177 3 고갈의_저주 30%로 인접 심볼 하나의 지급액을 0으로 만든다.
empty 178 3 공백의_저주 30%로 다음 심볼 선택을 건너뛴다.
hoard 179 3 수집의_저주 30%로 다음 심볼 선택이 필수가 된다.
midas 180 3 황금의_저주 30%로 동전 생성.
dull 181 3 지루함의_저주 행운 ÷1.3.
steal 182 3 도둑의_저주 30%로 −6.
`)
read(S,2,`
honey 9 3 꿀
sun 13 3 태양 인접 꽃 ×5. 인접 씨앗 성장 확률 +50%p.
moon 14 3 달 인접 늑대, 토끼, 부엉이 ×3. 파괴 시 치즈 3개.
apple 22 3 사과
chicken 26 2 닭 5%로 달걀, 1%로 황금알 생성.
cow 31 3 소 15%로 우유 생성.
chest 38 2 보물_상자 파괴 시 +50.
ruby 42 3 루비 화면에 둘 이상이면 +1.
emerald 43 3 에메랄드 화면에 둘 이상이면 +1.
amethyst 45 1 자수정 다른 심볼이 강화할 때마다 영구 +1.
farmer 53 2 농부 인접 작물, 알, 가축 ×2. 인접 씨앗 성장 확률 +50%p.
witch 54 2 마녀 인접 저주, 고양이, 사과, 부엉이, 까마귀, 영혼, 달, 공허 심볼, 고대 생물 ×2.
king 55 1 미다스_왕 매번 동전 생성. 인접 동전 ×3.
joker 60 3 조커 인접 카드 무늬 ×2.
shark 71 3 카드_고수 인접 카드 무늬가 와일드카드처럼 지급한다.
dove 75 2 비둘기 인접 심볼의 파괴를 막을 때마다 영구 +1.
goldEgg 77 4 황금알
berry 81 3 딸기 화면에 둘 이상이면 +1.
spirit 89 6 영혼 4회 지급 후 파괴.
tomb 90 3 무덤 6%로 영혼 생성. 파괴 시 영혼 4개 생성.
comic 103 3 코미디언 인접 바나나, 껍질, 개, 원숭이, 꼬마, 조커 ×3.
bar 144 3 바텐더 10%로 맥주, 와인 또는 마티니 생성.
beast 145 2 조련사 인접 동물 ×2.
hive 146 3 벌집 10%로 꿀 생성.
chef 147 2 요리사 인접 음식과 음료 ×2.
dame 148 2 귀부인 인접 보석 ×2. 인접 마티니를 마시고 개당 +40.
diver 149 2 잠수부 인접 달팽이, 거북이, 닻, 게, 금붕어, 굴, 진주, 해파리, 복어, 모래 달러 제거. 개당 영구 +1.
fossil 150 0 얼어붙은_화석 20회 후 파괴. 사라진 광신도, 마녀, 저주마다 5회 단축. 파괴 시 고대 생물 생성.
general 151 1 자로프_장군 인접한 다른 사람을 파괴하고 개당 +25.
geo 152 2 지질학자 인접 돌, 진주, 광석, 사파이어를 깨고 개당 영구 +1.
magic 153 2 마법_열쇠 인접 잠긴 상자를 열어 보상을 3배로 받고 사라진다.
martini 154 3 마티니
mine 155 4 광산 매번 광석 1개 생성. 4회 후 파괴. 파괴 시 곡괭이 획득.
fruitLady 156 2 과일_아줌마 인접 바나나, 체리, 코코넛과 조각, 오렌지, 복숭아을 먹고 개당 영구 +1.
omelet 157 3 오믈렛 인접한 달걀, 황금알, 우유, 치즈, 오믈렛 종류마다 +2.
pear 158 1 배 다른 심볼이 강화할 때마다 영구 +1.
robin 159 -4 로빈_후드 4회마다 +25. 인접 화살과 도둑 +3. 인접 억만장자, 사과와 과녁을 파괴하고 개당 +15.
silver 160 0 은_화살 무작위 방향의 심볼 ×3. 과녁을 파괴한다.
`)
read(S,3,`
gem 44 5 다이아몬드 화면의 다른 다이아몬드마다 +1.
melon 23 4 수박 화면의 다른 수박마다 +1.
pirate 97 2 해적 인접 동전, 닻, 오렌지, 맥주, 잠긴 상자를 파괴하고 개당 영구 +1.
eldritch 161 4 고대_생물 인접 광신도, 마녀와 저주를 파괴한다. 지금까지 사라진 그 수만큼 +1.
gold 162 0 황금_화살 무작위 방향의 심볼 ×4. 과녁을 파괴한다.
highlander 163 6 하이랜더 하나만 소유할 수 있다.
mega 164 3 초대형_상자 파괴 시 +100.
bomb 165 0 미다스_폭탄 인접 심볼의 지급액을 7배로 만들고 파괴한다. 자신도 파괴.
wild 166 0 와일드카드 인접한 일반 지급 심볼 중 최고 금액을 복사한다.
`)
read(S,4,`dud 63 0 꽝 토큰 제거 불가. 파괴 가능하며 33스핀 후 사라진다.`)
for(let i=2;i<=5;i++)read(S,4,'doll'+i+' 138 '+(i-1)+' 인형_'+i+(i<5?' '+(2*i+1)+'회 후 파괴. 파괴 시 다음 인형 생성.':''))
const english={"peel":"Banana Peel","kid":"Toddler","gift":"Present","box":"Lockbox","die":"Three-Sided Die","fish":"Goldfish","bulb":"Light Bulb","cult":"Cultist","hunter":"Bounty Hunter","pebble":"Shiny Pebble","half":"Coconut Half","fluff":"Rabbit Fluff","pinata":"Piñata","five":"Five-Sided Die","heart":"Hearts","spade":"Spades","diamondSuit":"Diamonds","club":"Clubs","jelly":"Jellyfish","bigUrn":"Big Urn","bigOre":"Big Ore","soap":"Bar of Soap","rich":"Billionaire","bronze":"Bronze Arrow","seven":"Chemical Seven","punk":"Hooligan","doll":"Matryoshka Doll","puffer":"Pufferfish","sand":"Sand Dollar","voidBeast":"Void Creature","voidFruit":"Void Fruit","voidGem":"Void Stone","buff":"Buffing Capsule","money":"Wealthy Capsule","lucky":"Lucky Capsule","item":"Item Capsule","remove":"Removal Capsule","reroll":"Reroll Capsule","time":"Time Capsule","tedium":"Tedium Capsule","essence":"Essence Capsule","hustle":"Hustling Capsule","destroy":"Hex of Destruction","drain":"Hex of Draining","empty":"Hex of Emptiness","hoard":"Hex of Hoarding","midas":"Hex of Midas","dull":"Hex of Tedium","steal":"Hex of Thievery","chest":"Treasure Chest","king":"King Midas","shark":"Card Shark","goldEgg":"Golden Egg","berry":"Strawberry","comic":"Comedian","bar":"Bartender","beast":"Beastmaster","hive":"Beehive","fossil":"Frozen Fossil","general":"General Zaroff","geo":"Geologist","magic":"Magic Key","fruitLady":"Mrs. Fruit","omelet":"Omelette","robin":"Robin Hood","silver":"Silver Arrow","gem":"Diamond","melon":"Watermelon","eldritch":"Eldritch Creature","gold":"Golden Arrow","mega":"Mega Chest","bomb":"Midas Bomb","wild":"Wildcard","doll2":"Matryoshka Doll 2","doll3":"Matryoshka Doll 3","doll4":"Matryoshka Doll 4","doll5":"Matryoshka Doll 5","coin":"Coin","cat":"Cat","cherry":"Cherry","flower":"Flower","pearl":"Pearl","milk":"Milk","mouse":"Mouse","cheese":"Cheese","bee":"Bee","seed":"Seed","banana":"Banana","egg":"Egg","dog":"Dog","monkey":"Monkey","candy":"Candy","key":"Key","ore":"Ore","miner":"Miner","beer":"Beer","oyster":"Oyster","anchor":"Anchor","crab":"Crab","bubble":"Bubble","turtle":"Turtle","crow":"Crow","owl":"Owl","magpie":"Magpie","goose":"Goose","snail":"Snail","urn":"Urn","dwarf":"Dwarf","coal":"Coal","gambler":"Gambler","bear":"Bear","rain":"Rain","wolf":"Wolf","orange":"Orange","coconut":"Coconut","peach":"Peach","chick":"Chick","rabbit":"Rabbit","safe":"Safe","sapphire":"Sapphire","wine":"Wine","sloth":"Sloth","ninja":"Ninja","thief":"Thief","golem":"Golem","target":"Target","honey":"Honey","sun":"Sun","moon":"Moon","apple":"Apple","chicken":"Chicken","cow":"Cow","ruby":"Ruby","emerald":"Emerald","amethyst":"Amethyst","farmer":"Farmer","witch":"Witch","joker":"Joker","dove":"Dove","spirit":"Spirit","tomb":"Tomb","chef":"Chef","dame":"Dame","diver":"Diver","martini":"Martini","mine":"Mine","pear":"Pear","pirate":"Pirate","highlander":"Highlander","dud":"Dud"}
for(const [id,d] of Object.entries(S)){
 d.en=english[id]
 if(id.startsWith('void'))d.desc='인접 빈칸이 각각 +1을 지급한다. 빈칸이 없으면 파괴. 파괴 시 +8.'
}
export const groups={
 red:'heart diamondSuit',black:'spade club',suits:'heart diamondSuit spade club',
 boxes:'box safe chest mega',arrows:'bronze silver gold',hex:'destroy drain empty hoard midas dull steal',
 caps:'buff money lucky item remove reroll time tedium essence hustle',
 gems:'pearl pebble sapphire ruby emerald amethyst gem voidGem',
 fruit:'cherry banana coconut half orange peach pear apple berry melon voidFruit',
 sea:'oyster anchor crab fish jelly turtle puffer sand snail pearl',
 birds:'chick chicken crow owl magpie goose dove',
 animals:'cat mouse bee bear wolf chick chicken rabbit dog monkey cow oyster crab fish jelly turtle crow owl magpie dove goose snail sloth puffer sand eldritch voidBeast',
 people:'miner kid dwarf witch king farmer joker ninja thief hunter gambler cult rich punk shark comic bar beast chef dame diver general geo fruitLady robin pirate highlander'
}
groups.loop=groups.caps+' '+groups.boxes+' gift rich gambler thief target seven voidGem voidFruit voidBeast'
groups.food=groups.fruit+' milk cheese honey egg goldEgg candy beer wine martini omelet seven'
groups.farm=groups.fruit.replace(' half','')+' seed flower egg goldEgg cow chicken chick milk cheese'
export const is=(k,list)=>!!k&&list.split(' ').some(x=>x===k||groups[x]?.split(' ').includes(k))

// Original pictures drawn for cards that have no painted one, so that every card of every edition has a face
// of its own: a creature stands in the scenery of its element, an item shows what it is, a spell shows what it does.
const CepterCardPaint=(()=>{
  const hashOf=key=>{let h=2166136261;for(const ch of key)h=Math.imul(h^ch.codePointAt(0),16777619);return h>>>0;};
  // A small repeatable random source, so a card is drawn the same way every time.
  const seeded=seed=>()=>{seed=Math.imul(seed^seed>>>15,2246822507)+0x9e3779b9|0;seed^=seed>>>13;return ((Math.imul(seed,3266489909)>>>0)%100000)/100000;};
  const O=(x,y,r)=>'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 '+-2*r+' 0Z';
  const star=(x,y,outer,inner,points,turn=0)=>{
    let d='';
    for(let i=0;i<points*2;i++){
      const a=turn+Math.PI*i/points-Math.PI/2,r=i%2?inner:outer;
      d+=(i?'L':'M')+(x+Math.cos(a)*r).toFixed(1)+' '+(y+Math.sin(a)*r).toFixed(1);
    }
    return d+'Z';
  };
  // Shapes on a 100×100 field. A part is a material letter and a path:
  // m metal, a gold, w wood, g the card's own colour, c crystal, l pale, p parchment, d dark, s shade, h highlight.
  const shapes={
    sword:['m','M50 4L57 14L55 62H45L43 14Z','h','M50 12L51.5 58H48.5Z','a','M28 62Q50 56 72 62V68Q50 63 28 68Z','w','M46 67H54V86H46Z','a',O(50,90,6)],
    axe:['w','M47 8H53V94H47Z','m','M53 14C74 8 90 22 88 46C78 38 64 38 53 44Z','m','M47 18L30 24L47 34Z','a','M45 12H55V16H45ZM45 42H55V46H45Z'],
    spear:['w','M48 26H52V96H48Z','m','M50 2L60 22L50 34L40 22Z','a','M44 32H56V37H44Z','g','M56 37Q68 44 60 56Q58 46 54 40Z'],
    bow:['w','M34 6C78 22 78 78 34 94L32 88C68 74 68 26 32 12Z','l','M32.5 8H34V92H32.5Z','m','M20 49H70V51H20ZM70 44L82 50L70 56Z','g','M20 50L12 44L17 50L12 56Z'],
    hammer:['w','M47 30H53V94H47Z','m','M24 10H76V34H24Z','a','M22 8H30V36H22ZM70 8H78V36H70Z'],
    mace:['w','M47 36H53V94H47Z','m','M50 2L54 10H46ZM72 24L64 28V20ZM28 24L36 20V28ZM67 7L62 16L58 12ZM33 7L42 12L38 16Z','m',O(50,24,16),'h',O(44,18,4),'a','M45 38H55V43H45Z'],
    dagger:['m','M50 14L57 26L54 60H46L43 26Z','h','M50 20L51 56H49Z','a','M34 60H66V65H34Z','w','M46 65H54V82H46Z','g',O(50,86,5)],
    claw:['w','M26 78H78V92H26Z','m','M30 80C22 50 30 24 44 8C40 30 40 54 42 80ZM46 82C42 50 50 22 64 8C58 32 56 56 58 82ZM62 84C62 56 70 32 84 20C76 42 72 62 74 84Z','a','M26 78H78V82H26Z'],
    staff:['w','M48 26H52V96H48Z','a','M50 30C36 30 34 12 46 8C40 16 44 24 50 24C56 24 60 16 54 8C66 12 64 30 50 30Z','g',O(50,15,7),'h',O(48,13,2.5)],
    cannon:['m','M18 46L74 28L80 46L24 62Z','d',O(34,72,14),'a',O(34,72,6),'g',O(88,30,6),'a','M72 26L78 24L84 44L78 46Z'],
    shield:['a','M50 6L84 18V50C84 72 66 88 50 95C34 88 16 72 16 50V18Z','m','M50 14L77 23V50C77 68 63 80 50 87C37 80 23 68 23 50V23Z','g','M50 30L64 50L50 70L36 50Z','h','M50 34L57 50L50 54Z'],
    armor:['m','M30 14L42 8Q50 18 58 8L70 14L84 30L72 42L70 90H30L28 42L16 30Z','a','M30 60H70V66H30Z','h','M50 18L52 58H48Z','g',O(50,38,6)],
    helm:['g','M50 10C70 2 86 16 84 36C76 22 64 16 53 18Z','a','M47 10H53V40H47Z','m','M22 64C20 26 80 26 78 64V82H60V58H40V82H22Z','d','M40 58H60V64H40Z'],
    cloak:['g','M36 12Q50 22 64 12L86 86Q68 96 50 86Q32 96 14 86Z','s','M44 20Q50 26 56 20L60 84Q50 78 40 84Z','a',O(50,18,5)],
    boots:['w','M30 10H52V58L80 70Q88 74 86 84H30Z','a','M30 10H52V18H30Z','d','M28 84H88V90H28Z','l','M52 30L74 18L66 32L80 30L64 42H52Z'],
    gauntlet:['m','M34 44V20Q38 14 42 20V40H44V12Q48 6 52 12V40H54V14Q58 8 62 14V42H64V24Q68 18 70 26V52L68 84Q51 94 34 84Z','a','M34 70H68V76H34Z','g',O(51,58,5)],
    ring:['a',O(50,60,28)+O(50,60,19),'g','M50 12L64 26L50 40L36 26Z','h','M50 18L56 26L50 30Z'],
    amulet:['a','M22 14Q50 60 78 14L74 12Q50 52 26 12Z','a','M50 46L68 64L50 90L32 64Z','g','M50 54L61 65L50 80L39 65Z','h','M50 57L55 65L50 68Z'],
    orb:['a','M28 78H72L66 92H34Z','d','M36 72H64V78H36Z','g',O(50,44,28),'h',O(40,34,7)],
    gem:['g','M50 8L82 30V66L50 92L18 66V30Z','h','M50 8L82 30L50 42L18 30Z','s','M50 42L82 30V66L50 92Z'],
    horn:['l','M16 70C30 40 56 22 88 16C84 30 80 40 70 46C54 52 42 64 34 84Z','a','M14 68L36 86L30 92L10 76Z','a','M60 30L72 44L68 47L56 33Z'],
    mirror:['w','M46 66H54V94H46Z','a',O(50,38,30),'c',O(50,38,23),'h','M36 26Q50 16 62 24Q48 22 38 36Z'],
    mask:['l','M20 22Q50 6 80 22Q84 60 50 92Q16 60 20 22Z','d','M28 40Q38 32 46 42Q38 48 28 40ZM54 42Q62 32 72 40Q62 48 54 42Z','g','M44 64Q50 70 56 64Q50 78 44 64Z','a','M50 10L56 24L50 30L44 24Z'],
    potion:['c','M42 8H58V30L78 70Q82 90 60 92H40Q18 90 22 70L42 30Z','g','M33 54H67L78 72Q80 88 60 89H40Q20 88 22 72Z','w','M40 4H60V12H40Z','h','M34 60Q30 74 36 82Q38 72 40 60Z'],
    book:['g','M18 12H80V86H18Z','p','M22 86H80V92H22Z','a','M18 12H26V86H18Z','a',O(53,48,13)+O(53,48,9),'l','M53 40L57 48L53 56L49 48Z'],
    idol:['d','M28 84H72V94H28Z','m','M38 30Q50 6 62 30L70 50L64 54L66 84H34L36 54L30 50Z','g',O(45,30,3)+O(55,30,3),'a','M44 44H56V50H44Z'],
    lamp:['w','M14 58Q4 64 14 72L22 70Q16 64 22 60Z','a','M22 66Q22 52 40 52H64Q72 52 78 44L88 40Q84 58 70 66Q60 78 40 78Q22 78 22 66Z','a','M34 78H62L66 88H30Z','g','M88 38Q80 24 88 8Q98 24 88 38Z'],
    key:['a',O(50,24,18)+O(50,24,9),'a','M46 40H54V92H46ZM54 70H68V78H54ZM54 84H64V92H54Z','g',O(50,24,4)],
    bell:['a','M50 10Q76 16 74 56L84 76H16L26 56Q24 16 50 10Z','d',O(50,84,7),'h','M38 24Q32 40 34 56Q38 40 42 26Z'],
    crown:['a','M16 80L10 28L32 50L50 16L68 50L90 28L84 80Z','w','M16 80H84V88H16Z','g',O(50,62,7)+O(28,66,4)+O(72,66,4)],
    eye:['l','M6 50Q50 6 94 50Q50 94 6 50Z','g',O(50,50,20),'d',O(50,50,9),'h',O(44,44,4)],
    feather:['l','M20 92C16 50 40 14 84 8C80 40 60 70 28 84Z','s','M22 88L80 12L82 14L26 90Z','g','M56 30C66 26 74 20 80 14C76 30 70 40 60 46Z'],
    hourglass:['c','M30 16H70Q70 40 54 50Q70 60 70 84H30Q30 60 46 50Q30 40 30 16Z','g','M36 22H64Q62 36 50 46Q38 36 36 22ZM50 54Q64 68 66 82H34Q36 68 50 54Z','a','M24 8H76V16H24ZM24 84H76V92H24Z'],
    dice:['l','M26 18H74Q82 18 82 26V74Q82 82 74 82H26Q18 82 18 74V26Q18 18 26 18Z','d',O(34,34,5)+O(66,66,5)+O(50,50,5)+O(66,34,5)+O(34,66,5),'s','M18 70H82V74Q82 82 74 82H26Q18 82 18 74Z'],
    coin:['a',O(50,50,36),'s',O(50,50,29)+O(50,50,26),'l',star(50,50,18,7,4)],
    coins:['a',O(34,64,22),'s',O(34,64,16)+O(34,64,14),'a',O(66,64,22),'s',O(66,64,16)+O(66,64,14),'a',O(50,36,22),'s',O(50,36,16)+O(50,36,14),'l',star(50,36,11,4,4)],
    skull:['l','M50 8C80 8 86 36 80 54L72 62V78H28V62L20 54C14 36 20 8 50 8Z','d',O(36,42,9)+O(64,42,9)+'M50 54L55 66H45ZM38 70H40V78H38ZM49 70H51V78H49ZM60 70H62V78H60Z','g',O(36,42,3)+O(64,42,3)],
    chain:['m',O(28,28,17)+O(28,28,10),'m',O(72,72,17)+O(72,72,10),'a',O(50,50,17)+O(50,50,10)],
    gear:['m',star(50,50,44,32,10),'d',O(50,50,20),'a',O(50,50,14)+O(50,50,7)],
    flag:['w','M22 6H27V96H22Z','g','M27 10H84L72 28L84 46H27Z','a',O(52,28,7),'a',O(24.5,6,5)],
    scroll:['p','M22 18H78V82H22Z','s','M32 30H68V32H32ZM32 68H68V70H32Z','g',star(50,50,17,6,4),'w','M14 10H86V22H14ZM14 78H86V90H14Z','a',O(14,16,6)+O(86,16,6)+O(14,84,6)+O(86,84,6)],
    bolt:['g','M58 4L26 54H46L38 96L76 40H54Z','h','M56 14L36 50H48Z'],
    flame:['g','M50 4C56 26 82 40 76 68C72 88 56 96 50 96C40 96 24 86 24 66C24 50 36 44 38 30C44 36 46 42 46 48C52 36 52 20 50 4Z','l','M50 50C60 62 62 74 56 84C52 90 44 90 40 82C36 72 46 66 50 50Z'],
    ice:['c',star(50,50,46,14,6),'c',star(50,50,30,10,6,Math.PI/6),'h',O(50,50,8)],
    tornado:['c','M12 12H88L80 24H20ZM24 30H78L70 42H30ZM34 48H68L60 60H40ZM42 66H60L54 78H46ZM47 84H55L51 96Z','h','M20 14H50L48 20H24ZM30 32H50L48 38H34Z'],
    quake:['w','M4 60L30 44L44 58L60 36L74 54L96 42V96H4Z','d','M44 58L50 74L42 82L50 96H45L36 82L44 74L40 60Z','g',O(24,28,6)+O(70,20,8)+O(50,12,4)],
    meteor:['a','M56 50L8 6L40 58ZM70 46L40 2L54 54Z','g',O(68,66,22),'h',O(60,58,7),'s','M68 88A22 22 0 0 0 90 66A26 26 0 0 1 68 88Z'],
    wave:['c','M4 70C20 30 50 20 64 40C72 52 62 66 50 60C60 60 64 50 58 44C44 34 26 50 28 70C40 62 52 76 64 70C76 64 86 70 96 62V96H4Z','h','M14 62C24 40 44 30 56 36C40 36 26 48 20 64Z'],
    heal:['l','M40 10H60V40H90V60H60V90H40V60H10V40H40Z','g',O(50,50,11),'h',O(47,47,4)],
    wing:['l','M8 60C20 20 60 8 94 12C84 22 80 30 70 34C80 34 84 38 78 46C70 50 62 50 56 50C62 54 62 60 54 64C40 70 22 68 8 60Z','s','M16 58C30 34 56 22 84 16C60 26 38 40 24 60Z'],
    swap:['a','M14 28H64V16L88 34L64 52V40H14Z','g','M86 60H36V48L12 66L36 84V72H86Z'],
    cards:['p','M14 32L46 20L62 76L30 88Z','l','M42 14H78V74H42Z','g','M60 30L70 44L60 58L50 44Z','s','M42 70H78V74H42Z'],
    dome:['c','M10 80C10 20 90 20 90 80Z','d','M20 80C20 34 80 34 80 80Z','g',O(50,64,10),'a','M6 80H94V88H6Z','h','M22 70C24 44 40 32 56 30C40 38 30 50 28 70Z'],
    tile:['a','M50 40L90 62L50 84L10 62Z','g','M50 46L78 62L50 78L22 62Z','l','M44 40V20H34L50 4L66 20H56V40Z'],
    moon:['l','M62 6C36 12 24 40 34 64C44 88 72 96 92 80C70 84 52 70 48 48C44 30 50 14 62 6Z','g',star(76,30,8,3,4)+star(88,52,5,2,4)],
    sun:['a',star(50,50,46,26,12),'l',O(50,50,20),'h',O(44,44,6)],
    swords:['m','M14 10H22L70 66L62 72ZM86 10H78L30 66L38 72Z','a','M60 62L76 72L72 78L56 68ZM40 62L24 72L28 78L44 68Z','w','M70 74L84 90L78 94L66 78ZM30 74L16 90L22 94L34 78Z'],
    leaf:['g','M50 96C10 70 14 26 50 4C86 26 90 70 50 96Z','s','M49 14H51V92H49ZM50 40L70 28L71 30L51 43ZM50 58L30 44L29 46L49 61Z','h','M44 16C28 30 24 50 30 68C28 46 36 28 44 16Z'],
    swirl:['g','M50 10A40 40 0 1 1 10 50H20A30 30 0 1 0 50 20Z','c','M50 32A18 18 0 1 1 32 50H40A10 10 0 1 0 50 40Z','h',O(50,50,4)],
    gate:['g','M30 94V40C30 20 70 20 70 40V94Z','m','M18 94V40C18 4 82 4 82 40V94H70V40C70 20 30 20 30 40V94Z','a','M14 90H34V96H14ZM66 90H86V96H66Z','h',star(50,56,12,4,4)],
    globe:['c',O(50,50,38),'g','M30 30Q44 22 54 30Q60 40 50 48Q38 50 30 44ZM56 54Q70 50 78 60Q74 74 62 76Q54 68 56 54Z','s','M50 88A38 38 0 0 0 88 50A44 44 0 0 1 50 88Z','h',O(38,34,6)],
    burst:['g',star(50,50,46,16,8),'l',star(50,50,26,9,8,Math.PI/8),'h',O(50,50,6)]
  };
  const pathCache=new Map();
  const part=d=>{if(!pathCache.has(d))pathCache.set(d,new Path2D(d));return pathCache.get(d);};
  // The first pattern that matches the card's key names the shape.
  const weapon=[[/axe|tomahawk|halberd|scythe|sickle/,'axe'],[/spear|lance|trident|pike|javelin|gungnir|needle|sting|pierc/,'spear'],
    [/bow|arrow|shot|sling|ballista/,'bow'],[/hammer|maul|mjolnir/,'hammer'],[/mace|club|morning|flail|rod|bat$/,'mace'],
    [/dagger|knife|kris|dirk|stiletto|kukri/,'dagger'],[/claw|nail|talon|fang|tooth|tusk/,'claw'],[/staff|wand|cane|scepter|sceptre/,'staff'],
    [/catapult|cannon|gun|bomb|buster|fusion|launcher|causer|missile/,'cannon'],[/whip|chain|lash/,'chain'],
    [/glove|gauntlet|fist|knuckle|hand/,'gauntlet'],[/horn/,'horn'],[/eye|gaze/,'eye'],[/./,'sword']];
  const armor=[[/shield|buckler|aegis|guard|wall|barrier/,'shield'],[/helm|hat|cap$|crown|mask|visor|hood/,'helm'],
    [/cloak|robe|cape|mantle|shroud|veil|cloth|coat|dress|garment|skin|hide|fur/,'cloak'],[/boot|shoe|greave|sandal/,'boots'],
    [/glove|gauntlet|bracer/,'gauntlet'],[/./,'armor']];
  const tool=[[/ring|bracelet|circlet/,'ring'],[/amulet|necklace|pendant|talisman|charm|medal|locket|brooch|rosary/,'amulet'],
    [/orb|sphere|ball|crystal|globe|pearl/,'orb'],[/gem|stone|jewel|ruby|emerald|sapphire|diamond|opal|amber|jade|rock|ore|piece|shard/,'gem'],
    [/horn|trumpet|flute|whistle|ocarina|harp|lute/,'horn'],[/mirror|glass|lens/,'mirror'],[/mask|face/,'mask'],
    [/potion|bottle|elixir|water|oil|nectar|wine|flask|vial|ointment|tear|blood|drug|medicine|herb|fruit|apple/,'potion'],
    [/book|tome|grimoire|bible|codex|page|scripture/,'book'],[/idol|statue|totem|doll|figure|puppet|golem/,'idol'],
    [/lamp|lantern|candle|torch|light/,'lamp'],[/key/,'key'],[/bell|chime|gong/,'bell'],[/crown|tiara/,'crown'],[/eye/,'eye'],
    [/feather|wing|plume/,'feather'],[/hourglass|clock|watch|time/,'hourglass'],[/dice|die$/,'dice'],[/coin|purse|gold|wallet|treasure/,'coin'],
    [/skull|bone|death|corpse/,'skull'],[/flag|banner|standard/,'flag'],[/gear|wheel|machine|engine|cog|gizmo/,'gear'],
    [/boot|shoe/,'boots'],[/cloak|cape|robe|veil/,'cloak'],[/shield|aegis/,'shield'],[/sword|blade|saber/,'sword'],[/claw|fang|tooth/,'claw'],
    [/chain|rope|net|web/,'chain'],[/scroll|letter|map/,'scroll'],[/glove|hand/,'gauntlet'],[/armor|mail|plate/,'armor']];
  const loose=['orb','gem','amulet','ring','idol','lamp','feather','mask'];
  const spell=[[/holyword|fate|chance|dice|luck|fortune|gamble|lottery|roulette/,'dice'],
    [/bolt|thunder|lightning|shock|spark|zap|volt|electr/,'bolt'],
    [/meteor|comet|cataclysm|desolation|armageddon|catastroph|apocalyp|judg/,'meteor'],
    [/fire|flame|burn|blaze|inferno|heat|magma|lava|explo|blast|nova|ember|fusion|scorch|ignit|pyro/,'flame'],
    [/ice|freez|frost|blizzard|snow|cold|chill|glaci/,'ice'],
    [/tornado|wind|storm|gale|hurricane|cyclone|tempest|squall|gust|whirlwind/,'tornado'],
    [/quake|tremor|landslide|sink|subsid|erosion|upheav|crush|shatter|break|smash|collaps|crack|fissure/,'quake'],
    [/drain|absorb|suck|vortex|whirlpool|spiral|swirl|revers|reflect|rebound|chaos|random|panic/,'swirl'],
    [/wave|flood|tsunami|tide|rain|deluge|aqua|drown|water/,'wave'],
    [/cure|heal|life|restor|regen|recover|remedy|vital|grace|bless|reviv|resurrect|rebirth/,'heal'],
    [/fly|wing|levitat|float|haste|dash|speed|accel/,'wing'],
    [/teleport|exchange|shift|relocat|recall|return|swap|warp|exile|tele|leap|jump|march|migrat|exodus|escape|refuge|backward|forward|step|walk|move|trip|voyage|travel|drift/,'swap'],
    [/draw|hand|card|deck|find|wish|hope|gift|reincarn|recruit|search|foresight|prophecy|revelation|recycle|shuffle|book|memory|inspir/,'cards'],
    [/mana|magic|gold|money|tax|steal|rob|coin|bank|treasure|income|tribute|toll|greed|fee|profit|invest|trade|sell|buy|price|debt|bounty|reward|fund|pay|rich|wealth|squeeze/,'coins'],
    [/curse|death|doom|poison|plague|disease|rot|decay|wither|evil|hex|kill|venom|pain|fear|terror|ruin|hell|necro|ghost|soul|grave|sacrific|blight|weak|sick|famine|pest/,'skull'],
    [/barrier|protect|shield|guard|ward|fort|wall|sanctuar|immun|peace|safe|seal|silence|fog|mist|invisib|veil|cover|defen|resist|null|anti/,'dome'],
    [/influence|terra|land|transform|change|alter|element|growth|grow|level|upgrade|convert|mutation|wild|reform|cultivat|develop|rise|ground|field|domain|territor/,'tile'],
    [/vision|reveal|sight|see|eye|insight|clairvoy|scry|mind|charm|mesmer|confus|illusion|dream|hallucin|hypno|tempt|sedu|dominat|control|manipul|spy|peek/,'eye'],
    [/sleep|night|moon|shadow|eclipse|lunar|dark|dusk/,'moon'],
    [/holy|light|sun|aurora|dawn|radian|divine|angel|heaven|sacred|pray|glory|shine|bright|flash/,'sun'],
    [/time|slow|quick|delay|age|stasis|stop|hold|wait|sloth|linger|pause|eternal/,'hourglass'],
    [/bind|chain|paraly|web|snare|trap|lock|restrain|prison|cage|shackle|tangle|root|petrif|stone/,'chain'],
    [/war|battle|strength|power|might|fury|rage|berserk|sword|weapon|attack|strike|assault|reinforc|vigor|brave|force|boost|enhanc|energy|hyper|giant|titan/,'swords'],
    [/locust|swarm|nature|forest|plant|seed|bloom|harvest|weed|leaf|thorn|tree|flower|vine|fertil/,'leaf'],
    [/gate|portal|summon|call|lair|door|bridge|tower|temple|shrine|castle|house|nest|den/,'gate'],
    [/world|global|planet|cosmo|univers|genesis|creation|order|law|rule|decree|edict|reign/,'globe'],
    [/earth|rock/,'quake'],[/air|sky|cloud/,'tornado']];
  // A hue that suits what the shape shows; other shapes take a hue of their own from the card's name.
  const hues={bolt:52,flame:18,ice:192,tornado:168,quake:32,meteor:8,wave:204,heal:140,wing:200,cards:42,coins:46,skull:282,dome:186,
    tile:96,moon:232,sun:44,leaf:108,gate:268,globe:160};
  function shapeFor(card,key){
    const lists=card.kind==='spell'?[spell]:card.category==='weapon'?[weapon]:card.category==='armor'?[armor]:card.category==='scroll'?[[[/./,'scroll']]]:[tool];
    for(const list of lists)for(const [pattern,name] of list)if(pattern.test(key))return name;
    const pick=hashOf(key);
    return card.kind==='spell'?'burst':loose[pick%loose.length];
  }
  function materials(ctx,hue){
    const blend=stops=>{const g=ctx.createLinearGradient(22,0,78,100);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g;};
    return {m:blend(['#f6f8fc','#aeb8c8','#5c677d']),a:blend(['#fff3bb','#e2b450','#84581a']),w:blend(['#cfa26b','#8c5c32','#4a2d17']),
      g:blend(['hsl('+hue+' 92% 82%)','hsl('+hue+' 78% 56%)','hsl('+hue+' 72% 28%)']),c:blend(['#ffffff','#c4ecf7','#5aa3c6']),
      l:blend(['#ffffff','#f0e8d6','#b4a890']),p:blend(['#fdf3d4','#e5d2a0','#ad9058']),d:'#191624',s:'#0000004d',h:'#ffffff8c'};
  }
  function drawShape(ctx,name,x,y,size,hue,turn){
    const parts=shapes[name]||shapes.burst,fills=materials(ctx,hue);
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);ctx.scale(size/100,size/100);ctx.translate(-50,-50);
    ctx.lineJoin='round';
    // A dark body under every part gives the picture one outline.
    ctx.save();ctx.strokeStyle='#120f1c';ctx.lineWidth=5;ctx.shadowColor='hsl('+hue+' 90% 62%)';ctx.shadowBlur=26;
    for(let i=0;i<parts.length;i+=2)if(!'sh'.includes(parts[i]))ctx.stroke(part(parts[i+1]));
    ctx.restore();
    for(let i=0;i<parts.length;i+=2){ctx.fillStyle=fills[parts[i]];ctx.fill(part(parts[i+1]),'evenodd');}
    ctx.restore();
  }
  // Scenery behind a creature: volcano, sea, forest, sky, or old stones for those of no element.
  const skies=[['#1e0a14','#7c2118','#f08a3c','#ffd58a'],['#081a36','#16507f','#4fb0cf','#c8f3f6'],['#0c1f18','#28533a','#7fae54','#e9f0a8'],
    ['#221c46','#5d4a9c','#b993d6','#f8dcf4'],['#17151f','#453d55','#94839a','#ecdcb8']];
  function scenery(ctx,w,h,element,random){
    const tone=skies[element]||skies[4],sky=ctx.createLinearGradient(0,0,0,h);
    tone.forEach((c,i)=>sky.addColorStop([0,.42,.74,1][i],c));
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const horizon=h*.7;
    const disc=(x,y,r,inner,outer)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();};
    const ridge=(base,height,color,steps)=>{
      ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,base);
      for(let i=1;i<=steps;i++)ctx.lineTo(w*i/steps,base-height*(i%2?random()*.9+.3:random()*.35));
      ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=color;ctx.fill();
    };
    if(element===0){
      disc(w*(.3+random()*.4),horizon*.55,h*.5,'#ffcf7a99','#ffcf7a00');
      ridge(horizon,h*.42,'#3a1118',6);
      const peak=w*(.2+random()*.6);
      ctx.beginPath();ctx.moveTo(peak-w*.34,horizon+6);ctx.lineTo(peak-w*.06,h*.2);ctx.lineTo(peak+w*.06,h*.2);ctx.lineTo(peak+w*.34,horizon+6);ctx.closePath();ctx.fillStyle='#24090f';ctx.fill();
      disc(peak,h*.2,w*.13,'#ffe7a0','#ff6a2000');
      ctx.strokeStyle='#ff9a3c';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(peak,h*.2);ctx.bezierCurveTo(peak+w*.1,h*.4,peak-w*.12,h*.55,peak+w*.05,horizon+4);ctx.stroke();
      for(let i=0;i<26;i++){ctx.fillStyle=random()>.5?'#ffd27acc':'#ff7b3ccc';ctx.fillRect(random()*w,random()*horizon,2,2+random()*3);}
    }else if(element===1){
      disc(w*(.25+random()*.5),h*.22,h*.16,'#f6ffff','#bfeaf800');
      for(let band=0;band<5;band++){
        const y=horizon-h*.2+band*h*.1,lift=5+band*2;
        ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(0,y);
        for(let x=0;x<=w;x+=w/12)ctx.quadraticCurveTo(x+w/24,y-lift*(.5+random()),x+w/12,y);
        ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle=['#1b5f8ecc','#1f6f9ecc','#2787b2cc','#36a0c4cc','#5fc0d8cc'][band];ctx.fill();
      }
      for(let i=0;i<22;i++){ctx.fillStyle='#ffffffb0';ctx.fillRect(random()*w,horizon-h*.2+random()*h*.45,3+random()*5,1.5);}
    }else if(element===2){
      for(let i=0;i<4;i++){ctx.fillStyle='#fffbd01f';ctx.beginPath();const x=w*(.1+random()*.8);ctx.moveTo(x,0);ctx.lineTo(x+w*.08,0);ctx.lineTo(x-w*.12,h);ctx.lineTo(x-w*.3,h);ctx.closePath();ctx.fill();}
      ridge(horizon,h*.28,'#1c4030',7);
      for(const side of [0,1]){
        const x=side?w*(.82+random()*.1):w*(.08+random()*.1);
        ctx.fillStyle='#16241b';ctx.fillRect(x-5,h*.3,10,h*.6);
        for(let i=0;i<5;i++)disc(x+(random()-.5)*w*.2,h*(.14+random()*.26),w*.12,'#2f6a3a','#1d4a2cee');
      }
      for(let i=0;i<18;i++){ctx.fillStyle='#e9ffa0aa';ctx.beginPath();ctx.arc(random()*w,random()*h*.8,1.4,0,7);ctx.fill();}
    }else if(element===3){
      disc(w*(.3+random()*.4),h*.3,h*.26,'#fff4fbcc','#fff4fb00');
      for(let i=0;i<5;i++){
        const x=random()*w,y=h*(.12+random()*.5),r=w*(.06+random()*.06);
        for(let k=0;k<4;k++)disc(x+k*r*.8,y+(k%2)*r*.3,r,'#ffffffd0','#ffffff00');
      }
      const x=w*(.15+random()*.6),y=h*.52;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*.22,y);ctx.lineTo(x+w*.13,y+h*.2);ctx.closePath();ctx.fillStyle='#3c2f66';ctx.fill();
      ctx.fillStyle='#8fbf7a';ctx.fillRect(x-2,y-4,w*.22+4,5);
    }else{
      disc(w*(.3+random()*.4),h*.3,h*.22,'#f4e6c4cc','#f4e6c400');
      ridge(horizon,h*.18,'#2b2535',5);
      for(let i=0;i<4;i++){
        const x=w*(.06+i*.26+random()*.06),top=h*(.2+random()*.25);
        ctx.fillStyle='#3d3549';ctx.fillRect(x,top,w*.07,horizon-top+8);
        ctx.fillStyle='#5a4f69';ctx.fillRect(x-3,top-5,w*.07+6,6);ctx.fillRect(x,top,4,horizon-top+8);
      }
    }
    // Ground for the creature to stand on.
    const ground=ctx.createLinearGradient(0,horizon,0,h);
    ground.addColorStop(0,tone[1]+'00');ground.addColorStop(.35,tone[0]+'cc');ground.addColorStop(1,tone[0]);
    ctx.fillStyle=ground;ctx.fillRect(0,horizon,w,h-horizon);
  }
  // The stand an item is shown on, and the circle a spell is cast from.
  function showcase(ctx,w,h,hue,random,spellCast){
    const back=ctx.createRadialGradient(w/2,h*.46,4,w/2,h*.5,w*.8);
    back.addColorStop(0,'hsl('+hue+' 46% '+(spellCast?30:34)+'%)');back.addColorStop(.6,'hsl('+hue+' 44% 14%)');back.addColorStop(1,'#0b0a12');
    ctx.fillStyle=back;ctx.fillRect(0,0,w,h);
    ctx.save();ctx.translate(w/2,h*.48);
    if(spellCast){
      ctx.strokeStyle='hsl('+hue+' 80% 76% / .55)';
      const sides=3+Math.floor(random()*5),turn=random()*Math.PI;
      for(const [r,width] of [[w*.44,2],[w*.4,1],[w*.27,1.5]]){ctx.lineWidth=width;ctx.beginPath();ctx.arc(0,0,r,0,7);ctx.stroke();}
      ctx.lineWidth=1.5;
      for(const offset of [0,Math.PI/sides]){
        ctx.beginPath();
        for(let i=0;i<=sides;i++){const a=turn+offset+i*2*Math.PI/sides;ctx[i?'lineTo':'moveTo'](Math.cos(a)*w*.4,Math.sin(a)*w*.4);}
        ctx.stroke();
      }
      for(let i=0;i<24;i++){const a=i*Math.PI/12;ctx.fillStyle='hsl('+hue+' 90% 84% / .7)';ctx.fillRect(Math.cos(a)*w*.42-1.5,Math.sin(a)*w*.42-1.5,3,3);}
    }else{
      ctx.fillStyle='hsl('+hue+' 70% 80% / .1)';
      for(let i=0;i<9;i++){const a=random()*7,spread=.05+random()*.09;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a-spread)*w,Math.sin(a-spread)*w);ctx.lineTo(Math.cos(a+spread)*w,Math.sin(a+spread)*w);ctx.closePath();ctx.fill();}
    }
    ctx.restore();
    if(!spellCast){
      const floor=ctx.createRadialGradient(w/2,h*.9,2,w/2,h*.9,w*.5);
      floor.addColorStop(0,'#000000a0');floor.addColorStop(1,'#00000000');
      ctx.fillStyle=floor;ctx.beginPath();ctx.ellipse(w/2,h*.9,w*.42,h*.07,0,0,7);ctx.fill();
    }
    for(let i=0;i<26;i++){
      const x=random()*w,y=random()*h,r=.6+random()*1.6;
      ctx.fillStyle='hsl('+(hue+random()*40-20)+' 90% 86% / '+(.3+random()*.5)+')';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    }
  }
  // Draws the picture of a card into the given box of a canvas.
  function paint(ctx,card,key,x,y,w,h,miniature){
    const hash=hashOf(key),random=seeded(hash);
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);
    if(card.kind==='creature'){
      const element=typeof card.element==='number'&&card.element>=0&&card.element<4?card.element:4;
      scenery(ctx,w,h,element,random);
      const scale=h*.86/104,figure=miniature||originalCreatureCanvas(key,card,Math.max(1,Math.round(scale*2)/2));
      const sw=figure.naturalWidth||figure.width,sh=figure.naturalHeight||figure.height;
      const fit=Math.min(w*.83/sw,h*.86/sh),fw=sw*fit,fh=sh*fit,left=(w-fw)/2,top=h*.97-fh;
      ctx.fillStyle='#0000006b';ctx.beginPath();ctx.ellipse(w/2,h*.93,fw*.36,h*.035,0,0,7);ctx.fill();
      ctx.save();ctx.shadowColor=(skies[element]||skies[4])[3];ctx.shadowBlur=18;ctx.drawImage(figure,left,top,fw,fh);ctx.restore();
      ctx.drawImage(figure,left,top,fw,fh);
    }else{
      const name=shapeFor(card,key),hue=hues[name]??(card.kind==='item'?{weapon:8,armor:212,scroll:46}[card.category]??hash%360:hash%360)+(hash>>>9)%24-12;
      showcase(ctx,w,h,hue,random,card.kind==='spell');
      const lean=card.kind==='spell'?(['bolt','meteor','wing','tornado'].includes(name)?0:((hash>>>5)%3-1)*.08):
        (['sword','spear','axe','staff','dagger','mace','hammer','feather','key','claw'].includes(name)?.5+((hash>>>4)%5-2)*.05:((hash>>>4)%5-2)*.04);
      drawShape(ctx,name,w/2,h*.47,Math.min(w,h)*.78,hue,lean);
    }
    const shade=ctx.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#00000038');shade.addColorStop(.18,'#00000000');shade.addColorStop(.82,'#00000000');shade.addColorStop(1,'#0000005c');
    ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  return {paint,shapeFor,hashOf};
})();

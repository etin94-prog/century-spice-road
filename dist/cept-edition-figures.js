// Creature figures drawn for one edition, where that edition's card shows the creature differently from the shared
// figure (Begins' woodblock prints, for one). A summoned creature then stands on the board as its card shows it.
// Files: art/cept-figures/<edition>/<key>.webp, key as cardArtKey() gives it. List a key only together with its file,
// so the game never asks for a missing one (codex-cept-creature-figure-handoff.cjs).
// shared: a redrawn figure for every edition that prints the classic card art (PS2, DC, PS1, 3DS and the classic cards
// of Saga and Revolt), at art/cept-figures/shared/<key>.webp. An edition's own figure wins over it.
const CepterEditionFigures={
  shared:new Set([
    'amazon','ambermosquito','ashura','avenger','baldanders','bandicoot','bandit',
    'banshee','barometz','basaltidol','battlegearalpha','behemoth','berserker','bistair',
    'brassidol','bundlegear','camazotz','catoblepas','charybdis','chonchon','cleric',
    'cockatrice','colossus','conjurer','crustacea','dagon','dancingdoll','darkelf',
    'darkmaster','decoy','domovikha','doppelganger','doubledealer','dragonfly','dragonoid',
    'dragonzombie','drainroper','dryad','dullahan','dwarf','efreet','eidolon',
    'executor','fanatic','fighter','firegiant','flamelord','flameweevil','gascloud',
    'generalguan','ghost','giantcrawler','gianteel','giantslug','giantsnake','giantspider',
    'gladiator','gnome','goblin','golem','greenmold','gremlin','harpy',
    'hellhound','hobgoblin','holyllama','homunculus','hoodlum','hurricane','hydra',
    'jadeidol','juggernaut','kobold','kraken','kungfumonk','larvae','lavaworm',
    'leprechaun','leveler','lilith','lionsmane','lizardman','mage','manes',
    'manticore','marfolk','medusa','megalodon','merfolk','mermecoleo','migoal',
    'minotaur','mothman','mystic','necromancer','nike','ninja','nymph',
    'odradek','oldwillow','ouroboros','pan','pyrallis','pyrodrake','pyromancer',
    'quakebeast','redcap','sabreclaw','salamander','sandman','seamonk','selenear',
    'shadefolk','siren','sonascetic','soulcollector','sphinx','steamgear','tengu',
    'tetramorph','thunderbeak','tigerbeetle','trampleweed','unseenstalker','valkyria','wallofice',
    'wallofstone','wereboar','werewolf','willothewisp','wizard','woodfolk','wraith',
    'wyvern','yowie'
  ]),
  ps2:new Set([]),dc:new Set([]),ps1:new Set([]),'3ds':new Set([]),
  saga:new Set([]),revolt:new Set([]),begins:new Set([
    'abyssalmonarch','aeroacolyte','aerogoetia','algasphere','amabie','amazon','angostura',
    'anubias','apsaras','aquaacolyte','aquagoetia','archbishop','archer','ares',
    'avenger','baal','baldanders','bandit','banshee','barometz','barong',
    'basaltidol','basilisk','battlegearalpha','battlegearbeta','beacontower','beelzebub','behemoth',
    'berserker','bloodypudding','blynx','borgess','brassidol','bundlegear','burnacle',
    'caitsith','camazotz','carbuncle','carbunfly','catoblepas','centaur','cerberus',
    'charon','chimera','chonchon','cleric','clockworkowl','coati','cockatrice',
    'colossus','conjurer','cornfolk','dagon','dancingdoll','darkelf','darkmaster',
    'deathworm','decoy','domovikha','domovoi','doomreaper','doppelganger','dragonzombie',
    'drool','dryad','efreet','elf','executor','fanatic','fate',
    'fay','fighter','firebeak','firegiant','flameacolyte','flamegoetia','flamelord',
    'gargoyle','garuda','gelatinouswall','giantamoeba','giantbat','gianteel','giantnautilus',
    'giantspider','gigantherium','gladiator','gnome','goblin','goldentotem','golem',
    'gooba','goobaqueen','greatfossil','greattusker','greenmold','gremlin','griffon',
    'grimalkin','harpy','healer','hellhound','holyllama','hornedchameleon','hornet',
    'humbaba','hurricane','hydra','jackalope','jadeidol','juggernaut','kelpie',
    'kingtortoise','kingvaran','knight','kobold','kraken','kudzufolk','landurchin',
    'larvae','lavaworm','lavawurm','leprechaun','leveler','leveller','lilith',
    'littlegray','lizardman','lunatichare','madclown','mandrake','manes','manticore',
    'marfolk','mastermonk','mattocktail','medusa','megalodon','merfolk','mermecoleo',
    'migoal','mothman','mudman','myrmecoleo','nightmare','nike','ninja',
    'nue','nymph','odradek','oldwillow','onyx','otohime','paleglobster',
    'pan','pillarofflame','pirate','powdereater','pulgasari','pushpull','pyrallis',
    'pyrodrake','quakebeast','quetzalcoatl','redcap','roadrunner','sage','sakuya',
    'salamander','samurai','sandman','sanguivore','seabonze','shamblingvine','sharazad',
    'skeleton','sonascetic','soulcollector','spectre','sphinx','sprite','statue',
    'steamgear','stormgiant','succubus','swampspawn','taotieh','terraacolyte','terragoetia',
    'tetramorph','thief','tigerbeetle','trampleweed','triton','trojanhorse','troll',
    'tyrannosaurus','undine','valkyria','valkyrie','vampire','vodyanoi','wallofice',
    'wallofstone','wendigo','wereboar','willothewisp','witch','wizard','wolf',
    'wonderwall','woodfolk','wraith','wyvern','yowie','zombie'
  ])
};

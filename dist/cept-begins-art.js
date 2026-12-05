// Begins' own look, after the official screen: bright parchment cards with flat, woodblock-like pictures and
// small dark tiles in a painted garden. The pictures are drawn into art/cept-begins/ (codex-cept-begins-art-handoff.cjs).
// Each entry names only a file that exists, so the game never asks for a missing one; what is not drawn yet
// keeps the shared picture, with the parchment frame and slate tiles drawn in code.
const CepterBeginsArt={
  // Card pictures: art/cept-begins/cards/<key>.webp, key as cardArtKey() gives it.
  cards:new Set(['giantrat','wolf','goblin','fighter','gascloud','kobold','dragonfly','pillarofflame','minotaur','woodfolk','wallofstone','tigerbeetle','dwarf','chainmail','freeze','mace','leatherarmor','longsword','shatter','fly','magicbolt','manna','holyword1','holyword6','gaseousform','ambermosquito','archbishop','baldanders','bandit','borgess','cleric','colossus','decoy','doppelganger','goldentotem','hornedchameleon','littlegray','lunatichare','ninja','samurai','skeleton','statue','steamgear','thief','trojanhorse','tyrannosaurus','werewolf','wonderwall','zombie','bundlegear','ares','baal','caitsith','chimera','conjurer','domovikha','domovoi','dragon','executor','firegiant','flamelord','gladiator','golem','hellhound','manticore','oldwillow','phoenix','salamander','sharazad','sonascetic','willothewisp','algasphere','anubias','behemoth','bloodypudding','charon','dagon','drool','fate','giantamoeba','hydra','kelpie','kingtortoise','kraken','leviathan','lilith','lizardman','madclown','medusa','pirate','seabonze','stormgiant','undine','vodyanoi','wallofice','yeti','angostura','basilisk','blynx','carbuncle']),
  // art/cept-begins/frame.webp: the parchment the card is printed on.
  frame:true,
  // Garden backdrops: art/cept-begins/maps/<map id>.webp.
  maps:new Set(['begins-1','begins-2','begins-3','begins-4','begins-5','begins-6','begins-7','begins-8','begins-9','begins-10','begins-11','begins-12','begins-13','begins-14','begins-15','begins-original-ford','begins-original-ford-morph','begins-original-moontrade','begins-original-hourglass'])
};

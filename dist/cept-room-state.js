// Both room transports publish the same seat-specific view of a match.
const CepterRoomState = (() => {
  function view(engine,game,seat){
    const {replay,...current}=game;
    const state=structuredClone(current);
    if(game.phase==='over'&&replay)state.replay=replay;
    for(const [i,player] of state.players.entries()){
      player.bookCount=player.book.length;
      if(engine.evo&&game.phase==='over'&&i===seat)player.evoRewardBook=(player.template||[]).filter(id=>engine.cards[id]?.evo);
      delete player.book;delete player.template;delete player.recycleTemplate;
      delete player.evoOpeningBook;delete player.explicitOpening;
      if(i===seat)continue;
      delete player.peek;delete player.evoOpeningLimited;
      // Hands lie open on the table, as they do in the original: every cepter may read every hand.
      // Only a card played face down stays unseen. While the defender chooses an item the invader's hand is not shown,
      // so the item already chosen cannot be read from what is missing.
      if(state.phase==='defend'&&i===(state.battle.attackerSeat??state.turn))player.hand=[];
    }
    if(seat!==state.turn)delete state.clairvoyance;
    if(state.phase==='defend'&&seat!==(state.battle.attackerSeat??state.turn))state.battle.atkItem=null;
    return {game:state,choices:engine.actor(game)===seat?engine.choices(game):[]};
  }
  function runAI(engine,game,now=Date.now()){
    let steps=0;
    while(game.phase!=='over'&&engine.isComputer(game,engine.actor(game))){
      if(++steps>2000||!engine.play(game,engine.ai(game),now))throw Error('AI 진행 오류');
    }
    return steps;
  }
  return {view,runAI};
})();
if(typeof module!=='undefined')module.exports=CepterRoomState;

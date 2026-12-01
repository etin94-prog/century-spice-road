import assert from "node:assert/strict";
import { games, counts } from "../dist/salon-core.mjs";
import { start, selectAction, applySeat } from "../dist/salon-room-engine.mjs";
for (const [id, , , , , defaultN] of games) {
  for (const n of counts[id] ?? [defaultN]) {
    const roles = Array.from(
      { length: n - 1 },
      (_, i) => ["친구", "Hard", "Hell"][i],
    );
    const init = () => start(id, roles, () => 0.4927451);
    let host = init(),
      guest = init();
    const history = [];
    while (!host.over && history.length < 9600) {
      const search = {
        ...host,
        players: host.players.map((p) => ({
          level: ["Hard", "Hell"].includes(p.level) ? p.level : "Medium",
        })),
      };
      const action = selectAction(search);
      assert(applySeat(host, action), id);
      assert(applySeat(guest, action), id);
      history.push(action);
      if (history.length === 40) {
        guest = init();
        for (const m of history) assert(applySeat(guest, m));
      }
      assert.deepEqual(guest, host, id);
    }
    assert(host.over, id + " failed to finish");
    assert.equal(host.board.values.length, n);
  }
  console.log(id, "all supported rosters replay identically");
}

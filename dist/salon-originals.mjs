import { newTables } from "./salon-new-data.mjs";
import { seq, sum, shuffle, randomUnit, next, finish, screen, tile, pawn } from "./salon-core.mjs";

const colors = ["◆", "●", "▲", "✦"];
const part = (key, kind, value, tone = 0, options) => ({ ...tile(value, tone), part: { key, kind, ...options } });
const describe = (v) => colors[v] + " " + (v + 1);
const coordinate = (i, side) => String.fromCharCode(65 + i % side) + (1 + Math.floor(i / side));
const adjacent = (i, j, side) =>
  Math.abs(i % side - j % side) + Math.abs(Math.floor(i / side) - Math.floor(j / side)) === 1;
function turn(s, values, max) {
  if (s.round === max && s.p === s.n - 1) finish(s, values(), "마지막 라운드 종료");
  else {
    next(s);
    if (s.p === 0) s.round++;
  }
}

function tiles(s, objective) {
  const side = 4, cells = seq(side * side);
  s.grids ??= seq(s.n).map(() => Array(cells.length).fill(-1));
  s.offer ??= shuffle(seq(40).map((i) => i % 4)).slice(0, s.n + 1);
  function value(grid) {
    if (objective === "rainbow")
      return seq(side).reduce((total, row) => {
        const ranges = [cells.filter(i => Math.floor(i / side) === row), cells.filter(i => i % side === row)];
        return total + sum(ranges.map(range => {
          const a = range.map(i => grid[i]).filter(v => v >= 0);
          return new Set(a).size === a.length ? Math.max(0, 2 * a.length - 2) : 0;
        }));
      }, 0);
    if (objective === "mirror") return sum(cells.filter(i => i % side < side / 2)
      .map(i => grid[i] >= 0 && grid[i] === grid[i + side - 1 - 2 * (i % side)] ? 4 : 0));
    return sum(cells.flatMap(i => cells.filter(j => j > i && adjacent(i, j, side))
      .map(j => grid[i] >= 0 && grid[j] >= 0 &&
        (objective === "groups" ? grid[i] === grid[j] : Math.abs(grid[i] - grid[j]) === 1) ? 2 : 0)));
  }
  const view = screen("공용 타일을 골라 내 격자의 빈 칸에 놓으세요. 10라운드의 배치 점수로 겨룹니다.");
  const grid = s.grids[s.p], before = value(grid);
  view.show("공용 타일", s.offer.map((v, i) =>
    part("offer-" + i, "glaze", describe(v), v, { select: (i + 1) + "번째 · " + describe(v) })), 0, "offers");
  for (const [p, row] of s.grids.entries())
    view.show(pawn(p) + " · " + value(row) + "점", row.map((v, i) =>
      part("cell-" + p + "-" + i, v < 0 ? "well" : "glaze", v < 0 ? coordinate(i, side) : describe(v), v < 0 ? 4 : v)), side, "plot-" + p);
  for (const [offerIndex, color] of s.offer.entries()) {
    for (const i of cells.filter(i => grid[i] === -1)) {
      const after = grid.map((cell,j) => j === i ? color : cell);
      view.act(coordinate(i, side), () => {
        grid[i] = color;
        s.offer.splice(offerIndex, 1);
        if (s.p === s.n - 1) s.offer = shuffle(seq(24).map(j => j % 4)).slice(0, s.n + 1);
        turn(s, () => s.grids.map(value), 10);
      }, 1 + value(after) - before + (objective === "mirror" ? (i % side === 1 || i % side === 2 ? .2 : 0) : 0),
      (offerIndex + 1) + "번째 · " + describe(color), color,
      { type:"glaze", from:"offer-"+offerIndex, to:"cell-"+s.p+"-"+i, seat:s.p, targets:cells.filter(j=>objective==="mirror"?j===i+side-1-2*(i%side):objective==="rainbow"?j!==i&&(j%side===i%side||Math.floor(j/side)===Math.floor(i/side)):adjacent(j,i,side)&&grid[j]>=0).map(j=>"cell-"+s.p+"-"+j),forecast:"배치 점수 "+before+" → "+value(after)+"점" });
    }
  }
  return view;
}

function routes(s, objective) {
  const side = 4, nodes = seq(side * side);
  const edges = nodes.flatMap(i => nodes.filter(j => j > i && adjacent(i, j, side)).map(j => [i, j]));
  s.links ??= Array(edges.length).fill(-1);
  s.fares ??= shuffle(seq(24).map(i => 1 + i % 4));
  const tide=(i,r)=>Math.floor(edges[i][0]/side)===(r-1)%side;
  const fareAt=(i)=>s.fares[i]+(objective==="tolls"&&s.links[i]<0&&tide(i,s.round)?2:0);
  const label = (i) => coordinate(i, side);
  const description = (i) => edges[i].map(label).join("–");
  function value(p, extra = -1) {
    const owned = edges.filter((_, i) => s.links[i] === p || i === extra);
    if (objective === "tolls")
      return sum(s.links.map((owner, i) => owner === p || i === extra ? fareAt(i) : 0));
    const groups = [];
    for (const [a, b] of owned) {
      const joined = groups.filter(group => group.nodes.has(a) || group.nodes.has(b));
      const group = { nodes: new Set([a, b]), size: 1 };
      for (const overlap of joined) {
        for (const node of overlap.nodes) group.nodes.add(node);
        group.size += overlap.size;
        groups.splice(groups.indexOf(overlap), 1);
      }
      groups.push(group);
    }
    if (objective === "loops") return owned.length + sum(groups.map(g => Math.max(0, g.size - g.nodes.size + 1) * 6));
    if (objective === "stations") return owned.length + sum(groups.map(g =>
      [[0, 15], [3, 12], [5, 10], [6, 9]].filter(([a, b]) => g.nodes.has(a) && g.nodes.has(b)).length * 5));
    return owned.length + Math.max(0, ...groups.map(g => g.size)) * 2;
  }
  // Stations: grow one network out from the station points rather than scatter single segments.
  const reach = (p, i) =>
    (edges.some(([a, b], j) => s.links[j] === p && [a, b].some((n) => edges[i].includes(n))) ? 0.6 : 0) +
    ([0, 3, 5, 6, 9, 10, 12, 15].some((n) => edges[i].includes(n)) ? 0.4 : 0);
  const view = screen("공용 지도의 빈 구간 하나를 차지하세요. 6라운드 뒤 점수를 비교합니다.");
  const points = nodes.map(i => part("station-"+i, "station", label(i), 4, {
    x:2*(i%side)+1, y:2*Math.floor(i/side)+1, bonus:objective==="stations"&&[0,3,5,6,9,10,12,15].includes(i),
  }));
  const links = edges.map(([a,b], i) => {
    const owner = s.links[i], fare = objective === "tolls" ? fareAt(i) : 0;
    const name = description(i) + (fare ? " · " + fare + "점" : "");
    return part("rail-"+i, "rail", owner < 0 ? name : name + " · " + pawn(owner), owner < 0 ? 4 : owner, {
      x:a%side+b%side+1, y:Math.floor(a/side)+Math.floor(b/side)+1,
      axis:b-a===1 ? "horizontal" : "vertical", owner, fare, move:owner < 0 ? name : null,
    });
  });
  view.show(objective === "tolls" ? "밀물 "+((s.round-1)%4+1)+"행 출발 +2점"+(s.round<6?" · 다음 "+(s.round%4+1)+"행":"") : "전체 노선", [...points, ...links], 0, "routes");
  view.show("점수", seq(s.n).map(p => tile(pawn(p) + " " + value(p), p)));
  s.links.forEach((p, i) => {
    if (p >= 0) return;
    const me = s.p;
    view.act(description(i) + (objective === "tolls" ? " · " + fareAt(i) + "점" : ""), () => {
      if(objective==="tolls")s.fares[i]=fareAt(i);
      s.links[i] = me;
      turn(s, () => seq(s.n).map(p => value(p)), 6);
    }, value(me, i) - value(me) + (objective === "stations" ? reach(me, i) : 0), "구간 점유", i % 4, { type:"rail", to:"rail-"+i, seat:me, targets:edges[i].map(n=>"station-"+n), forecast:"노선 점수 "+value(me)+" → "+value(me,i)+"점" });
  });
  return view;
}

function market(s, objective) {
  s.stores ??= seq(s.n).map(() => [1, 1, 1, 1]);
  s.contracts ??= seq(s.n).map(() => [0, 0, 0, 0]);
  s.sales ??= seq(s.n).map(() => 0);
  s.orders ??= seq(4).map((c) => [2, (c + 1) % 4]);
  const store = s.stores[s.p];
  const value = (p) => {
    const sales = s.sales[p], contracts = s.contracts[p];
    if (objective === "diversity") return sales + 2 * contracts.filter(n => n > 0).length;
    if (objective === "specialty") return sales + Math.max(...contracts) ** 2;
    return sales + (objective === "stock" ? Math.min(...s.stores[p]) * 3 : 0);
  };
  const view = screen("재료 수집·교환·납품 중 하나를 하세요. 10라운드 뒤 점수를 냅니다.");
  view.show("현재 주문", s.orders.map(([n, extra], c) =>
    part("contract-"+c, "contract", n + colors[c] + " + 1" + colors[extra] +
      (objective === "daily" && c === s.round % 4 ? " · 특선" : ""), c,
      { mark:colors[c], index:c, need:n, extra, points:n+2+(objective==="daily"&&c===s.round%4?4:0) })), 0, "orders");
  view.show("공용 재료", colors.map((mark,c) => part("supply-"+c,"goods",mark,c,{mark,count:null})), 0, "supply");
  s.stores.forEach((stock, p) => view.show(pawn(p) + " · " + value(p) + "점", stock.map((n, c) =>
    part("stock-"+p+"-"+c, "goods", colors[c]+n, c, {mark:colors[c],count:n})), 0, "wallet-"+p));
  const me = s.p;
  const end = () => turn(s, () => seq(s.n).map(value), 10);
  for (const c of seq(4)) {
    const [n, extra] = s.orders[c];
    const points = n + 2 + (objective === "daily" && c === s.round % 4 ? 4 : 0);
    if (store[c] >= n && store[extra] > 0) view.act(describe(c) + " · " + points + "점", () => {
      store[c] -= n;
      store[extra]--;
      s.sales[me] += points;
      s.contracts[me][c]++;
      s.orders[c] = [2 + Math.floor(randomUnit() * 2), (c + 1 + Math.floor(randomUnit() * 3)) % 4];
      end();
    }, points + (objective === "specialty" ? 2 * s.contracts[me][c] : 0), "납품", c, {type:"contract",from:"stock-"+me+"-"+c,to:"contract-"+c,seat:me, forecast:"납품 후 "+colors[c]+(store[c]-n)+" · "+colors[extra]+(store[extra]-1)});
    if (store[c] <= 4) view.act(describe(c) + " ×2", () => {
      store[c] += 2;
      end();
    }, 1 + (store[c] < n ? 1 : 0), "수집", c, {type:"goods",from:"supply-"+c,to:"stock-"+me+"-"+c,seat:me, forecast:"수집 후 "+colors[c]+(store[c]+2)+" · 부족 "+colors[c]+Math.max(0,n-store[c]-2)+" "+colors[extra]+Math.max(0,1-store[extra])});
    for (const source of seq(4)) {
      if (source === c || store[source] < 2 || store[c] >= 6) continue;
      view.act(colors[source] + " 2 → " + colors[c] + " 1", () => {
        store[source] -= 2;
        store[c]++;
        end();
      }, store[source] - store[c] - 2, "교환", c, {type:"goods",from:"stock-"+me+"-"+source,to:"stock-"+me+"-"+c,seat:me, forecast:"교환 후 "+colors[source]+(store[source]-2)+" · "+colors[c]+(store[c]+1)+" · 부족 "+colors[c]+Math.max(0,n-store[c]-1)+" "+colors[extra]+Math.max(0,1-store[extra]+(extra===source?2:0))});
    }
  }
  if (!view.moves.length) view.act("준비", () => { store[s.round % 4]--; end(); }, 1, "정리");
  return view;
}

function dice(s, objective) {
  s.banked ??= seq(s.n).map(() => 0);
  s.chosen ??= [];
  const current = sum(s.chosen);
  const awardFor = (values) => {
    const current=sum(values);
    if (objective === "exact") return current === 12 ? current + 9 : current > 12 ? Math.max(0, 14 - current) : current;
    if (objective === "variety") return current + new Set(values).size ** 2;
    if (objective === "chain") return current + values.length * (values.length - 1);
    return current + values.filter(n => n <= 3).length * 3;
  };
  const award = ()=>awardFor(s.chosen);
  const view = screen("주사위 두 개 중 하나를 골라 누적하세요. 위험 눈이 겹치기 전에 확보하세요.");
  view.prompt += " 현재 확보 가능 "+(s.chosen.length?award():0)+"점 · "+(5-s.chosen.length)+"개 더 모으면 자동 확보";
  view.show("점수", s.banked.map((n, p) => tile(pawn(p) + " · " + n, p)));
  view.show("누적 · 확보 시 " + award() + "점", Array.from({length:5}, (_, i) =>
    part("banked-die-"+i, s.chosen[i] ? "die" : "well", s.chosen[i] ?? "·", i % 4, {face:s.chosen[i],stage:i})), 0, "banked-dice");
  view.show("주사위", (s.roll || s.lastRoll || [0,0]).map((n,i) =>
    part("roll-"+i, n ? "die" : "well", n || "·", i, {face:n || null})), 0, "dice-tray");
  const end = (points) => {
    s.banked[s.p] += points;
    s.chosen = [];
    s.roll = null;
    turn(s, () => s.banked, 5);
  };
  if (s.roll) {
    for (const n of new Set(s.roll)) view.act(n + " 선택", () => {
      s.chosen.push(n);
      s.roll = null;
      if (s.chosen.length === 5) end(award());
    }, objective === "exact" ? 12 - Math.abs(current + n - 12) : objective === "safe" ? n + (n <= 3 ? 3 : 0) : n,
    "주사위 선택", n % 4, {type:"die",from:"roll-"+s.roll.indexOf(n),to:"banked-die-"+s.chosen.length,seat:s.p,forecast:"확보 가치 "+award()+" → "+awardFor([...s.chosen,n])+"점 · "+(4-s.chosen.length)+"칸 남음"});
  } else {
    view.act("주사위 굴리기", () => {
      const roll = seq(2).map(() => 1 + Math.floor(randomUnit() * 6));
      s.lastRoll = roll;
      if (roll[0] === roll[1] && s.chosen.length) end(0);
      else s.roll = roll;
    }, 8, "진행", 0, {type:"roll",targets:["roll-0","roll-1"],seat:s.p});
    if (s.chosen.length) view.act(award() + "점 확보", () => end(award()),
      award() * .7 + s.chosen.length, "확보", 0, {type:"bank",to:"seat-"+s.p,seat:s.p});
  }
  return view;
}

function contest(s, objective) {
  s.wallets ??= seq(s.n).map(() => 14);
  s.prizes ??= seq(s.n).map(() => []);
  s.bids ??= Array(s.n).fill(null);
  s.lot ??= 4 + Math.floor(randomUnit() * 5);
  const target = 2 + s.round % 5;
  const me = s.p;
  const value = (p) => sum(s.prizes[p].map(q => q.points)) +
    (objective === "auction" ? Math.floor(s.wallets[p] / 2) + new Set(s.prizes[p].map(q => q.color)).size : 0);
  const view = screen("모두 숫자를 비공개로 제출하면 한꺼번에 공개합니다. 6라운드 동안 겨룹니다.");
  view.show("이번 보상", [part("lot", "contract", s.lot + "점" +
    (objective === "forecast" ? " · 풍향 " + target : ""), s.round % 4, {index:s.round,mark:"◆"})], 0, "lot");
  view.show("현재 점수", seq(s.n).map(p => tile(pawn(p) + " " + value(p) + "점" + (s.bids[p] != null ? " · 제출" : ""), p)));
  view.show("제출 카드", s.bids.map((bid,p) =>
    part("bid-"+p, bid == null ? "well" : "card-back", pawn(p), p)), 0, "bids");
  if (s.lastBids) view.show("지난 라운드 공개", s.lastBids.map((n, p) =>
    part("reveal-"+p, "card-face", pawn(p) + " · " + n, p, { count:n })), 0, "reveal");
  const choices = objective === "auction" ? seq(Math.min(8, s.wallets[me]) + 1) : seq(7, 1);
  // Sealed bids are kept flat so a seat's bid varies, as an always-the-same bid is easily read.
  // Equal-distance bids cancel. Choose among nearby numbers without seeing sealed bids.
  for (const bid of choices) view.act(bid + " 제출", () => {
    s.bids[me] = bid;
    if (me !== s.n - 1) { next(s); return; }
    const strength = (n) => objective === "forecast" ? -Math.abs(target - n) : n;
    const ranking = [...new Set(s.bids.map(strength))].sort((a, b) => b - a);
    const top = objective==="forecast" ? ranking.find(v=>s.bids.filter(x=>strength(x)===v).length===1) : ranking[objective === "second" ? 1 : 0];
    const winners = seq(s.n).filter(p => strength(s.bids[p]) === top);
    if (winners.length === 1) {
      const winner = winners[0];
      if (objective === "auction") s.wallets[winner] -= s.bids[winner];
      s.prizes[winner].push({ points: s.lot, color: s.round % 4 });
    }
    s.lastBids = [...s.bids];
    s.bids.fill(null);
    s.lot = 4 + Math.floor(randomUnit() * 5);
    turn(s, () => seq(s.n).map(value), 6);
  }, objective === "forecast" ? 7 - Math.abs(bid - target) + 3*randomUnit() :
    0.4 * (objective === "second" ? 7 - Math.abs(bid - 4) : 7 - Math.abs(bid - Math.round(s.lot / 2))), "비공개 제출", bid % 4, {type:me===s.n-1?"reveal":"card-back",to:"bid-"+me,seat:me, forecast:"현재 보상 "+s.lot+"점 · "+(objective==="forecast"?"풍향 차이 "+Math.abs(bid-target)+" · 같은 차이는 제외":objective==="second"?"두 번째 높은 값의 단독 입찰이 승리":"제출 "+bid+" · 전원 제출 후 공개")});
  return view;
}

const formats = { tiles, routes, market, dice, contest };
export const originalEngines = Object.fromEntries(newTables.map(([id, , , , , , format, objective]) =>
  [id, (state) => formats[format](state, objective)]));
export const secretOriginals = new Set(newTables.filter(entry => entry[6] === "contest").map(entry => entry[0]));

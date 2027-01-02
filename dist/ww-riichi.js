import { decorateTile } from './ww-tile-art.js';
import { register, range, seats, element } from './ww-core.js';
import { Mahjong, MahjongAI } from './ww-mahjong-engine.js';
import { wwTv } from './ww-tv.mjs?v=6';
const zNames = ['', '東', '南', '西', '北', '白', '發', '中'];
const winds = ['동', '남', '서', '북'];
function tile(p) {
  return p[0] === 'z'
    ? zNames[p[1]]
    : (p[1] === '0' ? '赤5' : p[1]) + ({ m: '萬', s: '索', p: '筒' }[p[0]] || '');
}
// A meld string such as "p555=" or "m1-23" as tile codes.
function meldTiles(m) {
  const s = m[0];
  return [...m.slice(1).replace(/[^0-9]/g, '')].map((d) => s + d);
}
// A shoupai string such as "m123p406z11m5*,s555=" as concealed tile codes plus melds.
// The engine appends the drawn (winning) tile last, so it is the last concealed code.
function parseHand(str) {
  const [conc = '', ...melds] = String(str || '').split(',');
  const tiles = [];
  let suit = '';
  for (const ch of conc) {
    if (/[mpsz]/.test(ch)) suit = ch;
    else if (/\d/.test(ch) && suit) tiles.push(suit + ch);
  }
  return { tiles, melds: melds.filter(Boolean) };
}
// Yaku and draw names in Korean for display; the engine's names stay the keys.
const koNames = {
  立直: '리치', ダブル立直: '더블 리치', 一発: '일발', 海底摸月: '해저로월', 河底撈魚: '하저로어',
  嶺上開花: '영상개화', 槍槓: '창깡', 天和: '천화', 地和: '지화', 門前清自摸和: '멘젠쯔모',
  場風: '장풍', 自風: '자풍', 翻牌: '역패', 東: '동', 南: '남', 西: '서', 北: '북', 白: '백', 發: '발', 中: '중',
  平和: '핑후', 断幺九: '탕야오', 一盃口: '이페코', 三色同順: '삼색동순', 一気通貫: '일기통관',
  混全帯幺九: '찬타', 七対子: '치또이츠', 対々和: '또이또이', 三暗刻: '산안커', 三槓子: '산깡쯔',
  三色同刻: '삼색동각', 混老頭: '혼노두', 小三元: '소삼원', 混一色: '혼일색', 純全帯幺九: '준찬타',
  二盃口: '량페코', 清一色: '청일색', 国士無双十三面: '국사무쌍 13면', 国士無双: '국사무쌍',
  四暗刻単騎: '스안커 단기', 四暗刻: '스안커', 大三元: '대삼원', 大四喜: '대사희', 小四喜: '소사희',
  字一色: '자일색', 緑一色: '녹일색', 清老頭: '청노두', 四槓子: '스깡쯔', 純正九蓮宝燈: '순정구련보등',
  九蓮宝燈: '구련보등', ドラ: '도라', 赤ドラ: '적도라', 裏ドラ: '뒷도라', 流し満貫: '유국만관',
  荒牌平局: '황패유국', 九種九牌: '구종구패', 三家和: '삼가화', 四家立直: '사가리치', 四風連打: '사풍연타',
  四開槓: '사개깡',
};
const ko = (name) =>
  String(name)
    .trim()
    .split(/\s+/)
    .map((w) => koNames[w] || w)
    .join(' ');
// A thin riichi stick dropped on the table: a light wooden rattle.
if (typeof cardAudio !== 'undefined')
  cardAudio.define?.('riichiStick', {
    gain: 1,
    layers: [
      { src: 'noise', cut: 3800, dur: 0.012, gain: 0.14, rep: 3, gap: 0.055, gapMul: 0.7, fall: 0.55 },
      { f: 1900, dur: 0.035, gain: 0.1, rep: 3, gap: 0.055, gapMul: 0.7, fall: 0.55 },
    ],
  });
const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n);
// Small preferences kept on this device: 동풍전 or 반장전, and the danger marks per difficulty.
const prefs = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  },
};
const modes = { east: { name: '동풍전', rounds: 1 }, south: { name: '반장전', rounds: 2 } };
// A tile code with red fives read as fives: 'm0' -> 'm5'.
const plain = (p) => p[0] + (+p[1] || 5);
// Safe against a discard set: the tile itself was thrown (현물), or both tiles three away on its
// suji were (스지; the ends need only the one inside).
function suji(code, safe) {
  if (code[0] === 'z') return false;
  const n = +code[1],
    has = (k) => safe.has(code[0] + k);
  return n <= 3 ? has(n + 3) : n >= 7 ? has(n - 3) : has(n - 3) && has(n + 3);
}
register(
  20,
  '동풍전(4국)이나 반장전(8국)을 AI 세 명과 진행합니다(첫 버림 전 손패 위 키로 고름). 패를 눌러 버리고, 가능한 차례에 리치·치·퐁·깡·론·쯔모를 선택하세요. 연장과 점수는 리치 마작 규칙을 따릅니다. 버림패를 길게 누르면 크게 보입니다.',
  (ui) => {
    let choices = [],
      message = '패를 섞는 중',
      human;
    // Display only: which seat discarded last, whether riichi is armed, the last hand's result.
    // start: points by player id when the hand ended (for the +/- chips); final: the
    // closing totals from the engine's result, which the seats show once the game is over.
    let lastDiscard = -1,
      riichiArmed = false,
      // The hand tile lifted by a first tap on a narrow hand (its code, _ for the drawn tile).
      lifted = null,
      outcome = null,
      start = null,
      final = null,
      rank = null;
    // mode: 동풍전 or 반장전; acted: I have answered the engine at least once in this game.
    // Assists by difficulty: easy shows the shanten count, tenpai discards and danger marks;
    // normal the shanten count; hard only waits and furiten. Danger marks are a switch.
    let mode = prefs.get('ww-riichi-mode-v1', 'east') === 'south' ? 'south' : 'east',
      acted = false,
      danger = prefs.get('ww-riichi-danger-v1:' + ui.level, ui.level === 'easy'),
      engine,
      // The last position at which the engine waited for me (see snapshot), or null.
      snap = null;
    // TV mode (ww-tv.mjs): the first seats are phones, the rest computers. A phone's question waits in
    // line while another phone answers (several seats may be asked about one discard).
    const tv = wwTv.active(20);
    let humans = [],
      pending = [],
      phones = 0,
      names = [];
    const nameOf = (id) => (tv ? (id < phones ? names[id] : 'AI ' + (id - phones + 1)) : seats[id]);
    const me = () => human._menfeng,
      // Where a seat sits relative to me: 1 right, 2 across, 3 left; others are heard from there.
      rel = (l) => (4 + l - me()) % 4,
      pan = (l) => [0, 0.45, 0, -0.45][rel(l)];
    // After a paint: the newest river tile settles, a new meld pops in.
    function settle(l, meld) {
      ui.fx(ui.board.querySelector('.mj-river .latest'), 'land');
      if (meld) ui.fx(ui.board.querySelector('.mj-seat.seat-' + places[rel(l)] + ' .mj-melds .mj-meld:last-child'), 'pop');
    }
    function ask(player, opts, text) {
      if (tv) return tvAsk(player, opts, text);
      choices = opts;
      message = text;
      riichiArmed = false;
      // The table as it stands while it waits for me: what a reload resumes.
      try {
        snap = snapshot();
      } catch (e) {
        console.error(e);
        snap = null;
      }
      if (!ui.signal.aborted) ui.paint();
      // A discard leaves the table unchanged until the engine answers, so the core reads it as a
      // pick and never writes the save itself: write it here, once I have played.
      if (acted && !ui.signal.aborted) ui.save();
    }
    class Computer extends MahjongAI {
      select_dapai(info) {
        const errorRate={easy:.55,normal:.14,hard:.025,hell:0}[ui.level]??.14;
        const legal=this.get_dapai(this.shoupai);
        if(legal.length>1&&Math.random()<errorRate)return legal[Math.floor(Math.random()*legal.length)];
        return super.select_dapai(info);
      }
    }
    class Human extends MahjongAI {
      // A game replaced by a new one (동풍전 ↔ 반장전) may still deliver a message: ignore it.
      action(msg, callback) {
        if (this === human || humans.includes(this)) super.action(msg, callback);
      }
      discardOptions() {
        const opts = [];
        for (const p of this.get_dapai(this.shoupai)) {
          opts.push([tile(p), { dapai: p }]);
          if (this.allow_lizhi(this.shoupai, p)) opts.push(['리치 ' + tile(p), { dapai: p + '*' }]);
        }
        return opts;
      }
      action_zimo(data, gang) {
        if (data.l !== this._menfeng) return this._callback();
        const opts = this.discardOptions();
        if (this.select_hule(null, gang)) opts.unshift(['쯔모', { hule: '-' }]);
        for (const m of this.get_gang_mianzi(this.shoupai) || [])
          opts.push(['깡 ' + m, { gang: m }]);
        if (this.allow_pingju(this.shoupai)) opts.push(['구종구패', { daopai: '-' }]);
        // My draw: one light tick as the tile stands up.
        ui.sfx('tick', { gain: 0.5, pitch: 4 });
        ask(this, opts, '내 차례 · 버릴 패를 누르세요');
        // Highlight the face without shrinking the tap target on the draw frame.
        ui.board.querySelector('.mj-hand .drawn')?.classList.add('fresh-draw');
      }
      action_dapai(data) {
        // Every discard redraws the table so the rivers stay current between my turns.
        this.heard = data;
        lastDiscard = data.l;
        if (!ui.signal.aborted && !choices.length) ui.paint();
        settle(data.l);
        if (data.l === this._menfeng) return super.action_dapai(data);
        // Others' discards: the same clack, softer and from their side of the table. A riichi
        // declaration drops its stick with a darker accent.
        ui.sfx('clack', { gain: 0.55, pan: pan(data.l), pitch: rel(data.l) - 2 });
        if (data.p.includes('*')) {
          ui.sfx('riichiStick', { delay: 0.1, pan: pan(data.l) });
          ui.sfx('bell', { delay: 0.18, pitch: -7, gain: 0.6 });
          ui.fx(ui.board.querySelector('.mj-seat.seat-' + places[rel(data.l)]), 'glow', { color: '#ff7a5c' });
        }
        const d = ['', '+', '=', '-'][(4 + data.l - this._menfeng) % 4],
          p = data.p.slice(0, 2) + d,
          opts = [];
        if (this.select_hule(data)) opts.push(['론', { hule: '-' }]);
        for (const [fn, label] of [
          ['get_peng_mianzi', '퐁'],
          ['get_chi_mianzi', '치'],
          ['get_gang_mianzi', '깡'],
        ])
          for (const m of this[fn](this.shoupai, p) || [])
            opts.push([label + ' ' + m, { fulou: m }]);
        if (!opts.length) return this._callback(this.select_daopai() ? { daopai: '-' } : undefined);
        opts.push(['넘기기', {}]);
        const calls = [...new Set(opts.slice(0, -1).map(([label]) => label.split(' ')[0]))].join('·');
        // A call on offer: a soft ping, brighter and doubled when 론 is possible.
        const ron = opts[0][0] === '론';
        if (ron) ui.seq('bell', 2, { step: 0.09, rise: 5, delay: 0.12, gain: 0.8 });
        else ui.sfx('turn', { delay: 0.12 });
        ui.buzz(ron ? 'heavy' : 'tap');
        ask(this, opts, nameOf(this.model.player_id[data.l]) + '의 ' + tile(p) + ' — ' + calls + ' 할까요? (넘기기 가능)');
        ui.fx(ui.board.querySelector('.mj-river .latest'), 'glow');
      }
      action_fulou(data) {
        if (data.l !== this._menfeng) {
          // An opponent's pon/chi/kan: the call stinger from their side, the meld pops in.
          ui.seq('clack', 2, { step: 0.06, rise: 2, gain: 0.7, pan: pan(data.l) });
          ui.sfx('thock', { delay: 0.14, gain: 0.55, pan: pan(data.l) });
          if (!ui.signal.aborted && !choices.length) ui.paint();
          settle(data.l, true);
        }
        if (data.l !== this._menfeng || /^[mpsz]\d{4}/.test(data.m)) return this._callback();
        ask(this, this.discardOptions(), '내 차례 · 버릴 패를 누르세요');
      }
      action_gang(data) {
        if (data.l !== this._menfeng && this.select_hule(data, true))
          ask(
            this,
            [
              ['론', { hule: '-' }],
              ['넘기기', {}],
            ],
            '창깡 — 론 할까요? (넘기기 가능)',
          );
        else this._callback();
      }
      action_qipai(data) {
        // A new hand: the last hand's result and score chips leave the table.
        outcome = null;
        start = null;
        lastDiscard = -1;
        // The tile wash, then the dice.
        ui.seq('clack', 8, { step: 0.045, fall: 0.92, gain: 0.55 });
        ui.sfx('die', { delay: 0.45, gain: 0.7 });
        this._callback();
      }
      action_hule(data) {
        const m = this.model,
          who = nameOf(m.player_id[data.l]) ?? '',
          hand = parseHand(data.shoupai);
        if (!start) start = m.defen.slice();
        const han = (data.hupai || []).reduce((a, h) => a + (h.fanshu > 0 ? h.fanshu : 0), 0);
        outcome = {
          winner: data.l,
          title: who + ' ' + (data.baojia == null ? '쯔모' : '론'),
          from: data.baojia == null ? '' : nameOf(m.player_id[data.baojia]) + '에게서',
          points: data.defen,
          size: data.damanguan ? '역만' : (han ? han + '판' : '') + (data.fu ? ' ' + data.fu + '부' : ''),
          yaku: (data.hupai || []).map((h) => ko(h.name) + (h.fanshu > 0 ? ' ' + h.fanshu : ' 역만')),
          win: hand.tiles.pop(),
          tiles: hand.tiles,
          melds: hand.melds,
        };
        // The tiles slam open; my win gets a fanfare that grows with the hand, dealing in a fall.
        const mine = data.l === this._menfeng,
          dealtIn = data.baojia === this._menfeng,
          size = data.damanguan ? 8 : Math.min(8, Math.max(2, han));
        ui.seq('clack', 3, { step: 0.035, gain: mine ? 1.1 : 0.75, pan: mine ? 0 : pan(data.l) });
        if (mine) ui.seq('spark', size, { step: 0.07, rise: 2, delay: 0.18 });
        else if (dealtIn) ui.sfx('miss', { delay: 0.2 });
        else ui.sfx('chime', { delay: 0.18, gain: 0.6 });
        ui.sfx('coins', { delay: 0.3 + size * 0.07, gain: 0.8 });
        ui.buzz(mine ? 'win' : dealtIn ? 'lose' : null);
        ask(this, [['계속', {}]], who + ' 화료 · ' + data.defen + '점');
        reveal();
      }
      action_pingju(data) {
        if (!start) start = this.model.defen.slice();
        outcome = { title: '유국', yaku: data?.name ? [ko(data.name)] : [], size: '', points: 0 };
        ui.sfx('buzzer', { gain: 0.55 });
        ask(this, [['계속', {}]], '유국 · ' + (data?.name ? ko(data.name) : '패가 다 떨어졌어요'));
        reveal();
      }
    }
    // The result panel opens and the winning hand turns up tile by tile, the winning tile last.
    function reveal() {
      ui.fx(ui.board.querySelector('.mj-outcome'), 'reveal');
      const tiles = [...ui.board.querySelectorAll('.mj-win-hand .win-tile')];
      tiles.forEach((t, k) => ui.fx(t, 'pop', { delay: 60 + k * 18 }));
      ui.fx(ui.board.querySelector('.mj-win-hand .winning'), 'glow', { delay: 80 + tiles.length * 18 });
      ui.fx(ui.board.querySelectorAll('.mj-delta'), 'bump', { delay: 200 });
    }
    // The rank of every finished game, by difficulty and length, for the average.
    function tally(place, points) {
      const key = 'ww-riichi-ranks-v1:' + ui.level + ':' + mode,
        h = prefs.get(key, null) || { n: 0, sum: 0, dist: [0, 0, 0, 0] };
      h.n++;
      h.sum += place;
      h.dist[place - 1]++;
      prefs.set(key, h);
      const avg = h.sum / h.n,
        name = modes[mode].name;
      ui.record(name + ' 평균 순위', Math.round(avg * 100) / 100, { better: 'low', text: avg.toFixed(2) + '위 · ' + h.n + '판' });
      ui.record(name + ' 최고 점수', points, { text: points + '점' });
      return avg;
    }
    function boot() {
      reset();
      const game = table();
      queueMicrotask(() => {
        if (!ui.signal.aborted && game === engine) game.kaiju(0);
      });
    }
    function reset() {
      engine?.stop();
      choices = [];
      message = '패를 섞는 중';
      lastDiscard = -1;
      riichiArmed = false;
      outcome = start = final = rank = null;
      acted = false;
      snap = null;
      pending = [];
    }
    // A new engine with me and three computers at the table, for the chosen length.
    function table() {
      humans = tv ? range(phones).map(() => new Human()) : [];
      human = tv ? humans[0] : new Human();
      const game = (engine = new Mahjong.Game(
        tv ? [...humans, ...range(4 - phones).map(() => new Computer())] : [human, ...range(3).map(() => new Computer())],
        (result) => {
          if (ui.signal.aborted || game !== engine) return;
          // The seats show the closing totals, the same numbers the result line reports.
          final = result.defen.slice();
          rank = result.rank.slice();
          choices = [];
          ui.paint();
          if (tv) {
            pending = [];
            const order = range(4).sort((a, b) => rank[a] - rank[b]);
            ui.finish(order.map((id) => rank[id] + '위 ' + nameOf(id) + ' ' + final[id]).join(' · '), 'draw');
            wwTv.changed();
            return;
          }
          // The end jingle and colour by rank: first wins, last loses, the middle places are a draw.
          const place = result.rank[0],
            avg = tally(place, result.defen[0]);
          ui.finish(
            '내 순위 ' + place + '위 · ' + result.defen[0] + '점 · 평균 ' + avg.toFixed(1) + '위',
            place === 1 ? 'win' : place === 4 ? 'loss' : 'draw',
          );
        },
        Mahjong.rule({ 場数: modes[mode].rounds }),
      ));
      game.speed = 1;
      return game;
    }
    // Resume after reload. The engine's own state is kept whole (the wall in its order, every
    // hand, river and score, the riichi, ippatsu and first-turn flags, the dora), with this
    // hand's log. On resume the players' views (mine and each AI's tile count) are rebuilt by
    // handing them the hand's messages again, each seeing only what it saw at the table; the
    // message the engine was waiting on is then sent again, so the AI decide afresh and I am
    // asked the same question.
    const internals = ['_status', '_max_jushu', '_diyizimo', '_fengpai', '_dapai', '_gang', '_lizhi', '_yifa', '_n_gang', '_neng_rong', '_hule', '_hule_option', '_no_game', '_lianzhuang', '_changbang', '_fenpei'],
      waits = ['zimo', 'dapai', 'fulou', 'gang', 'gangzimo', 'hule', 'pingju'],
      copy = (v) => JSON.parse(JSON.stringify(v ?? null));
    function snapshot() {
      const g = engine,
        m = g._model,
        log = g._paipu?.log?.at(-1);
      if (!m.shan || !log?.length || !waits.includes(g._status)) return null;
      return copy({
        mode,
        acted,
        start,
        model: {
          qijia: m.qijia, zhuangfeng: m.zhuangfeng, jushu: m.jushu, changbang: m.changbang, lizhibang: m.lizhibang,
          defen: m.defen, player_id: m.player_id, lunban: m.lunban,
        },
        shan: { pai: m.shan._pai, baopai: m.shan._baopai, fubaopai: m.shan._fubaopai, weikaigang: m.shan._weikaigang, closed: m.shan._closed },
        shoupai: m.shoupai.map((sp) => ({ bingpai: sp._bingpai, fulou: sp._fulou, zimo: sp._zimo, lizhi: sp._lizhi })),
        he: m.he.map((h) => ({ pai: h._pai, find: h._find })),
        game: Object.fromEntries(internals.map((k) => [k, g[k] ?? null])),
        paipu: { title: g._paipu.title, player: g._paipu.player, qijia: g._paipu.qijia, defen: g._paipu.defen },
        log,
      });
    }
    // What seat l was told of a logged event: others' hands and draws stay hidden.
    function told(event, l) {
      const msg = copy(event);
      if (msg.qipai) msg.qipai.shoupai = msg.qipai.shoupai.map((sp, i) => (i === l ? sp : ''));
      for (const key of ['zimo', 'gangzimo']) if (msg[key] && msg[key].l !== l) msg[key].p = '';
      return msg;
    }
    function resume(s) {
      const four = (a) => Array.isArray(a) && a.length === 4,
        tiles = (a) => Array.isArray(a) && a.every((p) => typeof p === 'string'),
        m = s?.model;
      // Check the whole shape before anything at the table changes.
      if (!modes[s?.mode] || !m || !four(m.defen) || !four(m.player_id) || !(m.lunban >= -1 && m.lunban < 4)) throw Error('saved table is broken');
      if (!s.shan || !tiles(s.shan.pai) || s.shan.pai.length < 14 || !tiles(s.shan.baopai)) throw Error('saved wall is broken');
      if (!four(s.shoupai) || !s.shoupai.every((sp) => sp && sp.bingpai && ['m', 'p', 's', 'z'].every((k) => Array.isArray(sp.bingpai[k])) && Array.isArray(sp.fulou)))
        throw Error('saved hands are broken');
      if (!four(s.he) || !s.he.every((h) => h && tiles(h.pai) && h.find && typeof h.find === 'object')) throw Error('saved rivers are broken');
      if (!s.game || !waits.includes(s.game._status) || !Array.isArray(s.log) || !s.log[0]?.qipai || !s.paipu) throw Error('saved hand log is broken');
      const last = s.log.findLastIndex((e) => !e.kaigang);
      if (last < 1 || !s.log[last][s.game._status]) throw Error('saved hand log does not match');
      reset();
      mode = s.mode;
      acted = !!s.acted;
      start = four(s.start) ? s.start.slice() : null;
      const game = table(),
        model = game._model;
      Object.assign(model, copy(m));
      const shan = new Mahjong.Shan(game._rule);
      Object.assign(shan, { _pai: s.shan.pai.slice(), _baopai: s.shan.baopai.slice(), _fubaopai: s.shan.fubaopai ? s.shan.fubaopai.slice() : null, _weikaigang: !!s.shan.weikaigang, _closed: !!s.shan.closed });
      model.shan = shan;
      model.shoupai = s.shoupai.map((sp) =>
        Object.assign(new Mahjong.Shoupai(), { _bingpai: copy(sp.bingpai), _fulou: sp.fulou.slice(), _zimo: sp.zimo ?? null, _lizhi: !!sp.lizhi }),
      );
      model.he = s.he.map((h) => Object.assign(new Mahjong.He(), { _pai: h.pai.slice(), _find: { ...h.find } }));
      for (const k of internals) game[k] = copy(s.game[k]);
      game._paipu = { ...copy(s.paipu), log: [copy(s.log)], point: [], rank: [] };
      // Each player hears the game open, then this hand up to the message the engine waits on.
      // kaigang is logged after the event that turned it but reaches the players first.
      const players = game._players,
        seatOf = (id) => model.player_id.indexOf(id),
        hear = (event) => players.forEach((p, id) => p.action(told(event, seatOf(id)))),
        order = [];
      s.log.forEach((event, i) => {
        if (event.kaigang) return;
        for (let k = i + 1; s.log[k]?.kaigang; k++) order.push(s.log[k]);
        order.push(event);
      });
      players.forEach((p, id) => p.action(copy({ kaiju: { id, rule: game._rule, title: s.paipu.title, player: s.paipu.player, qijia: model.qijia } })));
      const waiting = order.pop();
      order.forEach(hear);
      lastDiscard = [...s.log].reverse().find((e) => e.dapai)?.dapai.l ?? -1;
      message = '이어서 두는 중';
      // The message the engine was waiting on, sent again: the computers answer it anew and
      // the same question comes back to me.
      queueMicrotask(() => {
        if (!ui.signal.aborted && game === engine) game.call_players(s.game._status, [0, 1, 2, 3].map((l) => told(waiting, l)));
      });
    }
    // ── TV mode ──
    // The tiles of a hand as codes, the drawn tile apart (the same reading as the hand on the table).
    function handCodes(shoupai) {
      const counts = shoupai._bingpai,
        codes = [];
      for (const s of 'mpsz')
        for (let n = 1; n < counts[s].length; n++)
          for (let i = 0; i < counts[s][n]; i++) codes.push(s + (s !== 'z' && n === 5 && i < counts[s][0] ? 0 : n));
      const zimo = typeof shoupai._zimo === 'string' && shoupai._zimo.length === 2 ? shoupai._zimo : null;
      if (zimo && codes.includes(zimo)) codes.splice(codes.lastIndexOf(zimo), 1);
      return { codes, zimo };
    }
    function tvAsk(player, opts, text) {
      try {
        snap = snapshot();
      } catch (e) {
        console.error(e);
        snap = null;
      }
      if (opts.length === 1 && opts[0][0] === '계속') {
        // The hand's result stays on the TV a moment, then the next hand deals itself.
        message = text;
        const game = engine;
        setTimeout(() => {
          if (!ui.signal.aborted && game === engine) player._callback({});
        }, 4500);
      } else {
        pending = pending.filter((p) => p.player !== player);
        pending.push({ player, opts, text });
      }
      if (!ui.signal.aborted) ui.paint();
      wwTv.changed();
    }
    const tvStatus = () =>
      pending[0]
        ? nameOf(humans.indexOf(pending[0].player)) + '님이 폰에서 고르는 중'
        : final
          ? '대국 종료'
          : outcome
            ? message
            : 'AI가 생각하는 중';
    const moveOf = (label, reply) =>
      reply.dapai
        ? {
            label: (reply.dapai.endsWith('*') ? '리치 ' : '') + tile(reply.dapai.slice(0, 2)) + (reply.dapai.includes('_') ? ' (뽑은 패)' : ''),
            group: reply.dapai.endsWith('*') ? '리치하고 버리기' : '버리기',
          }
        : // A call names its tiles (퐁 北 北 北), not the engine's meld code (퐁 z444=).
          { label: reply.fulou || reply.gang ? label.split(' ')[0] + ' ' + meldTiles(reply.fulou || reply.gang).map(tile).join(' ') : label, group: '선언' };
    function tvView(k) {
      const h = humans[k],
        m = h?.model;
      if (!m?.shoupai?.[h._menfeng] || !m.he?.[0]) return { turn: '패를 나누는 중', prompt: '', hand: null };
      const pend = pending[0]?.player === h ? pending[0] : null,
        sp = h.shoupai,
        { codes, zimo } = handCodes(sp),
        wind = winds[m.zhuangfeng] || '동',
        shown = [];
      if (!outcome && !final)
        try {
          const x = Mahjong.Util.xiangting(sp);
          shown.push(x === -1 ? '화료형' : x === 0 ? '텐파이' : x + '향청');
          if (x === 0 && !sp._zimo) {
            const waits = Mahjong.Util.tingpai(sp) || [];
            if (waits.length) shown.push('대기 ' + waits.map(tile).join(' '));
          }
        } catch {}
      const points = (l) => (final ? final[m.player_id[l]] : m.defen[m.player_id[l]]);
      const view = {
        turn: final ? '대국 종료' : pend ? '내 차례' : outcome ? '국 종료' : m.lunban >= 0 ? nameOf(m.player_id[m.lunban]) + '의 차례' : '패를 나누는 중',
        prompt: pend ? pend.text : outcome || final ? message : '',
        // faces (contract: optional, one per item): the engraved tile the table draws (ww-tile-art.js), see tv-pad.js.
        art: 'ww-tiles',
        hand: { label: '내 손패 · ' + winds[h._menfeng] + '가', items: [...codes.map(tile), ...(zimo ? ['뽑은 패 ' + tile(zimo)] : [])],
          faces: [...codes.map((c) => ({ c })), ...(zimo ? [{ c: zimo, d: 1 }] : [])] },
        info: [
          ...(shown.length ? [{ label: '내 손 상태', secret: true, items: shown }] : []),
          { label: wind + (m.jushu + 1) + '국 · 남은 패 ' + (m.shan?.paishu ?? '-'), secret: false, items: ['도라 표시 ' + (m.shan?.baopai || []).filter(Boolean).map(tile).join(' ')] },
          { label: '점수', secret: false, items: range(4).map((l) => winds[l] + ' ' + nameOf(m.player_id[l]) + ' ' + points(l)) },
        ],
        moves: pend ? pend.opts.map(([label, reply]) => moveOf(label, reply)) : [],
        log: outcome ? [outcome.title + (outcome.points ? ' · ' + outcome.points + '점' : ''), ...(outcome.yaku || [])].slice(0, 4) : [],
      };
      if (final && rank)
        view.over = {
          title: rank[k] + '위',
          win: rank[k] === 1,
          lines: range(4).sort((a, b) => rank[a] - rank[b]).map((id) => rank[id] + '위 ' + nameOf(id) + ' ' + final[id] + '점'),
        };
      return view;
    }
    function tvAnswer(k, i) {
      const pend = pending[0];
      if (!pend || pend.player !== humans[k] || !pend.opts[i]) return;
      pending.shift();
      acted = true;
      const reply = pend.opts[i][1];
      if (reply.dapai?.endsWith('*')) {
        ui.sfx('clack');
        ui.sfx('riichiStick', { delay: 0.1 });
      } else if (reply.dapai) ui.sfx('clack');
      else if (reply.fulou || reply.gang) ui.seq('clack', 2, { step: 0.06, rise: 2 });
      ui.paint();
      pend.player._callback(reply);
      wwTv.changed();
    }
    // A phone's player has left: the answer the engine's own player gives with that hand.
    function tvAuto(k) {
      const pend = pending[0],
        h = humans[k];
      if (!pend || pend.player !== h) return;
      const find = (key, value) => (value ? pend.opts.findIndex(([, reply]) => reply[key] === value) : -1);
      let i = pend.opts.findIndex(([, reply]) => reply.hule);
      try {
        if (i < 0) i = find('fulou', pend.opts.some(([, reply]) => reply.fulou) && h.select_fulou(h.heard));
        if (i < 0 && pend.opts.some(([, reply]) => reply.dapai)) {
          const p = h.select_dapai();
          i = find('dapai', p);
          if (i < 0) i = find('dapai', p?.replace('*', ''));
        }
      } catch (e) {
        console.warn('riichi stand-in', e);
      }
      if (i < 0) i = pend.opts.findIndex(([, reply]) => !Object.keys(reply).length);
      tvAnswer(k, i < 0 ? pend.opts.length - 1 : i);
    }
    function installTv() {
      // People at phones play each other: no record against the computer on this PC.
      ui.unrecorded = true;
      // Every phone seat hears the same table events: one sound per event, not one per seat.
      const recent = new Set();
      for (const key of ['sfx', 'seq']) {
        const raw = ui[key].bind(ui);
        ui[key] = (...args) => {
          const sign = key + JSON.stringify(args);
          if (recent.has(sign)) return;
          recent.add(sign);
          setTimeout(() => recent.delete(sign), 60);
          return raw(...args);
        };
      }
      wwTv.install({
        id: 20,
        name: '리치 마작',
        least: 1,
        most: 4,
        begin(p, n) {
          phones = p;
          names = n;
          boot();
          ui.paint();
        },
        resume(state, p, n) {
          phones = p;
          names = n;
          resume(JSON.parse(state));
          ui.paint();
          return true;
        },
        actor: () => (pending[0] ? humans.indexOf(pending[0].player) : -1),
        view: tvView,
        answer: tvAnswer,
        auto: tvAuto,
        state: () => (snap ? JSON.stringify(snap) : null),
        done: () => !!final,
      });
    }
    ui.save(() => (tv ? null : snap));
    if (tv) installTv();
    else {
      wwTv.offer();
      if (!ui.restore(resume)) boot();
    }
    ui.signal.addEventListener('abort', () => engine.stop(), { once: true });
    // A long press on a river (or meld or dora) tile shows it large above the finger.
    function zoomable(table) {
      let hold = null;
      const hide = () => {
        clearTimeout(hold?.timer);
        hold = null;
        document.querySelector('.mj-zoom')?.remove();
      };
      table.addEventListener('pointerdown', (e) => {
        hide();
        const t = e.target.closest?.('.mah-tile');
        if (!t || !e.isPrimary) return;
        hold = { id: e.pointerId, x: e.clientX, y: e.clientY };
        hold.timer = setTimeout(() => {
          const r = t.getBoundingClientRect(),
            big = element('div', 'mj-zoom'),
            face = t.cloneNode(true);
          face.className = t.className.replace(/\b(latest|river-tile|meld-tile|dora-tile|win-tile|riichi-tile|called)\b/g, '') + ' zoom-tile';
          big.append(face, element('span', '', t.getAttribute('aria-label') || ''));
          big.style.left = Math.min(innerWidth - 50, Math.max(50, r.left + r.width / 2)) + 'px';
          big.style.top = Math.max(8, r.top - 112) + 'px';
          document.body.append(big);
          ui.sfx('tick', { gain: 0.4 });
        }, 320);
      });
      table.addEventListener('pointermove', (e) => {
        if (hold?.id === e.pointerId && !document.querySelector('.mj-zoom') && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) hide();
      });
      for (const type of ['pointerup', 'pointercancel', 'pointerleave']) table.addEventListener(type, hide);
      table.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    ui.signal.addEventListener('abort', () => document.querySelector('.mj-zoom')?.remove(), { once: true });
    const face = (parent, code, cls) => {
      const t = element('span', 'mah-tile ' + cls, tile(code));
      decorateTile(t, code);
      t.setAttribute('aria-label', tile(code));
      parent.append(t);
      return t;
    };
    // Where each seat sits around my table: across on top, 상가 (plays before me) on the
    // left, 하가 (plays after me) on the right, my own river just above my hand.
    const places = ['me', 'right', 'top', 'left'];
    return () => {
      if (!human) {
        ui.status('폰이 모이면 시작합니다');
        ui.section('TV 방을 준비하는 중');
        return;
      }
      const m = human.model;
      ui.status(tv ? tvStatus() : riichiArmed ? '리치 · 빛나는 패 중 하나를 버리세요' : message);
      if (!m.shoupai?.[human._menfeng] || !m.he?.[0]) {
        ui.section(modes[mode].name + ' 시작 · 패를 나누는 중');
        return;
      }
      const me = human._menfeng,
        settling = !final && outcome && m._fenpei;
      const points = (l) => {
        const id = m.player_id[l];
        return final ? final[id] : m.defen[id] + (settling ? m._fenpei[l] : 0);
      };
      const wind = winds[m.zhuangfeng] || '동';
      ui.score(
        wind + (m.jushu + 1) + '국' + (m.changbang ? ' ' + m.changbang + '본장' : '') +
          ' · 패 ' + (m.shan?.paishu ?? '-'),
      );
      const table = element('div', 'mj-table' + (outcome || final ? ' settled' : ''));
      ui.board.append(table);
      zoomable(table);
      // The centre plaque: round, dora indicators, tiles left in the wall, riichi sticks.
      const plaque = element('div', 'mj-center');
      plaque.append(
        element('b', 'mj-round', wind + (m.jushu + 1) + '국' + (m.changbang ? '·' + m.changbang + '본' : '')),
      );
      const dora = element('span', 'mj-dora');
      dora.setAttribute('aria-label', '도라 표시패');
      dora.append(element('small', '', '도라'));
      for (const p of m.shan?.baopai || []) if (p) face(dora, p, 'dora-tile');
      plaque.append(dora, element('span', 'mj-wall', '패 ' + (m.shan?.paishu ?? '-')));
      if (m.lizhibang) plaque.append(element('span', 'mj-sticks', '리치봉 ' + m.lizhibang));
      table.append(plaque);
      for (const rel of [2, 3, 1, 0]) {
        const l = (me + rel) % 4,
          id = m.player_id[l],
          river = m.he[l]._pai,
          block = element(
            'div',
            'mj-seat seat-' + places[rel] + (rel ? '' : ' mine') +
              (m.lunban === l && !outcome && !final ? ' to-move' : '') +
              (outcome && outcome.winner === l ? ' winner' : ''),
          ),
          head = element('div', 'mj-seat-head');
        head.append(element('span', 'mj-wind', winds[l]), element('b', 'mj-name', nameOf(id)));
        if (river.some((p) => p.includes('*'))) head.append(element('span', 'mj-riichi', '리치'));
        head.append(element('span', 'mj-points', String(points(l))));
        const delta = final && start ? final[id] - start[id] : settling ? m._fenpei[l] : 0;
        if ((settling || final) && delta)
          head.append(element('span', 'mj-delta ' + (delta > 0 ? 'up' : 'down'), signed(delta)));
        if (final && rank) head.append(element('span', 'mj-rank', rank[id] + '위'));
        block.append(head);
        if ((rel || tv) && m.shoupai[l]) {
          // The model uses "_" for concealed tiles; render only anonymous backs.
          const counts=m.shoupai[l]._bingpai;
          const held=(counts._ || 0) + [...'mpsz'].reduce((sum,suit) =>
            sum + counts[suit].slice(1).reduce((a,b)=>a+b,0),0);
          const backs=element('div','mj-concealed');
          backs.setAttribute('aria-label','상대 손패 '+held+'장');
          for(let i=0;i<Math.min(14,held);i++) backs.append(element('i',''));
          block.append(backs);
        }
        const pond = element('div', 'mj-river');
        const shown = river.slice(-18);
        if (river.length > shown.length) pond.append(element('span', 'mj-more', '+' + (river.length - shown.length)));
        shown.forEach((p, k) =>
          face(
            pond,
            p,
            'river-tile' +
              (p.includes('*') ? ' riichi-tile' : '') +
              (/[-+=]$/.test(p) ? ' called' : '') +
              (l === lastDiscard && k === shown.length - 1 && !outcome ? ' latest' : ''),
          ),
        );
        block.append(pond);
        const melds = m.shoupai[l]?._fulou || [];
        if (melds.length) {
          const open = element('div', 'mj-melds');
          for (const meld of melds) {
            const g = element('span', 'mj-meld');
            for (const c of meldTiles(meld)) face(g, c, 'meld-tile');
            open.append(g);
          }
          block.append(open);
        }
        table.append(block);
      }
      // The result of the hand lies on the table: who won, from whom, the value, the yaku
      // and the winning hand with the winning tile set apart.
      if (outcome) {
        const panel = element('div', 'mj-outcome');
        panel.append(
          element('b', 'mj-outcome-title', outcome.title + (outcome.points ? ' · ' + outcome.points + '점' : '')),
        );
        const sub = [outcome.from, outcome.size].filter(Boolean).join(' · ');
        if (sub) panel.append(element('span', 'mj-outcome-sub', sub));
        if (outcome.tiles?.length) {
          const shown = element('div', 'mj-win-hand');
          for (const c of outcome.tiles) face(shown, c, 'win-tile');
          if (outcome.win) face(shown, outcome.win, 'win-tile winning');
          for (const meld of outcome.melds) {
            const g = element('span', 'mj-meld');
            for (const c of meldTiles(meld)) face(g, c, 'win-tile');
            shown.append(g);
          }
          panel.append(shown);
        }
        if (outcome.yaku.length) panel.append(element('span', 'mj-yaku', outcome.yaku.join(' · ')));
        table.append(panel);
      }
      // The TV shows the table only: no hand, assists or keys (each phone has its own).
      if (tv) return;
      // Assists above my hand: shanten, waits, furiten, the danger switch, and before my first
      // discard the 동풍전 / 반장전 switch.
      const util = Mahjong.Util,
        sp = human.shoupai,
        level = ui.level,
        live = !outcome && !final,
        shanten = live ? util.xiangting(sp) : null,
        waits = live && shanten === 0 && !sp._zimo ? util.tingpai(sp) || [] : [],
        furiten = waits.length > 0 && (human._neng_rong === false || waits.some((p) => human.he.find(p)));
      const assist = element('div', 'mj-assist'),
        info = element('span', 'mj-assist-info');
      if (live) {
        if (shanten === -1) info.append(element('b', 'mj-shanten ready', '화료형'));
        else if (shanten === 0) info.append(element('b', 'mj-shanten ready', '텐파이'));
        else if ((level !== 'hard' && level !== 'hell')) info.append(element('b', 'mj-shanten', shanten + '향청'));
        if (waits.length) {
          const list = element('span', 'mj-waits');
          list.setAttribute('aria-label', '대기 ' + waits.map(tile).join(' '));
          list.append(element('small', '', '대기'));
          for (const p of waits) face(list, p, 'wait-tile');
          info.append(list);
        }
        if(furiten){
          const own=waits.filter(p=>human.he.find(p)).map(tile);
          const reason=own.length?'내 버림패 '+own.join('·'):'론 기회 보류';
          info.append(element('b','mj-furiten','후리텐 · '+reason));
        }
      }
      assist.append(info);
      const key = (text, on, label, act) => {
        const b = element('button', 'mj-assist-key', text);
        b.type = 'button';
        if (on !== null) b.setAttribute('aria-pressed', String(on));
        b.setAttribute('aria-label', label);
        b.onclick = () => {
          ui.sfx('tick');
          ui.buzz('tap');
          act();
        };
        assist.append(b);
      };
      key('위험패', danger, '버림 위험 표시 ' + (danger ? '끄기' : '켜기'), () => {
        danger = !danger;
        prefs.set('ww-riichi-danger-v1:' + ui.level, danger);
        ui.paint();
      });
      // The length of the game: a small picker (not a key), offered until my first discard.
      if (!acted && !final) {
        const pick = element('select', 'mj-mode');
        pick.setAttribute('aria-label', '대국 길이 · 바꾸면 새로 시작');
        for (const [k, v] of Object.entries(modes)) {
          const o = element('option', '', v.name);
          o.value = k;
          o.selected = k === mode;
          pick.append(o);
        }
        pick.onchange = () => {
          mode = pick.value === 'south' ? 'south' : 'east';
          prefs.set('ww-riichi-mode-v1', mode);
          ui.sfx('confirm');
          boot();
          ui.paint();
        };
        assist.append(pick);
      }
      ui.board.append(assist);
      // Danger against the seats in riichi: 현물 (they threw it), 스지, or not safe.
      const threats = live && danger
        ? [0, 1, 2, 3].filter((l) => l !== me && m.he[l]._pai.some((p) => p.includes('*')))
        : [];
      const safeOf = (l) => {
        const seen = human._suanpai?._dapai?.[l];
        return new Set(seen ? Object.keys(seen) : m.he[l]._pai.map(plain));
      };
      const safes = threats.map(safeOf);
      const risk = (code) => {
        if (!safes.length) return '';
        const c = plain(code);
        let leaned = false;
        for (const set of safes) {
          if (set.has(c)) continue;
          if (!suji(c, set)) return 'danger';
          leaned = true;
        }
        return leaned ? 'suji' : 'genbutsu';
      };
      // Easy: the discards that keep the hand tenpai carry a small cyan mark.
      const keeps = new Set();
      if (level === 'easy' && live && shanten === 0 && sp._zimo)
        for (const p of new Set(choices.filter(([, r]) => r.dapai).map(([, r]) => r.dapai.slice(0, 2)))) {
          try {
            const after = sp.clone();
            after.dapai(p, false);
            if (util.xiangting(after) === 0) keeps.add(p);
          } catch {}
        }
      // My hand: tap a tile to discard it. The drawn tile sits apart at the right.
      const hand = element('div', 'mj-hand');
      ui.board.append(hand);
      const shoupai = human.shoupai,
        counts = shoupai._bingpai,
        codes = [];
      for (const s of 'mpsz')
        for (let n = 1; n < counts[s].length; n++)
          for (let i = 0; i < counts[s][n]; i++)
            // The engine includes red fives in both the rank-five total and index zero.
            codes.push(s + (s !== 'z' && n === 5 && i < counts[s][0] ? 0 : n));
      const zimo = typeof shoupai._zimo === 'string' && shoupai._zimo.length === 2 ? shoupai._zimo : null;
      if (zimo && codes.includes(zimo)) codes.splice(codes.lastIndexOf(zimo), 1);
      const discards = choices.filter(([, r]) => r.dapai),
        others = choices.filter(([, r]) => !r.dapai),
        canRiichi = discards.some(([, r]) => r.dapai.endsWith('*'));
      if (!canRiichi) riichiArmed = false;
      const answer = (reply, word) => () => {
        const callback = human._callback;
        if (reply.dapai?.endsWith('*')) {
          // Riichi: the discard, the stick on the table and a tense accent.
          ui.sfx('clack');
          ui.sfx('riichiStick', { delay: 0.1 });
          ui.sfx('bell', { delay: 0.2, pitch: -2, gain: 0.8 });
          ui.buzz('heavy');
        } else if (reply.fulou || reply.gang) {
          ui.seq('clack', 2, { step: 0.06, rise: 2 });
          ui.sfx('thock', { delay: 0.14, gain: reply.gang ? 1 : 0.8 });
          ui.buzz('heavy');
        } else if (reply.hule) ui.sfx(null);
        else if (!reply.dapai) ui.sfx(word === '넘기기' ? 'untick' : 'confirm');
        // A discard: the tile leaves only after the engine answers, so the table cannot tell
        // this from a pick; say it is the clack.
        else {
          ui.sfx('clack');
          ui.buzz('commit');
        }
        choices = [];
        riichiArmed = false;
        acted = true;
        message = '다른 사람 차례';
        ui.paint();
        callback(reply);
      };
      if (!discards.length) lifted = null;
      const handTile = (code, drawn) => {
        const want = riichiArmed ? '*' : '';
        const option =
          discards.find(([, r]) => r.dapai === code + (drawn ? '_' : '') + want) ||
          discards.find(([, r]) => r.dapai === code + want) ||
          (drawn ? null : discards.find(([, r]) => r.dapai === code + '_' + want && zimo === code));
        const el = ui.button(
          hand,
          tile(code),
          option ? answer(option[1]) : null,
          'mah-tile hand-tile' + (drawn ? ' drawn' : '') + (option && riichiArmed ? ' riichi-ok' : ''),
          0,
          tile(code) + (drawn ? ' (뽑은 패)' : '') + (option ? ' · 버리기' : ''),
        );
        decorateTile(el, code);
        const mark = risk(code);
        if (mark) {
          const i = element('i', 'mj-mark ' + mark);
          i.setAttribute('aria-hidden', 'true');
          el.append(i);
          el.setAttribute('aria-label', el.getAttribute('aria-label') + ' · ' + { genbutsu: '현물', suji: '스지', danger: '위험' }[mark]);
        }
        if (keeps.has(code) && option) el.classList.add('keeps-tenpai');
        // Keep confirmation on portrait phones even when the hand wraps into two rows.
        // a second tap on it discards; a tap on another tile lifts that one instead.
        const key = code + (drawn ? '_' : '');
        if (option) {
          if (lifted === key) el.classList.add('lifted');
          el.addEventListener(
            'click',
            (e) => {
              if (lifted === key || (window.innerWidth >= 500 && el.getBoundingClientRect().width >= 36)) return (lifted = null);
              e.stopImmediatePropagation();
              lifted = key;
              for (const t of hand.querySelectorAll('.lifted')) t.classList.remove('lifted');
              el.classList.add('lifted');
              ui.sfx('tick', { gain: 0.5 });
              ui.status(tile(code) + ' · 한 번 더 누르면 버려요');
            },
            { capture: true },
          );
        }
        if (!option)
          ui.why(
            el,
            outcome
              ? '이번 국은 끝났어요. 아래 계속을 누르세요.'
              : !choices.length
                ? '다른 사람 차례예요. 잠시 기다려 주세요.'
                : !discards.length
                  ? '지금은 버릴 차례가 아니에요. 아래에서 선언하거나 넘기기를 누르세요.'
                  : riichiArmed
                    ? '리치하려면 빛나는 패 중 하나를 버려야 해요.'
                    : shoupai.lizhi
                      ? '리치 중에는 뽑은 패만 버릴 수 있어요.'
                      : '방금 울어서 가져온 패와 같은 패는 바로 버릴 수 없어요.',
          );
      };
      codes.forEach((c) => handTile(c, false));
      if (zimo) handTile(zimo, true);
      // Declarations sit by the hand, where the thumb rests.
      const row = element('div', 'row mj-actions');
      ui.board.append(row);
      if (canRiichi)
        ui.button(
          row,
          riichiArmed ? '리치 취소' : '리치',
          () => {
            riichiArmed = !riichiArmed;
            ui.paint();
          },
          'mj-call riichi-toggle' + (riichiArmed ? ' selected' : ''),
          0,
          riichiArmed ? '리치 취소' : '리치 선언 후 버릴 패 고르기',
        );
      for (const [label, reply] of others) {
        const [word, meld] = label.split(' ');
        const el = ui.button(
          row,
          word,
          answer(reply, word),
          'mj-call' + (/^(론|쯔모)$/.test(word) ? ' primary win' : word === '계속' ? ' primary' : ''),
          0,
          label,
        );
        if (meld) {
          const g = element('span', 'mj-meld');
          for (const c of meldTiles(meld)) face(g, c, 'meld-tile');
          el.append(g);
        }
      }
    };
  },
);

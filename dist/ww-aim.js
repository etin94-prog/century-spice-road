// An aim table on a phone in TV mode (tv-pad.js shows this page in a frame): golf, billiards, darts, carrom and curling
// at this phone's own seat, with the table's own picture and controls. The shot is not played here: its numbers go to
// the shared screen (ww-precision.js, remote()), which sends back where everything came to rest.
import { games, runTable } from './ww-core.js';
import { wwTv } from './ww-tv.mjs?v=5';
import './ww-precision.js?v=p7-tv4';
const id = Number(new URLSearchParams(location.search).get('game'));
document.body.dataset.game = id;
document.body.dataset.group = '스포츠';
let last = '';
const api = (window.WwAim = {
  onShot: null,
  show(view) {
    const link = wwTv.link || (wwTv.link = {
      side: 'pad', seat: view.seat, people: view.people, names: view.names, level: view.level, state: view.at,
      send: async (shot) => {
        const round = {};
        for (const [k, n] of Object.entries(shot)) round[k] = Math.round(n * 1000) / 1000;
        return !!(await api.onShot?.(round));
      },
    });
    link.busy = !view.mine;
    link.sweep = view.sweep;
    document.body.classList.toggle('waiting-turn', !view.mine);
    // The same position again (another player reloaded) must not take the aim out of the hand.
    const now = view.at + view.mine + view.sweep + (view.sweep ? view.rev : '');
    if (link.game && now === last) return;
    last = now;
    if (link.game) link.game.load(view.at);
    else runTable(games.get(id), new AbortController().signal);
  },
  again() { last = ''; },
  // The phone's own ⚙ settings (tv-pad-feel.js) rule the table's sounds and vibration too.
  feel({ sound, volume, vibrate }) {
    for (const [name, value] of [['effects', sound ? volume : 0], ['music', 0], ['voice', 0]]) {
      const slider = document.querySelector('#card-' + name);
      slider.value = value;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const box = document.querySelector('#card-haptic');
    if (box.checked !== vibrate) { box.checked = vibrate; box.dispatchEvent(new Event('input', { bubbles: true })); }
  },
});
window.dispatchEvent(new Event('ww-aim'));

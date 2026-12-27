'use strict';

const gameBgm = (() => {
  const route = location.pathname.split('/').pop();
  const game = new URLSearchParams(location.search).get('game');
  const tracks = name => ['01', '02', '03', '04'].map(number => `${name}-${number}`);
  const village = tracks('village');
  const settlers = tracks('settlers');
  const court = tracks('court');
  const guild = tracks('guild');
  const playlists = {
    catan: [...village, ...settlers],
    trade: [village[0], village[2], village[3], guild[0], guild[3]],
    voyage: [...settlers, village[1], village[2]],
    guild,
    court,
    strategy: [...guild, settlers[1], settlers[3]],
    action: [village[1], village[3], settlers[0], court[0], court[2]],
    cards: [...court, guild[2], guild[3]],
  };
  const fixed = {
    'catan.html': 'catan',
    'spice.html': 'trade',
    'expedition.html': 'voyage',
    'splendor.html': 'guild',
    'vegas.html': 'court',
    'blackjack.html': 'cards',
    'card-table.html': 'cards',
    'tichu.html': 'cards',
    'gostop.html': 'cards',
    'second-piano.html': 'guild',
  };
  const themeTracks = {
    arcane: 'arcane.mp3',
    woodland: 'woodland.mp3',
    occult: 'occult.mp3',
    ember: 'ember.mp3',
  };

  function privateThemeTrack() {
    const host = location.hostname;
    const local = location.protocol === 'file:' ||
      /^(localhost|127\.0\.0\.1|\[::1\])$/.test(host) ||
      /^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)\d+\./.test(host) &&
        /^\d+\.\d+\.\d+\.\d+$/.test(host);
    if (!local || !['catan', 'trade', 'voyage', 'guild'].includes(fixed[route])) return null;
    const theme = document.documentElement.dataset.boardTheme;
    return Object.hasOwn(themeTracks, theme) ? 'audio/private-themes/' + themeTracks[theme] : null;
  }

  const salon = {
    azul: 'guild', lost: 'voyage', stop: 'action', lucky: 'guild',
    six: 'court', santorini: 'trade', sale: 'trade', thanks: 'court',
    schotten: 'court', coloretto: 'cards', quarto: 'strategy', society: 'trade',
    lama: 'court', red: 'strategy', worms: 'action', thegame: 'strategy',
    quixo: 'strategy', gobble: 'action', inca: 'voyage', set: 'strategy', go: 'strategy',
  };

  function playlistName() {
    const id = Number(game);
    if (route === 'world-table.html') {
      if (id === 24) return 'court'; // President, a climbing game like Dalmuti.
      if (id === 3 || id === 13 || id === 26) return 'action';
      if (id >= 19 && id <= 30) return 'cards';
      if (id === 43) return 'voyage'; // Fishing.
      if (id >= 32 && id <= 46) return 'action';
    }
    if (route === 'second.html' && id >= 3 && id <= 14) return 'cards';
    if (route === 'salon.html' && Object.hasOwn(salon, game)) return salon[game];
    return fixed[route] ?? 'strategy';
  }

  function connect(context, output, level = 1) {
    const playlist = playlists[playlistName()];
    let privateTrack = window.boardPrivateBgm || privateThemeTrack();
    const audio = new Audio();
    audio.preload = 'none';
    if (context) context.createMediaElementSource(audio).connect(output);
    else audio.volume = level;
    let queue = [], last, enabled = false, failures = 0, retryAt = 0, starting = null;

    function nextTrack() {
      if (privateTrack) {
        audio.loop = true;
        audio.src = privateTrack;
        return;
      }
      audio.loop = false;
      if (!queue.length) {
        queue = [...playlist];
        for (let i = queue.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [queue[i], queue[j]] = [queue[j], queue[i]];
        }
        if (queue.length > 1 && queue[0] === last) [queue[0], queue[1]] = [queue[1], queue[0]];
      }
      last = queue.shift();
      audio.src = `audio/bgm-${last}.mp3`;
    }

    function sync() {
      if (!enabled || document.hidden || document.documentElement.hasAttribute("data-theme-lock")) {
        audio.pause();
        return;
      }
      if (window.boardPrivateThemeUnlocked && !privateTrack)
        window.dispatchEvent(new Event("board-private-bgm-request"));
      if (Date.now() < retryAt) return;
      if (!audio.src || audio.ended || audio.error) nextTrack();
      // A rejected autoplay attempt can resume on the next trusted input.
      // One attempt at a time: every tap calls sync, and a second play() while the first is
      // still pending only costs the tap its time.
      if (audio.paused && !starting) starting = audio.play().catch(() => {}).finally(() => (starting = null));
    }

    audio.addEventListener('ended', sync);
    audio.addEventListener('playing', () => { failures = 0; });
    audio.addEventListener('error', () => {
      if (!enabled || document.hidden) return;
      if (privateTrack) {
        privateTrack = null;
        nextTrack();
        sync();
        return;
      }
      if (++failures >= playlist.length) {
        failures = 0;
        retryAt = Date.now() + 15000;
      }
      sync();
    });
    window.addEventListener('board-private-theme-unlocked', sync);
    window.addEventListener('board-private-music', () => {
      if (!window.boardPrivateBgm) return;
      privateTrack = window.boardPrivateBgm;
      retryAt = 0;
      nextTrack();
      sync();
    });
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pagehide', () => audio.pause());
    window.addEventListener('pageshow', sync);
    window.addEventListener('online', () => { retryAt = 0; sync(); });

    return {
      setEnabled(value) { enabled = Boolean(value); sync(); },
    };
  }

  const toggle = document.querySelector('[data-bgm-toggle]');
  if (toggle) {
    const key = `board-bgm:${route}`;
    const level = Number(toggle.dataset.bgmToggle) / 100;
    // A phone in TV mode stays quiet: the shared screen plays the table's sound.
    let enabled = window.BoardTv?.mode !== 'pad', context, player;
    if (enabled) try { enabled = localStorage.getItem(key) !== 'off'; } catch {}

    function updateToggle() {
      toggle.setAttribute('aria-pressed', enabled);
      toggle.lastElementChild.textContent = enabled ? ' 켬' : ' 끔';
    }

    function unlock(event) {
      if (!event.isTrusted || !enabled || document.hidden) return;
      if (!player) {
        const Engine = window.AudioContext || window.webkitAudioContext;
        context = Engine ? new Engine() : null;
        if (context) {
          const output = context.createGain();
          output.gain.value = level;
          output.connect(context.destination);
          player = connect(context, output);
        } else {
          player = connect(null, null, level);
        }
      }
      if (context && context.state !== 'running') context.resume().catch(() => {});
      player.setEnabled(true);
    }

    // A short pair of wooden impacts through the existing audio switch.
    window.addEventListener('island-piece',({detail})=>{
      if(!enabled||context?.state!=='running'||document.hidden)return;
      const roll=detail==='roll';
      const notes=roll?[480,340,515,310]:detail==='city'?[250,420]:[370,570];
      notes.forEach((frequency,i)=>{
        const t=context.currentTime+i*(roll?.064:.028);
        const tone=context.createOscillator(),amp=context.createGain();
        tone.frequency.setValueAtTime(frequency,t);
        tone.frequency.exponentialRampToValueAtTime(frequency*.62,t+.06);
        amp.gain.setValueAtTime(.0001,t);
        amp.gain.exponentialRampToValueAtTime(level*(i?.24:.39),t+.003);
        amp.gain.exponentialRampToValueAtTime(.0001,t+.08);
        tone.connect(amp).connect(context.destination);
        tone.start(t);tone.stop(t+.09);
      });
    });
    updateToggle();
    // The shared screen's buttons live outside this page; board-tv.js passes their click on.
    if (window.BoardTv) BoardTv.unlock = () => unlock({isTrusted: true});
    toggle.addEventListener('click', event => {
      enabled = !enabled;
      try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch {}
      updateToggle();
      if (enabled) unlock(event);
      else player?.setEnabled(false);
    });
    for (const type of ['click', 'keydown', 'pointerup']) {
      document.addEventListener(type, event => {
        if (event.target !== toggle && !toggle.contains(event.target)) unlock(event);
      }, true);
    }
  }

  return {connect};
})();

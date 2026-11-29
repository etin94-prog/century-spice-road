// Culdcept 8-Edition Battle Script Router
// Automatically selects the active edition's visual theme, HUD style, and card battle choreography.
(function (root) {
  'use strict';

  const EDITIONS = ['saturn', 'ps1', 'dc', 'ps2', 'saga', '2012', 'revolt', 'begins'];
  const ALIASES = {
    '1997': 'saturn', 'first': 'saturn', 'ss': 'saturn',
    '1999': 'ps1', 'expansion': 'ps1', 'psx': 'ps1',
    '2001': 'dc', 'second': 'dc', 'dreamcast': 'dc',
    '2002': 'ps2', '2ex': 'ps2', 'secondexpansion': 'ps2',
    '2006': 'saga', 'xbox360': 'saga', '360': 'saga',
    '3ds': '2012', '3ds2012': '2012',
    '2016': 'revolt', 'cr3ds': 'revolt',
    '2026': 'begins', 'switch': 'begins', 'switch2': 'begins'
  };

  function normalizeEdition(ed) {
    const k = String(ed || 'ps2').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (EDITIONS.includes(k)) return k;
    return ALIASES[k] || 'ps2';
  }

  function getScript(edition) {
    const id = normalizeEdition(edition);
    if (typeof module !== 'undefined' && module.exports) {
      return require('./cept-battle-script-' + id + '.js');
    }
    const map = root.CepterEditionBattleScripts || {};
    return map[id] || root.CepterAllBattleScripts || null;
  }

  function resolve(edition, creatureCard, itemCard, opts) {
    const mod = getScript(edition);
    if (!mod) return null;
    return mod.resolveBattleChoreography(creatureCard, itemCard, opts);
  }

  const api = { EDITIONS, normalizeEdition, getScript, resolve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.CepterBattleRouter = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

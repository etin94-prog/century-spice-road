const options = new Set(['classic','original'])
const key = kind => '__hwatu-' + kind

export function hwatuPreference(kind) {
  try {
    const choice = localStorage.getItem(key(kind))
    if (options.has(choice)) return choice
  } catch {}
  return 'classic'
}

export function setHwatuPreference(kind, choice) {
  if (!options.has(choice)) return
  try { localStorage.setItem(key(kind), choice) } catch {}
}

export function hwatuFace(n) {
  return hwatuPreference('art') === 'original'
    ? 'art/worldwide/hana-' + n + '.svg'
    : 'art/worldwide/hwatu-classic/' + n + '.webp?v=vivid-1'
}

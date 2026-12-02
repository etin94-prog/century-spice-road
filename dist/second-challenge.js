// Card tables 3-14 share a seeded deal (5 is timed, so it stays out); puzzles 36-38 have seeded instances.
export const dailyGames = new Set([3,4,6,7,8,9,10,11,12,13,14,34,35,36,37,38,40,41,42,43,44,45,46,47,48,49,50,51]);
export function localDay(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}
export function seedFor(id, day) {
  let seed = id;
  for (const letter of day) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
  return seed;
}
export function puzzleRandom(s) {
  if (s.rng === undefined) return Math.random();
  s.rng = (Math.imul(s.rng, 1664525) + 1013904223) >>> 0;
  return s.rng / 4294967296;
}
export function dailyRecord(s, previous) {
  const points = s.id === 42 || s.id < 33;
  if (!s.end || (!points && s.end !== '성공')) return previous;
  const score = points ? s.score[0] : s.steps;
  return previous == null ? score : points ? Math.max(previous, score) : Math.min(previous, score);
}
export const dailyGames = new Set([34,35,40,41,42,43,44,45,46,47,48,49,50,51]);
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
  if (!s.end || (s.id !== 42 && s.end !== '성공')) return previous;
  const score = s.id === 42 ? s.score[0] : s.steps;
  return previous == null ? score : s.id === 42 ? Math.max(previous, score) : Math.min(previous, score);
}
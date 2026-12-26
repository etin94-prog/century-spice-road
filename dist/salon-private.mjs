import { sig, tile } from "./salon-core.mjs";
// Cards only their owner may see, as tiles: an invitation seat's own hand while others play, and a TV phone's hand.
export function privateCards(s, seat) {
  const hand = {
    lost: s.hands,
    six: s.hands,
    schotten: s.hands,
    lama: s.hands,
    thegame: s.hands,
    red: s.hand,
    society: s.hand,
    sale: s.hands,
  }[s.id]?.[seat];
  return hand?.map((x) => {
    if (s.id === "lost")
      return tile(sig[Math.floor(x / 12)] + " " + (x % 12 || "투자"), Math.floor(x / 12));
    if (s.id === "schotten")
      return tile(sig[Math.floor(x / 9)] + " " + (1 + (x % 9)), Math.floor(x / 9));
    if (s.id === "red")
      return tile(["보라", "남색", "파랑", "초록", "노랑", "주황", "빨강"][x % 7] + " " + (1 + Math.floor(x / 7)), x % 7);
    return tile(s.id === "lama" && x === 7 ? "라마" : x);
  });
}

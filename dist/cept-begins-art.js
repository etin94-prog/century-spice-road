// Begins' own look, after the official screen: bright parchment cards with flat, woodblock-like pictures and
// small dark tiles in a painted garden. The pictures are drawn into art/cept-begins/ (codex-cept-begins-art-handoff.cjs).
// Each entry names only a file that exists, so the game never asks for a missing one; what is not drawn yet
// keeps the shared picture, with the parchment frame and slate tiles drawn in code.
const CepterBeginsArt={
  // Card pictures: art/cept-begins/cards/<key>.webp, key as cardArtKey() gives it.
  cards:new Set([]),
  // art/cept-begins/frame.webp: the parchment the card is printed on.
  frame:false,
  // Garden backdrops: art/cept-begins/maps/<map id>.webp.
  maps:new Set([])
};

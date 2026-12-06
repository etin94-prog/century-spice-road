const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')

// Recolor the CC BY-SA deck already bundled in art/worldwide.
// hwatu-classic now holds the hand-drawn vivid deck (2026-12-07); this recolor would overwrite it.
if (!process.argv.includes('--force')) {
  console.error('hwatu-classic는 새로 그린 선명한 화투입니다. 예전 재채색 그림으로 덮어쓰려면 --force를 붙이세요.')
  process.exit(1)
}
const art = path.resolve(__dirname, '../dist/art/worldwide')
const paper = '#fffdf5'
const red = '#c81e25'
const ink = '#201818'
function color(hex) {
  if (hex.length !== 7) return hex === '#fff' ? paper : hex
  const [r, g, b] = hex.slice(1).match(/../g).map(x => Number.parseInt(x, 16))
  const hi = Math.max(r, g, b), lo = Math.min(r, g, b), range = hi - lo
  if (lo >= 195) return paper
  if (hi < 84 || (hi < 119 && range < 27)) return ink
  if (r > 133 && r - g > 42 && r - b > 38 && g < 126) return red
  if (r > 129 && b > 102 && g + 30 < Math.min(r, b)) return '#52328d'
  if (g > r + 7 && g > b + 6) return hi > 147 ? '#467a40' : '#243e2c'
  if (b > r + 14 && b > g + 8) return hi > 175 ? '#3868a5' : '#262d51'
  if (r > 176 && g > 118 && g - b > 34) return '#d49027'
  if (r - g > 14 && r - b > 9 && hi < 166) return '#4b2422'
  if (r > 178 && range < 64) return '#edc0ac'
  return hex
}
async function build() {
  const out = path.join(art, 'hwatu-classic')
  fs.mkdirSync(out, { recursive: true })
  const cards = []
  for (let i = 0; i < 48; i++) {
    const svg = fs.readFileSync(path.join(art, 'hana-' + i + '.svg'), 'utf8')
      .replace(/#[\da-f]{6}\b|#fff\b/gi, match =>
        i===28 && match.toLowerCase()==='#653737' ? red : color(match.toLowerCase()))
      .replace(/(<g\b[^>]*data-name="Paper Backing"[^>]*>)([\s\S]*?)(<\/g>)/,
        (_, open, content, close) => open + content.replace(/(fill\s*[:=]\s*["']?)#[\da-f]{3,8}/gi, '$1' + paper) + close)
    const face = await sharp(Buffer.from(svg)).resize(230, 378)
      .flatten({ background: paper }).png().toBuffer()
    const foil = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="244" height="400"><rect width="244" height="400" rx="7" fill="#941d21"/><rect x="2" y="2" width="240" height="391" rx="5" fill="#211919"/><path d="M5 396h234" stroke="#ed5551" stroke-width="2"/></svg>')
    const card = await sharp(foil).composite([{ input: face, left: 7, top: 7 }])
      .webp({ lossless: true }).toBuffer()
    fs.writeFileSync(path.join(out, i + '.webp'), card)
    cards.push(card)
  }
  if (process.argv[2]) {
    const thumbs = await Promise.all(cards.map(card => sharp(card).resize(58, 95).png().toBuffer()))
    await sharp({ create: { width: 12 * 66 + 8, height: 4 * 103 + 8, channels: 3, background: '#19493b' } })
      .composite(thumbs.map((input, i) => ({ input, left: 8 + Math.floor(i / 4) * 66, top: 8 + i % 4 * 103 })))
      .png().toFile(process.argv[2])
  }
}
build().catch(error => { console.error(error); process.exitCode = 1 })

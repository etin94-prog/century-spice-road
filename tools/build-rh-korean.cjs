// Slices the supplied 630×724 Korean Hwatu sheet into the game's card order.
// Usage: node tools/build-rh-korean.cjs <sheet.png>
const fs = require('node:fs/promises')
const path = require('node:path')
const sharp = require('sharp')

const columns = [[21, 94], [97, 169], [173, 245], [249, 321], [325, 397], [400, 473], [476, 548], [551, 623]]
const rows = [[16, 129], [134, 247], [252, 364], [369, 481], [486, 599], [603, 716]]
const output = path.resolve(__dirname, '../dist/rh-hwatu-korean')

async function build(source) {
  if (!source) throw new Error('Usage: node tools/build-rh-korean.cjs <sheet.png>')
  const sheet = await fs.readFile(source)
  const {width, height} = await sharp(sheet).metadata()
  if (width !== 630 || height !== 724) throw new Error('Expected the 630×724 red-bordered Hwatu sheet')

  // The sheet places paulownia before willow. The game has willow in November.
  const tiles = await Promise.all(Array.from({length: 48}, (_, n) => {
    const index = n < 40 ? n : n ^ 4
    const [left, right] = columns[index % 8]
    const [top, bottom] = rows[Math.floor(index / 8)]
    return sharp(sheet).extract({left, top, width: right - left + 1, height: bottom - top + 1})
      .resize(312, 512, {fit: 'fill'})
      .sharpen({sigma: 0.65, m1: 0.4, m2: 0.65})
      .webp({quality: 95})
      .toBuffer()
  }))
  await fs.mkdir(output, {recursive: true})
  await Promise.all(tiles.map((tile, n) => fs.writeFile(path.join(output, n + '.webp'), tile)))
}

build(process.argv[2]).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})

# Every grown land (up-<land>-1..9 of the codex set) in the colour of what it yields, so that wood, clay, pasture, corn
# and ore are told apart at a glance however many houses stand there. Light and shade stay; gold and lit windows too.
#   python tools/catan-tint.py <folder of untinted pictures> [--take]
# --take first copies the pictures of dist/art/catan-codex into that folder (after new ones were painted or made).
# Always made from the untinted ones, so it can be run again. Prints how far apart the five lands are, before and after.
import glob, os, shutil, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
DIST = 'dist/art/catan-codex/'
LANDS = {'wood': ((44, 112, 44), .86), 'brick': ((222, 88, 46), 1.0), 'wool': ((150, 214, 78), 1.16), 'grain': ((244, 186, 40), 1.08), 'ore': ((132, 152, 190), 1.06)}
bound = lambda v: 0 if v < 0 else 1 if v > 1 else v

def tint(job):
    src, out = job; _, land, step, _ = os.path.basename(out)[:-5].split('-')
    i = Image.open(src).convert('RGBA'); px = i.load(); (R, G, B), bright = LANDS[land]; full = .3 * R + .59 * G + .11 * B
    for y in range(i.height):
        # The land in front shows its colour most; what stands at the back keeps more of its own.
        low = bound((y / i.height - .30) / .25)
        for x in range(i.width):
            r, g, b, a = px[x, y]
            if not a: continue
            l = .3 * r + .59 * g + .11 * b
            gold = bound((r - b - 70) / 60) * bound((l - 95) / 60) if land != 'grain' else bound((l - 175) / 50)
            k = (.40 + .24 * low) * (1 - .85 * gold) * bound(l / 40)
            v = l * bright / full; q = (R * v, G * v, B * v); top = max(q)
            if top > 245: q = [c + (255 - c) * bound((top - 245) / 200) for c in (min(245, n) for n in q)]
            px[x, y] = tuple(min(255, round(c * (1 - k) + d * k)) for c, d in zip((r, g, b), q)) + (a,)
    i.save(out, quality=88, method=5)

def lab(c):
    c = [v / 255 for v in c]; c = [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
    f = [sum(m * v for m, v in zip(row, c)) for row in ((.4124 / .9505, .3576 / .9505, .1805 / .9505), (.2126, .7152, .0722), (.0193 / 1.089, .1192 / 1.089, .9505 / 1.089))]
    f = [v ** (1 / 3) if v > .008856 else 7.787 * v + 16 / 116 for v in f]; return 116 * f[1] - 16, 500 * (f[0] - f[1]), 200 * (f[1] - f[2])

def apart(folder):
    worst = {}
    for step in range(1, 10):
        seen = {}
        for land in LANDS:
            i = Image.open(f'{folder}up-{land}-{step}-tilt.webp').convert('RGBA').crop((40, 110, 360, 420)); p = [c for c in i.getdata() if c[3] > 250]; seen[land] = lab([sum(c[n] for c in p) / len(p) for n in range(3)])
        pairs = sorted((sum((a - b) ** 2 for a, b in zip(seen[m], seen[n])) ** .5, m + '/' + n) for m in LANDS for n in LANDS if m < n); worst[step] = f'{pairs[0][0]:.0f} {pairs[0][1]}'
    return worst

if __name__ == '__main__':
    keep = sys.argv[1].rstrip('/\\') + '/'; os.makedirs(keep, exist_ok=True)
    if '--take' in sys.argv:
        for f in glob.glob(DIST + 'up-*.webp'): shutil.copy2(f, keep)
    with ProcessPoolExecutor(3) as pool: list(pool.map(tint, [(f, DIST + os.path.basename(f)) for f in glob.glob(keep + 'up-*.webp')]))
    print('closest two lands, before:', apart(keep)); print('closest two lands, now:   ', apart(DIST))

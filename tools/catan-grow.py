# python tools/catan-grow.py <folder with the png files of catan-render.cjs (grow-*)>
# The lands that prosper, dist/art/catan/up-<land>-<1..9>-<tilt|top>.webp: the rendered land, richer with every step, with
# a made road around the number, the works of its trade and a golden rim with lights; from the fourth step on a watchtower, a castle and a golden palace; then the palace with a second one beside it, by lamp light, and with a feast.
# A third argument makes only the steps from there on.
import importlib, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
feast = importlib.import_module('catan-grand').feast
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist/art/catan')
W, H, K, N = 400, 438, 400 / 115.5, 2            # size of the picture, pixels for a unit of the map, drawn N times as large
RISE = .72
# What stands where: [step of the picture, x, y of its foot on the slanted map, width], from the back to the front.
SCENES = {
    1: [(1, -25, -17, 40), (1, 27, -15, 34), (1, -2, 32, 36)],
    2: [(2, 22, -19, 56), (1, -27, -15, 40), (1, 29, 20, 34), (1, -27, 24, 36)],
    3: [(3, 13, -20, 64), (2, -27, -12, 48), (1, 33, 19, 36), (2, -19, 31, 42), (1, 14, 33, 32)],
    4: [(3, -22, -17, 56), (4, 20, -18, 60), (2, 33, 16, 40), (1, -34, 15, 30), (4, -21, 33, 42), (2, 16, 34, 38)],
    5: [(5, 3, -19, 60), (3, -32, -5, 42), (4, 33, -5, 44), (2, 34, 20, 34), (4, -32, 22, 38), (3, -11, 34, 34), (2, 15, 34, 30)],
    6: [(6, 2, -19, 70), (3, -35, -2, 46), (3, 36, -1, 46), (4, -34, 23, 42), (4, 34, 23, 42), (3, -12, 35, 36), (2, 15, 35, 32)],
    7: [(6, 2, -19, 80), (3, -35, -1, 54), (3, 36, 0, 54), (4, -36, 25, 42), (4, 36, 25, 42), (3, -13, 38, 42), (2, 16, 38, 42)],
}
SCENES[8] = SCENES[9] = SCENES[7]
# What the walls of the towers and castles are built of: the trade of the land. The roofs keep their colour.
WALL = {'wood': (1.30, .98, .68), 'brick': (1.62, 1.16, .90), 'wool': (1.50, 1.46, 1.34), 'grain': (1.52, 1.30, .88), 'ore': (.98, 1.08, 1.24)}
GOLD = {4: '#ffcf4d', 5: '#ffd75e', **dict.fromkeys((6, 7, 8, 9), '#ffe27a')}
TONE = {'wood': (1.25, 1.16), 'brick': (1.22, 1.12), 'wool': (1.25, 1.10), 'grain': (1.22, 1.12), 'ore': (1.30, 1.20)}
ROAD = {1: ('#8d6a42', '#b98f5d'), 2: ('#75604a', '#cdb187'), 3: ('#6d675f', '#e0d6c0'), 4: ('#6d675f', '#ece3cf'), 5: ('#7b6a45', '#f3e6c0'), **dict.fromkeys((6, 7, 8, 9), ('#8a5a12', '#ffd866'))}


def built(land, n, folder):
    img = Image.open(f'{folder}/grow-{land}-{n}.png').convert('RGBA')
    if n < 4: return img
    a = img.getchannel('A'); rgb = img.convert('RGB'); grey = rgb.convert('HSV').getchannel('S').point(lambda v: max(0, min(255, (70 - v) * 6)))
    wall = Image.merge('RGB', [c.point(lambda v, k=k: min(255, round(v * k))) for c, k in zip(rgb.split(), WALL[land])])
    rgb = ImageEnhance.Brightness(Image.composite(wall, rgb, grey)).enhance(1.12).convert('RGBA'); rgb.putalpha(a); return rgb


def hue(i, land, step):
    # However much is built on it, the land keeps the colour of what it yields; gold and lit windows stay.
    (R, G, B), bright = importlib.import_module('catan-tint').LANDS[land]; full = .3 * R + .59 * G + .11 * B; px = i.load()
    for y in range(i.height):
        for x in range(i.width):
            r, g, b, a = px[x, y]
            if not a: continue
            l = .3 * r + .59 * g + .11 * b; gold = max(0, min(1, (r - b - 95) / 60)) if land != 'grain' else 0
            k = .52 * (1 - .9 * gold); v = l * bright * 1.05 / full
            px[x, y] = tuple(min(255, round(c * (1 - k) + d * v * k)) for c, d in zip((r, g, b), (R, G, B))) + (a,)
    return i


def evening(i, step):
    # Dusk: everything a little darker and bluer, the gold and the lit windows glow.
    a = i.getchannel('A'); rgb = i.convert('RGB'); r, g, b = rgb.split()
    warm = ImageChops.subtract(r, b).point(lambda v: max(0, min(255, (v - 85) * 5))); lit = ImageChops.multiply(warm, rgb.convert('L').point(lambda v: max(0, min(255, (v - 120) * 4))))
    k = (.80, .84, 1.02) if step == 8 else (.76, .80, .98); dusk = Image.merge('RGB', [c.point(lambda v, q=q: min(255, round(v * q))) for c, q in zip((r, g, b), k)])
    out = Image.composite(rgb, dusk, lit).convert('RGBA'); out.putalpha(a)
    glow = Image.new('RGBA', i.size, (255, 196, 84, 0)); glow.putalpha(ImageChops.multiply(lit.filter(ImageFilter.GaussianBlur(7)).point(lambda v: min(255, v * 2)), a).point(lambda v: v * 5 // 9)); out.alpha_composite(glow); return out


def make(land, step, view, folder):
    tilt = view == 'tilt'; rise = RISE if tilt else 1; cx, cy = W / 2, (79.75 if tilt else 63.25) * K
    at = lambda x, y: ((cx + x * K) * N, (cy + y * (1 if tilt else 1 / RISE) * K) * N)
    base = Image.open(f'{ART}/land-{land}-0-{view}.webp').convert('RGBA'); alpha = base.getchannel('A')
    full = min(step, 3); colour, light = TONE[land]; pic = base.convert('RGB')
    pic = ImageEnhance.Brightness(ImageEnhance.Color(pic).enhance(1 + (colour - 1) * full / 2)).enhance(1 + (light - 1) * (full / 3 + max(0, step - 3) * .12)).convert('RGBA'); pic.putalpha(alpha)
    pic = pic.resize((W * N, H * N), Image.LANCZOS)
    over = Image.new('RGBA', pic.size); d = ImageDraw.Draw(over)
    hexagon = lambda r: [((cx + r * a * K) * N, (cy + r * b * rise * K) * N) for a, b in ((0, -1), (.866, -.5), (.866, .5), (0, 1), (-.866, .5), (-.866, -.5))]
    # The road: a ring around the number with ways to the corners, of earth, then gravel, then pale stone.
    dark, pale = ROAD[step]; wide = (4.5, 6, 7.5, 8, 8.5, 9, 9, 9, 9)[step - 1]
    for c, w in ((dark, wide + 2.2), (pale, wide)):
        x, y = at(0, 8); r, q = (20 + w / 2) * K * N, (20 + w / 2) * K * N * rise
        d.ellipse((x - r, y - q, x + r, y + q), outline=c, width=round(w * K * N * .86))
        for a, b in hexagon(50)[::2] if step < 3 else hexagon(50):
            n = math.hypot(a - x, b - y); d.line((x + (a - x) * .42, y + (b - y) * .42, a, b), fill=c, width=round(w * K * N * .62))
    if step >= 3:                                 # joints between the stones
        for i in range(26):
            t = i / 26 * math.tau; x, y = at(0, 8); d.line([(x + math.cos(t) * r * K * N, y + math.sin(t) * r * K * N * rise) for r in (20, 27)], fill='#9a907c' if step < 6 else '#b07a1c', width=3)
    if step > 1:                                  # the rim: a hedge or wall of the trade, then gold
        for r, c, w in ((45.5, '#2c2113', 4.2), (45.5, {2: '#d8c7a0', 3: '#ffcf4d', **GOLD}[step], 2.4 if step < 5 else 3.2)): d.line(hexagon(r) + hexagon(r)[:2], fill=c, width=round(w * K * N), joint='curve')
    shade = Image.new('RGBA', over.size, (20, 14, 6, 0)); shade.putalpha(over.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: v // 3))
    pic.alpha_composite(shade, (0, 4)) if False else pic.alpha_composite(shade)
    pic.alpha_composite(over)
    pic.putalpha(ImageChops.lighter(alpha.resize(pic.size, Image.LANCZOS), Image.new('L', pic.size)))
    def put(img, x, y, wide):
        px, py = at(x, y); s = round(wide * K * N); i = img.convert('RGBa').resize((s, s), Image.LANCZOS).convert('RGBA'); pic.alpha_composite(i, (max(0, round(px - s / 2)), max(0, round(py - s * .69))))
    if step >= 3:                                 # lamps on the corners, and their light
        glow = Image.new('RGBA', pic.size); g = ImageDraw.Draw(glow); r = (2.3 + .35 * (step - 3)) * K * N
        for a, b in hexagon(45.5): g.ellipse((a - r * 3, b - r * 3, a + r * 3, b + r * 3), fill=(255, 205, 90, 190))
        pic.alpha_composite(glow.filter(ImageFilter.GaussianBlur(16))); g = ImageDraw.Draw(pic)
        for a, b in hexagon(45.5): g.ellipse((a - r, b - r, a + r, b + r), fill='#fff3b8', outline='#8a5a12', width=4)
    for n, x, y, wide in sorted(SCENES[step], key=lambda v: v[2]): put(built(land, n, folder), x, y, wide)
    pic = pic.convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA')
    if step > 6: pic = hue(pic, land, step)
    if step > 7: pic = evening(pic, step)
    if step == 9: pic = feast(pic, view, land)
    pic.save(f'{ART}/up-{land}-{step}-{view}.webp', quality=82, method=5)


if __name__ == '__main__':
    for land in TONE:
        for step in range(int(sys.argv[2]) if len(sys.argv) > 2 else 1, 10):
            for view in ('tilt', 'top'): make(land, step, view, sys.argv[1])

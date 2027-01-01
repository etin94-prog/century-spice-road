# python tools/catan-grow.py <folder with the png files of catan-render.cjs (grow-*)>
# The lands that prosper, dist/art/catan/up-<land>-<1..3>-<tilt|top>.webp: the rendered land, richer with every step, with
# a made road around the number, the works of its trade, and at last a golden rim with lights.
import math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
ART = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist/art/catan')
W, H, K, N = 400, 438, 400 / 115.5, 2            # size of the picture, pixels for a unit of the map, drawn N times as large
RISE = .72
# What stands where: [step of the picture, x, y of its foot on the slanted map, width], from the back to the front.
SCENES = {
    1: [(1, -25, -17, 40), (1, 27, -15, 34), (1, -2, 32, 36)],
    2: [(2, 22, -19, 56), (1, -27, -15, 40), (1, 29, 20, 34), (1, -27, 24, 36)],
    3: [(3, 13, -20, 64), (2, -27, -12, 48), (1, 33, 19, 36), (2, -19, 31, 42), (1, 14, 33, 32)],
}
TONE = {'wood': (1.25, 1.16), 'brick': (1.22, 1.12), 'wool': (1.25, 1.10), 'grain': (1.22, 1.12), 'ore': (1.30, 1.20)}
ROAD = {1: ('#8d6a42', '#b98f5d'), 2: ('#75604a', '#cdb187'), 3: ('#6d675f', '#e0d6c0')}


def make(land, step, view, folder):
    tilt = view == 'tilt'; rise = RISE if tilt else 1; cx, cy = W / 2, (79.75 if tilt else 63.25) * K
    at = lambda x, y: ((cx + x * K) * N, (cy + y * (1 if tilt else 1 / RISE) * K) * N)
    base = Image.open(f'{ART}/land-{land}-0-{view}.webp').convert('RGBA'); alpha = base.getchannel('A')
    colour, light = TONE[land]; pic = base.convert('RGB')
    pic = ImageEnhance.Brightness(ImageEnhance.Color(pic).enhance(1 + (colour - 1) * step / 2)).enhance(1 + (light - 1) * step / 3).convert('RGBA'); pic.putalpha(alpha)
    pic = pic.resize((W * N, H * N), Image.LANCZOS)
    over = Image.new('RGBA', pic.size); d = ImageDraw.Draw(over)
    hexagon = lambda r: [((cx + r * a * K) * N, (cy + r * b * rise * K) * N) for a, b in ((0, -1), (.866, -.5), (.866, .5), (0, 1), (-.866, .5), (-.866, -.5))]
    # The road: a ring around the number with ways to the corners, of earth, then gravel, then pale stone.
    dark, pale = ROAD[step]; wide = (4.5, 6, 7.5)[step - 1]
    for c, w in ((dark, wide + 2.2), (pale, wide)):
        x, y = at(0, 8); r, q = (20 + w / 2) * K * N, (20 + w / 2) * K * N * rise
        d.ellipse((x - r, y - q, x + r, y + q), outline=c, width=round(w * K * N * .86))
        for a, b in hexagon(50)[::2] if step < 3 else hexagon(50):
            n = math.hypot(a - x, b - y); d.line((x + (a - x) * .42, y + (b - y) * .42, a, b), fill=c, width=round(w * K * N * .62))
    if step == 3:                                 # joints between the stones
        for i in range(26):
            t = i / 26 * math.tau; x, y = at(0, 8); d.line([(x + math.cos(t) * r * K * N, y + math.sin(t) * r * K * N * rise) for r in (20, 27)], fill='#9a907c', width=3)
    if step > 1:                                  # the rim: a hedge or wall of the trade, then gold
        for r, c, w in ((45.5, '#2c2113', 4.2), (45.5, {2: '#d8c7a0', 3: '#ffcf4d'}[step], 2.4)): d.line(hexagon(r) + hexagon(r)[:2], fill=c, width=round(w * K * N), joint='curve')
    shade = Image.new('RGBA', over.size, (20, 14, 6, 0)); shade.putalpha(over.getchannel('A').filter(ImageFilter.GaussianBlur(5)).point(lambda v: v // 3))
    pic.alpha_composite(shade, (0, 4)) if False else pic.alpha_composite(shade)
    pic.alpha_composite(over)
    pic.putalpha(ImageChops.lighter(alpha.resize(pic.size, Image.LANCZOS), Image.new('L', pic.size)))
    def put(img, x, y, wide):
        px, py = at(x, y); s = round(wide * K * N); i = img.convert('RGBa').resize((s, s), Image.LANCZOS).convert('RGBA'); pic.alpha_composite(i, (max(0, round(px - s / 2)), max(0, round(py - s * .69))))
    for n, x, y, wide in sorted(SCENES[step], key=lambda v: v[2]): put(Image.open(f'{folder}/grow-{land}-{n}.png').convert('RGBA'), x, y, wide)
    if step == 3:                                 # lamps on the corners, and their light
        glow = Image.new('RGBA', pic.size); g = ImageDraw.Draw(glow); r = 2.3 * K * N
        for a, b in hexagon(45.5): g.ellipse((a - r * 3, b - r * 3, a + r * 3, b + r * 3), fill=(255, 205, 90, 190))
        pic.alpha_composite(glow.filter(ImageFilter.GaussianBlur(16))); g = ImageDraw.Draw(pic)
        for a, b in hexagon(45.5): g.ellipse((a - r, b - r, a + r, b + r), fill='#fff3b8', outline='#8a5a12', width=4)
    pic.convert('RGBa').resize((W, H), Image.LANCZOS).convert('RGBA').save(f'{ART}/up-{land}-{step}-{view}.webp', quality=82, method=5)


for land in TONE:
    for step in (1, 2, 3):
        for view in ('tilt', 'top'): make(land, step, view, sys.argv[1])

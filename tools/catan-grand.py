# The three richest steps of a land (up-<land>-7..9), after the golden palace: the great palace of the night set on the
# ground of the codex set, 7 by day, 8 with every lamp lit, 9 with a feast and fireworks over it.
# python tools/catan-grand.py   writes dist/art/catan-codex/up-*-[789]-*.webp
import math, random
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops, ImageDraw, ImageFilter
ART = 'dist/art/catan-'
bound = lambda v: 0 if v < 0 else 1 if v > 1 else v
warmth = lambda r, g, b: bound((r - b - 60) / 70) * bound((r * .3 + g * .59 + b * .11 - 70) / 60)   # gold, lit windows, walls
cool = lambda r, g, b: bound((max(g, b) - r - 4) / 26)                                                # grass, trees, snow by night

def mean(i, weight):
    w, h = i.size; px = i.load(); n = [0, 0, 0]; c = .001
    for y in range(int(h * .5), h - 30, 2):
        for x in range(20, w - 20, 2):
            r, g, b, a = px[x, y]
            if a > 250: k = weight(r, g, b); n[0] += r * k; n[1] += g * k; n[2] += b * k; c += k
    return [v / c for v in n]

def feast(i, view, seed):
    w, h = i.size; rnd = random.Random(seed); big = Image.new('RGBA', (w * 2, h * 2)); d = ImageDraw.Draw(big)
    for x, y, r, color in ((88, 78, 46, (255, 214, 92)), (322, 62, 52, (255, 150, 170)), (268, 24, 24, (255, 250, 215)), (48, 132, 28, (150, 225, 255))) if view == 'tilt' else ((82, 112, 46, (255, 214, 92)), (326, 120, 50, (255, 150, 170)), (196, 44, 30, (255, 250, 215)), (330, 330, 30, (150, 225, 255))):
        for ring, n in ((1, 16), (.58, 10)):
            turn = rnd.random()
            for k in range(n):
                a = (k + turn) / n * math.tau; p = lambda t: (2 * (x + math.cos(a) * r * ring * t), 2 * (y + math.sin(a) * r * ring * t + r * .12 * t * t))
                for t in range(8): u, v = .3 + t * .085, .3 + (t + 1) * .085; d.line([p(u), p(v)], fill=color + (70 + t * 24,), width=2 + t // 2)
                e = p(1); d.ellipse((e[0] - 5, e[1] - 5, e[0] + 5, e[1] + 5), fill=tuple((c + 255) // 2 for c in color) + (255,))
    fire = big.resize((w, h), Image.LANCZOS); glow = fire.filter(ImageFilter.GaussianBlur(5))
    aura = Image.new('RGBA', (w, h), (255, 205, 90, 0)); m = Image.new('L', (w, h)); ImageDraw.Draw(m).ellipse((70, 22, 330, 262) if view == 'tilt' else (70, 30, 330, 270), fill=62); fade = Image.linear_gradient('L').resize((w, 60)); whole = Image.new('L', (w, h), 255); whole.paste(fade, (0, 0)); aura.putalpha(ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(30)), whole))
    out = aura.copy(); out.alpha_composite(i)
    # Golden light falls on the land itself as well.
    light = Image.new('RGBA', (w, h), (255, 196, 80, 0)); light.putalpha(ImageChops.multiply(m.filter(ImageFilter.GaussianBlur(40)).point(lambda v: v // 3), i.getchannel('A'))); out.alpha_composite(light)
    out.alpha_composite(glow); out.alpha_composite(fire); return out

def make(job):
    land, view = job; clay = land in ('brick', 'grain')
    night = Image.open(f'{ART}night/up-{land}-6-{view}.webp').convert('RGBA'); day = Image.open(f'{ART}codex/land-{land}-0-{view}.webp').convert('RGBA').resize(night.size, Image.LANCZOS)
    have = mean(night, (lambda r, g, b: 1 - warmth(r, g, b)) if clay else cool); want = mean(day, lambda r, g, b: 1)
    if land == 'brick': want = [v * 1.12 for v in want]
    # The rim of the codex tiles: what lies within a few pixels of the lower edge.
    edge = Image.open(f'{ART}codex/up-{land}-6-tilt.webp' if view == 'tilt' else f'{ART}codex/up-wood-6-top.webp').convert('RGBA'); solid = edge.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    band = 9 if view == 'tilt' else 6; inner = ImageChops.offset(solid, 0, -band); inner.paste(0, (0, solid.height - band, solid.width, solid.height))
    rim = ImageChops.subtract(solid, inner); rim.paste(0, (0, 0, solid.width, int(solid.height * (.6 if view == 'tilt' else .74)))); rim = ImageChops.multiply(rim.filter(ImageFilter.GaussianBlur(.8)), edge.getchannel('A'))
    for step, k in ((7, .68), (8, .2), (9, .1)):
        i = night.copy(); px = i.load()
        for y in range(i.height):
            for x in range(i.width):
                r, g, b, a = px[x, y]
                if not a: continue
                l = (.3 * r + .59 * g + .11 * b) / 255; earth = (1 - warmth(r, g, b)) * bound((r - b + 10) / 40) if clay else cool(r, g, b)
                near = [c * t / max(18, s) for c, s, t in zip((r, g, b), have, want)]           # the ground in the colours of the day
                up = (l ** .78) / max(l, .01); lit = [r * up, g * up, b * up * (1 if b < r else .9)]  # buildings only a little lighter
                day_ = [q * (1 - earth) + n * earth for n, q in zip(near, lit)]; top = max(day_)
                if top > 228: day_ = [c * (228 + (top - 228) * .2) / top for c in day_]
                px[x, y] = tuple(min(255, round(c * (1 - k) + d * k)) for c, d in zip((r, g, b), day_)) + (a,)
        i.paste(Image.composite(edge, i, rim), (0, 0), rim)
        if step == 9: i = feast(i, view, land)
        i.save(f'{ART}codex/up-{land}-{step}-{view}.webp', quality=88, method=5)

if __name__ == '__main__':
    with ProcessPoolExecutor(3) as pool: list(pool.map(make, [(l, v) for l in ('wood', 'brick', 'wool', 'grain', 'ore') for v in ('tilt', 'top')]))

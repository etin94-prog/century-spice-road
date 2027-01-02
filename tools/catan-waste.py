# The desert as a place where nothing grows: today's picture bleached to ash, cracked, with bones and a dead tree on it.
#   python tools/catan-waste.py <from folder> <to folder>     reads and writes land-desert-0-tilt.webp and land-desert-0-top.webp
# Start from the sunny pictures (git show 5927b984:dist/art/...): run on its own result it would only get darker.
import math, os, random, sys
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter
K = 4
def waste(path, tilt):
    im = Image.open(path).convert('RGBA'); W, H = im.size; a = im.getchannel('A')
    rgb = ImageEnhance.Color(im.convert('RGB')).enhance(.3)
    rgb = ImageChops.multiply(rgb, Image.new('RGB', im.size, (205, 184, 166)))
    rgb = ImageEnhance.Contrast(ImageEnhance.Brightness(rgb).enhance(.93)).enhance(1.22)
    big = Image.new('RGBA', (W * K, H * K)); d = ImageDraw.Draw(big); rnd = random.Random(5)
    Y = (lambda y: 276 + (y - 276) * .72) if tilt else (lambda y: 219 + (y - 276))
    P = lambda x, y: (x * K, Y(y) * K)
    # Dried ground: cracks that fork.
    def crack(x, y, turn, left, w):
        pts = [(x, y)]
        for _ in range(left):
            turn += rnd.uniform(-.38, .38); x += math.cos(turn) * 13; y += math.sin(turn) * 13
            if abs(x - 200) / 158 + 0 > 1 or abs(x - 200) * .577 + abs(y - 276) > 178: break
            pts.append((x, y))
            if rnd.random() < .2 and w > 1.4: crack(x, y, turn + rnd.choice([-1, 1]) * rnd.uniform(.7, 1.2), left // 2, w * .7)
        if len(pts) > 1:
            d.line([(px * K + K, py * K + K * 1.3) for px, py in [(q[0], Y(q[1])) for q in pts]], fill=(240, 226, 204, 90), width=int(w * K * .8), joint='curve')
            d.line([P(*q) for q in pts], fill=(58, 42, 34, 175), width=int(w * K), joint='curve')
    for x, y, t in [(200, 330, .4), (200, 330, 2.7), (205, 325, 4.6), (120, 300, 2.2), (285, 300, .9), (160, 395, .2), (250, 395, 2.4), (100, 240, 5.2), (300, 245, 5.8)]: crack(x, y, t, 6, 1.9)
    INK, BONE, LIT, SHADE = (40, 28, 22, 255), (226, 214, 190, 255), (252, 246, 230, 255), (160, 142, 118, 255)
    def oval(x, y, rx, ry, fill, line=0): d.ellipse([(x - rx) * K, (y - ry) * K, (x + rx) * K, (y + ry) * K], fill=fill, outline=INK if line else None, width=int(line * K))
    # A skull with horns, half in the sand.
    def skull(x, y, k):
        oval(x + 6 * k, y + 17 * k, 30 * k, 8 * k, (40, 28, 22, 110))
        for s in (-1, 1):
            horn = [(x + s * 14 * k, y - 10 * k), (x + s * 30 * k, y - 14 * k), (x + s * 39 * k, y - 27 * k), (x + s * 37 * k, y - 40 * k)]
            for w, c in ((11, INK), (7.5, SHADE), (3.5, BONE)): d.line([(px * K, py * K) for px, py in horn], fill=c, width=int(w * k * K), joint='curve')
        d.polygon([(px * K, py * K) for px, py in [(x - 20 * k, y - 10 * k), (x + 20 * k, y - 10 * k), (x + 12 * k, y + 20 * k), (x - 12 * k, y + 20 * k)]], fill=INK)
        oval(x, y - 9 * k, 22 * k, 16 * k, BONE, 2.4); oval(x - 5 * k, y - 15 * k, 12 * k, 6 * k, LIT)
        d.polygon([(px * K, py * K) for px, py in [(x - 15 * k, y - 2 * k), (x + 15 * k, y - 2 * k), (x + 9 * k, y + 18 * k), (x - 9 * k, y + 18 * k)]], fill=BONE)
        d.polygon([(px * K, py * K) for px, py in [(x + 4 * k, y), (x + 15 * k, y - 2 * k), (x + 9 * k, y + 18 * k), (x + 3 * k, y + 18 * k)]], fill=SHADE)
        for s in (-1, 1): oval(x + s * 9 * k, y - 4 * k, 6.2 * k, 6.8 * k, INK); oval(x + s * 3 * k, y + 11 * k, 1.8 * k, 3.4 * k, INK)
    # Ribs that stick out of the sand, and a spine.
    def ribs(x, y, k):
        oval(x, y + 4 * k, 38 * k, 8 * k, (40, 28, 22, 100))
        for i in range(5):
            cx = x - 26 * k + i * 13 * k; h = (30 - abs(i - 1.6) * 5) * k
            for w, c in ((7, INK), (4.2, BONE), (1.6, LIT)):
                d.arc([(cx - 9 * k) * K, (y - h) * K, (cx + 13 * k) * K, (y + h * .8) * K], 178, 300, fill=c, width=int(w * k * K))
        for i in range(8): oval(x - 34 * k + i * 9.4 * k, y + 4 * k, 5 * k, 3.6 * k, BONE, 1.3)
    def tree(x, y, k):
        oval(x + 10 * k, y + 1 * k, 24 * k, 5 * k, (40, 28, 22, 100))
        limbs = [([(0, 0), (2, -24), (-2, -46), (3, -70)], 8), ([(1, -26), (17, -42), (20, -60)], 5), ([(17, -42), (31, -49)], 3.4), ([(-1, -42), (-18, -54), (-21, -70)], 4.6), ([(-18, -54), (-31, -56)], 3), ([(1, -58), (12, -72)], 3)]
        for add, c in ((3.2, INK), (0, (112, 98, 86, 255)), (-2.2, (168, 154, 138, 255))):
            for pts, w in limbs: d.line([((x + px * k) * K, (y + py * k) * K) for px, py in pts], fill=c, width=max(K, int((w + add) * k * K)), joint='curve')
    if tilt: tree(92, 236, 1.05); skull(112, 322, .92); ribs(290, 322, .95)
    else: tree(96, 190, .95); skull(112, 268, .92); ribs(290, 274, .95)
    small = big.resize((W, H), Image.LANCZOS); out = rgb.convert('RGBA'); out.alpha_composite(small)
    # What stands on the land may rise over it, like the peaks of the others.
    keep = ImageChops.lighter(a, small.getchannel('A')); out.putalpha(keep)
    return out
if __name__ == '__main__':
    for view in ('tilt', 'top'): waste(os.path.join(sys.argv[1], f'land-desert-0-{view}.webp'), view == 'tilt').save(os.path.join(sys.argv[2], f'land-desert-0-{view}.webp'), quality=88, method=6)

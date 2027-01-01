# The pictures of the Catan island, when an artist (or an image model) paints them anew. Needs Pillow only.
#   python tools/catan-art.py list                  every picture, its size and what it shows
#   python tools/catan-art.py guide <folder>        a large guide per picture: today's picture on the green key colour
#   python tools/catan-art.py snap <png> <name>     a painted guide becomes the game's webp (all four seats at once)
#   python tools/catan-art.py check                 names, sizes, transparency and free corners of all pictures
#   python tools/catan-art.py sheet <out.png>       the lands joined as an island with pieces on it, to look at
# Options: --out=<folder> writes there instead of dist/art/catan, --no-shadow leaves the cast shadow away.
# A guide has the exact frame of its picture, so a painting over it needs no aligning: green (#00ff00) is cut away and
# the magenta (#ff00ff) parts of a piece turn into the colour of each seat with their light and shade kept.
import colorsys, glob, math, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist/art/catan')
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict((a[2:].split('=', 1) + [''])[:2] for a in sys.argv[1:] if a.startswith('--'))
OUT = opts.get('out', HERE)
SEATS = ['#e5202b', '#1c6dff', '#ffc914', '#0fa958']
LAND = {'wood': '목재 숲', 'brick': '벽돌 점토 협곡', 'wool': '양 목초지', 'grain': '곡식 밭', 'ore': '광석 설산', 'desert': '사막', 'gold': '금광'}
PIECE = {'village': ('마을 집', (200, 176)), 'city': ('도시', (260, 234)), 'road0': ('세로 도로', (230, 193)), 'road1': ('왼쪽 위에서 오른쪽 아래로 가는 도로', (230, 193)),
         'road2': ('왼쪽 아래에서 오른쪽 위로 가는 도로', (230, 193)), 'ship': ('배', (210, 177)), 'knight': ('기사', (170, 180))}
PRIZE = {'prize-road': '최장 도로 상 카드', 'prize-army': '최대 기사단 상 카드', 'prize-port': '항구왕 상 카드'}

# name -> (size, kind, what it shows, the files it becomes)
JOBS = {}
for k, text in LAND.items():
    for v in range(1 if k in ('desert', 'gold') else 2):
        for view, angle in (('tilt', '비스듬히 내려다본 모습'), ('top', '바로 위에서 본 모습')):
            n = f'land-{k}-{v}-{view}'
            JOBS[n] = ((400, 438), 'land-' + view, f'{text} {v + 1}안, {angle}', [n])
for k, (text, size) in PIECE.items():
    JOBS[k] = (size, 'piece', text, [f'{k}-{s}' for s in range(4)])
JOBS['robber'] = ((200, 226), 'figure', '도둑', ['robber'])
for k, text in PRIZE.items():
    JOBS[k] = ((300, 400), 'card', text, [k])


def file(name): return os.path.join(HERE, name + '.webp')


def turn(img, hit, seat):
    """Every pixel whose hue hit() accepts takes the hue of `seat`, its light and shade kept."""
    th, ts, tv = colorsys.rgb_to_hsv(*(int(seat[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    px, memo, out = img.load(), {}, img.copy()
    o = out.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            if not a: continue
            key = (r >> 1, g >> 1, b >> 1)
            if key not in memo:
                h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
                memo[key] = tuple(round(c * 255) for c in colorsys.hsv_to_rgb(th, min(1, s * ts / .95), min(1, v * (tv * .6 + .4)))) if s > .22 and hit(h) else None
            if memo[key]: o[x, y] = (*memo[key], a)
    return out


def cut(img):
    """Green goes, and so does its reflection on the edges."""
    img = img.convert('RGBA')
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            r, g, b, a = px[x, y]
            over = g - max(r, b)
            if over <= 0 or not a: continue
            # Only the strong, even key green is background: a meadow or a forest has far more red or far less green in it.
            k = max(0, min(1, (over - 105) / 90)) if g > 130 else 0
            if k: px[x, y] = (r, max(r, b) if k > .15 else g, b, round(a * (1 - k)))
    return img


def frame_mask(size, view):
    """The hexagon of a land with a soft rim. In the tilted picture what stands may rise above its back edge."""
    W, H = size[0] * 2, size[1] * 2
    u, cy, q = W / 2.1, (1.45 if view == 'tilt' else 1.15) * W / 2.1, .72 if view == 'tilt' else 1
    pts = [(W / 2 + math.sin(math.pi / 3 * i) * u, cy - math.cos(math.pi / 3 * i) * u * q) for i in range(6)]
    m = Image.new('L', (W, H), 0)
    d = ImageDraw.Draw(m)
    d.polygon(pts, fill=255)
    if view == 'tilt': d.polygon([pts[5], (pts[5][0], 0), (pts[1][0], 0), pts[1], (W / 2, cy)], fill=255)
    return m.filter(ImageFilter.GaussianBlur(W * .012)).resize(size, Image.LANCZOS)


def shaded(img):
    a = img.getchannel('A')
    w, h = img.size
    s = ImageChops.offset(a.resize((w, max(1, round(h * .55))), Image.LANCZOS).crop((0, 0, w, h)), round(w * .09), round(h * .47))
    s = s.filter(ImageFilter.GaussianBlur(w * .02)).point(lambda v: round(v * .42))
    edge = Image.new('L', (w, h), 0)
    ImageDraw.Draw(edge).rectangle([w * .06, h * .06, w * .94, h * .94], fill=255)
    under = Image.new('RGBA', (w, h), (6, 12, 10, 0))
    under.putalpha(ImageChops.multiply(s, edge.filter(ImageFilter.GaussianBlur(w * .03))))
    under.alpha_composite(img)
    return under


def snap(path, name):
    size, kind, _, files = JOBS[name]
    img = Image.open(path).convert('RGBA')
    want, have = size[0] / size[1], img.width / img.height
    if abs(have / want - 1) > .02:  # a model may only know a few shapes: the guide then stands in the middle of it
        w, h = (round(img.height * want), img.height) if have > want else (img.width, round(img.width / want))
        img = img.crop(((img.width - w) // 2, (img.height - h) // 2, (img.width + w) // 2, (img.height + h) // 2))
    big = img.convert('RGBa').resize((size[0] * 2, size[1] * 2), Image.LANCZOS).convert('RGBA')
    if kind != 'card': big = cut(big)
    done = big.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    if kind.startswith('land'): done.putalpha(ImageChops.multiply(done.getchannel('A'), frame_mask(size, kind[5:])))
    os.makedirs(OUT, exist_ok=True)
    for s, f in enumerate(files):
        pic = turn(done, lambda h: .76 < h < .95, SEATS[s]) if kind == 'piece' else done
        if kind in ('piece', 'figure') and 'no-shadow' not in opts: pic = shaded(pic)
        (pic.convert('RGB') if kind == 'card' else pic).save(os.path.join(OUT, f + '.webp'), quality=86, method=6)
    print('저장:', ', '.join(files))
    bad = [m for f in files for m in problems(f, size, kind, OUT)]
    print('\n'.join('문제: ' + m for m in bad) or '검사 통과')
    return not bad


def problems(f, size, kind, folder):
    p = os.path.join(folder, f + '.webp')
    if not os.path.exists(p): return [f + ' 없음']
    i = Image.open(p).convert('RGBA')
    out = [] if i.size == size else [f'{f} 크기 {i.size}, 필요 {size}']
    a = i.getchannel('A')
    n = sum(a.histogram()[201:]) / (i.width * i.height)
    if kind == 'card': return out + ([] if n > .99 else [f + ' 투명한 부분이 있음'])
    if max(a.getpixel(c) for c in ((0, 0), (i.width - 1, 0), (0, i.height - 1), (i.width - 1, i.height - 1))) > 40: out.append(f + ' 모서리가 투명하지 않음')
    low, high = {'land-tilt': (.38, .80), 'land-top': (.45, .80), 'piece': (.05, .60), 'figure': (.12, .60)}[kind]
    if not low < n < high: out.append(f'{f} 그림이 차지하는 비율 {n:.2f} (기준 {low}~{high})')
    # Nothing may be cut off by the frame (a land fills it to the left and right).
    if kind in ('piece', 'figure') and max(a.crop(b).getextrema()[1] for b in ((0, 0, i.width, 1), (0, 0, 1, i.height), (i.width - 1, 0, i.width, i.height), (0, i.height - 1, i.width, i.height))) > 128: out.append(f + ' 그림이 틀에 잘림')
    return out


def guide(folder):
    os.makedirs(folder, exist_ok=True)
    for n, (size, kind, _, files) in JOBS.items():
        i = Image.open(file(files[0])).convert('RGBA')
        k = 1024 // size[0] + 1
        if kind == 'piece': i = turn(i, lambda h: h < .035 or h > .93, '#ff00ff')
        if kind in ('piece', 'figure'): i.putalpha(i.getchannel('A').point(lambda v: 0 if v < 215 else v))  # without its cast shadow
        back = Image.new('RGBA', (size[0] * k, size[1] * k), '#00ff00')
        back.alpha_composite(i.resize(back.size, Image.LANCZOS))
        back.convert('RGB').save(os.path.join(folder, n + '.png'))
    print(len(JOBS), '장:', os.path.abspath(folder))


def sheet(out):
    k, rows = 3.4, ['wood grain ore'.split(), 'brick wool wood desert'.split(), 'grain ore brick wool gold'.split(), 'wool wood grain ore'.split(), 'brick grain wood'.split()]
    S = Image.new('RGBA', (round(590 * k), round(430 * k)), '#2c7f86')
    def put(n, x, y, w):
        p = os.path.join(OUT, n + '.webp')
        i = Image.open(p if os.path.exists(p) else file(n)).convert('RGBA')
        h = w * i.height / i.width
        S.alpha_composite(i.resize((round(w * k), round(h * k)), Image.LANCZOS), (max(0, round(x * k)), max(0, round(y * k))))
    for r, row in enumerate(rows):
        for c, kind in enumerate(row):
            x, y = 295 + (c - (len(row) - 1) / 2) * 95.26, 95 + r * 59.4
            put(f'land-{kind}-{0 if kind in ("desert", "gold") else (r + c) % 2}-tilt', x - 57.75, y - 79.75, 115.5)
    for n, x, y, w in [('road1-0', 222, 116, 52), ('village-0', 222, 118, 46), ('road0-1', 316, 140, 52), ('city-1', 300, 168, 56), ('road2-2', 190, 228, 52), ('village-2', 168, 234, 46), ('city-3', 368, 236, 56), ('robber', 268, 190, 46), ('knight-0', 232, 276, 34), ('ship-1', 470, 320, 47)]: put(n, x, y, w)
    S.convert('RGB').save(out)
    print(os.path.abspath(out))


if __name__ == '__main__':
    do = args[0] if args else 'list'
    if do == 'list':
        for n, (size, kind, text, files) in JOBS.items(): print(f'{n:20} {size[0]}x{size[1]}  {text}  -> {", ".join(files)}')
    elif do == 'guide': guide(args[1])
    elif do == 'snap': sys.exit(not snap(args[1], args[2]))
    elif do == 'sheet': sheet(args[1])
    elif do == 'check':
        bad = [m for size, kind, _, files in JOBS.values() for f in files for m in problems(f, size, kind, OUT)]
        print('\n'.join(bad) or f'{sum(len(j[3]) for j in JOBS.values())}장 모두 통과')
        sys.exit(bool(bad))

# python tools/catan-webp.py <png folder> [name filter]: the rendered png files of catan-render.cjs as the game's webp files.
import glob, os, re, sys
from PIL import Image, ImageDraw
out = os.path.join(os.path.dirname(__file__), '../dist/art/catan')
WIDTH = {'land': 400, 'city': 260, 'robber': 200, 'village': 200, 'knight': 170, 'ship': 210, 'grow': 160}


def harbours(ship):
    """One harbour for each thing that is traded there: its picture hangs on the sail. 'any' shows all five."""
    art = os.path.join(os.path.dirname(__file__), '../dist/art/table-themes')
    def disc(r, d):
        i = Image.open(os.path.join(art, f'terrain-{r}.webp')).convert('RGB')
        s = min(i.size); i = i.crop(((i.width - s) // 2, (i.height - s) // 2, (i.width + s) // 2, (i.height + s) // 2)).resize((d, d), Image.LANCZOS)
        m = Image.new('L', (d * 4, d * 4), 0); ImageDraw.Draw(m).ellipse((0, 0, d * 4 - 1, d * 4 - 1), fill=255); m = m.resize((d, d), Image.LANCZOS)
        rim = Image.new('RGBA', (d, d), '#3b2410'); rim.putalpha(m)
        for inset, fill in ((.03, '#f0c65a'), (.085, '#3b2410')): k = round(d * (1 - 2 * inset)); c = Image.new('RGB', (k, k), fill); rim.paste(c, (round(d * inset),) * 2, m.resize((k, k)))
        k = round(d * .80); rim.paste(i.resize((k, k), Image.LANCZOS), (round(d * .1),) * 2, m.resize((k, k)))
        return rim
    for r, name in enumerate(['wood', 'brick', 'wool', 'grain', 'ore', 'any']):
        p = ship.copy(); cx, cy = round(p.width * .498), round(p.height * .357)
        for q, d, dx, dy in ([(r, .33, 0, 0)] if r < 5 else [(k, .16, x, y) for k, (x, y) in enumerate([(-.12, -.085), (.12, -.085), (0, 0), (-.12, .09), (.12, .09)])]):
            e = disc(q, round(p.width * d)); p.alpha_composite(e, (round(cx + dx * p.width - e.width / 2), round(cy + dy * p.height - e.height / 2)))
        room = Image.new('RGBA', (240, 200)); room.paste(p.convert('RGBa').resize((230, 192), Image.LANCZOS).convert('RGBA'), (5, 4)); room.save(os.path.join(out, f'port-{name}.webp'), quality=86, method=6)


for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    name = os.path.basename(f)[:-4]
    if not re.search(sys.argv[2] if len(sys.argv) > 2 else '.', name): continue
    if name == 'sea': Image.open(f).convert('RGB').save(os.path.join(out, 'sea.webp'), quality=80, method=6); continue
    if name == 'port': harbours(Image.open(f).convert('RGBA')); continue
    i = Image.open(f).convert('RGBA'); w = WIDTH.get(re.split(r'[-\d]', name)[0], 230)
    if name.startswith('grow'): room = Image.new('RGBA', (w, w)); room.paste(i.convert('RGBa').resize((w - 10, w - 10), Image.LANCZOS).convert('RGBA'), (5, 5)); room.save(os.path.join(out, name + '.webp'), quality=84, method=6); continue
    i.convert('RGBa').resize((w, round(i.height * w / i.width)), Image.LANCZOS).convert('RGBA').save(os.path.join(out, name + '.webp'), quality=84, method=6)

"""Straightens the fitted PS2 stage tiles (run after fit.cjs --write).

fit.cjs places every tile on its own, so neighbours of one road end up a pixel or three apart from the even spacing they
are painted with, which shows as soon as a frame is drawn on them. Here each tile is measured again to a fraction of a
pixel, the spacing of the map is taken from all its roads together, and the tiles of a level stretch share one origin.

usage: python tools/cept-layout-fit/align.py [--write] [stage ...]      (needs numpy, scipy and Pillow)
"""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

ROOT = Path(__file__).resolve().parents[2]
FILE = ROOT / 'dist' / 'cept-layouts.js'
GRID = json.loads((ROOT / 'tools/cept-layout-fit/grid.json').read_text(encoding='utf-8'))
text = FILE.read_text(encoding='utf-8')
layouts = json.loads(text[text.index('['):text.rindex(']') + 1])
images = re.findall(r'"stage":(\d+),"image":"([^"]+)"', (ROOT / 'dist/cept-stage-data.js').read_text(encoding='utf-8'))
images = {int(a): b for a, b in images}
only = [int(a) for a in sys.argv[1:] if a.isdigit()]

SIDE = np.linspace(-1, 1, 45)
GX, GY = np.meshgrid(SIDE, SIDE)
K = np.abs(GX) + np.abs(GY)
FACE, RING = K < .66, (K > .8) & (K < .98)


def measure(light, x, y, s, reach):
    """Best centre near (x, y) for a bright face in a dark frame, to a quarter pixel."""
    best = (-9, x, y)
    for step, span in ((1, reach), (.25, 1)):
        cx, cy = best[1], best[2]
        for oy in np.arange(-span, span + .01, step):
            for ox in np.arange(-span, span + .01, step):
                v = map_coordinates(light, [cy + oy + GY * s / 2, cx + ox + GX * s], order=1, mode='nearest')
                score = np.minimum(v[FACE], .5).mean() - v[RING].mean() - .003 * np.hypot(cx + ox - x, 2 * (cy + oy - y))
                if score > best[0]:
                    best = (score, cx + ox, cy + oy)
    return best


def frame(light, x, y, s, built):
    """How much of a dark frame with a lit face stands at (x, y). A building hides the two far sides of its own."""
    v = map_coordinates(light, [y + GY * s / 2, x + GX * s], order=1, mode='constant', cval=1)
    return min([(v[side & RING] < .17).mean() for side in SIDES[:2 if built else 4]] + [2 * (v[FACE & (GY > 0)] > v[RING].mean() + .05).mean()])


def element(colour, x, y, s):
    """The land painted at (x, y): 0 fire, 1 water, 2 earth, 3 air, or None."""
    r, g, b = [np.median(map_coordinates(colour[:, :, c], [(y + GY * s / 2)[FACE], (x + GX * s)[FACE]], order=1)) for c in range(3)]
    if max(r, g, b) - min(r, g, b) < .03:
        return None
    return 1 if b == max(r, g, b) else 2 if g == max(r, g, b) else 3 if g > r * .6 else 0


SIDES = [(GX > 0) & (GY > 0), (GX < 0) & (GY > 0), (GX > 0) & (GY < 0), (GX < 0) & (GY < 0)]
GOOD = .6
PINS = json.loads((ROOT / 'tools/cept-layout-fit/pins.json').read_text(encoding='utf-8'))

for m in layouts:
    if only and m['stage'] not in only:
        continue
    colour = np.asarray(Image.open(ROOT / 'dist/art/cept-maps' / (images[m['stage']] + '.webp')).convert('RGB'), float) / 255
    light = colour.max(2)
    grid = np.array(GRID[m['stage'] - 1], float)
    old = np.array(m['position'], float) * [6, 4]
    s = m['half'] * 6
    painted = [f == '2' and isinstance(t, int) for f, t in zip(m['fit'], m['types'])]
    links = [(a, b) for a, b in m['edges'] if all(abs(abs(grid[a] - grid[b]) - 1) < .2)]
    for _ in range(2):
        found = [measure(light, x, y, s, 3) if p else (0, x, y) for (x, y), p in zip(old, painted)]
        at = np.array([f[1:] for f in found])
        # Roads whose two ends are level give the spacing.
        steps = [abs(at[a][0] - at[b][0]) for a, b in links if painted[a] and painted[b]
                 and abs((at[a] - at[b])[1] - (grid[a] - grid[b])[1] * s / 2) < 3 and abs((at[a] - at[b])[0] - (grid[a] - grid[b])[0] * s) < 3]
        if len(steps) >= 4:
            s = float(np.mean(sorted(steps)[len(steps) // 5:len(steps) - len(steps) // 5]))
    origin = at - grid * [s, s / 2]
    # Level stretches: linked tiles whose origins agree.
    group = list(range(len(at)))
    def top(i):
        while group[i] != i:
            i = group[i]
        return i
    near = lambda a, b: abs(origin[a][0] - origin[b][0]) < 2.6 and abs(origin[a][1] - origin[b][1]) < 2.3
    for a, b in links:
        if painted[a] and painted[b] and near(a, b):
            group[top(a)] = top(b)
    new = at.copy()
    centre = {}
    for r in set(map(top, range(len(at)))):
        own = [i for i in range(len(at)) if top(i) == r and painted[i]]
        if own:
            centre[r] = np.median(origin[own], 0)
            for i in own:
                new[i] = centre[r] + grid[i] * [s, s / 2]
    # Castles, forts and unpainted lands have no plain face to measure: they join the stretch they stood closest to.
    for i in range(len(at)):
        if painted[i]:
            continue
        beside = [top(b if a == i else a) for a, b in links if i in (a, b) and painted[b if a == i else a]]
        spots = [centre[r] + grid[i] * [s, s / 2] for r in beside]
        spots = [q for q in spots if np.hypot(q[0] - old[i][0], 2 * (q[1] - old[i][1])) < 11]
        if spots:
            new[i] = min(spots, key=lambda q: np.hypot(*(q - old[i])))
    # A tile that stands on no painted tile is looked for beside its neighbours on the road, a step up or down included.
    value = lambda q, i: frame(light, q[0], q[1], s, not isinstance(m['types'][i], int))
    pins = {int(k): v for k, v in PINS.get(str(m['stage']), {}).items()}
    # A pin of null: the picture has no such tile, so the game draws it.
    absent = [i for i, q in pins.items() if q is None]
    pins = {i: q for i, q in pins.items() if q is not None}
    for i, q in pins.items():
        # [tile, dx, dy, up]: a step from another tile, up in pixels.
        x, y = new[q[0]] + [q[1] * s, q[2] * s / 2 - q[3]]
        new[i] = measure(light, x, y, s, 2)[1:]
    sure = {i for i in range(len(at)) if painted[i] or i in pins or value(new[i], i) >= GOOD}
    lost = [i for i in range(len(at)) if i not in sure]
    beside = {i: [b if a == i else a for a, b in m['edges'] if i in (a, b)] for i in lost}
    need = {i: max(GOOD, value(new[i], i) + .2) for i in lost}
    while True:
        best = None
        for i in lost:
            if i in sure:
                continue
            for n in beside[i]:
                if n not in sure:
                    continue
                for dx in (-1, 1):
                    for dy in (-1, 1):
                        for up in range(-20, 21):
                            q = new[n] + [dx * s, dy * s / 2 + up]
                            if any(abs(q[0] - new[o][0]) / s + 2 * abs(q[1] - new[o][1]) / s < 1.6 for o in sure):
                                continue
                            v = value(q, i)
                            if v < need[i]:
                                continue
                            # Joined on both sides is surer than on one, and a small step likelier than a large one.
                            v += .15 * sum(abs(abs(q[0] - new[o][0]) - s) < 3 and abs(q[1] - new[o][1]) < s * 1.4 for o in beside[i] if o in sure) - .004 * abs(up)
                            v += .05 * (np.sign(grid[i] - grid[n]) == [dx, dy]).sum()
                            if best is None or v > best[0]:
                                best = (v, i, q)
        if best is None:
            break
        new[best[1]] = measure(light, best[2][0], best[2][1], s, 1)[1:]
        sure.add(best[1])
    left = [i for i in lost if i not in sure]
    for i in range(len(at)):
        if painted[i] or i not in sure and m['fit'][i] != '1':
            continue
        # What stands on a painted tile is left as painted, a land only once its colour is laid over it.
        land = m['types'][i]
        mark = '2' if not isinstance(land, int) or element(colour, *new[i], s) == land else '1'
        m['fit'] = m['fit'][:i] + mark + m['fit'][i + 1:]
    for i in absent:
        m['fit'] = m['fit'][:i] + '0' + m['fit'][i + 1:]
    if lost:
        print(m['stage'], 'moved', [i for i in lost if i in sure], 'kept', [(i, m['types'][i], round(float(value(new[i], i)), 2)) for i in left])
    moved = np.hypot(*(new - old).T)
    print(f"{m['stage']:2} half {m['half'] * 6:.1f}->{s:.2f}px  groups {len(centre):2}  moved mean {moved.mean():.1f} max {moved.max():.1f} at {int(moved.argmax())}  "
          f"left from measured {np.abs(new - at)[painted].max(initial=0):.1f}", flush=True)
    m['position'] = [[round(x / 6, 3), round(y / 4, 3)] for x, y in new.tolist()]
    m['half'] = round(s / 6, 3)

if '--write' in sys.argv:
    body = ',\n'.join(json.dumps(m, ensure_ascii=False, separators=(',', ':')) for m in layouts)
    FILE.write_text('const CepterLayouts=[\n' + body + '\n];\nif(typeof module!=="undefined")module.exports=CepterLayouts;\n', encoding='utf-8', newline='\n')

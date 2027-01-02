# What stands so high at the back of a land that it hides the edge behind it: palaces, castles, chimneys, peaks.
# The table paints that part once more over the roads (catan-view.js), so a road runs behind a palace and not across it.
#   python tools/catan-cover.py        reads dist/art/catan*/(land|up)-*-tilt.webp and writes dist/catan-cover.js
# Run it whenever such a picture is new or changed (catan-art.py snap does).
import glob, json, os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
DIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist/')
K = 400 / 115.5                    # pixels for a unit of the map
CX, CY = 200, 79.75 * K            # the middle of the land in its picture
TALL, FOOT, WIDE = 13, 9, 10        # units above the edge that count as standing in front, how far below it goes, the least width
edge = lambda x: -39.6 + abs(x) * 19.8 / 47.6

def cover(path):
    a = Image.open(path).convert('RGBA').getchannel('A')
    if a.size != (400, 438): a = a.resize((400, 438))
    px = a.load(); tops = []
    for x in range(-44, 45, 2):
        # Solid from the edge upwards: fireworks and smoke above it hide nothing.
        u = min(399, max(0, round(CX + x * K))); y = v = round(CY + edge(x) * K)
        while y > 0 and px[u, y] > 150: y -= 1
        tops.append((x, (v - y) / K))
    runs, run = [], []
    for x, high in tops + [(99, 0)]:
        if high >= TALL: run.append((x, round(edge(x) - high - 1.5)))
        else:
            if len(run) * 2 >= WIDE:
                # Only the corners of the outline are kept.
                keep = [p for i, p in enumerate(run) if i in (0, len(run) - 1) or p[1] * 2 != run[i - 1][1] + run[i + 1][1]]
                # Its sides lean inwards at the foot: a road goes behind a slope or a wall, not behind a straight cut.
                l, r = run[0][0], run[-1][0]; lean = min(6, (r - l) / 4)
                foot = [(x, round(edge(x) + FOOT)) for x in ([r - lean, 0, l + lean] if l + lean < 0 < r - lean else [r - lean, l + lean])]
                runs.append([round(n, 1) for p in keep + foot for n in p])
            run = []
    return path, runs

def write():
    files = sorted(f for kind in ('land', 'up') for f in glob.glob(DIST + f'art/catan*/{kind}-*-tilt.webp'))
    with ProcessPoolExecutor(3) as pool: found = list(pool.map(cover, files, chunksize=16))
    data = {os.path.relpath(f, DIST + 'art').replace('\\', '/')[:-10]: runs for f, runs in found if runs}
    with open(DIST + 'catan-cover.js', 'w', encoding='utf-8', newline='\n') as out:
        out.write('"use strict";\n// Written by tools/catan-cover.py: [x, y, ...] outlines, from the middle of the land, of what hides the edge behind it.\nwindow.CATAN_COVER = {\n' + ',\n'.join(json.dumps(k) + ': ' + json.dumps(v, separators=(',', ':')) for k, v in data.items()) + '\n};\n')
    return f"{len(files)} pictures, {len(data)} with something tall, {os.path.getsize(DIST + 'catan-cover.js') // 1024} KB"


def hidden(path):
    """How much of the two roads behind this land disappears, 0 to 1."""
    gone = set()
    for run in cover(path)[1]: n = len(run) // 2 - (3 if run[0] < 0 < run[-2] else 2); gone |= {x for x in run[:n * 2:2]}; gone |= set(range(int(min(run[::2])), int(max(run[::2])) + 1, 2))
    return len([x for x in gone if abs(x) <= 44]) / 45


if __name__ == '__main__': print(write())

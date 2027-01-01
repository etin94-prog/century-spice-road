# python tools/catan-webp.py <png folder> [name filter]: the rendered png files of catan-render.cjs as the game's webp files.
import glob, os, re, sys
from PIL import Image
out = os.path.join(os.path.dirname(__file__), '../dist/art/catan')
WIDTH = {'land': 400, 'city': 260, 'robber': 200, 'village': 200, 'knight': 170, 'ship': 210}
for f in sorted(glob.glob(sys.argv[1] + '/*.png')):
    name = os.path.basename(f)[:-4]
    if not re.search(sys.argv[2] if len(sys.argv) > 2 else '.', name): continue
    i = Image.open(f).convert('RGBA'); w = WIDTH.get(re.split(r'[-\d]', name)[0], 230)
    i.convert('RGBa').resize((w, round(i.height * w / i.width)), Image.LANCZOS).convert('RGBA').save(os.path.join(out, name + '.webp'), quality=84, method=6)

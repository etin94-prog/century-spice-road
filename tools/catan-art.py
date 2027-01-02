# The pictures of the Catan island, when an artist (or an image model) paints them anew. Needs Pillow only.
#   python tools/catan-art.py list                  every picture, its size and what it shows
#   python tools/catan-art.py guide <folder>        a large guide per picture: today's picture on the green key colour
#   python tools/catan-art.py snap <png> <name>     a painted guide becomes the game's webp (all four seats at once)
#   python tools/catan-art.py check                 names, sizes, transparency and free corners of all pictures
#   python tools/catan-art.py sheet <out.png>       the lands joined as an island with pieces on it, to look at
#   python tools/catan-art.py --set=<id> lands <out.png>   every land from step 1 to 9 side by side, small, with roads behind
#                                                   it, and how much of those roads each one hides
#   python tools/catan-art.py set <id> "<name>" "<note>"   a new set of pictures to choose from in the game
# Options: --set=<id> works on that set (dist/art/catan-<id>), --no-shadow leaves the cast shadow away.
# Names that start with life- are eight steps of one movement side by side; snd- are sounds (mp3, ogg or wav).
# dist/catan-sets.js, the list the game reads, is written anew after every snap.
# A guide has the exact frame of its picture, so a painting over it needs no aligning: green (#00ff00) is cut away and
# the magenta (#ff00ff) parts of a piece turn into the colour of each seat with their light and shade kept.
import colorsys, glob, importlib, json, math, os, re, shutil, sys, wave
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist/art/catan')
args = [a for a in sys.argv[1:] if not a.startswith('--')]
opts = dict((a[2:].split('=', 1) + [''])[:2] for a in sys.argv[1:] if a.startswith('--'))
SET = opts.get('set', '')
OUT = opts.get('out', HERE + ('-' + SET if SET and SET != 'now' else ''))
LIST = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../dist/catan-sets.js')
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

JOBS['sea'] = ((1600, 1000), 'full', '섬을 둘러싼 바다 바탕', ['sea'])
JOBS['token'] = ((160, 160), 'figure', '숫자가 놓이는 원판 (숫자는 게임이 쓴다)', ['token'])
for k, text in {'wood': '목재', 'brick': '벽돌', 'wool': '양모', 'grain': '곡식', 'ore': '광석', 'any': '무엇이든 3:1'}.items():
    JOBS['port-' + k] = ((240, 200), 'figure', f'항구에 매인 상선, 돛에 {text} 표시', ['port-' + k])
for k, text in {'wood': '목재', 'brick': '벽돌', 'wool': '양모', 'grain': '곡식', 'ore': '광석', 'cloth': '직물', 'paper': '종이', 'coin': '화폐'}.items():
    JOBS['card-' + k] = ((348, 400), 'card', text + ' 자원 카드 그림', ['card-' + k])
for k, text in {'knight': '기사', 'point': '승점', 'road': '도로 건설', 'plenty': '풍년', 'monopoly': '독점', 'trade': '교역 진보', 'science': '과학 진보', 'politics': '정치 진보'}.items():
    JOBS['dev-' + k] = ((348, 400), 'card', text + ' 카드 그림', ['dev-' + k])
JOBS['card-back'] = ((336, 470), 'card', '자원 카드 뒷면', ['card-back'])
JOBS['dev-back'] = ((336, 470), 'card', '발전 카드 뒷면', ['dev-back'])
for k, text in {'sheep': '걷다가 풀을 뜯는 양', 'corn': '바람에 흔들리는 벼 한 포기', 'woodcutter': '그루터기에 도끼질하는 나무꾼', 'digger': '점토를 삽으로 퍼내는 사람', 'miner': '바위를 곡괭이로 캐는 광부',
                'fish': '물 위로 뛰어오르는 물고기', 'dolphin': '물 위로 솟는 돌고래', 'gull': '날갯짓하는 갈매기'}.items():
    JOBS['life-' + k] = ((1280, 160), 'film', text, ['life-' + k])
for k, text in {'walker': '걸어가는 마을 사람', 'cheer': '두 팔을 들고 환호하는 마을 사람', 'weep': '도둑이 온 땅 옆에 서서 눈물을 쏟는 마을 사람', 'bow': '도둑이 온 땅 옆에 엎드려 통곡하는 마을 사람'}.items():
    JOBS['life-' + k] = ((1280, 160), 'film', text, [f'life-{k}-{s}' for s in range(4)])
for k, steps in {'wood': ('통나무 더미', '오두막', '제재소'), 'brick': ('벽돌 더미', '가마', '벽돌 공장'), 'wool': ('울타리', '헛간', '큰 목장'), 'grain': ('볏단', '곳간', '풍차'), 'ore': ('광석 수레', '광산 입구', '제련소')}.items():
    for v, text in enumerate(steps): JOBS[f'grow-{k}-{v + 1}'] = ((160, 160), 'figure', f'주사위로 발전한 땅 {v + 1}단계: {text}', [f'grow-{k}-{v + 1}'])
for k, steps in {'wood': ('벌목장', '오두막 마을', '제재소', '망루 숲마을', '숲의 성', '황금 숲 궁전'), 'brick': ('벽돌터', '가마 마을', '벽돌 공장', '망루 벽돌 마을', '붉은 벽돌 성', '황금 벽돌 궁전'), 'wool': ('울타리 목장', '헛간 목장', '큰 목장', '망루 목장', '흰 양털 성', '황금 목장 궁전'),
                 'grain': ('볏단 들판', '곳간 마을', '풍차 마을', '망루 밀 마을', '들판의 성', '황금 들판 궁전'), 'ore': ('광석 수레', '광산', '제련소', '망루 광산 마을', '산속의 성', '황금 광산 궁전')}.items():
    for v, text in enumerate(steps):
        for view, angle in (('tilt', '비스듬히 내려다본 모습'), ('top', '바로 위에서 본 모습')): JOBS[f'up-{k}-{v + 1}-{view}'] = ((400, 438), 'land-' + view, f'업그레이드된 땅 {v + 1}단계: {text}, {angle}', [f'up-{k}-{v + 1}-{view}'])
# The two sets that can be chosen in the game go on to nine steps (tools/catan-grand.py and catan-grow.py made the first ones).
if SET in ('codex', 'now'):
    for k in ('wood', 'brick', 'wool', 'grain', 'ore'):
        for n, text in ((7, '대궁전'), (8, '등불 켠 대궁전'), (9, '불꽃 축제')):
            for view in ('tilt', 'top'): JOBS[f'up-{k}-{n}-{view}'] = ((400, 438), 'land-' + view, f'업그레이드된 땅 {n}단계: {text}', [f'up-{k}-{n}-{view}'])
SOUNDS = {'grow': ('땅이 발전해 건물이 섬: 망치질 뒤 밝은 소리', 1.5), 'dice': ('주사위가 나무판에 구름', 1.6), 'land': ('나온 땅이 빛남', 1.5), 'cheer': ('마을 사람들의 짧은 환호', 1.5), 'show': ('카드가 떠오름', 1), 'give': ('카드가 손에 들어옴', .8), 'trade': ('교환 성사', 1.5),
          'road': ('도로를 놓음', 1), 'village': ('마을을 놓음', 1), 'city': ('도시를 놓음', 1.5), 'ship': ('배를 띄움', 1.5), 'robber': ('도둑이 움직임', 2), 'recruit': ('기사를 세움', 1.2), 'activate': ('기사가 깨어남', 1.2),
          'life-wood': ('도끼질', 1.5), 'life-brick': ('삽질', 1.5), 'life-wool': ('양 울음', 1.5), 'life-grain': ('벼가 바람에 스침', 1.5), 'life-ore': ('곡괭이질', 1.5),
          'work-wood': ('나온 땅에서 일하는 소리: 도끼질과 쓰러지는 나무', 6), 'work-brick': ('벽돌을 쌓고 흙손으로 긁는 소리, 가마 불', 6), 'work-wool': ('양 떼와 방울', 6), 'work-grain': ('바람에 스치는 이삭과 낫질', 6), 'work-ore': ('갱도의 곡괭이질과 광차', 6)}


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


def index(new=None):
    """The list of sets the game reads: every folder with what is in it."""
    sets = json.loads(re.search(r'= (\[.*\]);', open(LIST, encoding='utf-8').read(), re.S).group(1)) if os.path.exists(LIST) else [{'id': 'now', 'name': '입체 구성품', 'note': '컴퓨터로 깎은 입체 모형 느낌'}]
    if new:
        old = next((s for s in sets if s['id'] == new['id']), None)
        old.update(new) if old else sets.append(new)
    for s in sets: s['files'] = sorted(os.path.basename(f) for f in glob.glob(HERE + ('' if s['id'] == 'now' else '-' + s['id']) + '/*.*') if re.search(r'\.(webp|mp3|ogg|wav)$', f))
    part = f'{LIST}.{os.getpid()}'  # two of these may run side by side
    with open(part, 'w', encoding='utf-8', newline='\n') as f: f.write('// Written by tools/catan-art.py: the sets of pictures and sounds, and what each one holds.\nwindow.CATAN_SETS = ' + json.dumps(sets, ensure_ascii=False, indent=1) + ';\n')
    os.replace(part, LIST)
    return sets


def sound(path, name):
    ext, k = os.path.splitext(path)[1].lower(), name[4:]
    if ext not in ('.mp3', '.ogg', '.wav') or k not in SOUNDS: return print('문제: mp3, ogg, wav 파일과 목록에 있는 이름이 필요함')
    if os.path.getsize(path) > 300000: return print('문제: 300 KB 를 넘음')
    if ext == '.wav':
        with wave.open(path) as w: length = w.getnframes() / w.getframerate()
        if length > SOUNDS[k][1] + .3: return print(f'문제: {length:.1f}초, 길어도 {SOUNDS[k][1]}초')
    os.makedirs(OUT, exist_ok=True)
    for old in glob.glob(os.path.join(OUT, name + '.*')): os.remove(old)
    shutil.copyfile(path, os.path.join(OUT, name + ext))
    index()
    print('저장:', name + ext)
    return True


def film(img, size, grounded):
    """Eight steps, each brought to the same place: what stands keeps its feet on one line."""
    out, side = Image.new('RGBA', size), size[1]
    for i in range(8):
        cell = img.crop((round(img.width * i / 8), 0, round(img.width * (i + 1) / 8), img.height)).convert('RGBa').resize((side, side), Image.LANCZOS).convert('RGBA')
        box = cell.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()
        if not box: continue
        dx = dy = 0
        if grounded: dy = round(side * .95) - box[3]
        else: dx, dy = side // 2 - (box[0] + box[2]) // 2, side // 2 - (box[1] + box[3]) // 2
        put = Image.new('RGBA', (side, side)); put.paste(cell, (dx, dy)); out.paste(put, (i * side, 0))
    return out


def snap(path, name):
    if name.startswith('snd-'): return sound(path, name)
    size, kind, _, files = JOBS[name]
    img = Image.open(path).convert('RGBA')
    want, have = size[0] / size[1], img.width / img.height
    if abs(have / want - 1) > .02:  # a model may only know a few shapes: the guide then stands in the middle of it
        w, h = (round(img.height * want), img.height) if have > want else (img.width, round(img.width / want))
        img = img.crop(((img.width - w) // 2, (img.height - h) // 2, (img.width + w) // 2, (img.height + h) // 2))
    big = img.convert('RGBa').resize((size[0] * 2, size[1] * 2), Image.LANCZOS).convert('RGBA')
    if kind not in ('card', 'full'): big = cut(big)
    done = film(big, size, name[5:] not in ('fish', 'dolphin', 'gull')) if kind == 'film' else big.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    if kind.startswith('land'): done.putalpha(ImageChops.multiply(done.getchannel('A'), frame_mask(size, kind[5:])))
    os.makedirs(OUT, exist_ok=True)
    for s, f in enumerate(files):
        pic = turn(done, lambda h: .76 < h < .95, SEATS[s]) if len(files) == 4 else done
        if kind in ('piece', 'figure') and 'no-shadow' not in opts: pic = shaded(pic)
        (pic.convert('RGB') if kind in ('card', 'full') else pic).save(os.path.join(OUT, f + '.part'), 'WEBP', quality=86, method=6); os.replace(os.path.join(OUT, f + '.part'), os.path.join(OUT, f + '.webp'))
    index()
    if re.match('(land|up)-.*-tilt$', name): tall().write()  # what stands in front of the roads
    print('저장:', ', '.join(files))
    bad = [m for f in files for m in problems(f, size, kind, OUT)]
    print('\n'.join('문제: ' + m for m in bad) or '검사 통과')
    return not bad


def tall():
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); return importlib.import_module('catan-cover')


def lands(out):
    cell, rows = 170, [k for k in LAND if k not in ('desert', 'gold')]
    S = Image.new('RGBA', (cell * 9, cell * len(rows)), '#2c7f86'); d = ImageDraw.Draw(S)
    for r, land in enumerate(rows):
        for n in range(1, 10):
            p = os.path.join(OUT, f'up-{land}-{n}-tilt.webp')
            if not os.path.exists(p): continue
            i = Image.open(p).convert('RGBA'); w = 128; k = w / 115.5; small = i.resize((w, round(w * i.height / i.width)), Image.LANCZOS)
            x0, y0 = (n - 1) * cell + 21, r * cell + 26; cx, cy = x0 + w / 2, y0 + 79.75 * k; S.alpha_composite(small, (x0, y0))
            for a in (-1, 1):
                for color, wide in (('#06100d', 12), ('#e5202b', 8)): d.line((cx, cy - 39.6 * k, cx + a * 47.6 * k, cy - 19.8 * k), fill=color, width=wide)
            m = Image.new('L', S.size); q = ImageDraw.Draw(m)
            for run in tall().cover(p)[1]: q.polygon([(cx + x * k, cy + y * k) for x, y in zip(run[::2], run[1::2])], fill=255)
            front = Image.new('RGBA', S.size); front.alpha_composite(small, (x0, y0)); front.putalpha(ImageChops.multiply(front.getchannel('A'), m)); S.alpha_composite(front)
            share = tall().hidden(p); print(f'up-{land}-{n}: 뒤쪽 도로를 {share:.0%} 가림' + ('  <- 너무 넓음: 높은 부분을 가운데로 모을 것' if share > .45 else ''))
    S.convert('RGB').save(out); print(os.path.abspath(out))


def problems(f, size, kind, folder):
    p = os.path.join(folder, f + '.webp')
    if not os.path.exists(p): return [f + ' 없음']
    try: i = Image.open(p).convert('RGBA')
    except OSError: return [f + ' 파일이 깨짐: 다시 snap 할 것']
    out = [] if i.size == size else [f'{f} 크기 {i.size}, 필요 {size}']
    a = i.getchannel('A')
    n = sum(a.histogram()[201:]) / (i.width * i.height)
    if kind in ('card', 'full'): return out + ([] if n > .99 else [f + ' 투명한 부분이 있음'])
    if kind == 'film':
        side = i.height
        cells = [a.crop((k * side, 0, k * side + side, side)) for k in range(8)]
        for k, c in enumerate(cells):
            if not .03 < sum(c.histogram()[201:]) / side ** 2 < .75: out.append(f'{f} {k + 1}번째 칸이 비었거나 배경이 남음')
            elif max(c.crop(b).getextrema()[1] for b in ((0, 0, 1, side), (side - 1, 0, side, side))) > 128: out.append(f'{f} {k + 1}번째 칸의 그림이 옆 칸으로 넘어감')
        if all(ImageChops.difference(cells[0], c).getbbox() is None for c in cells): out.append(f + ' 여덟 칸이 모두 같아 움직이지 않음')
        return out
    if max(a.getpixel(c) for c in ((0, 0), (i.width - 1, 0), (0, i.height - 1), (i.width - 1, i.height - 1))) > 40: out.append(f + ' 모서리가 투명하지 않음')
    low, high = {'land-tilt': (.38, .80), 'land-top': (.45, .80), 'piece': (.05, .60), 'figure': (.12, .60)}[kind]
    if not low < n < high: out.append(f'{f} 그림이 차지하는 비율 {n:.2f} (기준 {low}~{high})')
    # Nothing may be cut off by the frame (a land fills it to the left and right).
    if kind in ('piece', 'figure') and max(a.crop(b).getextrema()[1] for b in ((0, 0, i.width, 1), (0, 0, 1, i.height), (i.width - 1, 0, i.width, i.height), (0, i.height - 1, i.width, i.height))) > 128: out.append(f + ' 그림이 틀에 잘림')
    return out


def guide(folder):
    os.makedirs(folder, exist_ok=True)
    for n, (size, kind, _, files) in JOBS.items():
        if not os.path.exists(file(files[0])): continue  # tools/catan-guide.cjs draws these
        i = Image.open(file(files[0])).convert('RGBA')
        k = 1024 // size[0] + 1
        if kind == 'piece': i = turn(i, lambda h: h < .035 or h > .93, '#ff00ff')
        if kind in ('piece', 'figure'): i.putalpha(i.getchannel('A').point(lambda v: 0 if v < 215 else v))  # without its cast shadow
        if n == 'sea': i.convert('RGB').save(os.path.join(folder, n + '.png')); continue
        back = Image.new('RGBA', (size[0] * k, size[1] * k), '#00ff00')
        back.alpha_composite(i.resize(back.size, Image.LANCZOS)); i.close()
        back.convert('RGB').save(os.path.join(folder, n + '.png'))
    print(len(glob.glob(folder + '/*.png')), '장:', os.path.abspath(folder))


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
        there = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        for n, (size, kind, text, files) in JOBS.items(): print(f'{"완료" if all(f + ".webp" in there for f in files) else "----"} {n:20} {size[0]}x{size[1]}  {text}  -> {", ".join(files)}')
        for n, (text, most) in SOUNDS.items(): print(f'{"완료" if any("snd-" + n + e in there for e in (".mp3", ".ogg", ".wav")) else "----"} snd-{n:16} 소리 {most}초 이하  {text}')
    elif do == 'set':
        if not re.fullmatch('[a-z]+', args[1]): sys.exit('문제: id 는 영어 소문자만')
        print(', '.join(s['id'] + ' ' + s['name'] for s in index({'id': args[1], 'name': args[2], 'note': args[3] if len(args) > 3 else ''})))
    elif do == 'guide': guide(args[1])
    elif do == 'snap': sys.exit(not snap(args[1], args[2]))
    elif do == 'sheet': sheet(args[1])
    elif do == 'lands': lands(args[1])
    elif do == 'check':
        index(); tall().write()
        have = [(f, size, kind) for size, kind, _, files in JOBS.values() for f in files if os.path.exists(os.path.join(OUT, f + '.webp'))]
        bad = [m for f, size, kind in have for m in problems(f, size, kind, OUT)]
        todo = [n for n, j in JOBS.items() if not all(os.path.exists(os.path.join(OUT, f + '.webp')) for f in j[3])] + ['snd-' + n for n in SOUNDS if not glob.glob(os.path.join(OUT, f'snd-{n}.*'))]
        print('\n'.join(bad) or f'{len(have)}장 모두 통과')
        if todo: print(f'아직 없음 {len(todo)}개 (게임은 지금 그림으로 대신함):', ', '.join(todo))
        sys.exit(bool(bad))

# The pictures of Century's 36 order cards and 45 merchant cards, one of its own for each. Needs Pillow only.
#   python tools/century-art.py list [todo]        every card: name, points or trade, and what its picture shows
#   python tools/century-art.py snap <png> <name>  a painted picture becomes the game's webp and the game uses it at once
#   python tools/century-art.py sheet <out.png> [order|merchant]   all cards side by side as small as in the game
#   python tools/century-art.py check              missing, badly sized and too similar pictures
# dist/century-prints.js, the list the game reads, is written anew after every snap.
import glob, json, os, re, sys, time
from PIL import Image, ImageDraw, ImageOps

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT, LIST = os.path.join(ROOT, 'dist/art/century'), os.path.join(ROOT, 'dist/century-prints.js')
SIZE = (560, 640)
GOODS = ['강황', '사프란', '카다멈', '계피']
ORDERS = '''사막 대상 숙영지를 굽어보는 붉은 벽돌 요새, 저녁노을
푸른 타일 돔의 사마르칸트풍 광장과 거대한 아치문, 한낮
진흙 벽돌 성벽의 작은 오아시스 마을, 야자수와 우물
산길 초소의 낡은 돌탑 하나와 봉화, 이른 아침
절벽을 깎아 만든 장밋빛 사암 신전, 좁은 협곡 사이 빛
호수 한가운데 떠 있는 흰 대리석 여름 궁전, 안개
강가 목조 창고와 갈대배가 늘어선 나루터
계단식 우물 궁전, 기하학 계단이 아래로 이어지는 모습
바람탑이 솟은 사막 도시의 지붕들, 모래빛 오후
눈 덮인 고개 위의 대상 여관, 연기 나는 굴뚝
네 대륙의 깃발이 걸린 큰 원형 시장 건물, 축제날
황금 지붕의 산꼭대기 사원 궁전, 구름 바다 위 일출
검은 현무암 해안 요새, 거센 파도와 등대
성벽 안 오렌지 정원과 분수의 안뜰, 봄
일곱 탑을 가진 왕궁의 정면, 긴 반사 연못과 행렬
밤하늘 아래 등불이 켜진 운하 도시, 돔과 다리
돌기둥이 늘어선 고대 항구 도시, 거대한 범선 입항
열대 밀림 속 바위산 꼭대기의 성채, 폭포
붉은 기와 탑이 층층이 선 동방의 성문, 단풍
해협을 사이에 둔 두 성과 쇠사슬 방책, 갈매기
코끼리 행렬이 들어서는 인도풍 성문, 꽃잎
초록 계단식 차밭 위의 언덕 궁전, 비 갠 뒤
옥빛 타일로 덮인 둥근 영묘, 사이프러스 길
향신료 군도의 화산섬 요새, 산호 바다를 위에서 본 모습
모래 언덕에 반쯤 묻힌 옛 왕성의 폐허, 별밤
베네치아풍 대운하의 총독 궁전, 금빛 노을과 곤돌라
사프란 꽃밭 너머 보이는 낮은 산성, 보랏빛 새벽
다리 위에 집들이 지어진 강 도시, 물레방아
절벽에 매달린 수도원, 밧줄 바구니와 독수리
어촌 위 언덕의 흰 벽 성채, 지중해 햇살
별 모양 성벽의 국경 도시를 하늘에서 내려다본 모습
숲속 호수의 나무 탑 요새와 얼어붙은 물, 겨울
비단 시장의 높은 회랑, 천장 창에서 떨어지는 빛줄기
계피나무 숲 끝의 목조 총독 저택, 장마철 초록
유목민 왕의 화려한 대형 천막 궁전, 초원과 말 떼
소금 호숫가의 흰 성벽 도시, 분홍빛 물과 홍학'''.split('\n')
MERCHANTS = '''젊은 여상인이 붉은 사프란 병을 초록 꼬투리 자루와 맞바꾸는 좌판
늙은 약재상이 작은 저울로 계피 한 묶음의 무게를 재는 손 클로즈업
낙타 등에서 짐을 풀며 흥정하는 사막 안내인
초록 꼬투리를 바닥에 쏟아 놓고 세는 쌍둥이 형제
항구 창고지기가 장부에 도장을 찍는 모습
붉은 실을 금 접시에 담아 보이는 수염 긴 감정사
새벽 들판에서 사프란 꽃을 따는 여인들
소년 짐꾼이 두 바구니를 멜대에 지고 뛰는 골목
계피 껍질을 말아 묶는 장인의 작업대를 위에서 본 모습
두루마리 계약서를 펼친 은행가와 붉은 주머니
배 갑판에서 물건을 바꾸는 선장과 섬 주민
향신료 탑을 원뿔로 쌓아 올리는 시장 아주머니
원숭이가 꼬투리를 훔쳐 달아나는 소란스러운 가게
커다란 강황 자루 다섯 개를 수레에 싣는 장정들
노란 강황 밭에서 뿌리를 캐는 대가족, 언덕 풍경
코끼리를 타고 온 먼 나라의 거상
찻집에서 카드를 놓듯 향신료 접시를 밀어 내는 노인
자루가 찢어져 노란 가루가 쏟아지는 창고, 놀란 고양이
왕실 조향사가 유리 증류기로 향신료를 바꾸는 연금술 공방
산적 출신처럼 보이는 흉터 있는 산길 상인과 나귀
계피 다발을 양손에 든 섬나라 여왕의 사절
눈 덮인 고개에서 털옷을 입고 거래하는 두 상인
온갖 작은 서랍이 벽을 채운 약초 가게의 주인
양탄자 위에 여러 그릇을 벌여 놓은 유목민 부부
아이에게 노란 가루를 한 줌 집어 주는 인자한 할머니
지도와 나침반을 펴 놓고 흥정하는 탐험가
절구가 줄지어 선 방앗간에서 일하는 사람들
해 질 녘 모닥불 곁에서 계피를 건네는 대상 대장
등불을 든 밤 시장의 가면 쓴 상인
이슬 맺힌 카다멈 숲에서 꼬투리를 따는 농부
강황 뿌리를 말리는 넓은 마당, 하늘에서 내려다본 모습
강배 위에 차린 떠다니는 가게의 여주인
붉은 병을 높이 들고 손님을 부르는 호객꾼
저울 대신 돌멩이로 무게를 맞추는 사막의 소녀
계피를 태워 향을 맡는 사제와 붉은 비단 꾸러미
물레방아 옆에서 가루를 체에 거르는 부부
앵무새를 어깨에 얹은 늙은 뱃사람과 나무 상자
계피나무 껍질을 벗기는 숲속 일꾼들, 높은 나무
두 색 가루를 섞어 그릇에 담는 요리사, 김 나는 부엌
시골 장터에 소달구지를 끌고 온 농부 가족
세 자루와 세 병을 나란히 놓은 깔끔한 도시 상점
푸른 터번의 상인이 계피를 내고 그릇 네 개를 받는 모습
세 척의 배가 물건을 바꿔 싣는 부두, 높은 곳에서 본 모습
길을 떠나는 젊은 상인의 작은 첫 좌판, 노란 강황 그릇 두 개 (시작 카드)
할아버지가 손주에게 절구질을 가르치는 작은 공방 (시작 카드)'''.split('\n')


def jobs():
    text, out = open(os.path.join(ROOT, 'dist/cards.js'), encoding='utf-8').read(), {}
    merchants, points = text.split('const POINTS')
    bag = lambda s: [int(n) for n in s.split(',')]
    words = lambda b: ' '.join(f'{GOODS[t]}{n}' for t, n in enumerate(b) if n)
    for i, m in enumerate(re.findall(r'cost: \[(.*?)\], vp: (\d+)', points)):
        out[f'order-{i:02}'] = (f'{m[1]}점 주문 ({words(bag(m[0]))})', ORDERS[i])
    rows = re.findall(r'cost: \[(.*?)\], gain: \[(.*?)\], up: (\d+)', merchants) + [('0,0,0,0', '2,0,0,0', '0'), ('0,0,0,0', '0,0,0,0', '2')]
    for i, (cost, gain, up) in enumerate(rows):
        c, g = words(bag(cost)), words(bag(gain))
        out[f'merchant-{i:02}'] = (f'승급 {up}단계' if int(up) else f'교환 {c} → {g}' if c else f'생산 {g}', MERCHANTS[i])
    assert len(out) == len(ORDERS) + len(MERCHANTS) == 81
    return out


JOBS = jobs()
path = lambda n: os.path.join(OUT, n + '.webp')
done = lambda: [n for n in JOBS if os.path.exists(path(n))]


def snap(src, name):
    if name not in JOBS: sys.exit('문제: 없는 이름 ' + name)
    im = Image.open(src).convert('RGB')
    if min(im.size) < 560: sys.exit(f'문제: 너무 작은 그림 {im.size}')
    os.makedirs(OUT, exist_ok=True)
    im = ImageOps.fit(im, SIZE, Image.LANCZOS)
    for q in range(86, 50, -6):
        im.save(path(name), quality=q, method=6)
        if os.path.getsize(path(name)) <= 95000: break
    with open(LIST, 'w', encoding='utf-8', newline='\n') as f:
        f.write('window.centuryPrints=' + json.dumps({'version': int(time.time()), 'names': done()}, separators=(',', ':')) + ';\n')
    print('ok', name, os.path.getsize(path(name)) // 1000, 'KB ·', len(done()), '/ 81')


def sheet(out, kind=''):
    names = [n for n in JOBS if n.startswith(kind)]
    w, h, cols = 140, 160, 9
    page = Image.new('RGB', (cols * (w + 6), -(-len(names) // cols) * (h + 20)), '#153b35')
    for i, n in enumerate(names):
        x, y = i % cols * (w + 6), i // cols * (h + 20)
        if os.path.exists(path(n)): page.paste(Image.open(path(n)).resize((w, h), Image.LANCZOS), (x, y))
        ImageDraw.Draw(page).text((x + 3, y + h + 3), n, fill='#ffe3a0')
    page.save(out)
    print(out)


def check():
    bad, prints = [], {}
    for n in JOBS:
        if not os.path.exists(path(n)): bad.append(n + ' 없음'); continue
        im = Image.open(path(n))
        if im.size != SIZE: bad.append(f'{n} 크기 {im.size}')
        g = list(im.convert('L').resize((17, 16), Image.LANCZOS).getdata())
        prints[n] = [g[r * 17 + c] > g[r * 17 + c + 1] for r in range(16) for c in range(16)]
    names = list(prints)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if (d := sum(x != y for x, y in zip(prints[a], prints[b]))) < 64: bad.append(f'{a} 와 {b} 가 너무 비슷함 ({d}/256)')
    print('\n'.join('문제: ' + b for b in bad) or 'ok: 81장 모두 있음, 비슷한 그림 없음')
    sys.exit(bool(bad))


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    a = sys.argv[1:]
    if a[:1] == ['list']:
        for n, (use, scene) in JOBS.items():
            if a[1:] != ['todo'] or not os.path.exists(path(n)): print(f'{n}  [{use}]  {scene}')
    elif a[:1] == ['snap'] and len(a) == 3: snap(a[1], a[2])
    elif a[:1] == ['sheet'] and len(a) > 1: sheet(*a[1:])
    elif a[:1] == ['check']: check()
    else: print(open(__file__, encoding='utf-8').read().split('import')[0])

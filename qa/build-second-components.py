"""Draw the Second collection's atelier pieces and export their WebP faces."""
import argparse
import importlib.util
import math
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps

spec = importlib.util.spec_from_file_location("workshop", Path(__file__).with_name("build-worldwide-components.py"))
kit = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kit)
kit.ROOT = kit.ROOT.with_name("second")
IVORY = (223, 202, 157)
WALNUT = (95, 53, 34)
BRASS = (182, 135, 64)
TEAL = (30, 101, 95)
RED = (155, 53, 48)
NAVY = (40, 69, 112)
GOLD = (237, 199, 117)
METALS = {"black": (60, 62, 63), "bronze": (137, 80, 43), "silver": (164, 180, 185), "gold": (182, 136, 55)}


def tile(w, h, color, form="square", edge=True, grain=False, depth=None):
    gap = max(4, int(min(w, h)*.075))
    depth = max(3, gap//2) if depth is None else depth
    box = (gap, gap, w-gap-4, h-gap-4-depth)
    img = kit.piece((w,h), form, box, color, depth=depth, grain=grain)
    if edge:
        d = ImageDraw.Draw(img)
        x,y,r,b = box
        path = (x+4,y+4,r-4,b-4)
        if form == "round":
            d.arc(path,200,357,fill=kit.mix(color,(255,245,210),.65),width=3)
        else:
            d.rounded_rectangle(path,radius=max(5,gap),outline=kit.mix(color,(255,234,185),.55),width=2)
    return img


def blank(size):
    return Image.new("RGBA",size)


# --- Material pass shared by the redrawn pieces -------------------------------------------
# Bevel light comes from the mask's own blurred height field (upper-left lit, lower-right
# shaded), then a soft specular bloom and a short contact shadow, so redrawn parts sit
# closer to the photographic atelier/lacquer sheets than flat polygon fills.
def bevel(img, mask, radius=6, strength=2.4, light=(255,248,226), dark=(18,10,6)):
    h=mask.filter(ImageFilter.GaussianBlur(radius))
    d=max(1,radius//2)
    toward=ImageChops.offset(h,-d,-d)
    away=ImageChops.offset(h,d,d)
    hi=ImageChops.subtract(toward,away).point(lambda v:min(255,int(v*strength)))
    lo=ImageChops.subtract(away,toward).point(lambda v:min(255,int(v*strength*1.1)))
    img.alpha_composite(kit.solid(ImageChops.multiply(hi,mask),light))
    img.alpha_composite(kit.solid(ImageChops.multiply(lo,mask),dark))
    return img


def specular(img, mask, box, alpha=110, blur=None):
    x0,y0,x1,y1=box
    w,h=x1-x0,y1-y0
    spot=Image.new("L",img.size)
    ImageDraw.Draw(spot).ellipse((x0+w*.08,y0+h*.06,x0+w*.48,y0+h*.36),fill=alpha)
    spot=spot.filter(ImageFilter.GaussianBlur(blur or max(3,min(w,h)*.09)))
    img.alpha_composite(kit.solid(ImageChops.multiply(spot,mask),(255,251,236)))
    return img


def contact(size, mask, dx=4, dy=5, blur=5, alpha=110):
    shadow=ImageChops.offset(mask,dx,dy).filter(ImageFilter.GaussianBlur(blur))
    return kit.solid(shadow.point(lambda v:v*alpha//255),(24,16,10))


def streaks(size, horizontal=True, amount=22):
    w,h=size
    if horizontal:
        noise=Image.effect_noise((max(8,w//24),h),40).resize((w,h),Image.Resampling.BICUBIC)
    else:
        noise=Image.effect_noise((w,max(8,h//24)),40).resize((w,h),Image.Resampling.BICUBIC)
    return noise.point(lambda v:max(0,min(255,128+(v-128)*amount//40)))


def grain_overlay(img, mask, horizontal=True, amount=22, opacity=70):
    n=streaks(img.size,horizontal,amount)
    light=n.point(lambda v:max(0,v-128)*2)
    dark=n.point(lambda v:max(0,128-v)*2)
    img.alpha_composite(kit.solid(ImageChops.multiply(light.point(lambda v:v*opacity//255),mask),(255,240,210)))
    img.alpha_composite(kit.solid(ImageChops.multiply(dark.point(lambda v:v*opacity//255),mask),(20,10,4)))
    return img


def slab(size, box, color, *, form="square", depth=8, radius=None, grain=False, brushed=False,
         bevel_radius=6, spec=110, shadow=True, grain_opacity=60):
    """A thick lacquer/ivory/metal slab: contact shadow, side band, glazed top, bevel, gloss."""
    x0,y0,x1,y1=box
    top=Image.new("L",size)
    side=Image.new("L",size)
    r=radius if radius is not None else max(6,round(min(x1-x0,y1-y0)*.13))
    for layer,shift in ((side,depth),(top,0)):
        dr=ImageDraw.Draw(layer)
        b=(x0,y0+shift,x1,y1+shift)
        if form=="round":
            dr.ellipse(b,fill=255)
        else:
            dr.rounded_rectangle(b,radius=r,fill=255)
    if depth and form=="round":
        ImageDraw.Draw(side).rectangle((x0,(y0+y1)//2,x1,(y0+y1)//2+depth),fill=255)
    img=contact(size,ImageChops.lighter(top,side),dx=3,dy=4,blur=5) if shadow else blank(size)
    if depth:
        band=kit.glaze(side,kit.mix(color,(22,14,10),.46),shade=.15)
        img.alpha_composite(band)
        # a thin lit lip just below the top face reads as the slab's polished edge
        lip=ImageChops.subtract(ImageChops.offset(top,0,2),top)
        img.alpha_composite(kit.solid(ImageChops.multiply(lip,side).point(lambda v:v*120//255),kit.mix(color,(255,240,210),.5)))
    face=kit.glaze(top,color,grain=grain)
    img.alpha_composite(face)
    if grain:
        grain_overlay(img,top,True,26,grain_opacity)
    if brushed:
        grain_overlay(img,top,True,34,90)
    bevel(img,top,bevel_radius)
    if spec:
        specular(img,top,box,spec)
    return img, top


def card(w,h,back=False,lifted=False):
    color=NAVY if back else (243,222,168) if lifted else IVORY
    img=tile(w,h,color,grain=True,depth=4)
    d=ImageDraw.Draw(img)
    margin=round(min(w,h)*.15)
    d.rounded_rectangle((margin,margin,w-margin-4,h-margin-5),radius=6,outline=BRASS,width=1)
    for x in (margin,w-margin-4):
        for y in (margin,h-margin-5):
            d.polygon(kit.star(x,y,6,2,4),fill=GOLD)
    if back:
        for x in range(margin+7,w-margin-3,12):
            for y in range(margin+7,h-margin-5,12):
                d.polygon(kit.star(x,y,4,1.5,4),fill=(103,128,154))
    return img


def button(color, stacked=False):
    size=(256,256)
    img=blank(size)
    if stacked:
        img.alpha_composite(kit.piece(size,"round",(30,72,234,220),color,depth=12))
    box=(24,40 if stacked else 48,221,197 if stacked else 205)
    img.alpha_composite(kit.piece(size,"round",box,color,depth=13))
    d=ImageDraw.Draw(img)
    d.ellipse((65,76,181,box[3]-32),outline=GOLD,width=2)
    for angle in range(0,360,60):
        d.arc(box,angle,angle+14,fill=IVORY,width=12)
    return img


def pin():
    points=[(64,311),(69,263),(96,217),(110,172),(102,126),(92,93),(95,57),(115,33),(139,33),(159,57),(162,93),(151,126),(145,172),(160,217),(186,263),(192,311),(177,340),(79,340)]
    layer=Image.new("L",(256,384))
    ImageDraw.Draw(layer).polygon(points,fill=255)
    img=kit.glaze(layer,(216,179,129),grain=True)
    for y in (114,129):
        ink=blank(img.size)
        ImageDraw.Draw(ink).rectangle((87,y,168,y+8),fill=RED)
        from PIL import ImageChops
        ink.putalpha(ImageChops.multiply(ink.getchannel("A"),layer))
        img.alpha_composite(ink)
    ImageDraw.Draw(img).ellipse((71,312,185,343),outline=(117,76,48),width=5)
    return img


def donut(n, color):
    """Lacquered Hanoi ring filling its canvas edge to edge (width comes from code) with a
    small bore, leaving the right half of the top face clear for the code's number."""
    size=(384,96)
    box=(10,6,374,52)
    img,top=slab(size,box,color,form="round",depth=28,bevel_radius=5,spec=120)
    d=ImageDraw.Draw(img)
    x0,y0,x1,y1=box
    inset=(x0+18,y0+6,x1-18,y1-6)
    d.arc(inset,198,342,fill=kit.mix(GOLD,(255,255,255),.2),width=2)
    d.arc(inset,18,162,fill=kit.mix(GOLD,(60,40,20),.35),width=2)
    bore=(174,23,210,36)
    d.ellipse(bore,fill=(32,22,16))
    d.arc(bore,10,170,fill=kit.mix(color,IVORY,.45),width=2)
    d.arc((bore[0]+2,bore[1]+1,bore[2]-2,bore[3]-2),190,350,fill=(8,6,4),width=3)
    return img


def tower(n):
    """Carved-stone skyscraper storeys on a walnut plinth; wide enough to fill a board cell."""
    img=blank((256,384))
    w,h=img.size
    plinth=Image.new("L",img.size)
    ImageDraw.Draw(plinth).polygon([(14,332),(128,300),(242,332),(242,350),(128,382),(14,350)],fill=255)
    img.alpha_composite(contact(img.size,plinth,4,3,5,120))
    base=kit.glaze(plinth,(96,60,38),grain=True)
    img.alpha_composite(base)
    ImageDraw.Draw(img).polygon([(14,332),(128,300),(242,332),(128,364)],fill=(132,88,56))
    bevel(img,plinth,3)
    storey=50
    for level in range(n):
        y=330-storey*level
        left=Image.new("L",img.size);right=Image.new("L",img.size);roof=Image.new("L",img.size)
        ImageDraw.Draw(left).polygon([(26,y-storey+2),(128,y-storey+31),(128,y+30),(26,y+1)],fill=255)
        ImageDraw.Draw(right).polygon([(128,y-storey+31),(230,y-storey+2),(230,y+1),(128,y+30)],fill=255)
        img.alpha_composite(kit.glaze(left,(214,190,150),grain=True,shade=.12))
        img.alpha_composite(kit.glaze(right,(150,124,94),grain=True,shade=.18))
        d=ImageDraw.Draw(img)
        # window bands follow each face's slope
        for i in range(4):
            for side,(xa,xb,sgn) in (("l",(34,120,1)),("r",(136,222,-1))):
                xs=xa+i*(xb-xa)//4+6
                rise=(xs-26)*29/102 if side=="l" else (230-xs)*29/102
                ty=y-storey+2+rise+12
                quad=[(xs,ty),(xs+12,ty+(3.4 if side=="l" else -3.4)),(xs+12,ty+(3.4 if side=="l" else -3.4)+18),(xs,ty+18)]
                d.polygon(quad,fill=(46,52,54) if side=="l" else (34,38,40))
                d.line(quad[:2],fill=(238,220,180) if side=="l" else (176,154,124),width=1)
        d.line([(26,y+1),(128,y+30),(230,y+1)],fill=(92,70,50),width=2)
        d.line([(128,y-storey+31),(128,y+30)],fill=(250,236,204),width=1)
    top_y=330-storey*(n-1)-storey+2
    roof=Image.new("L",img.size)
    ImageDraw.Draw(roof).polygon([(26,top_y),(128,top_y-29),(230,top_y),(128,top_y+29)],fill=255)
    img.alpha_composite(kit.glaze(roof,(236,216,176),shade=.1))
    ImageDraw.Draw(img).polygon([(52,top_y),(128,top_y-21),(204,top_y),(128,top_y+21)],outline=(176,140,90),width=3)
    specular(img,roof,(26,top_y-29,230,top_y+29),90)
    return img


def shape_token(form,color):
    if form=="circle":
        return tile(128,128,color,"round")
    if form=="square":
        return tile(128,128,color)
    mask=Image.new("L",(128,128))
    ImageDraw.Draw(mask).polygon([(64,14),(116,105),(12,105)],fill=255)
    img=kit.glaze(mask,color)
    ImageDraw.Draw(img).line([(16,101),(64,16),(108,95)],fill=kit.mix(color,IVORY,.60),width=3)
    return img


def wall(color, vertical=False):
    """Lacquer fence rail. The vertical variant is drawn upright (not rotated) so its light
    still falls from the upper left."""
    size=(48,256) if vertical else (256,48)
    w,h=size
    box=(5,6,w-9,h-9) if vertical else (6,5,w-8,h-14)
    img,top=slab(size,box,color,depth=0 if vertical else 6,radius=9,grain=True,bevel_radius=4,spec=90)
    d=ImageDraw.Draw(img)
    if vertical:
        d.line((w//2-2,box[1]+10,w//2-2,box[3]-10),fill=kit.mix(color,GOLD,.6),width=2)
    else:
        d.line((box[0]+10,(box[1]+box[3])//2-1,box[2]-10,(box[1]+box[3])//2-1),fill=kit.mix(color,GOLD,.6),width=2)
    return img


def domino_half(color, kind, open_side=None):
    """One half of a domino. open_side ('l','r','t','b') runs the slab past that canvas edge so
    two neighbouring halves join into one tile without a bevel or corner at the seam."""
    pad=64
    S=256+2*pad
    gap,depth=20,10
    x0,y0,x1,y1=gap+pad,gap+pad,S-pad-gap-4,S-pad-gap-4-depth
    if open_side=="l": x0=-40
    if open_side=="r": x1=S+40
    if open_side=="t": y0=-40
    if open_side=="b": y1=S+40
    img,top=slab((S,S),(x0,y0,x1,y1),color,depth=depth,radius=30,grain=True,bevel_radius=7,spec=0,grain_opacity=24)
    sx0,sy0,sx1,sy1=pad+gap,pad+gap,S-pad-gap-4,S-pad-gap-14
    specular(img,top,(sx0,sy0,sx1,sy1),70)
    img=img.crop((pad,pad,pad+256,pad+256))
    d=ImageDraw.Draw(img)
    cx,cy=128,124
    if kind=="light":
        ink=(150,62,40)
        d.ellipse((cx-30,cy-28,cx+30,cy+32),fill=(250,240,214))
        d.ellipse((cx-30,cy-30,cx+30,cy+30),fill=kit.mix(ink,(0,0,0),.35))
        d.ellipse((cx-27,cy-25,cx+28,cy+29),fill=ink)
        d.arc((cx-24,cy-22,cx+24,cy+26),200,320,fill=kit.mix(ink,(255,255,255),.35),width=3)
    else:
        ink=(238,224,190)
        pts=[(cx,cy-38),(cx+36,cy),(cx,cy+38),(cx-36,cy)]
        d.polygon([(x+1,y+2) for x,y in pts],fill=(8,30,28))
        d.polygon(pts,fill=ink)
        d.polygon([(cx,cy-38),(cx-36,cy),(cx,cy)],fill=(255,248,226))
        d.polygon([(cx,cy+38),(cx+36,cy),(cx,cy)],fill=(196,178,140))
    return img


def gilded_card(w,h):
    """Lifted bid card: warmer ivory face inside a thick gilt frame so it reads as picked up."""
    img=tile(w,h,(250,232,186),grain=True,depth=4)
    d=ImageDraw.Draw(img)
    gap=max(4,int(min(w,h)*.075))
    box=(gap+3,gap+3,w-gap-7,h-gap-11)
    d.rounded_rectangle(box,radius=9,outline=(214,166,72),width=5)
    d.rounded_rectangle((box[0]+2,box[1]+2,box[2]-2,box[3]-2),radius=7,outline=(255,232,160),width=1)
    m=round(min(w,h)*.17)
    for x in (m,w-m-4):
        for y in (m,h-m-6):
            d.polygon(kit.star(x,y,8,3,4),fill=(236,180,70))
    return img


def metal_plate(name):
    """Brushed-metal number plate (black iron, bronze, silver, gold) with a polished bevel."""
    color={"black":(52,54,56),"bronze":(150,88,46),"silver":(176,186,190),"gold":(206,160,62)}[name]
    size=(256,160)
    img,top=slab(size,(10,10,242,140),color,depth=7,radius=18,brushed=True,bevel_radius=6,spec=130 if name!="black" else 80)
    d=ImageDraw.Draw(img)
    rim=kit.mix(color,(255,246,220),.45) if name!="black" else (120,118,112)
    d.rounded_rectangle((22,22,230,128),radius=12,outline=rim,width=2)
    d.rounded_rectangle((24,24,228,126),radius=11,outline=kit.mix(color,(0,0,0),.4),width=1)
    for x,y in ((34,34),(218,34),(34,116),(218,116)):
        d.ellipse((x-5,y-5,x+5,y+5),fill=kit.mix(color,(0,0,0),.35))
        d.ellipse((x-4,y-5,x+3,y+2),fill=kit.mix(color,(255,250,230),.55))
    return img


def poison_chocolate():
    """Chomp's poison square: the same atelier chocolate as the other squares, sealed with a
    red wax skull seal so it reads as the poison piece at a glance."""
    sheet=Image.open(kit.ROOT.parents[1]/"second"/"atelier-pieces.webp").convert("RGBA")
    cell=sheet.width//4
    choc=sheet.crop((0,2*cell,cell,3*cell)).resize((256,256),Image.Resampling.LANCZOS)
    img=blank((256,256))
    img.alpha_composite(choc)
    # sickly green bloom on the chocolate so even the uncovered corners look tainted
    tint=kit.solid(choc.getchannel("A").point(lambda v:v*14//255),(86,150,70))
    img.alpha_composite(tint)
    seal=Image.new("L",(256,256))
    pts=[]
    for i in range(36):
        a=i*math.pi/18
        r=52+(5 if i%2 else 0)+(3 if i%5==0 else 0)
        pts.append((132+math.cos(a)*r,110+math.sin(a)*r*.86))
    ImageDraw.Draw(seal).polygon(pts,fill=255)
    seal=seal.filter(ImageFilter.GaussianBlur(1))
    img.alpha_composite(contact((256,256),seal,3,4,4,140))
    img.alpha_composite(kit.glaze(seal,(170,30,32),shade=.2))
    bevel(img,seal,6,3.0)
    specular(img,seal,(80,62,184,158),130)
    d=ImageDraw.Draw(img)
    d.ellipse((96,78,168,142),outline=(120,18,20),width=3)
    font=ImageFont.truetype("seguisym.ttf",66)
    d.text((133,113),"☠",font=font,anchor="mm",fill=(70,8,10))
    d.text((132,110),"☠",font=font,anchor="mm",fill=(255,238,206))
    return img


def retrim(path, size, margin=.05, threshold=40, bottom=True):
    """Re-fit an existing cutout whose faint halo left it small inside its canvas."""
    src=Image.open(path).convert("RGBA")
    a=src.getchannel("A")
    box=a.point(lambda v:255 if v>threshold else 0).getbbox()
    src.putalpha(a.point(lambda v:0 if v<12 else v))
    cut=src.crop(box)
    cut=ImageOps.contain(cut,tuple(round(n*(1-2*margin)) for n in size),Image.Resampling.LANCZOS)
    out=blank(size)
    y=size[1]-cut.height-round(size[1]*margin*.6) if bottom else (size[1]-cut.height)//2
    out.alpha_composite(cut,((size[0]-cut.width)//2,y))
    return out


def export(atlas, only=()):
    """Render every Second component face. only=('g36/', 'shared/wall-') limits the run to
    names starting with those prefixes; atlas-cut parts are skipped when no atlas is given
    (the queens are then re-fitted from their current files)."""
    def want(group,name):
        key=group+"/"+name
        return not only or any(key.startswith(o) for o in only)
    def out(group,name,draw,kb):
        if want(group,name):
            img=draw() if callable(draw) else draw
            kit.save(img,group+"/"+name,img.size,kb)
            print("wrote",group+"/"+name)

    out("shared","chip-call",lambda:button(RED),40)
    out("shared","chip-raise",lambda:button(NAVY,True),40)
    out("shared","fold-plaque",lambda:tile(288,208,WALNUT,grain=True),40)
    out("shared","bid-card",lambda:card(126,176),24)
    out("shared","bid-card-lifted",lambda:gilded_card(126,176),24)
    out("shared","card-frame-9slice",lambda:card(240,240),30)
    out("shared","card-back-9slice",lambda:card(240,240,back=True),30)
    for name,col in [("tile-ivory",IVORY),("tile-ivory-clue",(186,160,115)),("tile-slot",(79,54,39))]:
        out("shared",name,lambda col=col:tile(256,256,col,grain=True),30)
    for kind,col in [("light",IVORY),("dark",TEAL)]:
        out("shared","domino-half-"+kind,lambda kind=kind,col=col:domino_half(col,kind),28)
        for side in "lrtb":
            out("shared","domino-half-"+kind+"-"+side,lambda kind=kind,col=col,side=side:domino_half(col,kind,side),28)
    if want("shared","pin-"):
        standing=pin()
        out("shared","pin-standing",standing,36)
        out("shared","pin-fallen",standing.transpose(Image.Transpose.ROTATE_90),36)
    for name,col in [("teal",TEAL),("red",RED)]:
        out("shared","wall-"+name,lambda col=col:wall(col),16)
        out("shared","vwall-"+name,lambda col=col:wall(col,True),16)
    for name,suit in [("club","c"),("diamond","d"),("heart","h"),("spade","s")]:
        out("g5","suit-"+name,lambda suit=suit:kit.pip(suit).resize((128,128),Image.Resampling.LANCZOS),10)
    for name in METALS:
        out("g6","metal-"+name,lambda name=name:metal_plate(name),28)
    for name,col in [("claim-teal",TEAL),("claim-red",RED),("bingo-slot",WALNUT)]:
        out("g11",name,lambda col=col:tile(256,256,col,"round",grain=True),24)
    for name,col in [("brass",BRASS),("silver",METALS["silver"]),("iron",METALS["black"])]:
        out("g13","pedestal-"+name,lambda col=col:kit.piece((320,240),"round",(30,56,288,175),col,depth=40),32)

    source=Image.open(atlas).convert("RGBA") if atlas else None
    def cut(index,size):
        w,h=source.size
        x=(index%2)*w//2;y=(index//2)*h//2
        chunk=source.crop((x,y,x+w//2,y+h//2))
        return kit.fit_cutout(chunk,size)
    def stain(img, dark, light):
        rgb=ImageOps.colorize(ImageOps.grayscale(img),dark,light).convert("RGBA")
        rgb.putalpha(img.getchannel("A"))
        return rgb
    if source:
        out("g13","rock-weight",lambda:cut(3,(256,256)),32)
    out("g18","chocolate-poison",poison_chocolate,24)
    font=ImageFont.truetype("georgia.ttf",134)
    for letter in ("S","O"):
        def lettered(letter=letter):
            img=tile(256,256,IVORY,grain=True)
            ImageDraw.Draw(img).text((128,112),letter,font=font,anchor="mm",fill=WALNUT,stroke_width=1,stroke_fill=BRASS)
            return img
        out("g29","letter-"+letter.lower(),lettered,24)
    out("g30","vertex-peg",lambda:kit.piece((256,256),"round",(41,47,211,181),BRASS,depth=22),18)
    if want("g32","queen-"):
        if source:
            queen=kit.fit_cutout(source.crop((0,0,source.width//2,source.height//2)),(256,384),margin=.05,trim_alpha=40)
        else:
            queen=retrim(kit.ROOT/"g32"/"queen-ivory.webp",(256,384))
        out("g32","queen-ivory",queen,40)
        out("g32","queen-ebony",stain(queen,(9,12,13),(92,74,57)),40)
    def peg_hole():
        hole=tile(256,256,(82,51,36),"round",grain=True)
        d=ImageDraw.Draw(hole)
        d.ellipse((48,42,203,200),fill=(39,27,20),outline=(155,101,58),width=6)
        d.arc((54,48,197,194),195,344,fill=(13,13,10),width=8)
        return hole
    out("g34","peg-hole",peg_hole,16)
    for n,col in enumerate([TEAL,BRASS,RED,NAVY,(121,52,106)],1):
        out("g36","disc-"+str(n),lambda n=n,col=col:donut(n,col),24)
    out("g36","rod",lambda:tile(64,384,WALNUT,grain=True),24)
    if source:
        frog=cut(1,(256,256))
        out("g37","frog-jade",frog,30)
        out("g37","frog-amber",stain(frog,(54,25,15),(230,168,82)),30)
        out("g39","boat",kit.fit_cutout(source.crop((0,source.height//2,source.width//2,source.height)),(384,192),margin=.05,trim_alpha=40),40)
    else:
        out("g39","boat",lambda:retrim(kit.ROOT/"g39"/"boat.webp",(384,192),.05,bottom=False),40)
    def river():
        # A recessed water channel (code stretches it into the column between the banks):
        # shaded inner rim, soft current streaks and a few lit ripples.
        size=(512,256)
        mask=Image.new("L",size)
        ImageDraw.Draw(mask).rounded_rectangle((10,10,502,246),radius=46,fill=255)
        img=kit.glaze(mask,(34,98,108),shade=.18)
        grain_overlay(img,mask,True,30,55)
        bevel(img,mask,10,2.6,light=(14,40,44),dark=(150,210,206))
        d=ImageDraw.Draw(img)
        for x,y in [(70,60),(250,44),(360,92),(150,118),(300,150),(90,176),(390,190),(220,204)]:
            d.arc((x,y,x+78,y+16),196,344,fill=(150,206,204),width=3)
            d.arc((x+6,y+5,x+72,y+19),20,160,fill=(18,62,70),width=2)
        specular(img,mask,(10,10,502,246),70)
        return img
    out("g39","river",river,40)
    for form in ("tri","square","circle"):
        for name,col in [("red",(138,45,36)),("green",(29,90,68)),("violet",(74,53,128))]:
            out("g43","shape-"+form+"-"+name,lambda form=form,col=col:shape_token(form,col),10)
    for n,col in enumerate([RED,(194,94,39),(179,152,55),(51,126,65),(49,102,159),(117,72,154)],1):
        def lamp(col=col):
            img=tile(256,256,BRASS,"round")
            img.alpha_composite(kit.piece((256,256),"round",(38,33,212,205),col,depth=7))
            d=ImageDraw.Draw(img)
            d.arc((57,52,191,187),193,288,fill=kit.mix(col,IVORY,.76),width=8)
            return img
        out("g44","lamp-"+str(n),lamp,24)
    def glow():
        img=blank((256,256))
        for y in range(256):
            for x in range(256):
                distance=((x-128)**2+(y-128)**2)**.5/115
                img.putpixel((x,y),(255,236,151,int(max(0,1-distance)**2*210)))
        return img
    out("g44","lamp-glow",glow,24)
    def inked():
        img=tile(256,256,IVORY,grain=True)
        img.alpha_composite(kit.glaze(kit.shape(img.size,"square",(27,27,225,218)),(46,45,43),grain=True))
        return img
    out("g46","tile-inked",inked,24)
    def stand():
        img=blank((512,384))
        img.alpha_composite(kit.piece(img.size,"round",(111,306,399,347),BRASS,depth=16))
        img.alpha_composite(kit.piece(img.size,"square",(230,44,279,319),BRASS,depth=5))
        ImageDraw.Draw(img).ellipse((229,27,282,81),fill=GOLD,outline=WALNUT,width=3)
        return img
    out("g47","scale-stand",stand,40)
    def beam():
        img=kit.piece((512,96),"square",(25,33,487,55),BRASS,depth=7)
        ImageDraw.Draw(img).ellipse((245,33,267,59),fill=WALNUT,outline=GOLD,width=3)
        return img
    out("g47","scale-beam",beam,40)
    def pan():
        img=kit.piece((192,128),"round",(19,81,173,103),BRASS,depth=9)
        d=ImageDraw.Draw(img)
        for x in (33,152):
            d.line((96,7,x,90),fill=BRASS,width=4)
        return img
    out("g47","scale-pan",pan,40)
    for n in range(1,6):
        out("g48","tower-"+str(n),lambda n=n:tower(n),30)


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("atlas", type=Path, nargs="?", help="Codex piece atlas (queen, frog, boat, rock); optional")
    parser.add_argument("--only", default="", help="comma-separated name prefixes, e.g. g36/,shared/wall-")
    args=parser.parse_args()
    export(args.atlas, tuple(o for o in args.only.split(",") if o))

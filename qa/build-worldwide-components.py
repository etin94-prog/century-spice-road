
"""Export the Worldwide handoff artwork at its game-ready dimensions."""
import argparse
import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "dist/art/components/worldwide"
FELT = (29, 34, 36)
RED = (158, 42, 51)
PIP_POSITIONS = (
    (),
    ((0, 0),),
    ((-1, -1), (1, 1)),
    ((-1, -1), (0, 0), (1, 1)),
    ((-1, -1), (1, -1), (-1, 1), (1, 1)),
    ((-1, -1), (1, -1), (0, 0), (-1, 1), (1, 1)),
    ((-1, -1), (1, -1), (-1, 0), (1, 0), (-1, 1), (1, 1)),
)


def mix(a, b, amount):
    return tuple(round(x + (y - x) * amount) for x, y in zip(a, b))


def save(image, name, size, limit):
    path = ROOT / (name + ".webp")
    path.parent.mkdir(parents=True, exist_ok=True)
    image = image.resize(size, Image.Resampling.LANCZOS)
    for quality in (90, 83, 76, 68, 58, 48, 36):
        image.save(path, "WEBP", quality=quality, method=5)
        if path.stat().st_size <= limit * 1024:
            return
    raise ValueError(f"{name} exceeds {limit} KiB")


def shape(size, kind, box):
    layer = Image.new("L", size)
    d = ImageDraw.Draw(layer)
    x0, y0, x1, y1 = box
    if kind == "round":
        d.ellipse(box, fill=255)
    elif kind == "hex":
        mid = (x0 + x1) / 2
        rise = (y1 - y0) / 4
        d.polygon(((mid, y0), (x1, y0 + rise), (x1, y1 - rise),
                   (mid, y1), (x0, y1 - rise), (x0, y0 + rise)), fill=255)
    else:
        d.rounded_rectangle(box, radius=max(8, round((y1-y0)*.13)), fill=255)
    return layer


def solid(mask, color):
    layer = Image.new("RGBA", mask.size, color)
    layer.putalpha(mask)
    return layer


def glaze(mask, base, *, grain=False, shade=.23):
    w, h = mask.size
    noise = Image.effect_noise((w, h), 12)
    if grain:
        noise = Image.effect_noise((w, max(32, h//5)), 20).resize((w, h), Image.Resampling.BICUBIC)
    px = []
    for y in range(h):
        for x in range(w):
            light = math.exp(-(((x/w-.29)/.47)**2+((y/h-.25)/.46)**2))
            tint = (light*.29 - (x/w+y/h)*shade*.49) + (noise.getpixel((x,y))-128)/1100
            px.append(tuple(round(min(255,max(0,c+(255-c)*tint if tint>0 else c*(1+tint)))) for c in base))
    face = Image.new("RGB", (w, h))
    face.putdata(px)
    face.putalpha(mask)
    return face


def piece(size, kind, box, color, *, depth=12, grain=False):
    x0,y0,x1,y1=box
    shadow=shape(size,kind,(x0+5,y0+depth+6,x1+5,y1+depth+6)).filter(ImageFilter.GaussianBlur(7))
    image=solid(shadow.point(lambda v:v*92//255),(30,22,15))
    image.alpha_composite(solid(shape(size,kind,(x0,y0+depth,x1,y1+depth)),mix(color,(24,19,18),.50)))
    image.alpha_composite(glaze(shape(size,kind,box),color,grain=grain))
    return image


def indent(d, x, y, radius, paint):
    d.ellipse((x-radius,y-radius+1,x+radius,y+radius+3),fill=(255,249,223,220))
    d.ellipse((x-radius,y-radius,x+radius,y+radius),fill=mix(paint,(0,0,0),.39))
    d.ellipse((x-radius+1,y-radius+3,x+radius-1,y+radius-1),fill=paint)
    d.arc((x-radius+2,y-radius+3,x+radius-1,y+radius-1),30,155,fill=mix(paint,(255,255,255),.19),width=2)


def star(cx,cy,r,inner,n=5):
    return [(cx+math.cos(a)* (r if i%2==0 else inner),
             cy+math.sin(a)* (r if i%2==0 else inner))
            for i in range(n*2) for a in [i*math.pi/n-math.pi/2]]


def pip(sign, fancy=False, k=4):
    # Drawn at k times the 256px design and reduced, so outlines keep smooth anti-aliased edges
    # instead of the hard 0/255 alpha stair-steps of a direct polygon fill.
    S=256*k
    P=lambda pts: [(x*k,y*k) for x,y in pts]
    B=lambda box: tuple(v*k for v in box)
    a=Image.new("L",(S,S))
    d=ImageDraw.Draw(a)
    if sign=="d":
        d.polygon(P(((128,25),(208,128),(128,231),(48,128))),fill=255)
    elif sign=="c":
        for cx,cy in ((128,79),(78,128),(178,128)):
            d.ellipse(B((cx-47,cy-47,cx+47,cy+47)),fill=255)
        d.polygon(P(((105,146),(151,146),(145,183),(169,220),(87,220),(111,183))),fill=255)
    else:
        # A parametric ink silhouette gives the heart and inverted spade identical shoulders.
        curve=[]
        for i in range(721):
            t=2*math.pi*i/720
            x=128+6.1*16*math.sin(t)**3
            y=120-6.1*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))
            curve.append((x,y if sign=="h" else 231-y))
        d.polygon(P(curve),fill=255)
        if sign=="s":
            d.polygon(P(((112,140),(144,140),(145,177),(166,217),(90,217),(112,176))),fill=255)
    ink=RED if sign in "hd" else FELT
    image=solid(a,ink)
    if fancy:
        om=Image.new("RGBA",a.size)
        draw=ImageDraw.Draw(om)
        gold=(225,194,128,190)
        draw.line(P(((128,70),(128,180))),fill=gold,width=2*k)
        for i in range(4):
            y=80+i*25
            draw.arc(B((88,y-18,128,y+22)),201,355,fill=gold,width=2*k)
            draw.arc(B((128,y-18,168,y+22)),185,339,fill=gold,width=2*k)
            draw.polygon(P(star(128,y,8,3,4)),fill=gold)
        from PIL import ImageChops
        om.putalpha(ImageChops.multiply(om.getchannel("A"),a))
        image.alpha_composite(om)
    return image.resize((256,256),Image.Resampling.LANCZOS)


def suits():
    for sign in "shcd":
        save(pip(sign),"shared/pip-"+sign,(128,128),20)
        save(pip(sign,True),"shared/ace-"+sign,(256,256),20)


def dice():
    body=piece((256,256),"square",(29,23,224,216),(229,212,175),depth=12)
    ImageDraw.Draw(body).rounded_rectangle((35,28,219,210),radius=24,outline=(251,240,210,255),width=2)
    for value in range(1,7):
        die=body.copy()
        d=ImageDraw.Draw(die)
        for x,y in PIP_POSITIONS[value]:
            indent(d,126+x*52,120+y*52,24 if value==1 else 14,RED if value==1 else FELT)
        save(die,"shared/die-"+str(value),(256,256),30)


def game_pieces():
    for sign,color in (("red",(155,42,48)),("blue",(47,90,157))):
        save(piece((224,256),"hex",(24,20,200,219),color,depth=11),
             "07-hex/hex-"+sign,(224,256),25)
    domino=piece((320,196),"square",(22,18,299,160),(224,208,175),depth=9)
    d=ImageDraw.Draw(domino)
    d.line((160,23,160,154),fill=(114,90,62),width=3)
    d.line((163,24,163,154),fill=(254,244,210),width=2)
    d.ellipse((154,83,166,95),fill=(171,122,53),outline=(225,181,94),width=2)
    save(domino,"11-dominoes/domino-body",(320,196),30)
    domino_vertical()
    for value in range(1,7):
        image=Image.new("RGBA",(160,160))
        d=ImageDraw.Draw(image)
        for x,y in PIP_POSITIONS[value]:
            indent(d,80+x*41,80+y*41,12,FELT)
        save(image,"11-dominoes/pips-"+str(value),(160,160),30)
    for sign,color in (("jade",(43,118,85)),("gold",(183,133,35)),
                       ("red",(165,62,48)),("blue",(53,106,143))):
        size=(192,256)
        pawn=piece(size,"round",(26,173,164,219),color,depth=14,grain=True)
        stem=Image.new("L",size)
        ImageDraw.Draw(stem).polygon(((74,76),(115,76),(125,148),(146,181),
                                      (134,198),(52,198),(42,180),(65,150)),fill=255)
        pawn.alpha_composite(glaze(stem,color,grain=True,shade=.32))
        pawn.alpha_composite(glaze(shape(size,"round",(55,26,136,108)),color,grain=True))
        ImageDraw.Draw(pawn).arc((51,160,138,200),190,340,fill=mix(color,(250,240,214),.36),width=3)
        save(pawn,"13-ludo/ludo-pawn-"+sign,size,25)
    image=Image.new("RGBA",(128,128))
    d=ImageDraw.Draw(image)
    d.polygon(star(64,66,45,21),fill=(104,66,28,220))
    d.polygon(star(63,63,43,21),fill=(209,160,83,255),outline=(246,215,146,255),width=2)
    d.polygon(star(63,63,35,16),outline=(169,112,56,255),width=2)
    save(image,"13-ludo/safe-star",(128,128),12)
    for sign,color in (("light",(231,204,153)),("dark",(74,45,32))):
        image=piece((256,256),"round",(26,23,229,216),color,depth=14,grain=True)
        d=ImageDraw.Draw(image)
        for width in (20,30,42):
            d.ellipse((26+width,23+width,229-width,216-width),
                      outline=mix(color,(29,18,12),.37),width=4)
            d.arc((27+width,24+width,230-width,218-width),195,343,
                  fill=mix(color,(255,255,230),.42),width=2)
        save(image,"14-backgammon/checker-"+sign,(256,256),25)
    for sign,color in (("black",(29,30,28)),("white",(230,222,196))):
        image=piece((256,256),"round",(26,25,228,215),color,depth=10)
        ImageDraw.Draw(image).arc((30,29,223,211),192,322,fill=mix(color,(255,245,216),.36),width=2)
        save(image,"15-reversi/disc-"+sign,(256,256),25)
    edge=piece((256,256),"round",(22,97,233,137),(227,218,198),depth=12)
    ImageDraw.Draw(edge).ellipse((22,109,233,149),fill=(31,31,28))
    ImageDraw.Draw(edge).arc((23,98,232,137),183,342,fill=(254,244,225),width=2)
    save(edge,"15-reversi/disc-edge",(256,256),25)
    for sign,color in (("white",(215,178,119)),("black",(42,34,28)),
                       ("queen",(159,30,43)),("striker",(231,217,179))):
        m=9 if sign=="striker" else 19
        image=piece((192,192),"round",(m,m-3,192-m,189-m-7),color,
                    depth=8 if sign=="striker" else 6,grain=sign in ("black","white"))
        d=ImageDraw.Draw(image)
        d.ellipse((m+10,m+7,182-m,172-m),outline=mix(color,(28,23,17),.41),width=2)
        if sign=="striker":
            d.ellipse((71,67,121,117),outline=(102,70,43),width=2)
            d.polygon(star(96,92,18,8,8),fill=(102,70,43))
        save(image,"35-carrom/carrom-"+sign,(192,192),20)


def domino_vertical():
    # The upright tile of my rack, drawn upright (not the wide body stretched): the same light from
    # the upper left, so its side and shadow stay at the right and bottom, and the groove runs across.
    tile=piece((196,320),"square",(20,14,164,284),(224,208,175),depth=9)
    d=ImageDraw.Draw(tile)
    mid=(14+284)//2
    d.line((25,mid,159,mid),fill=(114,90,62),width=3)
    d.line((25,mid+3,159,mid+3),fill=(254,244,210),width=2)
    d.ellipse((86,mid-6,98,mid+6),fill=(171,122,53),outline=(225,181,94),width=2)
    save(tile,"11-dominoes/domino-body-v",(196,320),30)


def panel(image, ratio):
    return ImageOps.fit(image.convert("RGB"),ratio,Image.Resampling.LANCZOS)


def crop_from_atlas(image, x, y, columns, rows):
    w,h=image.size
    return image.crop((round(x*w/columns),round(y*h/rows),round((x+1)*w/columns),round((y+1)*h/rows)))


def fit_cutout(image, size, margin=.09, trim_alpha=0):
    cut=image.convert("RGBA")
    if trim_alpha:
        cut.putalpha(cut.getchannel("A").point(lambda v: 0 if v<trim_alpha else v))
    cut=cut.crop(cut.getchannel("A").getbbox())
    max_size=tuple(round(n*(1-2*margin)) for n in size)
    cut=ImageOps.contain(cut,max_size,Image.Resampling.LANCZOS)
    out=Image.new("RGBA",size)
    out.alpha_composite(cut,((size[0]-cut.width)//2,(size[1]-cut.height)//2))
    return out


def isolate(atlas, seed, threshold=24):
    """The one object of an atlas around seed: the connected alpha region that holds it, so
    fragments of neighbouring drawings and stray specks never enter the cut."""
    from PIL import ImageChops
    atlas=atlas.convert("RGBA")
    alpha=atlas.getchannel("A")
    mask=alpha.point(lambda v: 255 if v>threshold else 0)
    if mask.getpixel(seed)!=255:
        raise ValueError(f"seed {seed} is not inside a drawing")
    ImageDraw.floodfill(mask,seed,128)
    region=mask.point(lambda v: 255 if v==128 else 0).filter(ImageFilter.MaxFilter(5))
    atlas.putalpha(ImageChops.multiply(alpha,region))
    return atlas.crop(region.getbbox())


def fit_object(cut, size, margin=.04, bottom=None):
    """Scale an isolated object to fill the canvas. With bottom set, the object stands on the
    bottom edge with its lowest part (a grip, a handle) centred, for tools held at that end."""
    box=tuple(round(n*(1-2*margin)) for n in size)
    cut=ImageOps.contain(cut,box,Image.Resampling.LANCZOS)
    out=Image.new("RGBA",size)
    if bottom is None:
        out.alpha_composite(cut,((size[0]-cut.width)//2,(size[1]-cut.height)//2))
        return out
    low=cut.getchannel("A").crop((0,round(cut.height*.9),cut.width,cut.height))
    xs=[x for x in range(low.width) for y in range(low.height) if low.getpixel((x,y))>128]
    grip=sum(xs)/len(xs) if xs else cut.width/2
    x=round(size[0]/2-grip)
    x=max(0,min(size[0]-cut.width,x))
    out.alpha_composite(cut,(x,size[1]-round(size[1]*bottom)-cut.height))
    return out


def generated(args):
    for src,name in ((args.world_back,"card-back"),(args.casino_back,"casino-back")):
        if src:
            with Image.open(src) as image:
                save(panel(image,(240,336)),"shared/"+name,(240,336),60)
    if args.court:
        with Image.open(args.court) as atlas:
            for y,rank in enumerate("jqk"):
                for x,suit in enumerate("shcd"):
                    pic=panel(crop_from_atlas(atlas,x,y,4,3),(192,288))
                    upper=ImageOps.fit(pic,(184,138),Image.Resampling.LANCZOS,centering=(.5,.12))
                    card=Image.new("RGB",(192,288),(242,228,198))
                    card.paste(upper,(4,6)); card.paste(upper.rotate(180),(4,144))
                    ImageDraw.Draw(card).rectangle((4,5,187,282),outline=(166,132,78),width=1)
                    save(card,f"shared/court-{rank}-{suit}",(192,288),45)
    if args.athletes:
        with Image.open(args.athletes) as atlas:
            for y,color in enumerate(("blue","red")):
                for x,direction in enumerate(("back","front")):
                    cut=fit_cutout(crop_from_atlas(atlas,x,y,2,2),(192,288),trim_alpha=112)
                    save(cut,f"shared/toy-{color}-{direction}",(192,288),30)
    if args.tools:
        with Image.open(args.tools) as atlas:
            # The drawings overrun their quarter cells (the racket and bat grips reach into the
            # row below), so each object is found by a seed point inside it, not by its cell.
            w,h=atlas.size
            entries=[("36-tennis/racket",(.25,.15),(96,192),12,.015),
                     ("40-baseball/bat",(.745,.13),(64,256),12,.015),
                     ("48-sliding/turtle",(.26,.74),(256,256),25,None),
                     ("48-sliding/gem",(.75,.80),(160,160),15,None)]
            for name,(sx,sy),size,limit,bottom in entries:
                cut=isolate(atlas,(round(sx*w),round(sy*h)))
                save(fit_object(cut,size,.06 if bottom is None else .03,bottom),name,size,limit)


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--world-back",type=Path)
    parser.add_argument("--casino-back",type=Path)
    parser.add_argument("--court",type=Path)
    parser.add_argument("--athletes",type=Path)
    parser.add_argument("--tools",type=Path)
    parser.add_argument("--pieces",action="store_true")
    parser.add_argument("--only",choices=("suits","dice","domino-v"),
                        help="re-export just this part (skips the default shared pass)")
    opts=parser.parse_args()
    if opts.only=="suits": suits()
    elif opts.only=="dice": dice()
    elif opts.only=="domino-v": domino_vertical()
    else:
        suits()
        dice()
    generated(opts)
    if opts.pieces:
        game_pieces()


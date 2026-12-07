"""Export the Salon's original cards, engraved components and painted miniatures."""
import argparse
import importlib.util
import itertools
import json
import math
import re
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

spec = importlib.util.spec_from_file_location("atelier", Path(__file__).with_name("build-second-components.py"))
atelier = importlib.util.module_from_spec(spec)
spec.loader.exec_module(atelier)
kit = atelier.kit
kit.ROOT = kit.ROOT.with_name("salon")
PALETTE = [(47,95,158),(209,162,55),(212,100,76),(42,36,33),(239,232,218),(63,143,107),(123,79,163)]
SEATS = [(77,135,145),(183,130,55),(169,83,93),(90,146,109)]
VEGAS = [(239,141,120),(112,194,237),(234,188,84),(170,155,235)]
INK = (58,36,24)
GOLD = (203,157,86)
IVORY = (232,215,181)
FELT = (48,91,77)
WALNUT = (109,69,46)
LUXURY = list(range(18,28))
CARDS = {
    "lost": (0,38), "six": (14,12), "sale": (6,42), "thanks": (18,10),
    "schotten": (2,37), "coloretto": (12,22), "society": (18,50),
    "lama": (13,14), "red": (28,37), "thegame": (29,38), "inca": (4,25),
    "set": (29,17), "museum-auction": (20,31), "signal-court": (21,5),
    "monsoon-regatta": (3,26), "herb-consortium": (28,33),
    "clockwork-bazaar": (29,31), "cloud-kitchen": (30,13), "paper-embassy": (31,39),
}
ROUTES={"copper-lines":34,"postal-loop":32,"glacier-link":33,"tidal-bridges":3}


def expand(pattern):
    parts=[]
    offset=0
    for match in re.finditer(r"\{([^{}]+)\}",pattern):
        parts.append([pattern[offset:match.start()]])
        value=match.group(1)
        if re.fullmatch(r"\d+-\d+",value):
            start,end=map(int,value.split("-"))
            parts.append([str(i) for i in range(start,end+1)])
        else:
            parts.append(value.split(","))
        offset=match.end()
    parts.append([pattern[offset:]])
    return ("".join(path) for path in itertools.product(*parts))


def polygon_face(mask, points, color):
    layer=Image.new("L",mask.size)
    ImageDraw.Draw(layer).polygon(points,fill=255)
    mask.alpha_composite(kit.glaze(layer,color))


def cube(color, eyes=0, mark="", lifted=False):
    img=atelier.blank((256,256))
    y=-8 if lifted else 0
    polygon_face(img,[(29,116+y),(124,144+y),(124,230+y),(29,194+y)],kit.mix(color,INK,.28))
    polygon_face(img,[(124,144+y),(222,110+y),(222,190+y),(124,230+y)],kit.mix(color,INK,.40))
    polygon_face(img,[(29,115+y),(123,42+y),(222,106+y),(124,151+y)],color)
    d=ImageDraw.Draw(img)
    d.line([(32,114+y),(123,44+y),(220,106+y)],fill=kit.mix(color,IVORY,.7),width=3)
    for px,py,r in [(71,168,7),(173,170,6),(194,177,6)] if eyes else []:
        d.ellipse((px-r,py-r+y,px+r,py+r+y),fill=kit.mix(color,INK,.65))
    for dx,dy in kit.PIP_POSITIONS[eyes]:
        x=124+dx*25+dy*25
        cy=108-dx*13+dy*13+y
        r=12 if eyes==1 else 8
        d.ellipse((x-r,cy-r*.64,x+r,cy+r*.64),fill=INK,outline=kit.mix(color,IVORY,.58))
    if mark=="cross":
        d.line([(104,87+y),(144,123+y)],fill=INK,width=7)
        d.line([(104,119+y),(144,83+y)],fill=INK,width=7)
    if mark=="circle":
        d.ellipse((95,83+y,155,121+y),outline=INK,width=6)
    if mark=="worm":
        d.line([(91,113+y),(108,83+y),(130,88+y),(140,110+y),(163,96+y)],fill=(135,57,51),width=9,joint="curve")
    return img


def coin(color,n=1):
    img=atelier.blank((256,256))
    start=142-n*13
    for i in range(n):
        y=start+(n-i-1)*11
        img.alpha_composite(kit.piece(img.size,"round",(28,y,222,y+86),color,depth=9))
    d=ImageDraw.Draw(img)
    d.ellipse((46,start+8,204,start+76),outline=kit.mix(color,IVORY,.55),width=3)
    d.polygon(kit.star(125,start+40,24,12,6),fill=kit.mix(color,IVORY,.24))
    return img


def motif(d,cx,cy,r,index,color,width=2):
    if index%4==0:
        d.polygon(kit.star(cx,cy,r,r*.46,4),outline=color,width=width)
    elif index%4==1:
        for a in range(6):
            angle=a*math.pi/3
            x=cx+math.cos(angle)*r*.45
            y=cy+math.sin(angle)*r*.45
            d.ellipse((x-r*.36,y-r*.36,x+r*.36,y+r*.36),outline=color,width=width)
    elif index%4==2:
        for j in range(3):
            side=r*(j+1)/3
            d.regular_polygon((cx,cy,side),3,rotation=90,outline=color,width=width)
    else:
        d.polygon(kit.star(cx,cy,r,r*.55,8),outline=color,width=width)


def glaze(w,h,color,n,theme=0):
    img=atelier.tile(w,h,color)
    d=ImageDraw.Draw(img)
    ink=kit.mix(color,(255,241,207),.71) if sum(color)<550 else (45,88,113)
    x,y=w*.5,h*.48
    motif(d,x,y,min(w,h)*.31,n+theme,ink,3)
    for a,b in [(w*.2,h*.2),(w*.8,h*.2),(w*.2,h*.76),(w*.8,h*.76)]:
        motif(d,a,b,min(w,h)*.075,n,ink,2)
    return img


def building(w,h,n,dome=False,style="greek"):
    img=atelier.blank((w,h))
    d=ImageDraw.Draw(img)
    x,y=w/2,h*.80
    if style=="greek":
        colors=[(243,237,215),(194,190,169),(162,165,161)]
    else:
        colors=[(218,190,145),(136,109,73),(87,71,52)]
    polygon_face(img,[(x-w*.38,y),(x,y-h*.14),(x+w*.38,y),(x,y+h*.12)],(108,127,80))
    for level in range(n):
        size=w*(.31-level*.026)
        z=y-h*(level*.145+.035)
        polygon_face(img,[(x-size,z),(x,z+h*.085),(x,z+h*.185),(x-size,z+h*.095)],colors[1])
        polygon_face(img,[(x,z+h*.085),(x+size,z),(x+size,z+h*.095),(x,z+h*.185)],colors[2])
        polygon_face(img,[(x-size,z),(x,z-h*.087),(x+size,z),(x,z+h*.085)],colors[0])
        for u in (-.65,-.27,.27,.65):
            a=x+size*u
            b=z+h*(.12-.063*abs(u))
            d.rounded_rectangle((a-6,b-10,a+6,b+11),radius=4,fill=(65,87,108))
    if dome:
        top=y-h*(.145*max(0,n-1)+.130)
        d.ellipse((x-w*.19,top-h*.16,x+w*.19,top+h*.08),fill=(44,101,164),outline=(30,66,114),width=4)
        d.arc((x-w*.15,top-h*.14,x+w*.14,top+h*.04),188,282,fill=(139,201,232),width=6)
    return img


def pawn(w,h,color,form="round",fraction=.80,hollow=False):
    height=h*fraction; base=h*.85
    img=atelier.blank((w,h))
    rad=w*.29
    img.alpha_composite(kit.piece(img.size,form,(w*.17,base-h*.15,w*.83,base),color,depth=max(5,h//19),grain=True))
    img.alpha_composite(kit.piece(img.size,form,(w*.22,base-height*.78,w*.78,base-h*.047),color,depth=1,grain=True))
    d=ImageDraw.Draw(img)
    top=base-height*.78
    if form=="round":
        d.ellipse((w*.22,top,w*.78,top+h*.14),fill=kit.mix(color,IVORY,.20),outline=kit.mix(color,IVORY,.54),width=3)
    else:
        d.rounded_rectangle((w*.22,top,w*.78,top+h*.14),radius=7,fill=kit.mix(color,IVORY,.18),outline=kit.mix(color,IVORY,.55),width=3)
    if hollow:
        d.ellipse((w*.40,top+h*.034,w*.60,top+h*.10),fill=kit.mix(color,INK,.76),outline=kit.mix(color,IVORY,.31),width=3)
    return img


def rail(w,h,color=None):
    img=atelier.blank((w,h))
    d=ImageDraw.Draw(img)
    for i in range(8):
        x=w*(.11+i*.105)
        d.rounded_rectangle((x-8,h*.15,x+9,h*.82),radius=4,fill=WALNUT,outline=(76,50,35),width=3)
    for shift in (.32,.64):
        y=h*shift
        d.line((w*.08,y,w*.92,y),fill=(62,48,39),width=9)
        d.line((w*.08,y-2,w*.92,y-2),fill=IVORY,width=3)
    if color:
        img.alpha_composite(kit.piece(img.size,"square",(w*.10,h*.20,w*.89,h*.72),color,depth=7,grain=True))
        d.rounded_rectangle((w*.17,h*.25,w*.83,h*.54),radius=8,outline=kit.mix(color,IVORY,.65),width=2)
        for x in (w*.23,w*.77):
            d.ellipse((x-9,h*.63,x+9,h*.82),fill=INK,outline=GOLD,width=2)
    return img


def symbol(w,h,filename):
    _,form,fill,color=filename.split("-")
    ink=PALETTE[dict(coral=2,jade=5,amethyst=6)[color]]
    mask=Image.new("L",(w,h))
    d=ImageDraw.Draw(mask)
    box=(w*.15,h*.11,w*.85,h*.89)
    if form=="diamond":
        d.polygon([(w*.5,h*.11),(w*.84,h*.5),(w*.5,h*.89),(w*.16,h*.5)],fill=255)
    elif form=="wave":
        points=[(w*(.32+.12*math.sin(c/24)),c) for c in range(round(h*.12),round(h*.87))]
        d.polygon(points+[(x+w*.36,y) for x,y in reversed(points)],fill=255)
    else:
        d.rounded_rectangle(box,radius=round(w*.34),fill=255)
    from PIL import ImageChops,ImageFilter
    edge=ImageChops.subtract(mask,mask.filter(ImageFilter.MinFilter(9)))
    if fill=="open":
        return kit.solid(edge,ink)
    if fill=="striped":
        stripes=Image.new("L",(w,h))
        draw=ImageDraw.Draw(stripes)
        for y in range(-w,h,11):
            draw.line((0,y,w,y+w*.43),fill=255,width=4)
        return kit.solid(ImageChops.lighter(edge,ImageChops.multiply(stripes,mask)),ink)
    return kit.glaze(mask,ink)


def export(manifest, atlas):
    sw,sh=atlas.size
    def icon(index,size):
        x,y=index%6,index//6
        source=atlas.crop((x*sw//6,y*sh//6,(x+1)*sw//6,(y+1)*sh//6))
        return kit.fit_cutout(source,size,margin=.07,trim_alpha=90)

    def print_card(group,name,w,h):
        n=int(re.search(r"-(\d+)$",name).group(1)) if re.search(r"-(\d+)$",name) else 0
        mark,seed=CARDS.get(group,(32,26))
        col=PALETTE[(seed+n)%7]
        back="back" in name
        img=atelier.card(w,h,back=back)
        d=ImageDraw.Draw(img)
        border=(round(w*.12),round(h*.12),round(w*.87),round(h*.86))
        d.rounded_rectangle(border,radius=13,outline=kit.mix(col,GOLD,.34),width=3)
        if back:
            motif(d,w*.50,h*.49,min(w,h)*.29,seed,GOLD,3)
            return img
        if name=="row-card":
            for i in range(3):
                x=(i+.5)*w/3
                d.rounded_rectangle((x-w*.115,h*.20,x+w*.115,h*.78),radius=8,outline=col,width=2)
            return img
        if group=="lost":
            mark=n if name.startswith("expedition") else 5
        elif group=="sale":
            mark=n+5 if name.startswith("property") else 18
        elif group=="society":
            mark=LUXURY[n-1] if name.startswith("luxury") else {"prestige":19,"scandal":21,"gossip":23,"faux-pas":27}.get(name,18)
        elif group=="inca":
            mark={"hazard-snake":15,"hazard-fire":35,"hazard-rockfall":33,"hazard-spider":16,"hazard-mummy":17,"treasure":23,"relic":4}.get(name,4)
        elif group=="schotten":
            mark=(n*7+1)%18
        if group=="six":
            for i in range(n):
                stamp=icon(14,(int(w*.21),int(h*.16)))
                x=int(w*(.5+((i%3)-1)*.232)-stamp.width/2)
                y=int(h*(.39+(i//3)*.14))
                img.alpha_composite(stamp,(x,y))
        elif group=="coloretto" and name.startswith("chameleon"):
            animal=icon(mark,(int(w*.76),int(h*.62)))
            dyed=ImageOps.colorize(ImageOps.grayscale(animal),kit.mix(col,INK,.68),kit.mix(col,IVORY,.42)).convert("RGBA")
            dyed.putalpha(animal.getchannel("A"))
            img.alpha_composite(dyed,(int(w*.12),int(h*.24)))
        else:
            pic=icon(mark,(int(w*(.67 if h>w else .32)),int(h*.57)))
            img.alpha_composite(pic,(int((w-pic.width)*(.50 if h>w else .83)),int(h*.25)))
        if name!="card-face":
            for x in (.20,.80):
                motif(d,w*x,h*.19,w*.042,seed+n,col,2)
        return img

    def artwork(group,name,w,h):
        nmatch=re.search(r"-(\d+)$",name)
        n=int(nmatch.group(1)) if nmatch else 0
        if group=="shared":
            if name.startswith("die-"):return cube(IVORY,n)
            if name=="card-linen":return kit.glaze(Image.new("L",(w,h),255),IVORY,grain=True)
            if name.startswith("slot-well"):return atelier.tile(w,h,FELT if name.endswith("felt") else WALNUT,grain=True)
            if name.startswith("rail-"):return rail(w,h,None if name=="rail-empty" else SEATS[int(name[-1])])
            return atelier.card(w,h,back=name.endswith("back"))
        if group in ("azul","tidal-garden","lantern-blocks","ceramic-echo","coral-terraces"):
            if name=="factory-disc":
                return atelier.tile(w,h,WALNUT,"round",grain=True)
            return glaze(w,h,kit.mix(PALETTE[n],IVORY,.72) if name.startswith("wall") else PALETTE[4] if name=="tile-first" else PALETTE[n],n,{"azul":0,"tidal-garden":1,"lantern-blocks":2,"ceramic-echo":3,"coral-terraces":4}[group])
        if group=="lucky":
            return glaze(w,h,(98,132,65) if name=="clover-back" else (217,201,137),1)
        if group=="stop":
            if name=="trail-step":return atelier.tile(w,h,(151,145,133),grain=True)
            if name.startswith("camp"):return cube(SEATS[int(name[-1])])
            if name=="summit-flag":
                img=atelier.blank((w,h))
                d=ImageDraw.Draw(img)
                d.polygon([(64,42),(194,40),(170,82),(194,128),(64,129)],fill=(180,63,51))
                d.line((65,37,65,222),fill=GOLD,width=12)
                return img
            return pawn(w,h,IVORY)
        if group=="santorini":
            if name.startswith("worker-"):return pawn(w,h,PALETTE[5] if name.endswith("mine") else PALETTE[2])
            if name=="cell-grass":return glaze(w,h,(121,145,90),1)
            return building(w,h,n,name.startswith("dome"))
        if name=="coin" or name.startswith("coin-stack"):return coin(GOLD,n or 1)
        if name=="chip" or name.startswith("chip-"):
            return coin(PALETTE[4] if name.endswith("white") else PALETTE[3] if name.endswith("black") else (173,94,66),n or 1)
        if group=="schotten" and name.startswith("stone"):
            im=atelier.tile(w,h,(153,139,119),"round",grain=True)
            return im.rotate(-18 if name.endswith("mine") else 18 if name.endswith("rival") else 0,Image.Resampling.BICUBIC)
        if group=="quarto":
            if name=="board":
                img=atelier.tile(w,h,WALNUT,grain=True)
                d=ImageDraw.Draw(img)
                for row,col in itertools.product(range(4),repeat=2):
                    kit.indent(d,w*(.2+.2*col),h*(.18+.2*row),w*.075,(82,52,37))
                return img
            _,wood,form,height,top=name.split("-")
            return pawn(w,h,IVORY if wood=="light" else WALNUT,form,.86 if height=="tall" else .53,top=="hollow")
        if group=="worms":
            if name=="die-worm":return cube(IVORY,mark="worm")
            img=atelier.card(w,h,back=name.endswith("back"))
            d=ImageDraw.Draw(img)
            for i in range(n):
                x=w*(.27+.16*i)
                d.line([(x,h*.65),(x-w*.04,h*.54),(x+w*.037,h*.48),(x,h*.41)],fill=(167,73,68),width=7,joint="curve")
            return img
        if group=="quixo":return cube(IVORY,mark=name.split("-")[1],lifted=name.endswith("lifted"))
        if group=="gobble":
            _,player,size=name.split("-")
            return pawn(w,h,SEATS[0] if player=="p0" else SEATS[1],fraction={"s":.45,"m":.65,"l":.86}[size],hollow=True)
        if group=="inca" and name.startswith("gem"):
            return glaze(w,h,{"gem-turquoise":(39,164,164),"gem-obsidian":(61,57,76),"gem-gold":GOLD}[name],0)
        if group=="inca" and name=="tent":
            img=atelier.blank((w,h))
            polygon_face(img,[(w*.11,h*.78),(w*.51,h*.13),(w*.91,h*.78)],(172,93,51))
            polygon_face(img,[(w*.40,h*.78),(w*.51,h*.19),(w*.66,h*.78)],(99,70,61))
            return img
        if group=="set" and name.startswith("sym-"):return symbol(w,h,name)
        if group=="vegas":
            if name.startswith("die-"):return cube(VEGAS[int(name[5])],n)
            img=atelier.card(w,h,lifted=n%2==0)
            d=ImageDraw.Draw(img)
            if name.startswith("note"):
                font=ImageFont.truetype("georgia.ttf",42)
                img.alpha_composite(icon(18,(106,110)),(139,21))
                d.text((93,h*.49),str(n*10000),font=font,anchor="mm",fill=INK)
            else:
                img.alpha_composite(icon(6+(n-1)%6,(220,232)),(147,40))
                for dx,dy in kit.PIP_POSITIONS[n]:
                    kit.indent(d,65+dx*17,82+dy*17,5,INK)
            return img
        if group in ROUTES:
            if name.startswith("toll-"):return coin(GOLD,n)
            img=glaze(w,h,IVORY if name.endswith("bonus") else WALNUT,1)
            img.alpha_composite(icon(ROUTES[group],(w*3//4,h*3//4)),(w//8,h//8))
            return img
        if name=="bank-slot":return atelier.tile(w,h,FELT,"round",grain=True)
        if name.startswith("goods-"):
            img=glaze(w,h,PALETTE[n],n)
            marked={"herb-consortium":[28,0,1,5],"clockwork-bazaar":[29,18,24,26],"cloud-kitchen":[30,22,20,23],"paper-embassy":[31,32,2,27]}[group]
            img.alpha_composite(icon(marked[n],(w*3//4,h*3//4)),(w//8,h//8))
            return img
        return print_card(group,name,w,h)

    shared=dict(id="shared",components=manifest["style"]["shared"])
    for game in [shared,*manifest["games"]]:
        for component in game["components"]:
            target=component["target"]
            for item in target["files"]:
                w,h=item["w"],item["h"]
                for filename in expand(item["name"]):
                    stem=filename.removesuffix(".webp")
                    path=target["dir"].rstrip("/").split("/")[-1]+"/"+stem
                    kit.save(artwork(game["id"],stem,w,h),path,(w,h),target["maxKB"])






# ---------------------------------------------------------------------------
# Distinct variants derived from the exported faces (run with --derive).
# The base export above needs the private icon atlas; these passes only read the
# already-exported WebP files, so they can be re-run on their own after a review.
DERIVE_ROOT=Path(__file__).resolve().parents[1]/"dist/art/components/salon"
RED7=[(139,84,186),(68,78,170),(42,126,200),(52,148,82),(226,184,36),(232,122,38),(206,52,48)]
SUITS=[PALETTE[0],PALETTE[1],PALETTE[2],PALETTE[5],PALETTE[6]]


def _font(size,bold=True):
    for name in (("georgiab.ttf","arialbd.ttf") if bold else ("georgia.ttf","arial.ttf")):
        try:
            return ImageFont.truetype(name,size)
        except OSError:
            pass
    return ImageFont.load_default()


def _limits(manifest):
    out={}
    shared=dict(id="shared",components=manifest["style"]["shared"])
    for game in [shared,*manifest["games"]]:
        for component in game["components"]:
            target=component["target"]
            folder=target["dir"].rstrip("/").split("/")[-1]
            for item in target["files"]:
                for filename in expand(item["name"]):
                    out[folder+"/"+filename.removesuffix(".webp")]=(item["w"],item["h"],target["maxKB"])
    return out


SOURCES=Path(__file__).with_name("salon-derive-sources")


def _load(path):
    """Read the untouched export kept beside this script, so --derive is repeatable."""
    source=SOURCES/(path+".webp")
    return Image.open(source if source.exists() else DERIVE_ROOT/(path+".webp")).convert("RGBA")


def _tint(img,color,dark=.62,light=.42,keep=0.0):
    """Recolour a whole face into one hue while keeping its shading and alpha."""
    gray=ImageOps.grayscale(img)
    dyed=ImageOps.colorize(gray,kit.mix(color,(26,18,14),dark),kit.mix(color,(255,250,238),light),mid=color,blackpoint=0,whitepoint=255,midpoint=150).convert("RGBA")
    if keep:
        dyed=Image.blend(dyed,img,keep)
    dyed.putalpha(img.getchannel("A"))
    return dyed


def _frame(img,color,width=11,inset=(24,34,24,40)):
    d=ImageDraw.Draw(img)
    w,h=img.size
    l,t,r,b=inset
    d.rounded_rectangle((l,t,w-r,h-b),radius=14,outline=color,width=width)
    d.rounded_rectangle((l+width-2,t+width-2,w-r-width+2,h-b-width+2),radius=9,outline=kit.mix(color,IVORY,.62),width=2)
    return img


def _band(img,color,y0,y1,inset=24):
    d=ImageDraw.Draw(img)
    w,_=img.size
    d.rounded_rectangle((inset,y0,w-inset,y1),radius=8,fill=color,outline=kit.mix(color,INK,.35),width=2)
    return d


def _scaled(img,box):
    copy=img.copy()
    copy.thumbnail(box,Image.Resampling.LANCZOS)
    return copy


def _arrow(d,cx,cy,size,up,fill,outline):
    s=size
    sign=-1 if up else 1
    pts=[(cx,cy+sign*s),(cx+s*.82,cy+sign*s*.05),(cx+s*.34,cy+sign*s*.05),(cx+s*.34,cy-sign*s*.95),
         (cx-s*.34,cy-sign*s*.95),(cx-s*.34,cy+sign*s*.05),(cx-s*.82,cy+sign*s*.05)]
    d.polygon(pts,fill=fill,outline=outline,width=5)


def _pips(d,cx,cy,n,step,r,color):
    for dx,dy in kit.PIP_POSITIONS[n]:
        x,y=cx+dx*step,cy+dy*step*1.25
        d.ellipse((x-r+3,y-r+4,x+r+3,y+r+4),fill=kit.mix(color,INK,.75)+(90,))
        d.ellipse((x-r,y-r,x+r,y+r),fill=color,outline=kit.mix(color,INK,.45),width=3)
        d.ellipse((x-r*.55,y-r*.62,x-r*.05,y-r*.2),fill=kit.mix(color,(255,255,255),.55))


def _shape(d,index,cx,cy,r,fill,outline):
    """A second, colour-blind-safe cue: each Red 7 colour has its own badge shape."""
    box=(cx-r,cy-r,cx+r,cy+r)
    if index==0: d.ellipse(box,fill=fill,outline=outline,width=3)
    elif index==1: d.rectangle((cx-r*.85,cy-r*.85,cx+r*.85,cy+r*.85),fill=fill,outline=outline,width=3)
    elif index==2: d.regular_polygon((cx,cy+2,r*1.1),3,fill=fill,outline=outline,width=3)
    elif index==3: d.regular_polygon((cx,cy,r),4,fill=fill,outline=outline,width=3)
    elif index==4: d.polygon(kit.star(cx,cy,r*1.15,r*.5,5),fill=fill,outline=outline,width=3)
    elif index==5: d.regular_polygon((cx,cy,r),6,fill=fill,outline=outline,width=3)
    else: d.polygon(kit.star(cx,cy,r*1.15,r*.62,8),fill=fill,outline=outline,width=3)


def _patch(img,box,source_dx):
    """Cover a small blemish with the same rows of card stock from beside it."""
    x0,y0,x1,y1=box
    img.paste(img.crop((x0+source_dx,y0,x1+source_dx,y1)),(x0,y0))
    return img


def derive(manifest):
    limits=_limits(manifest)
    made=[]

    def save(img,path):
        w,h,kb=limits[path]
        target=DERIVE_ROOT/(path+".webp")
        img=img.resize((w,h),Image.Resampling.LANCZOS)
        for quality in (90,83,76,68,58,48,36):
            img.save(target,"WEBP",quality=quality,method=5)
            if target.stat().st_size<=kb*1024:
                made.append(path)
                return
        raise ValueError(path+" exceeds "+str(kb)+" KiB")

    blank_card=atelier.card(240,336)
    # Red 7: colour is the rule, so every colour gets a fully dyed face and a strong frame.
    lavender=_load("red/face-0")
    for i,color in enumerate(RED7):
        face=_tint(lavender,color,dark=.55,light=.50)
        _frame(face,color,width=13)
        d=ImageDraw.Draw(face)
        _shape(d,i,120,262,17,kit.mix(color,(255,250,238),.72),kit.mix(color,INK,.5))
        save(face,"red/face-"+str(i))

    # Lost expeditions: suit colour frame + footer band; wagers carry their expedition's landmark.
    for i,color in enumerate(SUITS):
        exp=_load("lost/expedition-"+str(i))
        _frame(exp,color,width=9)
        _band(exp,color,258,288,30)
        save(exp,"lost/expedition-"+str(i))
        wager=_load("lost/wager-"+str(i))
        wager=_tint(wager,color,dark=.58,light=.64,keep=.55)
        _frame(wager,color,width=12)
        _band(wager,color,246,292,30)
        land=_scaled(exp.crop((40,80,200,250)),(60,60))
        badge=Image.new("RGBA",wager.size)
        bd=ImageDraw.Draw(badge)
        bd.ellipse((84,214,156,286),fill=IVORY,outline=kit.mix(color,INK,.35),width=4)
        wager.alpha_composite(badge)
        wager.alpha_composite(land,(120-land.width//2,250-land.height//2))
        save(wager,"lost/wager-"+str(i))

    # Coloretto +2: a gold medallion with the bonus written large.
    plus=_load("coloretto/joker")
    plus=_tint(plus,GOLD,dark=.55,light=.55,keep=.35)
    d=ImageDraw.Draw(plus)
    d.ellipse((50,118,190,258),fill=(250,236,196),outline=(150,104,40),width=8)
    d.ellipse((62,130,178,246),outline=GOLD,width=3)
    d.text((121,191),"+2",font=_font(78),anchor="mm",fill=(92,56,22))
    save(plus,"coloretto/plus2")

    # Schotten: a claimed stone wears its owner's ring and pennant.
    stone=_load("schotten/stone")
    for name,color in (("mine",SEATS[0]),("rival",SEATS[1])):
        im=stone.copy()
        d=ImageDraw.Draw(im)
        bbox=im.getchannel("A").point(lambda a:255 if a>200 else 0).getbbox()
        x0,y0,x1,y1=bbox
        d.ellipse((x0+6,y0+6,x1-6,y1-10),outline=color,width=20)
        d.ellipse((x0+28,y0+28,x1-28,y1-32),outline=kit.mix(color,IVORY,.6),width=3)
        cx,cy=(x0+x1)//2,(y0+y1)//2
        d.line((cx-6,cy+44,cx-6,cy-62),fill=INK,width=8)
        flag=[(cx-2,cy-62),(cx+60,cy-44),(cx-2,cy-22)] if name=="mine" else [(cx-2,cy-62),(cx+60,cy-62),(cx+40,cy-42),(cx+60,cy-22),(cx-2,cy-22)]
        d.polygon(flag,fill=color,outline=kit.mix(color,INK,.5),width=3)
        d.ellipse((cx-20,cy+36,cx+8,cy+52),fill=kit.mix(color,INK,.3))
        save(im,"schotten/stone-claimed-"+name)

    # High Society specials: prestige glows, the three disgraces are dark and struck through.
    prestige=_load("society/luxury-2")
    prestige=_tint(prestige,PALETTE[6],dark=.5,light=.62,keep=.6)
    _frame(prestige,PALETTE[6],width=12)
    d=ImageDraw.Draw(prestige)
    for k in range(9):
        a=math.pi*(k/8)
        x,y=120+math.cos(a)*76,178-math.sin(a)*90
        d.polygon(kit.star(x,y,10,4,5),fill=GOLD,outline=kit.mix(GOLD,INK,.4))
    _band(prestige,PALETTE[6],258,290,30)
    for x in (80,120,160):
        d.polygon(kit.star(x,274,9,4,5),fill=GOLD)
    save(prestige,"society/prestige")
    wine=(116,38,52)
    for name,source in (("scandal","luxury-4"),("gossip","luxury-6"),("faux-pas","luxury-10")):
        card=_load("society/"+source)
        card=_tint(card,wine,dark=.55,light=.40)
        _frame(card,(64,22,30),width=12)
        d=ImageDraw.Draw(card)
        if name=="scandal":
            d.line([(54,96),(98,142),(84,170),(136,206),(118,236),(186,282)],fill=(236,206,170),width=8,joint="curve")
            d.line([(54,96),(98,142),(84,170),(136,206),(118,236),(186,282)],fill=(40,12,16),width=3,joint="curve")
        elif name=="gossip":
            for bx,by,r in ((70,98,30),(170,110,26),(92,250,22)):
                d.ellipse((bx-r,by-r*.72,bx+r,by+r*.72),fill=(246,226,214),outline=(40,12,16),width=4)
                d.polygon([(bx-r*.2,by+r*.6),(bx+r*.15,by+r*.6),(bx-r*.45,by+r*1.15)],fill=(246,226,214),outline=(40,12,16))
                for k in (-1,0,1):
                    d.ellipse((bx+k*r*.42-4,by-4,bx+k*r*.42+4,by+4),fill=(40,12,16))
        else:
            d.line((58,94,182,250),fill=(236,206,170),width=16)
            d.line((182,94,58,250),fill=(236,206,170),width=16)
            d.line((58,94,182,250),fill=(150,30,36),width=9)
            d.line((182,94,58,250),fill=(150,30,36),width=9)
        save(card,"society/"+name)
    money=blank_card.copy()
    money=_tint(money,PALETTE[5],dark=.5,light=.58,keep=.4)
    _frame(money,PALETTE[5],width=10)
    stack=_scaled(coin(GOLD,4),(196,196))
    money.alpha_composite(stack,(120-stack.width//2,182-stack.height//2))
    save(money,"society/money-face")

    # L.A.M.A: numbered faces are pip cards, so only the llama card shows the animal.
    for n in range(1,7):
        col=[PALETTE[0],PALETTE[1],PALETTE[2],PALETTE[5],PALETTE[6],(66,58,54)][n-1]
        face=blank_card.copy()
        _frame(face,col,width=8,inset=(29,40,31,47))
        d=ImageDraw.Draw(face,"RGBA")
        _pips(d,120,176,n,44,21,col)
        save(face,"lama/face-"+str(n))

    # The Game: the two pile starters get a big rising / falling arrow and their own colour.
    gear=_load("thegame/card-face")
    for name,up,color in (("pile-up",True,PALETTE[5]),("pile-down",False,PALETTE[2])):
        card=_tint(gear,color,dark=.55,light=.66,keep=.45)
        _frame(card,color,width=12)
        d=ImageDraw.Draw(card)
        d.ellipse((46,98,194,246),fill=kit.mix(color,IVORY,.78)+(255,))
        _arrow(d,120,172,62,up,color,kit.mix(color,INK,.5))
        save(card,"thegame/"+name)

    # Azul first-player marker: the porcelain tile with a large inked "1".
    first=_load("azul/tile-4")
    first=_tint(first,(214,182,120),dark=.6,light=.7,keep=.45)
    d=ImageDraw.Draw(first)
    d.ellipse((62,56,186,180),fill=(250,240,214),outline=PALETTE[0],width=8)
    d.text((124,121),"1",font=_font(96),anchor="mm",fill=PALETTE[0])
    save(first,"azul/tile-first")

    # Las Vegas casino mats: drop the stray pip marks above the title.
    for n in range(1,7):
        mat=_load("vegas/casino-"+str(n))
        _patch(mat,(40,54,94,112),62)
        ImageDraw.Draw(mat).line((48,50,48,118),fill=atelier.BRASS,width=1)
        save(mat,"vegas/casino-"+str(n))

    # Coloretto row card: one clean frame with three evenly spaced card bays.
    row=atelier.card(336,120)
    d=ImageDraw.Draw(row)
    for i in range(3):
        x=34+i*92
        d.rounded_rectangle((x,26,x+80,90),radius=8,fill=(236,216,170),outline=GOLD,width=3)
        d.rounded_rectangle((x+5,31,x+75,85),radius=6,outline=kit.mix(GOLD,IVORY,.5),width=1)
    save(row,"coloretto/row-card")

    # Set: a quiet card so the code-drawn symbols are the only figures on it.
    card=_load("set/card-face")
    w,h=card.size
    mirror=ImageOps.mirror(card.crop((0,0,w//2,h)))
    card.paste(mirror,(w-w//2,0),mirror)
    save(card,"set/card-face")
    return made


if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("manifest",type=Path)
    parser.add_argument("atlas",type=Path,nargs="?")
    parser.add_argument("--derive",action="store_true",help="only rebuild the review variants from the exported faces")
    args=parser.parse_args()
    manifest=json.loads(args.manifest.read_text(encoding="utf-8"))
    if not args.derive:
        if not args.atlas:
            parser.error("atlas is required for a full export")
        export(manifest,Image.open(args.atlas).convert("RGBA"))
    print("derived",len(derive(manifest)),"faces")

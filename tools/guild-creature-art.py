"""Pack Guild-style creature master art, or export neutral Guild idle frames.

python tools/guild-creature-art.py pack <id> <transparent-master.png>
python tools/guild-creature-art.py export-guild <destination-folder>
Requires Pillow. Runtime assets are shared by card key regardless of edition or team.
"""
import argparse
import io
import json
import math
from pathlib import Path
from PIL import Image, ImageStat

ROOT = Path(__file__).resolve().parents[1] / "dist/art/cept-voyage"
CATALOG = json.loads((ROOT / "catalog.json").read_text(encoding="utf-8"))
LANCZOS = Image.Resampling.LANCZOS

def sprite(source, size, height, foot, max_width):
    art = source.convert("RGBA")
    box = art.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
    if not box:
        raise ValueError("Empty source")
    art = art.crop(box)
    ratio = min(max_width / art.width, height / art.height)
    art = art.resize((max(1, round(art.width*ratio)), max(1, round(art.height*ratio))), LANCZOS)
    out = Image.new("RGBA", size)
    out.alpha_composite(art, (foot[0]-art.width//2, foot[1]-art.height+1))
    return out

def quality(reference, encoded):
    # Measure only pixels belonging to the sprite. Empty padding cannot inflate the score.
    from PIL import ImageChops
    actual = Image.open(io.BytesIO(encoded)).convert("RGBA")
    scores = []
    for side in (56,112):
        ref = reference.resize((side,side),LANCZOS)
        sample = actual.resize((side,side),LANCZOS)
        mask = ref.getchannel("A").point(lambda a: 255 if a>24 else 0)
        for shade in (36,196):
            bg = Image.new("RGBA", ref.size,(shade,shade,shade,255))
            a,b = [Image.alpha_composite(bg, layer).convert("RGB") for layer in (ref,sample)]
            rms = ImageStat.Stat(ImageChops.difference(a,b),mask=mask).rms
            mse = sum(x*x for x in rms)/3
            scores.append(10*math.log10(255**2/max(1e-7,mse)))
    return min(scores)

def pack(key, path):
    target = ROOT / CATALOG["creatures"][key]["file"]
    with Image.open(path) as source:
        lo, hi = source.convert("RGBA").getchannel("A").getextrema()
        if lo != 0 or hi < 240:
            raise ValueError(f"{key}: expected transparent cutout")
        side = CATALOG["creatures"][key].get("pixels", 160)
        base = sprite(source, (side, side), round(side*.925), (side//2, round(side*.944)), round(side*.95))
    candidates=[]
    threshold = 29 if side == 112 else 33
    for q in ((52, 68, 82) if side == 112 else (70, 80, 90)):
        output=io.BytesIO()
        base.save(output,format="WEBP",quality=q,method=4,exact=True)
        data=output.getvalue()
        candidates.append((quality(base,data),data))
        if candidates[-1][0] >= threshold:
            break
    lossless=io.BytesIO()
    if not any(score >= threshold for score, _ in candidates):
        base.save(lossless,format="WEBP",lossless=True,method=4)
        candidates.append((quality(base,lossless.getvalue()),lossless.getvalue()))
    score,data=min((p for p in candidates if p[0]>=threshold),key=lambda p:len(p[1]))
    target.write_bytes(data)
    print(f"{key}: {len(data)} bytes; mobile PSNR {score:.1f} dB")

def export_guild(destination):
    destination.mkdir(parents=True, exist_ok=True)
    manifest={}
    for key,entry in CATALOG["creatures"].items():
        with Image.open(ROOT/entry["file"]) as source:
            frame=sprite(source,tuple(CATALOG["guildCanvas"]),entry["guildHeight"],CATALOG["guildFeet"],242)
        name=key+"_idle.png"
        frame.save(destination/name,optimize=True)
        manifest[key]={"idle":name,"facing":"left","anchor":CATALOG["guildFeet"]}
    (destination/"idle-library.json").write_text(json.dumps(manifest,indent=2)+"\n", encoding="utf-8")

if __name__ == "__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    commands=parser.add_subparsers(dest="command",required=True)
    p=commands.add_parser("pack");p.add_argument("key",choices=CATALOG["creatures"]);p.add_argument("source",type=Path)
    e=commands.add_parser("export-guild");e.add_argument("destination",type=Path)
    args=parser.parse_args()
    if args.command=="pack": pack(args.key,args.source)
    else: export_guild(args.destination)

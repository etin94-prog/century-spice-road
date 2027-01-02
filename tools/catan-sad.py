# The people beside the robber, made from the painted cheering figure of every seat: life-weep-<seat> stands in tears,
# life-bow-<seat> lies on the ground and wails.   python tools/catan-sad.py dist/art/catan
import sys,math; from PIL import Image,ImageDraw
D='dist/art/catan-codex/'; K=4; Z=160*K
def part(im,box): 
    o=Image.new('RGBA',im.size); o.paste(im.crop(box),box[:2]); return o
def drop(d,x,y,r,a=255):
    d.polygon([(x,y-r*2.1),(x-r*.9,y-r*.2),(x+r*.9,y-r*.2)],fill=(120,205,255,a)); d.ellipse([x-r,y-r,x+r,y+r],fill=(120,205,255,a),outline=(30,110,190,a),width=K//2+1); d.ellipse([x-r*.5,y-r*.3,x-r*.05,y+r*.2],fill=(255,255,255,a))
def frames(j):
    s=Image.open(D+f'life-cheer-{j}.webp').convert('RGBA')
    return [s.crop((i*160,0,i*160+160,160)).resize((Z,Z),Image.LANCZOS) for i in range(8)]
def strip(fs,name):
    o=Image.new('RGBA',(1280,160))
    for i,f in enumerate(fs): o.paste(f.resize((160,160),Image.LANCZOS),(i*160,0))
    o.save(name,quality=88,method=6); return o
def skin(im): return im.getpixel((int(78*K),int(56*K)))
def sadface(im,t):
    d=ImageDraw.Draw(im); sk=(236,190,138,255)
    # wailing mouth over the smile, eye shut
    d.ellipse([86*K,47*K,101*K,62*K],fill=sk)
    h=5+3*math.sin(t*2*math.pi)
    d.ellipse([88*K,(53-h/2)*K,97*K,(53+h)*K],fill=(96,26,22,255)); d.ellipse([90*K,(53+h*.3)*K,96*K,(53+h*.9)*K],fill=(222,110,100,255))
    d.ellipse([80*K,34*K,92*K,46*K],fill=sk); d.arc([80*K,36*K,91*K,45*K],20,165,fill=(50,28,16,255),width=int(2.2*K)); d.line([79*K,35*K,90*K,31*K],fill=(74,44,24,255),width=int(2.2*K))
    return im
def weep(j):
    src=frames(j); out=[]
    for i in range(8):
        t=i/8; im=src[0].copy(); head=sadface(part(im,(54*K,0,108*K,62*K)),t)
        body=part(im,(0,62*K,Z,Z))
        head.paste((0,0,0,0),(0,54*K,67*K,Z)); head=head.rotate(-14-5*math.sin(t*2*math.pi),center=(78*K,64*K),resample=Image.BICUBIC,translate=(2*K,int((2+1.5*math.sin(t*2*math.pi))*K)))
        o=Image.new('RGBA',(Z,Z)); o.alpha_composite(body); o.alpha_composite(head); d=ImageDraw.Draw(o)
        for k in range(3):
            u=(t+k/3)%1; drop(d,(98+u*16)*K,(54+u*u*88)*K,5.6*K); 
            if k<2: u=(t+k/2+.2)%1; drop(d,(76-u*22)*K,(50-22*math.sin(u*2.6)+u*84)*K,4.6*K)
        d.ellipse([84*K,148*K,122*K,156*K],fill=(120,205,255,150))
        out.append(o)
    return out
def bow(j):
    src=frames(j); out=[]
    for i in range(8):
        t=i/8; up=sadface(src[4].copy(),t); lift=max(0,math.sin(t*2*math.pi))*24
        full=Image.new('RGBA',(Z,Z)); 
        top=part(up,(0,0,Z,102*K)); legs=part(up,(0,98*K,Z,Z))
        # lie down: turned clockwise about the hips, legs folded under
        hip=(78*K,100*K); 
        T=top.rotate(-(88-lift),center=hip,resample=Image.BICUBIC,translate=(int(-22*K),int(34*K)))
        Lg=legs.rotate(82,center=hip,resample=Image.BICUBIC,translate=(int(-20*K),int(36*K))).transpose(Image.Transpose.FLIP_TOP_BOTTOM) if 0 else legs.rotate(-96,center=hip,resample=Image.BICUBIC,translate=(int(-22*K),int(38*K)))
        full.alpha_composite(Lg); full.alpha_composite(T); d=ImageDraw.Draw(full)
        d.ellipse([92*K,148*K,150*K,158*K],fill=(120,205,255,170))
        for k in range(3):
            u=(t+k/3)%1; drop(d,(112+u*(12 if k%2 else 24))*K,(124-18*math.sin(u*2.8)+u*26)*K,5.2*K)
        out.append(full)
    return out
if __name__=='__main__':
    out=sys.argv[1]
    for j in range(4):
        strip(weep(j),f'{out}/life-weep-{j}.webp'); strip(bow(j),f'{out}/life-bow-{j}.webp')

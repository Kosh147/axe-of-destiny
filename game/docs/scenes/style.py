"""Give every drawing of the series the same print: crop, ink weight, paper, hand-tinted washes."""
import os,sys,json
import numpy as np
from PIL import Image,ImageFilter
W,H=1120,560
MADDER=(176,58,36);WOAD=(74,112,138);OCHRE=(214,158,62);MOSS=(112,128,70);SMOKE=(120,104,92)
# name: (source id, crop left, top, width as fractions, washes (colour, x, y, rx, ry, strength))
S={
 'raid':(80,.012,.14,.976,[(WOAD,.35,.25,.6,.5,.55),(MOSS,.7,.95,.7,.35,.55),(OCHRE,.85,.1,.4,.3,.3)]),
 'sack':(26,.02,.42,.96,[(OCHRE,.6,.35,.6,.6,.5),(MADDER,.3,.6,.35,.4,.4),(SMOKE,.8,.95,.6,.3,.35)]),
 'burn':(28,.012,.03,.976,[(WOAD,.25,.2,.6,.45,.5),(MADDER,.68,.5,.3,.5,.6),(OCHRE,.75,.25,.25,.35,.7),(SMOKE,.4,.95,.8,.3,.4)]),
 'settle':(67,.012,.02,.976,[(WOAD,.5,.0,.8,.3,.35),(OCHRE,.5,.5,.8,.4,.6),(MOSS,.5,1,.9,.4,.5)]),
 'victory':(68,.02,.13,.97,[(OCHRE,.35,.15,.6,.5,.65),(MADDER,.35,.95,.3,.4,.45),(WOAD,.85,.8,.35,.4,.45)]),
 'defeat':(36,.012,.12,.976,[(SMOKE,.3,.1,.7,.5,.5),(OCHRE,.88,.12,.35,.4,.6),(MADDER,.6,.85,.6,.4,.42)]),
 'slain':(87,.022,.085,.95,[(WOAD,.3,.2,.8,.5,.5),(SMOKE,.5,.9,.8,.4,.45),(MADDER,.15,.6,.3,.3,.3)]),
 'quest':(58,.012,.03,.976,[(OCHRE,.45,.2,.5,.6,.65),(MADDER,.52,.65,.3,.5,.55),(SMOKE,.95,.6,.3,.7,.35)]),
 'lair':(102,.015,.27,.97,[(WOAD,.12,.4,.4,.7,.55),(MOSS,.7,.4,.45,.6,.45),(OCHRE,.55,.9,.4,.3,.45)]),
 'drowned':(57,.012,.1,.976,[(WOAD,.5,.6,.9,.7,.65),(OCHRE,.6,.0,.6,.25,.45)]),
 'serpent':(94,.012,.08,.976,[(WOAD,.5,.7,.9,.6,.6),(OCHRE,.5,.0,.7,.35,.5),(MADDER,.85,.4,.25,.4,.35)]),
 'triumph':(95,.12,.02,.76,[(OCHRE,.5,.35,.7,.5,.7),(MADDER,.3,.95,.5,.35,.45),(SMOKE,.8,.95,.5,.3,.35)]),
 'lament':(0,.015,.08,.97,[(SMOKE,.2,.8,.6,.4,.45),(WOAD,.7,.2,.6,.5,.45),(OCHRE,.45,.65,.3,.3,.3)]),
 'war':(69,.012,.05,.976,[(SMOKE,.5,.05,.8,.35,.4),(MADDER,.35,.5,.6,.35,.5),(MOSS,.6,.95,.8,.3,.5)]),
 'peace':(117,.015,.12,.97,[(WOAD,.5,.25,.6,.35,.5),(MADDER,.3,.8,.25,.5,.5),(OCHRE,.78,.75,.28,.5,.5)]),
 'envoy':(93,.012,.1,.976,[(OCHRE,.75,.5,.35,.7,.55),(MADDER,.25,.75,.3,.5,.45),(WOAD,.5,.1,.6,.4,.35)]),
}
yy,xx=np.mgrid[0:H,0:W]; X=xx/W;Y=yy/H
def noise(seed,scale,blur=0):
    r=np.random.default_rng(seed).random((max(2,H//scale),max(2,W//scale)))
    im=Image.fromarray((r*255).astype('uint8')).resize((W,H),Image.BICUBIC)
    if blur: im=im.filter(ImageFilter.GaussianBlur(blur))
    return np.asarray(im)/255.
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def make(name):
    sid,l,t,w,wash=S[name]
    p=f'src_img/{sid}.jpg'; low=not (os.path.exists(p) and os.path.getsize(p))
    im=Image.open(f'th/{sid}.jpg' if low else p).convert('L')
    iw,ih=im.size; cw=w*iw; ch=cw*H/W; y0=min(t*ih,ih*.985-ch)
    im=im.resize((W,H),Image.LANCZOS,box=(l*iw,max(0,y0),l*iw+cw,max(0,y0)+ch))
    g=np.asarray(im.filter(ImageFilter.UnsharpMask(2,90,0))).astype(float)
    lo,hi=np.percentile(g,3),np.percentile(g,97)
    ink=1-np.clip((g-lo)/(hi-lo),0,1)
    # Crisp pen lines whatever the scan, then the same weight of ink on every sheet.
    ink=smooth(.22,.8,ink)
    m=ink.mean(); target=.36
    ink=ink*np.clip((target/m)**.75,.62,1.12)
    ink=np.clip(ink,0,1)*(.9+.1*noise(5,2))
    seed=sum(map(ord,name))
    paper=np.array([240,225,190.])[None,None]*(1-.07*noise(seed,60,8)[...,None]-.05*noise(7,2)[...,None])
    n=noise(seed+1,70,10)
    col=paper/255
    for c,x,y,rx,ry,s in wash:
        d=np.sqrt(((X-x)/rx)**2+((Y-y)/ry)**2)+(n-.5)*.34
        a=(1-smooth(.35,1.05,d))*s*(.86+.14*noise(9,3))
        col=col*(1-a[...,None]*(1-np.array(c)/255.))
    # The tint, like the print, stops short of a ragged margin; old paper darkens at the edge.
    e=np.minimum(np.minimum(X,1-X)*W,np.minimum(Y,1-Y)*H)
    rag=smooth(6,22,e+(noise(seed+2,14,2)-.5)*22)[...,None]
    col=col*rag+(paper/255)*(1-rag)
    k=ink[...,None]*rag*.93
    out=col*(1-k)+np.array([44,28,17])/255*k
    out*=(1-.16*(1-smooth(0,90,e)))[...,None]
    Image.fromarray((np.clip(out,0,1)*255).astype('uint8')).save(f'art/{name}.webp',quality=80,method=6)
    return name,low,round(float(m),2),os.path.getsize(f'art/{name}.webp')//1024
if __name__=='__main__':
    from multiprocessing import Pool
    names=sys.argv[1:] or list(S)
    with Pool(6) as p: 
        for r in p.imap(make,names): print(*r)
    sh=Image.new('RGB',(4*500,4*254),(225,205,165))
    for j,n in enumerate(S):
        if os.path.exists(f'art/{n}.webp'): sh.paste(Image.open(f'art/{n}.webp').resize((492,246)),(j%4*500+4,j//4*254+4))
    sh.save('art_sheet.png')

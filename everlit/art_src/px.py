import numpy as np
from rl import lin2srgb
# 48-colour master palette (hand tuned ramps, cool shadows -> warm lights)
PAL='''0b0a14 15131f 221f33 332f4c 4b4769 6b6889 9190ac bcbccf e2e3ea fdf9f0
1a1020 33182b 562339 82323f b04a45 d9704f f0a063 fbd08a fff0bf
241510 3f251b 5e3a26 855633 ac7a48 cfa468 e8cd97
0e1c1c 17332d 245240 38754a 5f9c50 98c25e d2e384
0c1a33 143259 1e5487 2f80b3 54b1d4 97dbea d6f6f5
23123d 41206a 6a35a0 9b58cc cb8be6 efc4f5
3f1030 7a1b4b b92f63 e65c86 f8a0b0'''.split()
PALA=np.array([[int(h[i:i+2],16) for i in (0,2,4)] for h in PAL],float)/255
def oklab(c):
    c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
    M=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]])
    N=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.0457706,-.8086757660]])
    N=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]])
    return np.cbrt(np.maximum(c@M.T,0))@N.T
PL=oklab(PALA)
def quant(rgb,mix=1.0):
    s=rgb.shape; L=oklab(rgb.reshape(-1,3)); d=((L[:,None]-PL[None])**2*np.array([1.0,1.6,1.6])).sum(-1); q=PALA[d.argmin(1)].reshape(s); return q*mix+rgb*(1-mix)
LD=np.array([-.35,.72,.6]); LD=LD/np.linalg.norm(LD)
def down(a,k): H,W=a.shape[:2]; return a.reshape(H//k,k,W//k,k,-1).mean((1,3))
def pixelize(alb,A,n,ao,em,k=3,gain=1.0,sat=1.12,outline=True,bands=5,qmix=.8,ambient=.42):
    """returns RGBA u8 colour and RGB u8 normal"""
    a=down(A[...,None],k)[...,0]; w=np.maximum(a,1e-4)[...,None]
    al=down(alb*A[...,None],k)/w; nn=down(n*A[...,None],k); nn/=np.maximum(np.linalg.norm(nn,axis=-1,keepdims=True),1e-5)
    o=down((ao*A)[...,None],k)/w; e=down(em*A[...,None],k)/w; m=a>.45
    lam=np.clip(nn@LD,0,1); lam=np.round(lam*bands)/bands; sh=(ambient+(1.18-ambient)*lam)[...,None]*(.55+.45*o)
    c=lin2srgb(al)*gain; g=c.mean(-1,keepdims=True); c=np.clip(g+(c-g)*sat,0,1)
    cool=np.array([.86,.92,1.12]); warm=np.array([1.06,1.0,.92]); t=np.clip((sh-.45)/.65,0,1)
    c=c*sh*(cool*(1-t)+warm*t); es=lin2srgb(e); c=np.where(es.max(-1,keepdims=True)>.15,np.maximum(es,c),c); c=quant(np.clip(c,0,1),qmix)
    if outline:
        p=np.pad(m,1); nb=p[:-2,1:-1]|p[2:,1:-1]|p[1:-1,:-2]|p[1:-1,2:]; ol=nb&~m
        cs=np.zeros_like(c); cnt=np.zeros(m.shape)
        for dy,dx in((1,0),(-1,0),(0,1),(0,-1)):
            mm=np.roll(m,(dy,dx),(0,1)); cs+=np.roll(c*m[...,None],(dy,dx),(0,1)); cnt+=mm
        oc=cs/np.maximum(cnt,1)[...,None]*.28+np.array([.03,.02,.05]); c=np.where(ol[...,None],oc,c); nn=np.where(ol[...,None],np.array([0,0,1.]),nn); m=m|ol
    rgba=np.dstack([c*255,m*255]).astype('u1'); rgba[~m]=0
    nm=((nn*.5+.5)*255).astype('u1'); nm[~m]=(128,128,255); return rgba,nm

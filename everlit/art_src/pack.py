import json,glob,os,numpy as np
from PIL import Image
P='../project/art/'; meta={}
def comb(c,n,out):
    c=Image.open(c).convert('RGBA'); n=Image.open(n).convert('RGBA')
    if out.startswith(('i_pick_','i_axe_','i_bow_')):
        k=1 if not out.startswith('i_bow_') else 2; c=Image.fromarray(np.rot90(np.array(c),k)); a=np.rot90(np.array(n),k).copy(); x,y=a[...,0].copy(),a[...,1].copy()
        if k==1: a[...,0]=255-y; a[...,1]=x
        else: a[...,0]=255-x; a[...,1]=255-y
        n=Image.fromarray(a)
    im=Image.new('RGBA',(c.width,c.height*2)); im.paste(c,(0,0)); im.paste(n,(0,c.height)); im.save(P+out,optimize=True); return [c.width,c.height]
for f in sorted(glob.glob('spr/*.png')):
    b=os.path.basename(f)[:-4]
    if b.endswith('_n'): continue
    s=comb(f,f[:-4]+'_n.png',b+'.png'); j=f[:-4]+'.json'; m=json.load(open(j)) if os.path.exists(j) else {}
    if b.startswith(('p_','e_','n_')) and not b=='p_cloth_body':
        for a in m.get('anims',{}).values(): a[3]=[]
    m['w'],m['h']=s; meta[b]=m
for f in sorted(glob.glob('obj/*.png')):
    b=os.path.basename(f)[:-4]
    if b.endswith('_n'): continue
    if b in('bookshelf',): continue
    s=comb(f,f[:-4]+'_n.png',b+'.png'); meta[b]={'w':s[0],'h':s[1]}
# armour icons from idle frame
for s in ['cloth','copper','bone','iron','fungus','crystal','magma','dawn']:
    for L in('head','body','legs'):
        c=Image.open(f'spr/p_{s}_{L}.png').crop((0,0,64,64)); n=Image.open(f'spr/p_{s}_{L}_n.png').crop((0,0,64,64)); bb=c.getbbox(); cx,cy=(bb[0]+bb[2])//2,(bb[1]+bb[3])//2; bx=(cx-16,cy-16,cx+16,cy+16); c.crop(bx).save('gen/a.png'); n.crop(bx).save('gen/b.png'); comb('gen/a.png','gen/b.png',f'i_{s}_{L}.png'); meta[f'i_{s}_{L}']={'w':32,'h':32}
comb('gen/terrain.png','gen/terrain_n.png','terrain.png')
json.dump(meta,open(P+'meta.json','w'),separators=(',',':'))
# ---- icons from the CC0 496 sheet
S=Image.open('dl/oga/496-pixel-art-icons-for-medievalfantasy-rpg/spritesheet_7.png').convert('RGBA'); print('sheet',S.size); S.save('gen/s496.png')
# ---- backgrounds
rng=np.random.default_rng(5); W=1024
def ridge(seed,amp,base,o=5,c=3):
    r=np.random.default_rng(seed); x=np.arange(W)/W; y=np.zeros(W)
    for i in range(o): 
        n=c*2**i; g=r.random(n); f=x*n; k=f.astype(int); t=f-k; y+= (g[k%n]*(1-t)+g[(k+1)%n]*t-.5)*amp/1.9**i
    return base+y
def hx(h): return np.array([int(h[i:i+2],16) for i in(0,2,4)])
def layer(H,top,cols,snow=None,seed=0,facet=True):
    a=np.zeros((H,W,4),'u1'); yy=np.arange(H)[:,None]; m=yy>=top[None]; d=yy-top[None]; g=np.gradient(np.convolve(np.r_[top[-4:],top,top[:4]],np.ones(5)/5,'same')[4:-4]); r=np.random.default_rng(seed); nz=np.repeat(np.repeat(r.random((H//4+1,W//4)),4,0),4,1)[:H]
    sh=(g[None]+ (nz-.5)*.5 + np.sin(d*.09+np.arange(W)[None]*.05)*.25)>0; c=np.where(sh[...,None],hx(cols[0]),hx(cols[1])); fade=np.clip(d/ H*1.3,0,1)[...,None]; c=c*(1-fade)+hx(cols[2])*fade
    if snow is not None: c=np.where((d<snow*(0.5+nz)+6*np.sin(np.arange(W)*.13)[None])[...,None],np.where(sh[...,None],hx('d6e4f2'),hx('9fb4d6')),c)
    a[...,:3]=c; a[...,3]=m*255; return a
def stamp(a,names,top,n,seed,scale,tintc,mix,sink=4):
    r=np.random.default_rng(seed); im=Image.fromarray(a); xs=np.sort(r.integers(0,W,n))
    for x in xs:
        s=Image.open(f'obj/{names[r.integers(len(names))]}.png'); z=scale*(.8+.4*r.random()); s=s.resize((max(1,int(s.width*z)),max(1,int(s.height*z))),0)
        if r.random()<.5: s=s.transpose(0)
        p=np.array(s).astype(float); p[...,:3]=p[...,:3]*(1-mix)+hx(tintc)*mix; s=Image.fromarray(p.astype('u1')); y=int(top[x%W])+sink-s.height
        for ox in(-W,0,W): im.paste(s,(x-s.width//2+ox,y),s)
    return np.array(im)
def save(n,a): Image.fromarray(a).quantize(96,method=2,dither=0).convert('RGBA').save(P+n+'.png',optimize=True) if False else Image.fromarray(a).save(P+n+'.png',optimize=True)
H=360
BI={'forest':(('6f7fae','5f6d9c','8fa0c8'),('4c6a86','42607a','6d8fa6'),('2e4a5c','28414f','3c5f6c'),['tree_oak0','tree_oak1','tree_oak4','tree_birch0','tree_spruce1']),
'snow':(('8ea0cc','7788b8','b4c4e4'),('6c86b0','5c749e','9cb4d4'),('4c6488','425878','7c98b8'),['tree_snow0','tree_snow1','tree_snow2']),
'desert':(('c08a7a','a87468','e0b898'),('b07858','9a6448','d8a478'),('8a5840','744834','b88058'),['tree_cactus1','tree_cactus5','tree_dead0'])}
for b,(c0,c1,c2,tr) in BI.items():
    t0=ridge(1+len(b),150,150,6,4) if b!='desert' else ridge(3,60,200,4,3); a=layer(H,t0,c0,26 if b!='desert' else None,1); save(f'bg_{b}_0',a)
    t1=ridge(11+len(b),70,190,4,3); a=layer(H,t1,c1,None,2); a=stamp(a,tr,t1,70 if b!='desert' else 12,3,.42,c1[0],.62); save(f'bg_{b}_1',a)
    t2=ridge(21+len(b),40,240,3,2); a=layer(H,t2,c2,None,4); a=stamp(a,tr,t2,46 if b!='desert' else 9,5,.8,c2[1],.55); save(f'bg_{b}_2',a)
def cave(n,seed,cols,deco,glow=None,dn=20,scale=1.0):
    for L in(0,1):
        top=ridge(seed+L,90,250 if L else 235,6,5); ceil=ridge(seed+7+L,110,75 if L else 95,6,6); a=layer(H,top,cols[L],None,seed+L); yy=np.arange(H)[:,None]; r=np.random.default_rng(seed+30+L)
        for k in range(26 if L else 34): # stalactites
            x0=r.integers(W); w=r.integers(6,20); l=r.integers(20,90); 
            for dx in range(-w,w+1): x=(x0+dx)%W; ceil[x]=max(ceil[x],ceil[x0]*.9+l*(1-abs(dx)/w)**1.4)
        c=layer(H,H-ceil[::-1],cols[L],None,seed+9)[::-1,::-1]; a=np.where(c[...,3:]>0,c,a); a=stamp(a,deco,top,dn,seed+3+L,(.6 if L==0 else 1.0)*scale,cols[L][0],.55 if L==0 else .35); save(f'bg_{n}_{L}',a)
cave('cave',40,(('24223a','1e1c32','2c2a46'),('1a1829','151322','201e34')),['d_rock2','d_rock0','ribcage'],dn=14)
cave('fungus',50,(('1c3a4a','17303e','245060'),('122632','0e1e28','183440')),['tree_shroom0','tree_shroom1','tree_shroom3','tree_shroom2'],dn=26)
cave('crystal',60,(('352058','2b1a4a','482c74'),('21143a','1a1030','2c1c4c')),['crys_huge','crys_big'],dn=26)
cave('magma',70,(('4a1c24','3a161e','8a3420'),('25101a','1c0c14','4a1c1c')),['d_rock2','pillar'],dn=12)

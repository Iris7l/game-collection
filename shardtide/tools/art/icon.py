from PIL import Image, ImageDraw, ImageFilter
import numpy as np, math
S=2048; r=np.random.default_rng(2); y,x=np.mgrid[0:S,0:S]/S; cx,cy=.5,.5
# 圆角底：夜色海面
bg=np.zeros((S,S,3)); t=y[...,None]; bg[:]=np.array([20,34,38])*(1-t)+np.array([9,16,20])*t
d=np.hypot(x-cx,y-cy+.01); R=.355
im=Image.fromarray(bg.astype('u1')).convert('RGBA')
sh=Image.new('L',(S,S),0); ImageDraw.Draw(sh).ellipse([S*(.5-R-.005),S*(.5-R+.03),S*(.5+R+.005),S*(.5+R+.05)],fill=170); im.paste((0,0,0,255),mask=sh.filter(ImageFilter.GaussianBlur(36)))
# 青瓷盘：弧面光照
u=(x-cx)/R; v=(y-cy+.01)/R; rr=np.hypot(u,v); m=rr<1; prof=np.where(rr<.62,rr*.10,.062+(np.clip(rr,0,1)-.62)**1.4*1.5); gy,gx=np.gradient(prof); k=S*R; nx,ny=-gx*k*.9,-gy*k*.9; nz=1; L=np.sqrt(nx**2+ny**2+1); dif=np.clip((nx*-.55+ny*-.65+.62)/L,0,1.4)
gl=np.array([150,196,180])[None,None]*(.35+.85*dif[...,None]); 
# 釉下青花海浪
yy=v; 
def wave(b,a,f,p): return b+a*np.sin(u*f+p)+a*.45*np.sin(u*f*2.1+p*2)
for b,a,f,p,c in((.12,.07,6.5,.3,(74,122,170)),(.30,.07,7.5,2.0,(46,92,152)),(.50,.06,8.5,4.1,(28,62,124))):
    w=wave(b,a,f,p); s=np.clip((yy-w)*60,0,1)*(rr<.93); gl=gl*(1-s[...,None]*.92)+np.array(c)[None,None]*(.45+.7*dif[...,None])*s[...,None]*.92; line=np.exp(-((yy-w)*70)**2)*(rr<.93); gl=gl*(1-line[...,None]*.8)+np.array([232,240,232])*line[...,None]*.8
rim=np.exp(-((rr-.955)*38)**2); gl=gl*(1-rim[...,None]*.75)+np.array([238,240,228])*(.5+.6*dif[...,None])*rim[...,None]*.75
spec=np.exp(-(((u+.42)/.20)**2+((v+.50)/.10)**2)); gl+=spec[...,None]*95
al=np.clip((1-rr)*k/2.5,0,1); a=np.asarray(im).astype(float); a[...,:3]=a[...,:3]*(1-al[...,None])+np.clip(gl,0,255)*al[...,None]; im=Image.fromarray(a.astype('u1'))
# 金缮
g=Image.new('L',(S,S),0); D=ImageDraw.Draw(g); C=(S*.5+S*R*.10,S*(cy-.01)-S*R*.12)
def crack(ang,l,w):
    p=C; q=ang; pts=[p]
    while math.hypot(p[0]-S*cx,p[1]-S*(cy-.01))<S*R*.985 and l>0: q+=r.normal()*.30; q+=(ang-q)*.4; st=S*.045; p=(p[0]+math.cos(q)*st,p[1]+math.sin(q)*st); pts.append(p); l-=1
    D.line(pts,fill=255,width=int(w),joint='curve'); [D.ellipse([a-w/2,b-w/2,a+w/2,b+w/2],fill=255) for a,b in pts]; return pts
for a in(.5,1.75,2.95,4.35,5.45):
    pp=crack(a,40,24)
    if a in(1.75,4.35,.5): C0=C; C=pp[len(pp)//2]; crack(a+.8,40,15); C=C0
D.ellipse([C[0]-26,C[1]-26,C[0]+26,C[1]+26],fill=255); mk=np.asarray(g.filter(ImageFilter.GaussianBlur(2))).astype(float)/255*m; h=np.asarray(g.filter(ImageFilter.GaussianBlur(7))).astype(float)/255; hy,hx=np.gradient(h); li=np.clip(.62-(hx+hy)*11,.25,1.5); gold=np.array([236,186,84])[None,None]*li[...,None]; a=np.asarray(im).astype(float); shd=np.asarray(Image.fromarray((mk*255).astype('u1')).filter(ImageFilter.GaussianBlur(10))).astype(float)/255; a[...,:3]*=(1-.35*np.roll(shd,(8,6),(0,1)))[...,None]; a[...,:3]=a[...,:3]*(1-mk[...,None])+np.clip(gold,0,255)*mk[...,None]; im=Image.fromarray(a.astype('u1'))
M=Image.new('L',(S,S),0); ImageDraw.Draw(M).rounded_rectangle([S*.05,S*.05,S*.95,S*.95],S*.2,fill=255); im.putalpha(M); im.resize((1024,1024),Image.LANCZOS).save('game/icon.png')

import sys,glob,os,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bvh import *
from PIL import Image,ImageDraw
fs=sys.argv[2:];N=20;W,H=80,100
im=Image.new('RGB',(N*W+60,len(fs)*H),'white');d=ImageDraw.Draw(im)
for r,f in enumerate(fs):
    J,D,ft=load(f'assets_raw/cmu/{f}.bvh');idx=np.linspace(1,len(D)-1,N).astype(int);R,P=fk(J,D[idx])
    d.text((2,r*H+5),f"{f}\n{len(D)}f\n{len(D)*ft:.1f}s",fill='black')
    # view: rotate by hip facing at each frame -> 3/4 side
    for k in range(N):
        p=P[:,k]-np.array([P[0,k,0],0,P[0,k,2]]);a=0.9
        x=p[:,0]*np.cos(a)+p[:,2]*np.sin(a);y=p[:,1]
        for j,q in enumerate(J):
            if q['p']<0: continue
            c='red' if 'Left' in q['n'] else 'blue' if 'Right' in q['n'] else 'black'
            s=2.6
            d.line([60+k*W+40+x[j]*s,r*H+92-y[j]*s,60+k*W+40+x[q['p']]*s,r*H+92-y[q['p']]*s],fill=c,width=2)
        d.text((60+k*W+2,r*H+1),f"{idx[k]*ft:.1f}",fill='gray')
im.save(sys.argv[1])

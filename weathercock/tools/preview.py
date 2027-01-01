# preview.py out.png a.glb b.glb ... : simple CPU raster contact sheet (front-left and side)
import sys,numpy as np,trimesh
from PIL import Image,ImageDraw
def ras(m,yaw,S=300):
    c,s=np.cos(yaw),np.sin(yaw); V=m.vertices-m.bounds.mean(0); V=V/np.abs(V).max(); R=np.array([[c,0,s],[0,1,0],[-s,0,c]]); V=V@R.T; e=.22; V=V@np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]]).T
    F=m.faces; T=V[F]; n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
    sh=np.clip(n@np.array([.4,.7,.6]),0,1)*.75+.2; o=np.argsort(T[:,:,2].mean(1)); im=Image.new("RGB",(S*2,S*2),(30,38,48)); d=ImageDraw.Draw(im); P=(T[:,:,:2]*[1,-1]*.9+1)*S
    for i in o:
        if n[i,2]>0: g=int(sh[i]*235); d.polygon([tuple(p) for p in P[i]],fill=(g,g,int(g*.95)))
    return im.resize((S,S),Image.LANCZOS)
if __name__!="__main__": sys.argv=["",""]
o=sys.argv[1]; fs=sys.argv[2:]; C=5; W=Image.new("RGB",(C*600//2*2,((len(fs)+C-1)//C)*300))
for k,f in enumerate(fs):
    m=trimesh.load(f,force="mesh"); a=ras(m,.6); b=ras(m,1.57+.0); t=Image.new("RGB",(600,300)); t.paste(a,(0,0)); t.paste(b,(300,0)); ImageDraw.Draw(t).text((8,6),f.split("/")[-1],fill=(255,200,90)); W.paste(t,((k%C)*600,(k//C)*300))
W.save(o)

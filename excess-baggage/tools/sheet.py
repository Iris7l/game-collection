# 单件对照图：每件画 前/右/后/左/上 五个视角（软件光栅，快）
import sys,numpy as np,cv2,glob
def ras(v,n,u,f,tx,S=190):
    h,w=tx.shape[:2];z=np.full((S,S),-9.);im=np.full((S,S,3),225,np.uint8)
    p=(v[:,:2]*[1,-1]/ (np.abs(v[:,:2]).max()*2.1)+.5)*S
    fn=n[f].mean(1);cu=(u[f].mean(1)%1);cc=tx[((1-cu[:,1])*h).astype(int)%h,(cu[:,0]*w).astype(int)%w].astype(float)
    sh=np.clip(.55+.5*(fn@np.array([.3,.5,.8])),.3,1.15)[:,None];cc=np.clip(cc*sh,0,255)
    o=np.argsort(v[f][:,:,2].mean(1))
    for i in o:
        if fn[i,2]>-.2:cv2.fillConvexPoly(im,p[f[i]].astype(np.int32),cc[i].tolist())
    return im
Ry=lambda a:np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]])
Rx=lambda a:np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]])
if __name__=='__main__':
    rows=[]
    for n in sys.argv[2:]:
        tx=cv2.imread(f'out/raw/{n}.png')
        for f in sorted(glob.glob(f'out/obj/{n}?.npz')):
            d=np.load(f);r=[]
            for R in[Ry(0),Ry(np.pi/2),Ry(np.pi),Ry(-np.pi/2),Rx(np.pi/2)]:r.append(ras(d['v']@R.T,d['n']@R.T,d['u'],d['f'],tx,150))
            row=np.hstack(r);cv2.putText(row,f[8:-4],(4,18),0,.6,(0,0,200),2);rows.append(row)
    k=(len(rows)+1)//2;rows+= [np.full_like(rows[0],255)]*(2*k-len(rows));cv2.imwrite(sys.argv[1],np.hstack([np.vstack(rows[:k]),np.vstack(rows[k:])]))

# 写实贴图 -> 手绘感：广义 Kuwahara 滤镜 + 调色 + 无缝
import cv2,numpy as np,sys
def kuwa(im,r):
    im=im.astype(np.float32);h,w=im.shape[:2];p=cv2.copyMakeBorder(im,2*r,2*r,2*r,2*r,cv2.BORDER_WRAP);k=(r+1,r+1)
    m=cv2.boxFilter(p,-1,k,anchor=(0,0));g=cv2.cvtColor(p/255,cv2.COLOR_BGR2GRAY)*255;mg=cv2.boxFilter(g,-1,k,anchor=(0,0));v=cv2.boxFilter(g*g,-1,k,anchor=(0,0))-mg*mg
    best=np.full((h,w),1e9,np.float32);out=np.zeros_like(im);o=2*r
    for dy in(-r,0):
        for dx in(-r,0):
            vv=v[o+dy:o+dy+h,o+dx:o+dx+w];b=vv<best;best=np.where(b,vv,best);out[b]=m[o+dy:o+dy+h,o+dx:o+dx+w][b]
    return out
def tone(im,col,con=1.,sat=1.):
    # 把平均色移到目标色，保留明暗
    im=im.astype(np.float32);low=cv2.GaussianBlur(np.tile(im,(3,3,1)),(0,0),im.shape[0]/7)[im.shape[0]:2*im.shape[0],im.shape[1]:2*im.shape[1]]
    d=(im-low);g=d.mean(2,keepdims=True);d=g+(d-g)*sat
    return np.clip(np.array(col[::-1],np.float32)+d*con,0,255)
def do(src,col,out,r=4,con=1.,sat=1.,size=512):
    im=cv2.resize(cv2.imread(src),(size,size),interpolation=cv2.INTER_AREA);x=tone(im,col,con,sat);x=kuwa(x,r);x=kuwa(x,2);cv2.imwrite(out,x.astype(np.uint8));return x
if __name__=='__main__':
    pass

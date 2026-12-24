import sys; sys.path.insert(0,sys.argv[1]); from rl import *; from px import *
from PIL import Image
L=[('door',0,48,28,52,'dooropen'),('door',78,48,16,52,'door'),('door2',0,48,28,52,'door2open'),('door3',0,48,28,52,'door3open'),('minecart',-60,24,40,30,'minecart'),('cauldron',0,20,24,26,'cauldron'),('well',-25,48,48,54,'well'),('telescope',-60,40,40,46,'telescope'),('scarecrow',0,44,40,50,'scarecrow'),('haystack',0,20,36,26,'haystack')]
for f,yw,h,W,H,n in L[int(sys.argv[2])::2]:
    try:
        reset(8); new=imp(f'dl/pp/{f}.glb'); lo,hi=bbox(new); k=3; p=(hi[2]-lo[2])/h; cam_side(yw,6,(lo+hi)/2,p/k,W*k,H*k); c,nn=pixelize(*render(),k=k,gain=1.2)
        im=Image.fromarray(c); bb=im.getbbox(); im.crop(bb).save(f'obj/{n}.png'); Image.fromarray(nn).crop(bb).save(f'obj/{n}_n.png'); print('@@',n,bb)
    except Exception as e: print('@@ERR',n,e)

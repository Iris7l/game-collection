import sys,time; from relics import *
reset(); t=time.time(); m=relic_head(float(sys.argv[1]) if len(sys.argv)>1 else 1.); m.build(); print('tris',m.tris,time.time()-t)
render([dict(m=m,rot=0),dict(m=m,at=(0,5.),rot=-60),dict(m=m,at=(0,-5.),rot=80)],'/tmp/49a.png',tgt=(0,0,1),dist=17,w=1400,h=560)
print(time.time()-t)

"""close.py id az el ortho cx cy cz [clip t] 近景"""
import sys; sys.path.insert(0,'tools/art/51')
from run import *
i,az,el,o,x,y,z=sys.argv[1],*map(float,sys.argv[2:8]); reset(); m={**REG,**RUIN}[i](); m.build(); c=sys.argv[8:] ; me=m.pose_mesh(c[0],float(c[1])) if c else m.obj.data
scene([(me,'ny',(0,0,0))],f'{IMG}/_close.png',az,el,900,700,16,(x,y,z),ortho=o)

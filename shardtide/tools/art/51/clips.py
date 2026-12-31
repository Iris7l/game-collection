"""clips.py 输出名 id:clip:t[:az:el] ... 动作与浮态检查图"""
import sys; sys.path.insert(0,'tools/art/51')
from run import *
from PIL import Image
o=sys.argv[1]; F=[]
for k,a in enumerate(sys.argv[2:]):
    q=a.split(':'); reset(); m={**REG,**RUIN}[q[0]](); m.build(); me=m.pose_mesh(q[1],float(q[2])); co=np.array([v.co for v in me.vertices]); H=co[:,2].max(); E_=np.abs(co[:,:2]).max(); az,el=(float(q[3]),float(q[4])) if len(q)>3 else (-55,28)
    f=f'{IMG}/_k{o}{k}.png'; scene([(me,'ny',(0,0,0))],f,az,el,520,480,10,(0,0,H*.42),ortho=max(2.75*E_,(H*C(math.radians(el))+2.3*E_*S(math.radians(el)))*1.2)); F.append(f)
c=min(4,len(F)); S=Image.new('RGB',(520*c,480*(-(-len(F)//c))))
for k,f in enumerate(F): S.paste(Image.open(f).convert('RGB'),(k%c*520,k//c*480)); __import__('os').remove(f)
S.save(f'{IMG}/{o}.png')

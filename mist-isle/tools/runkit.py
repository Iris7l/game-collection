import bpy,sys;sys.path.insert(0,'/home/user/mist-isle/tools')
import importlib;from kitlib import write
T='/home/user/work/out/tex/';W={'wood':'WoodTrim_BaseColor.png','brick':'UnevenBrick_BaseColor.png','ashlar':'ashlar.png','plaster':'Plaster_BaseColor.png','thatch':'thatch.png','tile':'tile.png','rock':'g3.png'}
A=sum([importlib.import_module(x).A for x in sys.argv[2:]],[])
for k in A:k.ao()
write(sys.argv[1],A,T,W);print(len(A))

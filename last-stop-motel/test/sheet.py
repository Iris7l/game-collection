import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
OUT=os.environ.get('OUT',ROOT+'out')+'/';os.makedirs(OUT,exist_ok=True)
import sys;from PIL import Image
S=OUT+'';n=sys.argv[2:];c=2;w,h=960,540
o=Image.new('RGB',(w*c+6,(h+6)*((len(n)+1)//c)))
for i,f in enumerate(n): o.paste(Image.open(S+f+'.png').convert('RGB').resize((w,h)),((i%c)*(w+6),(i//c)*(h+6)))
o.save(S+sys.argv[1]+'.png')

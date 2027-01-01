import os;ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));os.makedirs(ROOT+'/.tmp',exist_ok=True)
import sys,glob
from PIL import Image
d=ROOT+'/.tmp/';o=sys.argv[1];f=[d+x+'.png' for x in sys.argv[2:]]
c=2;h=(len(f)+1)//2;m=Image.new('RGB',(1920,540*h))
for i,n in enumerate(f):m.paste(Image.open(n).convert('RGB').resize((960,540)),(i%2*960,i//2*540))
m.save(d+o+'.jpg',quality=88)

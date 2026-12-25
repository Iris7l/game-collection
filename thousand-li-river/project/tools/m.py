import os;os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import sys;from PIL import Image
L=sys.argv[1:];o=Image.new('RGB',(1840,518*(-(-len(L)//2))))
for i,k in enumerate(L): o.paste(Image.open('shots/%s.png'%k).convert('RGB').resize((920,518)),(i%2*920,i//2*518))
o.save('shots/m.jpg')

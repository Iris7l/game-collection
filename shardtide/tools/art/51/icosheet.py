import sys
from PIL import Image
I='game/ui/icons/'; ids=['xt_main','js_main','xt_works','js_depot','xt_tower','js_lab']+['ny_'+n for n in ('main','house','depot','barracks','works','lab','tower','age2a','age2b','age3a','age3b','pool','burrow')]+sys.argv[1:]
W=200; S=Image.new('RGB',(7*W,-(-len(ids)//7)*W),(46,70,67))
for k,n in enumerate(ids): j=Image.open(I+n+'.png').convert('RGBA').resize((W,W),3); S.paste(j,(k%7*W,k//7*W),j)
S.save('tools/art/51/img/icons.png')

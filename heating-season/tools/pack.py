# collects textures/*.webp into a few standard GLB containers (images only) -> dist/p/tex<i>.glb
import os,json,struct,re
J=json.load(open('dist/a/level.json'))
drop=('caged_hanging_light_','dining_table_','hatchet_','hospack_','painted_wooden_shelves_','panel_','pipesrust_','tt33_0','vintage_crutches_01_','vintage_telephone_wall_clock_','dec_bed16','a_coal_','film1.','film2.','film3.','film4.','film5.','paper')
F=[f for f in sorted(os.listdir('textures')) if f.endswith('.webp') and not f.startswith(drop)]
N=6;os.makedirs('dist/p',exist_ok=True);bins=[[0,[]] for _ in range(N)]
for f in sorted(F,key=lambda f:-os.path.getsize('textures/'+f)):
    b=min(bins,key=lambda b:b[0]);b[0]+=os.path.getsize('textures/'+f);b[1].append(f)
for i,(_,fs) in enumerate(bins):
    B=b'';bv=[];im=[]
    for f in sorted(fs):
        d=open('textures/'+f,'rb').read();bv.append({'buffer':0,'byteOffset':len(B),'byteLength':len(d)});im.append({'name':f[:-5],'mimeType':'image/webp','bufferView':len(bv)-1});B+=d+b'\0'*(-len(d)%4)
    j=json.dumps({'asset':{'version':'2.0'},'extensionsUsed':['EXT_texture_webp'],'buffers':[{'byteLength':len(B)}],'bufferViews':bv,'images':im,'textures':[{'extensions':{'EXT_texture_webp':{'source':k}}} for k in range(len(im))]},separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    o=struct.pack('<III',0x46546C67,2,20+len(j)+8+len(B))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(B),0x004E4942)+B
    open(f'dist/p/tex{i}.glb','wb').write(o);print(i,len(fs),len(o)/1e6)

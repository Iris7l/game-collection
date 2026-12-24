# 精简 KayKit 人物 GLB：只留用到的动画与配件
import json,struct,glob,os
KEEP={'Idle','Walking_A','Running_A','Cheer','Death_A','1H_Melee_Attack_Chop','2H_Ranged_Aiming','2H_Ranged_Shoot','Throw','Hit_A','Spellcast_Shoot','Sit_Floor_Idle','Interact','Unarmed_Idle','Jump_Idle'}
A='/opt/assets/kaykit/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/'; B='/opt/assets/kaykit/KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/'
drop={'Knight':['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Spike_Shield','2H_Sword'],'Rogue':None,'Rogue_Hooded':None,'Mage':None,'Barbarian':None}
def run(src,dst):
    b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; bl=struct.unpack('<I',b[o:o+4])[0]; bn=b[o+8:o+8+bl]
    name=os.path.basename(src)[:-4]; ms=[x['name'] for x in j['nodes'] if 'mesh' in x]; print(name,[m for m in ms if not m.startswith(name.split('_')[0])])
    d=drop.get(name) or []
    if name.startswith('Rogue'): d=['Knife','Knife_Offhand','Throwable','1H_Crossbow']
    if name=='Mage': d=['Spellbook','Spellbook_open','1H_Wand']
    if name=='Barbarian': d=['1H_Axe_Offhand','2H_Axe','Mug','Barbarian_Round_Shield']
    for x in j['nodes']:
        if x.get('name') in d: x.pop('mesh',None); x.pop('skin',None)
    j['animations']=[a for a in j['animations'] if a['name'] in KEEP]
    used=[]; 
    def acc(i):
        if i not in used: used.append(i)
        return used.index(i)
    mu=sorted({x['mesh'] for x in j['nodes'] if 'mesh' in x}); j['meshes']=[j['meshes'][i] for i in mu]
    for x in j['nodes']:
        if 'mesh' in x: x['mesh']=mu.index(x['mesh'])
    for m in j['meshes']:
        for p in m['primitives']:
            p['attributes']={k:acc(v) for k,v in p['attributes'].items()}
            if 'indices' in p: p['indices']=acc(p['indices'])
    for s in j.get('skins',[]): s['inverseBindMatrices']=acc(s['inverseBindMatrices'])
    for a in j['animations']:
        for s in a['samplers']: s['input']=acc(s['input']); s['output']=acc(s['output'])
    j['accessors']=[j['accessors'][i] for i in used]
    out=bytearray(); bv=[]; mp={}
    def view(i):
        if i in mp: return mp[i]
        v=dict(j['bufferViews'][i]); s=v.get('byteOffset',0); 
        while len(out)%4: out.append(0)
        v['byteOffset']=len(out); out.extend(bn[s:s+v['byteLength']]); mp[i]=len(bv); bv.append(v); return mp[i]
    for a in j['accessors']: a['bufferView']=view(a['bufferView'])
    for im in j.get('images',[]): im['bufferView']=view(im['bufferView'])
    j['bufferViews']=bv
    while len(out)%4: out.append(0)
    j['buffers']=[{'byteLength':len(out)}]; js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4)
    open(dst,'wb').write(b'glTF'+struct.pack('<III',2,28+len(js)+len(out),len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out); print(dst,os.path.getsize(dst)//1024,'KB')
for f in glob.glob(A+'*.glb')+glob.glob(B+'*.glb'):
    n=os.path.basename(f)[:-4]
    if n in('Rogue','Skeleton_Mage'): continue
    run(f,'assets/chars/'+n.lower()+'.glb')

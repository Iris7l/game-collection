import sys,json,time,colorsys; sys.path.insert(0,sys.argv[1]); from rl import *; from px import *
from PIL import Image
K='dl/KayKit-Character-Pack-Adventures-1.0/addons/kaykit_character_pack_adventures/Characters/gltf/'
S='dl/KayKit-Character-Pack-Skeletons-1.0/addons/kaykit_character_pack_skeletons/Characters/gltf/'
AN={'idle':('Idle',6,6),'run':('Running_A',8,14),'jump':('Jump_Idle',2,6),'slice':('1H_Melee_Attack_Slice_Diagonal',7,1),'chop':('1H_Melee_Attack_Chop',7,1),'stab':('1H_Melee_Attack_Stab',6,1),'shoot':('1H_Ranged_Shoot',4,1),'cast':('Spellcast_Shoot',5,1),'hit':('Hit_A',2,8),'death':('Death_A',6,10)}
NPC={'idle':('Idle',6,6),'walk':('Walking_A',8,10),'talk':('Interact',6,8)}
SK={'idle':('Idle',4,6),'walk':('Walking_A',8,10),'attack':('1H_Melee_Attack_Slice_Horizontal',7,12),'shoot':('1H_Ranged_Shoot',4,8),'cast':('Spellcast_Raise',6,10),'hit':('Hit_A',2,8),'death':('Death_A',6,12)}
BS={'idle':('Idle',6,6),'walk':('Walking_A',8,8),'chop':('2H_Melee_Attack_Chop',9,12),'spin':('2H_Melee_Attack_Spinning',8,16),'summon':('Spellcast_Summon',9,8),'taunt':('Taunt',6,8),'jump':('Jump_Idle',2,6),'death':('Death_C_Skeletons',9,9)}
def metal(c,k=1.35,hue=None,sat=1.0,thr=.28):
    def f(p):
        mx,mn=p.max(-1),p.min(-1); s=(mx-mn)/np.maximum(mx,1e-4); L=p.mean(-1,keepdims=True)
        out=p.copy(); g=np.clip(L*np.array(c)*k,0,1); out=np.where((s<thr)[...,None],g,out)
        if hue is not None:
            H=np.array(hue); w=(s>=thr)&~((p[...,0]>p[...,2]*1.25)&(p[...,0]>.35)&(p[...,1]>p[...,2])) # keep skin / leather
            out=np.where(w[...,None],np.clip(L*H*1.6,0,1),out)
        return out
    return f
def hueonly(hue,k=1.6):
    def f(p):
        mx,mn=p.max(-1),p.min(-1); s=(mx-mn)/np.maximum(mx,1e-4); L=p.mean(-1,keepdims=True); w=(s>=.25)&~((p[...,0]>p[...,2]*1.25)&(p[...,0]>.35)&(p[...,1]>p[...,2])); return np.where(w[...,None],np.clip(L*np.array(hue)*k,0,1),p)
    return f
GOLD=(1.25,.95,.45)
sets={'cloth':(K+'Rogue.glb',None,None),'copper':(K+'Barbarian.glb',metal((1.25,.72,.45),1.3,(.75,.45,.3)),None),'iron':(K+'Knight.glb',None,None),'fungus':(K+'Mage.glb',metal((.45,.85,.95),1.3,(.35,.9,.85)),None),'crystal':(K+'Knight.glb',metal((.62,.72,1.4),1.35,(.7,.4,1.2)),None),'magma':(K+'Barbarian.glb',metal((1.25,.4,.25),1.1,(1.1,.35,.15)),None),'dawn':(K+'Knight.glb',metal(GOLD,1.5,(1.2,.9,.5)),None),'bone':(K+'Rogue_Hooded.glb',metal((1.05,1.0,.85),1.4,(.42,.36,.55)),None)}
JOBS={}
for n,(f,fn,_) in sets.items():
    for L in('legs','body','head'): JOBS[f'p_{n}_{L}']=dict(f=f,fn=fn,an=AN,W=64,h=40,layer=L,yaw=-150,hat=True)
def skin(p):
    w=(p[...,0]>p[...,2]*1.2)&(p[...,0]>.45)&(p[...,1]>p[...,2]*.95)&(p[...,0]>p[...,1]); return np.where(w[...,None],np.clip(p*np.array((1.22,1.2,1.2)),0,1),p)
JOBS['p_cloth_head']['f']=K+'Rogue_Hooded.glb'; JOBS['p_cloth_head']['fn']=skin
JOBS['p_base_head']=dict(f=K+'Rogue_Hooded.glb',fn=skin,an=AN,W=64,h=40,layer='head',yaw=-150)
for n,f,fn in(('elder',K+'Mage.glb',metal((1.1,1.05,.95),1.5,(1.0,.75,.4))),('smith',K+'Barbarian.glb',None),('trader',K+'Rogue_Hooded.glb',hueonly((1.1,.6,.3))),('healer',K+'Mage.glb',metal((1.0,1.05,1.0),1.4,(.45,1.0,.65))),('miner',K+'Rogue.glb',hueonly((1.0,.7,.25))),('guard',K+'Knight.glb',metal((1.0,.95,.85),1.3,(1.0,.35,.3)))):
    JOBS['n_'+n]=dict(f=f,fn=fn,an=NPC,W=64,h=40,yaw=-150)
for n,f,fn,w in(('skel',S+'Skeleton_Minion.glb',None,''),('skelwar',S+'Skeleton_Warrior.glb',None,'axe'),('skelmage',S+'Skeleton_Mage.glb',None,'staff'),('skelrog',S+'Skeleton_Rogue.glb',None,'bow')): JOBS['e_'+n]=dict(f=f,fn=fn,an=SK,W=72,h=40,yaw=-150,weapon=w)
JOBS['e_frostwar']=dict(f=S+'Skeleton_Warrior.glb',fn=metal((.6,.95,1.2),1.35,(.3,.65,1.1)),an=SK,W=72,h=42,yaw=-150,weapon='axe',glow=(.2,.9,1.6))
JOBS['e_embermage']=dict(f=S+'Skeleton_Mage.glb',fn=metal((.55,.35,.35),1.2,(1.2,.4,.15)),an=SK,W=72,h=42,yaw=-150,weapon='staff',glow=(2,.6,.1))
JOBS['b_keeper']=dict(f=S+'Skeleton_Warrior.glb',fn=metal((.82,.85,1.05),1.25,(.35,.35,.8)),an=BS,W=220,h=112,yaw=-145,weapon='axe',glow=(.3,1.2,2),wscale=1.7,k=2)
J={k:v for k,v in JOBS.items()}
names=sorted(J); sel=[n for i,n in enumerate(names) if i%int(sys.argv[3])==int(sys.argv[2])]
if len(sys.argv)>4: sel=[n for n in sel if any(q in n for q in sys.argv[4].split(','))]
WP={'axe':'Skeleton_Axe.gltf','staff':'Skeleton_Staff.gltf','bow':'Skeleton_Crossbow.gltf'}
import glob
for name in sel:
    t=time.time(); j=J[name]; s=reset(3); k=j.get('k',3); new=imp(j['f']); arm=[o for o in new if o.type=='ARMATURE'][0]
    if j['fn']:
        for im in bpy.data.images:
            if im.size[0]:
                a=np.empty(im.size[0]*im.size[1]*4,'f'); im.pixels.foreach_get(a); a=a.reshape(-1,4); a[:,:3]=j['fn'](a[:,:3]); im.pixels.foreach_set(a.ravel()); im.update()
    if j.get('glow'):
        for m in bpy.data.materials:
            if m.name.startswith('Glow'):
                b=m.node_tree.nodes.get('Principled BSDF')
                for nd in m.node_tree.nodes:
                    if nd.type=='EMISSION': nd.inputs['Color'].default_value=(*j['glow'],1)
                    if nd.type=='BSDF_PRINCIPLED': nd.inputs['Emission Color'].default_value=(*j['glow'],1); nd.inputs['Emission Strength'].default_value=1
    for tr in arm.animation_data.nla_tracks if arm.animation_data else []: tr.mute=True
    for o in new:
        if o.type!='MESH': continue
        q=o.name
        if any(x in q for x in('1H_','2H_','Shield','Knife','Throwable','Spellbook','Mug')): o.hide_render=True; continue
        if j.get('layer'):
            part='legs' if 'Leg' in q else 'head' if any(x in q for x in('Head','Helmet','Hat')) else 'body'
            o.is_holdout=(part!=j['layer'])
    if j.get('weapon'):
        w=[o for o in imp(glob.glob('dl/KayKit-Character-Pack-Skeletons-1.0/**/'+WP[j['weapon']],recursive=True)[0])]
        root=[o for o in w if o.parent is None][0]; root.parent=arm; root.parent_type='BONE'; root.parent_bone='handslot.r'
        root.matrix_parent_inverse=Matrix.Identity(4); root.rotation_mode='XYZ'; root.location=(0,-arm.data.bones['handslot.r'].length,0); root.rotation_euler=(0,0,0); z=j.get('wscale',1); root.scale=(z,z,z)
    arm.animation_data_create(); acts={a.name:a for a in bpy.data.actions}
    def setf(act,fr):
        ac=acts[act]; arm.animation_data.action=ac
        if ac.slots: arm.animation_data.action_slot=ac.slots[0]
        s.frame_set(int(fr),subframe=fr-int(fr))
    W=j['W']; setf('Idle',1); H=2.17 # world units of a bare KayKit head-to-toe
    pxw=H/j['h']; cen=Vector((0,0,W*pxw/2-pxw*6)); cam=cam_side(j['yaw'],6,cen,pxw/k,W*k,W*k); R=np.array(cam.matrix_world)[:3,:3]
    rows=[];nrm=[];meta={'size':W,'feet':W-6,'anims':{}}
    ncol=max(v[1] for v in j['an'].values())
    for r,(an,(act,nf,fps)) in enumerate(j['an'].items()):
        a0,a1=acts[act].frame_range; loop=an in('idle','run','walk','spin','jump','talk'); row=np.zeros((W,W*ncol,4),'u1'); nr=np.full((W,W*ncol,3),(128,128,255),'u1'); hands=[]
        for i in range(nf):
            fr=a0+(a1-a0)*(i/nf if loop else i/max(nf-1,1)); setf(act,fr)
            c,n=pixelize(*render(),k=k); row[:,i*W:(i+1)*W]=c; nr[:,i*W:(i+1)*W]=n
            pb=arm.pose.bones.get('handslot.r'); M=arm.matrix_world@pb.matrix; p=(np.array(M.translation)-np.array(cen))@R; d=(np.array(M.to_3x3()@Vector((0,1,0))))@R; z=np.array(M.to_3x3()@Vector((0,0,1)))@R
            hands.append([round(p[0]/pxw+W/2,1),round(W/2-p[1]/pxw,1),round(math.degrees(math.atan2(-d[1],d[0])),1),round(math.degrees(math.atan2(-z[1],z[0])),1)])
        rows.append(row);nrm.append(nr);meta['anims'][an]=[r,nf,fps,hands]
    Image.fromarray(np.concatenate(rows)).save(f'spr/{name}.png'); Image.fromarray(np.concatenate(nrm)).save(f'spr/{name}_n.png'); json.dump(meta,open(f'spr/{name}.json','w'),default=float)
    print('@@',name,round(time.time()-t,1),flush=True)

import sys,json,time; sys.path.insert(0,sys.argv[1]); from rl import *; from px import *
from PIL import Image
AMB=(2.2,1.25,.25)
# name:(prefixes, {material-substr:color}, eye glow, px height, frames, W)
M={'e_slime':(['Green_Blob'],{'Green_Main':(.12,.33,.08)},AMB,26,8,48),'e_slimefrost':(['Green_Blob'],{'Green_Main':(.12,.38,.62)},(1.5,2,2.4),26,8,48),'e_slimeember':(['Green_Blob'],{'Green_Main':(.5,.09,.03)},AMB,28,8,48),'e_slimecrys':(['GreenSpiky'],{'Green_Main':(.22,.1,.5),'*':(.55,.5,1.0)},(.6,2,2.4),32,8,56),
'e_bat':(['Goleling_0','Goleling_1','Goleling_2','Goleling_3'],{'Orc_Main':(.06,.05,.14),'Pink_Sec':(.3,.05,.16)},AMB,24,8,64),'e_wraith':(['Ghost_Skull'],{'Ghost_Main':(.03,.02,.09)},AMB,44,8,64),'e_ghost':(['Ghost_0','Ghost_1','Ghost_2','Ghost_3','Ghost_4'],{'Ghost_Main':(.05,.02,.16)},(.4,1.6,2.4),44,8,64),
'e_moth':(['Glub_0','Glub_1','Glub_2','Glub_3'],{'Glub_Main':(.32,.25,.42)},AMB,34,8,72),'e_shroom':(['Mushnub_Blob'],{},AMB,28,8,48),'e_shroombig':(['Mushnub_Evolved'],{},AMB,42,8,64),'e_myco':(['MushroomKing'],{},AMB,46,8,72),'e_yeti':(['Yeti_0','Yeti_1','Yeti_2','Yeti_3','Yeti_4','Yeti_5'],{},(.5,1.6,2.4),50,8,64),
'e_frog':(['Frog_'],{'Frog_Main':(.1,.3,.12)},AMB,30,8,56),'e_drake':(['Dragon_Fly_'],{},AMB,26,8,88),'e_imp':(['Demon_Flying'],{},AMB,46,8,72),'e_squid':(['Squidle'],{'*':(.32,.12,.55)},(.6,2,2.4),38,8,64),'e_fish':(['Fish_Blob'],{},AMB,30,8,48),'e_bunny':(['Bunny_'],{},None,30,8,40),'b_shroom':(['Mushnub_Evolved'],{'MushroomKing_Secondary':(.42,.05,.3)},(2.4,1.2,.2),112,12,208),'b_king':(['Green_Blob'],{'Green_Main':(.12,.33,.08)},(1.7,1.7,1.6),84,8,136),'e_raider':(['Orc_Skull'],{},AMB,46,8,64)}
part=int(sys.argv[2])
if part<2:
    s=reset(4); allo=imp('dl/sk/umonsters.glb'); base={m.name:tuple(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value) for m in bpy.data.materials if m.node_tree and 'Principled BSDF' in m.node_tree.nodes}
    names=[n for n in sorted(M) if n in sys.argv[3].split(',')][part::2]
    for n in names:
        pre,col,eye,h,nf,W=M[n]; ms=[o for o in allo if o.type=='MESH' and any(o.name.startswith(p) for p in pre)]
        for o in allo:
            if o.type=='MESH': o.hide_render=o not in ms
        for o in ms:
            for sl in o.material_slots:
                b=sl.material.node_tree.nodes.get('Principled BSDF')
                if not b: continue
                nm=sl.material.name; c=base[nm]; eyes='Eye' in nm
                if not eyes:
                    for k,v in col.items():
                        if k in nm or (k=='*' and not any(q in nm for q in col if q!='*')): c=(*v,1)
                b.inputs['Base Color'].default_value=c; w='Eye_White' in nm and eye is not None
                b.inputs['Emission Color'].default_value=(*(np.array(eye)*.45 if w else (0,0,0)),1); b.inputs['Emission Strength'].default_value=1 if w else 0
        s.frame_set(1); boxes=[]
        for f in(1,7,13,19): s.frame_set(f); boxes.append(bbox(ms))
        lo=np.min([b[0] for b in boxes],0); hi=np.max([b[1] for b in boxes],0); k=2 if W>100 else 3; p=(hi[2]-lo[2])/h
        cen=((lo+hi)/2); cen[2]=lo[2]+(W/2-3)*p; cam_side({'e_drake':-140}.get(n,-145),5,cen,p/k,W*k,W*k); C=[];N=[]
        for i in range(nf): s.frame_set(1+i*24//nf); c,nn=pixelize(*render(),k=k,gain=1.15); C.append(c);N.append(nn)
        Image.fromarray(np.concatenate(C,1)).save(f'spr/{n}.png'); Image.fromarray(np.concatenate(N,1)).save(f'spr/{n}_n.png')
        json.dump({'size':W,'feet':W-3,'anims':{'idle':[0,nf,10,[]]}},open(f'spr/{n}.json','w')); print('@@',n,flush=True)
elif part==2:
    s=reset(5); a=imp('dl/sk/umonsters.glb'); m=[o for o in a if o.name.startswith('Goleling_Evolved_3')]
    for o in a:
        if o.type=='MESH': o.hide_render=o not in m
    lo,hi=bbox(m); cam_side(-120,14,(lo+hi)/2,(max(hi-lo))/44/3,64*3,64*3); c,n=pixelize(*render(),k=3,gain=1.25); Image.fromarray(c).save('spr/crown.png'); Image.fromarray(n).save('spr/crown_n.png')
if part in(2,3):
    B={2:('b_golem','dl/sk/golem.glb',{'idle':('Idle',8,8),'walk':('Walk',10,10),'atk1':('Attack1',12,12),'atk2':('Attack2',12,12),'atk3':('Attack3',9,12),'guard':('Defence2',10,9)},128,224),
       3:('b_shroom','dl/sk/mushboss.glb',{'idle':('Idle',8,8),'walk':('Walk',10,10),'atk':('Attack',10,12),'death':('Die',10,8)},118,208)}
    n,f,an,h,W=B[part]; s=reset(4); new=imp(f); arm=[o for o in new if o.type=='ARMATURE'][0]
    if part==2:
        for im in bpy.data.images:
            if im.size[0]:
                x=np.empty(im.size[0]*im.size[1]*4,'f'); im.pixels.foreach_get(x); x=x.reshape(-1,4); q=x[:,:3]; L=q.mean(-1,keepdims=True); cool=q[:,2]>q[:,0]; x[:,:3]=np.where(cool[:,None],np.clip(L*np.array([1.15,.85,1.75])*1.25,0,1),np.clip(q[:,[2,1,0]]*np.array([.8,1.3,1.4]),0,1)); im.pixels.foreach_set(x.ravel()); im.update()
    for tr in arm.animation_data.nla_tracks: tr.mute=True
    def setf(ac,fr):
        arm.animation_data.action=ac
        if ac.slots: arm.animation_data.action_slot=ac.slots[0]
        s.frame_set(int(fr))
    A={a.name:a for a in bpy.data.actions}; setf(A[an['idle'][0]],0); lo,hi=bbox(new); k=2; p=(hi[2]-lo[2])/h; cen=(lo+hi)/2; cen[2]=lo[2]+(W/2-6)*p; cam_side(-146,5,cen,p/k,W*k,W*k)
    nc=max(v[1] for v in an.values()); C=np.zeros((W*len(an),W*nc,4),'u1'); N=np.full((W*len(an),W*nc,3),(128,128,255),'u1'); meta={'size':W,'feet':W-6,'anims':{}}
    for r,(q,(ac,nf,fps)) in enumerate(an.items()):
        a0,a1=A[ac].frame_range
        for i in range(nf):
            setf(A[ac],a0+(a1-a0)*(i/nf if q in('idle','walk') else i/(nf-1))); c,nn=pixelize(*render(),k=k,gain=1.1); C[r*W:r*W+W,i*W:i*W+W]=c; N[r*W:r*W+W,i*W:i*W+W]=nn
        meta['anims'][q]=[r,nf,fps,[]]
    Image.fromarray(C).save(f'spr/{n}.png'); Image.fromarray(N).save(f'spr/{n}_n.png'); json.dump(meta,open(f'spr/{n}.json','w')); print('@@',n)

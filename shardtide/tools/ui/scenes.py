"""python3 scenes.py menu|logo|battle|load|blurs OUT.png  - Cycles stills used by the UI"""
import sys, os, math; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy, figs, numpy as np
from mathutils import Vector
kind,OUT=sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); figs.materials(); sc=bpy.context.scene; rng=np.random.default_rng(5)
R=sc.render; R.engine='CYCLES'; sc.cycles.samples=int(os.environ.get('SPP',48)); sc.cycles.use_denoising=True; sc.cycles.denoiser='OPENIMAGEDENOISE'; sc.cycles.max_bounces=6; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; k=float(os.environ.get('K',1)); R.resolution_x,R.resolution_y=int(1920*k),int(1080*k)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; WN,WL=w.node_tree.nodes,w.node_tree.links; e=WN.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load('tools/dl/umhlanga_sunrise.hdr'); mp=WN.new('ShaderNodeMapping'); tc=WN.new('ShaderNodeTexCoord'); WL.new(tc.outputs['Generated'],mp.inputs[0]); WL.new(mp.outputs[0],e.inputs[0]); hs=WN.new('ShaderNodeHueSaturation'); WL.new(e.outputs[0],hs.inputs['Color']); WL.new(hs.outputs[0],WN['Background'].inputs[0])
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam
def look(p,t,fov): cam.location=p; cam.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.data.angle=math.radians(fov)
def area(p,t,e,s,c): l=bpy.data.lights.new('l','AREA'); l.energy=e; l.size=s; l.color=c; o=bpy.data.objects.new('l',l); sc.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler()
def sun(d,e,c,a=2): l=bpy.data.lights.new('s','SUN'); l.energy=e; l.color=c; l.angle=math.radians(a); o=bpy.data.objects.new('s',l); sc.collection.objects.link(o); o.rotation_euler=(-Vector(d)).to_track_quat('-Z','Y').to_euler()
def place(objs,loc,rot=0,s=1.,tilt=(0,0)):
    from mathutils import Matrix,Euler
    M=Matrix.Translation(loc)@Euler((tilt[0],tilt[1],rot)).to_matrix().to_4x4()@Matrix.Scale(s,4)
    for o in objs: o.matrix_world=M@o.matrix_world
def fbm(x,y,seed=0,oct=6):
    r=np.random.default_rng(seed); h=np.zeros_like(x); a=1.; f=1.
    for i in range(oct):
        for _ in range(3): t=r.uniform(0,6.28); h+=a*np.sin((x*np.cos(t)+y*np.sin(t))*f*r.uniform(.8,1.3)+r.uniform(0,6.28)+1.3*np.sin((x*np.sin(t)-y*np.cos(t))*f*.7+r.uniform(0,6.28)))/3
        a*=.5; f*=2.05
    return h
def ground(sx,sy,n,hf,mat):
    X,Y=np.meshgrid(np.linspace(-sx/2,sx/2,n),np.linspace(-sy/2,sy/2,int(n*sy/sx))); Z=hf(X,Y); H,W=X.shape; idx=np.arange(H*W).reshape(H,W); F=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4)
    m=bpy.data.meshes.new('g'); m.vertices.add(H*W); m.vertices.foreach_set('co',np.stack([X,Y,Z],-1).astype('f').ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index',F.ravel().astype('i')); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i')); m.update(calc_edges=True); m.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); o=bpy.data.objects.new('g',m); sc.collection.objects.link(o); m.materials.append(mat); return o
def sand(wet_z,dry=(.33,.235,.15),wet=(.095,.066,.046),grain=60,falloff=.5):
    m,N,L,B=figs.nt('sand'); g=N.new('ShaderNodeNewGeometry'); s=N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.6; n.inputs['Detail'].default_value=8; L.new(g.outputs['Position'],n.inputs[0])
    a=N.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; L.new(n.outputs[0],a.inputs[0]); a.inputs[1].default_value=-falloff*.8; L.new(s.outputs[2],a.inputs[2]); r=N.new('ShaderNodeMapRange'); r.inputs[1].default_value=wet_z-falloff*.4; r.inputs[2].default_value=wet_z+falloff*.6; L.new(a.outputs[0],r.inputs[0])
    c=N.new('ShaderNodeMix'); c.data_type='RGBA'; L.new(r.outputs[0],c.inputs[0]); c.inputs[6].default_value=(*wet,1); c.inputs[7].default_value=(*dry,1); L.new(c.outputs[2],B.inputs['Base Color']); q=N.new('ShaderNodeMapRange'); q.inputs[3].default_value=.13; q.inputs[4].default_value=.92; L.new(r.outputs[0],q.inputs[0]); L.new(q.outputs[0],B.inputs['Roughness'])
    b=N.new('ShaderNodeBump'); n2=N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=grain; n2.inputs['Detail'].default_value=6; L.new(g.outputs['Position'],n2.inputs[0]); L.new(n2.outputs[0],b.inputs['Height']); b.inputs['Strength'].default_value=.35; b.inputs['Distance'].default_value=.6/grain; L.new(b.outputs[0],B.inputs['Normal']); return m
def water(z,size,scale=3.,col=(.02,.06,.06),rough=.03,bump=.12,alpha=.0):
    m,N,L,B=figs.nt('water'); B.inputs['Base Color'].default_value=(*col,1); B.inputs['Roughness'].default_value=rough; B.inputs['Transmission Weight'].default_value=alpha; B.inputs['IOR'].default_value=1.33; g=N.new('ShaderNodeNewGeometry'); mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,2.4,1); L.new(g.outputs['Position'],mp.inputs[0]); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=5; L.new(mp.outputs[0],n.inputs[0]); b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.3/scale; L.new(n.outputs[0],b.inputs['Height']); L.new(b.outputs[0],B.inputs['Normal'])
    bpy.ops.mesh.primitive_plane_add(size=size,location=(0,0,z)); bpy.context.object.data.materials.append(m)
def shards(n,box,mats,s=(.12,.4),hf=lambda x,y:0):
    from ceramic_kit import lathe
    for i in range(n):
        f=figs.F(); a=rng.uniform(.5,1.1); f.add(lathe([(.93,-.25*a),(1.0,-.1),(1.0,.2*a),(.94,.3*a),(.9,.1),(.9,-.15)],segs=10,sub=3,arc=(0,a),wobble=.03),mats[i%len(mats)],(-1,0,0)); x,y=rng.uniform(box[0],box[1]),rng.uniform(box[2],box[3]); S=rng.uniform(*s); place(f.o,(x,y,hf(x,y)+S*.12),rng.uniform(0,6.28),S*1.5,(rng.uniform(-.4,.4),1.35+rng.uniform(-.3,.3)))
VASE=[(0,0),(.52,0),(.56,.06),(.9,.5),(1.18,1.1),(1.2,1.6),(.98,2.15),(.6,2.55),(.36,2.9),(.29,3.4),(.28,4.0),(.33,4.4),(.52,4.72),(.6,4.8),(.56,4.82),(.44,4.7),(.24,4.35),(.2,3.6)]
if kind=='menu':
    hf=lambda x,y: .10*fbm(x*.35,y*.8,3,5)+.012*np.sin(y*9+2*np.sin(x*.8))-.055*np.clip(-(y-1)*-.35,-3,3)*0-.035*(y+2)
    ground(26,30,900,hf,sand(.16,dry=(.27,.185,.12),grain=45)); water(-.02,400,1.6,bump=.22)
    f=figs.F(); f.L(VASE,'GG',segs=96,sub=8,wobble=.006); f.L([(.525,0),(.57,.03),(.55,.07)],'C',segs=96,sub=2); place(f.o,(2.5,.6,-.12),.4,1.0,(.03,-.05))
    f=figs.F(); f.L([(0,0),(.4,0),(.46,.05),(1.0,.4),(1.28,.8),(1.3,.86),(1.24,.84),(.92,.46),(.3,.16),(0,.14)],'W',segs=80,sub=6); f.L([(1.27,.84),(1.31,.87),(1.27,.89)],'O',segs=80,sub=2); place(f.o,(5.05,-.5,.0),0,.72,(.1,.24))
    f=figs.F(); f.L([(0,0),(.6,0),(1.0,.35),(1.1,.8),(.95,1.25),(.7,1.45),(.72,1.55)],'IG',segs=80,sub=6,ridges=.008); f.L([(0,.55),(.12,.54),(.16,.4),(.12,.32),(.5,.2),(.8,0),(0,0)],'A',(0,0,1.55),segs=64); place(f.o,(4.55,2.1,-.1),1,1.0)
    for i,(n,x,y,a,s) in enumerate((('xt_spear',-.9,3.4,-1.2,.42),('xt_spear',-1.55,3.8,-1.2,.42),('xt_spear',-.3,3.9,-1.2,.42),('xt_heron',-2.3,4.4,-1.0,.42),('xt_sling',.35,4.4,-1.3,.42),('xt_urn',-1.2,5.6,-1.1,.5),('xt_gourd',.9,5.6,-1.4,.45))): place(figs.make(n),(x,y,float(hf(np.array(x),np.array(y)))),a,s)
    shards(26,(-2,6,-2.6,1.8),['G','GG','W','I','A'],(.10,.34),lambda x,y:float(hf(np.array(x),np.array(y))))
    look((.9,-8.2,1.75),(1.0,0,2.02),38); cam.data.dof.use_dof=True; cam.data.dof.focus_distance=8.9; cam.data.dof.aperture_fstop=1.1; cam.data.lens=cam.data.lens
    mp.inputs['Rotation'].default_value=(0,0,math.radians(float(os.environ.get('ROT',200)))); hs.inputs['Saturation'].default_value=1.05; WN['Background'].inputs[1].default_value=.42; sun((-.85,.35,.34),2.6,(1,.62,.34),1.5); area((6,-6,5),(2.5,0,1.5),90,4,(.6,.8,1)); sc.view_settings.exposure=.25
elif kind=='logo':
    R.film_transparent=True; R.image_settings.color_mode='RGBA'; R.resolution_x,R.resolution_y=int(1400*k),int(720*k); font=bpy.data.fonts.load('tools/dl/Serif_SubsetOTF_SC_NotoSerifSC-Black.otf')
    m=figs.glaze('logo',(.80,.86,.78),(.50,.66,.55),(.10,.24,.19),rough=.1,gold=.8,crackle=.15)
    for i,ch in enumerate('碎潮'):
        c=bpy.data.curves.new('t','FONT'); c.body=ch; c.font=font; c.size=3; c.extrude=.16; c.bevel_depth=.045; c.bevel_resolution=4; c.align_x='CENTER'; c.materials.append(m); o=bpy.data.objects.new('t',c); sc.collection.objects.link(o); o.location=(-1.62+3.24*i,0,-1.1); o.rotation_euler=(math.pi/2,0,0)
    look((0,-12,.05),(0,0,.02),33); area((-5,-6,6),(0,0,0),620,2,(1,.84,.62)); area((6,-5,1),(0,0,0),130,3,(.6,.82,1)); area((0,-4,-5),(0,0,0),60,4,(.7,.9,1)); WN['Background'].inputs[1].default_value=.5; sc.view_settings.exposure=.2
elif kind=='battle':
    hf=lambda x,y: 1.0+.55*fbm(x*.09,y*.09,8,4)+.02*fbm(x*1.6,y*1.6,2,3)+.012*np.sin(y*7+x*2+2*np.sin(x*.7))+2.6/(1+np.exp(-(x*.55+y*.9-15+1.6*np.sin(x*.35))*2.2))-1.2/(1+np.exp((x+9-.35*y+1.3*np.sin(y*.4))*.8))
    ground(64,60,1100,hf,sand(1.15,dry=(.22,.16,.11),wet=(.085,.062,.046),grain=9,falloff=.7)); water(.50,300,.9,col=(.015,.055,.06),bump=.3)
    H=lambda x,y: max(.35,float(hf(np.array(float(x)),np.array(float(y)))))
    team={0:figs.simple('to',(1,.32,.03),.4,0),1:figs.simple('tb',(.02,.22,.62),.4,0)}
    def ring(x,y,r,t):
        bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=.035,major_segments=40 if t==0 else 4,minor_segments=6,location=(x,y,H(x,y)+.06)); bpy.context.object.data.materials.append(team[t])
    def U(n,x,y,a,t,s=1.): place(figs.make(n),(x,y,H(x,y)),a,s); ring(x,y,{'xt_urn':1.4,'js_walker':1.8,'js_rhino':1.1,'xt_lotus':1.0,'js_dragon':1.5,'xt_gourd':.9,'xt_heron':.7}.get(n,.55),t)
    for i in range(12): U('xt_spear',-2.5+.95*(i%6)+rng.uniform(-.15,.15),-1.5-1.0*(i//6)+rng.uniform(-.15,.15)+.35*(i%6),.55+rng.uniform(-.2,.2),0)
    for i in range(9): U('xt_sling',-4.5+1.1*(i%5)+rng.uniform(-.2,.2),-4.1-1.1*(i//5)+rng.uniform(-.2,.2)+.35*(i%5),.6+rng.uniform(-.2,.2),0)
    U('xt_ewer',-3.8,-6.6,.6,0); U('xt_ewer',-1.9,-6.1,.6,0); U('xt_lotus',.6,-6.2,.7,0); U('xt_urn',-6.6,-2.0,.5,0); U('xt_gourd',-9.8,-1.0,.4,0); U('xt_gourd',-10.6,1.4,.3,0); [U('xt_heron',-7.8+.9*i,3.2+.7*i,.1,0) for i in range(3)]
    for i in range(10): U('js_jar',2.8+.4*(i//5)*2.6+rng.uniform(-.15,.15),4.4-1.05*(i%5)+rng.uniform(-.15,.15)+(i//5)*.4,math.pi+.6+rng.uniform(-.2,.2),1)
    for i in range(6): U('js_ember',5.4+.9*(i%2)+rng.uniform(-.1,.1),5.6-1.2*(i//2),math.pi+.6,1)
    U('js_rhino',1.0,5.8,-2.0,1); U('js_rhino',-1.0,6.9,-2.0,1); U('js_dragon',9.2,5.4,math.pi+.5,1); U('js_walker',7.6,9.4,math.pi+.8,1); [U('js_tile',4+1.1*i,8.0+.2*i,-2.3,1) for i in range(4)]
    place(figs.make('r_wreck'),(-6.4,8.6,H(-6.4,8.6)-.1),.6,2.0); [place(figs.make('r_clay'),(9+1.6*i,-3.4+.6*i,H(9+1.6*i,-3.4+.6*i)-.15),i,1.3) for i in range(3)]; [U('xt_worker',8+1.3*i,-5+.3*i,1.4+i,0) for i in range(4)]; place(figs.make('js_barracks'),(12,14,H(12,14)),-2.2,1.6); place(figs.make('js_tower'),(5.5,14.5,H(5.5,14.5)),-2.2,1.5)
    shards(90,(-3,5,-1.5,5),['G','W','I','A','G','I'],(.10,.26),H)
    p=math.radians(55); D=34; t=Vector((.3,.8,1)); look(t+Vector((0,-math.cos(p)*D,math.sin(p)*D)),t,46.5); sun((-.75,.25,.5),3.6,(1,.74,.5),1.2); WN['Background'].inputs[1].default_value=.55; mp.inputs['Rotation'].default_value=(0,0,3.4); sc.view_settings.exposure=.1
elif kind=='load':
    from ceramic_kit import lathe
    m,N,L,B=figs.nt('soot'); B.inputs['Base Color'].default_value=(.05,.032,.022,1); B.inputs['Roughness'].default_value=.8
    f=figs.F(); f.add(lathe([(5.2,-1),(5.0,1.5),(4.2,3.4),(2.2,4.8),(0,5.2)],segs=64,sub=6),'C',(0,3,0)); f.o[0].data.materials[0]=m; f.S((14,14,.3),'C',(0,3,-.15)); f.o[1].data.materials[0]=m
    items=[('GG',VASE,(-.2,3.6),.62),('W',figs.JAR,(-1.75,2.9),1.5),('I',figs.JAR,(1.45,3.0),1.7),('G',[(0,0),(.4,0),(.5,.06),(1.0,.5),(1.2,.9),(1.15,.9),(.8,.45),(0,.2)],(.9,1.7),.62),('A',figs.JAR,(-2.9,4.3),2.0),('IG',VASE,(2.7,4.4),.55),('G',figs.JAR,(-.95,1.9),.9)]
    for mt,pr,(x,y),s in items: f.L(pr,mt,(x,y,0),segs=72,sub=7,scale=s)
    for i in range(70): a=rng.uniform(0,6.28); r=rng.uniform(3.2,4.7); f.S((.35,.3,.22),'E' if rng.random()<.55 else 'D',(math.cos(a)*r,3+math.sin(a)*r,.08),(rng.uniform(-1,1),rng.uniform(-1,1),a),bevel=.05)
    look((0,-4.6,1.9),(0,3,1.25),44); cam.data.dof.use_dof=True; cam.data.dof.focus_distance=8.0; cam.data.dof.aperture_fstop=1.6; WN['Background'].inputs[1].default_value=.0; area((0,6.9,.5),(0,2.5,1.2),420,2.6,(1,.32,.07)); area((-4,3,.4),(0,3,1),130,1.6,(1,.38,.09)); area((4,3,.4),(0,3,1),130,1.6,(1,.38,.09)); area((-2.5,-4,4.5),(0,3,1),60,2,(.55,.75,.9)); sc.view_settings.exposure=.55
R.filepath=OUT; R.image_settings.file_format='PNG'; bpy.ops.render.render(write_still=True)

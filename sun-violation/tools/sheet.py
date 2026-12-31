import sys; sys.path.insert(0,'/home/user/sun-violation/tools')
from common import *
def main(names,out,cols=11,tilt=38,cell=1.25,res=1650,spl=12):
    reset(); D='/home/user/sun-violation/assets/models/'
    mat=bpy.data.materials.new('v'); mat.use_nodes=True; nt=mat.node_tree; a=nt.nodes.new('ShaderNodeVertexColor'); a.layer_name='Color'
    g=nt.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value=2.2
    nt.links.new(a.outputs[0],g.inputs[0]); nt.links.new(g.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8
    rows=math.ceil(len(names)/cols)
    for i,k in enumerate(names):
        bpy.ops.import_scene.gltf(filepath=D+k+'.glb'); o=bpy.context.selected_objects[0]
        if o.data.color_attributes: a.layer_name=o.data.color_attributes[0].name
        o.data.materials.clear(); o.data.materials.append(mat)
        x,y=(i%cols)*cell,-(i//cols)*cell*1.05; o.location=(x,y,0)
        t=bpy.data.curves.new('t','FONT'); t.body=k; t.size=.13; to=bpy.data.objects.new('t',t); to.location=(x-.5,y-.62,.3); to.rotation_euler=(math.radians(tilt),0,0); bpy.context.scene.collection.objects.link(to)
    sc=bpy.context.scene; cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; W=cols*cell; cam.ortho_scale=W; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
    cx,cy=(cols-1)*cell/2,-(rows-1)*cell*1.05/2; r=math.radians(tilt); co.location=(cx,cy-math.sin(r)*30,math.cos(r)*30); co.rotation_euler=(r,0,0)
    s=bpy.data.lights.new('s','SUN'); s.energy=3.5; so=bpy.data.objects.new('s',s); so.rotation_euler=(.5,.4,0); sc.collection.objects.link(so)
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.4,.55,1)
    sc.render.engine='CYCLES'; sc.cycles.samples=spl; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Standard'
    sc.render.resolution_x=res; sc.render.resolution_y=int(res*rows*1.05*max(.7,math.cos(r))/cols*1.12); sc.render.filepath=out; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    main(sorted(f[:-4] for f in os.listdir('/home/user/sun-violation/assets/models') if f.endswith('.glb')),'/tmp/claude-0/s/011964732488/scratchpad/sheet.png')

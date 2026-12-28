"""Shared modelling kit: every unit/building of the game is built from wheel-thrown ceramic forms.
READ-ONLY for modellers (import it). Units: metres, Z up, model faces +X. Output of Model.export(dir):
  <id>.glb        one merged mesh in rest pose. COLOR_0 = (AO, team mask, material id/8, glaze pooling). TEXCOORD_1.x = part index
  <id>.anim.json  {"parts":[...],"clips":{"idle":{"fps":20,"loop":true,"events":{"hit":0.25},"frames":[[12 floats * parts]...]}}}
Material ids: 0 main glaze, 1 second glaze, 2 bare clay, 3 iron, 4 gold, 5 wood/reed, 6 ember (emissive), 7 cloth/rope
"""
import bpy, bmesh, math, json, os
import numpy as np
from mathutils import Vector, Matrix, Euler
from mathutils.bvhtree import BVHTree
MAIN, SECOND, CLAY, IRON, GOLD, WOOD, EMBER, CLOTH = range(8)
FPS = 20

def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)

def _catmull(pts, sub):
    P = [np.array(p, float) for p in pts]; out = []
    P = [2*P[0]-P[1]] + P + [2*P[-1]-P[-2]]
    for i in range(1, len(P)-2):
        for k in range(sub):
            t = k/sub; a, b, c, d = P[i-1:i+3]
            out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out.append(P[-2]); return [(max(0., q[0]), q[1]) for q in out]

def mesh(verts, faces):
    m = bpy.data.meshes.new('m'); m.from_pydata([tuple(v) for v in verts], [], faces); m.update(); return m

def lathe(profile, segs=20, sub=3, wobble=0., ridges=0., seed=0, flute=0, flute_d=0., squash=1., arc=(0, 2*math.pi)):
    """Wheel-thrown form. profile = [(radius, z), ...] bottom to top (go back down inside for an open mouth).
    sub=1 keeps hard corners; wobble = hand-made irregularity (0..0.05); ridges = throwing rings; flute = number of carved lobes."""
    pr = _catmull(profile, sub) if sub > 1 else [(float(r), float(z)) for r, z in profile]
    rng = np.random.default_rng(seed); ph = rng.uniform(0, 6.28, 6); n = len(pr); full = abs(arc[1]-arc[0]-2*math.pi) < 1e-4
    cols = segs if full else segs+1; V = []; F = []
    for j, (r, z) in enumerate(pr):
        for i in range(cols):
            a = arc[0]+(arc[1]-arc[0])*i/segs
            k = 1+wobble*(math.sin(a*2+ph[0]+z*2)*.6+math.sin(a*3+ph[1]-z*3)*.4)+ridges*math.sin(z*60+a+ph[2])
            if flute: k *= 1-flute_d*abs(math.sin(a*flute/2))**.7*math.sin(math.pi*min(1, j/(n-1)))
            V.append((math.cos(a)*r*k, math.sin(a)*r*k*squash, z))
    for j in range(n-1):
        for i in range(segs):
            i2 = (i+1) % cols if full else i+1
            F.append((j*cols+i, j*cols+i2, (j+1)*cols+i2, (j+1)*cols+i))
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.remove_doubles(b, verts=b.verts, dist=1e-4); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-4)
    bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=segs+1) if full else None
    bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m

def tube(points, radii, segs=8, sub=4, flat=1.):
    """Handle, spout, strap, limb: a swept round section along a smooth path. radii: float or one per point. flat<1 = strap."""
    if not hasattr(radii, '__len__'): radii = [radii]*len(points)
    P = [np.array(p, float) for p in points]; P2 = [2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; R = list(radii); R = [R[0]]+R+[R[-1]]; pts = []; rs = []
    for i in range(1, len(P2)-2):
        for k in range(sub):
            t = k/sub; a, b, c, d = P2[i-1:i+3]; pts.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)); rs.append(R[i]*(1-t)+R[i+1]*t)
    pts.append(P[-1]); rs.append(R[-2]); V = []; F = []; up = np.array([0, 0, 1.]); prev = None
    for i, p in enumerate(pts):
        d = pts[min(i+1, len(pts)-1)]-pts[max(i-1, 0)]; d /= np.linalg.norm(d)+1e-9
        x = np.cross(d, up) if prev is None else prev-d*np.dot(prev, d)
        if np.linalg.norm(x) < 1e-3: x = np.cross(d, [1., 0, 0])
        x /= np.linalg.norm(x); y = np.cross(d, x); prev = x
        for s in range(segs): a = 2*math.pi*s/segs; V.append(p+rs[i]*(math.cos(a)*x+math.sin(a)*y*flat))
    for i in range(len(pts)-1):
        for s in range(segs): F.append((i*segs+s, i*segs+(s+1) % segs, (i+1)*segs+(s+1) % segs, (i+1)*segs+s))
    F.append(tuple(range(segs))[::-1]); F.append(tuple((len(pts)-1)*segs+s for s in range(segs)))
    m = mesh(V, F); b = bmesh.new(); b.from_mesh(m); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(m); b.free(); return m

def slab(size, bevel=.02, loc=(0, 0, 0), rot=(0, 0, 0), taper=1.):
    """Slab-built clay block with soft edges (plinths, tiles, axles)."""
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1.); 
    for v in b.verts:
        k = taper if v.co.z > 0 else 1.; v.co = Vector((v.co.x*size[0]*k, v.co.y*size[1]*k, v.co.z*size[2]))
    if bevel: bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=2, profile=.6, affect='EDGES')
    b.transform(Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4()); m = bpy.data.meshes.new('s'); b.to_mesh(m); b.free(); return m

def xf(m, loc=(0, 0, 0), rot=(0, 0, 0), scale=1.):
    s = (scale,)*3 if not hasattr(scale, '__len__') else scale
    m = m.copy(); m.transform(Matrix.Translation(loc) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))); return m

class Part:
    def __init__(s, name, pivot, parent): s.name, s.pivot, s.parent, s.geo = name, Vector(pivot), parent, []
    def add(s, m, mat=MAIN, team=0.):
        """team: 0..1 or function(co)->0..1 ; paint 15-25% of the area seen from above."""
        s.geo.append((m, mat, team)); return s

class Model:
    def __init__(s, id): s.id, s.parts, s.clips = id, [], {}
    def part(s, name, pivot=(0, 0, 0), parent=None): p = Part(name, pivot, parent); s.parts.append(p); return p
    def clip(s, name, seconds, pose, loop=True, events=None):
        """pose(t01) -> {part: dict(loc=(x,y,z), rot=(rx,ry,rz) radians, scale=k)}; offsets around each part's pivot, inherited by children."""
        s.clips[name] = (seconds, pose, loop, events or {})
    def _mats(s, pose):
        W = {}
        for p in s.parts:
            d = pose.get(p.name, {}); k = d.get('scale', 1.); k = (k,)*3 if not hasattr(k, '__len__') else k
            L = Matrix.Translation(p.pivot+Vector(d.get('loc', (0, 0, 0)))) @ Euler(d.get('rot', (0, 0, 0))).to_matrix().to_4x4() @ Matrix.Diagonal((*k, 1)) @ Matrix.Translation(-p.pivot)
            W[p.name] = (W[p.parent] @ L) if p.parent else L
        return [W[p.name] for p in s.parts]
    def build(s):
        V, F, N, mats, team, pidx = [], [], [], [], [], []
        for pi, p in enumerate(s.parts):
            for m, mat, tm in p.geo:
                o = len(V)
                for v in m.vertices: V.append(tuple(v.co)); mats.append(mat); pidx.append(pi); team.append(float(tm(v.co)) if callable(tm) else float(tm))
                for f in m.polygons: F.append(tuple(o+i for i in f.vertices))
        me = mesh(V, F); n = len(V); me.polygons.foreach_set('use_smooth', [True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(42))
        bvh = BVHTree.FromPolygons([Vector(v) for v in V]+[Vector((-9, -9, -.001)), Vector((9, -9, -.001)), Vector((9, 9, -.001)), Vector((-9, 9, -.001))], F+[(n, n+1, n+2, n+3)])
        rng = np.random.default_rng(1); dirs = rng.normal(size=(48, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]
        size = max(.4, max(abs(c) for v in V for c in v)); ao = np.ones(n); curv = np.zeros(n); cnt = np.zeros(n)
        for e in me.edges:
            a, b = e.vertices; d = (me.vertices[b].co-me.vertices[a].co); L = d.length+1e-6; d /= L
            c = (me.vertices[b].normal-me.vertices[a].normal).dot(d)/L; curv[a] += c; curv[b] += c; cnt[a] += 1; cnt[b] += 1
        curv /= np.maximum(cnt, 1); pool = np.clip(.5-curv*size*.09, 0, 1)
        for i, v in enumerate(me.vertices):
            hit = tot = 0.
            for d in dirs:
                w = d.dot(v.normal)
                if w <= .05: continue
                tot += w; r = bvh.ray_cast(v.co+v.normal*.004*size, Vector(d), size*.8)
                if r[0] is not None: hit += w*(1-r[3]/(size*.8))
            ao[i] = 1-hit/max(tot, 1e-6)
        col = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        col.data.foreach_set('color', np.stack([ao, team, np.array(mats)/8., pool], 1).astype('f4').ravel())
        me.uv_layers.new(name='UV0'); uv = me.uv_layers.new(name='Part'); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li)
        u = np.zeros((len(li), 2), 'f4'); u[:, 0] = np.array(pidx)[li]; uv.data.foreach_set('uv', u.ravel()); me.color_attributes.active_color = col
        s.obj = bpy.data.objects.new(s.id, me); bpy.context.scene.collection.objects.link(s.obj); s.tris = sum(len(f)-2 for f in F); s.pidx = np.array(pidx); return s.obj
    def export(s, out):
        os.makedirs(out, exist_ok=True)
        if not hasattr(s, 'obj'): s.build()
        bpy.ops.object.select_all(action='DESELECT'); s.obj.select_set(True); bpy.context.view_layer.objects.active = s.obj
        bpy.ops.export_scene.gltf(filepath=f'{out}/{s.id}.glb', use_selection=True, export_format='GLB', export_materials='NONE', export_vertex_color='ACTIVE', export_animations=False, export_yup=True)
        J = {'parts': [p.name for p in s.parts], 'axes': 'blender Z-up, facing +X; row-major 3x4', 'clips': {}}
        for k, (sec, pose, loop, ev) in s.clips.items():
            nf = max(1, round(sec*FPS)); fr = []
            for f in range(nf if loop else nf+1): fr.append([round(x, 4) for M in s._mats(pose(f/nf)) for row in M[:3] for x in row])
            J['clips'][k] = {'fps': FPS, 'loop': loop, 'events': ev, 'frames': fr}
        json.dump(J, open(f'{out}/{s.id}.anim.json', 'w'), separators=(',', ':')); return s.tris
    def pose_mesh(s, clip, t):
        M = s._mats(s.clips[clip][1](t)); me = s.obj.data.copy(); 
        for i, v in enumerate(me.vertices): v.co = M[s.pidx[i]] @ v.co
        return me

PALETTES = {  # albedo of main glaze, second glaze, bare clay ; roughness main
 'xiting': ((.42, .60, .50), (.83, .84, .76), (.36, .20, .13), .16),
 'jinshan': ((.20, .115, .07), (.50, .40, .24), (.33, .165, .10), .42),
 'neutral': ((.55, .52, .45), (.20, .24, .30), (.42, .33, .25), .6)}
def preview_material(pal='xiting', team=(.90, .35, .05)):
    """Approximation of the in-game glaze shader, so previews look like the game."""
    a, b, c, rough = PALETTES[pal]; m = bpy.data.materials.new('glaze'); m.use_nodes = True; T = m.node_tree; N = T.nodes; L = T.links
    bs = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); at = N.new('ShaderNodeVertexColor'); at.layer_name = 'Col'; sp = N.new('ShaderNodeSeparateColor'); L.new(at.outputs[0], sp.inputs[0])
    def ramp(vals):
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
        while len(e) < len(vals): e.new(.5)
        for i, v in enumerate(vals): e[i].position = max(0, (i-.5)/8); e[i].color = (*v, 1) if hasattr(v, '__len__') else (v, v, v, 1)
        L.new(sp.outputs[2], r.inputs[0]); return r.outputs[0]
    def mix(f, x, y, mode='MIX'):
        n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'; n.blend_type = mode; i = [q for q in n.inputs if q.type == 'RGBA']
        (L.new(f, n.inputs[0]) if not isinstance(f, float) else setattr(n.inputs[0], 'default_value', f))
        for q, w in zip(i, (x, y)): (L.new(w, q) if not isinstance(w, tuple) else setattr(q, 'default_value', (*w, 1)))
        return [o for o in n.outputs if o.type == 'RGBA'][0]
    base = ramp([a, b, c, (.05, .05, .055), (.83, .55, .18), (.30, .19, .10), (1, .25, .03), (.45, .36, .25)])
    base = mix(sp.outputs[1], base, team); pr = N.new('ShaderNodeValToRGB'); pr.color_ramp.elements[0].position = .25; pr.color_ramp.elements[0].color = (1.35, 1.2, 1.02, 1); pr.color_ramp.elements[1].position = .75; pr.color_ramp.elements[1].color = (.6, .72, .72, 1); L.new(at.outputs[1], pr.inputs[0])
    base = mix(1., base, pr.outputs[0], 'MULTIPLY'); g = N.new('ShaderNodeCombineColor'); [L.new(sp.outputs[0], g.inputs[i]) for i in range(3)]; base = mix(.8, base, g.outputs[0], 'MULTIPLY')
    L.new(base, bs.inputs['Base Color']); L.new(ramp([rough, .3, .8, .45, .28, .75, .9, .95]), bs.inputs['Roughness']); L.new(ramp([0., 0, 0, .85, 1, 0, 0, 0]), bs.inputs['Metallic'])
    em = ramp([0., 0, 0, 0, 0, 0, 1, 0]); L.new(em, bs.inputs['Emission Strength']); bs.inputs['Emission Color'].default_value = (1, .28, .05, 1); return m

def preview(models, path, pal='xiting', clip=None, times=(0,), w=1200, h=700, samples=24, elev=35, dist=None, lens=50, game=False, team=(.90, .35, .05), gap=None):
    """Contact sheet: every model at every time of `clip`, on wet sand. game=True uses the in-game camera distance (tiny figures)."""
    sc = bpy.context.scene; mat = preview_material(pal, team); objs = []; hide = [o for o in sc.objects]; 
    for o in hide: o.hide_render = True
    hs = [max(max(abs(c) for c in v.co) for v in m.obj.data.vertices) for m in models]; gap = gap or max(math.hypot(v.co.x, v.co.y) for m in models for v in m.obj.data.vertices)*2.7; x = 0
    for m in models:
        for t in times:
            me = m.pose_mesh(clip, t) if clip and clip in m.clips else m.obj.data.copy(); me.materials.clear(); me.materials.append(mat); o = bpy.data.objects.new('p', me); sc.collection.objects.link(o); o.location = (0, x, 0); o.rotation_euler = (0, 0, math.radians(-35)); objs.append(o); x += gap
    pm = mesh([(-60, -60, 0), (60, -60, 0), (60, 60, 0), (-60, 60, 0)], [(0, 1, 2, 3)]); g = bpy.data.materials.new('sand'); g.use_nodes = True; bs = next(n for n in g.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); bs.inputs['Base Color'].default_value = (.30, .25, .19, 1); bs.inputs['Roughness'].default_value = .5; pm.materials.append(g); po = bpy.data.objects.new('g', pm); sc.collection.objects.link(po); objs.append(po)
    mid = Vector((0, (x-gap)/2, max(hs)*.42)); d = dist or (52 if game else max(x*1.0*lens/36*(1.0), max(hs)*2.6)); e = math.radians(55 if game else elev)
    cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = lens; sc.collection.objects.link(cam); cam.location = mid+Vector((math.cos(e)*d, 0, math.sin(e)*d)); cam.rotation_euler = (mid-cam.location).to_track_quat('-Z', 'Y').to_euler(); sc.camera = cam; objs.append(cam)
    sd = bpy.data.lights.new('s', 'SUN'); sd.energy = 3.6; sd.angle = .03; sd.color = (1, .86, .70); so = bpy.data.objects.new('s', sd); so.rotation_euler = (math.radians(48), 0, math.radians(35)); sc.collection.objects.link(so); objs.append(so)
    if not sc.world: sc.world = bpy.data.worlds.new('w')
    sc.world.use_nodes = True; bg = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.42, .55, .72, 1); bg.inputs[1].default_value = .75
    sc.render.engine = 'CYCLES'; sc.cycles.samples = samples; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 3; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'AgX'; sc.render.filepath = path; sc.render.image_settings.file_format = 'PNG'; bpy.ops.render.render(write_still=True)
    for o in objs: bpy.data.objects.remove(o)
    for o in hide: o.hide_render = False

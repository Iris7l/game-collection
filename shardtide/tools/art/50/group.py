"""八个泥裔单位与 xt_spear、js_jar 同比例合影。python group.py：读 out 里的导出件，摆 idle 第一帧。"""
from mud import *
class GM:
    """从 glb+anim.json 读回来的模型，只为出图。"""
    def __init__(s, id):
        s.id = id; n0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{OUT}/{id}.glb'); o = next(iter(set(bpy.data.objects)-n0)); me = o.data; me.transform(o.matrix_world); J = json.load(open(f'{OUT}/{id}.anim.json')); s.J = J; k = len(me.vertices); uv = np.zeros(len(me.loops)*2); me.uv_layers[1].data.foreach_get('uv', uv); vi = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', vi); p = np.zeros(k, int); p[vi] = np.rint(uv[::2]).astype(int); s.pidx = p; s.clips = {c: (len(v['frames'])/v['fps'], v) for c, v in J['clips'].items()}
        ca = me.color_attributes[0]; ca.name = 'Col'; s.me = me; bpy.data.objects.remove(o)
        # 与现有模型同色板：读入的颜色层若是角域则转点域
        if ca.domain != 'POINT': c = np.zeros(len(ca.data)*4, 'f4'); ca.data.foreach_get('color', c); c = c.reshape(-1, 4); q = np.zeros((k, 4), 'f4'); q[vi] = c; me.color_attributes.remove(ca); n = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); n.data.foreach_set('color', q.ravel())
    def pose_mesh(s, clip, t):
        v = s.clips[clip][1]; f = np.array(v['frames'][min(len(v['frames'])-1, int(round(t*len(v['frames']))))]).reshape(-1, 3, 4); me = s.me.copy(); P = np.zeros(len(me.vertices)*3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); L = len(me.loops); cn = np.zeros(L*3, 'f4'); s.me.corner_normals.foreach_get('vector', cn); cn = cn.reshape(-1, 3); vi = np.zeros(L, int); me.loops.foreach_get('vertex_index', vi); A = f[s.pidx]; P = np.einsum('nij,nj->ni', A[:, :, :3], P)+A[:, :, 3]; me.vertices.foreach_set('co', P.ravel()); me.update(); c = np.einsum('nij,nj->ni', A[vi][:, :, :3], cn); c /= np.linalg.norm(c, axis=1)[:, None]+1e-9; me.normals_split_custom_set([tuple(x) for x in c]); return me
IDS = ['xt_spear', 'ny_worker', 'ny_clod', 'ny_reed', 'ny_shaper', 'js_jar', 'ny_eel', 'ny_crab', 'ny_toad', 'ny_mound']; X = [0, 1.55, 2.95, 4.35, 5.7, 7.2, 9.35, 11.9, 14.5, 17.8]; PAL = lambda i: dict(ny='niyi', xt='xiting', js='jinshan')[i[:2]]
if __name__ == '__main__':
    reset(); M = {i: GM(i) for i in IDS}; from PIL import Image
    sheet([(M[i], 'idle', 0, 5, PAL(i)) for i in IDS], '/tmp/_g0.png', w=1400, h=440, samples=28, elev=20, lens=90, gap=X, zc=1.45, fill=22.6)
    sheet([(M[i], 'idle', 0, 5, PAL(i)) for i in IDS], '/tmp/_g1.png', w=1400, h=400, samples=20, elev=55, lens=90, gap=X, zc=.6, fill=22.6)
    sheet([(M[i], 'idle', 0, 5, PAL(i)) for i in IDS], '/tmp/_g2.png', w=1400, h=240, samples=20, elev=55, lens=50, gap=X, zc=.4, dist=52)
    I = [Image.open(f'/tmp/_g{k}.png').convert('RGB') for k in range(3)]; S = Image.new('RGB', (1400, sum(i.height for i in I))); y = 0
    for i in I: S.paste(i, (0, y)); y += i.height
    S.save(IMG+'group.png')

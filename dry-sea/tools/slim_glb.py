"""把 GLB 里顶点与形变的小数尾巴抹掉：位置收到 1/32768 米，法线收到 1/256，肉眼看不出，压缩后小很多。用法 slim_glb.py 文件…（原地改）"""
import sys, json, struct
import numpy as np
def slim(path):
    b = bytearray(open(path, 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); base = 20 + n + 8; done = set()
    def q(i, step, dead=0):
        if i in done: return
        done.add(i); a = j['accessors'][i]; assert a['componentType'] == 5126 and a['type'] == 'VEC3'
        def run(view, off, cnt):
            v = j['bufferViews'][view]; assert v.get('byteStride', 12) == 12; o = base + v.get('byteOffset', 0) + off; x = np.frombuffer(b, '<f4', cnt * 3, o).copy().reshape(-1, 3)
            if dead: x[np.abs(x).max(1) < dead] = 0
            x = (np.round(x / step) * step + 0.0).astype('<f4'); b[o:o + x.nbytes] = x.tobytes(); return x
        if 'sparse' in a: assert 'bufferView' not in a; z = a['sparse']; x = np.vstack([np.zeros((1, 3), '<f4'), run(z['values']['bufferView'], z['values'].get('byteOffset', 0), z['count'])])
        else: x = run(a['bufferView'], a.get('byteOffset', 0), a['count'])
        if 'min' in a: a['min'] = x.min(0).tolist(); a['max'] = x.max(0).tolist()
    for m in j['meshes']:
        for p in m['primitives']:
            q(p['attributes']['POSITION'], 2 ** -15); q(p['attributes']['NORMAL'], 2 ** -8)
            for t in p.get('targets', []):
                if 'POSITION' in t: q(t['POSITION'], 2 ** -15, 1e-4)
                if 'NORMAL' in t: q(t['NORMAL'], 2 ** -8, .012)
    s = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4); d = bytes(b[20 + n:])
    open(path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 20 + len(s) + len(d)) + struct.pack('<II', len(s), 0x4E4F534A) + s + d)
for f in sys.argv[1:]: slim(f)

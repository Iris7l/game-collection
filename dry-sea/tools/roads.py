"""城外的上层路网：每 80 米一个路口，相邻路口之间按真实坡度和障碍量出步行距离，写进 game/data/roads.json，再由引擎转成 roads.bin。
只保留能从横舟走到的路口。中央 16×16 个沿用离线寻路量好的结果。"""
import numpy as np, json, math, sys, pathlib
from multiprocessing import Pool
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra, connected_components
sys.path.insert(0, str(pathlib.Path(__file__).parent)); import world as W
S = '/tmp/claude-0/s/054929613457/scratchpad/w/'; H = np.load(S + 'H.npy'); KIT = {**json.load(open(W.DATA / 'town_kit.json')), **json.load(open(W.DATA / 'world_kit.json'))}; J = json.load(open(W.DATA / 'world.json')); LO, HI = -41, 56; NN = HI - LO + 1
gx = np.abs(np.diff(H, axis=1))[:-1]; gz = np.abs(np.diff(H, axis=0))[:, :-1]; gx2 = np.abs(np.diff(H, axis=1))[1:]; gz2 = np.abs(np.diff(H, axis=0))[:, 1:]
sl = np.maximum(np.hypot(gx, gz), np.hypot(gx2, gz2)) / 2; ok = (sl < math.tan(math.radians(40))) & (H[:-1, :-1] > -11.5); del gx, gz, gx2, gz2, sl
def block(x, z, a, w, d):   # 旋转矩形
    r = math.hypot(w, d) + 1; i0, i1, j0, j1 = [int((v + 4096) / 2) for v in (z - r, z + r, x - r, x + r)]; zz, xx = np.mgrid[i0:i1 + 1, j0:j1 + 1]; px = xx * 2 + 1 - 4096 - x; pz = zz * 2 + 1 - 4096 - z; u = px * math.cos(a) - pz * math.sin(a); v = px * math.sin(a) + pz * math.cos(a); ok[i0:i1 + 1, j0:j1 + 1] &= ~((np.abs(u) < w + .5) & (np.abs(v) < d + .5))
for t in [t for p in J['places'].values() for t in p['pieces']] + J['wild']:
    a = math.radians(t[3])
    for b in KIT[t[0]]['boxes']: x, z = b[0], -b[1]; block(t[1] + x * math.cos(a) + z * math.sin(a), t[2] - x * math.sin(a) + z * math.cos(a), a + b[6], b[3] / 2, b[4] / 2)
for x, z, s, *_ in J['stacks']: block(x, z, 0, 9 * s, 9 * s)
g = ok[::2, ::2] & ok[1::2, ::2] & ok[::2, 1::2] & ok[1::2, 1::2]; n = g.shape[0]; c4 = (np.arange(n) * 4 + 2 - 4096); far = np.maximum(np.abs(c4)[:, None], np.abs(c4)[None]) < 3870; g &= far
hh = H[1:-1:2, 1:-1:2]; hh = H[1::2, 1::2][:n, :n]; idx = np.arange(n * n).reshape(n, n); D4 = [(0, 1), (1, 0), (1, 1), (1, -1)]
def edges(a, ids, h):
    R, C, V = [], [], []; m = a.shape[0]
    for dz, dx in D4:
        A = (slice(0, m - dz), slice(max(0, -dx), a.shape[1] - max(0, dx))); B = (slice(dz, m), slice(max(0, dx), a.shape[1] - max(0, -dx))); k = a[A] & a[B]
        if dz and dx: k &= a[A[0], B[1]] & a[B[0], A[1]]
        R.append(ids[A][k]); C.append(ids[B][k]); V.append(np.sqrt((4 * math.hypot(dx, dz)) ** 2 + (h[A][k] - h[B][k]) ** 2))
    return np.concatenate(R), np.concatenate(C), np.concatenate(V)
r, c, v = edges(g, idx, hh); _, lab = connected_components(coo_matrix((np.ones(len(r), 'i1'), (r, c)), shape=(n * n, n * n)), directed=False); lab = lab.reshape(n, n); main = np.bincount(lab[g]).argmax(); M = g & (lab == main); print('可走', g.mean().round(3), '主区', M.mean().round(3))
Z = json.load(open(S + 'hubs.json')); hub = {}
for j in range(LO, HI + 1):
    for i in range(LO, HI + 1):
        k = (j - LO) * NN + i - LO
        if 0 <= i < 16 and 0 <= j < 16: hub[k] = tuple(Z['hubs'][j * 16 + i]); continue
        a = (j * 80 - 640 + 4096) // 4; b = (i * 80 - 640 + 4096) // 4; q = M[max(a, 0):a + 20, max(b, 0):b + 20]
        if not q.any(): continue
        zz, xx = np.nonzero(q); t = np.argmin((zz - 9.5) ** 2 + (xx - 9.5) ** 2); zz, xx = zz[t] + max(a, 0), xx[t] + max(b, 0); hub[k] = (float(xx * 4 + 2 - 4096), float(hh[zz, xx]), float(zz * 4 + 2 - 4096))
ROAD = [np.array(p, float) for p in J['roads'].values()]
def near(p): i, j = int((p[2] + 4096) / 4), int((p[0] + 4096) / 4); return i, j
def job(k):
    j, i = divmod(k, NN); p = hub[k]; a, b = near(p); a0, b0 = max(0, (((j + LO) * 80 - 640 + 4096) // 4) - 22), max(0, (((i + LO) * 80 - 640 + 4096) // 4) - 22); w = M[a0:a0 + 64, b0:b0 + 64].copy(); h = hh[a0:a0 + 64, b0:b0 + 64]; ids = np.arange(w.size).reshape(w.shape); T = {}
    for dz, dx in D4:
        q = (j + dz) * NN + i + dx
        if 0 <= i + dx < NN and q in hub and not (0 <= i + LO < 16 and 0 <= j + LO < 16 and 0 <= i + dx + LO < 16 and 0 <= j + dz + LO < 16): T[q] = near(hub[q])
    for t in [(a, b)] + list(T.values()):
        u, v = t[0] - a0, t[1] - b0
        if 0 <= u < w.shape[0] and 0 <= v < w.shape[1]: w[u, v] = True
    r, c, v = edges(w, ids, h); d = dijkstra(coo_matrix((v, (r, c)), shape=(w.size, w.size)).tocsr(), directed=False, indices=ids[a - a0, b - b0], limit=300) if T else None; o = []
    for q, t in T.items():
        u, x = t[0] - a0, t[1] - b0
        if 0 <= u < w.shape[0] and 0 <= x < w.shape[1] and np.isfinite(d[ids[u, x]]): o.append((k, q, round(float(d[ids[u, x]]), 1)))
    return o
if __name__ == '__main__':
    with Pool(4) as P: L = [e for l in P.imap_unordered(job, list(hub), 64) for e in l]
    f = lambda q: (q // 16 - LO) * NN + q % 16 - LO; L += [(f(a), f(b), round(c, 1)) for a, b, c in Z['links']]
    on = np.zeros(len(L)); mx = np.array([(hub[a][0] + hub[b][0]) / 2 for a, b, _ in L]); mz = np.array([(hub[a][2] + hub[b][2]) / 2 for a, b, _ in L]); best = np.full(len(L), 1e9)
    for p in ROAD:
        for q in p: best = np.minimum(best, np.hypot(mx - q[0], mz - q[1]))
    L = [(min(a, b), max(a, b), c * (.82 if m < 45 else 1.0)) for (a, b, c), m in zip(L, best)]   # 赶路的人偏好走大路
    G = coo_matrix(([e[2] for e in L], ([e[0] for e in L], [e[1] for e in L])), shape=(NN * NN,) * 2).tocsr(); home = f(7 * 16 + 6); d = dijkstra(G, directed=False, indices=home); keep = {k for k in hub if np.isfinite(d[k])}; L = [e for e in L if e[0] in keep]
    json.dump({'id': sorted(keep), 'at': [list(hub[k]) for k in sorted(keep)], 'l': L}, open(S + 'roads.json', 'w')); print('路口', len(keep), '路段', len(L))
    for nme, q in W.PLACES.items():
        k = (int((q[1] + 640) // 80) - LO) * NN + int((q[0] + 640) // 80) - LO; print(nme, round(float(d[k])) if k in keep else '不通', end='　')

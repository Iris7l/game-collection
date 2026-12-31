"""Bakes the two volume textures the glaze shader reads. Output: addon/textures/*.png (slice atlases, imported by Godot as Texture3D).

glaze_cracks (128^3, mirrored, covers a 2.2 m cube around the model centre at scale 1)
    One Voronoi "how would this pot break" decomposition. Each channel splits the cells into two groups and stores the SIGNED
    distance to the border between the groups, so the zero set is a continuous, razor-sharp line that always follows cell edges:
    R,G,B = the three great cracks (these are the ones that later carry gold); A = the remaining branches.
glaze_noise (96^3, tiles every 0.42 m at scale 1)
    R = tileable fbm, G = grain/speckle, B,A = crackle (kaipian) network, signed the same way.
"""
import numpy as np, os
from scipy.spatial import cKDTree, Delaunay
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'addon', 'textures'); os.makedirs(OUT, exist_ok=True)

def tnoise(P, f, rng, size=32):
    """tileable value-gradient noise, P in [0,1)^3, f integer cells per tile, smooth quintic."""
    g = rng.normal(size=(f, f, f)); x = P*f; i = np.floor(x).astype(int); t = x-i; t = t*t*t*(t*(t*6-15)+10); r = 0.
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1):
                w = (t[:, 0] if a else 1-t[:, 0])*(t[:, 1] if b else 1-t[:, 1])*(t[:, 2] if c else 1-t[:, 2]); r = r+w*g[(i[:, 0]+a) % f, (i[:, 1]+b) % f, (i[:, 2]+c) % f]
    return r
def fbm(P, f, octs, rng, gain=.5): return sum(tnoise(P, f*2**o, rng)*gain**o for o in range(octs))
def grid(n):
    a = (np.arange(n)+.5)/n; z, y, x = np.meshgrid(a, a, a, indexing='ij'); return np.stack([x.ravel(), y.ravel(), z.ravel()], 1)
def signed(P, C, L, k=18, chunk=200000, tile=False):
    """signed border distance for every labelling in L [m, cells] (bool)."""
    if tile:
        off = np.array([(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1)]); C2 = (C[None]+off[:, None]).reshape(-1, 3); idx = np.tile(np.arange(len(C)), 27)
        keep = ((C2 > -.35) & (C2 < 1.35)).all(1); C2, idx = C2[keep], idx[keep]
    else: C2, idx = C, np.arange(len(C))
    T = cKDTree(C2); out = np.zeros((len(L), len(P)), 'f4')
    for s in range(0, len(P), chunk):
        p = P[s:s+chunk]; d, j = T.query(p, k); ci = C2[j[:, 0]]; dd = (d[:, 1:]**2-d[:, :1]**2)/(2*np.linalg.norm(C2[j[:, 1:]]-ci[:, None], axis=2)); lab = L[:, idx[j]]
        for m in range(len(L)):
            diff = lab[m][:, 1:] != lab[m][:, :1]; e = np.where(diff, dd, 9.).min(1); out[m, s:s+chunk] = np.where(lab[m][:, 0], e, -e)
    return out
def atlas(vol, cols, name):
    n = vol.shape[0]; rows = n//cols; im = np.zeros((rows*n, cols*n, 4), 'u1')
    for i in range(n): r, c = divmod(i, cols); im[r*n:(r+1)*n, c*n:(c+1)*n] = vol[i]
    Image.fromarray(im, 'RGBA').save(f'{OUT}/{name}.png', optimize=True); print(name, im.shape, os.path.getsize(f'{OUT}/{name}.png')//1024, 'KB')
def maxcut(E, n, rng, w=None):
    best = None
    for _ in range(12):
        l = rng.random(n) < .5; w_ = np.ones(len(E)) if w is None else w
        for it in range(30):
            ch = 0
            for v in rng.permutation(n):
                es = adj[v]; s = sum(w_[e] * (1 if l[E[e][0]] == l[E[e][1]] else -1) for e in es)
                if s > 0: l[v] = ~l[v]; ch += 1
            if not ch: break
        c = (w_*(l[E[:, 0]] != l[E[:, 1]])).sum()
        if best is None or c > best[0]: best = (c, l.copy())
    return best[1]
def edges(C):
    d = Delaunay(C); E = set()
    for s in d.simplices:
        for a in range(4):
            for b in range(a): E.add((min(s[a], s[b]), max(s[a], s[b])))
    return np.array(sorted(E))

# ---- cracks
rng = np.random.default_rng(42); n = 128; k = 8          # 8 cells across the cube
g = np.stack(np.meshgrid(*[np.arange(-1, k+1)]*3, indexing='ij'), -1).reshape(-1, 3); C = (g+.5+rng.uniform(-.46, .46, g.shape))/k
P = grid(n); W = np.stack([fbm(P*.5, 5, 3, rng, .55) for _ in range(3)], 1); Pw = P+W*.016
axis = [np.array(v, float)/np.linalg.norm(v) for v in ((.80, .36, .48), (-.42, .40, .81), (.22, .93, -.28))]; offs = (.02, -.03, .055); L = []
for a, o in zip(axis, offs):
    t = (C-.5)@a-o; L.append(np.floor(t/.46+rng.normal(0, .035, len(C))).astype(int) % 2 == 0)
E = edges(C); adj = [[] for _ in C]
for i, (a, b) in enumerate(E): adj[a].append(i); adj[b].append(i)
cov = np.any([l[E[:, 0]] != l[E[:, 1]] for l in L], 0); L.append(maxcut(E, len(C), rng, np.where(cov, .15, 1.)))
cov2 = np.any([l[E[:, 0]] != l[E[:, 1]] for l in L], 0); print('crack edges covered', cov2.mean())
S = signed(Pw, C, np.array(L)); R = .045      # +-0.045 of the cube is the encoded range
vol = np.clip((S/R)*.5+.5, 0, 1).T.reshape(n, n, n, 4); atlas((vol*255+.5).astype('u1'), 16, 'glaze_cracks')
# ---- noise
rng = np.random.default_rng(7); n = 96; P = grid(n); f = fbm(P, 4, 4, rng, .55); f = (f-f.mean())/f.std(); R1 = np.clip(.5+f*.2, 0, 1)
sp = rng.random((900, 3)); rad = rng.gamma(2.2, .0045, 900)+.004; amp = rng.uniform(.35, 1, 900)*np.where(rng.random(900) < .35, -1, 1); T = cKDTree(sp, boxsize=1); d, j = T.query(P, 6); v = np.zeros(len(P))
for q in range(6): v += amp[j[:, q]]*np.clip(1.6-d[:, q]/rad[j[:, q]], 0, 1)
fine = tnoise(P, 32, rng); fine /= fine.std(); G1 = np.clip(.5+v*.42+fine*.055, 0, 1)
kk = 9; g = np.stack(np.meshgrid(*[np.arange(kk)]*3, indexing='ij'), -1).reshape(-1, 3); C = ((g+.5+rng.uniform(-.5, .5, g.shape))/kk) % 1.
off = np.array([(a, b, c) for a in (-1, 0, 1) for b in (-1, 0, 1) for c in (-1, 0, 1)]); C3 = (C[None]+off[:, None]).reshape(-1, 3); id3 = np.tile(np.arange(len(C)), 27); E3 = edges(C3)
mid = (C3[E3[:, 0]]+C3[E3[:, 1]])/2; E = np.unique(np.sort(id3[E3[((mid >= 0) & (mid < 1)).all(1)]], 1), axis=0); E = E[E[:, 0] != E[:, 1]]; adj = [[] for _ in C]
for i, (a, b) in enumerate(E): adj[a].append(i); adj[b].append(i)
l1 = maxcut(E, len(C), rng); c1 = l1[E[:, 0]] != l1[E[:, 1]]; l2 = maxcut(E, len(C), rng, np.where(c1, .08, 1.)); print('crackle edges covered', (c1 | (l2[E[:, 0]] != l2[E[:, 1]])).mean())
W = np.stack([fbm(P, 6, 2, rng) for _ in range(3)], 1); S = signed((P+W*.007) % 1., C, np.array([l1, l2]), tile=True); R = .05
vol = np.stack([R1, G1, np.clip(S[0]/R*.5+.5, 0, 1), np.clip(S[1]/R*.5+.5, 0, 1)], 1).reshape(n, n, n, 4); atlas((vol*255+.5).astype('u1'), 12, 'glaze_noise')

"""渲染全部或部分音库：python3 render.py [前缀 …]。输出 addon/sfx/<事件>_<序号>.wav（48k 16 位）与 manifest。"""
import sys, os, json, zlib, time
os.environ.setdefault('OMP_NUM_THREADS', '1')
from multiprocessing import Pool
import numpy as np
from scipy.io import wavfile
from core import *
import banks
import banks_ny
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'addon', 'sfx')
def tpdf(y, r):  # 16 位量化加三角抖动
    return np.clip(np.round(y*32767+(r.random(y.shape)-r.random(y.shape))*.9), -32768, 32767).astype(np.int16)
def one(a):
    name, i = a; b = banks.BANKS[name]; r = np.random.default_rng(zlib.crc32(f'{name}#{i}'.encode()))
    y = np.asarray(b['fn'](r), float)
    if y.ndim == 1: y = y[None]
    ch = []
    for k, c in enumerate(y):
        c = np.nan_to_num(c)
        if b['loop']: c = loopify(c, b['xf'])
        elif b['wet']: c = beach(c/ (np.max(np.abs(c))+1e-9), b['wet'], 5+k, b['size'])
        ch.append(c)
    if len(ch) == 1: m, L, gr = master(ch[0], b['L'], b['hpf'], is_loop=b['loop'], ceil=b['ceil'], maxgr=b['crest']); o = m
    else:                                                     # 立体声共用增益与修剪
        k = 3.01; mono = [master(c, b['L']-k, b['hpf'], is_loop=b['loop'], ceil=b['ceil'], maxgr=b['crest']) for c in ch]
        n = min(len(m[0]) for m in mono); o = np.stack([m[0][:n] for m in mono], 1); L = mono[0][1]+k; gr = max(m[2] for m in mono)
        if not b['loop']: o = o*(1-np.clip((np.arange(n)-n+n_of(.05))/n_of(.05), 0, 1))[:, None]
    f = f'{name}_{i+1}.wav'; wavfile.write(os.path.join(OUT, f), SR, tpdf(o, r))
    return dict(event=name, file=f, zh=b['zh'], loop=b['loop'], channels=o.ndim, dur=round(len(o)/SR, 3), lufs=round(float(L), 2), target=b['L'], limited_db=round(float(gr), 1))
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); pre = sys.argv[1:]; t = time.time()
    if not pre: [os.remove(os.path.join(OUT, f)) for f in os.listdir(OUT) if f.endswith('.wav')]
    jobs = [(n, i) for n, b in banks.BANKS.items() if not pre or any(n.startswith(p) for p in pre) for i in range(b['n'])]
    with Pool(4) as p: res = p.map(one, jobs, 4)
    mf = os.path.join(OUT, '..', 'manifest.json'); old = json.load(open(mf)) if pre and os.path.exists(mf) else []
    names = {r['event'] for r in res}; res = [o for o in old if o['event'] not in names and o['event'] in banks.BANKS]+res
    json.dump(res, open(mf, 'w'), ensure_ascii=False, indent=0)
    print(len(res), 'files', len({r['event'] for r in res}), 'events', round(sum(r['dur'] for r in res), 1), 's', round(time.time()-t, 1), 's elapsed')
    print('limited >5dB:', sorted({r['event'] for r in res if r['limited_db'] > 5})); print('off target:', [(r['file'], r['lufs'], r['target']) for r in res if abs(r['lufs']-r['target']) > 1.][:40])

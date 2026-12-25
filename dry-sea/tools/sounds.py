"""从 Freesound 取 CC0 声音，剪掉空白、统一响度、转成 ogg。用法 sounds.py 输出目录 署名文件
清单：游戏里的名字: (查询或编号, 份数, 时长上限, 滤镜, 是否单声道)"""
import sys, json, subprocess, urllib.request, os, time, re
UA = {'User-Agent': 'godot-asset-fetch'}; out, cred = sys.argv[1:3]; os.makedirs(out, exist_ok=True); tmp = '/tmp/claude-0/s/054929613457/scratchpad/snd'; os.makedirs(tmp, exist_ok=True)
L = {
 '挥': ([59992, 60004, 367182, 60024, 507466], .8, '', 1), '格挡': ([37596, 334169, 326803, 326868, 471095], 1.2, '', 1), '砍': ([138481, 138479, 411122, 385966], .8, 'lowpass=f=6500', 1), '砸': ([321810, 276600, 411693, 332058], .8, 'lowpass=f=4200', 1),
 '砍甲': ([733887, 616492, 505669, 96132], 1.0, 'lowpass=f=7000', 1), '弩': ([163453, 384906, 384915], .8, '', 1), '箭落': ([384914, 384913, 205938], .7, '', 1),
 '痛_男': ([547209, 547208, 413175, 413173, 257709], .9, '', 1), '痛_女': ([547344, 577968, 203976, 464673, 520268, 520275], .9, '', 1), '踏': ([319229, 332058, 385938], 1.2, 'lowpass=f=900,volume=4dB', 1), '吼': ([204912, 398908, 85568], 4.0, 'asetrate=44100*0.72,aresample=44100,lowpass=f=2600', 1),
 '钱': ([163451, 163452, 350872], .7, '', 1), '点': ([878238], .3, '', 1), '记': ([882366], 1.5, 'lowpass=f=3000', 1), '建': ([342542, 707864, 202231], 1.6, '', 1), '铁砧': ([270588, 270589, 13118], 1.4, '', 1),
 '风': ([104320], 48, '', 2), '城': ([23244], 60, 'lowpass=f=3800', 2)}
def get(u, raw=False):
    for k in range(5):
        try: r = urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read(); return r if raw else json.loads(r)
        except Exception as e: err = e; time.sleep(3 + 4 * k)
    print('取不到', u.split('?')[0], err)
C = []
for name, (ids, mx, fl, ch) in L.items():
    for n, i in enumerate(ids):
        src = f'{tmp}/{i}.mp3'; meta = f'{tmp}/{i}.json'
        if not os.path.exists(meta):
            d = get(f'https://freesound.org/apiv2/sounds/{i}/?fields=id,name,username,license,previews'); time.sleep(.6)
            if not d: continue
            if 'zero' not in d['license']: print('不是 CC0，跳过', i, d['license']); continue
            b = get(d['previews']['preview-hq-mp3'], True)
            if not b: continue
            open(src, 'wb').write(b); json.dump(d, open(meta, 'w'))
        d = json.load(open(meta)); long = mx > 20
        f = ([] if long else ['silenceremove=start_periods=1:start_threshold=-38dB']) + ([fl] if fl else []) + [f'atrim=0:{mx}', 'asetpts=N/SR/TB'] + (['loudnorm=I=-20:TP=-2'] if long else [f'afade=t=out:st={max(.05, mx * .7)}:d={mx * .3}'])
        o = f'{out}/{name}{n}.ogg'; r = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', ','.join(f), '-ac', str(ch), '-ar', '44100', '-c:a', 'libvorbis', '-q:a', '4' if ch == 1 else '3', o], capture_output=True, text=True)
        if r.returncode: print(name, i, r.stderr[:200]); continue
        if long:   # 首尾相接：把结尾叠进开头
            import numpy as np
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-t', str(mx), '-af', fl or 'anull', '-ac', '2', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True).stdout
            w = np.frombuffer(raw, 'f4').reshape(-1, 2).copy(); x = 4 * 44100; k = np.sqrt(np.linspace(0, 1, x))[:, None]
            w[:x] = w[:x] * k + w[-x:] * k[::-1]; w = w[:-x]; w *= .1 / (np.sqrt((w ** 2).mean()) + 1e-9); w = np.tanh(w * 1.1)
            subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', '44100', '-ac', '2', '-i', '-', '-c:a', 'libvorbis', '-q:a', '3', o], input=w.astype('f4').tobytes())
        else:
            pk = subprocess.run(['ffmpeg', '-i', o, '-af', 'volumedetect', '-f', 'null', '-'], capture_output=True, text=True).stderr; m = re.search(r'max_volume: (-?[\d.]+)', pk); g = -2 - float(m[1]); t = o + '.t.ogg'; subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', o, '-af', f'volume={g}dB', '-c:a', 'libvorbis', '-q:a', '4', t]); os.replace(t, o)
        C.append(f'- {name}{n}：“{d["name"]}”，{d["username"]}，https://freesound.org/s/{d["id"]}/，CC0')
open(cred, 'w').write('\n'.join(C) + '\n'); print(len(C), '段')

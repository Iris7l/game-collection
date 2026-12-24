# phget.py models|textures res id...   Poly Haven CC0 downloader
import sys,json,urllib.request,os
from concurrent.futures import ThreadPoolExecutor as T
g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'game-asset-fetch/1.0'}),timeout=90).read()
kind,res=sys.argv[1:3]
def save(p,u):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p): open(p,'wb').write(g(u))
def f(i):
    try:
        d=json.loads(g('https://api.polyhaven.com/files/'+i))
        if kind=='models':
            x=d['gltf'][res]['gltf'];b=f'assets_raw/ph/{i}/'; save(b+i+'.gltf',x['url'])
            for k,v in x['include'].items(): save(b+k,v['url'])
        else:
            b=f'assets_raw/tex/{i}/'
            for m,n in (('Diffuse','diff'),('nor_gl','nor'),('Rough','rough'),('AO','ao')):
                if m in d: save(b+n+'.jpg',d[m][res]['jpg']['url'])
        return None
    except Exception as e: return i,str(e)[:120]
with T(12) as ex: print([r for r in ex.map(f,sys.argv[3:]) if r])

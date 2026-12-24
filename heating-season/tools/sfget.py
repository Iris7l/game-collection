# sfget.py name uid ...  -> assets_raw/sf/name/ (gltf unzipped), records credits
import sys,json,urllib.request,zipfile,io,os
g=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'game-asset-fetch/1.0'}),timeout=120).read()
os.makedirs('assets_raw/sf',exist_ok=True)
from concurrent.futures import ThreadPoolExecutor as T
def f(a):
    n,u=a
    try:
        m=json.loads(g('https://api.sketchfab.com/v3/models/'+u)); d=json.loads(g(f'https://api.sketchfab.com/v3/models/{u}/download'))
        z=zipfile.ZipFile(io.BytesIO(g(d['gltf']['url']))); p=f'assets_raw/sf/{n}'; os.makedirs(p,exist_ok=True)
        for i in z.namelist():
            if '..' in i or i.startswith('/'): raise Exception('bad path')
        z.extractall(p)
        json.dump({'name':n,'title':m['name'],'author':m['user']['displayName'],'license':m['license']['label'],'url':m['viewerUrl'],'faces':m['faceCount']},open(p+'/credit.json','w'),ensure_ascii=False)
        return n,m['license']['label'],m['name'],sum(os.path.getsize(os.path.join(r,x)) for r,_,F in os.walk(p) for x in F)//1024
    except Exception as e: return n,'ERR',str(e)[:200]
A=sys.argv[1:]
with T(5) as ex:
    for r in ex.map(f,zip(A[::2],A[1::2])): print(*r)

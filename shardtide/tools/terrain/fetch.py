import urllib.request,json,sys,os,concurrent.futures as cf
H={'User-Agent':'rts-game-dev/1.0'}; out=sys.argv[1]; maps=sys.argv[2].split(','); res=sys.argv[3]
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=60).read()
def one(a):
    try:
        d=json.loads(get('https://api.polyhaven.com/files/'+a)); r=[]
        for m in maps:
            if m not in d: r.append('no '+m); continue
            f=d[m][res]; f=f.get('jpg') or f.get('png'); p=f"{out}/{a}_{m}.{f['url'].split('.')[-1]}"
            if not os.path.exists(p): open(p,'wb').write(get(f['url']))
            r.append(m)
        return a,r
    except Exception as e: return a,repr(e)
with cf.ThreadPoolExecutor(8) as ex:
    for x in ex.map(one,sys.argv[4:]): print(*x)

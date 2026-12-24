# Sketchfab search -> contact sheet.  usage: sf.py out.jpg "query|opts" ...
import sys,json,urllib.request,urllib.parse,io,concurrent.futures as cf,ssl
from PIL import Image,ImageDraw
def get(u):
    for i in range(3):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'game-asset-fetch/1.0'}),timeout=30).read()
        except Exception as e: err=e
    print('ERR',u[:90],err); return None
def search(q):
    q,*o=q.split('|'); p={'type':'models','q':q,'downloadable':'true','count':'24','license':'by','sort_by':'-likeCount'}
    for x in o:
        k,v=x.split('=');p[k]=v
    r=[]
    for lic in ([p['license']] if any('license' in x for x in o) else ['by','cc0']):
        p['license']=lic; b=get('https://api.sketchfab.com/v3/search?'+urllib.parse.urlencode(p))
        if b: r+=json.loads(b)['results']
    return q,sorted(r,key=lambda m:-m['likeCount'])[:16]
out=sys.argv[1]; W=230;H=172
with cf.ThreadPoolExecutor(8) as ex:
    R=list(ex.map(search,sys.argv[2:]))
    sheet=Image.new('RGB',(W*8,sum(16+(H+26)*((len(r)+7)//8) for q,r in R)),(20,20,20));d=ImageDraw.Draw(sheet);y=0;log=[]
    for q,r in R:
        d.text((4,y+2),q,fill=(255,220,90));y+=16
        th=list(ex.map(lambda m:get(sorted(m['thumbnails']['images'],key=lambda i:abs(i['width']-256))[0]['url']),r))
        for i,(m,t) in enumerate(zip(r,th)):
            x=(i%8)*W;yy=y+(i//8)*(H+26)
            if t: sheet.paste(Image.open(io.BytesIO(t)).convert('RGB').resize((W,H)),(x,yy))
            d.text((x+2,yy+H),f"{len(log)} {m['name'][:30]}",fill=(255,255,255));d.text((x+2,yy+H+12),f"{m['faceCount']}f a{m['animationCount']} L{m['likeCount']} {'0' if 'CC0' in m['license']['label'] else 'BY'}",fill=(150,200,150))
            log.append([len(log),m['uid'],m['name'],m['faceCount'],m['animationCount'],m['license']['label'],m['user']['displayName'],m['viewerUrl']])
        y+=((len(r)+7)//8)*(H+26)
sheet.save(out,quality=80);json.dump(log,open(out[:-3]+'json','w'),ensure_ascii=False)

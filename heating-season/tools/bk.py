# Blendkit free-model search -> contact sheet + json: bk.py out.jpg q1 q2 ...
import sys,json,urllib.request,urllib.parse,io
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageDraw
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'game-asset-fetch/1.0'}),timeout=30).read()
    except Exception as e: print('ERR',u[:70],e);return None
def s(q):
    b=get('https://www.blendkit.com/api/v1/search/?'+urllib.parse.urlencode({'query':q+' asset_type:model is_free:true order:-score','page_size':20}));r=json.loads(b)['results'] if b else []
    return q,[a for a in r if a.get('isFree') and a.get('canDownload',True)][:8]
W,H=230,172
with T(4) as ex:
    R=list(ex.map(s,sys.argv[2:]));sh=Image.new('RGB',(W*8,len(R)*(H+42)),(20,20,20));d=ImageDraw.Draw(sh);log=[]
    for y,(q,r) in enumerate(R):
        d.text((4,y*(H+42)+2),q,fill=(255,220,90))
        for x,(a,t) in enumerate(zip(r,ex.map(lambda a:get(a.get('thumbnailSmallUrl') or a['thumbnailMiddleUrl']),r))):
            if t:
                try: sh.paste(Image.open(io.BytesIO(t)).convert('RGB').resize((W,H)),(x*W,y*(H+42)+14))
                except Exception as e: pass
            dp=a.get('dictParameters') or {}
            d.text((x*W+2,y*(H+42)+H+14),f"{len(log)} {a['name'][:32]}",fill='white');d.text((x*W+2,y*(H+42)+H+26),f"{dp.get('faceCount')}f {a.get('license')}",fill=(150,200,150))
            log.append([len(log),a['id'],a['name'],a.get('license'),a['author'].get('fullName'),a.get('url') or a.get('assetBaseId')])
sh.save(sys.argv[1],quality=80);json.dump(log,open(sys.argv[1][:-3]+'json','w'),ensure_ascii=False)

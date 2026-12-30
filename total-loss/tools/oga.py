import re,sys,urllib.request,urllib.parse,json
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'gamedev-asset-check/1.0'}
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=40).read().decode('utf8','ignore')
    except Exception as e: return ''
def s(q,t):
    u='https://opengameart.org/art-search-advanced?'+urllib.parse.urlencode({'keys':q,'field_art_type_tid[]':t,'sort_by':'count','sort_order':'DESC','items_per_page':'48'})
    h=get(u); return [x for x in dict.fromkeys(re.findall(r'href="(/content/[^"#?]+)"',h))]
def page(p):
    h=get('https://opengameart.org'+p)
    lic=re.findall(r"license-name'?\"?>([^<]+)<",h); files=re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+)"',h)
    files=[f for f in dict.fromkeys(files) if not re.search(r'\.(png|jpg|gif|css|js)(\?|$)',f)] if '-img' not in sys.argv else list(dict.fromkeys(files))
    a=re.search(r"username\"[^>]*>([^<]+)<",h); fav=re.search(r'Favorites:.*?(\d+)',h,re.S)
    return p,lic,a and a.group(1),fav and fav.group(1),files[:14]
if __name__=='__main__':
    t=sys.argv[1]; ps=[]
    with ThreadPoolExecutor(8) as ex:
        for r in ex.map(lambda q:s(q,t),[q for q in sys.argv[2:] if not q.startswith('-')]): ps+=r[:14]
        for r in ex.map(page,list(dict.fromkeys(ps))): print(r[0],r[1],r[2],r[3],len(r[4]),[f.split('/')[-1] for f in r[4][:5]])

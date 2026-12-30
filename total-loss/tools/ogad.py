import sys,re,os,urllib.request,urllib.parse
sys.argv=[sys.argv[0]]+sys.argv[1:]
UA={'User-Agent':'gamedev-asset-check/1.0'}
from concurrent.futures import ThreadPoolExecutor
def g(p):
    h=urllib.request.urlopen(urllib.request.Request('https://opengameart.org/content/'+p,headers=UA),timeout=40).read().decode('utf8','ignore')
    a=re.search(r"field-name-author-submitter.*?>([^<>]+)</a>",h,re.S); lic=re.findall(r"license-name'?\"?>([^<]+)<",h)
    att=re.search(r'field-name-field-art-attribution.*?field-item even[^>]*>(.*?)</div>',h,re.S)
    fs=[f for f in dict.fromkeys(re.findall(r'href="(https://opengameart.org/sites/default/files/[^"]+)"',h)) if not re.search(r'\.(png|jpg|gif|css|js|flac|wav|xm_?|mmpz_?\.zip|mid)(\?|$)',f) or ('wav' in f and '-wav' in sys.argv)]
    d='/root/oga/'+p; os.makedirs(d,exist_ok=True); out=[]
    for f in fs[:14]:
        n=urllib.parse.unquote(f.split('/')[-1]); 
        if not os.path.exists(d+'/'+n):
            try: open(d+'/'+n,'wb').write(urllib.request.urlopen(urllib.request.Request(f,headers=UA),timeout=240).read())
            except Exception as e: out.append('ERR '+n); continue
        out.append(n)
    return p,a and a.group(1),lic,(re.sub('<[^>]+>','',att.group(1)).strip()[:160] if att else ''),out
with ThreadPoolExecutor(6) as ex:
    for r in ex.map(lambda p:(lambda:g(p))(),[p for p in sys.argv[1:] if p!='-wav']):
        open('/root/oga/INDEX.tsv','a').write('\t'.join(map(str,r))+'\n'); print(r[0],'|',r[1],r[2],len(r[4]))

"""抓 Steam 社区公开评测（好评/差评分开），保存为 json。用法: python3 scrape_reviews.py"""
import re,json,time,html,sys,urllib.request,urllib.parse,pathlib,concurrent.futures as cf
G={'Kenshi':233860,'RimWorld':294100,'Bannerlord':261550,'Warband':48700,'ProjectZomboid':108600,
'BattleBrothers':365360,'Wartales':1527950,'DwarfFortress':975370,'MedievalDynasty':1129580,'BellwrightEA':1812450,
'StarSectorLike_X4':392160,'Valheim':892970,'Norland':1857090,'GoingMedieval':1029780,'ManorLords':1363080}
OUT=pathlib.Path('raw');N=int(sys.argv[1]) if len(sys.argv)>1 else 200
def get(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode('utf8','replace')
        except Exception as e: time.sleep(3*(i+1)); err=e
    return ''
def job(a):
    name,app,pol,lang=a; f=OUT/f'{name}_{pol}_{lang}.json'
    if f.exists(): return
    res=[];seen=set();cur=''
    p=1
    while len(res)<N and p<=N//10+3:
        q=dict(userreviewscursor=cur,userreviewsoffset=(p-1)*10,p=p,workshopitemspage=p,readytouseitemspage=p,mtxitemspage=p,itemspage=p,screenshotspage=p,videospage=p,artpage=p,allguidepage=p,webguidepage=p,integratedguidepage=p,discussionspage=p,numperpage=10,browsefilter='toprated',appid=app,appHubSubSection=(17 if pol=='negative' else 16),l='english',filterLanguage=lang)
        h=get(f'https://steamcommunity.com/app/{app}/homecontent/?'+urllib.parse.urlencode(q))
        cards=h.split('apphub_Card modalContentLink')[1:]
        if not cards: break
        new=0
        for c in cards:
            u=re.search(r'data-modal-content-url="([^"]+)"',c); u=u and u[1]
            if u in seen: continue
            seen.add(u);new+=1
            t=re.search(r'apphub_CardTextContent">(.*?)</div>\s*</div>',c,re.S) or re.search(r'apphub_CardTextContent">(.*?)<div class="UserReviewCardContent_Footer',c,re.S)
            t=t[1] if t else ''
            t=re.sub(r'<div class="date_posted">.*?</div>','',t,flags=re.S);t=re.sub(r'<br\s*/?>','\n',t);t=html.unescape(re.sub(r'<[^>]+>','',t)).strip()
            hrs=re.search(r'([\d,.]+) hrs on record',c);hp=re.search(r'([\d,]+) (?:people|person) found this review helpful',c);ti=re.search(r'<div class="title">([^<]+)',c);d=re.search(r'Posted:? ([^<]+)<',c)
            res.append(dict(url=u,vote=ti and ti[1],hours=hrs and float(hrs[1].replace(',','')),helpful=hp and int(hp[1].replace(',','')),date=d and d[1].strip(),text=t))
        m=re.search(r'name="userreviewscursor" value="([^"]*)"',h);cur=html.unescape(m[1]) if m else ''
        if not new: break
        p+=1;time.sleep(.6)
    json.dump(res,open(f,'w'),ensure_ascii=False,indent=0);print(f.name,len(res),flush=True)
jobs=[(n,a,p,l) for n,a in G.items() for l in('schinese','english') for p in('positive','negative')]
with cf.ThreadPoolExecutor(4) as ex:list(ex.map(job,jobs))

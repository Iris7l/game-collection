import json,urllib.request,urllib.parse,subprocess,sys,concurrent.futures as cf
Q={ # name:(query,min,max,seconds,volume dB,loop)
"crow":("rooster crow",1,5,0,0,0),"wind_hi":("wind whistling loop",15,120,20,0,1),"wind_lo":("wind trees breeze leaves",20,120,24,0,1),"sea":("calm sea waves shore",20,120,24,0,1),"birds":("morning birds forest ambience",20,120,24,0,1),"night":("night crickets quiet ambience",20,120,24,0,1),
"flap":("wing flap bird single",.2,2,0,0,0),"clang":("metal clang hit",.2,2.5,0,0,0),"tin":("tin metal small tap",.1,1,0,0,0),"creak":("rusty metal creak",.5,4,0,0,0),"splash":("water splash small",.4,2.5,0,0,0),"bell":("church bell",2,14,7,0,0),"thunder":("thunder rumble distant",4,14,9,0,0),"rain":("rain loop steady",15,90,18,0,1),"purr":("cat purring",4,40,8,0,1),"neigh":("horse neigh whinny",1,4,0,0,0),"gallop":("horse gallop",3,20,6,0,1),"whale":("whale song",3,30,9,0,0),"owl":("owl hoot",1,8,0,0,0),"meow":("cat meow",.4,2.5,0,0,0),"mill":("wooden windmill creak turning",4,60,10,0,1),"whoosh":("whoosh swoosh air fast",.3,2,0,0,0),"fire":("fire ignite whoosh small",.4,3,0,0,0),"page":("page turn paper",.3,1.5,0,0,0),"shutter":("camera shutter click",.1,1.2,0,0,0),"grass":("walking grass footsteps",.4,4,1.2,0,0),"sheep":("sheep baa",.6,3,0,0,0),"windchime":("wind chimes gentle",3,20,6,0,0)}
def api(u): return json.load(urllib.request.urlopen(u,timeout=40))
def one(k):
    import time;time.sleep(1.2)
    q,a,b,L,v,lp=Q[k]
    try:
        r=api("https://freesound.org/apiv2/search/text/?"+urllib.parse.urlencode({"query":q,"filter":f'license:"Creative Commons 0" duration:[{a} TO {b}]',"fields":"id,name,username,duration,previews,avg_rating,num_downloads,url","sort":"downloads_desc","page_size":8}))["results"]
        r=[x for x in r if x["avg_rating"]>=3.6] or r
        if not r: return k,None
        x=r[int((sys.argv[2:] or [0])[0]) if len(sys.argv)>2 else 0];s=f"/tmp/fs_{k}.mp3";urllib.request.urlretrieve(x["previews"]["preview-hq-mp3"],s);o=f"game/assets/snd/{k}.ogg"
        L=L or min(x["duration"],b)
        if lp: f=f"[0]atrim=0:{L+2},asetpts=N/SR/TB,asplit[a][b];[a]atrim=2:{L+2},asetpts=N/SR/TB[m];[b]atrim=0:2,asetpts=N/SR/TB,afade=t=in:d=2[h];[m]afade=t=out:st={L-2}:d=2[m2];[h]adelay={int((L-2)*1000)}|{int((L-2)*1000)}[h2];[m2][h2]amix=2:normalize=0,loudnorm=I=-22:TP=-2"
        else: f=f"[0]silenceremove=start_periods=1:start_threshold=-45dB,atrim=0:{L},asetpts=N/SR/TB,afade=t=out:st={max(0,L-.35)}:d=0.35,loudnorm=I=-17:TP=-1.5"
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",s,"-filter_complex",f,"-ar","44100","-ac","2" if lp else "1","-c:a","libvorbis","-q:a","3",o],check=True)
        return k,[x["name"],x["username"],x["url"],round(x["duration"],1)]
    except Exception as e: return k,str(e)[:120]
ks=sys.argv[1].split(",") if len(sys.argv)>1 and sys.argv[1]!="all" else list(Q)
try: C=json.load(open("art/sfx/credits.json"))
except Exception: C={}
with cf.ThreadPoolExecutor(2) as ex:
    for k,r in ex.map(one,ks): print(k,r); C[k]=r
json.dump(C,open("art/sfx/credits.json","w"),ensure_ascii=False,indent=1)

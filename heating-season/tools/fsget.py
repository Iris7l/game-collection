# Freesound CC0 sound fetch: keeps top 3 candidates each -> assets_raw/snd/name_{0..2}.mp3
import json,urllib.request,urllib.parse,os,time
L='''amb_wind|blizzard wind howling interior|20 200
amb_room|empty hall room tone hum|15 200
amb_base|basement drone dark ambience|15 200
amb_boil|boiler hum|10 200
amb_neon|fluorescent light buzz|4 90
amb_drip|water dripping cave|8 120
pipe_bang|metal pipe hit bang|0.3 6
pipe_knock|radiator clank|0.3 40
steam|steam hiss release|1 15
steam_loop|steam hiss|4 90
fire_loop|furnace fire burning|6 90
fire_whoosh|fire whoosh|0.5 5
valve|valve squeak|0.5 15
door_open|old wooden door open creak|0.8 6
door_close|wooden door close|0.3 3
door_metal|heavy metal door open|1 8
door_locked|door locked handle rattle|0.4 4
ice_crack|ice crack|0.3 6
step_c1|single footstep|0.1 1.5
step_c2|footsteps concrete boots|2 20
step_w|footsteps wood floor boots|2 20
step_m|footsteps metal grate|2 20
step_water|footsteps shallow water|2 20
step_heel|high heels hallway|2 60
shot_pistol|pistol gunshot|0.3 4
shot_gun|shotgun shot blast|0.5 5
dry|gun empty click|0.05 1.5
reload_p|pistol reload magazine|0.5 4
reload_s|shotgun break open reload shell|0.5 5
swing|whoosh swing heavy|0.2 1.5
hit_flesh|punch flesh|0.1 2
hit_metal|wrench hit metal|0.1 2
gore|flesh squelch gore|0.3 4
bodyfall|body fall floor thud|0.3 3
z_idle|zombie breathing moan|1 12
z_groan|zombie groan|0.6 6
z_alert|zombie scream attack|0.5 5
z_attack|zombie growl attack|0.5 4
z_die|zombie death|0.6 5
z_crawl|crawling creature|1 30
z_bone|bones cracking neck|0.3 5
boss_roar|monster roar deep|1 7
boss_step|giant footstep heavy|0.3 3
breath_f|female breathing scared|2 20
hurt_f|female hurt grunt pain|0.2 2
gasp_f|woman gasp|0.2 3
die_f|female death groan|0.6 5
shiver|shivering|0.5 20
heart|heartbeat|1 60
pickup|cloth rustle|0.2 2
paper|paper page turn|0.3 3
key|keys jingle pick up|0.3 3
ui_move|ui click|0.03 0.8
ui_ok|typewriter key|0.05 1
drawer|drawer open wood|0.5 4
match|match strike lighting|0.5 5
coal|shovel coal|0.6 8
clock|grandfather clock ticking|4 60
chime|grandfather clock chime|2 20
projector|film projector running|5 90
radio|radio static tuning|2 60
intercom|walkie talkie static|0.2 10
drain|water drain|2 60
splash|water splash body|0.5 5
stinger1|horror stinger hit|1 10
stinger2|violin horror|0.6 12
drone1|horror drone tension low|15 180
drone2|dark ambient eerie strings|15 180
chase|tension percussion|6 180
musicbox|sad piano melody slow|15 180
glass|glass break window|0.4 5
light_break|electric spark|0.2 6
switch|light switch|0.05 3
metal_groan|metal creak groan stress|1 15
alarm|siren alarm|2 60
explosion|explosion distant deep|2 15
bandage|tape rip|0.3 6
eat|swallow drink water|0.5 5
flashlight|flashlight click|0.05 1'''
os.makedirs('assets_raw/snd',exist_ok=True);M={}
if os.path.exists('assets_raw/snd/meta.json'): M=json.load(open('assets_raw/snd/meta.json'))
def G(u):
    for i in range(4):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'game-asset-fetch/1.0'}),timeout=40).read()
        except Exception as e:
            err=e; time.sleep(20 if '403' in str(e) or '429' in str(e) else 2)
    raise err
from concurrent.futures import ThreadPoolExecutor as T
def one(l):
    n,q,d=l.split('|');a,b=d.split()
    if n in M and M[n]: return
    time.sleep(1.5)
    try:
        j=json.loads(G('https://freesound.org/apiv2/search/text/?'+urllib.parse.urlencode({'query':q,'filter':f'license:"Creative Commons 0" duration:[{a} TO {b}]','sort':'score','page_size':12,'fields':'id,name,username,license,duration,avg_rating,num_downloads,previews,url'})))
        r=j['results']; r=sorted(r[:8],key=lambda x:-(x['num_downloads']**.5*(x['avg_rating']+1)))[:3]; M[n]=[]
        for i,x in enumerate(r):
            open(f'assets_raw/snd/{n}_{i}.mp3','wb').write(G(x['previews']['preview-hq-mp3'])); M[n].append({k:x[k] for k in('id','name','username','duration','num_downloads','avg_rating','url')})
        if not r: print('NONE',n)
        json.dump(M,open('assets_raw/snd/meta.json','w'),ensure_ascii=False,indent=0)
    except Exception as e: print('ERR',n,e,flush=True)
with T(1) as ex: list(ex.map(one,L.split('\n')))
json.dump(M,open('assets_raw/snd/meta.json','w'),ensure_ascii=False,indent=0)
print(len(M)); print(' '.join(f"{k}:{v[0]['name'][:28]}({v[0]['duration']:.0f}s,{v[0]['num_downloads']})" for k,v in M.items() if v))

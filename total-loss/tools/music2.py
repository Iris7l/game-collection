# 2.0 增加的曲子
import sys; sys.path.insert(0,'/root/tl_game/tools')
import subprocess,glob,os
from concurrent.futures import ThreadPoolExecutor
O='/root/tl_game/game/audio/music/'
M={'ch1c':'Simulation Unknown.ogg','ch2c':'02 idea.mp3','ch3c':'funkydiscobeatstoboogieslashwoogieto_0.ogg','ch4c':'welcome_mix_110bpm.ogg','ch5c':'Funked Up.mp3','ch6c':'Zodik - TimeQ_1.ogg','ch7a':'Caves.ogg','ch7b':'Test Subject_0.ogg','ch7c':'lost_in_the_snow_wave_0.ogg','drive':'racing tecno_v2.5.ogg','boss3':'fato_shadow_-_im_boss_here.ogg','boss4':'Red Doors 2.0 (GameClosure Edition)_0.mp3','boss5':'electroswingster_1.mp3','zero':'11 Tyranny of the Sun.mp3','night2':'Black Diamond.mp3','night3':'Of Far Different Nature - No Time (CC-BY).ogg','night4':'Thrust Sequence_0.mp3','night5':'Wasteland Overdrive (No Choirs).mp3','night6':'Of Far Different Nature - Force Field (CC-BY).ogg','night7':'n-Dimensions (Main Theme)_0.mp3','shop':'2010_June_HypnoticChill_17.mp3','codex':'mist_city.ogg','ending':'04 soft gurl.mp3','night8':'Anti Matter Magic.ogg'}
def f(kv):
    k,n=kv; g=[x for r in('/root/oga','/root/oga_m') for x in glob.glob(r+'/**/'+glob.escape(n),recursive=True)]
    if not g: return k,'没找到 '+n
    if os.path.exists(O+k+'.ogg'): return k,'skip'
    subprocess.run(['ffmpeg','-v','error','-y','-i',g[0],'-vn','-t','270','-af','silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-15:TP=-1.5:LRA=11','-ar','44100','-ac','2','-c:a','libvorbis','-q:a','3.5',O+k+'.ogg']); return k,os.path.getsize(O+k+'.ogg')//1024
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(f,M.items()): print(*r,end='; ')

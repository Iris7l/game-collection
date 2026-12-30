import subprocess,glob,os,sys
from concurrent.futures import ThreadPoolExecutor
O='/root/tl_game/game/audio/music/'; os.makedirs(O,exist_ok=True)
M={'title':'midnight_drive.ogg','hub':'night_club_chill_100bpm.ogg','ch1a':'S31-Night Prowler.ogg','ch1b':'new_factory_129bpm_0.ogg','ch2a':'maximum_overdrive_9.mp3','ch2b':'S31-Winning the Race.ogg','ch3a':'Xenocity - Digital Acid (HD).mp3','ch3b':'deadly_contracts-loop1.ogg','ch4a':'neocrey - Last Cyber Dance_0.ogg','ch4b':'Tribal Chaos.ogg','ch5a':'the_casino_120bpm.ogg','ch5b':'Currents.ogg','ch6a':'system_overload_154bpm.ogg','ch6b':'ai_fight_120bpm.ogg','boss':'10 The Climax.mp3','boss2':'Wicked beast.ogg','final':'15 Demons on the Beach.mp3','night':'electric_stream_180bpm.ogg','credits':'Zodik - Future Travel_0.ogg'}
def f(kv):
    if os.path.exists(O+kv[0]+'.ogg') and kv[0]!='ch5b': return kv[0],'skip'
    k,n=kv; p=[x for r in('/root/oga','/root/oga_m') for x in glob.glob(r+'/*/'+glob.escape(n))][0]
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-vn','-af','silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-15:TP=-1.5:LRA=11','-ar','44100','-ac','2','-c:a','libvorbis','-q:a','4',O+k+'.ogg']); return k,os.path.getsize(O+k+'.ogg')//1024,p.split('/')[3]
with ThreadPoolExecutor(4) as ex:
    for r in ex.map(f,M.items()): print(*r)

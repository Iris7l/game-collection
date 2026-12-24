# 从 Freesound 下载 CC0 音效预览并裁剪、归一
import json,sys,subprocess,urllib.request as U,os
L=json.load(open(sys.argv[1])); out='assets/audio/'; cred=[]
for name,(i,st,du,*g) in L.items():
    d=json.loads(U.urlopen(f'https://freesound.org/apiv2/sounds/{i}/?fields=id,name,license,username,previews,url',timeout=60).read()); assert 'zero' in d['license'],(name,d['license'])
    p=f'/opt/assets/fs/{i}.ogg'; os.makedirs('/opt/assets/fs',exist_ok=True)
    if not os.path.exists(p): open(p,'wb').write(U.urlopen(d['previews']['preview-hq-ogg'],timeout=60).read())
    loop='loop' in name
    af='silenceremove=start_periods=1:start_threshold=-45dB,' if not loop else ''
    af+=f'atrim={st}:{st+du},asetpts=PTS-STARTPTS,'+('' if loop else f'afade=t=out:st={max(0,du-0.25)}:d=0.25,')+'loudnorm=I=-17:TP=-2:LRA=11'+(f',{g[0]}' if g else '')
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',p,'-af',af,'-ac','1','-ar','44100','-c:a','libvorbis','-q:a','3',out+name+'.ogg'],check=True)
    cred.append([name,d['name'],d['username'],d['url'],'CC0'])
json.dump(cred,open(f'docs/audio_{os.path.basename(sys.argv[1])}','w'),ensure_ascii=False,indent=0); print(len(cred),'ok')

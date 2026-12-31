import glob,subprocess,sys
S=sys.argv[1]; t=''.join(open(f,encoding='utf8').read() for f in glob.glob('scripts/*.gd')+['CREDITS.txt'])
cs=''.join(sorted({c for c in t if ord(c)>=32}|{chr(i) for i in range(32,127)}|set('●○▼✔×，。！？：；、“”‘’（）…—·《》')))
open('/tmp/chars.txt','w').write(cs)
subprocess.run(['fonttools','varLib.instancer',S+'/NotoSC.ttf','wght=600','-o','/tmp/n6.ttf','-q'],check=True)
for a,b in [(S+'/SmileySans-Oblique.ttf','head'),('/tmp/n6.ttf','body')]: subprocess.run(['pyftsubset',a,'--text-file=/tmp/chars.txt',f'--output-file=assets/fonts/{b}.ttf','--no-hinting'],check=True)

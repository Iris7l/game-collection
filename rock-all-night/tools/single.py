"""打成一个能直接打开的网页文件：python3 tools/single.py 输出.html"""
import base64,re,sys,os,json
B=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/';R=lambda p:open(B+p,encoding='utf8').read()
D=lambda p:'data:'+{'webp':'image/webp','mp3':'audio/mpeg','woff2':'font/woff2'}[p.split('.')[-1]]+';base64,'+base64.b64encode(open(B+p,'rb').read()).decode()
s=R('index.html')
s=re.sub(r'url\((font/[^)]+|img/[^)]+)\)',lambda m:'url('+D(m[1])+')',s);s=s.replace('src="img/logo.webp"','src="'+D('img/logo.webp')+'"')
U=R('js/ui.js');OK=lambda f:f.startswith(('r_','e_','b_')) or f in('icons.webp','door.webp','stall.webp','logo.webp') or re.match(r'(bg|p|t)\d',f)
A={d+'/'+f:D(d+'/'+f) for d in('img','snd') for f in sorted(os.listdir(B+d)) if d=='snd' or OK(f)}
js='window.ASSET='+json.dumps(A)+';'
s=re.sub(r'(<script src="js/[^"]+"></script>)+',lambda m:'<script>'+js+'</script>'+''.join('<script>'+R(q)+'</script>' for q in re.findall(r'src="(js/[^"]+)"',m[0])),s)
open(sys.argv[1],'w',encoding='utf8').write(s);print(sys.argv[1],len(s)//1024,'KB')

# 用法: shot.py 脚本.js 宽 高 输出前缀 [m]
import sys,subprocess,time,re
from playwright.sync_api import sync_playwright
js=open(sys.argv[1]).read();w,h=int(sys.argv[2]),int(sys.argv[3]);out=sys.argv[4];mob=len(sys.argv)>5
s=subprocess.Popen(['python3','-m','http.server','8302','-d','../docs/excess-baggage'],stdout=-3,stderr=-3);time.sleep(.6)
try:
    with sync_playwright() as p:
        b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        c=b.new_context(viewport=dict(width=w,height=h),has_touch=mob,is_mobile=mob);g=c.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:700]));g.on('console',lambda m:print(m.type,m.text[:500]) if m.type in('error','log') else 0);g.on('requestfailed',lambda r:print('FAIL',r.url))
        g.goto('http://localhost:8302/index.html?t');g.wait_for_function('()=>window.ready',timeout=120000)
        g.evaluate("()=>{const q=document.getElementById('ld');q&&q.remove();window.adv=(s,dt=1/30)=>{const n=Math.round(s/dt);const R=window.RR;for(let i=0;i<n;i++){G.X.V.skip=i<n-1;G.tick(dt)}G.X.V.skip=0}}")
        t=time.time()
        for part in re.split(r"(await snap\('[^)]*'\);?|await mouse\(.*\);?\n)",js):
            m=re.match(r"await snap\('(.*?)'\)",part);k=re.match(r"await mouse\((.*)\);?\n",part)
            if m:g.screenshot(path=f'{out}{m[1]}.png',timeout=200000,animations='disabled');print(m[1],round(time.time()-t),flush=True)
            elif k:
                a=k[1].split(',');x=g.evaluate('()=>['+','.join(a[1:])+']') if len(a)>1 else None;q=a[0].strip("'\" ")
                if q=='move':g.mouse.move(*x[:2],steps=4)
                elif q=='down':g.mouse.down()
                elif q=='up':g.mouse.up()
            elif part.strip():
                r=g.evaluate('async()=>{'+part+'}')
                if r is not None:print(r)
        
        if 'thumbs' in out:
            import base64,io
            from PIL import Image
            Image.open(io.BytesIO(base64.b64decode(g.evaluate('()=>window.OUT').split(',')[1]))).save('../docs/excess-baggage/a/thumbs.webp',quality=84);print('缩略图')
        print('%.1fs'%(time.time()-t));b.close()
finally:s.kill()

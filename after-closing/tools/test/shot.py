import sys,time
from playwright.sync_api import sync_playwright
def page(p,w=1600,h=900,touch=False):
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required'])
    pg=b.new_page(viewport={'width':w,'height':h}); pg.on('console',lambda m:print('LOG',m.type,m.text[:300]) if m.type in('error','warning') and 'GPU stall' not in m.text else None); pg.on('pageerror',lambda e:print('ERR',str(e)[:600])); return b,pg
if __name__=='__main__':
    with sync_playwright() as p:
        n=len(sys.argv[1].split('n=')[1].split('&')[0].split(','));b,pg=page(p,1600,300*n); pg.goto('http://localhost:8123/'+sys.argv[1]); pg.wait_for_function("document.title=='done'",timeout=120000); pg.screenshot(path=sys.argv[2]); b.close()

import sys,base64,os
from shot import *
with sync_playwright() as p:
    b,pg=page(p,2048,1100);pg.goto('http://localhost:8123/bake.html?w='+sys.argv[1]);pg.wait_for_function("document.title=='done'",timeout=580000);n=pg.evaluate('shots.length');t=0
    for i in range(n):
        k,u=pg.evaluate(f'shots[{i}]');f=f'web/art/{k}.webp';os.makedirs(os.path.dirname(f),exist_ok=True);d=base64.b64decode(u.split(',')[1]);t+=len(d);open(f,'wb').write(d)
    print(n,t//1000,'KB');b.close()

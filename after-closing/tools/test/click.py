from shot import *
with sync_playwright() as p:
    b,pg=page(p,1200,675);pg.goto('http://localhost:8123/index.html');pg.wait_for_function("window.__g",timeout=120000)
    pg.evaluate("()=>{__g.st.draw=()=>{};const g=__g;g.newRun(0);g.run.tut=false;g.run.at=[1,2];g.run.deck=[38,38,38,0,0];g.fight([0,0],'normal')}");pg.wait_for_function("__g.bv.phase==='me'&&__g.bv.pend===0",timeout=120000);pg.wait_for_timeout(900)
    S="[__g.bv.hv.length,__g.bv.b.en,__g.bv.b.bk,!!__g.bv.drag]"
    def pos(c):
        pg.mouse.move(600,250);pg.wait_for_timeout(400);r=pg.evaluate("c=>{const r=__g.bv.hv.find(v=>v.c===c).e.getBoundingClientRect();return[r.left+r.width/2,r.top+40]}",c);return r
    def st(n,e): r=pg.evaluate(S);print('OK ' if r==e else 'BAD',n,r,e)
    x,y=pos(38);pg.mouse.click(x,y);pg.wait_for_timeout(500);st('点举盾',[5,3,0,True]);pg.screenshot(path='/tmp/k.png')
    pg.mouse.click(150,640);pg.wait_for_timeout(400);st('点旁边放回',[5,3,0,False])
    x,y=pos(38);pg.mouse.click(x,y);pg.wait_for_timeout(400);q=pg.evaluate("(()=>{const r=__g.bv.drag.e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()");pg.mouse.click(*q);pg.wait_for_timeout(600);st('再点牌打出',[4,2,6,False])
    x,y=pos(38);pg.mouse.click(x,y);pg.wait_for_timeout(300);pg.mouse.click(600,200);pg.wait_for_timeout(600);st('点舞台打出',[3,1,12,False])
    x,y=pos(0);pg.mouse.click(x,y);pg.wait_for_timeout(300);q=pg.evaluate("(()=>{const r=__g.bv.drag.e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})()");pg.mouse.click(*q);pg.wait_for_timeout(400);st('攻击牌点回',[3,1,12,False])
    x,y=pos(0);pg.mouse.click(x,y);x2,y2=pg.evaluate("(()=>{const r=__g.bv.hv.find(v=>v.c===38).e.getBoundingClientRect();return[r.left+r.width/2,r.top+60]})()");pg.wait_for_timeout(300);pg.mouse.click(x2,y2);pg.wait_for_timeout(300);print('换选',pg.evaluate("__g.bv.drag&&__g.bv.drag.c"));pg.keyboard.press('Escape')
    x,y=pos(38);pg.mouse.move(x,y);pg.mouse.down();pg.mouse.move(x+40,y+30,steps=3);pg.mouse.up();pg.wait_for_timeout(300);st('拖一点松手放回',[3,1,12,False])
    x,y=pos(0);pg.mouse.click(x,y);pg.wait_for_timeout(300);e=pg.evaluate("(()=>{const p=__g.st.project(__g.bv.es[0].a.at(.5));return[p.x,p.y]})()");pg.mouse.move(*e,steps=3);pg.mouse.click(*e);pg.wait_for_timeout(600);st('点攻击再点敌人',[2,0,12,False]);b.close()
with sync_playwright() as p:
    b,pg=page(p,1200,675)
    # 抖动：鼠标停在牌底部，看悬停是否反复切换
    pg.set_viewport_size({'width':1200,'height':675});pg.goto('http://localhost:8123/index.html');pg.wait_for_function("window.__g",timeout=120000);pg.evaluate("()=>{const s=__g.st;s.draw=()=>{};__g.newRun(0);__g.run.tut=false;__g.run.at=[1,2];__g.fight([0,0],'normal')}");pg.wait_for_function("__g.bv.phase==='me'&&__g.bv.pend===0",timeout=120000);pg.wait_for_timeout(800)
    pg.evaluate("()=>{window.__n=0;const o=__g.bv.hover.bind(__g.bv);__g.bv.hover=v=>{__n++;o(v)}}");x=pg.evaluate("(()=>{const h=document.querySelector('.hand').getBoundingClientRect();return h.left+h.width/2+__g.bv.hv[2].bx})()")
    for i in range(30): pg.mouse.move(x+(i%3),668+(i%2));pg.wait_for_timeout(40)
    print('停在牌底部，切换次数',pg.evaluate("__n"));
    for i in range(60): pg.mouse.move(300+i*10,640);pg.wait_for_timeout(15)
    print('横扫一遍，切换次数',pg.evaluate("__n"));b.close()

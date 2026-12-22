import time,json
from playwright.sync_api import sync_playwright
import pathlib
ROOT=pathlib.Path(__file__).resolve().parents[2]
U=(ROOT/'index.html').as_uri();R=[]
def ok(n,c,x=''):R.append(('通过' if c else '失败')+' '+n+(' '+str(x) if x!='' else ''))
with sync_playwright() as p:
    b=p.chromium.launch();E=[]
    def new(vp=(1100,700),init=None,**k):
        c=b.new_context(viewport={'width':vp[0],'height':vp[1]},**k);pg=c.new_page();pg.on('pageerror',lambda e:E.append(str(e)[:160]))
        if init:pg.add_init_script(init)
        pg.goto(U,wait_until='domcontentloaded');time.sleep(.7);return pg
    st=lambda pg:pg.evaluate("__t.state")
    # 坏存档
    for nm,s in [('存档乱码',"localStorage.setItem('yibi-fengyao-1','{bad');localStorage.setItem('yibi-fengyao-1-run','xx')"),('存档缺字段',"localStorage.setItem('yibi-fengyao-1','{\"hero\":99,\"diff\":7,\"q\":null}');localStorage.setItem('yibi-fengyao-1-run','{\"t\":5}')"),('禁用本地存储',"Object.defineProperty(window,'localStorage',{get(){throw new Error('no')}})")]:
        n=len(E)
        try:
            pg=new(init=s);pg.click('#go',timeout=2500);time.sleep(.3);ok(nm,st(pg)=='play' and len(E)==n,E[n:n+1])
        except Exception as e:ok(nm,False,(E[n:n+1] or [str(e)[:90]]))
    pg=new()
    pg.click('#go');time.sleep(.2)
    pg.evaluate("window.dispatchEvent(new Event('blur'))");ok('切走自动暂停',st(pg)=='pause');pg.keyboard.press('Escape');ok('Esc 继续',st(pg)=='play')
    # 分支、奇物能否按数字键
    pg.evaluate("__t.G.pend.length=0;__t.branch('hao')");time.sleep(.3);pg.keyboard.press('1');time.sleep(.1);ok('分支可按数字键',st(pg)=='play');pg.evaluate("__t.setState('play')")
    pg.evaluate("__t.relic()");time.sleep(.3);pg.keyboard.press('2');time.sleep(.1);ok('奇物可按数字键',st(pg)=='play');pg.evaluate("__t.setState('play')")
    # 连点
    pg.evaluate("__t.G.pend.length=0;for(let i=0;i<3;i++)__t.G.pend.push({k:'lv'})");time.sleep(.2);x=pg.query_selector('#cards .card').bounding_box()
    for _ in range(6):pg.mouse.click(x['x']+20,x['y']+20);time.sleep(.03)
    ok('连点不会误选',pg.evaluate("Object.values(__t.G.w).reduce((a,w)=>a+w.l,0)+Object.values(__t.G.p).reduce((a,b)=>a+b,0)")<=4);
    for _ in range(5):
        if st(pg)in('level','level2'):time.sleep(.3);pg.keyboard.press('1');time.sleep(.1)
    # 按键卡住
    pg.evaluate("__t.G.pend.length=0;__t.setState('play')");pg.keyboard.down('d');time.sleep(.2);pg.evaluate("__t.levelUp()");pg.keyboard.up('d');time.sleep(.3);pg.click('#sk');time.sleep(.2);a=pg.evaluate("__t.G.x");time.sleep(.3);ok('升级后不会自己走',abs(pg.evaluate("__t.G.x")-a)<1)
    pg.keyboard.down('d');time.sleep(.2);pg.evaluate("__t.levelUp()");time.sleep(.3);pg.click('#sk');time.sleep(.15);a=pg.evaluate("__t.G.x");time.sleep(.3);ok('按住方向键升级后能接着走',pg.evaluate("__t.G.x")-a>5);pg.keyboard.up('d')
    # 窗口变化
    n=len(E);pg.set_viewport_size({'width':1,'height':1});time.sleep(.2);pg.set_viewport_size({'width':500,'height':900});time.sleep(.3);ok('窗口缩到极小再恢复',len(E)==n and pg.evaluate("Number.isFinite(document.querySelector('#c').width)"))
    # 通关→无尽→续玩→死亡 的统计
    pg.set_viewport_size({'width':1100,'height':700});pg.evaluate("()=>{const G=__t.G;G.pend.length=0;G.won=true;G.bi=3;G.t=730;G.kills=1000;__t.SAVE.kills=0;__t.end(true)}");k1=pg.evaluate("__t.SAVE.kills");pg.click('#e3');pg.evaluate("__t.G.kills=1200;__t.keep()");pg.reload(wait_until='domcontentloaded');time.sleep(.7);pg.click('#cont');time.sleep(.1);pg.evaluate("__t.G.kills=1300;__t.end(false)");ok('击杀统计不重复',pg.evaluate("__t.SAVE.kills")==1300,[k1,pg.evaluate("__t.SAVE.kills")]);pg.click('#e2');time.sleep(.2)
    ok('死后不留续玩按钮',not pg.is_visible('#cont'))
    pg.click('#go');r=pg.evaluate('''()=>{const G=__t.G;G.pend.length=0;const t=__t;G.t=239.9;G.ev=99;G.el=99;for(let i=0;i<20;i++){G.hp=999;t.step(1/60,{x:0,y:0})}G.t=479.9;for(let i=0;i<20;i++){G.hp=999;t.step(1/60,{x:0,y:0})}const n=G.en.filter(e=>e.boss).length;const a=G.en.find(e=>e.k=='tiger');a.hp=0.01;a.x=G.x+30;a.y=G.y;G.w={};for(let i=0;i<240&&!a.dead;i++){t.addW&&0;a.x=G.x+60;a.y=G.y;G.w.yu={l:8,b:'B',e:true,t:0,a:0};G.hp=999;t.step(1/60,{x:0,y:0})}return [n,a.dead,G.boss&&G.boss.k]}''');ok('两个 Boss 时血条正确切换',r[0]==2 and r[2]=='eye',r);pg.keyboard.press('Escape');pg.evaluate('__t.setState("play");__t.pause()');pg.click('#p2');pg.click('#p2');
    # 字体图标
    ok('奇物图标等字体加载',pg.evaluate("typeof document.fonts")=='object' and 'fonts.load' in (ROOT/'js/ui.js').read_text())
    # 手机双指
    m=new((390,780),has_touch=True);m.click('#go');time.sleep(.2)
    d=lambda t,i,x,y:m.evaluate(f"(document.querySelector('#c')).dispatchEvent(new PointerEvent('{t}',{{pointerType:'touch',pointerId:{i},clientX:{x},clientY:{y},bubbles:true}}))")
    d('pointerdown',1,200,600);d('pointermove',1,260,600);time.sleep(.2);d('pointerdown',2,50,300);time.sleep(.1);a=m.evaluate("__t.G.x");time.sleep(.3);ok('第二根手指不打断走位',m.evaluate("__t.G.x")-a>10)
    for nm in ['pg']:
        pass
    m.evaluate("__t.G.pend.length=0;__t.setState('play');__t.pause()");time.sleep(.2);ok('手机暂停页不横向溢出',m.evaluate("document.documentElement.scrollWidth")<=390)
    # 横屏手机
    l=new((740,360),has_touch=True);v=l.query_selector('#go').bounding_box();ok('横屏手机能点到开始',v['y']+v['height']<=361,'y='+str(int(v['y'])));l.evaluate("document.querySelector('#go').click()");l.evaluate("__t.G.pend.length=0;__t.levelUp()");time.sleep(.3);
    print('\n'.join(R));print('报错',list(dict.fromkeys(E))[:6]);b.close()

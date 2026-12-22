import sys,time
from shot import *
T0=time.time();N=int(sys.argv[1]);shots=len(sys.argv)>2
BOT="""()=>{const g=__g,bv=g.bv,st=g.st;window.__log=[];const os=st.step.bind(st);st.draw=()=>{};st.step=d=>{for(let i=0;i<14;i++)os(.03)};const oT=window.setTimeout;window.setTimeout=(f,t,...a)=>oT(f,t/12,...a);
 let last=Date.now(),sig='';window.__err=[];addEventListener('error',e=>__err.push(e.message));const ce=console.error;console.error=(...a)=>{__err.push(a.map(x=>x&&x.stack||x).join(' '));};
 const R=n=>Math.random()*n|0;window.__bot=setInterval(()=>{const s=[bv.phase,g.ov.className,bv.b&&bv.b.turn,bv.hv.length,bv.b&&bv.b.hp,g.run&&g.run.floor,g.run&&g.run.deck.length,document.querySelectorAll('.modal').length].join();if(s!==sig){sig=s;last=Date.now();}window.__idle=Date.now()-last;
 const m=document.querySelector('.modal');if(m&&m.lock)return;if(m){const c=m.querySelectorAll('.dg .bc');(c.length?c[R(c.length)]:m.querySelector('.cls')).click();return;}
 if(g.inBattle){if(bv.phase!=='me')return;const b=bv.b;if(bv.hv.length!==b.hand.length||bv.hv.some((v,i)=>v.c!==b.hand[i]))__err.push('手牌不同步 '+bv.hv.map(v=>v.c)+' vs '+b.hand);if(b.canUlt()&&Math.random()<.7){bv.ult();return;}for(let k=0;k<2;k++)if(b.pot[k]>=0&&Math.random()<.12){bv.usePot(k,bv.firstT());return;}
  let inc=0;b.e.forEach((e,i)=>{if(e.hp>0){const n=b.intent(i);inc+=n.d*n.h}});inc-=b.bk;let best=null,bs=-1;bv.hv.forEach(v=>{if(!b.canPlay(v.c))return;b.e.forEach((e,i)=>{if(e.hp<=0)return;const p=b.preview(v.c,i),d=p.hits.reduce((a,c)=>a+c,0);let x=1+Math.min(d,e.hp+e.bk)+(d>=e.hp?8:0)+Math.min(p.b,Math.max(0,inc))*1.3+(v.c>>1==5||v.c>>1==38?4:0)-e.hp*.01;x/=Math.max(.6,b.cost(v.c));if(x>bs){bs=x;best=[v,i];}})});if(best)bv.tryPlay(...best);else bv.end();return;}
 const o=g.ov,q=s=>o.querySelector(s);if(!o.className)return;if(o.classList.contains('map')){if(o.lock)return;const n=o.querySelectorAll('.nd.go');n.length&&n[R(n.length)].click();}else if(o.classList.contains('reward')){const l=q('.swap .pot');if(l&&Math.random()<.5){l.click();return;}const c=o.querySelectorAll('.rcs .bc');if(!o.lock&&c.length)(Math.random()<.85?c[R(c.length)]:q('.skip')).click();}else if(o.classList.contains('rest')){if(!o.lock)(g.run.hp<50?q('.a'):q('.b')).click();}else if(o.lock)return;else if(o.classList.contains('chest')){const x=q('.pan button');x&&x.click();}else if(o.classList.contains('shop')){if(o.lock)return;const l=[...o.querySelectorAll('.li,.bc')].filter(x=>!x.querySelector('.pr.no'));if(l.length&&Math.random()<.6)l[R(l.length)].click();else q('.lv').click();}else if(o.classList.contains('event')){const l=[...o.querySelectorAll('.ops button:not(:disabled)')];l.length&&l[R(l.length)].click();}else if(o.classList.contains('end')){clearInterval(__bot);window.__over=o.classList.contains('w')?'W':'L';}},30);}"""
with sync_playwright() as p:
    b,pg=page(p,900,560);w=0
    for k in range(N):
        print("start",k,time.time()-T0,flush=True)
        pg.goto('http://localhost:8123/index.html');pg.evaluate("localStorage.clear()");pg.reload();pg.wait_for_function("window.__g",timeout=120000);pg.click('.new');pg.evaluate(BOT);t=time.time()
        while True:
            pg.wait_for_timeout(700);r=pg.evaluate("({o:window.__over,i:__idle,e:__err,f:__g.run&&__g.run.floor,h:__g.run&&__g.run.hp,p:__g.bv.phase,ov:__g.ov.className,pend:__g.bv.pend})")
            if r['e']: print('ERR',r['e'][:3],r);break
            if r['o']: print(k,r['o'],round(time.time()-t),pg.evaluate("document.querySelector('.pan').innerText").replace('\n',' ')[:160]);w+=r['o']=='W';break
            if r['i']>15000 or time.time()-t>500: print('STUCK',r);break
    print('win',w,N);b.close()

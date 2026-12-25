"""战斗与身体核心规则。数值全部来自 data/balance.json，游戏本体以后读同一份表。"""
import json,random,pathlib,math
B=json.load(open(pathlib.Path(__file__).parent.parent/'data/balance.json'))
PARTS=list(B['身体']['部位']);W=[B['身体']['部位'][p]['命中权重'] for p in PARTS];VITAL=('头','胸','腹');ARMS=('左臂','右臂');LEGS=('左腿','右腿')
clamp=lambda x,a,b:a if x<a else b if x>b else x
def gain(own,opp,base):
    g=B['成长'];return base*clamp(1+(opp-own)/g['对手差距除数'],g['倍率下限'],g['倍率上限'])*max(0,1-own/100)**g['高级衰减指数']
class P:
    __slots__='atk dfn tough str dex labor medic stealth weapon armor hp blood wound bandaged lost dead down flee name captive unpaid xpmul'.split()
    def __init__(s,lv=5,r=random,weapon='徒手',armor='布'):
        j=lambda:max(1,lv+r.uniform(-4,4))
        s.atk,s.dfn,s.tough,s.str,s.dex=[j() for _ in range(5)];s.labor=s.medic=s.stealth=5.
        s.weapon,s.armor=weapon,armor;s.hp={p:100. for p in PARTS};s.blood=100.;s.wound=0.;s.bandaged=True
        s.lost=set();s.dead=s.down=s.flee=False;s.captive=0;s.unpaid=0;s.name='';s.xpmul=1
    def power(s):return (s.atk+s.dfn)*.5*.6+s.tough*.25+s.str*.15
    def eff(s):return s.power()*(1+.25*{'无':0,'布':.4,'皮':1,'甲片':1.7,'板甲':2.3}[s.armor])*(.6 if s.weapon=='徒手' else 1)*s.health()
    def health(s):return clamp(sum(max(0,s.hp[p]) for p in PARTS)/700,.05,1)*(.4 if s.blood<50 else 1)
    def ko(s):return B['身体']['昏迷线_基础']+B['身体']['昏迷线_每点坚韧']*s.tough
    def arm(s):
        a=[max(0,s.hp[p])/100 for p in ARMS];m=B['命中']['受伤手臂系数'];return m+(1-m)*(a[0]*.4+a[1]*.6)
    def leg(s):return clamp((max(0,s.hp['左腿'])+max(0,s.hp['右腿']))/200,.1,1)
    def tau(s):f=B['流血'];return f['凝血时间常数秒']/(1+s.tough/f['坚韧凝血半值'])
    def check(s):
        if s.blood<=0 or any(s.hp[v]<=B['身体']['要害死亡线'] for v in VITAL):s.dead=s.down=True
        elif s.blood<B['身体']['昏迷血量'] or any(s.hp[v]<=s.ko() for v in VITAL):s.down=True
def strike(a,d,n_on,r):
    """a 出手打 d。n_on: 正在围攻 d 的人数。返回伤害。"""
    h=B['命中'];w=B['武器'][a.weapon];ar=B['护甲'][d.armor];dm=B['伤害'];g=B['成长']
    ad,dd=a.atk,d.dfn
    a.atk+=gain(ad,dd,g['战斗每次出手'])*a.xpmul;a.str+=gain(a.str,a.str,g['力量每次重击'])*a.xpmul*(1+w['重量']/6)
    pb=clamp(h['格挡基础']+(dd-ad)*h['每点差距'],h['下限'],h['上限'])*d.arm()-h['被围每人格挡惩罚']*(n_on-1)
    if w.get('远程'):pb*=.35
    d.dfn+=gain(dd,ad,g['防御每次受击'])*d.xpmul
    if r.random()<pb:return 0
    m=(dm['基础系数']+dm['每点武器技能']*ad+dm['每点力量']*a.str)*r.uniform(1-dm['浮动'],1+dm['浮动'])*a.arm()
    if a.weapon=='徒手':m*=1+ad*.012
    res=1-dm['坚韧减伤上限']*d.tough/(d.tough+dm['坚韧减伤半值'])
    c=w['砍']*m;cut=c*(1-ar['砍防'])*res;blunt=(w['钝']*m+c*ar['砍防']*dm['砍伤被挡转钝伤'])*(1-ar['钝防'])*res
    p=r.choices(PARTS,W)[0]
    if p in d.lost:p='胸'
    d.hp[p]-=cut+blunt;d.wound+=cut*B['流血']['每点砍伤每秒']
    d.tough+=gain(d.tough,ad,g['坚韧每点伤害']*(cut+blunt))*d.xpmul
    if p not in VITAL and d.hp[p]<=B['身体']['断肢线'] and cut>blunt:
        d.lost.add(p);d.blood-=B['身体']['断肢额外出血']
    if p not in VITAL:d.hp[p]=max(d.hp[p],-100)
    else:d.hp[p]=max(d.hp[p],-100)
    d.check();return cut+blunt
def fight(A,Bs,r,retreat_a=.6,retreat_b=.65,wall=1.0,maxt=240):
    """返回 (A 是否胜, 秒数)。wall<1 表示 A 有围墙，对方人数分批进来。"""
    for x in A+Bs:x.down=False;x.flee=False;x.check()
    nxt={};order=A+Bs;side={id(x):0 for x in A};side.update({id(x):1 for x in Bs});tgt={}
    entry={id(x):(0 if wall>=1 or side[id(x)]==0 else i*4*(1/wall-1)*2) for i,x in enumerate(Bs+A)}
    for x in order:nxt[id(x)]=r.uniform(.3,2)+entry[id(x)]
    t=0;S=(A,Bs);n0=(len(A),len(Bs));cap=B['命中']['同时围攻上限']
    while t<maxt:
        t+=.5;act=[[x for x in s if not(x.down or x.flee)] for s in S]
        for k,q in((0,retreat_a),(1,retreat_b)):
            if act[k] and len(act[k])<=n0[k]*(1-q) and len(act[k])<len(act[1-k]):
                for x in act[k]:x.flee=r.random()<.35+.55*x.leg()-.3*B['护甲'][x.armor]['迟缓']; 
        act=[[x for x in s if not(x.down or x.flee)] for s in S]
        if not act[0] or not act[1]:break
        for x in act[0]+act[1]:
            if x.wound:
                l=x.wound*.5;x.blood-=l;x.wound*=1-.5/x.tau();x.check()
        for k in(0,1):
            on={}
            for x in act[k]:
                y=tgt.get(id(x))
                if y is not None and (y.down or y.flee):y=None
                if y is None:
                    c=[z for z in act[1-k] if on.get(id(z),0)<cap and not z.down];y=r.choice(c) if c else None
                if y is None:continue
                tgt[id(x)]=y;on[id(y)]=on.get(id(y),0)+1
                if x.down or t<nxt[id(x)] or t<entry[id(y)]:continue
                w=B['武器'][x.weapon];strike(x,y,min(cap,on[id(y)]),r)
                sw=w.get('横扫')
                if sw and len(act[1-k])>1 and r.random()<.35:
                    z=r.choice(act[1-k]);
                    if not z.down:strike(x,z,1,r)
                nxt[id(x)]=t+w['间隔']*(1+B['护甲'][x.armor]['迟缓'])/((.85+.004*x.dex)*(.6+.4*x.health()))
    a=[x for x in A if not(x.down or x.flee)];b=[x for x in Bs if not(x.down or x.flee)]
    return len(a)>0 and len(b)==0,t
def bleedout(x,k):
    """战斗后继续流血，k=处理后剩余比例。"""
    x.blood-=x.wound*x.tau()*k;x.wound=0;x.check()

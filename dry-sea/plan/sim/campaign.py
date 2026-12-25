"""整局模拟：打法 × 开局 × 种子，每局 120 天。用法 python3 campaign.py [每格局数] [输出名]
检查：必胜玩法（各项都高且几乎无风险）、必死开局（换什么打法都活不下来）、无法翻身（跌倒后不能恢复）。"""
import random,sys,statistics as st,json,time,collections
from multiprocessing import Pool
from core import *
E_,H_,Z_,L_,F_,G_=B['经济'],B['雇佣'],B['区域'],B['战败'],B['恢复'],B['成长']
DAYS=120
STARTS={ # 人数,技能,钱,口粮,特殊
 '流民':(1,5,120,3,None),'独臂':(1,6,40,1,'断臂'),'逃奴':(1,8,0,1,'通缉'),
 '行商':(1,5,900,6,None),'同乡二人':(2,5,80,3,None),'荒野弃儿':(1,7,0,0,'荒野')}
STRATS=['城内苦工','行商','惯偷','猎匪佣兵','急速扩编','早建据点','先练后闯','深入险地','坐牢练功','稳健全能']
def enemy(z,r):
    c=Z_[z];n=r.randint(*c['人数']);lv=lambda:r.uniform(*c['敌方技能']);out=[]
    for _ in range(n):
        l=lv()
        if c['类型']=='兽':x=P(l,r,'长柄','皮' if l<60 else '甲片')
        else:
            x=P(l,r,r.choice(['徒手','短刃','砍刀']) if l<16 else r.choice(['短刃','砍刀','长柄','重锤']),'布' if l<20 else r.choice(['布','皮']) if l<36 else '甲片')
        out.append(x)
    return out,c['类型']
class G:
    def __init__(s,strat,start,seed):
        s.r=r=random.Random(f'{strat}{start}{seed}');s.strat=strat;n,lv,s.cash,s.food,sp=STARTS[start]
        s.t=[P(lv,r,'徒手','布') for _ in range(n)];s.day=0;s.base=0;s.wall=False;s.tower=0;s.heat=30 if sp=='通缉' else 0
        s.pool=B['据点']['匪帮总人力'];s.set=0;s.come=0;s.low=False;s.log=[];s.first=None;s.dead_n=0;s.wild=2 if sp=='荒野' else 0;s.alert=0;s.trips=0;s.inc=collections.Counter()
        if sp=='断臂':s.t[0].hp['左臂']=0;s.t[0].lost.add('左臂')
        s.nraid=0;s.paid=0;s.lraid=0;s.maxbase=0
    free=property(lambda s:[x for x in s.t if not x.captive])
    fit=property(lambda s:[x for x in s.free if x.health()>.72 and x.blood>65 and min(x.hp[v] for v in VITAL)>45 and x.leg()>.55])
    def earn(s,k,v):s.cash+=v;s.inc[k]+=v
    def power(s):return sum(x.eff() for x in s.free)
    # --- 战斗与后果 ---
    def battle(s,z,foes=None,typ=None,wall=1.0,party=None,ambush=False):
        r=s.r;A=party or s.free
        if not A:return False
        if foes is None:foes,typ=enemy(z,r)
        ep=sum(x.eff() for x in foes);mp=sum(x.eff() for x in A)
        # 玩家会看情况逃跑；腿脚好、负重轻更容易
        if wall==1 and mp<ep*.55 and r.random()<.22+.38*min(x.leg() for x in A)+(.0 if typ!='兽' else -.12):return None
        if wall==1 and s.strat not in('深入险地','坐牢练功') and typ!='军' and mp<ep/B['侦察']['判断线'] and r.random()<B['侦察']['避战成功率']:return None
        for x in A:x.wound=0
        win,t=fight(A,foes,r,.55,.6,wall)
        downs=[x for x in A if x.down];up=[x for x in A if not x.down]
        for x in A:
            k=B['流血']['队友包扎后剩余'] if win or (up and typ!='军') else B['流血']['路人救助后剩余'] if r.random()<Z_[z]['路人救助'] else 1
            bleedout(x,k)
            if up:up[0].medic+=gain(up[0].medic,up[0].medic,G_['医术每次'])
        if win:
            loot=sum(B['武器'][x.weapon]['价格']+B['护甲'][x.armor]['价格'] for x in foes if typ!='兽')*E_['战利品回收率']
            if typ=='兽':loot=sum(60+x.atk*5 for x in foes)
            s.earn('战利品',loot)
            for x in downs:x.down=x.dead
        elif downs:
            s.set+=1;L=L_[typ]
            if r.random()<L['抢钱'] and typ!='兽':s.cash*=r.uniform(.15,.6);s.food*=.4
            for x in downs:
                if x.dead:continue
                q=r.random()
                if q<L['补刀']:x.dead=True
                elif q<L['补刀']+L['抓走']:x.captive=B['战败']['关押刑满天数'];x.weapon,x.armor='徒手','布'
                elif r.random()<L['抢装备']:x.weapon,x.armor='徒手','布'
                x.down=x.dead
        s.bury();return win
    def bury(s):
        d=[x for x in s.t if x.dead];s.dead_n+=len(d);s.t=[x for x in s.t if not x.dead]
    # --- 每日 ---
    def heal(s,act,bed=False):
        for x in s.t:
            med=max([y.medic for y in s.free] or [5]);k=F_['每日基础_已包扎']*(F_['卧床倍率'] if bed else F_['行动倍率'] if act else F_['休息倍率'])*(1+F_['每点医术']*med)
            if x.captive:k=F_['每日基础_已包扎']
            tended=s.cash>=14 or x.captive
            if not tended:k=F_['每日基础_未包扎']
            hurt=False
            for p in PARTS:
                if p in x.lost:continue
                if x.hp[p]<100:
                    hurt=True;x.hp[p]=min(100,x.hp[p]+k)
                    if not tended and x.hp[p]<30 and s.r.random()<F_['感染每日概率_未处理重伤']:x.hp[p]-=F_['感染每日恶化']
            if hurt and tended and not x.captive:s.cash-=B['经济']['绷带单价']*.5
            x.blood=min(100,x.blood+(B['流血']['卧床每日回血'] if bed else B['流血']['每日回血']));x.wound=0;x.check()
            if not x.dead:x.down=False
        s.bury()
    def eat(s):
        need=len(s.free)*E_['每人每日口粮'];buy=max(0,need*3-s.food);c=min(buy,max(0,s.cash)/E_['口粮单价']);s.food+=c;s.cash-=c*E_['口粮单价']
        if s.food>=need:s.food-=need;s.starve=0
        else:
            s.food=0;s.starve=getattr(s,'starve',0)+1
            if s.starve>2:
                for x in s.free:
                    x.hp['胸']-=9;x.hp['腹']-=9;x.check()
                s.bury()
    def pay(s):
        for x in list(s.free[1:]):
            if x.name!='雇':continue
            w=H_['日薪基础']+H_['日薪每点战力']*x.power()
            if s.cash>=w:s.cash-=w;x.unpaid=0
            else:
                x.unpaid+=1
                if x.unpaid>=H_['欠薪离队天数']:s.t.remove(x)
    def hire(s,cap,reserve=1.0):
        while len(s.t)<min(cap,H_['队伍上限']) and s.free:
            lv=s.r.choice([6,8,10,14,20,28]);x=P(lv,s.r,s.r.choice(['短刃','砍刀']),'布');c=H_['签约基础']+H_['签约每点战力']*x.power()
            if s.cash<c+60+reserve*50*len(s.t):break
            s.cash-=c;x.name='雇';s.t.append(x)
            if s.first is None:s.first=s.day
            break
    def equip(s,share=.6):
        for x in sorted(s.free,key=lambda x:x.weapon!='徒手'):
            bud=s.cash*share-80
            if x.weapon=='徒手':
                for w in('长柄','砍刀','短刃'):
                    if B['武器'][w]['价格']<bud:x.weapon=w;s.cash-=B['武器'][w]['价格'];bud-=B['武器'][w]['价格'];break
            o=list(B['护甲']);i=o.index(x.armor)
            for a in o[:i:-1]:
                if B['护甲'][a]['价格']<bud*.6 and x.str>B['护甲'][a]['重量']*1.1:s.cash-=B['护甲'][a]['价格'];x.armor=a;break
            for p in list(x.lost):
                c=E_['义肢价格']['铁制' if bud>2500 else '木制']
                if c<bud:s.cash-=c;x.lost.discard(p);x.hp[p]=95 if c>1000 else 75
    def labor(s,xs,zone='城内'):
        for x in xs:
            if x.health()<.45:continue
            s.earn('劳作',(E_['劳作日收入_基础']+E_['劳作日收入_每点']*x.labor)*(.55+.45*min(1,x.arm()))*(min(1,E_['城内满薪岗位']/len(xs))**E_['岗位饱和指数']))
            x.labor+=gain(x.labor,x.labor,G_['劳作每日']);x.str+=gain(x.str,x.str,G_['劳作每日']*.35);x.tough+=gain(x.tough,x.tough,.05)
    def roam(s,z,mult=1.0):
        if s.r.random()<min(.95,Z_[z]['遇敌']*mult):return s.battle(z)
        return None
    def hunt(s,z):
        '''主动找架打：一天最多看三伙人，挑打得过的下手；看走眼就可能被缠上。'''
        for _ in range(3):
            if s.r.random()>min(.9,Z_[z]['遇敌']*1.8):continue
            f,t=enemy(z,s.r);seen=sum(x.eff() for x in f)*s.r.uniform(.75,1.25)
            if seen<.85*sum(x.eff() for x in s.free):return s.battle(z,f,t)
            if s.r.random()<.12:return s.battle(z,f,t)
        return None
    def train(s,xs):
        for x in xs:
            for a in('atk','dfn'):
                v=getattr(x,a)
                if v<G_['木桩上限']:setattr(x,a,min(G_['木桩上限'],v+1.2))
    def raids(s):
        if not s.base:return
        b=B['据点'];heat=s.base*b['引注意每建筑']+max(0,s.cash)/1000*b['存货引注意每千钱'];p=min(b['来袭概率上限'],heat*b['来袭概率每点注意']);s.pool=min(b['匪帮总人力'],s.pool+b['匪帮每日补充'])
        if s.r.random()<p:
            if heat>=b['势力征剿线_注意'] and s.r.random()<b['势力征剿占比']:
                if s.cash>heat*b['势力征税每点注意'] and s.r.random()<b['势力征税概率']:s.cash-=heat*b['势力征税每点注意'];s.paid+=1;return
                f=[P(s.r.uniform(*b['势力军技能']),s.r,s.r.choice(['砍刀','长柄','重锤']),s.r.choice(['皮','甲片'])) for _ in range(s.r.randint(*b['势力军人数']))]
                s.nraid+=1
                if not s.battle('近郊',f,'军',b['围墙减半遭遇'] if s.wall else 1.01):s.lraid+=1;s.cash*=1-b['战败掠夺'];s.base=max(0,s.base-max(1,int(s.base*.3)))
                return
            n=min(int(2+heat*b['来袭人数每点注意']*s.r.uniform(.6,1.3)),int(s.pool*.5))
            if n<2:return
            if heat<b['勒索线_注意'] and s.cash>heat*b['勒索每点注意'] and s.r.random()<.6:s.cash-=heat*b['勒索每点注意'];s.paid+=1;return
            f=[P(min(b['来袭技能上限'],s.r.uniform(*b['来袭技能_基础'])+heat*b['来袭技能_每点注意']),s.r,s.r.choice(['砍刀','长柄','短刃']),s.r.choice(['布','皮'])) for _ in range(n)]
            for x in f[:min(len(f),s.tower*b['箭塔每座削弱人数'])]:x.hp['胸']-=b['箭塔削弱胸伤'];x.wound+=.05
            s.nraid+=1;w=s.battle('近郊',f,'匪',b['围墙减半遭遇'] if s.wall else 1.01)
            s.pool-=sum(x.dead or x.down for x in f)*(.8 if w else .3)
            if not w:
                s.lraid+=1;s.cash*=1-b['战败掠夺'];lose=max(1,int(s.base*.3));s.base=max(0,s.base-lose)
    def basework(s):
        b=B['据点'];w=min(len(s.fit),int(s.base*b['每建筑容纳工人']))
        s.earn('据点产出',sum(b['每名工人日产值']*(.7+.006*x.labor) for x in s.fit[:w])*(min(1,b['满产工人数']/max(1,w))**b['产量饱和指数']))
        for x in s.fit:
            for a in('atk','dfn'):
                v=getattr(x,a)
                if v<b['民兵操练上限']:setattr(x,a,v+b['民兵操练每日'])
        for x in s.fit[:w]:x.labor+=gain(x.labor,x.labor,G_['劳作每日'])
        s.trips+=1
        if s.trips%3==0:s.roam('近郊',.8)
    def build(s,cap):
        b=B['据点']
        if s.base<cap and s.cash>b['建筑价']+250:s.cash-=b['建筑价'];s.base+=1;s.maxbase=max(s.maxbase,s.base)
        if s.base>=3 and not s.wall and s.cash>b['围墙价']+300:s.cash-=b['围墙价'];s.wall=True
        if s.wall and s.tower<s.base//3 and s.cash>b['箭塔价']+300:s.cash-=b['箭塔价'];s.tower+=1
    def trade(s):
        v=min(max(0,s.cash-60)*.9,sum(20+.8*x.str for x in s.free)*45);sat=E_['行商饱和额'];pr=E_['行商利润率']*v/(1+v/sat)
        z='近郊' if s.power()<120 else '荒野'
        if z=='荒野':pr*=1.7
        res=s.roam(z,E_['商路遇敌倍率'])
        if res is not False:s.earn('行商',pr/E_['行商单程天数'])
    def steal(s):
        x=s.free[0];p=E_['偷窃基础成功率']+.0045*x.stealth-E_['每点警觉降成功率']*s.alert;s.alert=max(0,s.alert-E_['警觉每日消退'])
        if s.r.random()<p:
            s.earn('偷窃',s.r.uniform(*E_['偷窃单次'])*(.6+.008*x.stealth));s.alert+=E_['每次得手警觉'];x.stealth+=gain(x.stealth,x.stealth+10,G_['潜行每次'])
        else:
            s.alert+=E_['每次失手警觉'];x.stealth+=gain(x.stealth,x.stealth+20,G_['潜行每次']*.6)
            if s.r.random()<.55:
                s.set+=1;x.captive=int(4+s.heat/15);s.cash*=.6;s.heat=min(100,s.heat+15)
    def captive(s):
        for x in s.t:
            if x.captive:
                x.captive-=1;x.str+=gain(x.str,x.str,.5);x.tough+=gain(x.tough,x.tough,.35)
                if s.r.random()<B['战败']['关押逃脱每日']+.002*x.stealth:x.captive=0;s.heat+=5
    def step(s):
        r=s.r;s.day+=1;s.captive();s.heat=max(0,s.heat-B['势力关系']['通缉每日消退'])
        if not s.t:return False
        if not s.free:s.heal(False);return bool(s.t)
        s.eat()
        if not s.t or not s.free:return bool(s.t)
        s.pay()
        if s.wild:s.wild-=1;s.roam('荒野',.8);s.heal(True);return bool(s.t)
        if s.heat>20 and r.random()<.02*s.heat/30:
            f=[P(r.uniform(18,28),r,'砍刀','皮') for _ in range(2)];s.battle('近郊',f,'军');s.heat-=6
        if not s.free:return bool(s.t)
        hurt=len(s.fit)<max(1,len(s.free)*.6);st_=s.strat
        if hurt and st_ not in('坐牢练功',):
            ok=[x for x in s.free if x.health()>.5]
            if s.cash<60 or st_=='城内苦工':s.labor(ok[:len(s.free)])
            bed=s.cash>E_['床位每人每日']*len(s.free)*2
            if bed:s.cash-=E_['床位每人每日']*len(s.free)
            if s.base:s.raids()
            s.heal(False,bed);return bool(s.t)
        if st_=='城内苦工':s.labor(s.free);s.cash-=E_['城内食宿每人每日']*len(s.free);s.hire(8);s.equip(.3);s.roam('城内')
        elif st_=='行商':
            if s.cash<350:s.labor(s.free)
            else:s.trade()
            if s.cash>1400:s.equip(.35)
            if s.cash>1100:s.hire(8,2)
        elif st_=='惯偷':
            if s.alert>7 or s.heat>45:s.labor(s.free);s.alert=max(0,s.alert-E_['警觉每日消退'])
            else:s.steal()
            s.hire(3);s.equip(.4)
        elif st_=='猎匪佣兵':
            if len(s.fit)<3 or s.cash<120:s.labor(s.free);s.train(s.free)
            else:
                z='近郊' if s.power()<130 else '荒野' if s.power()<420 else '深处';w=s.hunt(z)
                if w:s.earn('赏金',E_['赏金基础'][z])
            s.equip(.6);s.hire(10)
        elif st_=='急速扩编':s.labor(s.free);s.cash-=E_['城内食宿每人每日']*len(s.free);s.hire(20,.2);s.equip(.3);s.roam('近郊',.8)
        elif st_=='早建据点':
            if s.base:s.basework();s.raids()
            else:s.labor(s.free);s.train(s.free)
            if len(s.t)<4:s.hire(4,.2)
            else:
                s.build(24)
                if len(s.t)<s.base*B['据点']['每建筑容纳工人']+2:s.hire(20,1.5)
                if s.wall:s.equip(.35)
        elif st_=='先练后闯':
            s.train(s.free)
            if s.free and s.free[0].atk<G_['木桩上限']:s.labor(s.free)
            else:
                z='近郊' if s.power()<110 else '荒野' if s.power()<380 else '深处';w=s.hunt(z)
                if w:s.earn('赏金',E_['赏金基础'][z])
                elif w is None:s.labor(s.free[:4])
            s.equip(.7);s.hire(6)
        elif st_=='深入险地':
            if s.cash<100:s.labor(s.free)
            else:
                w=s.roam('深处',.8)
                if w is not False and r.random()<.3:s.earn('遗物',r.uniform(200,1500))
            s.equip(.6);s.hire(8)
        elif st_=='坐牢练功':
            x=s.free[0]
            if x.health()>.6:
                f=[P(r.uniform(18,30),r,'重锤','皮') for _ in range(1)];s.battle('城内',f,'军')
            else:s.labor(s.free)
        else: # 稳健全能：先凑四人，跑商和打架交替，有本钱再建据点
            if len(s.t)<4:s.labor(s.free);s.train(s.free);s.hire(4,.2)
            elif s.power()<90 and not s.base:
                if s.day%2:s.labor(s.free)
                else:
                    w=s.hunt('近郊')
                    if w:s.earn('赏金',E_['赏金基础']['近郊'])
                s.equip(.5)
            else:
                if s.base:
                    s.basework();s.raids()
                    if s.day%4==0:
                        w=s.hunt('荒野')
                        if w:s.earn('赏金',E_['赏金基础']['荒野'])
                elif s.day%2:s.trade()
                else:
                    w=s.hunt('近郊' if s.power()<150 else '荒野')
                    if w:s.earn('赏金',E_['赏金基础']['近郊' if s.power()<150 else '荒野'])
                s.build(14);s.equip(.3)
                if s.cash>900 or s.base*1.5>len(s.t):s.hire(16,1.5)
        s.bury()
        if s.t:s.heal(True)
        return bool(s.t)
    def run(s):
        d30=None;peak=0;tr=[]
        while s.day<DAYS:
            if not s.step():break
            w=s.cash+s.base*300+sum(B['武器'][x.weapon]['价格']+B['护甲'][x.armor]['价格'] for x in s.t)*.5
            tr.append((w,s.power()));bad=s.power()<8 or not s.free
            if bad:s.low=True
            elif s.low and s.power()>30:s.low=False;s.come+=1
        alive=bool(s.t);last=tr[-1] if tr else (0,0)
        return dict(strat=s.strat,start=s.start,alive=alive,day=s.day,wealth=last[0] if alive else 0,power=last[1] if alive else 0,n=len(s.t),setb=s.set,come=s.come,first=s.first,base=s.base,maxbase=s.maxbase,nraid=s.nraid,lraid=s.lraid,dead=s.dead_n,p30=tr[29][1] if len(tr)>29 else 0,inc=dict(s.inc),d30=s.day>=30,best=max([max(x.atk,x.dfn) for x in s.t] or [0]))
def job(a):
    g=G(*a);g.start=a[1];return g.run()
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 10;t0=time.time()
    with Pool(4) as p:R=p.map(job,[(a,b,i) for a in STRATS for b in STARTS for i in range(int(sys.argv[3]) if len(sys.argv)>3 else 0,n+(int(sys.argv[3]) if len(sys.argv)>3 else 0))],chunksize=5)
    if len(sys.argv)>2:json.dump(R,open(sys.argv[2],'w'),ensure_ascii=False)
    m=lambda v:st.median(v) if v else 0;pc=lambda v:f'{100*sum(v)/max(1,len(v)):.0f}%'
    print(f'共 {len(R)} 局，用时 {time.time()-t0:.0f}s');print('打法 | 存活120天 | 30天存活 | 身家中位 | 战力中位 | 队伍 | 挫折 | 首名队友(天) | 最高技能 | 阵亡 | 据点(均) | 来袭/失守')
    for a in STRATS:
        q=[x for x in R if x['strat']==a];print(a,'|',pc([x['alive'] for x in q]),'|',pc([x['d30'] for x in q]),'|',round(m([x['wealth'] for x in q])),'|',round(m([x['power'] for x in q])),'|',m([x['n'] for x in q]),'|',m([x['setb'] for x in q]),'|',m([x['first'] for x in q if x['first']]),'|',round(m([x['best'] for x in q])),'|',round(st.mean(x['dead'] for x in q),1),'|',round(st.mean(x['maxbase'] for x in q),1),'|',round(st.mean(x['nraid'] for x in q),1),'/',round(st.mean(x['lraid'] for x in q),1))
    print('开局×打法 存活率');print(' ',*STRATS)
    for b in STARTS:print(b,*[pc([x['alive'] for x in R if x['strat']==a and x['start']==b]) for a in STRATS])
    ic=collections.Counter()
    A={a:[x for x in R if x['strat']==a] for a in STRATS};sv={a:sum(x['alive'] for x in q)/len(q) for a,q in A.items()};wl={a:m([x['wealth'] for x in q]) for a,q in A.items()};pw={a:m([x['power'] for x in q]) for a,q in A.items()}
    top=lambda d:sorted(d,key=d.get)[::-1]
    must=[a for a in STRATS if sv[a]>=.95 and a==top(wl)[0] and a==top(pw)[0] and wl[a]>1.5*wl[top(wl)[1]] and pw[a]>1.5*pw[top(pw)[1]]]
    print('必胜玩法（存活≥95%且财富、战力都领先第二名一半以上）:',must or '无','| 财富前三',[(a,round(wl[a])) for a in top(wl)[:3]],'| 战力前三',[(a,round(pw[a])) for a in top(pw)[:3]])
    die=[b for b in STARTS if max(sum(x['alive'] for x in A[a] if x['start']==b)/n for a in STRATS)<.6 or st.mean(x['alive'] for x in R if x['start']==b)<.4]
    print('必死开局（最好打法存活<60% 或平均<40%）:',die or '无')
    for a in STRATS:
        c=collections.Counter()
        for x in A[a]:c.update(x['inc'])
        print('  收入',a,{k:round(v/len(A[a])) for k,v in c.items()})
    print('翻身：跌到谷底又恢复的局',pc([x['come']>0 for x in R]),'平均挫折',round(st.mean(x['setb'] for x in R),1),'灭队',pc([not x['alive'] for x in R]))

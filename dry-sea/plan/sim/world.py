"""势力推演：100 个世界，各 156 周（三年），无玩家干预。对照组关闭反滚雪球规则。"""
import random,statistics as st,sys,itertools
from core import B
W=B['世界']
def run(seed,anti=True):
    r=random.Random(seed);F=list(W['势力']);own=[f for f in F for _ in range(W['势力'][f][0])];n=len(own);r.shuffle(own)
    pos=[(r.random(),r.random()) for _ in range(n)];near=[sorted(range(n),key=lambda j:(pos[i][0]-pos[j][0])**2+(pos[i][1]-pos[j][1])**2)[1:5] for i in range(n)]
    men=[30.]*n;held=[99]*n;rel={frozenset(p):r.uniform(-60,40) for p in itertools.combinations(F,2)};war={};wear={f:0 for f in F};chaos={f:0 for f in F};chg=0;wars=0;hist=[]
    for wk in range(156):
        cnt={f:own.count(f) for f in F};big=max(cnt,key=cnt.get)
        for f in F:
            if r.random()<W['首领每周意外死亡']:chaos[f]=W['首领死后动荡周数']
            chaos[f]=max(0,chaos[f]-1)
        for i in range(n):
            held[i]+=1;over=max(0,cnt[own[i]]-6)*W['过度扩张_每多一城治理损失'] if anti else 0
            men[i]=min(W['每城兵员上限'],men[i]+W['每城每周兵员']*max(.1,1-over)*(.4 if chaos[own[i]] else 1))
            if held[i]<20 and r.random()<W['新占城镇叛乱每周']*(1 if anti else .3):own[i]=r.choice([f for f in F if f!=own[i]]);held[i]=0;men[i]*=.5;chg+=1
        for k in rel:
            a,b=k;rel[k]+=r.uniform(-4,4)-(W['势力'][a][1]+W['势力'][b][1])*1.0+(.02*-rel[k])
            if anti and cnt[big]/n>W['围堵_最强者占比线']:rel[k]+=-W['围堵好感每周'] if big in k else W['围堵好感每周']
            rel[k]=max(-100,min(100,rel[k]))
            if not cnt[a] or not cnt[b]:war.pop(k,0);continue
            if k in war:
                war[k]+=1;wear[a]+=W['厌战每周'];wear[b]+=W['厌战每周']
                if war[k]>6 and max(wear[a],wear[b])>W['停战厌战线']:war.pop(k);rel[k]=-10
            elif rel[k]<W['开战阈值'] and max(wear[a],wear[b])<30:war[k]=0;wars+=1
        for f in F:wear[f]=max(0,wear[f]-1.5)
        for i in range(n):
            t=[j for j in near[i] if own[j]!=own[i] and frozenset((own[i],own[j])) in war]
            if t and men[i]>35 and r.random()<.35:
                j=min(t,key=lambda j:men[j]);a=men[i]*.7;d=men[j]*W['进攻胜率守方加成'];p=a**1.6/(a**1.6+d**1.6)
                if r.random()<p:own[j]=own[i];men[j]=a*.4;men[i]*=.3;held[j]=0;chg+=1
                else:men[i]-=a*.7;men[j]*=.75
    cnt=sorted([own.count(f) for f in F])[::-1]
    return cnt[0]/n,sum(c>0 for c in cnt),chg,wars
for anti in(False,True):
    R=[run(i,anti) for i in range(100)]
    print('有反滚雪球规则' if anti else '对照（无规则）','| 最大势力占比 中位%.0f%% 最高%.0f%%'%(100*st.median(x[0] for x in R),100*max(x[0] for x in R)),'| 一家超过六成的世界',sum(x[0]>.6 for x in R),'/100 | 剩余势力中位',st.median(x[1] for x in R),'| 三年易主次数中位',st.median(x[2] for x in R),'| 开战次数',st.median(x[3] for x in R))

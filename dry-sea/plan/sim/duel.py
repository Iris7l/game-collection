"""战斗矩阵：技能差、武器护甲、人数。每格 400 场。"""
import random,statistics as st,itertools,sys
from core import *
r=random.Random(7)
def mk(n,lv,w,a):return [P(lv,r,w,a) for _ in range(n)]
def rate(fa,fb,n=400):
    w=0;ts=[];dead=0
    for _ in range(n):
        A,Bb=fa(),fb();o,t=fight(A,Bb,r,2,2);w+=o;ts.append(t)
        for x in A+Bb:
            if x.down:bleedout(x,1);dead+=x.dead
    return w/n,st.median(ts),dead/n
print('技能差（砍刀+皮甲 1v1）');
for lv in(10,30,50,70):print(lv,[(d,*[round(z,2) for z in rate(lambda:mk(1,lv,'砍刀','皮'),lambda:mk(1,lv+d,'砍刀','皮'))]) for d in(0,10,20,30)])
print('武器对护甲：对砍刀同级30的胜率')
for w in B['武器']:print(w,{a:round(rate(lambda:mk(1,30,w,a),lambda:mk(1,30,'砍刀',a),300)[0],2) for a in B['护甲']})
print('护甲价值：同级30砍刀，对穿皮甲者胜率',{a:round(rate(lambda:mk(1,30,'砍刀',a),lambda:mk(1,30,'砍刀','皮'))[0],2) for a in B['护甲']})
print('人数：n 个15级 对 1 个50级',{n:round(rate(lambda:mk(n,15,'砍刀','布'),lambda:mk(1,50,'砍刀','甲片'),200)[0],2) for n in(1,2,3,4,6,8,10)})
print('5v5 同级30',rate(lambda:mk(5,30,'砍刀','皮'),lambda:mk(5,30,'砍刀','皮'),200))
print('流血：单处30砍伤未包扎失血',[ (T,round(30*B['流血']['每点砍伤每秒']*B['流血']['凝血时间常数秒']/(1+T/B['流血']['坚韧凝血半值']),1)) for T in(0,20,50,80)])

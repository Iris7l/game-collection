from data import CARDS
def txt(c,u):
    k=c['up'] if u else c['base'];g=lambda x:k.get(x,0);s=[];al='对全体敌人' if g('all') else '';sp=g('sp')
    if sp==1: s+=[f"获得 {g('b')} 护甲，再造成等同于护甲的伤害"]
    elif g('h'): s+=[f"{al}造成 {g('d')} 点伤害"+(f" {g('h')} 次" if g('h')>1 else '')]
    if sp==4: s+=[f"剑意按 {g('x')} 倍计算"]
    if sp==3: s+=[f"本回合之前每出过一张牌，伤害 +{g('x')}"]
    if sp==6: s+=[f"若是本回合第一张牌，伤害 +{g('x')}"]
    if sp==7: s+=[f"剑意不少于 {g('x')} 层时，再打一次"]
    if sp==8: s+=["目标有易伤时，再打一次"]
    if g('b') and sp!=1: s+=[f"获得 {g('b')} 护甲"]
    if sp==9: s+=["再获得等同于出牌前护甲的护甲"]
    if sp==5: s+=['护甲保留到下回合']
    if sp==2: s+=['剑意翻倍']
    if sp==10: s+=['灯火翻倍']
    if g('i'): s+=[('再' if sp==2 else '')+f"获得 {g('i')} 层剑意"]
    if g('ct'): s+=[f"获得 {g('ct')} 点反击"]
    if g('w'): s+=[f"给予 {g('w')} 回合虚弱"]
    if g('v'): s+=[f"给予 {g('v')} 回合易伤"]
    if g('e'): s+=[f"获得 {g('e')} 能量"]
    if g('dr'): s+=[f"抽 {g('dr')} 张牌"]
    if g('bl'): s+=[('再' if sp==10 else '')+f"获得 {g('bl')} 层灯火"]
    x=g('x');p=g('pw')
    if p: s+=[{1:'剑意不再减半',2:'护甲不再清零' if x==100 else f'护甲不再清零，改为保留 {x}%',3:f'每次获得护甲，对随机敌人造成 {x} 点伤害',4:f'每回合多抽 1 张牌，获得 {x} 层灯火',5:f'每回合首次齐演时，获得 1 能量'+(f'和 {x} 护甲' if x else ''),6:f'每回合每打出第 3 张牌，对随机敌人造成 {x} 点伤害',7:f'每回合获得 {x} 点反击',8:'灯火用掉后保留一半'}[p]]
    o='，'.join(s)
    for f,t in(('r_i','接力：获得 {} 层剑意'),('r_dr','接力：抽 {} 张牌'),('r_b','接力：获得 {} 护甲'),('k_b','坚守：护甲 +{}'),('k_d','坚守：伤害 +{}'),('k_dr','坚守：抽 {} 张牌'),('t_d','齐演：伤害 +{}'),('t_e','齐演：获得 {} 能量')):
        if g(f): o+='。'+t.format(g(f))
    if g('k_h'): o+='。坚守：再打一次'
    if g('ex'): o+='。消耗'
    return o
if __name__=='__main__':
    for g,n in(('H','花见'),('G','绯月'),('L','灯里')):
        print(f"\n### {n}的牌\n\n| 牌名 | 稀有度 | 类型 | 费用 | 效果 | 升级后 |\n| --- | --- | --- | --- | --- | --- |")
        for c in CARDS:
            if c['g']==g:
                a,b=txt(c,0),txt(c,1);q,w=c['base']['c'],c['up']['c'];print(f"| {c['name']} | {c['rar']} | {c['typ']} | {q if q==w else f'{q} → {w}'} | {a} | {b if a!=b else '效果不变，费用降低'} |")
    import json;json.dump([{**c,'text':txt(c,0),'textUp':txt(c,1)} for c in CARDS],open('../cards_v2.json','w'),ensure_ascii=False,indent=1)

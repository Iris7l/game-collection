#!/usr/bin/env python3
"""改数值的唯一入口：patch.py 改动.json
改动.json = {"title":..., "changes":[{"file":"units","id":"xt_spear","path":"weapons.0.damage","value":10,"why":"..."}]}
同一条改动写进 design/data 并追加到 变更记录.md；值没有变化的条目跳过。"""
import json,sys,time,os
D=os.environ.get('RTS_DATA','data')
def load(n): return json.load(open(f'{D}/{n}.json',encoding='utf-8'))
def get(o,k): return o[int(k)] if isinstance(o,list) else o.get(k)
def main(p):
    ch=json.load(open(p,encoding='utf-8')); docs={}; rows=[]
    for c in ch['changes']:
        f=c['file']; docs.setdefault(f,load(f)); o=docs[f]
        if c.get('id'): o=next(x for x in o if x['id']==c['id'])
        ks=c['path'].split('.')
        for k in ks[:-1]:
            n=get(o,k)
            if n is None: n={}; o[k]=n
            o=n
        k=ks[-1]; old=get(o,k) if not (isinstance(o,dict) and k not in o) else None
        if old==c['value']: continue
        if isinstance(o,list): o[int(k)]=c['value']
        else: o[k]=c['value']
        js=lambda v:'（新增）' if v is None else json.dumps(v,ensure_ascii=False)
        rows.append(f"| {f} | {c.get('id','')} | `{c['path']}` | {js(old)} | {js(c['value'])} | {c.get('why','')} |")
    for f,d in docs.items():
        t=f'{D}/{f}.json.tmp'; json.dump(d,open(t,'w',encoding='utf-8'),ensure_ascii=False,indent=1); os.replace(t,f'{D}/{f}.json')
    if rows:
        log=f'{D}/变更记录.md'; new=not os.path.exists(log)
        with open(log,'a',encoding='utf-8') as h:
            if new: h.write('# 数值变更记录\n\n由 `Balance/tools/patch.py` 自动追加，最新的在最下面。\n')
            h.write(f"\n## {ch['title']}（{time.strftime('%Y-%m-%d %H:%M')} UTC）\n{ch.get('note','')}\n\n| 文件 | 对象 | 字段 | 原值 | 新值 | 理由 |\n|---|---|---|---|---|---|\n"+'\n'.join(rows)+'\n')
    print(len(rows),'changes')
main(sys.argv[1])

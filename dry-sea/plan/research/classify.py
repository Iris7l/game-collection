"""把评测按主题归类，统计每款游戏好评/差评提到各主题的比例（一条评测可命中多个主题；关键词法，有误差）。"""
import json,re,glob,collections,csv
T={
'程序错误与崩溃':r'bug|crash|corrupt|闪退|崩溃|报错|坏档|卡死|穿模|穿墙|broken',
'性能与加载':r'optimi[sz]|performance|fps|frame ?rate|lag|stutter|loading|优化|卡顿|掉帧|帧数|加载|载入|很卡|太卡|内存',
'寻路与AI':r'path ?(find|ing)|(?<![a-z])ai(?![a-z])|get(s|ting)? stuck|寻路|卡住|卡墙|智障|人工智能|队友.{0,6}(蠢|傻)',
'界面与操作':r'(?<![a-z])ui(?![a-z])|interface|controls?\b|camera|clunky|menu|界面|操作|视角|手感|键位',
'新手引导与上手门槛':r'tutorial|learning curve|unintuitive|confus|explain|wiki|教程|引导|上手|看不懂|新手|攻略|劝退',
'重复与刷':r'grind|repetiti|tedious|boring|chore|重复|刷刷|肝|无聊|枯燥|熬|挂机',
'缺少目标或后期空洞':r'no (goal|direction|purpose|end ?game)|end ?game|late ?game|pointless|nothing to do|empty world|shallow|后期|没有目标|缺乏目标|无事可做|空洞|内容少|没内容|空虚',
'势力与外交':r'diploma|faction|kingdom|politic|外交|势力|派系|阵营|王国|领主',
'战斗':r'combat|fight|battle|战斗|打架|打斗|会战|攻城|砍',
'失败与故事':r'los(e|ing) (is|an? (arm|leg|limb))|story|stories|slave|enslav|failure|故事|奴隶|失败|断手|断腿|断臂|挨打|挨揍|剧情',
'自由度与沙盒':r'freedom|sandbox|do (whatever|anything)|open.?world|自由|沙盒|开放世界',
'建造与生产':r'base.?build|build(ing)? (a|your|my) (base|town|colony|city)|outpost|建造|建城|基地|据点|殖民地|建家',
'成长':r'skill|level(l)?ing|progress|train|成长|技能|练级|养成|属性|升级',
'画面与氛围':r'graphic|visual|atmospher|art ?style|beautiful|ugly|画面|画风|美术|氛围|贴图|建模',
'声音与音乐':r'music|soundtrack|sound|音乐|音效|配乐',
'模组':r'(?<![a-z])mod(s|ded|ding)?(?![a-z])|workshop|模组|创意工坊',
'更新与开发进度':r'update|developer|abandon|early access|更新|开发者|制作组|官方|抢先体验|跳票',
'价格与DLC':r'\bdlc|price|expensive|overpriced|价格|太贵|涨价|售价|dlc',
}
R={k:re.compile(v,re.I) for k,v in T.items()}
agg=collections.defaultdict(lambda:[0,collections.Counter(),[]])
for f in sorted(glob.glob('raw/*.json')):
    g,p,l=f[4:-5].rsplit('_',2)
    for r in json.load(open(f)):
        r['text']=re.sub(r'^\s*(Early Access Review|Product (received|refunded)[^\n]*|抢先体验版本评测)\s*','',r['text']).strip()
        r['text']=re.sub(r'^\s*Product (received|refunded)[^\n]*','',r['text']).strip()
        if len(r['text'])<20: continue
        a=agg[g,p];a[0]+=1
        if r['hours']:a[2].append(r['hours'])
        for k,x in R.items():
            if x.search(r['text']):a[1][k]+=1
gs=sorted({g for g,_ in agg});w=csv.writer(open('review_topics.csv','w'))
w.writerow(['主题']+[f'{g}_{ "好评" if p=="positive" else "差评"}%' for g in gs for p in('positive','negative')])
for k in T:w.writerow([k]+[round(100*agg[g,p][1][k]/max(1,agg[g,p][0])) for g in gs for p in('positive','negative')])
for g in gs:
    for p in('positive','negative'):
        n,c,h=agg[g,p];h.sort()
        if n:print(f"{g} {p} n={n} 中位时长={h[len(h)//2] if h else '-'} |",' '.join(f'{k}{100*v//n}' for k,v in c.most_common(9)))
print('总数',sum(a[0] for a in agg.values()))

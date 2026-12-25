import json,markdown,re,html
w=json.load(open('docs/worlds.json'));B=json.load(open('data/balance.json'))
def md(f):
    h=markdown.markdown(open(f'docs/{f}').read(),extensions=['tables'])
    h=h.replace('<h3>','<h4>').replace('</h3>','</h4>').replace('<h2>','<h3>').replace('</h2>','</h3>')
    return re.sub(r'<table>(.*?)</table>',r'<table class="stack">\1</table>',h,flags=re.S)
def tab(cap,heads,rows):
    return f'<h3>{cap}</h3><div class="scroll"><table><thead><tr>'+''.join(f'<th>{h}</th>' for h in heads)+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td{" class=name" if i==0 else ""}>{c}</td>' for i,c in enumerate(r))+'</tr>' for r in rows)+'</tbody></table></div>'
p=lambda x:f'{x*100:.0f}%'
e=B['经济'];r=B['势力关系']['事件'];g=B['成长'];bl=B['流血']
num=tab('兵器',['种类','砍','钝','间隔（秒）','价格','重量'],[[k,v['砍'],v['钝'],v['间隔'],v['价格'],v['重量']] for k,v in B['武器'].items()])
num+=tab('护甲',['种类','挡砍','挡钝','拖慢出手','价格','重量'],[[k,p(v['砍防']),p(v['钝防']),p(v['迟缓']),v['价格'],v['重量']] for k,v in B['护甲'].items()])
num+=tab('流血与恢复',['项目','数值'],[['一处 30 点砍伤，无人处理共失血','约 12 点（坚韧 0），约 6 点（坚韧 50）'],['失血昏迷 / 死亡','血量低于 30 / 降到 0'],['队友包扎后还会流失',p(bl['队友包扎后剩余'])],['每日回血','平时 18，卧床 32'],['每日恢复（已包扎）','行动 12，休息 20，卧床 31'],['每日恢复（未包扎）','3，重伤每天有 10% 可能恶化']])
num+=tab('技能成长（每次基础值）',['来源','数值'],[['出手一次',g['战斗每次出手']],['招架一次',g['防御每次受击']],['受到 10 点伤害（坚韧）',round(g['坚韧每点伤害']*10,2)],['劳作一天',g['劳作每日']],['偷窃得手',g['潜行每次']],['对手差距倍率',f"{g['倍率下限']} 至 {g['倍率上限']}"],['木桩练习上限',g['木桩上限']]])
num+=tab('物价、工资与食物',['项目','钱'],[['一人一天口粮',e['口粮单价']],['城内食宿一人一天',e['城内食宿每人每日']],['打工一天（新手）',e['劳作日收入_基础']],['绷带',e['绷带单价']],['医馆看护一天',e['医生每人每日']],['普通同伴签约费','约 210 至 590'],['普通同伴日薪','约 18 至 35'],['赏金（近郊 / 荒野 / 深处）','220 / 750 / 1900'],['义肢（木 / 铁 / 精工）','350 / 1400 / 5200'],['据点一栋房 / 围墙 / 箭塔','600 / 1500 / 1100']])
num+=tab('不同地方的危险（不随玩家变化）',['地方','每天遇敌','对手技能','人数','获救机会'],[[k,p(v['遇敌']),'–'.join(map(str,v['敌方技能'])),'–'.join(map(str,v['人数'])),p(v['路人救助'])] for k,v in B['区域'].items()])
num+=tab('势力关系变化',['做了什么','好感'],[[k,f'{v:+}'.replace('-','−')] for k,v in r.items()])
W=''.join(f'''<section class="world" id="w-{x['id']}"><img src="{x['id']}.jpg" alt="{x['名']}概念图" width="1672" height="941"><div class="in"><div><h2>{x['名']}</h2><p class="lead">{x['题']}</p>{''.join(f'<p>{t}</p>' for t in x['文'])}</div><div><h4>独有玩法</h4><p>{x['独']}</p><h4>势力</h4><dl>{''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a,b in x['势力'])}</dl><p><b>族群</b>　{x['族']}</p><p><b>第一块区域</b>　{x['首']}</p><p><b>长处</b>　{x['利']}</p><p><b>难处</b>　{x['弊']}</p></div></div></section>''' for x in w)
css='''@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;600;900&display=swap');
:root{color-scheme:light dark;--bg:light-dark(#f3f4f1,#141a1a);--ink:light-dark(#182120,#e4e8e3);--soft:light-dark(#52605d,#a3b0ac);--line:light-dark(#c9d0cb,#33403e);--acc:light-dark(#9c3d1c,#e88a5f);--deep:#22393a}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.8 'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;overflow-x:clip}
img{display:block;width:100%;height:auto}a{color:var(--acc)}html{scroll-padding-top:20px}
header{background:var(--deep);color:#f0f3ee;padding:clamp(28px,5vw,64px) max(5vw,16px)}header>*{max-width:1180px;margin-inline:auto}
h1{font-size:clamp(32px,5vw,50px);font-weight:900;line-height:1.15;margin:0 auto 18px}header p{margin-block:0 12px}header p span{display:block;max-width:44em}
.picks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin-top:26px}.picks a{color:inherit;text-decoration:none;font-weight:600}.picks img{aspect-ratio:16/10;object-fit:cover;margin-bottom:8px}.picks small{display:block;font-weight:400;font-size:14px;opacity:.85}
nav{display:flex;gap:4px 22px;white-space:nowrap;padding:12px max(5vw,16px);border-bottom:1px solid var(--line)}nav a{padding:8px 0;color:var(--ink)}
.scroll{overflow-x:auto}.scroll a{flex:none}
h2{font-size:clamp(28px,4vw,40px);font-weight:900;line-height:1.2;margin:0 0 14px}h3{font-size:23px;margin:44px 0 10px;line-height:1.35}h4{font-size:17px;margin:24px 0 6px}
.world img{max-height:78vh;object-fit:cover}.in{max-width:1180px;margin:auto;padding:30px 16px 60px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 56px}.in h4:first-child{margin-top:6px}.lead{font-size:20px;font-weight:600;line-height:1.5;margin-top:0;color:var(--acc)}
dl{margin:0}dt{font-weight:600}dd{margin:0 0 8px;color:var(--soft)}
.doc{border-top:1px solid var(--line);padding:clamp(32px,5vw,64px) max(5vw,16px)}.doc>*{max-width:1000px;margin-inline:auto}.doc p,.doc li{max-width:46em}.doc>p,.doc>ul,.doc>ol{max-width:1000px}
table{border-collapse:collapse;width:100%;font-size:15px;margin-block:14px}th,td{text-align:start;vertical-align:top;padding:9px 14px 9px 0;border-bottom:1px solid var(--line)}th{font-weight:600;border-bottom:2px solid var(--ink)}
.nums{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 48px;font-variant-numeric:tabular-nums}
@media(max-width:760px){.in,.nums{grid-template-columns:minmax(0,1fr)}.picks{gap:8px}.picks small{font-size:13px}}
@media(max-width:600px){.nums table{font-size:14px}.nums th,.nums td{padding-right:8px}.stack thead{display:none}.stack tr{display:grid;padding-block:10px;border-bottom:1px solid var(--line)}.stack td{display:flow-root;border:0;padding:3px 0 3px 7em;text-align:start}.stack td::before{content:attr(data-l);float:left;width:6.5em;margin-left:-7em;color:var(--soft);font-size:14px}}'''
nm=''.join(f'<div>{x}</div>' for x in re.split(r'(?=<h3>)',num) if x)
page=f'''<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>开放世界小队沙盒策划案</title><meta name="claude:search" content="单机开放世界小队沙盒 RPG 的前期策划案，含三个原创世界观与概念图、同类游戏评测研究、完整设计文档、数值表和平衡模拟结果。读者先从三个世界里选一个。也可称为 GDD、游戏设计文档。"><style>{css}</style><script>new MutationObserver(()=>{{for(const c of document.querySelectorAll('.stack td:not([data-l])')){{let i=0,p=c;while(p=p.previousElementSibling)i++;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}}}).observe(document,{{childList:true,subtree:true}})</script></head><body>
<header><h1>先选一个世界</h1><p><span>设计、数值和模拟已经完成，三个世界都能用同一套系统。选定之后就开始制作第一块区域。我建议选枯海：它离你想要的荒凉感最近，回潮又让选址变成一个始终悬着的问题，远景也最容易做到成品水准。</span></p><div class="picks">{''.join(f'<a href="#w-{x["id"]}"><img src="{x["id"]}.jpg" alt="">{x["名"]}<small>{x["题"]}</small></a>' for x in w)}</div></header>
<nav class="scroll"><a href="#w-a">世界观</a><a href="#research">调研</a><a href="#design">设计文档</a><a href="#numbers">数值表</a><a href="#balance">平衡验证</a></nav>
{W}<section class="doc" id="research"><h2>同类游戏好在哪里，坏在哪里</h2>{md('01_调研.md')}</section><section class="doc" id="design"><h2>设计文档</h2>{md('03_设计文档.md')}</section><section class="doc" id="numbers"><h2>数值表</h2><p>这里列出主要数值，全部数值在随附的数据表里，模拟与游戏将共用。</p><div class="nums">{nm}</div></section><section class="doc" id="balance"><h2>三千局模拟的结果</h2>{md('04_平衡验证.md')}</section></body></html>'''
open('site/index.html','w').write(page)

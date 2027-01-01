import os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
OUT=os.environ.get('OUT',ROOT+'out')+'/';os.makedirs(OUT,exist_ok=True)
import re
G=ROOT+'js/';N=dict(re.findall(r"(\w+):'([^']+)'",re.search(r"const NAMES=\{(.*?)\}",open(G+'data.js').read()).group(1)))
A={'M':'moxie','Gr':'grace','Fk':'flick','Bk':'buck'}
out=[]
for f in('story.js','data.js','battle.js','world.js','mini.js','main.js'):
    out.append(f'\n##### {f}')
    for i,l in enumerate(open(G+f),1):
        if l.lstrip().startswith('//'):continue
        for m in re.finditer(r"(?:say\('(\w+)',\d,|\b(M|Gr|Fk|Bk)\([^'()]*(?:\([^)]*\))?[^'()]*,?|(narr|N|choose|toast|look|bark|bye|hush|r|s|t|d|n)[:(]\W*?)?'((?:[^'\\]|\\.)*[\u4e00-\u9fff](?:[^'\\]|\\.)*)'|`([^`]*[\u4e00-\u9fff][^`]*)`",l):
            w=N.get(m[1]) or N.get(A.get(m[2],''),'') or m[3] or ''
            out.append(f"{f[0]}{i} {w}：{(m[4] or m[5])}")
open(ROOT+'text.txt','w').write('\n'.join(out))
t=''.join(o.split('：',1)[-1] for o in out);print(len(out),'条',len(re.findall('[\u4e00-\u9fff]',t)),'字')

import re
out=[]
for f in "txt game content run endless ui inp rooster".split():
    out.append(f"\n## {f}.gd")
    for i,l in enumerate(open(f"game/src/{f}.gd",encoding="utf8"),1):
        if l.strip().startswith("#"): continue
        k=re.match(r'\s*"?(\w+)"?\s*:',l);q=[x for x in re.findall(r'"((?:[^"\\]|\\.)*)"',l) if re.search(r'[\u4e00-\u9fff]',x)]
        if q: out.append(f"{i} [{k.group(1) if k else ''}] "+" ‖ ".join(q))
open("docs/全部文字.txt","w").write("\n".join(out))

import json,sys
f='../data/balance.json';d=json.load(open(f))
for a in sys.argv[1:]:
    k,v=a.split('=');*p,l=k.split('.');o=d
    for x in p:o=o[x]
    assert l in o,k;o[l]=json.loads(v)
json.dump(d,open(f,'w'),ensure_ascii=False,indent=1)

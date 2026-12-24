import sys,os,json,base64,subprocess
# flux.py out.png model w h "prompt"
o,m,w,h,p=sys.argv[1:6]
u=f"https://api.cloudflare.com/client/v4/accounts/{os.environ['CLOUDFLARE_ACCOUNT_ID']}/ai/run/@cf/black-forest-labs/{m}"
if 'flux-2' in m: a=['--form-string',f'prompt={p}','--form-string',f'width={w}','--form-string',f'height={h}']
else: a=['-H','content-type: application/json','-d',json.dumps({'prompt':p,'steps':8})]
r=subprocess.run(['curl','-s','-m','110',u,*a],capture_output=True).stdout
try:
    j=json.loads(r); open(o,'wb').write(base64.b64decode(j['result']['image'])); print(o,'ok')
except Exception as e: print(o,'ERR',r[:300])

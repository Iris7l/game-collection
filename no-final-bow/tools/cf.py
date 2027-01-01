import sys,json,base64,os,urllib.request,uuid
A=os.environ['CLOUDFLARE_ACCOUNT_ID']
def schnell(p,out,steps=6):
    r=urllib.request.Request(f'https://api.cloudflare.com/client/v4/accounts/{A}/ai/run/@cf/black-forest-labs/flux-1-schnell',data=json.dumps({'prompt':p,'steps':steps}).encode(),headers={'Content-Type':'application/json'})
    d=json.load(urllib.request.urlopen(r,timeout=120));open(out,'wb').write(base64.b64decode(d['result']['image']))
def klein(p,out,w=1024,h=1024,refs=(),model='flux-2-klein-4b'):
    b=uuid.uuid4().hex;body=b''
    for k,v in(('prompt',p),('width',w),('height',h)):body+=f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for i,f in enumerate(refs):body+=f'--{b}\r\nContent-Disposition: form-data; name="input_image_{i}"; filename="r.png"\r\nContent-Type: image/png\r\n\r\n'.encode()+open(f,'rb').read()+b'\r\n'
    body+=f'--{b}--\r\n'.encode()
    r=urllib.request.Request(f'https://api.cloudflare.com/client/v4/accounts/{A}/ai/run/@cf/black-forest-labs/{model}',data=body,headers={'Content-Type':'multipart/form-data; boundary='+b})
    try:d=json.load(urllib.request.urlopen(r,timeout=180))
    except urllib.error.HTTPError as e:print(out,e.code,e.read()[:400]);return False
    open(out,'wb').write(base64.b64decode(d['result']['image']));return True
if __name__=='__main__':
    P="Hand-painted 2D game character sprite, bold dark ink outlines, Western indie animation style, "
    klein(P+"a hostile jointed wooden marionette harlequin jester enemy with a cracked porcelain mask and curved blade arms, side view facing left, full body, plain light gray background, theatrical, no text",'art_raw/k1.png')
    klein("Hand-painted 2D side-scrolling game background, Western indie animation, a stage set of a paper ocean: layered painted wooden cutout waves with visible ropes and pulleys, a cardboard moon hanging on strings, moonlit deep blue palette, misty depth, no characters, no text",'art_raw/k2.png',1536,1024)
    schnell(P+"sheet of six separate stage props on plain light gray background: candelabra, stack of trunks, rope coil, stage lamp, mask stand, broken violin, no text",'art_raw/s1.png')

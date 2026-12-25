import json,subprocess,numpy as np,os,sys,time,urllib.request,concurrent.futures as cf
O='dist/assets/snd/';M=json.load(open('snd/meta.json'));I=json.load(open('snd/idx.json'))
for v in I.values():
    if isinstance(v,list):
        for r in v:M.setdefault(str(r['id']),r)
def dec(i,sr,ch):
    for k in range(4):
        p=f'snd/raw/{i}.mp3'
        a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','quiet','-i',p,'-ac',str(ch),'-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,ch).copy()
        if len(a)/sr>=min(M[str(i)]['duration']-.6,M[str(i)]['duration']*.93):return a
        d=urllib.request.urlopen(urllib.request.Request(M[str(i)]['previews']['preview-hq-mp3'],headers={'User-Agent':'game-audio-fetch'}),timeout=40).read();open(p,'wb').write(d)
    raise Exception(f'{i} 时长不对 {len(a)/sr}/{M[str(i)]["duration"]}')
def enc(a,sr,name,br):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(sr),'-ac',str(a.shape[1]),'-i','-','-b:a',br,O+name+'.mp3'],input=a.astype(np.float32).tobytes(),check=True);return name,round(len(a)/sr,2)
db=lambda x:10**(x/20)
def lim(a,p=.92):return np.where(np.abs(a)<.7*p,a,np.sign(a)*(.7*p+.3*p*np.tanh((np.abs(a)-.7*p)/(.3*p))))
def music(i,n,rms=-17,cut=None):
    a=dec(i,44100,2);
    if cut:a=a[int(cut[0]*44100):int(cut[1]*44100)]
    on=np.where(np.abs(a).max(1)>.004)[0];a=a[on[0]:on[-1]];a=lim(a*db(rms)/np.sqrt((a**2).mean()));k=int(.3*44100);a[:k]*=np.linspace(0,1,k)[:,None];e=int(1.5*44100);a[-e:]*=np.linspace(1,0,e)[:,None];return enc(a,44100,n,'112k')
def loop(i,t0,d,n,rms):
    sr=32000;a=dec(i,sr,1);t0=min(t0,max(0,len(a)/sr-d-3));a=a[int(t0*sr):int((t0+d+3)*sr)];x=3*sr;b=a[:-x].copy();w=np.linspace(0,np.pi/2,x)[:,None];b[:x]=a[:x]*np.sin(w)+a[-x:]*np.cos(w);b=lim(b*db(rms)/np.sqrt((b**2).mean()));return enc(b,sr,n,'64k')
def one(i,n,d,pk=-3):
    sr=32000;a=dec(i,sr,1);on=np.where(np.abs(a[:,0])>np.abs(a).max()*.05)[0][0];a=a[max(0,on-120):][:int(d*sr)];a=a*db(pk)/np.abs(a).max();k=min(len(a)//3,int(.12*sr));a[-k:]*=np.linspace(1,0,k)[:,None];return enc(a,sr,n,'80k')
J=[(music,725675,'day1'),(music,639933,'day2'),(music,559850,'eve1'),(music,679738,'eve2'),(loop,484512,6,58,'organ',-20),(loop,465514,20,40,'crowd',-22),(loop,563547,5,60,'birds',-27),(loop,333221,10,40,'night',-27),(loop,534929,5,35,'rain',-22),(loop,535910,4,14,'roar',-19),
*[(one,*x) for x in((399376,'scream',5),(707864,'build',1.6),(878619,'coin',1.2),(638653,'bell',1.6),(332073,'phone',2.6),(198837,'horn',2.2),(347163,'boom1',1.8),(336011,'boom2',1.05),(456966,'star',4.4),(878600,'lvl',3),(397548,'page',.5),(530429,'gate',.5),(178615,'plant',1.1),(89386,'crash',1.6),(442773,'splash',2.1),(700535,'put',1),(66397,'no',.5),(878237,'tick',.22))]]
def run(j):
    try:return j[0](*j[1:])
    except Exception as e:return j[1],'失败',str(e)
if __name__=='__main__':
    for r in cf.ThreadPoolExecutor(6).map(run,J):print(*r)
    print()
    for j in J:i=str(j[1]);print(i,M[i]['name'],'|',M[i]['username'],'|',M[i]['license'].split('/')[-3:-1])

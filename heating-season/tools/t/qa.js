// contact sheets. QA=acts|rooms PART=i/n  -> <out>qa_*.jpg ; also reachability of every act
const fs=require('fs');module.exports=async({ev,wait})=>{await ev(fs.readFileSync('tools/bot.js','utf8'));await ev(()=>S.start({diff:'normal',skip:1}));await wait(700);
 const [i,n]=(process.env.PART||'0/1').split('/').map(Number),mode=process.env.QA;
 const r=await ev(({mode,i,n,warm})=>{const G=S.G,P=G.P,W=S.W,R=S.R;B.god=1;for(const e of G.en)if(!e.npc)e.st='off';for(const k in W.zones){const Z=W.zones[k];Z.on=Z.pw=warm;Z.temp=warm?22:-14}G.f.lit=1;
  const cv=R.r.domElement,TW=400,TH=250,C=5;let jobs=[];
  const free=(x,z,id)=>{const q=W.rooms[id];if(x<q.x0+.4||x>q.x1-.4||z<q.z0+.4||z>q.z1-.4)return 0;const p={x,z};const y=W.floor(x,z,id);W.collide(p,.28,id,y);return Math.hypot(p.x-x,p.z-z)<.03};
  if(mode=='acts')for(const a of W.J.acts){let b=null;for(const d of[1.0,1.3,.75,1.6,2.1])for(let k=0;k<16;k++){const t=k*Math.PI/8,x=a.x+Math.sin(t)*d,z=a.z+Math.cos(t)*d;if(!b&&free(x,z,a.room))b={x,z,d}}
    jobs.push({l:a.id+(b?'':' NOSPOT')+(b&&b.d>1.3?' far'+b.d:''),room:a.room,x:b?b.x:a.x+1,z:b?b.z:a.z,tx:a.x,ty:a.y,tz:a.z})}
  else for(const id in W.rooms){const q=W.rooms[id],w=q.x1-q.x0,d=q.z1-q.z0;for(const[fx,fz]of w>2.2*d?[[.06,.5],[.5,.3],[.5,.7],[.94,.5]]:[[.12,.12],[.88,.12],[.12,.88],[.88,.88]]){const x=q.x0+w*fx,z=q.z0+d*fz;const y=W.floor(x,z,id);let tx=q.x0+w*(1-fx),tz=q.z0+d*(1-fz);if(fx==.5){tx=q.x0+w*.5+.01;tz=fz<.5?q.z1:q.z0}jobs.push({l:id+' '+fx+','+fz,room:id,x,z,tx,ty:W.floor(tx,tz,id)+.9,tz})}}
  jobs=jobs.filter((_,k)=>k%n==i);
  const out=document.createElement('canvas');out.width=TW*C;out.height=(TH+18)*Math.ceil(jobs.length/C);const c=out.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,out.width,out.height);c.font='15px sans-serif';
  jobs.forEach((j,k)=>{const y=W.floor(j.x,j.z,j.room),yaw=Math.atan2(-(j.tx-j.x),-(j.tz-j.z)),h=Math.hypot(j.tx-j.x,j.tz-j.z),pit=Math.atan2(j.ty-y-1.6,h);const f=()=>{P.x=j.x;P.z=j.z;P.y=y;P.room=j.room;P.yaw=yaw;P.pitch=pit;P.hp=100;P.warm=100;P.fl=1;P.hurt=0};f();G.visT=0;S.ui.rn=null;B.run(.6,f);S.W.env(j.room,S.cam,1);
   R.frame(W.scene,S.cam,null);const ox=k%C*TW,oy=(k/C|0)*(TH+18);c.drawImage(cv,ox,oy,TW-3,TH);c.fillStyle='#fff';c.fillText(j.l,ox+3,oy+TH+14)});
  return out.toDataURL('image/jpeg',.88)},{mode,i,n,warm:+(process.env.WARM||0)});
 fs.writeFileSync(`${process.argv[3]}${mode}${process.env.WARM||0}_${i}.jpg`,Buffer.from(r.split(',')[1],'base64'));console.log('ok')};

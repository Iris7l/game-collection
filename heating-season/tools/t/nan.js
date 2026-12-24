// counts non-finite pixels in the HDR frame, in every room with windows
const fs=require('fs');module.exports=async({ev,wait})=>{await ev(fs.readFileSync('tools/bot.js','utf8'));await ev(()=>S.start({diff:'normal',skip:1}));await wait(700);
 const r=await ev(()=>{const G=S.G,P=G.P,W=S.W,R=S.R,rooms=[...new Set(W.J.glass.map(g=>g.room))],out={};B.god=1;for(const e of G.en)e.st='off';let tot=0,views=0;
  for(const id of rooms){const q=W.rooms[id],x=(q.x0+q.x1)/2+.3,z=(q.z0+q.z1)/2+.3;let n=0;
   for(const yaw of[20,110,200,290]){P.room=id;P.x=x;P.z=z;P.y=W.floor(x,z,id);P.yaw=yaw*Math.PI/180;P.pitch=-.35;P.fl=1;P.hp=100;G.visT=0;B.run(.1,()=>{P.x=x;P.z=z;P.yaw=yaw*Math.PI/180;P.pitch=-.35});
    R.frame(W.scene,S.cam,null);const t=R.hdr,b=new Uint16Array(t.width*t.height*4);R.r.readRenderTargetPixels(t,0,0,t.width,t.height,b);views++;
    for(let i=0;i<b.length;i+=4)if((b[i]&0x7c00)==0x7c00||(b[i+1]&0x7c00)==0x7c00||(b[i+2]&0x7c00)==0x7c00)n++}
   if(n)out[id]=n;tot+=n}
  return{rooms:rooms.length,views,tot,out,err:R.r.getContext().getError()}});console.log(JSON.stringify(r))};

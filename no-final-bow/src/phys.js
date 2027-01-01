// 主角移动：与渲染无关，可在测试里单独跑
import{T,cell}from'./world.js';
export const P={W:34,H:76,RUN:345,JV:905,GU:2300,GD:2700,MAXF:1050,DASH:920,DT:.2,DCD:.42,JV2:790,WS:170,WJX:400,WJV:850,COY:.1,BUF:.13,HOOK:430};
// 4 铁栅 5 幕帘(冲刺可穿) 6 木板
const solid=(c,b)=>c===1||c===4||c===6||(c===5&&!(b.dash>0||b.ic));
export function hitsSolid(x,y,w,h,b){for(let ty=Math.floor(y/T);ty<=Math.floor((y+h-.01)/T);ty++)for(let tx=Math.floor(x/T);tx<=Math.floor((x+w-.01)/T);tx++)if(solid(cell(tx,ty),b))return true;return false}
export function moveX(b,dx){const s=Math.sign(dx);let l=Math.abs(dx);while(l>0){const d=Math.min(l,12);b.x+=d*s;l-=d;if(hitsSolid(b.x-b.w/2,b.y-b.h,b.w,b.h,b)){const e=s>0?b.x+b.w/2:b.x-b.w/2,t=Math.floor(e/T);b.x=s>0?t*T-b.w/2-.01:(t+1)*T+b.w/2+.01;return true}}return false}
export function moveY(b,dy){const s=Math.sign(dy);let l=Math.abs(dy);while(l>0){const d=Math.min(l,12),py=b.y;b.y+=d*s;l-=d;
 if(hitsSolid(b.x-b.w/2,b.y-b.h,b.w,b.h,b)){if(s>0)b.y=Math.floor(b.y/T)*T-.01;else b.y=(Math.floor((b.y-b.h)/T)+1)*T+b.h+.01;return true}
 if(s>0&&!(b.drop>0)){const ty=Math.floor(b.y/T);if(Math.floor(py/T)<ty||py===b.y){for(let tx=Math.floor((b.x-b.w/2)/T);tx<=Math.floor((b.x+b.w/2-.01)/T);tx++)if(cell(tx,ty)===2){b.y=ty*T-.01;return true}}}}return false}
export const mkBody=(x,y)=>({x,y,w:P.W,h:P.H,vx:0,vy:0,f:1,g:false,coy:0,buf:0,dash:0,dcd:0,air:1,dj:1,wall:0,wjt:0,wjd:0,drop:0,hook:null,ev:[]});
/** 输入 i:{l,r,u,d,jump,jumpP,dashP,hookP}, 能力 A:{dash,claw,dj,hook} */
export function step(b,i,A,dt,hooks){const ev=b.ev;ev.length=0;
 b.ic=0;for(const dx of[-b.w/2,b.w/2-.01])for(const dy of[2,b.h/2,b.h-2])if(cell(Math.floor((b.x+dx)/T),Math.floor((b.y-dy)/T))===5)b.ic=1;
 b.coy-=dt;b.buf-=dt;b.dcd-=dt;b.drop-=dt;b.wjt-=dt;if(i.jumpP)b.buf=P.BUF;
 const mx=(i.r?1:0)-(i.l?1:0);if(mx&&b.dash<=0&&!b.hook&&!b.lock)b.f=mx;
 if(b.hook){const h=b.hook,dx=h.x-b.x,dy=h.y+20-(b.y-b.h/2),d=Math.hypot(dx,dy);b.ht+=dt;if(d<34||b.ht>.55){b.hook=null;b.vy=-620;b.vx=Math.sign(dx||b.f)*420;b.wjt=.12;b.wjd=Math.sign(dx||b.f);b.air=1;b.dj=1}else{const s=1150;b.f=Math.sign(dx)||b.f;const a=moveX(b,dx/d*s*dt),c=moveY(b,dy/d*s*dt);if(a&&c)b.hook=null;return}}
 if(i.hookP&&A.hook&&hooks){let best=null,bd=1e9;for(const h of hooks){const dx=h.x-b.x,dy=h.y-(b.y-50),d=Math.hypot(dx,dy);if(d<P.HOOK&&d>50){const s=d+(dx*b.f<-20?260:0);if(s<bd){bd=s;best=h}}}if(best){b.hook=best;b.ht=0;b.dash=0;b.vx=b.vy=0;ev.push('hook');return}}
 if(i.dashP&&A.dash&&b.dcd<=0&&b.dash<=0&&(b.g||b.air>0)){b.dash=P.DT;b.dcd=P.DT+P.DCD;if(!b.g)b.air--;if(b.wall&&!b.g)b.f=-b.wall;else if(mx)b.f=mx;b.vy=0;ev.push('dash')}
 if(b.dash>0){b.dash-=dt;b.vx=b.f*P.DASH;b.vy=0;if(b.dash<=0){b.vx=b.f*P.RUN;
   if(hitsSolid(b.x-b.w/2,b.y-b.h,b.w,b.h,{dash:0}))b.dash=.02}}
 else{let t=mx*P.RUN*(b.slow||1);if(b.lock)t=0;if(b.wjt>0)b.vx=b.wjd*P.WJX;else{const a=(b.g?5200:3600)*dt;b.vx+=Math.max(-a,Math.min(a,t-b.vx))}
  b.vy+=(b.vy<0&&i.jump?P.GU:b.vy<0?P.GU*1.0:P.GD)*dt;if(b.vy<0&&!i.jump&&b.jh){b.vy*=.45;b.jh=0}if(b.vy>P.MAXF)b.vy=P.MAXF}
 if(b.kb>0){b.kb-=dt;b.vx=b.kx}
 b.wall=0;if(A.claw&&!b.g&&b.dash<=0&&mx){if(hitsSolid(b.x+mx*(b.w/2+3)-1,b.y-b.h*.7,2,b.h*.4,b)){b.wall=mx;if(b.vy>0){b.vy=Math.min(b.vy,P.WS);b.air=1;b.dj=1}}}
 if(b.buf>0&&!b.lock){if(b.g&&i.d&&cell(Math.floor(b.x/T),Math.floor((b.y+4)/T))===2){b.drop=.16;b.buf=0;b.g=false;b.y+=2}
  else if(b.g||b.coy>0){b.vy=-P.JV;b.buf=0;b.coy=0;b.g=false;b.jh=1;b.dash=0;ev.push('jump')}
  else if(b.wall){b.vy=-P.WJV;b.wjd=-b.wall;b.wjt=.13;b.f=-b.wall;b.buf=0;b.jh=1;b.wall=0;ev.push('wjump')}
  else if(A.dj&&b.dj>0){b.dj--;b.vy=-P.JV2;b.buf=0;b.jh=1;b.dash=0;ev.push('djump')}}
 if(moveX(b,b.vx*dt)){if(b.dash>0)b.dash=0;b.vx=0}
 const was=b.g,vy=b.vy;b.g=false;if(moveY(b,b.vy*dt)){if(b.vy>=0){b.g=true;b.coy=P.COY;b.air=1;b.dj=1;if(!was){ev.push('land');b.lv=vy}}else b.jh=0;b.vy=0}
 else if(was&&b.vy>=0&&b.coy<=0)b.coy=P.COY;
}
/** 身体是否碰到尖刺 */
export function onSpike(b){for(let ty=Math.floor((b.y-b.h+14)/T);ty<=Math.floor((b.y-2)/T);ty++)for(let tx=Math.floor((b.x-10)/T);tx<=Math.floor((b.x+10)/T);tx++)if(cell(tx,ty)===3&&b.y>ty*T+16)return true;return false}

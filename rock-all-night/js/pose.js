/* 骨骼动画：按姿势算每根骨头的角度，再把零件画出来。角度 0 是垂直向下，正数是朝前 */
const PZ={};
function poseOf(o){const L=(a,k,f)=>({a,k,f}),ph=o.ph,c=Math.cos,s=Math.sin;
 if(o.m=='run'){const g=p=>{const sw=c(p),a=.78*s(p)+.12,k=.22+1.35*Math.max(0,sw);return L(a,k,sw<0?.0:-.35*sw)};return{f:g(ph),b:g(ph+Math.PI),lean:.13,bob:0,arm:s(ph)*.9,tail:.12*s(ph*2)}}
 if(o.m=='up')return{f:L(.95,1.35,-.2),b:L(-.25,.75,-.5),lean:.06,arm:-.7,tail:-.35};
 if(o.m=='down')return{f:L(.62,.75,.15),b:L(-.42,.35,-.3),lean:-.05,arm:.9,tail:.4};
 if(o.m=='dash')return{f:L(-.75,.35,-.7),b:L(-1.15,.25,-.8),lean:.62,arm:-1.2,tail:.35};
 if(o.m=='land')return{f:L(.85,1.5,0),b:L(.05,1.35,0),lean:.2,arm:.5,tail:.3};
 if(o.m=='hurt')return{f:L(.55,.3,.2),b:L(.1,.5,0),lean:-.38,arm:-1,tail:.5};
 const br=s(o.t*2.7);return{f:L(.3,.22+.03*br,0),b:L(-.2,.12,0),lean:.02*br,arm:.1*br,tail:.09*s(o.t*2.1),br}}
/* x,y 是脚底中心，hgt 是屏幕上的身高，aim 是瞄准角（世界坐标），f 是朝向 */
function drawRig(X,im,rg,o){const k=o.h/rg.h,P=rg.parts,A=poseOf(o),tot=A.lean+(o.aim!=null?clampA(o.aim)*.16:0);
 const px=480,py=575; // 骨盆，角色的转动中心
 const part=(n,x,y,rot,dk)=>{const p=P[n];if(!p)return;const r=p.r;X.save();X.translate(x,y);X.rotate(rot);X.drawImage(dk||im,r[0],r[1],r[2],r[3],p.q[0]-p.o[0],p.q[1]-p.o[1],p.q[2],p.q[3]);X.restore()};
 const ln=(p)=>Math.hypot(p.e[0]-p.o[0],p.e[1]-p.o[1]),rs=p=>Math.atan2(p.e[0]-p.o[0],p.e[1]-p.o[1]),l1=ln(P.thigh),l2=ln(P.shin),r1=rs(P.thigh),r2=rs(P.shin),fh=P.foot.q[3]*.62;
 const leg=(q,hx,hy)=>{const a=q.a,b=q.a-q.k,kx=hx+Math.sin(a)*l1,ky=hy+Math.cos(a)*l1,ax=kx+Math.sin(b)*l2,ay=ky+Math.cos(b)*l2;return{a,b,kx,ky,ax,ay,ft:q.f+Math.min(0,b)*.55}};
 const hf=[P.thigh.o[0],P.thigh.o[1]],hb=rg.hipB,F=leg(A.f,...hf),Bk=leg(A.b,...hb),low=Math.max(F.ay,Bk.ay)+fh;
 X.save();X.translate(o.x,o.y);if(o.rot)X.rotate(o.rot);X.globalAlpha=o.al??1;X.scale(o.f*k*(o.sx||1),k*(o.sy||1));X.translate(-px+(o.ox||0),o.air?-rg.h*.5-py+0:-low);if(o.air)X.translate(0,rg.h*.5-(low-py)*.0-rg.h*.42);
 const dl=(g,x,y,im2)=>{part('thigh',x,y,r1-g.a,im2);part('shin',g.kx,g.ky,r2-g.b,im2);part('foot',g.ax,g.ay,(P.foot.a||0)-g.ft,im2)};
 dl(Bk,...hb,o.dark||im);
 const up=(n,rot,pv)=>{const p=P[n];if(!p)return;const x=p.o[0]-px,y=p.o[1]-py-(A.br||0)*5,cs=Math.cos(tot),sn=Math.sin(tot);part(n,px+x*cs-y*sn,py+x*sn+y*cs,rot+tot)};
 const ar=()=>{if(!P.arm)return;let r=(o.aim??0)-(P.arm.a||0)-tot-(o.rec||0)*.28;up('arm',r)};
 up('tail',A.tail+(o.wind||0));up('back',-A.arm);if(P.arm&&P.arm.z<0)ar();dl(F,...hf);
 {const cs=Math.cos(tot),sn=Math.sin(tot);X.save();X.translate(px,py);X.rotate(tot);const p=P.torso;X.scale(1,1+(A.br||0)*.008);X.drawImage(im,p.r[0],p.r[1],p.r[2],p.r[3],p.q[0]-px,p.q[1]-py,p.q[2],p.q[3]);X.restore()}
 if(P.arm&&P.arm.z>0)ar();X.restore()}
const clampA=a=>Math.max(-1.3,Math.min(1.3,a));

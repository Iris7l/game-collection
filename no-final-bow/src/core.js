// 共享状态与小工具
export const W={t:0,room:null,p:null,foes:[],shots:[],fx:[],drops:[],obs:[],cam:{x:0,y:0},stop:0,shake:0,slow:1,tr:0,mode:'title',S:null,boss:null,lights:[],flash:0,dark:0,ui:null,snd:()=>{},rush:null};
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;export const lerp=(a,b,k)=>a+(b-a)*k;
export const pick=a=>a[Math.random()*a.length|0];
export const hit=(a,b)=>a.x0<b.x1&&a.x1>b.x0&&a.y0<b.y1&&a.y1>b.y0;
export const box=(x,y,w,h)=>({x0:x-w/2,x1:x+w/2,y0:y-h,y1:y});
export const seed=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const NAIL=[5,9,13,17,21];
export const newSave=(diff=1)=>({v:1,flags:{},ab:{},hpMax:5,hp:5,ap:0,nail:0,petals:0,threads:0,shards:0,pages:0,charms:[],eq:[],notch:3,bench:{room:'K1',x:12,y:15},benches:[],seen:{},time:0,deaths:0,kills:0,drop:null,diff,lift:0,shop:{}});
export function fx(o){if(W.fx.length<700)W.fx.push({t:0,life:.5,vx:0,vy:0,g:0,r:4,c:[1,1,1],a:1,k:'dot',rot:0,vr:0,...o})}
export function burst(x,y,n,c,o={}){for(let i=0;i<n;i++){const a=rnd(Math.PI*2),s=rnd(o.s0||60,o.s1||340);fx({x,y,vx:Math.cos(a)*s+(o.dx||0),vy:Math.sin(a)*s+(o.dy||0),g:o.g??700,life:rnd(.25,o.life||.7),r:rnd(1.5,o.r||5),c,k:o.k||'dot',rot:rnd(6),vr:rnd(-12,12),drag:o.drag||1.5,add:o.add})}}
export const ring=(x,y,r,c,life=.35,w=5)=>fx({x,y,k:'ring',R:r,life,c,r:w,add:1});
export const shake=n=>W.shake=Math.max(W.shake,n);
export const stop=t=>W.stop=Math.max(W.stop,t);
export const text=(x,y,s,c=[1,.9,.6])=>W.ui&&W.ui.pop(x,y,s,c);
/** 敌方弹幕。par: 可弹反 */
export function shot(o){const s={x:0,y:0,vx:0,vy:0,g:0,r:12,life:6,t:0,par:true,dmg:1,kind:'orb',c:[1,.4,.3],rot:0,vr:0,solid:true,...o};W.shots.push(s);return s}
export const has=c=>W.S.eq.includes(c);

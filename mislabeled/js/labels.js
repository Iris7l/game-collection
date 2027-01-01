// 标签的外观与文字。图标全部用 Canvas 画，不依赖图片。
import {L} from './engine.js';
export const INFO={
  [L.HEAVY]:{en:'HEAVY',zh:'沉重',bg:'#2B2D3A',fg:'#F6E7C8',self:'你能压住踏板，也推得动沉重的箱子和成排的箱子，但无法走上活板门。',obj:'平时推不动，除非你手里也拿着“沉重”。能压住踏板，放到活板门上会掉下去。'},
  [L.FLOATS]:{en:'FLOATS',zh:'漂浮',bg:'#1E88A8',fg:'#FFF6E0',self:'你可以在水面上行走。',obj:'推进水里会浮着，可以当桥踩过去。'},
  [L.GHOST]:{en:'GHOST',zh:'虚无',bg:'#6B5BB5',fg:'#F4EFFF',self:'你能穿过物体和纸墙，但什么也推不动。',obj:'其他东西可以直接穿过它。'},
  [L.ALIVE]:{en:'ALIVE',zh:'活着',bg:'#E5527A',fg:'#FFF3E6',self:'你本来就活着，没有变化。',obj:'你每走一步，它也会朝同一个方向走一步。'},
  [L.HOT]:{en:'HOT',zh:'滚烫',bg:'#E8502A',fg:'#FFE9A8',self:'你会融化身边的冰，也会烧掉身边的空白箱子。',obj:'会融化旁边的冰，烧掉旁边的空白箱子。撕下来以后，它自己也会烧掉。'},
  [L.SLIPPERY]:{en:'SLIPPERY',zh:'滑溜',bg:'#F2C230',fg:'#2A2440',self:'一迈步就会滑出去，直到被挡住。此时推不动东西。',obj:'推一下就会滑出去，直到被挡住。'},
  [L.STICKY]:{en:'STICKY',zh:'黏糊',bg:'#D98A12',fg:'#FFF6DC',self:'紧挨着你的箱子会跟着你一起移动。',obj:'推它的时候，紧挨着它的箱子也会一起移动。'},
  [L.EXIT]:{en:'EXIT',zh:'出口',bg:'#1F9D61',fg:'#F2FFE9',self:'会走动的箱子可以从你这里离开，你自己不行。',obj:'空着手走进去，就能离开。'},
  [L.DITTO]:{en:'DITTO',zh:'同上',bg:'#2F5FD0',fg:'#EAF1FF',self:'上面什么也没有，所以没有任何效果。',obj:'你手里拿着什么标签，它就相当于贴着什么标签。'},
  [L.CHARGE]:{en:'IN CHARGE',zh:'负责人',bg:'#B3282D',fg:'#FFE08A',self:'所有空白箱子都会跟着你走。',obj:'看上去很有派头，除此以外没有任何作用。'},
};
export function drawIcon(c,l,s,fg,bg){ // c 原点在图标中心，s 为半径
  c.fillStyle=fg; c.strokeStyle=fg; c.lineWidth=s*.16; c.lineCap='round'; c.lineJoin='round';
  const P=f=>{c.beginPath();f();}, circ=(x,y,r)=>{P(()=>c.arc(x,y,r,0,7));c.fill();};
  switch(l){
    case L.HEAVY: P(()=>{c.moveTo(-s*.5,-s*.3);c.lineTo(s*.5,-s*.3);c.lineTo(s*.85,s*.8);c.lineTo(-s*.85,s*.8);c.closePath();});c.fill();c.stroke();P(()=>c.arc(0,-s*.55,s*.27,0,7));c.stroke();c.fillStyle=bg;c.font=`${s*.62}px "Bowlby One",Impact`;c.textAlign='center';c.textBaseline='middle';c.fillText('TON',0,s*.32);break;
    case L.FLOATS: P(()=>c.arc(0,-s*.18,s*.52,0,7));c.lineWidth=s*.38;c.stroke();c.strokeStyle=bg;c.lineWidth=s*.40;for(let i=0;i<4;i++){P(()=>c.arc(0,-s*.18,s*.52,i*1.571+.55,i*1.571+1.05));c.lineCap='butt';c.stroke();}c.lineCap='round';c.strokeStyle=fg;c.lineWidth=s*.15;P(()=>{for(let i=0;i<=24;i++){const x=-s+i*s/12;c.lineTo(x,s*.78+Math.sin(i*.9)*s*.1);}});c.stroke();break;
    case L.GHOST: P(()=>{c.moveTo(-s*.65,s*.8);c.lineTo(-s*.65,-s*.15);c.arc(0,-s*.15,s*.65,Math.PI,0);c.lineTo(s*.65,s*.8);c.lineTo(s*.33,s*.5);c.lineTo(0,s*.8);c.lineTo(-s*.33,s*.5);c.closePath();});c.fill();c.fillStyle=bg;circ(-s*.24,-s*.2,s*.13);circ(s*.24,-s*.2,s*.13);P(()=>c.ellipse(0,s*.14,s*.1,s*.15,0,0,7));c.fill();break;
    case L.ALIVE: P(()=>{c.moveTo(0,s*.55);c.bezierCurveTo(-s*1.25,-s*.2,-s*.6,-s*1.05,0,-s*.42);c.bezierCurveTo(s*.6,-s*1.05,s*1.25,-s*.2,0,s*.55);});c.fill();c.lineWidth=s*.13;for(const d of[-1,1]){P(()=>{c.moveTo(d*s*.22,s*.35);c.lineTo(d*s*.3,s*.85);c.lineTo(d*s*.55,s*.85);});c.stroke();}c.fillStyle=bg;circ(-s*.25,-s*.25,s*.1);circ(s*.25,-s*.25,s*.1);break;
    case L.HOT: P(()=>{c.moveTo(0,s*.88);c.bezierCurveTo(-s*.95,s*.8,-s*.8,-s*.05,-s*.35,-s*.4);c.bezierCurveTo(-s*.3,-s*.1,-s*.1,-s*.1,-s*.05,-s*.3);c.bezierCurveTo(0,-s*.6,-s*.1,-s*.8,s*.05,-s*1);c.bezierCurveTo(s*.4,-s*.6,s*1.05,-s*.1,s*.7,s*.5);c.bezierCurveTo(s*.55,s*.8,s*.25,s*.88,0,s*.88);});c.fill();c.fillStyle=bg;P(()=>{c.moveTo(s*.03,s*.7);c.bezierCurveTo(-s*.45,s*.6,-s*.25,s*.15,s*.05,-s*.1);c.bezierCurveTo(s*.1,s*.15,s*.5,s*.3,s*.03,s*.7);});c.fill();break;
    case L.SLIPPERY: c.save();c.rotate(-.35);P(()=>{c.moveTo(-s*.8,-s*.35);c.quadraticCurveTo(0,s*.75,s*.85,-s*.3);c.quadraticCurveTo(s*.1,s*1.45,-s*.95,-s*.1);c.closePath();});c.fill();c.stroke();c.restore();c.lineWidth=s*.12;for(const y of[-.75,-.45]){P(()=>{c.moveTo(-s*.35,s*y);c.lineTo(s*(.75+y*.3),s*y);});c.stroke();}break;
    case L.STICKY: P(()=>{c.moveTo(-s*.85,-s*.75);c.lineTo(s*.85,-s*.75);c.lineTo(s*.85,-s*.2);c.bezierCurveTo(s*.85,s*.3,s*.5,s*.3,s*.5,-s*.05);c.bezierCurveTo(s*.45,s*.1,s*.2,s*.1,s*.18,s*.2);c.lineTo(s*.18,s*.6);c.arc(0,s*.62,s*.18,0,Math.PI);c.lineTo(-s*.18,s*.1);c.bezierCurveTo(-s*.25,-s*.1,-s*.45,-s*.05,-s*.48,s*.05);c.bezierCurveTo(-s*.5,s*.4,-s*.85,s*.4,-s*.85,s*.1);c.closePath();});c.fill();break;
    case L.EXIT: circ(s*.18,-s*.72,s*.17);c.lineWidth=s*.21;P(()=>{c.moveTo(s*.05,-s*.42);c.lineTo(-s*.12,s*.12);});c.stroke();c.lineWidth=s*.15;P(()=>{c.moveTo(-s*.12,s*.12);c.lineTo(s*.22,s*.38);c.lineTo(s*.12,s*.85);c.moveTo(-s*.12,s*.12);c.lineTo(-s*.35,s*.5);c.lineTo(-s*.78,s*.5);c.moveTo(s*.02,-s*.38);c.lineTo(-s*.42,-s*.25);c.lineTo(-s*.58,s*.05);c.moveTo(s*.05,-s*.36);c.lineTo(s*.35,-s*.05);c.lineTo(s*.72,-s*.12);});c.stroke();break;
    case L.DITTO: for(const d of[-1,1]){P(()=>{c.moveTo(d*s*.38-s*.2,-s*.6);c.lineTo(d*s*.38+s*.28,-s*.6);c.lineTo(d*s*.38-s*.02,s*.55);c.lineTo(d*s*.38-s*.3,s*.55);c.closePath();});c.fill();c.stroke();}break;
    case L.CHARGE: P(()=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?s*.42:s*.98;c.lineTo(Math.cos(a)*r,Math.sin(a)*r);}c.closePath();});c.fill();c.stroke();break;
  } }
const rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
export function drawLabel(l,S=320){ const cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d'),k=S/320,I=INFO[l];c.scale(k,k);
  c.fillStyle='rgba(20,10,30,.28)';rr(c,10,15,300,300,46);c.fill(); c.fillStyle='#FFFDF6';rr(c,8,8,304,300,46);c.fill(); c.fillStyle=I.bg;rr(c,24,24,272,268,34);c.fill();
  c.save();rr(c,24,24,272,268,34);c.clip();c.fillStyle='rgba(255,255,255,.09)';for(let i=0;i<9;i++){c.save();c.translate(160,128);c.rotate(i*Math.PI*2/9);c.beginPath();c.moveTo(0,0);c.lineTo(-34,300);c.lineTo(34,300);c.fill();c.restore();}
  c.fillStyle='rgba(0,0,0,.16)';c.fillRect(24,222,272,80);c.restore();
  c.save();c.translate(160,128);drawIcon(c,l,78,I.fg,I.bg);c.restore();
  c.fillStyle=I.fg;c.textAlign='center';c.textBaseline='middle';let fs=52;do{c.font=`${fs}px "Bowlby One",Impact,sans-serif`;fs-=2;}while(c.measureText(I.en).width>246);c.fillText(I.en,160,258);
  return cv; }

/* 通关后玩家自己写的标签 */
export function drawCustom(text,S=320){ const cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d'); c.fillStyle='#FFFDF6';c.beginPath();c.roundRect(8,8,304,300,46);c.fill(); c.fillStyle='#D43B2E';c.beginPath();c.roundRect(24,24,272,72,[34,34,0,0]);c.fill(); c.fillStyle='#FFF6E0';c.textAlign='center';c.textBaseline='middle';c.font='40px "Bowlby One",Impact';c.fillText('I AM',160,62);
  c.fillStyle='#2A2440';const ch=[...text],n=ch.length>4?Math.ceil(ch.length/2):ch.length,ls=ch.length>4?[ch.slice(0,n).join(''),ch.slice(n).join('')]:[text]; let fs=120;do{c.font=`900 ${fs}px "Noto Sans SC",sans-serif`;fs-=4;}while(fs>24&&(Math.max(...ls.map(t=>c.measureText(t).width))>248||fs*ls.length*1.15>190)); ls.forEach((t,i)=>c.fillText(t,160,196+(i-(ls.length-1)/2)*fs*1.15)); return cv; }

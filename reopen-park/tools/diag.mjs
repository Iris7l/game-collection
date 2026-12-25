// 诊断：客人时间分布、心情变化来源、各设备利用率。node tools/diag.mjs 天数 [地图]
import{Sim}from'../dist/src/sim.js';const D=+process.argv[2]||20;const A={},M={},U={};let day=0,on=false;
const g0=Sim.prototype.guest,say0=Sim.prototype.say,f0=Sim.prototype.finish,d0=Sim.prototype.decide,n0=Sim.prototype.nextDay;let why=null;
Sim.prototype.say=function(g,k,...r){why=k;return say0.call(this,g,k,...r)};
Sim.prototype.guest=function(g,dt){if(!on)return g0.call(this,g,dt);const st=g.st,m=g.mood;why=null;g0.call(this,g,dt);A[st]=(A[st]||0)+dt;const d=g.mood-m,k=st+(Math.abs(d)>.002?':'+(why||'?'):':缓变');M[k]=(M[k]||0)+d};
Sim.prototype.finish=function(r,gs){const b=gs.map(g=>g.mood);f0.call(this,r,gs);if(on){gs.forEach((g,i)=>{M['坐设备']=(M['坐设备']||0)+g.mood-b[i]});const u=U[r.n]=U[r.n]||[0,0];u[0]+=gs.reduce((s,g)=>s+g.m.length,0);u[1]++}};
Sim.prototype.nextDay=function(){if(on){const s=this,G=s.report.guests/2.1;console.log('时间',Object.entries(A).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+(v/Object.values(A).reduce((a,b)=>a+b)*100).toFixed(0)+'%').join('  '));console.log('每组心情',Object.entries(M).filter(e=>Math.abs(e[1]/G)>.004).sort((a,b)=>a[1]-b[1]).map(([k,v])=>k+' '+(v/G).toFixed(3)).join('  '));for(const r of s.rides)console.log(' ',r.n,'坐',U[r.n],'容',r.def.cap,'排队位',r.qcap,'周期',(r.tr?r.tr.sim.time:r.def.dur).toFixed?.(0),'价',r.price,'强',r.int,'晕',r.nau,'好',r.exc,r.st);process.exit()}const r=n0.call(this);on=this.day>=D;return r};
process.argv[2]=String(D+2);process.argv[3]='';await import('./bot.mjs');

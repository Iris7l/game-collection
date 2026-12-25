import{park}from'./_park.mjs';
// 记录两分多钟里播了哪些人声
export default async k=>{await park(k,11);await k.p.mouse.click(500,250);await k.wait(4000);await k.ev(()=>{const A=G.audio;window.__l=[];const P=A.play.bind(A),C=A.crowd.bind(A);A.play=(n,a)=>{const b=A.last[n];P(n,a);if(/^(scream|voice)/.test(n)&&A.last[n]!=b)__l.push(A.x.currentTime.toFixed(0)+' '+n)};A.crowd=t=>{const b=A.cn;C(t);if(A.cn!=b)__l.push(t.toFixed(0)+' 底噪 '+A.lbed+' '+(A.cn-t).toFixed(0)+'s')};A.vn=0;const tr=G.sim.rides.find(r=>r.tr);if(tr){const p=tr.ds.station.p;Object.assign(G.world.cam,{tx:p[0],tz:p[2],td:50})}});
await k.wait(62000);console.log(await k.ev(()=>JSON.stringify([G.audio.x.state,Object.keys(G.audio.buf).length,G.audio.lp.crowd.g.gain.value.toFixed(2),__l])))}

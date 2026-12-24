console.log(await p.evaluate(async()=>{const o=[];const S=M.S;for(const p of['luo','smith','post','inn','clinic','bai','qi','museum','school'])S.proj[p]=1;for(const k in S.npc)S.npc[k].met=1;S.day=30;S.coin=99999;for(const i of['wood','stone','fe','au','quartz'])M.give(i,300,0,1);S.read.push('last');M.applyDay();
// 一天的行程
for(const h of[7,9.6,12,15.5,17.2,18.7,20,21.6]){S.h=h;for(let i=0;i<40;i++){step(1);}o.push(h+' '+Object.keys(G.npc).map(k=>k+':'+G.npc[k].area+(G.npc[k].path?'*':'')).join(' '))}
S.h=12;M.setArea(M.OUT,60,40,0);const w=M.doProject('light');await flush();await w;o.push('pend '+S.pend);S.h=19.6;step(.2);o.push('cine '+G.cine);for(let i=0;i<900&&(G.busy||!S.light);i++)await flush(2);o.push('light '+S.light+' busy '+G.busy+' h '+S.h+' area '+G.area.id);
// 对话事件
for(const k in S.npc){S.npc[k].p=1000;for(let e=0;e<3;e++){S.npc[k].evd=-1;S.day=k==='wen'&&e===2?50:30;const n=G.npc[k];n.path=null;n.area='out';n.script=1;M.setArea(M.OUT,18,6,0);n.a.place(18.6,W.Y(18.6,6),6,0);G.me.ty=G.me.yaw=1.5;const q=M.nearest();if(q?.npc!==k){o.push(k+' miss '+q?.label);break}const w=q.use();const okk=await flush(900,e%2);if(!okk)o.push(k+' stuck');}o.push(k+' ev '+S.npc[k].ev);G.npc[k].script=0;G.npc[k].a.place(50,0,30)}
return o.join('\n')}));

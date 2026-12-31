/* 模拟普通玩家：每隔一段时间才做一次决定，反应慢、瞄不准。node tools/human.js 次数 难度 决策间隔(帧) 瞄准误差 [主角] */
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../js/data.js','utf8')+fs.readFileSync(__dirname+'/../js/core.js','utf8');
new Function('process',src+`
const N=+process.argv[2]||30,df=+process.argv[3]||0,K=+process.argv[4]||7,ER=+process.argv[5]||.13;QDONE={};const O=JSON.parse(process.argv[6]||'{}');for(const k in O)if(k=='hp')HERO.forEach((q,i)=>q.hp=O.hp[i]);else TUNE[k]=O[k];const S=['tang','qian','lei','pao','ci','zhi','rand'];
for(let h=0;h<5;h++){let f1=0,f2=0,w=0,rm=0;const by={},tt=[];for(let n=0;n<N;n++){newRun(h,df);const sch=pick(S);let I={x:0},i=0,ax=0,q=[];while(!G.over&&!G.won&&i<150000){if(i%K==0){const b=bot(.75);q.push(b);if(q.length>2)I=q.shift();ax=rnd(-ER,ER)}const tg=target();const J={...I,fire:1,aim:tg?ang({x:G.p.x,y:G.p.y-12},tg)+ax:null};if(i%K){J.jump=0;J.dash=0;J.down=0}step(1/60,J);i++;if(G.pend.length){botPick(sch);mkDoors()}if(G.doors.length&&!G.pend.length)botDoor(sch)}
 if(G.fl>0||G.won)f1++;if(G.fl>1||G.won)f2++;if(G.won)w++;else{const k=(G.fl+1)+'-'+G.rm+G.lastBy;by[k]=(by[k]||0)+1}tt.push(G.t/60)}
 console.log(HERO[h].n,'过第一层',Math.round(f1/N*100)+'%','过第二层',Math.round(f2/N*100)+'%','通关',Math.round(w/N*100)+'%','平均分钟',(tt.reduce((a,b)=>a+b)/N).toFixed(1),Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,+process.argv[7]||0).map(x=>x.join(':')).join(' '))}
`)(process);

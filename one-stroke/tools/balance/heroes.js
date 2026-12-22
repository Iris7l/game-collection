const L=require('./lib.js')();const a=+process.argv[2],b=+process.argv[3],N=+process.argv[4];
for(let h=a;h<=b;h++){let w=0,d=[];for(let r=0;r<N;r++){L.newGame(h,0,false);const G=L.G;let m;for(let i=0;i<60*900&&!G.over;i++){if(i%4==0)m=L.bot2();L.step(1/60,m);if(G.pend.some(p=>p.k=='win'))break;L.botPend()}G.won?w++:d.push(G.t|0)}console.log('角色',h,'胜',w+'/'+N,d.sort((x,y)=>x-y).join(','))}

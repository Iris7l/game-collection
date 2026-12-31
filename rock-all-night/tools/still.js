/* 站着不动测试：node tools/still.js 次数 难度 [idle|hold]  每个主角：第一间房、各层中间的房、三个头目 */
const fs=require('fs');const src=fs.readFileSync(__dirname+'/../js/data.js','utf8')+fs.readFileSync(__dirname+'/../js/core.js','utf8');
new Function('process',src+`
const N=+process.argv[2]||30,df=+process.argv[3]||0,mode=process.argv[4]||'hold';QDONE={};
const CASES=[['首间',0,1,0],['一层第4间',0,4,3],['一层头目',0,6,5],['二层第3间',1,3,8],['二层头目',1,6,11],['三层第3间',2,3,14],['三层头目',2,6,16]];
for(let h=0;h<5;h++){const o=[];for(const[n,fl,rm,items]of CASES){let win=0;for(let q=0;q<N;q++){newRun(h,df);for(let i=0;i<items;i++)addItem(rollItems('any',1,0)[0]);G.fl=fl;G.rm=rm-1;G.hp=G.s.hp;enter({k:'item',s:'any'});let i=0;while(!G.over&&G.st8=='fight'&&i++<60*180)step(1/60,{x:0,fire:mode=='idle'?0:1,aim:null});if(!G.over&&G.st8!='fight')win++}o.push(n+' '+win+'/'+N)}console.log(HERO[h].n,o.join('  '))}
`)(process);

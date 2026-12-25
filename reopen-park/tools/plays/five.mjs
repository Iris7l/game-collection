// 最后一项目标完成、升到五星以后，左上角的目标栏
export default async k=>{await k.click('text=新的园区');await k.wait(800);await k.click('.panel .btn.pri');await k.wait(500);await k.click('.letter .btn');await k.wait(2500);
const st=l=>k.ev(l=>{const e=document.querySelector('#goals');return l+' 星'+G.sim.star+' hidden='+e.hidden+' 显示='+getComputedStyle(e).display+' '+e.innerText.replace(/\n/g,' ')},l).then(q=>console.log(q.slice(0,300)));
await k.ev(()=>{const s=G.sim;s.star=4;s.oldDone=['plane','oldcar','rocket'];s.letters=[0,1,2,3,4,5,6,7,8,9,10,11];const o=s.stat.bind(s);s.stat=()=>({...o(),dayGuests:1300,rep:900})});await k.wait(1200);await st('差一台');await k.shot('差一台');
await k.ev(()=>{G.sim.oldDone.push('oldwheel')});await k.wait(2500);await st('全部修好');await k.shot('信');for(let i=0;i<4;i++){const b=k.p.locator('.letter .btn,.panel .btn.pri');if(await b.count())await b.first().click();await k.wait(500)}await st('收信以后');await k.shot('五星')}

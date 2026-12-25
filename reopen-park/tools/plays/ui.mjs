import{park}from'./_park.mjs';
export default async k=>{await park(k);const P=async(f,l)=>{await k.ev(f);await k.wait(700);await k.shot(l);await k.ev(()=>{G.ui.closeModal();G.ui.closeSide();G.ui.closeDrawer()})};
await P(()=>G.ui.inspect({t:'ride',o:G.sim.rides.find(r=>r.tr)}),'过山车面板');await P(()=>G.ui.inspect({t:'guest',o:G.sim.guests.find(g=>g.st=='go')}),'客人面板');
for(let i=0;i<9;i++)await k.ev(i=>{const s=G.sim;s.hist.push({...(s.hist[0]||{}),day:i+1,guests:200+i*60+i%3*40,net:(i==3?-2400:3000+i*2500),ticket:2400+i*700,ride:5000+i*900,shop:4000+i*800,stock:1200,wage:900,up:1800,build:i%4*3000,other:0,mood:60+i,rep:400+i*30,clean:90,top:[]})},i);
await P(()=>G.ui.finance(),'经营');await P(()=>G.ui.research(),'研究');await P(()=>G.ui.trips(),'寻访');await P(()=>G.ui.letters(),'来信');await P(()=>G.ui.views(),'视图');await P(()=>G.ui.settings(),'设置')}

import{park}from'./_park.mjs';
// 建造工具：铺路、造景、地形、撤销、拆除、轨道编辑
export default async k=>{await k.click('text=自由建造');await k.wait(500);await k.click('.panel .btn.pri');await k.wait(500);await k.ev(()=>{G.sim.min=13*60});await k.cam({x:176,z:236,d:80,yaw:0,pitch:.85});await k.wait(900);const st=l=>k.ev(l=>l+' '+JSON.stringify({路:G.sim.paths.length,景:G.sim.scen.length,钱:Math.round(G.sim.cash),设备:G.sim.rides.length,轨:G.tools.B?.pieces?.length}),l).then(console.log);
const drag=async(a,b)=>{const p=await k.at(...a),q=await k.at(...b);await k.p.mouse.move(...p);await k.p.mouse.down();for(let i=1;i<=6;i++)await k.p.mouse.move(p[0]+(q[0]-p[0])*i/6,p[1]+(q[1]-p[1])*i/6);return async()=>{await k.p.mouse.up();await k.wait(300)}};
await st('起始');await k.click('#bar [data-id=path]');await k.wait(300);let up=await drag([41,62],[50,58]);await k.wait(500);await k.shot('拉路');await up();await st('铺路后');await k.p.keyboard.press('Control+z');await k.wait(200);await st('撤销后');up=await drag([41,62],[50,62]);await up();
await k.click('#bar [data-id=scen]');await k.wait(1500);await k.shot('造景抽屉');await k.click('.item >> nth=6');for(const c of[[44,60],[47,60],[50,60]]){const p=await k.at(...c);await k.p.mouse.move(...p);await k.p.mouse.down();await k.p.mouse.up();await k.wait(150)}await st('造景后');await k.p.keyboard.press('Escape');
await k.click('#bar [data-id=land]');await k.wait(500);await k.shot('地形');await k.p.keyboard.press('Escape');await k.p.keyboard.press('Escape');
await k.click('#bar [data-id=track]');await k.wait(3500);await k.shot('轨道抽屉');await k.ev(()=>G.ui.closeDrawer());
await k.click('#bar [data-id=del]');let p=await k.at(47,60);await k.p.mouse.move(...p);await k.p.mouse.down();await k.p.mouse.up();await k.wait(300);await st('拆除后');await k.p.keyboard.press('Escape')}

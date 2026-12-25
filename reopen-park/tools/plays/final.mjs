import{park}from'./_park.mjs';
export default async k=>{await k.shot('标题');await park(k,15.5);await k.ev(()=>{G.world.quality('mid')});await k.cam({x:176,z:200,d:80,yaw:.35,pitch:.5});await k.wait(1500);await k.shot('经营');await k.ev(()=>{G.hideUI(true);G.photo?.remove();G.sim.min=19.6*60;G.sim.fwT=30});await k.cam({x:176,z:216,d:62,yaw:-.3,pitch:.3});await k.wait(4500);await k.shot('夜晚')}

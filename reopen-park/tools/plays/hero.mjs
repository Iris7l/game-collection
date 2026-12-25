import{park}from'./_park.mjs';
export default async k=>{await park(k,15.5);await k.ev(()=>G.hideUI(true));await k.ev(()=>{G.photo?.remove();G.world.quality('high')});await k.cam({x:172,z:186,d:118,yaw:.55,pitch:.42});await k.wait(2500);await k.shot('白天');await k.ev(()=>{G.sim.min=19.7*60;G.sim.fwT=30});await k.cam({x:160,z:200,d:125,yaw:-.5,pitch:.3});await k.wait(5000);await k.shot('夜晚')}

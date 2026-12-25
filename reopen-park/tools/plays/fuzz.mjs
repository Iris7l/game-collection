// 随机站台、随机轨道件：每一步站台和轨道都要在、都要在画面里
export default async k=>{await k.click('text=自由建造');await k.wait(400);await k.click('.panel .btn.pri');await k.wait(1500);
const r=await k.ev(async()=>{const s=G.sim,t=G.tools,R=Math.random,I=n=>R()*n|0,ty=['mine','wood','steel','flume'],P=['s','s','s','l','r','u','d','v','lw','rw','sl','hump','loop','corkl','corkr'];for(let i=0;i<5;i++)s.sculpt(48,50,5,'up',1);
const near=(x,z)=>{for(let i=-5;i<9;i++)for(let j=-5;j<11;j++)if(s.kind[(z+j)*80+x+i])return 1;return 0};
const out={站台:0,步数:0,碰到障碍:0,消失:0,出画面:0,报错:[],原因:{}};const t0=performance.now();let tries=0;const v=G.world.C.position.clone();
while(performance.now()-t0<45000&&tries++<4000){const x=8+I(62),z=8+I(62),rot=I(4),type=ty[I(4)];if(R()<.7&&!near(x,z))continue;t.set({t:'station',type,name:type,pieces:[]});t.rot=rot;const ca=t.cellAt;t.cellAt=()=>({x,z,g:{x:x*4+2,y:0,z:z*4+2}});try{t.move(300,300)}catch(e){out.报错.push('move '+e.message)}t.cellAt=ca;const a=t.at;if(!a?.ds||a.err){t.set(null);continue}
out.站台++;try{t.openBuilder();for(let n=0;n<9;n++){const c=n<3&&R()<.6?'s':P[I(P.length)];if(R()<.12){t.B.heat=['','v','g'][I(3)]}R()<.1?t.pieceUndo():t.piece(c);out.步数++;const e=t.B.chk;if(e.bad.size){out.碰到障碍++;out.原因[e.err]=(out.原因[e.err]||0)+1}let m=0;t.gh.traverse(o=>{if(o.isMesh&&o.visible)m++});if(m<8||!t.gh.visible||!t.gh.parent)out.消失++;
const C=G.world.cam;Object.assign(C,{x:C.tx,z:C.tz,d:C.td,yaw:C.tyaw,pitch:C.tpitch,y:Math.max(-1,s.hAt(C.tx,C.tz))});G.world.updCam(0);G.world.C.updateMatrixWorld();v.set(...t.B.ds.station.p).project(G.world.C);if(Math.abs(v.x)>1||Math.abs(v.y)>1||v.z>1)out.出画面++}}catch(e){out.报错.push(e.message)}if(t.B)t.closeBuilder();s.drafts=[]}
return out});r.报错=[...new Set(r.报错)];console.log(JSON.stringify(r,null,1));
// 回到真实操作：贴着小路放站台，点两下直轨
}

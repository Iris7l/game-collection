// 公共：快速开局 + 手动步进
await p.evaluate(()=>{window.__hold=1;UI.fast=1;titleOff();document.querySelector('#title').hidden=true;G.test=1;G.tf=.02;
window.step=(t,dt=.05)=>{for(let i=0;i<t/dt;i++)M.tick(dt)};
window.nx=()=>new Promise(r=>setTimeout(r,15));
window.go2=async(n,f)=>{for(let i=0;i<n;i++){step(.3);await nx();if(f&&f())return true}return !f};
window.flush=async(n=400,pick=0)=>{for(let i=0;i<n;i++){step(.1);if(UI.onNav){[...document.querySelectorAll('#ch button')][pick]?.click();await nx();continue}if(UI.onKeyAct){UI.onKeyAct();await nx();continue}if(UI.onAct){UI.onAct();await nx();continue}if(!G.busy&&!UI.modal)return true;await nx()}return false};
window.actAt=async(x,z,sel)=>{if(sel!==undefined)UI.select(sel);G.lock=0;const me=G.me;me.place(x,W.Y(x,z+1.1),z+1.1);me.ty=me.yaw=Math.PI;G.aim=[x,z];M.act();await new Promise(r=>setTimeout(r,520));step(1.5)};
window.selId=id=>{const i=M.S.inv.findIndex(s=>s&&s.id===id);if(i<0)return -1;if(i>9){[M.S.inv[9],M.S.inv[i]]=[M.S.inv[i],M.S.inv[9]];return 9}return i};
M.begin(M.fresh('小满','pf',0,'dog'),true);M.S.mail=[];M.S.read=['open'];});

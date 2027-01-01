// 声音：点击之后才会启动
let ctx,master,mus,sfx,cur=null,curN='',crowd=null;const buf=new Map();
export const vol={m:.55,s:.9,v:.9};
const VO={ringout:1,table:1,double:1,fin:1,start:1,win:1,multi:1,boss:1};let lastVO=0,want='';
const get=async n=>{if(!buf.has(n))buf.set(n,fetch(`a/s/${n}.mp3`).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(b=>ctx.decodeAudioData(b)).catch(()=>null));return buf.get(n)};
export function init(){if(ctx){ctx.state==='suspended'&&ctx.resume();return}try{ctx=new(window.AudioContext||window.webkitAudioContext)()}catch{return}master=ctx.createDynamicsCompressor();master.connect(ctx.destination);mus=ctx.createGain();sfx=ctx.createGain();mus.connect(master);sfx.connect(master);apply();
  for(const n of['punch','slam','whoosh','boing','table','boom','zap','click','ooh','cheer','bell','hit2','slap'])get(n);if(want){const w=want;want='';music(w)}}
export function apply(){if(!ctx)return;mus.gain.value=vol.m*.55;sfx.gain.value=vol.s*.8}
export async function play(n,o={}){if(!ctx||vol.s<=0)return;const b=await get(n);if(!b)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.j??.12));g.gain.value=o.v??1;s.connect(g).connect(sfx);s.start(ctx.currentTime+(o.d||0))}
export async function vo(n){if(!ctx||vol.v<=0||!VO[n])return;const t=ctx.currentTime;if(t-lastVO<2.4)return;lastVO=t;const b=await get('vo_'+n);if(!b)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=vol.v*1.05;s.connect(g).connect(master);s.start();mus.gain.setTargetAtTime(vol.m*.2,t,.08);mus.gain.setTargetAtTime(vol.m*.55,t+b.duration*.8,.5)}
export async function music(n){want=n;if(!ctx||curN===n)return;curN=n;const b=await get(n);if(curN!==n||!b)return;const t=ctx.currentTime;if(cur){const c=cur;c.g.gain.setTargetAtTime(0,t,.4);setTimeout(()=>{try{c.s.stop()}catch{}},2200)}const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=0;g.gain.setTargetAtTime(1,t+.1,.5);s.connect(g).connect(mus);s.start();cur={s,g}}
export async function ambience(on){if(!ctx)return;if(!on){if(crowd){crowd.g.gain.setTargetAtTime(0,ctx.currentTime,.4);const c=crowd;crowd=null;setTimeout(()=>{try{c.s.stop()}catch{}},2000)}return}if(crowd)return;const b=await get('crowd');if(!b||crowd)return;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.loop=true;g.gain.value=.35;s.connect(g).connect(sfx);s.start();crowd={s,g}}
export function heat(h){if(crowd)crowd.g.gain.setTargetAtTime(.25+h*.06,ctx.currentTime,.5)}
document.addEventListener('visibilitychange',()=>{if(!ctx)return;document.hidden?ctx.suspend():ctx.resume()});

// 音效与音乐：文件播放，缺的几个用合成
let C,mg,sg,cur,want;const B={};export const vol=(s,m)=>{if(C){sg.gain.value=s;mg.gain.value=m*.62}V={s,m}};let V={s:.8,m:.5};
const N=['whistle','pick','drop','coin','merge','bonk','punch','splat','zap','fire','heal','shield','crit','boom','roll','bell'];
export function init(){if(C){C.state!='running'&&C.resume();return}C=new(window.AudioContext||window.webkitAudioContext)();const l=C.createDynamicsCompressor();l.threshold.value=-10;l.ratio.value=6;l.connect(C.destination);mg=C.createGain();sg=C.createGain();mg.connect(l);sg.connect(l);vol(V.s,V.m);for(const n of N)get(n);if(want)music(want)}
const get=n=>B[n]||=fetch('a/'+n+'.mp3').then(r=>r.arrayBuffer()).then(a=>C.decodeAudioData(a)).catch(()=>null);
const last={};export async function play(n,o={}){if(!C||C.state!='running')return;const t=C.currentTime;if(last[n]&&t-last[n]<(o.gap??.045))return;last[n]=t;const b=await get(n);if(!b)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.playbackRate.value=(o.r||1)*(1+(Math.random()-.5)*(o.v??.12));g.gain.value=o.g??.7;s.connect(g).connect(sg);s.start()}
// 音乐首尾交叉淡化循环
export async function music(n){want=n;if(!C||cur?.n==n)return;const t=C.currentTime;if(cur){const c=cur;c.dead=1;c.g.gain.cancelScheduledValues(t);c.g.gain.setTargetAtTime(0,t,.35);setTimeout(()=>c.s.forEach(s=>{try{s.stop()}catch{}}),1800)}const g=C.createGain();g.gain.value=0;g.gain.setTargetAtTime(1,t,.4);g.connect(mg);const me=cur={n,g,s:[]};const b=await get(n);if(!b||me.dead)return;const X=1.6;
 const go=at=>{if(me.dead)return;const s=C.createBufferSource(),q=C.createGain();s.buffer=b;q.gain.setValueAtTime(me.s.length?0:1,at);if(me.s.length)q.gain.linearRampToValueAtTime(1,at+X);q.gain.setValueAtTime(1,at+b.duration-X);q.gain.linearRampToValueAtTime(0,at+b.duration);s.connect(q).connect(g);s.start(at);me.s.push(s);setTimeout(()=>go(at+b.duration-X),(at+b.duration-X-C.currentTime-1)*1000)};go(C.currentTime+.05)}
let am;export async function amb(){if(!C||am)return;am=1;const b=await get('amb');if(!b)return;const s=C.createBufferSource(),g=C.createGain();s.buffer=b;s.loop=true;g.gain.value=.16;s.connect(g).connect(sg);s.start()}
const tone=(f,t,d,ty='triangle',g=.18,to)=>{const o=C.createOscillator(),e=C.createGain(),n=C.currentTime+t;o.type=ty;o.frequency.setValueAtTime(f,n);if(to)o.frequency.exponentialRampToValueAtTime(to,n+d);e.gain.setValueAtTime(0,n);e.gain.linearRampToValueAtTime(g,n+.008);e.gain.exponentialRampToValueAtTime(.0008,n+d);o.connect(e).connect(sg);o.start(n);o.stop(n+d+.02)};
export const syn=n=>{if(!C||C.state!='running')return;if(n=='click'){tone(1500,0,.05,'square',.05,900);tone(320,.004,.06,'sine',.14)}
 if(n=='rot'){tone(520,0,.07,'triangle',.12,700)}if(n=='no'){tone(200,0,.12,'square',.06,150);tone(150,.1,.14,'square',.06,110)}
 if(n=='stamp'){tone(130,0,.14,'sine',.5,55);tone(900,0,.03,'square',.06)}if(n=='star'){[880,1175,1568].forEach((f,i)=>tone(f,i*.06,.3,'sine',.12))}
 if(n=='ring'){for(let i=0;i<7;i++){tone(2100,i*.045,.06,'sine',.07);tone(2670,i*.045,.05,'sine',.05)}}if(n=='quack'){tone(620,0,.09,'sawtooth',.07,380);tone(540,.1,.1,'sawtooth',.06,330)}
 if(n=='tick'){tone(1100,0,.03,'square',.03)}
 if(n=='win'){[[523,0],[659,.12],[784,.24],[1047,.36],[784,.52],[1047,.64]].forEach(([f,t],i)=>{tone(f,t,i==5?.9:.22,'triangle',.2);tone(f/2,t,i==5?.9:.2,'sawtooth',.05)})}
 if(n=='lose'){[[392,0],[370,.22],[349,.44],[262,.66]].forEach(([f,t],i)=>{tone(f,t,i==3?.9:.24,'sawtooth',.07,i==3?240:f*.98);tone(f/2,t,i==3?.9:.24,'triangle',.14)})}};

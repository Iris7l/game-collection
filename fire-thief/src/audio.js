// 声音全部由代码合成
let C,M,SF,MU,RV,NB;export const S={sfx:.8,mus:.55};const now=()=>C.currentTime,rnd=(a,b)=>a+Math.random()*(b-a);
export function init(){if(C){C.resume();return}C=new(window.AudioContext||window.webkitAudioContext)();M=C.createDynamicsCompressor();M.threshold.value=-12;M.ratio.value=5;M.attack.value=.003;M.release.value=.14;M.connect(C.destination);SF=C.createGain();SF.gain.value=S.sfx;SF.connect(M);MU=C.createGain();MU.gain.value=S.mus;MU.connect(M);NB=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const n=NB.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1;const L=C.sampleRate*1.8|0,ir=C.createBuffer(2,L,C.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let l=0;for(let i=0;i<L;i++){const t=i/L;l+=((Math.random()*2-1)-l)*(.6-.45*t);d[i]=l*Math.pow(1-t,2.8)}}RV=C.createConvolver();RV.buffer=ir;const g=C.createGain();g.gain.value=.5;RV.connect(g).connect(M);setInterval(seq,60)}
export const vol=(a,b)=>{S.sfx=a;S.mus=b;if(C){SF.gain.setTargetAtTime(a,now(),.05);MU.gain.setTargetAtTime(b,now(),.1)}};
const G=(v,to)=>{const g=C.createGain();g.gain.value=v;(Array.isArray(to)?to:[to]).forEach(x=>g.connect(x));return g},E=(g,t,a,p,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
const F=(ty,f,q,to)=>{const b=C.createBiquadFilter();b.type=ty;b.frequency.value=f;b.Q.value=q;b.connect(to);return b},N=(to,t,d)=>{const s=C.createBufferSource();s.buffer=NB;s.loop=true;s.connect(to);s.start(t,Math.random()*1.5);s.stop(t+d)},O=(ty,f,to,t,d,f2)=>{const o=C.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);o.connect(to);o.start(t);o.stop(t+d+.05)};
const last={},thr=(k,s)=>{if(!C)return true;const t=now();if(last[k]>t-s)return true;last[k]=t;return false};
const wet=(v,w=.2)=>G(v,[SF,G(w,RV)]);
const nz=(v,ty,f,q,a,d,f2,w)=>{const t=now(),o=wet(1,w),g=G(0,o);E(g,t,a,v,d);const b=F(ty,f,q,g);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+a+d);N(b,t,a+d+.05)},tn=(v,ty,f,a,d,f2,w,dl=0)=>{const t=now()+dl,g=G(0,wet(1,w));E(g,t,a,v,d);O(ty,f,g,t,a+d,f2)};
let stN=0,stT=0;
export const sfx={
 swing(big){if(thr('sw',.03))return;nz(big?.34:.22,'bandpass',big?700:1300,1.1,.02,big?.2:.12,big?2400:3600,.08);if(big)tn(.16,'sine',150,.01,.16,70)},
 hit(big,crit){if(thr('hit',.028))return;nz(big?.6:.4,'bandpass',big?900:1700,.9,.001,big?.12:.07,400,.12);tn(big?.55:.32,'sine',big?170:230,.001,big?.18:.1,55);if(crit){tn(.16,'triangle',1760,.001,.2,1720,.4);tn(.12,'triangle',2640,.001,.16,2600,.4)}},
 fire(k,hot){if(thr('fi',.03))return;if(k=='rail'){nz(.6,'bandpass',2600,.7,.001,.35,300,.5);tn(.5,'sawtooth',880,.001,.3,70,.4)}else if(k=='shot'){nz(.75,'lowpass',2600,.6,.001,.22,300,.35);tn(.5,'sine',140,.001,.2,45)}else if(k=='bomb'){tn(.4,'sine',210,.01,.2,90);nz(.25,'bandpass',600,1,.01,.2)}else if(k=='magnet'){tn(.6,'sine',190,.03,.6,60,.6);tn(.2,'sawtooth',90,.05,.5,200,.5)}else if(k=='flame'){nz(.2,'bandpass',700,.7,.01,.12,1300,.2)}else if(k=='boom'){nz(.3,'bandpass',1600,2,.02,.22,3600,.3);tn(.2,'triangle',520,.01,.18,880,.3)}else if(k=='orbit'){tn(.2,'sine',980,.005,.25,1240,.6);tn(.1,'sine',1960,.005,.2,null,.6)}else if(k=='gift'){nz(.45,'bandpass',1500,.7,.001,.14,3000,.4);tn(.25,'triangle',660,.002,.25,1320,.5)}else if(k=='dice'){tn(.2,'square',900,.001,.03);tn(.2,'square',1250,.001,.03,null,.2,.05);nz(.4,'bandpass',1300,.8,.001,.1,400,.2)}else if(k=='mine'){tn(.35,'sine',320,.002,.14,160,.3);tn(.1,'square',1100,.001,.04,null,.3,.08)}else{nz(k=='smg'?.24:.38,'bandpass',2100,.8,.001,.07,500,.2);tn(k=='smg'?.16:.28,'square',hot?620:480,.001,.07,120)}},
 efire(){if(thr('ef',.05))return;nz(.16,'bandpass',900,1.4,.004,.12,300,.2);tn(.1,'triangle',300,.004,.14,140,.3)},
 steal(){const t=C?now():0;if(!C)return;if(t-stT>.6)stN=0;stT=t;stN=Math.min(14,stN+1);const sc=[0,3,5,7,10,12,15,17,19,22,24,27,29,31,34],f=440*2**(sc[stN]/12);tn(.17,'triangle',f,.002,.3,f*.995,.5);tn(.08,'sine',f*2,.002,.22,f*2,.5)},
 dash(){nz(.32,'bandpass',500,.9,.02,.18,2600,.15);tn(.12,'sine',300,.01,.14,620)},
 hurt(){nz(.6,'lowpass',1300,.8,.001,.2,200,.3);tn(.6,'sawtooth',190,.001,.26,58,.3);tn(.3,'sine',70,.001,.4,34)},
 boom(){if(thr('bo',.05))return;nz(.85,'lowpass',1900,.6,.002,.5,90,.5);tn(.8,'sine',120,.002,.45,30)},
 bolt(){if(thr('bt',.05))return;nz(.5,'highpass',1800,.7,.001,.16,5200,.4);tn(.2,'sawtooth',1500,.001,.12,160,.4)},
 ice(){if(thr('ic',.06))return;for(let i=0;i<4;i++)tn(.09,'sine',rnd(1800,4200),.001,.25,null,.5,i*.025)},
 quake(){tn(.95,'sine',95,.002,.6,26,.3);nz(.6,'lowpass',700,.7,.002,.5,80,.5)},
 die(){if(thr('di',.05))return;nz(.35,'bandpass',800,.8,.01,.4,180,.4);tn(.2,'triangle',300,.005,.35,70,.4)},
 block(){if(thr('bk',.05))return;for(const f of[820,1370,2210])tn(.16,'square',f,.001,.12,f*.98,.4)},
 brk(){if(thr('br',.04))return;nz(.4,'highpass',1500,.8,.001,.16,3200,.3);nz(.3,'bandpass',500,1,.001,.12)},
 coin(){if(thr('co',.04))return;tn(.09,'square',1480,.001,.06);tn(.09,'square',1975,.001,.16,null,.2,.05)},pick(){if(thr('pk',.03))return;tn(.08,'sine',990,.002,.09,1320)},
 heal(){[523,659,784].forEach((f,i)=>tn(.14,'triangle',f,.01,.4,null,.5,i*.07))},
 boon(){[392,523,587,784,1047].forEach((f,i)=>{tn(.15,'triangle',f,.01,.9,null,.8,i*.07);tn(.05,'sine',f*2,.01,.7,null,.8,i*.07)})},
 clear(){[196,294,392,587].forEach((f,i)=>tn(.17,'triangle',f,.01,.8,null,.7,i*.09))},
 door(){nz(.35,'lowpass',500,.8,.1,.7,140,.5);tn(.3,'sine',72,.05,.6,48,.3)},ui(){tn(.09,'triangle',660,.002,.07,880)},dry(){tn(.09,'square',150,.001,.05,110)},
 ult(){nz(.9,'lowpass',400,.6,.18,1.1,4800,.8);tn(.7,'sawtooth',80,.02,1,240,.6);tn(.8,'sine',130,.2,.9,32,.4)},
 warn(){if(thr('wa',.1))return;tn(.06,'sine',280,.05,.3,360,.4)},vanish(){nz(.22,'bandpass',2400,1.6,.05,.2,500,.4)},
 phase(){tn(.6,'sawtooth',55,.05,1.6,41,.6);nz(.5,'bandpass',500,.8,.1,1.3,1600,.8);tn(.3,'sawtooth',220,.05,1.3,146,.7)},
 dead(){[293,261,220,146].forEach((f,i)=>tn(.22,'triangle',f,.02,1.3,f*.98,.9,i*.26))},gate(){tn(.5,'sine',60,.02,.8,38,.5)}};
// ---------- 音乐：十六分音符的步进器，按战斗强度叠层 ----------
export const mus={on:0,lv:0,reg:0,boss:0};let nx=0,sp=0,bar=0;const SC=[[0,2,3,5,7,8,10],[0,1,4,5,7,8,10],[0,2,3,6,7,8,11]],RT=[45,43,41];let lvS=0;
const nt=(i)=>{const s=SC[mus.reg];return RT[mus.reg]+s[((i%7)+7)%7]+12*Math.floor(i/7)},hz=m=>440*2**((m-69)/12);
const PR=[[0,0,5,4],[0,3,0,1],[0,5,3,4]];const RIFF=[[0,-1,7,-1,4,-1,7,9,-1,7,-1,4,2,-1,4,-1],[0,0,-1,7,-1,8,7,-1,4,-1,5,4,-1,1,0,-1],[0,-1,4,-1,9,-1,8,-1,7,-1,-1,4,-1,6,7,-1]];
const pl=(t,f,v,d=.4,b=2600)=>{const g=G(0,[MU,G(.3,RV)]);E(g,t,.003,v,d);const l=F('lowpass',b,2.5,g);l.frequency.exponentialRampToValueAtTime(420,t+d);O('sawtooth',f,l,t,d);O('triangle',f*2.003,G(.4,l),t,d)};
function seq(){if(!C||!mus.on||C.state!='running')return;const t0=now();if(nx<t0-.3)nx=t0+.05;const bpm=[112,122,118][mus.reg]+(mus.boss?14:0),st=60/bpm/4;while(nx<t0+.16){const s=sp%16,ch=PR[mus.reg][bar%4],t=nx;lvS+=(mus.lv-lvS)*.09;const L=lvS;
  const kick=()=>{const g=G(0,MU);E(g,t,.001,.85*Math.min(1,.35+L),.22);O('sine',125,g,t,.24,42)},tom=(f,v)=>{const g=G(0,[MU,G(.25,RV)]);E(g,t,.001,v,.2);O('sine',f,g,t,.22,f*.55);const n=G(0,MU);E(n,t,.001,v*.25,.04);N(F('bandpass',900,1,n),t,.06)},hat=(v,d=.03)=>{const g=G(0,MU);E(g,t,.001,v,d);N(F('highpass',7000,.8,g),t,d+.03)},sn=v=>{const g=G(0,[MU,G(.3,RV)]);E(g,t,.001,v,.13);N(F('bandpass',1900,.7,g),t,.17)};
  if(s==0||(s==10&&L>.4)||(s==6&&mus.boss))kick();if(L>.3){if(s==4||s==12)sn(.24*L);if(s%2==0)hat(.05*L+(s%4==2?.05:0));if([3,7,11,14].includes(s)&&(bar%2||mus.boss))tom([150,190,130,100][[3,7,11,14].indexOf(s)],.3*L)}
  // 低音
  if([0,3,6,8,11,14].includes(s)&&(L>.2||s==0)){const g=G(0,MU);E(g,t,.004,.34*(.4+.6*L),st*2.2);const f=F('lowpass',260+500*L,3,g);O('sawtooth',hz(nt(ch)-12+(s==14?7:0)),f,t,st*2.4);O('sine',hz(nt(ch)-12),G(.9,g),t,st*2.4)}
  // 拨弦
  const r=RIFF[mus.reg][(s+(bar%4==3?3:0))%16];if(r>=0&&(L>.15||s%4==0))pl(t,hz(nt(ch+r)+12),.075+.07*L,.34,1600+2200*L);
  // 垫音
  if(s==0){for(const k of[0,2,4]){const g=G(0,[MU,G(.7,RV)]);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.032,t+st*6);g.gain.linearRampToValueAtTime(.0001,t+st*17);const l=F('lowpass',700+700*L,.7,g);O('sawtooth',hz(nt(ch+k)+12)*1.003,l,t,st*17);O('sawtooth',hz(nt(ch+k)+12)*.997,l,t,st*17)}}
  if(mus.boss&&(s==0||s==8)&&bar%2==0){const g=G(0,[MU,G(.8,RV)]);E(g,t,.05,.07,st*7);const l=F('lowpass',1500,1,g);for(const k of[7,9,11])O('sawtooth',hz(nt(ch+k)+(s?0:0)),l,t,st*7)}
  nx+=st;if(++sp%16==0)bar++}}

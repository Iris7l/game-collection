import {S,V3,clamp,lerp,rnd,pick,Q} from './core.js';
let C,out,master,sfx,mus,vox,verb,verbIn,lim,AS={},ready=false;export const vol={m:.9,s:1,u:.7,v:1};
const L=new V3();let lr=null;
export const A={
  get ok(){return !!C},ctx(){return C},
  async init(man){ // called from a user gesture
    if(C)return;C=new (window.AudioContext||window.webkitAudioContext)();await C.resume?.().catch(()=>{});
    lim=C.createDynamicsCompressor();lim.threshold.value=-9;lim.ratio.value=8;lim.attack.value=.003;lim.connect(C.destination);master=C.createGain();master.connect(lim);
    sfx=C.createGain();mus=C.createGain();vox=C.createGain();for(const g of[sfx,mus,vox])g.connect(master);
    verb=C.createConvolver();verbIn=C.createGain();verbIn.gain.value=.5;verbIn.connect(verb);verb.connect(sfx);this.room(1.6);this.setVol();ready=true},
  room(len){if(!C||this._rl==len)return;this._rl=len;const n=C.sampleRate*len|0,b=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/n;const w=(Math.random()*2-1)*Math.pow(1-t,2.6);l=lerp(w,l,.35+t*.5);d[i]=l*(i<n*.02?i/(n*.02):1)}}verb.buffer=b},
  setVol(){if(!C)return;master.gain.value=vol.m;sfx.gain.value=vol.s;mus.gain.value=vol.u;vox.gain.value=vol.v},
  man:null,
  async load(n){if(AS[n])return AS[n];return AS[n]=(async()=>{try{const r=await fetch('s/'+n+'.mp3');if(!r.ok)throw r.status;return await C.decodeAudioData(await r.arrayBuffer())}catch(e){console.warn('snd',n,e);return null}})()},
  async preload(list){let i=0;const w=async()=>{while(i<list.length)await this.load(list[i++])};await Promise.all(Array.from({length:8},w))},
  names(n){const k=this.man?.[n];return k?(k>1?n+'_'+(Math.random()*k|0):n+'_0'):n},
  // opts: pos V3, vol, rate, loop, occ (0..1 muffling), bus, ref, wet
  play(n,o={}){if(!ready)return null;const h={stop(t=.15){h.dead=1;if(h.g){h.g.gain.cancelScheduledValues(C.currentTime);h.g.gain.setTargetAtTime(0,C.currentTime,t/3);setTimeout(()=>{try{h.src.stop()}catch{}},t*1000+60)}},set(v,t=.2){h.v=v;h.g?.gain.setTargetAtTime(v,C.currentTime,t)},move(p){if(h.pan){h.pan.positionX.value=p.x;h.pan.positionY.value=p.y;h.pan.positionZ.value=p.z}},occ(x){h.f?.frequency.setTargetAtTime(lerp(18000,480,x),C.currentTime,.12)},rate(r){if(h.src)h.src.playbackRate.setTargetAtTime(r,C.currentTime,.1)}};
    if(o.pos&&!o.loop&&S.cam&&o.pos.distanceTo(L)>(o.far||34))return h;
    this.load(this.names(n)).then(b=>{if(!b||h.dead)return;const s=h.src=C.createBufferSource();s.buffer=b;s.loop=!!o.loop;s.playbackRate.value=(o.rate||1)*(o.loop||o.bus=='vox'||o.bus=='mus'?1:rnd(.94,1.06));const g=h.g=C.createGain();g.gain.value=o.fade?0:(h.v??o.vol??1);if(o.fade)g.gain.setTargetAtTime(h.v??o.vol??1,C.currentTime,o.fade/3);const f=h.f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=lerp(18000,480,o.occ||0);s.connect(f).connect(g);
      let e=g;if(o.pos){const p=h.pan=C.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=o.ref||1.6;p.rolloffFactor=1.35;p.maxDistance=60;p.positionX.value=o.pos.x;p.positionY.value=o.pos.y;p.positionZ.value=o.pos.z;g.connect(p);e=p}
      if(o.tel){const a=C.createBiquadFilter();a.type='bandpass';a.frequency.value=1500;a.Q.value=.8;const d=C.createWaveShaper();d.curve=Float32Array.from({length:256},(_,i)=>Math.tanh((i/128-1)*2.2));e.connect(a).connect(d);e=d}
      e.connect(o.bus=='vox'?vox:o.bus=='mus'?mus:sfx);if(o.bus!='mus'&&o.wet!==0){const w=C.createGain();w.gain.value=o.wet??(o.pos?.55:.12);e.connect(w).connect(verbIn)}
      s.onended=()=>{h.dead=1;h.done=1;o.end?.()};s.start(0,o.at||(o.loop?Math.random()*b.duration*.8:0));h.dur=b.duration});return h},
  listener(cam,room){if(!C)return;cam.getWorldPosition(L);const f=new V3(0,0,-1).applyQuaternion(cam.quaternion),l=C.listener,t=C.currentTime;if(l.positionX){l.positionX.value=L.x;l.positionY.value=L.y;l.positionZ.value=L.z;l.forwardX.value=f.x;l.forwardY.value=f.y;l.forwardZ.value=f.z;l.upX.value=0;l.upY.value=1;l.upZ.value=0}else{l.setPosition(L.x,L.y,L.z);l.setOrientation(f.x,f.y,f.z,0,1,0)}},
  L,
  // music layers cross-faded by name
  M:{},want:null,
  music(n,v=1,fade=2.5){if(!ready)return;if(this.want===n&&this.M[n]){this.M[n].set(v,fade/3);return}this.want=n;for(const k in this.M)if(k!==n){const h=this.M[k];h.stop(fade);delete this.M[k]}if(n&&!this.M[n])this.M[n]=this.play('m_'+n,{bus:'mus',loop:n!='end',vol:v,fade,wet:0,at:0})},
  loops:{},
  loop(k,n,v,o={}){let h=this.loops[k];if(v<=.001){if(h){h.stop(1);delete this.loops[k]}return}if(!h||h.n!==n){h?.stop(1);h=this.loops[k]=this.play(n,{loop:1,vol:v,fade:1.2,wet:0,...o});if(!h){delete this.loops[k];return}h.n=n}else if(Math.abs((h.v??0)-v)>.01)h.set(v,.4);return h},
  // synthesised helpers ---------------------------------------------------
  tone(f,d,v=.1,type='sine',f2){if(!ready)return;const o=C.createOscillator(),g=C.createGain(),t=C.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(sfx);o.start(t);o.stop(t+d+.05)},
  thump(v=.5){this.tone(62,.17,v,'sine',38);setTimeout(()=>this.tone(52,.2,v*.7,'sine',32),210)},
  suspend(p){if(C)p?C.suspend():C.resume()}
};

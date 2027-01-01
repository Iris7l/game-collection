// 音乐与大音效用文件，密集的小音效现场合成
const MUS=['menu','forest','desert','night','boss'], SFX=['roar','scream','scream2','train','ufo','ava','horn','crash','win','lose','snow','splash','build'];
export class Audio2{
  constructor(set){ this.set=set; this.buf={}; this.last={}; this.want=null; }
  start(){ if(this.c){ this.c.resume?.(); return; } const A=window.AudioContext||window.webkitAudioContext; if(!A) return; const c=this.c=new A(); this.mg=c.createGain(); this.sg=c.createGain(); const cp=c.createDynamicsCompressor(); this.sg.connect(cp); cp.connect(c.destination); this.mg.connect(c.destination); this.vol();
    this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate); const d=this.noise.getChannelData(0); for(let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    SFX.forEach(k=>this.load('s_'+k)); if(this.want) this.music(this.want,true); }
  vol(){ if(!this.c) return; this.mg.gain.value=this.set.mus*.5; this.sg.gain.value=this.set.sfx*.8; }
  async load(k){ if(this.buf[k]) return this.buf[k]; try{ const r=await fetch('assets/snd/'+k+'.mp3'); return this.buf[k]=await this.c.decodeAudioData(await r.arrayBuffer()); }catch(e){ return null; } }
  async music(k,force){ if(this.want===k&&!force) return; this.want=k; if(!this.c) return; const old=this.cur; if(old){ const g=old.g.gain,t=this.c.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(0,t+1.2); old.s.stop(t+1.3); this.cur=null; } if(!k) return; const b=await this.load('m_'+k); if(!b||this.want!==k||this.cur) return; const s=this.c.createBufferSource(); s.buffer=b; s.loop=true; const g=this.c.createGain(); g.gain.value=0; g.gain.linearRampToValueAtTime(1,this.c.currentTime+1.5); s.connect(g); g.connect(this.mg); s.start(); this.cur={s,g}; }
  ok(k,gap){ const t=performance.now(); if(t-(this.last[k]||0)<gap) return false; this.last[k]=t; return true; }
  play(k,v=1,rate=1,gap=60){ if(!this.c||!this.set.sfx||!this.ok(k,gap)) return; const b=this.buf['s_'+k]; if(!b) return; const s=this.c.createBufferSource(); s.buffer=b; s.playbackRate.value=rate*(.94+Math.random()*.12); const g=this.c.createGain(); g.gain.value=v; s.connect(g); g.connect(this.sg); s.start(); }
  tone(f0,f1,d,type='sine',v=.2,k,gap=45,at=0){ if(!this.c||!this.set.sfx||(k&&!this.ok(k,gap))) return; const c=this.c,t=c.currentTime+at,o=c.createOscillator(),g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f0,t); o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(this.sg); o.start(t); o.stop(t+d); }
  hiss(f,d,v,k,gap=60,q=1,type='bandpass',f1){ if(!this.c||!this.set.sfx||(k&&!this.ok(k,gap))) return; const c=this.c,t=c.currentTime,s=c.createBufferSource(),b=c.createBiquadFilter(),g=c.createGain(); s.buffer=this.noise; s.loop=true; b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,t); if(f1) b.frequency.exponentialRampToValueAtTime(f1,t+d); g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(b); b.connect(g); g.connect(this.sg); s.start(t,Math.random()*.5); s.stop(t+d); }
  ui(k='tap'){ if(k==='tap') this.tone(520,380,.07,'triangle',.18,'ui',30); else if(k==='no'){ this.tone(190,140,.14,'square',.09,'no',120); } else if(k==='up'){ [523,659,784,1046].forEach((f,i)=>this.tone(f,f*1.01,.16,'triangle',.16,0,0,i*.055)); } else if(k==='coin'){ this.tone(1180,1560,.09,'square',.045,'coin',70); } else if(k==='open'){ this.hiss(1800,.14,.12,'open',50,.7,'bandpass',700); } }
  handle(ev,sim){ for(const e of ev) switch(e.t){
    case 'fire': { const k=e.tower.k; if(k==='jackalope') this.tone(300,820,.07,'triangle',.11,'jk',55); else if(k==='mothman') this.hiss(900,.16,.07,'mt',90,3,'bandpass',420); else if(k==='yeti') this.hiss(420,.16,.12,'yt',100,1.2,'bandpass',900); break; }
    case 'hit': if(e.k==='jackalope') this.tone(210,90,.06,'square',.05,'hj',60); break;
    case 'boom': if(e.c==='snow') this.play('snow',.38,1,90); else if(e.c==='spore'){ this.hiss(260,.5,.5,'bm',110,.6,'lowpass',60); this.tone(120,38,.4,'sine',.4,'bm2',110);} else this.hiss(500,.2,.18,'bf',80,.6,'lowpass',120); break;
    case 'spray': this.play('splash',.3,1.25,150); break; case 'tsunami': this.play('splash',1,.55); this.play('ava',.4,1.4); break;
    case 'zap': this.hiss(3200,.12,.13,'zp',80,2,'bandpass',1200); this.tone(1500,240,.11,'sawtooth',.045,'zp2',80); break; case 'conduct': this.tone(2200,500,.14,'square',.04,'cd',110); break;
    case 'storm': this.hiss(900,.7,.55,'st',300,.4,'lowpass',90); break; case 'omen': this.tone(180,60,.9,'sawtooth',.18,'om',400); break;
    case 'freeze': this.tone(1900,2600,.14,'sine',.07,'fz',120); break; case 'blink': this.tone(400,1500,.22,'sine',.13,'bl',120); break; case 'shield': this.tone(330,150,.13,'square',.1,'sh',90); break;
    case 'crit': this.tone(900,300,.12,'square',.08,'cr',100); break; case 'punch': this.tone(150,60,.1,'sine',.24,'pn',90); break;
    case 'kill': if(e.e.E.veh) this.play('crash',e.e.E.boss?1:.5,e.e.E.boss?.7:1,120); else { const r=Math.random(); if(r<.16) this.play(r<.08?'scream':'scream2',.26,1.05,650); } this.ui('coin'); break;
    case 'leak': this.tone(420,110,.5,'sawtooth',.2,'lk',200); break; case 'build': this.play('build',.7); break; case 'upgrade': this.ui('up'); break; case 'sell': this.hiss(700,.22,.2,'sl'); this.ui('coin'); break;
    case 'wave': this.play('horn',.55); break; case 'roar': this.play('roar',1); break; case 'log': this.tone(110,50,.5,'triangle',.4); break; case 'ufo': this.play('ufo',.7); break; case 'avalanche': this.play('ava',1); break; case 'train': this.play('train',.8); break;
    case 'spot': this.tone(1200,1200,.25,'square',.06); break; case 'quake': this.tone(70,30,.5,'sine',.5); break; case 'lvl': this.ui('up'); break; case 'income': this.ui('coin'); break; case 'down': this.tone(300,120,.2,'triangle',.1,'dn',150); break;
    case 'win': this.play('win',1); break; case 'lose': this.play('lose',1); break; } }
}

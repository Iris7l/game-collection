import {open} from './shot.mjs';import fs from 'fs';
const {p,close}=await open('index.html',{width:640,height:400});
await p.evaluate(()=>{window.__a=[];const o=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const r=o.call(this);this.addEventListener('timeupdate',()=>{if(this.currentTime>.2&&!__a.includes(this.src))__a.push(this.src)});return r}});
await p.waitForFunction('window.__g?.ready',null,{timeout:50000});await p.mouse.click(5,5);await p.keyboard.press('ShiftLeft');
await p.evaluate("__g.save.all=true;__g.view.setQuality('low');for(let i=0;i<8;i++)__g.save.seen['f'+i]=1");
for(const id of ['1_1','6_1','8_1']){await p.evaluate(i=>__g.enter(i),id);await p.waitForTimeout(5000);}
console.log('已播放',(await p.evaluate('__a')).map(x=>x.split('/').pop()));
const L=JSON.parse(fs.readFileSync('../assets/vo/list.json'));console.log('缺文件',L.filter(i=>!fs.existsSync(`../assets/vo/${i}.mp3`)));await close();

import {open} from './shot.mjs';import {FLOORS} from '../js/levels.js';
const fl=+process.argv[2],S=(process.env.OUT||'/tmp')+'/';
const {p,close}=await open('index.html',{width:640,height:420});p.on('pageerror',e=>console.log('ERR',e.message));
await p.waitForFunction('window.__g?.ready',null,{timeout:50000});await p.addStyleTag({content:'#hud,#say,#iris,#title{display:none!important}'});
for(const l of FLOORS[fl].levels){await p.evaluate(([d,t])=>{const g=window.__g;g.view.setQuality('high');g.load(d,{th:t,title:'x'});g.view.finish();for(let i=0;i<40;i++)g.view.frame(.1);g.view.render();},[l.def,FLOORS[fl].theme]);await p.screenshot({path:`${S}s_${l.id}.png`});}
await close();

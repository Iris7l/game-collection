import fs from 'fs';import {Battle} from './web/js/engine.js';
const K=['hp','mx','bk','en','front','lastFront','it','bl','ct','played','gmask','turn','gauge','keep','kept','w','v','bind','first','sw','rel','c0','c1','c2','nodecay','jg','halo','zt','ztu','petal','thorn','flame','ne'],EK=['t','hp','mx','bk','str','w','v','k','ph','fly','gr'];
const load=j=>{const b=new Battle({hp:1,mx:1,gauge:0,rel:0,crack:[0,0,0],pot:[-1,-1],deck:[]},[0]);j.v.forEach((x,i)=>{if(K[i][0]==='c'&&K[i].length===2&&K[i]!=='ct')b.crack[+K[i][1]]=x;else if(K[i]!=='ne')b[K[i]]=x;});b.hand=[...j.h];b.draw=[...j.d];b.disc=[...j.x];b.e=j.e.map(a=>Object.fromEntries(a.map((x,i)=>[EK[i],x])));b.noNext=1;return b;};
const dump=b=>JSON.stringify([K.slice(0,-1).map(k=>/^c\d$/.test(k)?b.crack[+k[1]]:k==='zt'?Math.floor(b.zt):b[k]),b.hand,b.draw,[...b.disc].sort(),b.e.filter(x=>x.hp>0).map(x=>EK.map(k=>x[k]))]);
let ok=0,bad=0,skip=0;for(const l of fs.readFileSync('/tmp/log.jsonl','utf8').trim().split('\n')){const j=JSON.parse(l),b=load(j.b),r=load(j.r);
 const alive=j.b.e.filter(e=>e[1]>0).length,rand=(b.jg||b.petal||b.zt>=1&&b.jg)&&alive>1;if(j.r.d.length>j.b.d.length||rand){skip++;continue;}
 if(j.a===-1)b.endTurn();else if(j.a===99)b.ult(j.t);else if(j.a>=100){b.pot=[j.p,j.p];b.potion(0,j.t);}else b.play(j.a,j.t);
 const over=r.hp<=0||!r.masters();if(over){if((b.hp<=0||!b.masters()))ok++;else bad++;continue;}
 if(dump(b)===dump(r))ok++;else{if(bad++<3)console.log(j.a,dump(b)+'\n'+dump(r));}}console.log({ok,bad,skip});

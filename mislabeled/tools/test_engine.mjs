import {parse,act,solve,L} from '../js/engine.js';
import assert from 'node:assert';
const run=(def,seq)=>{let {lv,st}=parse(def);for(const c of seq){const a='URDLX'.indexOf(c);const r=act(lv,st,a);if(r.s)st=r.s;}return {lv,st};};
let r;
// 推空白箱；重箱推不动；门必须空手
r=run({map:['.....'],objs:['2,0,o'],hero:'0,0,o,1'},'RR');assert.equal(r.st.op[0],3);
r=run({map:['.....'],objs:['2,0,h'],hero:'0,0,o,1'},'RR');assert.equal(r.st.op[0],2);
r=run({map:['.....'],objs:['2,0,h'],hero:'0,0,o,1'},'RXRR');assert.equal(r.st.hl,1);assert.equal(r.st.hp,3);
r=run({map:['...'],objs:['2,0,X'],hero:'0,0,h,1'},'RR');assert(!r.st.won);
// 重箱压踏板开门
r=run({map:['.a.A.'],objs:['1,0,h','4,0,X'],hero:'2,0,o,1'},'RRR');assert(r.st.won);
// 浮箱当桥，过河后撕回，箱沉
r=run({map:['..~..'],objs:['1,0,f'],hero:'0,0,o,1'},'RRR');assert.equal(r.st.hp,3);r=run({map:['..~..'],objs:['1,0,f'],hero:'0,0,o,1'},'RRRRLLX');
assert.equal(r.st.hl,0);
// 幽灵穿箱穿纸墙
r=run({map:['..%.'],objs:['1,0,o'],hero:'0,0,g,1'},'RRR');assert.equal(r.st.hp,3);
// 活箱同步
r=run({map:['...','...'],objs:['0,1,v'],hero:'0,0,o,1'},'RR');assert.equal(r.st.op[0],5);
// 活箱在前方：一起走
r=run({map:['.....'],objs:['1,0,v'],hero:'0,0,o,1'},'RR');assert.equal(r.st.op[0],3);assert.equal(r.st.hp,2);
// 发烫烧空白箱、融冰
r=run({map:['...*.'],objs:['1,0,o'],hero:'0,0,t,1'},'RRRR');assert.equal(r.st.op[0],-1);assert.equal(r.st.hp,4);
// 滑溜
r=run({map:['......'],objs:['1,0,s'],hero:'0,0,o,1'},'R');assert.equal(r.st.op[0],5);
r=run({map:['......'],objs:[],hero:'0,0,s,1'},'R');assert.equal(r.st.hp,5);
// 黏着拖拽
r=run({map:['.....'],objs:['3,0,o'],hero:'2,0,k,1'},'L');assert.equal(r.st.op[0],2);assert.equal(r.st.hp,1);
// 复写：手上拿沉重，复写箱压踏板
r=run({map:['a.A..'],objs:['0,0,d','4,0,o'],hero:'1,0,h,1'},'RR');assert.equal(r.st.hp,3);
// 撕出口贴到箱子上再走进去
r=run({map:['.....'],objs:['0,0,e','4,0,o'],hero:'1,0,h,3'},'XRRXR');assert(r.st.won);
// 总管：空白箱一起走
r=run({map:['...','...'],objs:['0,1,o'],hero:'0,0,c,1'},'R');assert.equal(r.st.op[0],4);
console.log('引擎测试全部通过', solve(...Object.values(parse({map:['.a.A.'],objs:['1,0,h','4,0,X'],hero:'2,0,o,1'}))));

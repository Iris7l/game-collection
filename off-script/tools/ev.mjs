// 每个意外插曲的每个选项都执行一遍，效果要能生效
import{EVENTS}from'../js/events.js';import*as R_ from'../js/run.js';let n=0;for(const E of EVENTS)for(const o of E.o)for(let s=1;s<6;s++){const R=R_.newRun(['moe','sapo','yetta'],s);R_.chooseVenue(R,'junk');R.cash=20;if(s>2)R.gim.push('bell');const out=R_.applyFx(R,o.fx);if(!Array.isArray(out)||R.signal<1||R.cash<0)throw E.id;n++}console.log('事件选项通过',n)

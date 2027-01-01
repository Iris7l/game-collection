import {FLOORS,ENDING} from '../js/levels.js';import {INFO} from '../js/labels.js';
for(const [i,f] of FLOORS.entries()){console.log(`\n## 第${i+1}层 ${f.zh}\n楼层简介（广播朗读）：${f.blurb}`);for(const l of f.levels){console.log(`- 关名：${l.title}｜提示：${l.hint}`);l.say?.forEach(s=>console.log(`  广播台词：${s}`));}}
console.log('\n## 结局');ENDING.lines.forEach(l=>console.log(l.t));console.log(ENDING.ask,ENDING.askSub,ENDING.blank);console.log('\n## 标签说明');Object.values(INFO).forEach(x=>console.log(`${x.zh}｜自己拿着：${x.self}｜贴在物体上：${x.obj}`));

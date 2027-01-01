// 导出全部中文文字供审读
import {readFileSync} from 'fs';
for(const f of['text','events','data','moves','ui','main']){console.log('\n===== '+f+' =====');let n=0;for(const l of readFileSync(new URL(`../js/${f}.js`,import.meta.url),'utf8').split('\n')){n++;const m=[...l.matchAll(/'((?:[^'\\]|\\.)*[\u4e00-\u9fff](?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.)*[\u4e00-\u9fff](?:[^`\\]|\\.)*)`/g)].map(x=>(x[1]||x[2]));if(m.length)console.log(n+': '+m.map(x=>x.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ')).join(' ┃ '))}}

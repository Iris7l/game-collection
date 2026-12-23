import {batch} from '../sim.mjs';import {TUNE} from '../src/core.js';import {FOES} from '../src/data.js';const n=+process.argv[2]||80;
const sets=process.argv.slice(3);for(const s of sets){const [a,b,c,bh]=s.split(',').map(Number);Object.assign(TUNE,{a,b,c});FOES.boss1.hp=bh||FOES.boss1.hp;console.log(s);
for(const [k,o] of [['smart',{}],['mid',{mid:1}],['naive',{smart:0}]])console.log(' ',k,JSON.stringify(batch(n,'old',0,o)))}

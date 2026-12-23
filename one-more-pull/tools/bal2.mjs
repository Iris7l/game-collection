import {batch} from '../sim.mjs';for(const m of['old','gold','bone','thin'])for(const d of m=='old'?[0,1,2,3,4]:[0])console.log(m,d,JSON.stringify(batch(60,m,d,{})),batch(60,m,d,{mid:1}).win);

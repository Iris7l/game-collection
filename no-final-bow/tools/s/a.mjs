export default async(p,sh)=>{await p.waitForTimeout(600);await sh('0title');
for(const[id,x,y]of[['K1',18,14],['K2',22,14],['S2',12,18],['C1',8,17],['R2',14,17],['L1',12,18],['G1',16,17],['F1',16,17]]){await p.evaluate(([id,x,y])=>{go(id,x,y);run(40);run(5,{r:1,atkP:1});shot()},[id,x,y]);await sh('1'+id)}}

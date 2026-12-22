const fs=require('fs');
const src=['data.js','core.js'].map(f=>fs.readFileSync(__dirname+'/../../js/'+f,'utf8')).join('\n');
// 把游戏逻辑包成函数，返回内部句柄
module.exports=()=>new Function('localStorage','matchMedia','document','say','snd',`const HLOOK=[0,1,2,3,4].map(()=>({say:{}}));const INK=1,RED=2,GOLD=3,BLUE=4,DANGER=5,PALE=6,TAU=Math.PI*2;${src};SAVE.num=0;return {get G(){return G},newGame,step,bot,bot2,botPend,addW,stats,WP,PS,EN,options,hpScale,SAVE,apply,openChest,run:(c)=>eval(c)}`)({getItem:()=>null,setItem(){}},()=>({matches:false}),{},()=>{},()=>{});

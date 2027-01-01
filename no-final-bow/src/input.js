import{store}from'./game.js';
export const DEF={l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],u:['ArrowUp','KeyW'],d:['ArrowDown','KeyS'],jump:['Space','KeyZ'],atk:['KeyJ','KeyX'],dash:['KeyK','KeyC'],par:['KeyL','KeyV'],bow:['KeyU','KeyF'],spell:['KeyI','KeyG'],hook:['KeyO','KeyE'],map:['KeyM','Tab'],menu:['Escape','KeyP']};
export let bind=JSON.parse(JSON.stringify(DEF));try{const b=JSON.parse(store.get('nfb_keys'));if(b)bind={...bind,...b}}catch{}
export const saveBind=()=>store.set('nfb_keys',JSON.stringify(bind));export const resetBind=()=>{bind=JSON.parse(JSON.stringify(DEF));saveBind()};
const down={},press={};export const touch={},tp={};export let last='key';export const setLast=v=>last=v;export const bot={on:false,i:{}};
const act=c=>{for(const a in bind)if(bind[a].includes(c))return a};
export const hooks={key:null,capture:null};
addEventListener('keydown',e=>{if(e.target.tagName==='TEXTAREA'&&e.code!=='Escape')return;last='key';if(hooks.capture){e.preventDefault();const f=hooks.capture;hooks.capture=null;f(e.code);return}const a=act(e.code);if(a||['Enter','Tab'].includes(e.code))e.preventDefault();if(e.repeat)return;if(a){down[a]=1;press[a]=1}hooks.key&&hooks.key(a,e.code)});
addEventListener('keyup',e=>{const a=act(e.code);if(a)down[a]=0});addEventListener('blur',()=>{for(const k in down)down[k]=0});
const GP={jump:[0],atk:[2],bow:[1],spell:[3],par:[5],hook:[4,6],dash:[7],map:[8],menu:[9],u:[12],d:[13],l:[14],r:[15]};const gd={};
export function poll(){const pads=navigator.getGamepads?navigator.getGamepads():[];for(const p of pads){if(!p)continue;for(const a in GP){let v=GP[a].some(i=>p.buttons[i]&&p.buttons[i].value>.4);if(a==='l')v=v||p.axes[0]<-.4;if(a==='r')v=v||p.axes[0]>.4;if(a==='u')v=v||p.axes[1]<-.5;if(a==='d')v=v||p.axes[1]>.5;if(v&&!gd[a]){press[a]=1;last='pad';hooks.key&&hooks.key(a,'pad')}gd[a]=v}break}}
export function take(){if(bot.on){const i=bot.i;bot.i={...i,jumpP:0,atkP:0,dashP:0,parP:0,spellP:0,hookP:0,uP:0};return i}const h=a=>!!(down[a]||gd[a]||touch[a]),P=a=>{const v=!!(press[a]||tp[a]);press[a]=0;tp[a]=0;return v};
 return{l:h('l'),r:h('r'),u:h('u'),d:h('d'),jump:h('jump'),jumpP:P('jump'),atkP:P('atk'),dashP:P('dash'),parP:P('par'),bow:h('bow'),spellP:P('spell'),hookP:P('hook'),uP:P('u')}}
export const clear=()=>{for(const k in press)press[k]=0;for(const k in tp)tp[k]=0};
const NM={Space:'空格',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Escape:'Esc',ShiftLeft:'左 Shift',ShiftRight:'右 Shift',ControlLeft:'左 Ctrl',Enter:'回车'};const PN={jump:'A',atk:'X',bow:'B',spell:'Y',par:'RB',hook:'LB',dash:'RT',map:'View',menu:'Menu',u:'↑',d:'↓',l:'←',r:'→'},TN={jump:'“跳”',atk:'“刺”',bow:'“鞠躬”',spell:'“绝技”',par:'“弹反”',hook:'“吊钩”',dash:'“冲刺”',u:'↑',d:'↓'};
export const codeName=c=>NM[c]||c.replace(/^Key|^Digit/,'');
export const keyName=a=>last==='pad'?PN[a]:last==='touch'?(TN[a]||a):`【${codeName(bind[a][0])}】`;

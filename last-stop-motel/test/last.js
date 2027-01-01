const{open}=require('./shot.js');(async()=>{const{p,close}=await open();console.log(JSON.stringify(await p.evaluate(async()=>{const o={};
const go=async(f,ch)=>{let d=false,v;f().then(x=>{v=x;d=true},e=>{v='ERR '+e;d=true});let n=0;while(!d&&++n<9000){const t=Eng.over[Eng.over.length-1];if(t instanceof Dialog){if(t.n>1)Inp.p.a=true}else if(t instanceof Choice){if(t.t>.2){t.i=Math.min(ch,t.opts.length-1);Inp.p.a=true}}tick(1/30);for(let i=0;i<8;i++)await null}return d?v:'挂起'};
st({party:['moxie','grace','flick','buck'],lv:9,flags:{ch3done:1}});WLD.enter('dawn',600,470);
Battle.prototype.run=async()=>'lose';o.躺着=await go(()=>battle('b_late'),3);
const R=Battle.prototype.run;let c=0;Battle.prototype.run=async function(){if(c++)  {this.E.forEach(e=>{e.out='ko'});return'win'}S.hp.moxie=0;return'lose'};const df=Opt.diff;const r=await go(()=>battle('b_late'),1);o.重打=r&&r.res;o.难度=[df,Opt.diff];o.血=S.hp.moxie;
o.mags=S.mags.length;give('pie');o.派=[S.items.pie,S.mags.includes('pie')];give('piecup');o.贴=S.mags.includes('piecup');
S.coins=77;MEM=null;store.set('possum_1',JSON.parse(JSON.stringify({...S})));S.coins=1;o.读档=loadGame(1);o.硬币=S.coins;return o})),p.errs[0]||'无报错');await close()})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)})

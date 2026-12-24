const code=await p.evaluate(()=>{const S=M.S;S.coin=4321;S.day=23;S.npc.shen.p=600;S.proj.luo=1;S.tiles['-44,1']={c:'tomato',g:2,w:1};M.save();UI.menu('set');[...document.querySelectorAll('#panel button')].find(b=>b.textContent==='导出存档码').click();return document.querySelector('textarea.code').value});
console.log('len',code.length);
await p.evaluate(()=>{for(let i=0;i<3;i++)M.wipe(i);localStorage.clear()});await p.reload();await p.waitForFunction('window.__ready',null,{timeout:40000});await wait(.5);
const bt=async t=>{const ok=await p.evaluate(t=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&b.textContent.includes(t));b&&b.click();return !!b},t);console.log(t,ok);await wait(.6)};
await bt('存档码');await p.fill('#panel textarea','坏的码');await p.evaluate(()=>[...document.querySelectorAll('#panel button:not(.x)')].pop().click());await wait(.6);console.log('bad ok',await p.evaluate(()=>!!document.querySelector('#panel textarea')));
await p.fill('#panel textarea',code);await p.evaluate(()=>[...document.querySelectorAll('#panel button:not(.x)')].pop().click());await wait(3);
console.log(await p.evaluate(()=>JSON.stringify([M.S?.coin,M.S?.day,M.S?.npc.shen.p,M.S?.proj.luo,M.S?.tiles['-44,1'],G.area?.id,document.querySelector('#tm')?.innerText?.slice(0,80)])));

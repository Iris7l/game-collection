// 入口：先显示标题，再在后台读取三名少女的模型
import { Stage } from './stage.js';
import { BattleView } from './battle.js';
import { Game } from './game.js';
import { loadModel } from './actor.js';
import { bgi } from './ui.js';
const ld = document.getElementById('ld'), bar = ld.querySelector('i'), msg = ld.querySelector('p');
async function start(saved) {
  try {
    const st = new Stage(document.getElementById('gl')), bv = new BattleView(st, document.getElementById('bt')); st.mood('normal');
    const jobs = [...['hanami', 'hizuki', 'akari'].map(n => () => loadModel(n)), () => { const i = new Image(); i.src = bgi('title'); return i.decode().catch(() => 0); }, () => document.fonts.load('900 40px Song').catch(() => 0)]; let n = 0; await Promise.all(jobs.map(j => j().then(() => { bar.style.width = ++n / jobs.length * 100 + '%'; })));
    const g = window.__g = new Game(bv, st, saved && saved.run); bv.heroesIn().then(() => { if (st.r.compileAsync) st.r.compileAsync(st.scene, st.cam).catch(() => 0); }); ld.classList.remove('on'); st.loop(); try { window.claude?.hot?.snapshot(() => ({ run: g.run })); } catch (e) { }
    setTimeout(async () => { for (const k of ['bone', 'pumpkin', 'rat', 'deer', 'spider', 'zombie', 'whelp', 'heavy', 'chain', 'mino', 'flame', 'necro', 'puppet', 'doll', 'king', 'chest', 'demon', 'isla', 'angel']) await loadModel(k).catch(() => 0); }, 2500);
  } catch (e) { console.error(e); msg.textContent = '无法加载 3D 画面。请使用新版浏览器，并开启硬件加速。'; }
}
const hot = window.claude?.hot; if (hot && hot.ready) hot.ready(start); else start(hot && hot.data);

// 替代 Astrocade 平台的 lib 接口，让游戏离开平台也能运行。存档和分数保存在玩家自己的浏览器里。
(() => {
  const G = window.__GAME, KEY = 'pt-' + G.id;
  const read = k => { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch (e) { return null; } };
  const write = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  const board = () => {
    const s = read('-score');
    return { success: true, userRank: s == null ? null : 1, entries: s == null ? [] : [{ username: 'You', profilePicture: null, score: s }] };
  };
  window.gameConfig = G.config;
  window.mode = 'play';
  window.lib = {
    getAsset: id => G.assets[id],
    log: m => console.log(m),
    showGameParameters() {},
    addPlayerScoreToLeaderboard: async score => {
      const old = read('-score'), better = old == null || (G.ascending ? score < old : score > old);
      if (better) write('-score', score);
      return board();
    },
    getTopNEntriesFromLeaderboard: async () => board(),
    saveUserGameState: async state => ({ success: write('-save', state), state }),
    getUserGameState: async () => ({ success: true, state: read('-save') }),
    deleteUserGameState: async () => { try { localStorage.removeItem(KEY + '-save'); } catch (e) {} return { success: true }; },
    share: async o => {
      const url = top.location.href, text = (o && (o.text || o.description)) || '';
      if (navigator.share) return navigator.share({ title: (o && o.title) || document.title, text, url }).catch(() => {});
      if (navigator.clipboard) return navigator.clipboard.writeText(url).catch(() => {});
    },
    shouldUseTouchControls: () => matchMedia('(pointer: coarse), (hover: none)').matches,
    getAnimationPlayer: () => null,
    preloadAnimation: async () => {},
    haptics: {
      play: p => buzz({ tick: 8, tap: 12, thud: 30, success: 40, warning: 50, error: 70 }[p] || 15),
      start: () => ({ stop() {}, update() {} }),
      stop() {},
    },
  };
  addEventListener('load', () => { window.run('play'); window.focus(); });
})();

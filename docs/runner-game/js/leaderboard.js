// 排行榜存在玩家自己的浏览器里（localStorage），不联网。
const Leaderboard = {
    KEY: 'runner_game_leaderboard',
    cache: null,

    load() {
        if (this.cache) return this.cache;
        try {
            const data = JSON.parse(localStorage.getItem(this.KEY));
            this.cache = data && Array.isArray(data.scores) ? data : { scores: [] };
        } catch (e) {
            this.cache = { scores: [] };
        }
        return this.cache;
    },

    async submitScore(name, score, distance, character, level) {
        const data = this.load();
        data.scores.push({ name, score, distance, character, level, time: Date.now() });
        data.scores.sort((a, b) => b.score - a.score);
        if (data.scores.length > 100) data.scores.length = 100;
        try {
            localStorage.setItem(this.KEY, JSON.stringify(data));
        } catch (e) {
            // 浏览器禁用存储时，只保留本次打开期间的成绩
        }
    },

    async getTopScores(limit = 20) {
        return this.load().scores.slice(0, limit);
    },

    getPlayerRank(playerScore) {
        const scores = this.load().scores;
        if (!scores.length) return -1;
        const idx = scores.findIndex(s => s.score <= playerScore);
        return idx === -1 ? scores.length + 1 : idx + 1;
    }
};

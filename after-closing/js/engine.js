// 战斗规则引擎。只管规则，不碰画面；每一步产生事件，由画面层依次播放。
// 牌编码：卡牌序号 * 2 + 是否升级；200 = 噪点，201 = 余火
import { CARDS, ENEMIES } from './data.js';
export const NOISE = 200, BURN = 201;
export const card = c => c >= 200 ? { name: c === 200 ? '噪点' : '余火', g: -1, rar: 0, typ: 3, c: 99, text: c === 200 ? '不能打出' : '不能打出。回合结束时若在手里，受到 2 点伤害' }
  : { ...CARDS[c >> 1], ...(c & 1 ? CARDS[c >> 1].up : CARDS[c >> 1].base), text: c & 1 ? CARDS[c >> 1].textUp : CARDS[c >> 1].text, up1: c & 1, code: c };
export const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
export class Battle {
  constructor(run, enc, asc = 0) {
    this.asc = asc; this.ev = [];
    Object.assign(this, { hp: run.hp, mx: run.mx, bk: 0, en: 0, front: 1, lastFront: -1, it: 0, bl: 0, ct: 0, played: 0, gmask: 0, turn: 0, gauge: run.gauge, keep: 0, kept: 0, w: 0, v: 0, bind: -1, first: 0, sw: 0, rel: run.rel,
      crack: [...run.crack], nodecay: 0, jg: 0, halo: 0, zt: 0, ztu: 0, petal: 0, thorn: 0, flame: 0, pot: [...run.pot], hand: [], draw: [], disc: [], gone: [], e: [], over: null });
    const el = enc[0] >= 9 && enc[0] <= 11, bo = enc[0] === 12 || enc[0] === 13;
    enc.forEach((t, i) => { let h = ENEMIES[t].hp; if ((asc >= 2 && el) || (asc >= 8 && bo)) h = h * 112 / 100 | 0; h += (Math.random() * ((h / 10 | 0) + 1) | 0) - (h / 20 | 0); this.e.push(this.mk(t, h, enc.length > 1 ? i : 0)); });
    this.draw = shuffle([...run.deck]);
  }
  has(i) { return this.rel >> i & 1; }
  mk(t, h, k = 0) { return { t, hp: h, mx: h, bk: 0, str: 0, w: 0, v: 0, k, ph: 0, fly: 0, gr: 0 }; }
  get gmax() { return this.has(11) ? 13 : 15; }
  emit(t, o = {}) { this.ev.push({ t, ...o, s: { hp: this.hp, bk: this.bk, en: this.en, it: this.it, bl: this.bl, ct: this.ct, w: this.w, v: this.v, gauge: this.gauge, front: this.front, bind: this.bind, crack: [...this.crack] }, e: this.e.map(x => ({ ...x })) }); }
  take() { const e = this.ev; this.ev = []; return e; }
  live(i) { return this.e[i] && this.e[i].hp > 0; }
  masters() { return this.e.filter(x => x.hp > 0 && !ENEMIES[x.t].minion).length; }
  start() {
    if (this.has(3)) this.bk = 10;
    if (this.has(9)) { const m = this.crack.indexOf(Math.max(...this.crack)); if (this.crack[m]) this.crack[m]--; else this.bk += 8; }
    if (this.has(6)) this.it = 2;
    this.startTurn(true); return this.take();
  }
  startTurn(first) {
    this.turn++;
    if (!first) { if (this.keep) this.keep = 0; else this.bk = this.bk * this.kept / 100 | 0; if (this.w) this.w--; if (this.v) this.v--; }
    this.ct = this.thorn; this.en = 3; this.played = 0; this.gmask = 0; this.sw = 0; this.ztu = 0;
    if (this.has(4) && this.turn % 4 === 0) this.en++;
    let n = 5 + (this.halo > 0 ? 1 : 0); this.bl += this.halo;
    if (!first && this.front === 2 && this.crack[2] < 3) n++;
    if (first && this.has(2)) n += 2;
    this.emit('turn', { n: this.turn }); this.drawN(n);
  }
  drawN(n) {
    while (n-- > 0 && this.hand.length < 10) {
      if (!this.draw.length) { if (!this.disc.length) return; this.draw = shuffle(this.disc); this.disc = []; this.emit('reshuffle'); }
      const c = this.draw.pop(); this.hand.push(c); this.emit('draw', { c });
    }
  }
  hitE(i, d, kind = 'atk') {
    const e = this.e[i]; if (!e || e.hp <= 0) return; if (e.fly) d = d / 2 | 0;
    const x = Math.min(e.bk, d); e.bk -= x; e.hp -= d - x;
    this.emit('hit', { i, d, blk: x, kind });
    const D = ENEMIES[e.t];
    if (e.hp > 0 && D.p2.length && !e.ph && e.hp * 2 <= e.mx) { e.ph = 1; e.k = 0; e.str += 2; e.w = e.v = 0; this.emit('phase', { i }); }
    if (e.hp <= 0) { this.emit('die', { i }); if (!this.masters()) this.e.forEach((q, k) => { if (q.hp > 0) { q.hp = 0; this.emit('die', { i: k }); } }); }
  }
  rnd() { const a = this.e.map((x, i) => i).filter(i => this.live(i)); return a.length ? a[Math.random() * a.length | 0] : -1; }
  gainB(b) { this.bk += b; this.emit('block', { n: b }); if (this.jg && b > 0) { const i = this.rnd(); if (i >= 0) this.hitE(i, this.jg, 'shield'); } }
  calc(base, e) { let x = base; if (this.w) x *= .75; if (e.v) x *= 1.5; return Math.max(0, Math.floor(x)); }
  cost(c) { const k = card(c); return k.c + (this.bind === k.g ? 1 : 0); }
  needTarget(c) { const k = card(c); return !!((k.h || k.v || k.w) && !k.all); }
  canPlay(c) { return c < 200 && this.cost(c) <= this.en; }
  // 预览一张牌此刻打出去的数值，规则与 play 相同
  preview(cc, tg) {
    const c = card(cc), relay = this.front !== c.g, trio = (this.gmask | 1 << c.g) === 7; let d = c.d || 0, h = c.h || 0, b = c.b || 0, it = this.it;
    if (relay) { it += c.r_i || 0; b += c.r_b || 0; } else { h += c.k_h || 0; b += c.k_b || 0; d += c.k_d || 0; } if (trio) d += c.t_d || 0;
    if (this.has(10) && c.rar === 0 && h > 0) d += 1; const e = this.e[tg] || { v: 0 };
    if (c.sp === 1) d = this.bk + b; if (c.sp === 3) d += c.x * this.played; if (c.sp === 6 && !this.played) d += c.x; if (c.sp === 7 && it >= c.x) h++; if (c.sp === 8 && e.v) h++;
    let bless = c.g !== 2 && (h || b) ? this.bl : 0; const bb = h ? b : b + bless + (c.sp === 9 ? this.bk : 0); if (this.has(0) && h && !this.first) bless += 8;
    const iq = c.g === 0 ? it * (c.sp === 4 ? c.x : 1) : 0, hits = []; for (let k = 0; k < h; k++) { let q = this.calc(d + iq + (k ? 0 : bless), e); if (e.fly) q = q / 2 | 0; hits.push(q); }
    return { hits, b: bb, relay, trio, hold: !relay };
  }
  play(hi, tg = 0) {
    const cc = this.hand[hi], c = card(cc), g = c.g; this.en -= this.cost(cc); this.hand.splice(hi, 1);
    const relay = this.front !== g, from = this.front; this.front = g;
    this.emit('card', { cc, g, tg, relay, from, hi });
    if (relay) { this.sw++; this.e.forEach((x, i) => { if (x.hp > 0 && ENEMIES[x.t].rage) { x.str += ENEMIES[x.t].rage; this.emit('rage', { i }); } }); }
    this.gmask |= 1 << g; const trio = this.gmask === 7; let d = c.d || 0, h = c.h || 0, b = c.b || 0, dr = c.dr || 0; const tags = [];
    if (relay) { this.it += c.r_i || 0; dr += c.r_dr || 0; b += c.r_b || 0; if (c.r_i || c.r_dr || c.r_b) tags.push('接力'); }
    else { h += c.k_h || 0; b += c.k_b || 0; d += c.k_d || 0; dr += c.k_dr || 0; if (c.k_h || c.k_b || c.k_d || c.k_dr) tags.push('坚守'); }
    if (trio) { d += c.t_d || 0; this.en += c.t_e || 0; if (c.t_d || c.t_e) tags.push('齐演'); }
    if (tags.length) this.emit('tag', { g, tags });
    if (this.has(10) && c.rar === 0 && h > 0) d += 1;
    if (c.sp === 1) { if (b > 0) this.gainB(b); d = this.bk; } if (c.sp === 3) d += c.x * this.played; if (c.sp === 6 && this.played === 0) d += c.x; if (c.sp === 7 && this.it >= c.x) h++; if (c.sp === 8 && this.e[tg].v) h++;
    if (c.sp === 2) this.it *= 2; this.it += c.i || 0; if (c.sp === 10) this.bl *= 2; if (c.i || c.r_i || c.sp === 2) this.emit('intent', { g });
    let bless = 0; if (g !== 2 && (h > 0 || b > 0)) { bless = this.bl; this.bl = this.flame ? this.bl / 2 | 0 : 0; if (bless) this.emit('bless', { g, n: bless }); }
    if (this.has(0) && h > 0 && !this.first) { bless += 8; this.first = 1; }
    const iq = g === 0 ? this.it * (c.sp === 4 ? c.x : 1) : 0;
    if (h > 0) for (let k = 0; k < h; k++) { let any = false; for (let i = 0; i < this.e.length; i++) if ((c.all || i === tg) && this.live(i)) { if (!any) this.emit('swing', { g, k, h, all: !!c.all, tg, cc }); any = true; this.hitE(i, this.calc(d + iq + (k ? 0 : bless), this.e[i])); } if (!any) break; }
    if (h === 0) b += bless; if (c.sp === 9) b += this.bk; if (b > 0 && c.sp !== 1) this.gainB(b);
    if (c.v || c.w) for (let i = 0; i < this.e.length; i++) if ((c.all || i === tg) && this.live(i)) { this.e[i].v += c.v || 0; this.e[i].w += c.w || 0; this.emit('debuff', { i, w: c.w, v: c.v }); }
    this.en += c.e || 0; this.bl += c.bl || 0; this.ct += c.ct || 0; if (c.sp === 5) this.keep = 1; if (c.bl) this.emit('light', { n: c.bl }); if (c.e || c.t_e && trio) this.emit('energy');
    switch (c.pw) { case 1: this.nodecay = 1; break; case 2: this.kept = Math.max(this.kept, c.x); break; case 3: this.jg += c.x; break; case 4: this.halo += c.x; break; case 5: this.zt += c.x || .001; break; case 6: this.petal += c.x; break; case 7: this.thorn += c.x; this.ct += c.x; break; case 8: this.flame = 1; }
    if (c.pw) this.emit('power', { g, name: c.name });
    if (c.ct) this.emit('thorn', { n: this.ct });
    if (trio && this.zt && !this.ztu) { this.ztu = 1; this.en++; this.emit('energy'); this.gainB(Math.floor(this.zt)); }
    this.played++; if (this.petal && this.played % 3 === 0) { const i = this.rnd(); if (i >= 0) this.hitE(i, this.petal, 'petal'); }
    if (this.gauge < this.gmax) this.gauge++;
    if (this.has(5) && relay && this.sw % 3 === 0) { this.emit('relic', { r: 5 }); for (let i = 0; i < this.e.length; i++) this.hitE(i, 3, 'relic'); }
    if (c.typ !== 2 && !c.ex) this.disc.push(cc); else this.gone.push(cc);
    if (dr) this.drawN(dr); this.emit('sync'); this.check(); return this.take();
  }
  check() { if (this.over) return; if (!this.masters()) { this.over = 'win'; this.emit('win'); } else if (this.hp <= 0) { this.over = 'lose'; this.emit('lose'); } }
  canUlt() { return this.gauge >= this.gmax && this.crack[this.front] < 3; }
  ult(tg = 0) {
    this.gauge = 0; const g = this.front; this.emit('ult', { g, tg });
    if (g === 0) { for (let k = 0; k < 3; k++) if (this.live(tg)) { this.emit('swing', { g, k, h: 3, tg, ult: 1 }); this.hitE(tg, this.calc(8 + this.it, this.e[tg]), 'ult'); } }
    else if (g === 1) { this.gainB(20); this.e.forEach((x, i) => { if (x.hp > 0) { x.w += 2; this.emit('debuff', { i, w: 2 }); } }); }
    else { this.w = this.v = 0; this.en += 2; this.bl += 6; this.emit('light', { n: 6 }); this.emit('energy'); this.drawN(2); }
    this.emit('sync'); this.check(); return this.take();
  }
  potion(k, tg = 0) {
    const p = this.pot[k]; this.pot[k] = -1; this.emit('potion', { p, tg });
    if (p === 0) this.hitE(tg, 18, 'fire'); if (p === 1) this.gainB(14); if (p === 2) { this.en += 2; this.emit('energy'); } if (p === 3) this.drawN(3); if (p === 4) { this.hp = Math.min(this.mx, this.hp + 12); this.emit('heal', { n: 12 }); }
    this.emit('sync'); this.check(); return this.take();
  }
  actOf(i) { const e = this.e[i], D = ENEMIES[e.t], P = e.ph ? D.p2 : D.p; return P[e.k % P.length]; }
  dm(e) { const a = this.asc, t = e.t, bo = t >= 12, el = t >= 9 && t <= 11; return (!bo && !el && a >= 1) || (bo && a >= 5) ? 1.1 : 1; }
  // 敌人下一招打到身上的单段伤害（未扣护甲）
  intent(i, front = this.front) {
    const e = this.e[i], a = this.actOf(i), D = ENEMIES[e.t]; if (!a.d) return { a, d: 0, h: 0 };
    let d = Math.round(a.d * this.dm(e)) + e.str; const gz = a.gaze && front === this.lastFront; if (gz) d += a.gaze; let x = d; if (e.w) x *= .75; if (this.v) x *= 1.5; d = Math.floor(x);
    if (front === 1 && this.crack[1] < 3) d = Math.max(0, d - 2 - (this.has(7) ? 1 : 0)); return { a, d, h: a.h + (D.grow && a.h > 1 ? e.gr : 0), gz };
  }
  spawn(t, n) {
    while (n-- > 0) { if (this.e.filter(x => x.hp > 0).length >= 3) return; let s = this.e.findIndex(x => x.hp <= 0); if (s < 0) { if (this.e.length >= 5) return; s = this.e.length; } this.e[s] = this.mk(t, ENEMIES[t].hp); this.emit('spawn', { i: s }); }
  }
  endTurn() {
    this.emit('endturn');
    for (const x of this.hand) { if (x === BURN) { const z = Math.min(this.bk, 2); this.bk -= z; this.hp -= 2 - z; this.emit('hurt', { d: 2, blk: z, kind: 'burn', g: this.front }); } this.disc.push(x); } this.hand = [];
    const fp = this.crack[this.front] < 3, hp0 = this.hp, n0 = this.e.length; let nb = -1; this.e.forEach(x => { if (x.hp > 0) x.bk = 0; }); this.emit('sync');
    for (let i = 0; i < n0 && this.hp > 0; i++) {
      const e = this.e[i]; if (e.hp <= 0) continue; const D = ENEMIES[e.t], a = this.actOf(i), ph = e.ph; e.fly = 0; const H = a.h + (D.grow && a.h > 1 ? e.gr : 0);
      this.emit('eact', { i, a, H });
      if (a.d) for (let k = 0; k < H && e.hp > 0; k++) {
        const { d } = this.intentRaw(e, a, fp), z = Math.min(d, this.bk); this.bk -= z; this.hp -= d - z; if (D.leech && d > z) e.hp = Math.min(e.mx, e.hp + d - z);
        this.emit('hurt', { i, d, blk: z, k, H, g: this.front, leech: D.leech && d > z ? d - z : 0 }); if (this.ct) this.hitE(i, this.ct, 'thorn'); if (this.hp <= 0) break;
      }
      if (e.hp <= 0 || this.hp <= 0) continue; if (D.grow && a.h > 1) e.gr++;
      e.bk += (a.b || 0) + D.metal; e.str += a.str || 0; if (a.allstr) this.e.forEach(q => { if (q.hp > 0) q.str += a.allstr; });
      if (a.w) this.w = Math.max(this.w, a.w + 1); if (a.v) this.v = Math.max(this.v, a.v + 1);
      for (let k = 0; k < (a.noise || 0); k++) this.disc.push(NOISE); for (let k = 0; k < (a.burn || 0); k++) this.disc.push(BURN);
      if (a.b || a.str || a.allstr || a.w || a.v || a.burn || a.bind || D.metal) this.emit('ebuff', { i, a, g: this.front }); if (a.bind) nb = this.front; if (a.fly) { e.fly = 1; this.emit('fly', { i }); } if (a.summon) this.spawn(D.sum, a.summon);
      if (e.ph === ph) e.k++; if (e.w) e.w--; if (e.v) e.v--;
    }
    const lost = hp0 - this.hp; if (lost >= (this.asc >= 7 ? 8 : 10) && this.crack[this.front] < 3) { this.crack[this.front]++; this.emit('crack', { g: this.front }); } if (lost > 0 && this.gauge < this.gmax) this.gauge++;
    this.bind = nb; this.lastFront = this.front; if (!this.nodecay) this.it = this.it / 2 | 0; if (fp && this.front === 0) this.it += 2; if (fp && this.front === 2 && this.has(8)) this.bl += 3;
    this.check(); if (!this.over && !this.noNext) this.startTurn(false); if (!this.over) this.emit('sync'); return this.take();
  }
  intentRaw(e, a, fp) { let d = Math.round(a.d * this.dm(e)) + e.str; if (a.gaze && this.front === this.lastFront) d += a.gaze; let x = d; if (e.w) x *= .75; if (this.v) x *= 1.5; d = Math.floor(x); if (fp && this.front === 1) d = Math.max(0, d - 2 - (this.has(7) ? 1 : 0)); return { d }; }
}

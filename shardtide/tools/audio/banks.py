"""事件音库表：每个函数生成一个变体。B(名称, 变体数, 目标响度 LUFS(400ms), 说明)。"""
from objects import *
BANKS = {}
def B(name, n=5, L=-20., zh='', loop=False, stereo=False, xf=.4, hpf=35, wet=.10, size=1., ceil=-1., crest=7.):
    def d(fn): BANKS[name] = dict(fn=fn, n=n, L=L, zh=zh, loop=loop, stereo=stereo, xf=xf, hpf=hpf, wet=wet, size=size, ceil=ceil, crest=crest); return fn
    return d
U = lambda r, a, b: r.uniform(a, b)
D4 = 293.66; PENT = [0, 3, 5, 7, 10]                                           # D 小调五声（D F G A C）
def note(st, base=D4): return base*2**(st/12)

# ===================================================== 脚步
for wetname, w in [('dry', 0.), ('wet', .85)]:
    def f_xt(r, w=w):
        y = zeros(.26); add(y, sand_step(r, .17, w, .15), .0, .62-.1*w); f = U(r, 1500, 2050)
        add(y, porcelain(r, f, .2, .62, .55-.12*(1-w), bounces=1, gap=.018), .004, .55*(1-.35*w))
        add(y, porcelain(r, f*U(r, 1.7, 2.2), .12, .8, .35), U(r, .040, .075), .20); return y      # 关节相碰
    B(f'step.xt.{wetname}', 6, -27, '汐庭脚步，'+('湿沙' if w else '干沙'))(f_xt)
    def f_js(r, w=w):
        y = zeros(.28); add(y, sand_step(r, .20, w, .55), 0, .72)
        add(y, stoneware(r, U(r, 430, 580), .22, .5, .35, air=.25), .005, .62*(1-.25*w))
        add(y, stoneware(r, U(r, 900, 1200), .10, .6, .4), U(r, .05, .085), .2); return y
    B(f'step.js.{wetname}', 6, -26, '烬山脚步，'+('湿沙' if w else '干沙'))(f_js)
@B('step.xt.water', 6, -26, '汐庭涉浅水')
def _(r):
    y = zeros(.42); add(y, splash(r, .4, U(r, .10, .2)), 0, .8); add(y, porcelain(r, U(r, 1300, 1700), .15, .5, .8), .006, .28); add(y, splash(r, .25, .06), U(r, .09, .13), .3); return y
@B('step.js.water', 6, -25, '烬山涉浅水')
def _(r):
    y = zeros(.46); add(y, splash(r, .44, U(r, .24, .34), .8), 0, .9); add(y, stoneware(r, U(r, 380, 500), .16, .4, .7), .008, .32); return y
@B('step.heron', 6, -26, '鹭骑：细腿点沙，羽片轻颤')
def _(r):
    y = zeros(.24); add(y, sand_step(r, .1, .5, .05, .015), 0, .4); add(y, porcelain(r, U(r, 2500, 3200), .16, .8, .3), .002, .5); add(y, porcelain(r, U(r, 3600, 4300), .1, .85, .3), U(r, .028, .04), .25)
    fl = grains(r, .15, 140, lambda q: porcelain(q, q.uniform(4200, 6500), .05, .9, .5), (.05, .5)); add(y, nrm(fl), .06, .1); return y
@B('step.lotus', 5, -25, '莲座挪步：三足拖沙，花瓣相碰')
def _(r):
    y = zeros(.5); add(y, sand_step(r, .3, .4, .8, .07), 0, .7); add(y, porcelain(r, U(r, 560, 680), .4, .4, .35, wall=1.4), .008, .6)
    for i in range(4): add(y, porcelain(r, U(r, 1500, 2300), .22, .6, .15), U(r, .05, .2), .13)
    return y
@B('step.urn', 5, -21, '海瓮踏步：巨瓮落地，瓮中水荡')
def _(r):
    y = zeros(1.1); add(y, sand_step(r, .4, .8, 1., .1), 0, .8); add(y, sand_thud(r, .5, 58, .11), 0, 1.); add(y, porcelain(r, U(r, 235, 275), .9, .25, .18, wall=1.6, eta=.002), .01, .55)
    s = sweep_bp(colored(r, .8, -1), 170*(1+.5*np.sin(TAU*1.7*tt(.8))), 3)*env_ad(.8, .16, .2); add(y, nrm(s), .12, .3); add(y, nrm(bubbles(r, .6, 26, 6, 18)), .2, .18); return y
@B('step.rhino', 6, -22, '陶犀蹄声：厚胎压沙')
def _(r):
    y = zeros(.5); add(y, sand_step(r, .28, .3, .95, .05), 0, .75); add(y, sand_thud(r, .35, 78, .06), 0, .85); add(y, stoneware(r, U(r, 260, 330), .35, .5, .2, air=.35), .006, .75); return y
@B('step.walker', 6, -22, '行窑步足：石趾着地，窑身咯响')
def _(r):
    y = zeros(.8); add(y, sand_thud(r, .5, 62, .10), 0, .95); add(y, sand_step(r, .35, .3, 1., .08), .0, .6); add(y, stoneware(r, U(r, 175, 215), .55, .45, .1, air=.4), .008, .8)
    add(y, scrape(r, .22, U(r, 380, 520), False, env_ad(.22, .05, .07), 160), U(r, .12, .2), .16); add(y, stoneware(r, U(r, 420, 520), .2, .5, .3), U(r, .2, .3), .25); return y

# ===================================================== 受击三档（弹开、正常、克制）
@B('hit.xt.light', 6, -25, '青瓷受击，弹开')
def _(r):
    y = zeros(.45); f = U(r, 1500, 2100); add(y, porcelain(r, f, .4, .92, .16, click=.35), 0, 1.); add(y, scrape(r, .07, f*1.4, True, env_ad(.07, .004, .02), 700), .001, .25); return y
@B('hit.xt.mid', 6, -21, '青瓷受击，正常')
def _(r):
    y = zeros(.7); f = U(r, 900, 1250); add(y, porcelain(r, f, .65, .8, .05, bounces=1, gap=.007), 0, 1.); add(y, porcelain(r, f*U(r, 1.55, 1.8), .4, .9, .12), .0015, .45)
    add(y, sand_thud(r, .12, 170, .02), 0, .35)
    for i in range(3): add(y, shard(r, U(r, 0, .03)), .03+r.gamma(2, .05), U(r, .08, .2))
    return y
@B('hit.xt.heavy', 6, -17, '青瓷受击，克制')
def _(r):
    y = zeros(1.1); f = U(r, 560, 740); add(y, nrm(hp(white(r, .04), 1800, 1)*np.exp(-tt(.04)/.0025)), 0, .7); add(y, porcelain(r, f, .9, .85, .04, wall=1.2, bounces=2, gap=.006), 0, 1.)
    add(y, porcelain(r, f*1.9, .5, .95, .1), .002, .5); add(y, sand_thud(r, .25, 105, .04), 0, .8)
    for i in range(9): add(y, shard(r, U(r, 0, .16)), .02+r.gamma(2, .07), U(r, .1, .34))
    return y
@B('hit.js.light', 6, -24, '粗陶受击，弹开')
def _(r):
    y = zeros(.3); add(y, stoneware(r, U(r, 620, 820), .28, .8, .1), 0, 1.); add(y, scrape(r, .08, 1100, False, env_ad(.08, .004, .025), 600), .001, .35); return y
@B('hit.js.mid', 6, -20, '粗陶受击，正常')
def _(r):
    y = zeros(.5); f = U(r, 360, 480); add(y, stoneware(r, f, .45, .65, .0, bounces=1, gap=.009, air=.45), 0, 1.); add(y, stoneware(r, f*1.7, .25, .8, .1), .002, .35); add(y, sand_thud(r, .16, 125, .03), 0, .5)
    for i in range(4): add(y, shard(r, U(r, 0, .06), False), .03+r.gamma(2, .04), U(r, .1, .22))
    return y
@B('hit.js.heavy', 6, -16.5, '粗陶受击，克制')
def _(r):
    y = zeros(.9); f = U(r, 215, 290); add(y, nrm(bp(white(r, .05), 500, 6000, 1)*np.exp(-tt(.05)/.004)), 0, .75); add(y, stoneware(r, f, .7, .75, 0, bounces=2, gap=.009, air=.6), 0, 1.)
    add(y, sand_thud(r, .35, 82, .06), 0, .9)
    for i in range(12): add(y, shard(r, U(r, 0, .3), False), .02+r.gamma(2, .06), U(r, .12, .36))
    add(y, crackle(r, .5, 60), .04, .16); return y
@B('crack.xt', 5, -21, '青瓷生裂：一线脆响沿釉面走')
def _(r):
    y = zeros(1.0); ts = np.cumsum(r.exponential(.011, 14)); ts = ts-ts[0]
    for i, c in enumerate(ts):
        if c < .5: add(y, nrm(hp(white(r, .02), 2500, 1)*np.exp(-tt(.02)/U(r, .0005, .0018))), c, (.95 if i == 0 else U(r, .15, .6)))
    f = U(r, 1050, 1350); b = porcelain(r, f, .7, .8, .0); add(y, b*(np.exp(-tt(.7)/.05)+.12*np.exp(-tt(.7)/.2)*(1+.8*np.sign(np.sin(TAU*f*.031*tt(.7))))), 0, .7)
    for i in range(4): add(y, shard(r, U(r, 0, .02)), .1+r.gamma(2, .1), U(r, .06, .16))
    return y
@B('crack.js', 5, -20, '粗陶生裂：闷裂，砂粒簌落')
def _(r):
    y = zeros(.9); ts = np.cumsum(r.exponential(.018, 9)); ts -= ts[0]
    for i, c in enumerate(ts):
        if c < .4: add(y, nrm(bp(white(r, .03), 500, 5200, 1)*np.exp(-tt(.03)/U(r, .001, .004))), c, (.95 if i == 0 else U(r, .2, .6)))
    add(y, stoneware(r, U(r, 400, 520), .4, .7, .5, air=.4), 0, .7); du = seg([(0, 0), (.08, 1), (.9, 0)], .9)
    y += .22*nrm(grains(r, .9, 420*du+1, sand_grain(1200, 5000), (.05, 1), 3)); return y
# ===================================================== 碎裂四档
for k, (z, n) in enumerate([('小件', 6), ('中件', 5), ('大件', 5), ('巨器', 4)]):
    B(f'shatter.xt.{"smlx"[k]}', n, [-18, -16.5, -15, -13.5][k], '青瓷碎裂，'+z, wet=.13, size=1+.35*k)(lambda r, k=k: fracture(r, k, True))
    B(f'shatter.js.{"smlx"[k]}', n, [-18, -16.5, -15, -13.5][k], '粗陶碎裂，'+z, wet=.13, size=1+.35*k)(lambda r, k=k: fracture(r, k, False)+.10*np.pad(crackle(r, 1., 40), (0, n_of([1.15, 1.6, 2.4, 3.6][k])-n_of(1.)))+(.0))
@B('building.hit', 6, -19, '建筑受击：砖胎闷响，灰土落下')
def _(r):
    y = zeros(.9); add(y, stoneware(r, U(r, 150, 210), .6, .5, .1, air=.5), 0, 1.); add(y, sand_thud(r, .4, 70, .07), 0, .9); du = seg([(0, 0), (.06, 1), (.3, .5), (.9, 0)], .9)
    y += .3*nrm(grains(r, .9, 90*du, lambda q: stoneware(q, q.uniform(500, 1500), .08, .5, .4), (.05, 1), 2.5))+.16*nrm(grains(r, .9, 800*du+1, sand_grain(900, 5000), (.05, 1), 3)); return y
@B('building.collapse', 4, -13, '建筑坍塌：先裂，后倾，再落定', wet=.16, size=2.)
def _(r):
    sec = 4.6; y = zeros(sec); add(y, fracture(r, 2, bool(r.integers(0, 2))), 0, .7); add(y, fracture(r, 3, False), U(r, .35, .5), 1.); du = seg([(0, .05), (.4, 1), (1.4, .8), (2.8, .2), (sec, 0)], sec)
    y += .65*nrm(grains(r, sec, 60*du, lambda q: stoneware(q, np.exp(q.uniform(np.log(95), np.log(520))), .3, .4, .2, air=.3), (.05, 1), 2.)); y += .55*nrm(lp(colored(r, sec, -1.4), 160)*du)+.14*nrm(bp(white(r, sec), 500, 4200, 1)*du**1.3); return y

# ===================================================== 兵器：发射与命中
@B('atk.spear', 6, -23, '长枪刺出')
def _(r):
    y = zeros(.34); add(y, whoosh(r, .2, 700, 2600, 1.8, .7, .35), 0, .8); add(y, wood(r, U(r, 520, 640), .14, .5), .125, .28); add(y, porcelain(r, U(r, 2300, 2900), .18, .9, .2), .135, .3); return y
@B('atk.jar', 6, -21, '釜盖撞出')
def _(r):
    y = zeros(.4); add(y, whoosh(r, .2, 240, 900, 1.2, .75), 0, .55); add(y, stoneware(r, U(r, 330, 420), .25, .5, .1, bounces=1, air=.5), .14, .8); add(y, iron(r, U(r, 620, 760), .25, .5, .5), .142, .18); return y
@B('atk.heron', 6, -24, '鹭喙啄击')
def _(r):
    y = zeros(.28); add(y, whoosh(r, .12, 1200, 3600, 2., .7), 0, .5); add(y, porcelain(r, U(r, 2900, 3500), .16, .95, .25), .085, .8); add(y, porcelain(r, U(r, 3300, 3900), .12, .95, .3), .085+U(r, .016, .024), .5); return y
@B('atk.tool', 6, -26, '工具敲击')
def _(r):
    y = zeros(.25); add(y, whoosh(r, .1, 500, 1500, 1.5, .7), 0, .3); add(y, wood(r, U(r, 600, 800), .15, .6), .07, .8); return y
@B('bead.launch', 6, -23, '甩带投出釉珠')
def _(r):
    y = zeros(.42); t = tt(.3); add(y, whoosh(r, .3, 420, 2300, 2.2, .8, .3), 0, .85); s = nrm(hp(white(r, .03), 1200, 1)*np.exp(-tt(.03)/.0032)); add(y, s, .245, .75)      # 皮带甩响
    add(y, porcelain(r, U(r, 5200, 6400), .07, .95, .3), .247, .3); return y
@B('bead.hit', 6, -22, '釉珠命中：珠碎，釉溅')
def _(r):
    y = zeros(.4); add(y, porcelain(r, U(r, 3800, 5000), .2, .97, .1), 0, .9)
    for i in range(10): add(y, shard(r, U(r, 0, .012)), .002+r.gamma(1.6, .022), U(r, .12, .42))
    add(y, splash(r, .16, .05), .001, .22); return y
@B('bolt.launch', 6, -21, '架弩射铁矢：机括、弓臂、弦')
def _(r):
    y = zeros(.5); add(y, wood(r, U(r, 330, 400), .14, .7), 0, .55); add(y, iron(r, U(r, 900, 1100), .12, .7, .7), .001, .2); add(y, string_twang(r, U(r, 78, 96), .4), .006, .95)
    add(y, wood(r, U(r, 190, 230), .2, .4), .014, .7); add(y, whoosh(r, .2, 900, 3200, 2.4, .2), .02, .3); return y
@B('bolt.hit', 6, -20, '铁矢命中：钉入胎体')
def _(r):
    y = zeros(.55); add(y, nrm(hp(white(r, .03), 1600, 1)*np.exp(-tt(.03)/.0018)), 0, .7); add(y, iron(r, U(r, 1500, 1900), .45, .9, .22), 0, .5); add(y, stoneware(r, U(r, 520, 680), .3, .85, .2), .0005, .8)
    for i in range(5): add(y, shard(r, U(r, 0, .04), bool(i % 2)), .01+r.gamma(2, .03), U(r, .1, .25))
    return y
@B('water.launch', 6, -22, '浮葫喷水矢：葫腹一鼓')
def _(r):
    y = zeros(.6); add(y, udu(r, U(r, 165, 200), .4, .55, .07), 0, .85); t = tt(.4); j = nrm(sweep_bp(white(r, .4), np.interp(t, [0, .05, .4], [900, 3400, 1500]), 1.)*env_ad(.4, .012, .07)); add(y, j, .012, .6); add(y, nrm(bubbles(r, .35, 90, 1.5, 7)), .05, .28); return y
@B('water.hit', 6, -21, '水矢命中：迸散')
def _(r): 
    y = zeros(.6); add(y, splash(r, .55, U(r, .4, .55), 1.15), 0, 1.); add(y, nrm(bp(white(r, .05), 500, 5000, 1)*np.exp(-tt(.05)/.006)), 0, .5); return y
@B('lotus.fire', 5, -21, '莲座平射')
def _(r):
    y = zeros(.6); add(y, udu(r, U(r, 135, 160), .35, .4, .07), 0, .8); add(y, porcelain(r, U(r, 700, 850), .5, .6, .08, wall=1.3), .002, .55); add(y, whoosh(r, .22, 700, 2600, 1.5, .2), .01, .35); return y
@B('lotus.mortar', 5, -17, '莲座曲射：闷炮，瓣颤', wet=.13)
def _(r):
    y = zeros(1.3); t = tt(1.); p = nrm(np.sin(TAU*np.cumsum(np.interp(t, [0, .06, 1], [150, 66, 52]))/SR)*env_ad(1., .003, .11)); add(y, p, 0, 1.); add(y, nrm(sweep_bp(colored(r, .7, -.7), np.interp(tt(.7), [0, .08, .7], [1600, 520, 200]), .8)*env_ad(.7, .002, .08)), 0, .7)
    add(y, porcelain(r, U(r, 420, 500), 1., .5, .05, wall=1.4, eta=.0018), .003, .5)
    for i in range(7): add(y, porcelain(r, U(r, 1700, 2600), .3, .7, .1), .02+.022*i+U(r, 0, .012), .14*.85**i)
    return y
@B('glaze.impact', 5, -16.5, '釉弹落地：瓷壳炸开，热釉泼溅', wet=.14)
def _(r):
    y = zeros(1.5); add(y, fracture(r, 1, True), 0, .8); add(y, sand_thud(r, .6, 62, .11), 0, 1.); add(y, splash(r, .7, .6), .012, .5)
    h = seg([(0, 0), (.08, 1), (.5, .35), (1.4, 0)], 1.4); add(y, nrm(bp(white(r, 1.4), 3000, 10000, 1)*h*(.6+.4*slow(r, 1.4, 30))), .02, .15); return y
@B('surge', 5, -15.5, '海瓮涌浪：瓮口鼓涌，浪墙推出', wet=.14, size=1.5)
def _(r):
    sec = 2.4; y = zeros(sec); t = tt(sec); add(y, udu(r, U(r, 62, 74), .9, .5, .22), 0, .9); w = sweep_bp(colored(r, sec, -.4), np.interp(t, [0, .25, .7, sec], [260, 1500, 1050, 380]), .55)*seg([(0, 0), (.22, 1), (.6, .75), (1.4, .2), (sec, 0)], sec)
    y += .95*nrm(w)+.45*nrm(bubbles(r, sec, 260*seg([(0, .1), (.3, 1), (1.2, .5), (sec, 0)], sec), 1.2, 14)); add(y, splash(r, 1., 1.), .30, .6); add(y, nrm(lp(colored(r, 1.4, -1.5), 130)*env_ad(1.4, .2, .3)), .05, .6); add(y, porcelain(r, U(r, 210, 240), 1.4, .3, .1, wall=1.6, eta=.002), .01, .28); return y
@B('ember.throw', 6, -22, '火钳抛炭')
def _(r):
    y = zeros(.55); add(y, iron(r, U(r, 1700, 2100), .22, .7, .35), 0, .35); add(y, iron(r, U(r, 2000, 2400), .18, .7, .4), U(r, .03, .045), .25); t = tt(.4)
    add(y, nrm(sweep_bp(colored(r, .4, -.4), np.interp(t, [0, .2, .4], [260, 850, 500]), .9)*np.sin(np.pi*t/.4)**2*(.6+.4*slow(r, .4, 45))), .05, .9); add(y, crackle(r, .45, 110), .06, .32); return y
@B('ember.hit', 6, -20, '炭落迸火')
def _(r):
    y = zeros(1.); add(y, stoneware(r, U(r, 700, 950), .14, .6, .5), 0, .6); add(y, sand_thud(r, .2, 110, .035), 0, .55); t = tt(.9)
    fw = nrm(sweep_bp(colored(r, .9, -.8), np.interp(t, [0, .06, .9], [900, 420, 180]), .6)*env_ad(.9, .018, .13)*(.6+.5*slow(r, .9, 28))); add(y, fw, .003, .9); add(y, crackle(r, .9, 190*env_ad(.9, .01, .22)+6), .005, .6); return y
@B('cannon.fire', 5, -12.5, '龙窑炮发射：窑管长吼，尾焰喷薄', wet=.2, size=2.2, hpf=28)
def _(r):
    y = zeros(2.6); add(y, blast(r, 2., U(r, .009, .012), U(r, 50, 58), 1.2), 0, 1.); add(y, stoneware(r, U(r, 150, 185), .8, .6, .0, air=.6), .004, .4)
    for i in range(6): add(y, stoneware(r, U(r, 320, 620), .2, .6, .2), .03+.028*i+U(r, 0, .015), .16*.86**i)                      # 诸节窑室相磕
    add(y, flame(r, 1.6, .9, 14)*env_ad(1.6, .06, .38), .03, .5); add(y, crackle(r, 2.2, 55*seg([(0, 1), (2.2, .1)], 2.2)), .12, .2); return y
@B('cannon.hit', 5, -13, '炮弹落地：炸开，沙石落回', wet=.18, size=2.)
def _(r):
    y = zeros(2.8); t = tt(1.4); add(y, blast(r, 1.4, .007, 47, .9), 0, 1.); add(y, fracture(r, 2, False), .004, .5); sub = np.sin(TAU*np.cumsum(np.interp(t, [0, .12, 1.4], [92, 44, 36]))/SR)*env_ad(1.4, .004, .2); add(y, sub, 0, .7)
    du = seg([(0, 0), (.12, .4), (.4, 1), (1.2, .5), (2.6, 0)], 2.6); add(y, nrm(grains(r, 2.6, 1500*du+1, sand_grain(700, 5200), (.04, 1), 3.)), .05, .28); add(y, crackle(r, 2., 70*env_ad(2., .02, .5)), .05, .22); return y
@B('walker.fire', 5, -17.5, '行窑烟囱喷火')
def _(r):
    y = zeros(1.); t = tt(.9); add(y, udu(r, U(r, 78, 92), .5, .3, .1), 0, .8); add(y, nrm(sweep_bp(colored(r, .9, -.7), np.interp(t, [0, .05, .9], [600, 900, 240]), .55)*env_ad(.9, .012, .16)*(.6+.5*slow(r, .9, 32))), 0, .95); add(y, crackle(r, .8, 90*env_ad(.8, .02, .25)), .04, .3); add(y, stoneware(r, 260, .3, .5, .2), .002, .3); return y
@B('fireball.hit', 5, -18.5, '火团落地')
def _(r):
    y = zeros(1.3); t = tt(1.2); add(y, blast(r, .8, .005, 70, .6), 0, .75); add(y, nrm(sweep_bp(colored(r, 1.2, -.8), np.interp(t, [0, .08, 1.2], [1100, 450, 160]), .55)*env_ad(1.2, .012, .2)*(.6+.5*slow(r, 1.2, 26))), 0, .8); add(y, crackle(r, 1.2, 160*env_ad(1.2, .01, .3)), .01, .45); return y
@B('shell.fly', 4, -25, '炮弹掠空')
def _(r):
    sec = 1.; t = tt(sec); return nrm(sweep_bp(colored(r, sec, -.3), np.interp(t, [0, .55, sec], [980, 760, 420])*(1+.03*np.sin(TAU*U(r, 9, 13)*t)), 5)*np.sin(np.pi*t/sec)**1.6)+.3*nrm(bp(white(r, sec), 300, 1800, 1)*np.sin(np.pi*t/sec)**3)
@B('charge.start', 5, -19, '陶犀蓄势：鼻息，刨沙')
def _(r):
    y = zeros(1.); t = tt(.55); e = seg([(0, 0), (.06, 1), (.2, .5), (.26, .9), (.55, 0)], .55); n = colored(r, .55, -.5)*e*(1+.5*np.sign(np.sin(TAU*np.cumsum(np.interp(t, [0, .55], [58, 40]))/SR)))
    add(y, nrm(sweep_bp(n, 260, 3)+.7*sweep_bp(n, 760, 4)+.3*sweep_bp(n, 1900, 3)), 0, .8); add(y, sand_step(r, .26, .1, .9, .06), .34, .7); add(y, stoneware(r, U(r, 230, 280), .3, .4, .2, air=.5), .345, .7); add(y, sand_step(r, .26, .1, .9, .06), .62, .6); add(y, stoneware(r, U(r, 230, 280), .3, .4, .2, air=.5), .625, .6); return y
@B('charge.hit', 5, -14, '冲撞命中', wet=.14)
def _(r):
    y = zeros(1.4); add(y, nrm(bp(white(r, .05), 400, 5000, 1)*np.exp(-tt(.05)/.006)), 0, .7); add(y, stoneware(r, U(r, 145, 185), .8, .65, 0, bounces=2, gap=.013, air=.7), 0, 1.); add(y, sand_thud(r, .6, 56, .12), 0, 1.); add(y, porcelain(r, U(r, 480, 600), .5, .8, .1), .004, .35)
    for i in range(16): add(y, shard(r, U(r, 0, .35), bool(r.integers(0, 2))), .02+r.gamma(2, .10), U(r, .1, .32))
    return y
# ===================================================== 架设
@B('deploy.lotus', 5, -20, '莲座架设：瓣瓣张开，落锁')
def _(r):
    y = zeros(1.75); sp = seg([(0, 0), (.15, 1), (1.2, .7), (1.35, 0)], 1.35); add(y, scrape(r, 1.35, U(r, 700, 850), True, sp, 190), 0, .42)
    for i in range(8): add(y, porcelain(r, note([0, 3, 5, 7, 10, 12, 15, 17][i], 698), .5, .55, .12, wall=1.2), .12+.13*i+U(r, -.015, .015), .30+.02*i)
    add(y, porcelain(r, U(r, 380, 440), .4, .6, .2, wall=1.5), 1.38, .8); add(y, sand_thud(r, .3, 85, .05), 1.38, .8); add(y, porcelain(r, U(r, 1500, 1700), .3, .8, .2), 1.40, .3); return y
@B('undeploy.lotus', 4, -21, '莲座收起')
def _(r):
    y = zeros(1.35); add(y, scrape(r, 1.05, U(r, 700, 850), True, seg([(0, 0), (.1, 1), (.9, .7), (1.05, 0)], 1.05), 190), 0, .4)
    for i in range(8): add(y, porcelain(r, note([17, 15, 12, 10, 7, 5, 3, 0][i], 698), .4, .5, .2, wall=1.2), .08+.10*i+U(r, -.012, .012), .30)
    add(y, porcelain(r, U(r, 430, 500), .3, .5, .35, wall=1.5), 1.0, .6); return y
@B('brace.spear', 5, -23, '长颈卫架枪：枪尾顿沙')
def _(r):
    y = zeros(.5); add(y, whoosh(r, .16, 500, 1300, 1.6, .6), 0, .3); add(y, wood(r, U(r, 300, 360), .22, .5), .13, .7); add(y, sand_step(r, .16, .2, .4, .03), .13, .6); add(y, porcelain(r, U(r, 1700, 2100), .28, .7, .1), .165, .4); return y
@B('retreat', 4, -18, '撤退号：陶角短鸣', wet=.2, size=2.)
def _(r):
    sec = 1.5; t = tt(sec); y = zeros(sec)
    for at, st, L, g in [(0, 7, .42, .8), (.36, 0, 1.0, 1.)]:
        tl = tt(L); f = note(st, D4*.75)*(1+.012*np.sin(TAU*5.2*tl)*np.clip(tl/.3, 0, 1))*(1-.06*np.exp(-tl/.03)); p = TAU*np.cumsum(f)/SR; e = seg([(0, 0), (.035, 1), (L*.6, .8), (L, 0)], L)
        h = sum(np.sin(k*p+.3*k)*[1, .55, .42, .22, .15, .08, .05][k-1]*e**(1+.25*k) for k in range(1, 8)); add(y, h/2+.22*nrm(sweep_bp(white(r, L), f*2, 6))*e, at, g)
    return y
# ===================================================== 窑火循环、点火、开窑、火盆
@B('kiln.light', 4, -19, '点火：火苗攀上，炉膛起吼')
def _(r):
    y = zeros(2.); add(y, crackle(r, 2., 60*seg([(0, .3), (.3, 1), (2., .4)], 2.)), 0, .3); add(y, nrm(kiln_roar(r, 2., .4)*seg([(0, 0), (.18, .1), (.5, 1), (1., .5), (2., 0)], 2.)), 0, .95); add(y, udu(r, 70, .6, .3, .15), .3, .5); return y
for nm, p, L in [('low', .1, -30), ('mid', .5, -27), ('high', 1., -24)]:
    B(f'kiln.loop.{nm}', 4, L, '窑火循环，'+dict(low='文火', mid='中火', high='武火')[nm], loop=True, xf=1.)(lambda r, p=p: kiln_roar(r, 7., p)+(.05+.07*p)*nrm(crackle(r, 7., 7+16*p)))
@B('ember.loop', 4, -30, '炭火循环', loop=True, xf=.8)
def _(r): return .55*flame(r, 6.8, .8, 7)+.75*nrm(crackle(r, 6.8, 16))+.10*nrm(bp(white(r, 6.8), 2500, 9000, 1)*slow(r, 6.8, 3, .3, 1))
@B('burn.loop', 4, -27, '身上着火循环', loop=True, xf=.5)
def _(r): return .8*flame(r, 3.5, .9, 12)+.6*nrm(crackle(r, 3.5, 34))
@B('kiln.open', 5, -17, '开窑：启门，热气扑出，开片声如铃', wet=.18, size=1.4)
def _(r):
    sec = 3.6; y = zeros(sec); add(y, scrape(r, .5, 330, False, seg([(0, 0), (.08, 1), (.4, .6), (.5, 0)], .5), 150), 0, .5); add(y, stoneware(r, U(r, 220, 270), .4, .5, .1, air=.6), .46, .8)
    t = tt(1.6); add(y, nrm(sweep_bp(colored(r, 1.6, -.5), np.interp(t, [0, .3, 1.6], [250, 900, 350]), .6)*seg([(0, 0), (.2, 1), (.6, .45), (1.6, 0)], 1.6)), .42, .6)
    rate = seg([(0, 0), (.6, 0), (.8, 16), (1.6, 11), (sec, 1.5)], sec)                                          # 釉面冷却开裂：高而细、疏密不匀
    y += .5*nrm(grains(r, sec, rate, lambda q: porcelain(q, note(q.choice([0, 3, 5, 7, 10, 12]), 2349)*q.uniform(.995, 1.005), .45, .97, .02, click=.1, eta=.0011, n=10), (.12, 1), 1.6)); return y
@B('kiln.fail', 4, -19, '坯裂：窑中一声闷裂')
def _(r):
    y = zeros(1.3); add(y, lp(fracture(r, 0, False), 2200, 1), 0, 1.); add(y, udu(r, 95, .5, .1, .12), 0, .7); return y
@B('kiln.load', 5, -23, '投坯入窑')
def _(r):
    y = zeros(.75); add(y, stoneware(r, U(r, 430, 560), .25, .4, .4, air=.4), 0, .8); add(y, scrape(r, .22, 700, False, env_ad(.22, .05, .06), 190), .05, .35); add(y, stoneware(r, U(r, 330, 400), .3, .4, .3, air=.5), .27, .9); return y
@B('spawn.xt', 5, -21, '汐庭单位出窑：釉面初冷，立定')
def _(r):
    y = zeros(1.1); f = note(r.choice([0, 5, 7]), 1175)
    for i in range(4): add(y, porcelain(r, U(r, 3000, 5200), .3, .95, .05, n=10), .02+r.gamma(2, .1), U(r, .1, .28))
    add(y, porcelain(r, f, .8, .6, .02), .06, .7); add(y, sand_step(r, .16, .1, .25), .2, .4); return y
@B('spawn.js', 5, -21, '烬山单位出窑：余烬未息，落足')
def _(r):
    y = zeros(1.1); add(y, crackle(r, 1., 60*env_ad(1., .05, .35)), 0, .4); add(y, stoneware(r, U(r, 380, 470), .4, .5, .05, air=.6), .06, .9); add(y, sand_step(r, .2, 0, .6), .24, .6); add(y, nrm(flame(r, .8)*env_ad(.8, .08, .2)), 0, .35); return y
@B('brazier.light', 4, -20, '火盆点燃')
def _(r):
    y = zeros(1.4); add(y, iron(r, U(r, 1900, 2300), .15, .8, .3), 0, .3); t = tt(1.3); add(y, nrm(sweep_bp(colored(r, 1.3, -.6), np.interp(t, [0, .12, 1.3], [240, 800, 260]), .6)*env_ad(1.3, .07, .22)*(.6+.5*slow(r, 1.3, 22))), .06, .95); add(y, crackle(r, 1.3, 80*env_ad(1.3, .08, .5)), .08, .4); return y
@B('fire.quench', 5, -20, '余温入水即灭')
def _(r):
    sec = 1.6; y = zeros(sec); e = seg([(0, 0), (.015, 1), (.25, .55), (1., .12), (sec, 0)], sec); y += nrm(sweep_bp(white(r, sec), np.interp(tt(sec), [0, .1, sec], [4200, 6200, 3000]), .7)*e*(.7+.3*slow(r, sec, 60))); y += .4*nrm(bubbles(r, sec, 190*e, .8, 6)); add(y, crackle(r, .5, 120), 0, .35); add(y, splash(r, .4, .25), 0, .5); return y
@B('heat.gain', 4, -23, '得余温')
def _(r):
    y = zeros(.9); add(y, nrm(flame(r, .9, .9, 10)*seg([(0, 0), (.25, 1), (.9, 0)], .9)), 0, .8); add(y, udu(r, 110, .5, .25, .14), .1, .5); add(y, crackle(r, .8, 45), .05, .25); return y
# ===================================================== 修补与金缮
@B('mend.tick', 6, -26, '修补：漆刷轻抹，金粉落釉')
def _(r):
    y = zeros(.7); sp = seg([(0, 0), (.07, 1), (.2, .8), (.28, 0)], .28); add(y, nrm(bp(white(r, .28), 1800, 7500, 1)*sp*(.7+.3*slow(r, .28, 90))), 0, .32); add(y, bronze(r, note(r.choice(PENT), D4*4), .6, .5, .7), .2, .55); return y
@B('mend.water', 5, -25, '执壶注水：细流入釉，渐满渐高')
def _(r):
    sec = 1.3; t = tt(sec); e = seg([(0, 0), (.12, 1), (.95, .9), (sec, 0)], sec); y = nrm(bubbles(r, sec, 150*e, 1.1, 4.2, 1.6)); y += .35*nrm(sweep_bp(white(r, sec), np.interp(t, [0, sec], [700, 1500]), 6)*e); y += .2*nrm(bp(white(r, sec), 2500, 8000, 1)*e); return y
@B('kintsugi', 5, -17, '金缮完成：哑音转清，金线合拢', wet=.2, size=1.3)
def _(r):
    y = zeros(3.2); f = note(r.choice([0, 5, 7]), D4*2)
    for i in range(3):                                                                                    # 三次试叩：由哑到清
        m = [.75, .3, .02][i]; add(y, porcelain(r, f, .9, .55, m), .0+.26*i, [.4, .5, .75][i])
        if i < 2: add(y, scrape(r, .06, f*2, True, env_ad(.06, .003, .02), 500), .26*i, .2*(1-i*.5))
    for i, st in enumerate([0, 7, 12]): add(y, bronze(r, f*2**(st/12), 2.4, .35, .8), .54+.085*i, [.75, .42, .3][i])
    g = grains(r, 1.4, 42*seg([(0, 0), (.2, 1), (1.4, 0)], 1.4), lambda q: bronze(q, q.uniform(4200, 8200), .22, .9, .3), (.05, 1), 2.5); add(y, nrm(g), .52, .13); return y
@B('repair.building', 6, -24, '抹泥修墙')
def _(r):
    y = zeros(.7); t = tt(.35); add(y, nrm(sweep_bp(white(r, .35), np.interp(t, [0, .35], [1300, 2600]), 1.4)*seg([(0, 0), (.08, 1), (.25, .7), (.35, 0)], .35)*(.6+.4*slow(r, .35, 70))), 0, .5); add(y, iron(r, U(r, 2100, 2500), .3, .6, .25), .36, .26); add(y, nrm(lp(white(r, .12), 900)*env_ad(.12, .003, .02)), .36, .7); return y
# ===================================================== 采集、投料、建造
@B('dig.clay', 6, -25, '台地采泥：锹入干土')
def _(r):
    y = zeros(.6); add(y, sand_step(r, .2, .35, .6, .05), 0, .85); add(y, nrm(bp(white(r, .1), 500, 3800, 1)*env_ad(.1, .004, .02)), 0, .5); add(y, wood(r, U(r, 420, 520), .12, .4), .01, .25); add(y, nrm(grains(r, .3, 300*env_ad(.3, .04, .09)+1, sand_grain(900, 4500), (.05, 1), 2.5)), .24, .42); return y
@B('dig.mud', 6, -24, '滩涂采泥：湿泥离滩的吮响')
def _(r):
    y = zeros(.75); t = tt(.42); add(y, nrm(lp(white(r, .14), 700)*env_ad(.14, .004, .028)), 0, .9); add(y, sand_thud(r, .15, 120, .03), 0, .5)
    e = seg([(0, 0), (.16, .7), (.27, 1), (.30, .1), (.42, 0)], .42); s = sweep_bp(white(r, .42)+grains(r, .42, 240, lambda q: bubble(q, q.uniform(5, 13), .2), (.1, 1))*2, np.interp(t, [0, .27, .42], [260, 760, 1300]), 4)*e; add(y, nrm(s), .16, .85); add(y, udu(r, U(r, 260, 340), .12, .9, .02), .44, .55); add(y, nrm(bubbles(r, .25, 60, 2, 8)), .42, .28); return y
@B('dig.glaze', 6, -23, '凿釉矿：铁凿碰石，晶屑溅落')
def _(r):
    y = zeros(.6); add(y, iron(r, U(r, 2300, 2900), .45, .85, .25), 0, .5); add(y, stoneware(r, U(r, 900, 1200), .15, .8, .3), 0, .8)
    for i in range(6): add(y, shard(r, U(r, 0, .02)), .04+r.gamma(2, .05), U(r, .1, .3))
    return y
@B('shard.pick', 6, -25, '拾碎片入筐')
def _(r):
    y = zeros(.55)
    for i in range(4): s = U(r, .02, .3); add(y, shard(r, s, bool(r.integers(0, 3))), .01+.055*i+U(r, 0, .03), U(r, .4, .9)*(1-.12*i))
    add(y, nrm(bp(white(r, .2), 700, 3500, 1)*env_ad(.2, .03, .05)), .1, .12); return y
@B('drop.clay', 6, -24, '投料：泥团入仓')
def _(r):
    y = zeros(.55); add(y, nrm(lp(white(r, .2), 850)*env_ad(.2, .003, .035)), 0, .9); add(y, sand_thud(r, .25, 88, .05), 0, .9); add(y, stoneware(r, U(r, 260, 330), .3, .3, .4, air=.5), .006, .4); add(y, nrm(lp(white(r, .15), 1100)*env_ad(.15, .003, .025)), U(r, .11, .15), .45); return y
@B('drop.glaze', 6, -23, '投料：釉料入缸，叮然有声')
def _(r):
    y = zeros(1.); st = r.choice([0, 3, 5])
    for i, k in enumerate([0, 7]): add(y, porcelain(r, note(st+k, 1175), .6, .75, .04), .06*i, [.8, .5][i])
    add(y, nrm(grains(r, .5, 130*env_ad(.5, .02, .12)+1, lambda q: shard(q, q.uniform(0, .015)), (.05, 1), 2.5)), .01, .28); return y
@B('build.place', 5, -20, '放下地基')
def _(r):
    y = zeros(.8); add(y, sand_thud(r, .4, 72, .07), 0, 1.); add(y, sand_step(r, .3, .2, .8, .06), 0, .6); add(y, stoneware(r, U(r, 260, 320), .4, .4, .2, air=.5), .01, .7); add(y, stoneware(r, U(r, 400, 480), .25, .5, .2), U(r, .09, .13), .4); return y
@B('build.work', 8, -26, '营造：叠砖、拍泥、敲楔')
def _(r):
    y = zeros(.6); k = r.integers(0, 3)
    if k == 0: add(y, stoneware(r, U(r, 480, 760), .22, .55, .15), 0, .9); add(y, scrape(r, .16, 900, False, env_ad(.16, .04, .04), 200), .06, .3); add(y, stoneware(r, U(r, 480, 760), .2, .5, .2), .22, .5)
    elif k == 1:
        for i in range(2): add(y, nrm(lp(white(r, .12), 1100)*env_ad(.12, .002, .02)), .16*i, .8-.2*i); add(y, udu(r, U(r, 190, 240), .12, .2, .03), .16*i, .4)
    else:
        for i in range(2): add(y, wood(r, U(r, 480, 620)*(1+.05*i), .2, .6), .19*i, .8-.15*i)
    return y
@B('build.done.xt', 4, -17, '汐庭建成：瓷磬三声', wet=.2, size=1.3)
def _(r):
    y = zeros(2.4); add(y, sand_thud(r, .3, 80, .05), 0, .5)
    for i, st in enumerate([0, 7, 12]): add(y, porcelain(r, note(st, D4*2), 1.8, .5, 0, eta=.0011), .15*i, [.6, .6, .8][i]); add(y, bronze(r, note(st, D4*2), 1.8, .3, .4), .15*i, .28)
    return y
@B('build.done.js', 4, -16.5, '烬山建成：陶鼓三击，火起', wet=.2, size=1.3)
def _(r):
    y = zeros(2.); 
    for i, st in enumerate([0, 0, -5]): add(y, udu(r, note(st, D4*.5), .7, .12, .16+.05*i), .17*i, [.7, .7, 1.][i]); add(y, stoneware(r, note(st, D4*1.5), .4, .5, .05), .17*i, .55)
    add(y, nrm(flame(r, 1.4, .9)*env_ad(1.4, .08, .35)), .36, .35); return y
@B('wall.build', 5, -24, '夯土：木杵下沉')
def _(r):
    y = zeros(.6)
    for i in range(2): add(y, sand_thud(r, .25, U(r, 90, 110), .04), .24*i, .9-.15*i); add(y, wood(r, U(r, 240, 300), .15, .25), .24*i, .35); add(y, sand_step(r, .14, .3, .5), .24*i, .35)
    return y
@B('gate.move', 4, -21, '窑门开合')
def _(r):
    y = zeros(1.4); add(y, scrape(r, 1.05, 260, False, seg([(0, 0), (.12, 1), (.9, .8), (1.05, 0)], 1.05), 120), 0, .7); add(y, nrm(lp(colored(r, 1.05, -1), 300)*seg([(0, 0), (.1, 1), (.95, .7), (1.05, 0)], 1.05)), 0, .5); add(y, stoneware(r, 190, .3, .4, .2, air=.6), 1.03, .9); return y
@B('research.done.xt', 4, -18, '汐庭研成', wet=.2)
def _(r):
    y = zeros(2.); [add(y, porcelain(r, note(st, D4*4), 1.2, .6, 0, eta=.0011), .11*i, .6+.06*i) for i, st in enumerate([0, 5, 7, 12])]; return y
@B('research.done.js', 4, -18, '烬山研成', wet=.2)
def _(r):
    y = zeros(1.8); [add(y, stoneware(r, note(st, D4*2), .7, .5, 0, eta=.004, air=.6), .14*i, .7+.08*i) for i, st in enumerate([0, 5, 7])]; add(y, crackle(r, 1.2, 40), .3, .2); return y
def ageup(r, glazed):
    sec = 6.; y = zeros(sec); t = tt(sec); e = seg([(0, 0), (1.6, 1), (1.9, .35), (4.5, .12), (sec, 0)], sec); y += .55*nrm(kiln_roar(r, sec, 1.)*e)
    add(y, udu(r, note(0, D4*.25), 1.5, .15, .45), 1.62, .9); add(y, sand_thud(r, .8, 46, .2), 1.62, .8); add(y, bronze(r, note(-12, D4*2), 4.2, .3, .8), 1.62, .6)
    for i, st in enumerate([0, 7, 12, 15, 19]): add(y, porcelain(r, note(st, D4*2), 2.2, .55, 0, eta=.0011) if glazed else stoneware(r, note(st, D4), .9, .55, 0, eta=.0035, air=.5), 1.75+.16*i, .42+.03*i)
    add(y, crackle(r, sec, 50*e), 0, .16); return y
B('ageup.xt', 4, -15, '汐庭换火', wet=.22, size=2.)(lambda r: ageup(r, True))
B('ageup.js', 4, -15, '烬山换火', wet=.22, size=2.)(lambda r: ageup(r, False))
# ===================================================== 潮汐与环境（立体声）
def st(fnL): return lambda r: np.stack([fnL(r, 0), fnL(r, 1)])
def tide(r, rising):
    """潮鸣：两只相差数赫兹的巨瓮同时被海风吹响。涨潮自低处升五度并增厚；退潮降五度而渐疏。"""
    sec = 8.5; t = tt(sec); f0 = 73.42; s = r.integers(1 << 30); out = []
    gl = np.interp(t, [0, 2.2, 5.0, sec], [0, 0, 7, 7]) if rising else np.interp(t, [0, 2.2, 5.0, sec], [7, 7, 0, 0])
    k = n_of(.5); gl = np.convolve(np.pad(gl, k, 'edge'), np.hanning(k)/np.hanning(k).sum(), 'same')[k:-k]
    e = seg([(0, 0), (1.3, .75), (2.6, .8), (5., 1.), (6.4, .6), (sec, 0)], sec) if rising else seg([(0, 0), (.9, 1.), (2.6, .85), (5., .6), (6.6, .35), (sec, 0)], sec)
    for c in (0, 1):
        q = np.random.default_rng(s+c); y = zeros(sec)
        for det, g in [(-.42 if c else -.30, 1), (.55 if c else .38, .8)]:
            f = f0*2**(gl/12)+det; ph = TAU*np.cumsum(f)/SR; vib = 1+.10*np.sin(TAU*.7*t+q.uniform(0, 6))
            for h, a in enumerate([1, .42, .30, .12, .08, .04]): y += g*a*np.sin((h+1)*ph+q.uniform(0, 1))*e**(1+.35*h)*vib
            y += g*1.3*nrm(sweep_bp(colored(q, sec, -.4), f*2, 11))*e+g*.6*nrm(sweep_bp(colored(q, sec, -.4), f*3.01, 14))*e
        sea = nrm(sweep_bp(colored(q, sec, -.6), 300+(900 if rising else 700)*np.interp(t, [0, 5, sec], [0, 1, .6] if rising else [1, .4, 0]), .5)*(e**1.3)); y = nrm(y)+.32*sea
        for at in ([5.0] if rising else [.05]): add(y, bronze(q, D4*(1 if rising else 1.498), 3.2, .15, .5), at, .22)
        out.append(y)
    return np.stack(out)
B('tide.rise', 4, -17, '涨潮低鸣', stereo=True, hpf=26, wet=.16, size=2.5)(lambda r: tide(r, True))
B('tide.fall', 4, -17.5, '退潮低鸣', stereo=True, hpf=26, wet=.16, size=2.5)(lambda r: tide(r, False))
@B('tide.warn', 4, -21, '潮汛将至：水滴落瓮，一声比一声近', wet=.25, size=1.8)
def _(r):
    y = zeros(2.6)
    for i in range(3): add(y, bubble(r, 3260/note([0, 3, 7][i], D4*2), .5, .3, .25), .42*i, .55+.15*i); add(y, porcelain(r, note([0, 3, 7][i], D4*2), 1.2, .3, .02), .42*i+.012, .3+.1*i); add(y, udu(r, 73, .5, .1, .2), .42*i, .22)
    return y
def sea(r, hi):
    sec = 19.; o = []; sw = [(U(r, 0, 1), U(r, .8, 1.2)) for _ in range(8)]
    for c in (0, 1):
        q = np.random.default_rng(int(r.integers(1 << 30))); t = tt(sec); y = .35*nrm(lp(colored(q, sec, -1.3), 420)); per = 4.7 if hi else 6.2
        for i, (ph, a) in enumerate(sw):
            at = (i+ph*.6)*per*.55+c*.09-2.5; L = 5.5; tl = tt(L); e = seg([(0, 0), (1.3, .5), (1.9, 1), (2.8, .55), (L, 0)], L)
            fc = np.interp(tl, [0, 1.8, L], [380, 1500 if hi else 1900, 3200]); w = sweep_bp(colored(q, L, -.3), fc, .5)*e
            w = nrm(w)+.35*nrm(bp(white(q, L), 2500, 9000, 1)*np.interp(tl, [0, 1.7, 2.3, L], [0, .1, 1, 0])**1.5)+(.2 if hi else .1)*nrm(bubbles(q, L, 60*e+1, 1.5, 8)); add(y, w, at, a*(.8 if hi else .42))
        o.append(y)
    return np.stack(o)
B('amb.sea.low', 4, -32, '低潮：远浪与滩涂水泡', loop=True, stereo=True, xf=3.)(lambda r: sea(r, False))
B('amb.sea.high', 4, -28, '高潮：近岸涌浪', loop=True, stereo=True, xf=3.)(lambda r: sea(r, True))
@B('amb.wind', 4, -34, '海风过台地', loop=True, stereo=True, xf=2.5)
def _(r):
    sec = 16.; g = slow(r, sec, .6, .15, 1); g2 = slow(r, sec, .6, .15, 1)
    return np.stack([nrm(sweep_bp(colored(r, sec, -.8), 260+520*(.75*g+.25*x), .8)*(.75*g+.25*x)**1.5)+.12*nrm(sweep_bp(white(r, sec), 900+700*x, 9)*x**3) for x in (g2, 1-g2*.8)])
@B('amb.flats', 6, -33, '滩涂零星水泡')
def _(r): return nrm(bubbles(r, 1.6, 16*seg([(0, .2), (.4, 1), (1.6, 0)], 1.6), 2.5, 11, 1.4))
@B('drown.tick', 5, -23, '没顶：气泡急冒')
def _(r):
    y = zeros(1.); e = seg([(0, 0), (.05, 1), (.5, .5), (1., 0)], 1.); y += nrm(bubbles(r, 1., 75*e, 3, 15, 1.4)); add(y, porcelain(r, U(r, 700, 900), .3, .3, .8), 0, .3); return lp(y, 3800, 1)
@B('shard.wash', 4, -23, '潮卷碎片')
def _(r):
    sec = 2.2; e = seg([(0, 0), (.6, 1), (1.3, .7), (sec, 0)], sec); return .8*nrm(sweep_bp(colored(r, sec, -.3), 500+900*e, .6)*e)+.5*nrm(grains(r, sec, 38*e, lambda q: lp(shard(q, q.uniform(.02, .3)), 3500, 1), (.1, 1)))
# ===================================================== 移动与队伍循环
def march(r, step, sec, rate):
    o = zeros(sec+.4); ts = np.arange(0, sec, 1/rate)
    for x in ts: add(o, step(r), x+r.exponential(.3/rate), r.uniform(.2, 1.)**1.3)
    return o[:n_of(sec)]
def _sx(r, k=[0]): return BANKS['step.xt.dry']['fn'](r)
def _sj(r): return BANKS['step.js.dry']['fn'](r)
B('march.xt', 4, -30, '汐庭大队行进循环', loop=True, xf=.6)(lambda r: march(r, _sx, 5.6, 34)+.05*0)
B('march.js', 4, -29, '烬山大队行进循环', loop=True, xf=.6)(lambda r: march(r, _sj, 5.6, 30))
@B('glide.gourd', 4, -29, '浮葫滑行循环', loop=True, xf=.8)
def _(r): sec = 5.8; m = slow(r, sec, 2, .3, 1); return .7*nrm(sweep_bp(colored(r, sec, -.5), 380+500*m, .7)*m)+.5*nrm(bubbles(r, sec, 34*m, 2, 10))
@B('roll.dragon', 4, -25, '龙窑炮滚木循环', loop=True, xf=.8)
def _(r):
    sec = 5.8; t = tt(sec); m = .6+.4*np.sin(TAU*1.1*t)**2; y = .9*nrm(lp(colored(r, sec, -1.2), 190)*m)+.5*nrm(grains(r, sec, 13*m, lambda q: wood(q, q.uniform(140, 260), .25, .25), (.1, 1)))+.25*nrm(grains(r, sec, 900*m, sand_grain(900, 5000), (.03, 1), 3))+.2*scrape(r, sec, 300, False, m, 60); return y
@B('sunken.loop', 4, -24, '沉窑开启中：海底余火与低瓮和鸣', loop=True, stereo=True, xf=1.5)
def _(r):
    sec = 9.5; t = tt(sec); o = []
    for c in (0, 1):
        q = np.random.default_rng(int(r.integers(1 << 30))); y = nrm(kiln_roar(q, sec, .7))*.7
        for f, a in [(73.42, 1), (110., .6), (146.8, .35), (220., .18)]: y += a*.5*np.sin(TAU*(f+(.21 if c else -.17))*t+q.uniform(0, 6))*(.7+.3*np.sin(TAU*.31*t+c+f))
        y += .15*nrm(bubbles(q, sec, 9, 4, 16)); o.append(y)
    return np.stack(o)
@B('sunken.tick', 4, -22, '开窑进度：封砖落下一层')
def _(r):
    y = zeros(1.4); add(y, scrape(r, .4, 210, False, env_ad(.4, .1, .1), 100), 0, .5); add(y, stoneware(r, U(r, 150, 180), .6, .4, .1, air=.7), .3, 1.); add(y, bronze(r, D4, 1., .2, .4), .32, .3); return y
@B('sunken.done', 4, -13.5, '沉窑大开', wet=.24, size=2.5)
def _(r):
    y = zeros(6.); add(y, fracture(r, 2, False), 0, .5); add(y, nrm(kiln_roar(r, 5., 1.)*seg([(0, 0), (.4, 1), (2., .5), (5., 0)], 5.)), .2, .6); add(y, sand_thud(r, .9, 44, .25), .3, .9)
    for i, s_ in enumerate([-12, 0, 7, 12, 19]): add(y, bronze(r, note(s_, D4*2), 4., .3, .8), .4+.13*i, .5)
    add(y, BANKS['kiln.open']['fn'](r), 1., .5); return y
# ===================================================== 警报四级：同一只磬，敲法不同
@B('alert.1', 4, -20, '一级告知：瓷磬一声', wet=.22)
def _(r): y = zeros(1.5); add(y, porcelain(r, note(7, D4*2), 1.3, .45, 0, eta=.0011), 0, .8); add(y, bronze(r, note(7, D4*2), 1.3, .3, .3), 0, .25); return y
@B('alert.2', 4, -18, '二级提醒：两声上行', wet=.22)
def _(r):
    y = zeros(1.8); [(add(y, porcelain(r, note(s_, D4*2), 1.3, .55, 0, eta=.0011), .17*i, .75), add(y, bronze(r, note(s_, D4*2), 1.3, .35, .5), .17*i, .4)) for i, s_ in enumerate([5, 10])]; return y
@B('alert.3', 4, -15.5, '三级遇袭：急叩三声，陶鼓相随', wet=.2)
def _(r):
    y = zeros(1.7)
    for i, s_ in enumerate([12, 12, 7]): add(y, porcelain(r, note(s_, D4*2), 1.1, .85, .02), .125*i, .8); add(y, udu(r, D4*.375, .35, .1, .09), .125*i, .65); add(y, stoneware(r, D4*1.5, .2, .7, .1), .125*i, .35)
    return y
@B('alert.4', 4, -13, '四级告急：大瓮长鸣，磬声连击', wet=.24, size=1.8)
def _(r):
    y = zeros(3.); t = tt(2.4); f = 110*(1-.04*np.exp(-t/.05)); p = TAU*np.cumsum(f)/SR; e = seg([(0, 0), (.05, 1), (.9, .75), (2.4, 0)], 2.4)
    add(y, sum(a*np.sin((k+1)*p)*e**(1+.2*k) for k, a in enumerate([1, .6, .5, .3, .2, .12, .07]))/2+.3*nrm(sweep_bp(white(r, 2.4), 330., 7))*e, 0, .85); add(y, sand_thud(r, .6, 55, .14), 0, .7)
    for i in range(6): add(y, porcelain(r, note([12, 7][i % 2], D4*2), .9, .9, .02), .11*i, .7); add(y, bronze(r, note([12, 7][i % 2], D4*2), .9, .6, .7), .11*i, .3)
    return y
# ===================================================== 界面
UI = dict(wet=.05, size=.5, hpf=90)
@B('ui.click', 5, -27, '点按：指尖轻叩瓷盏', **UI)
def _(r): y = zeros(.14); add(y, porcelain(r, U(r, 1950, 2100), .12, .55, .45), 0, .8); add(y, wood(r, 900, .05, .6), 0, .25); return y
@B('ui.hover', 5, -36, '掠过', **UI)
def _(r): return porcelain(r, U(r, 3600, 3900), .06, .5, .8)
@B('ui.open', 4, -26, '展开', **UI)
def _(r): y = zeros(.5); [add(y, porcelain(r, note(s_, D4*4), .3, .5, .15), .055*i, .7) for i, s_ in enumerate([0, 7])]; add(y, whoosh(r, .16, 900, 2600, 1.2), 0, .12); return y
@B('ui.close', 4, -27, '合上', **UI)
def _(r): y = zeros(.45); [add(y, porcelain(r, note(s_, D4*4), .25, .45, .3), .055*i, .7) for i, s_ in enumerate([7, 0])]; return y
@B('ui.confirm', 4, -23, '确定：盖印', **UI)
def _(r): y = zeros(.7); add(y, wood(r, 260, .15, .3), 0, .8); add(y, udu(r, 146.8, .2, .1, .05), 0, .5); add(y, porcelain(r, note(12, D4*2), .5, .5, .06), .03, .5); return y
@B('ui.error', 4, -23, '不可为：闷罐两叩', **UI)
def _(r): y = zeros(.4); [add(y, stoneware(r, 330*(1-.08*i), .16, .35, .7, air=.4), .10*i, .9) for i in (0, 1)]; return y
@B('ui.queue', 5, -26, '排入窑中', **UI)
def _(r): y = zeros(.3); add(y, stoneware(r, U(r, 560, 620), .15, .5, .3), 0, .8); add(y, porcelain(r, note(0, D4*4), .22, .5, .3), .035, .35); return y
@B('ui.cancel', 4, -26, '撤下', **UI)
def _(r): y = zeros(.3); add(y, stoneware(r, U(r, 480, 520), .15, .4, .5), 0, .8); add(y, scrape(r, .12, 900, False, env_ad(.12, .02, .04), 200), .03, .3); return y
@B('ui.group', 4, -26, '编队', **UI)
def _(r): y = zeros(.4); [add(y, porcelain(r, note(12, D4*2), .2, .6, .3), .06*i, .7) for i in (0, 1)]; add(y, wood(r, 420, .1, .5), 0, .4); return y
@B('ui.select', 6, -30, '框选', **UI)
def _(r): y = zeros(.2); add(y, porcelain(r, U(r, 2500, 2700), .14, .45, .4), 0, .7); return y
@B('order.move', 6, -26, '落点：移动', **UI)
def _(r): y = zeros(.3); add(y, sand_step(r, .1, .2, .1, .02), 0, .3); add(y, porcelain(r, note(r.choice([0, 0, 5]), D4*4), .22, .5, .22), .002, .8); return y
@B('order.attack', 6, -24, '落点：攻击', **UI)
def _(r): y = zeros(.35); add(y, stoneware(r, 440, .15, .8, .2), 0, .6); add(y, porcelain(r, note(-4, D4*4), .25, .9, .15), 0, .7); add(y, nrm(hp(white(r, .02), 2500, 1)*np.exp(-tt(.02)/.0015)), 0, .4); return y
@B('order.rally', 4, -25, '集结点', **UI)
def _(r): y = zeros(.5); add(y, porcelain(r, note(0, D4*4), .3, .5, .15), 0, .7); add(y, porcelain(r, note(5, D4*4), .3, .5, .15), .08, .7); return y
@B('capture.done', 4, -18, '占得灯塔或矿点', wet=.2)
def _(r):
    y = zeros(2.); [add(y, porcelain(r, note(s_, D4*2), 1.4, .55, 0, eta=.0011), .2*i, .7) for i, s_ in enumerate([0, 5, 7])]; add(y, sand_thud(r, .3, 80, .06), .4, .5); return y
@B('reveal.bell', 4, -18, '潮钟远闻', wet=.3, size=2.5)
def _(r): y = zeros(3.6); add(y, bronze(r, D4, 3.4, .25, 1.), 0, .9); add(y, porcelain(r, D4*2, 2., .4, 0, eta=.0011, wall=1.5), .002, .4); return y

# ===================================================== 单位应答：每种单位是一件会出声的器物
ACK = {  # id: (阵营, 音级, 基准频率, 点缀)
 'xt_worker': ('xt', 7, D4*4, 'pot'), 'xt_spear': ('xt', 0, D4*4, 'wood'), 'xt_sling': ('xt', 3, D4*4, 'beads'), 'xt_heron': ('xt', 10, D4*4, 'beak'),
 'xt_ewer': ('xt', 5, D4*4, 'water'), 'xt_lotus': ('xt', 0, D4*2, 'petal'), 'xt_gourd': ('xt', 5, D4*2, 'gourd'), 'xt_urn': ('xt', 0, D4, 'deep'),
 'js_worker': ('js', 7, D4*2, 'wood'), 'js_jar': ('js', 0, D4*2, 'lid'), 'js_ember': ('js', 5, D4*2, 'tongs'), 'js_tile': ('js', 3, D4*2, 'string'),
 'js_rhino': ('js', 0, D4, 'snort'), 'js_mason': ('js', 10, D4*2, 'trowel'), 'js_dragon': ('js', -5, D4, 'roar'), 'js_walker': ('js', -12, D4, 'roar')}
def garnish(r, k):
    if k == 'pot': return porcelain(r, U(r, 900, 1000), .15, .3, .8)*.8
    if k == 'wood': return wood(r, U(r, 430, 520), .16, .5)
    if k == 'beads': return nrm(grains(r, .16, 110, lambda q: porcelain(q, q.uniform(4200, 6000), .05, .9, .3), (.2, 1)))*.6
    if k == 'beak': return np.pad(porcelain(r, 3400, .05, .95, .3), (0, 2400))+np.pad(porcelain(r, 3700, .05, .95, .3), (n_of(.03), 2400-n_of(.03)))*.7
    if k == 'water': return nrm(bubbles(r, .3, 38, 2.4, 6, 1.2))*.8
    if k == 'petal': y = zeros(.4); [add(y, porcelain(r, note(s_, D4*8), .25, .7, .1), .035*i, .5) for i, s_ in enumerate([0, 3, 7, 10])]; return y
    if k == 'gourd': return udu(r, U(r, 170, 185), .35, .6, .07)
    if k == 'deep': y = zeros(.8); add(y, udu(r, 73.4, .7, .25, .18), 0, 1.); add(y, nrm(bubbles(r, .5, 20, 6, 16)), .1, .25); return y
    if k == 'lid': return iron(r, U(r, 700, 800), .2, .5, .5)*.5
    if k == 'tongs': y = zeros(.2); [add(y, iron(r, U(r, 1900, 2200), .12, .8, .4), .04*i, .6) for i in (0, 1)]; return y
    if k == 'string': return string_twang(r, 110, .22)*.7
    if k == 'snort': n = colored(r, .35, -.5)*env_ad(.35, .03, .08); return nrm(sweep_bp(n, 280, 3)+.6*sweep_bp(n, 800, 4))
    if k == 'trowel': return iron(r, U(r, 2300, 2500), .25, .7, .2)*.6
    if k == 'roar': return nrm(kiln_roar(r, .6, .8)*env_ad(.6, .06, .14))
def ack(r, uid, intent):
    fac, sd, base, g = ACK[uid]; f = note(sd, base); y = zeros(1.0 if intent else .8)
    hit = (lambda fr, h, m: porcelain(r, fr, .55, h, m, wall=1.+.4*(base < 400))) if fac == 'xt' else (lambda fr, h, m: stoneware(r, fr, .45, h, m, eta=.0055, air=.7))
    if intent == 'select': add(y, hit(f, .5, .06), 0, .85); add(y, garnish(r, g), U(r, .045, .065), .42)
    elif intent == 'move': add(y, hit(f, .5, .15), 0, .6); add(y, hit(f*2**(5/12), .55, .06), .10, .85); add(y, garnish(r, g), .15, .3)
    else: add(y, hit(f, .85, .1), 0, .9); add(y, hit(f*2**(-2/12), .9, .06), .085, .9); add(y, garnish(r, g), .0, .35); add(y, nrm(hp(white(r, .02), 1800, 1)*np.exp(-tt(.02)/.002)), .085, .3)
    return y
for uid in ACK:
    for it, zh in [('select', '选中'), ('move', '领命'), ('attack', '领战')]:
        B(f'ack.{uid}.{it}', 4, {'select': -25, 'move': -25, 'attack': -23}[it], f'应答 {uid}，{zh}', wet=.08)(lambda r, uid=uid, it=it: ack(r, uid, it))

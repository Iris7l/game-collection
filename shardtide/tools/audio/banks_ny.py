"""泥裔的声音：没有烧过的湿泥，挨打是闷响，碎开是散落的泥块和水。乐音用陶腔、芦管与蚌壳。"""
from banks import *
def squelch(r, sec=.2, f0=420, f1=1300, q=5):
    t = tt(sec); fc = np.interp(t, [0, sec*.35, sec], [f0, f0*1.25, f1]); return nrm(sweep_bp(colored(r, sec, -.5), fc, q)*env_ad(sec, sec*.18, sec*.22)+.35*bubbles(r, sec, 90, 2.5, 8))
def slap(r, sec=.22, f=150, w=.5):
    """巴掌大的湿泥拍在东西上：低沉的一拍，加一层黏糊的中频。"""
    y = zeros(sec); add(y, sand_thud(r, min(sec, .2), f, .022+.03*w), 0, .9); add(y, nrm(bp(white(r, sec), 260, 1700-500*w, 1)*env_ad(sec, .0015, .016+.018*w)), 0, .75); add(y, squelch(r, min(sec-.02, .16), 380, 900), .015, .30); return nrm(y)
def dry_crumb(r, sec, rate): return nrm(grains(r, sec, rate, lambda q: lp(shard(q, q.uniform(.05, .5), False), 2600), (.05, 1), 2.6))
def shell(r, f=1500, sec=.14): return nrm(porcelain(r, f, sec, .75, .55, wall=1.4, eta=.004)+.5*wood(r, f*.6, sec, .5)[:n_of(sec)])
def reed(r, f, sec=.5, att=.04):
    t = tt(sec); v = 1+.006*np.sin(TAU*5.2*t+r.uniform(0, 6))*np.clip(t/.15, 0, 1); p = TAU*np.cumsum(f*v*(1-.03*np.exp(-t/.03)))/SR; y = np.sin(p)+.42*np.sin(3*p)+.16*np.sin(5*p)+.05*np.sin(2*p); e = np.clip(t/att, 0, 1)*np.clip((sec-t)/(sec*.35), 0, 1)
    return nrm(y*e+.18*nrm(sweep_bp(white(r, sec), f*2.1, 3))*e)
for wetname, w in [('dry', 0.), ('wet', .9)]:
    def f_ny(r, w=w): y = zeros(.28); add(y, sand_step(r, .2, max(w, .35), .4), 0, .7); add(y, slap(r, .16, U(r, 150, 190), .3), .004, .55); add(y, squelch(r, .12, 500, 1500), U(r, .05, .08), .35+.25*w); return y
    B(f'step.ny.{wetname}', 6, -27, '泥裔脚步')(f_ny)
@B('step.ny.water', 6, -26, '泥裔涉水')
def _(r): y = zeros(.44); add(y, splash(r, .42, U(r, .14, .24), .7), 0, .9); add(y, squelch(r, .14, 400, 900), .03, .3); return y
for nm, L_, f, w in [('light', -25, 210, .2), ('mid', -21, 160, .5), ('heavy', -17.5, 112, .9)]:
    def f_h(r, f=f, w=w): y = zeros(.45); add(y, slap(r, .26, U(r, .9, 1.12)*f, w), 0, 1.); add(y, squelch(r, .18+.1*w, 350, 1000), .02, .35+.2*w); add(y, dry_crumb(r, .3, 40+60*w), .03, .18+.1*w); return y
    B(f'hit.ny.{nm}', 6, L_, '湿泥受击')(f_h)
for k, z in enumerate('smlx'):
    def f_s(r, k=k):
        s = [.8, 1.1, 1.6, 2.4][k]; y = zeros(s); add(y, slap(r, .3, [150, 112, 84, 62][k]*U(r, .92, 1.1), .5+.25*k), 0, 1.); add(y, squelch(r, .3+.12*k, 300, 760), .03, .5)
        for i in range(4+5*k): add(y, slap(r, .16, U(r, 130, 260), .2), .06+r.gamma(1.6, .07*(1+.6*k)), U(r, .12, .45))
        add(y, dry_crumb(r, s*.8, seg([(0, 220), (s*.3, 90), (s*.8, 4)], s*.8)), .04, .35); add(y, nrm(bubbles(r, s*.6, 45, 2, 9)), .08, .22); return y
    B(f'shatter.ny.{z}', [6, 5, 5, 4][k], [-19, -17, -15.5, -14][k], '泥身散开', wet=.13, size=1+.35*k)(f_s)
@B('spawn.ny', 5, -22, '捏成一个人：按两下，站起来')
def _(r): y = zeros(.9); add(y, slap(r, .2, 170, .3), 0, .7); add(y, slap(r, .2, 200, .3), .14, .6); add(y, squelch(r, .3, 300, 1500), .27, .7); add(y, udu(r, U(r, 150, 170), .4, .5, .08), .42, .5); return y
@B('atk.mud', 6, -24, '泥拳')
def _(r): y = zeros(.3); add(y, nrm(bp(white(r, .1), 300, 1800, 1)*env_ad(.1, .03, .02)), 0, .3); add(y, slap(r, .24, U(r, 150, 200), .4), .04, .9); return y
@B('atk.bite', 6, -23, '滩鳗扑咬')
def _(r): y = zeros(.35); add(y, splash(r, .3, .14, 1.1), 0, .5); add(y, shell(r, U(r, 900, 1150), .1), .05, .7); add(y, slap(r, .2, 210, .2), .055, .6); return y
@B('atk.claw', 6, -21, '泥蟹合螯')
def _(r): y = zeros(.4); add(y, shell(r, U(r, 620, 740), .2), 0, .9); add(y, shell(r, U(r, 980, 1200), .12), .028, .7); add(y, slap(r, .24, 120, .7), .03, .7); return y
@B('atk.slam', 5, -17, '泥丘砸地', size=1.5)
def _(r): y = zeros(.9); add(y, slap(r, .4, 74, 1.), 0, 1.); add(y, sand_thud(r, .4, 56, .1), 0, .8); add(y, splash(r, .6, .5, .6), .02, .4); add(y, dry_crumb(r, .6, 90), .06, .3); return y
@B('reed.launch', 6, -25, '吹管吐出泥丸')
def _(r): y = zeros(.3); t = tt(.12); add(y, nrm(sweep_bp(white(r, .12), np.interp(t, [0, .03, .12], [900, 1700, 700]), 3)*env_ad(.12, .008, .022)), 0, .8); add(y, udu(r, U(r, 300, 340), .2, .8, .035), .004, .7); return y
@B('mud.launch', 5, -20, '泥弹出膛', size=1.3)
def _(r): y = zeros(.6); add(y, udu(r, U(r, 88, 100), .5, .9, .10), 0, 1.); add(y, squelch(r, .3, 260, 1400), .01, .55); return y
@B('mud.hit', 6, -21, '泥弹落地')
def _(r):
    y = zeros(.5); add(y, slap(r, .3, U(r, 110, 150), .7), 0, 1.); add(y, squelch(r, .3, 280, 800), .02, .5)
    for _i in range(5): add(y, slap(r, .14, U(r, 150, 260), .2), .05+r.gamma(1.5, .06), U(r, .1, .35))
    return y
@B('burrow', 4, -18, '钻进潜口，又从另一头冒出来', size=1.4)
def _(r): y = zeros(1.6); add(y, squelch(r, .5, 700, 220), 0, .8); add(y, nrm(bubbles(r, .9, 60, 4, 14)), .2, .6); add(y, udu(r, 82, .6, -.3, .16), .1, .7); add(y, slap(r, .3, 120, .6), .85, .7); add(y, splash(r, .5, .3, .7), .9, .5); return y
@B('build.done.ny', 4, -17, '泥裔建成：三声陶腔，水落', wet=.2, size=1.3)
def _(r): y = zeros(1.6); [add(y, udu(r, 98*2**(s_/12), .6, .3, .13), .19*i, .9) for i, s_ in enumerate([0, 0, 7])]; [add(y, slap(r, .2, 130, .5), .19*i, .5) for i in range(3)]; add(y, nrm(bubbles(r, .8, 30, 2, 8)), .5, .3); return y
@B('research.done.ny', 4, -19, '泥裔研成', wet=.2)
def _(r): y = zeros(1.7); [add(y, reed(r, note(s_, D4), .42, .03), .17*i, .6) for i, s_ in enumerate([0, 3, 7])]; add(y, shell(r, 1300, .2), 0, .4); add(y, shell(r, 1700, .2), .34, .4); add(y, udu(r, 110, .5, .3, .12), .34, .5); return y
@B('ageup.ny', 4, -15.5, '泥裔升汛', wet=.22, size=2.)
def _(r):
    y = zeros(4.2); [add(y, udu(r, f, .9, .3, .2), a, .9) for a, f in [(0, 73.4), (.5, 73.4), (1., 98), (1.5, 110)]]; add(y, splash(r, 1.6, .9, .6), 1.5, .5); add(y, nrm(bubbles(r, 2., 60, 3, 14)), 1.2, .35)
    [add(y, reed(r, note(s_, D4), 2.2, .25), 1.5, .34) for s_ in (0, 7, 12)]; [add(y, shell(r, U(r, 1100, 1800), .2), 1.5+.12*i, .3) for i in range(6)]; return y
B('march.ny', 4, -29, '泥裔大队行进循环', loop=True, xf=.6)(lambda r: march(r, BANKS['step.ny.wet']['fn'], 5.2, 34))
NACK = {'ny_worker': (7, D4*2, 'shell'), 'ny_clod': (0, D4, 'slap'), 'ny_reed': (5, D4*2, 'reed'), 'ny_eel': (3, D4, 'hiss'), 'ny_crab': (-5, D4, 'claw'), 'ny_shaper': (10, D4, 'pat'), 'ny_toad': (-7, D4/2, 'croak'), 'ny_mound': (-12, D4/2, 'deep')}
def ngar(r, k):
    if k == 'shell': return shell(r, U(r, 1300, 1600))
    if k == 'slap': return slap(r, .2, 180, .3)
    if k == 'reed': return reed(r, note(0, D4*2), .22, .02)
    if k == 'hiss': return nrm(bp(white(r, .28), 1600, 5200, 1)*env_ad(.28, .06, .05))*.6
    if k == 'claw': y = zeros(.2); [add(y, shell(r, U(r, 700, 950), .1), .05*i, .8) for i in (0, 1)]; return y
    if k == 'pat': y = zeros(.3); [add(y, slap(r, .1, 230, .1), .07*i, .7) for i in range(3)]; return y
    if k == 'croak': t = tt(.35); p = np.sin(TAU*np.cumsum(np.interp(t, [0, .35], [120, 92]))/SR); return nrm(bp(np.sign(p)*np.abs(p)**.3*(.5+.5*np.sin(TAU*26*t)), 150, 1300, 1)*env_ad(.35, .04, .12))
    return nrm(bubbles(r, .6, 26, 6, 18))
def nack(r, uid, it):
    st, base, g = NACK[uid]; f = note(st, base); y = zeros(1.); h = lambda q, m: udu(r, q, .5, .22+.2*m, .10)
    if it == 'select': add(y, h(f, 0), 0, .8); add(y, ngar(r, g), .05, .5)
    elif it == 'move': add(y, h(f, 0), 0, .6); add(y, h(f*2**(5/12), 0), .11, .8); add(y, ngar(r, g), .16, .35)
    else: add(y, slap(r, .2, 170, .4), 0, .7); add(y, h(f*2**(7/12), 1), .02, .8); add(y, h(f*2**(5/12), 1), .10, .8); add(y, ngar(r, g), .03, .5)
    return y
for uid in NACK:
    for it in ('select', 'move', 'attack'): B(f'ack.{uid}.{it}', 4, {'select': -25, 'move': -25, 'attack': -23}[it], uid, wet=.08)(lambda r, uid=uid, it=it: nack(r, uid, it))

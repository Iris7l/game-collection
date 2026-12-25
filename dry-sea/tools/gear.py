"""手持物。握点在原点，刃尖朝 +z，刀刃朝 -y。材质名直接对应服装材质。"""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from kit import *
reset()
def go(n, fn): k = Kit(len(n) * 7 + 1); fn(k); k.obj(n)
def blade(k, prof, th, m='metal'):
    """prof: [(z, 背 y, 刃 y)]，刃口收薄"""
    for (z0, b0, e0), (z1, b1, e1) in zip(prof, prof[1:]):
        for s in (-1, 1):
            m0, m1 = b0 + (e0 - b0) * .62, b1 + (e1 - b1) * .62; q = [((s * th, b0, z0), (s * th, m0, z0), (s * th, m1, z1), (s * th, b1, z1)), ((s * th, m0, z0), (0, e0, z0), (0, e1, z1), (s * th, m1, z1))]
            for j, p in enumerate(q): k.quad(*(p if s < 0 else p[::-1]), m, col=(.2 + .7 * j, 1, .9 * j), o=(0, 0))
        k.quad((-th, b0, z0), (-th, b1, z1), (th, b1, z1), (th, b0, z0), m)
def grip(k, a, b, r=.016): k.tube([(0, 0, a), (0, 0, b)], r, 'leather', n=8, cap=True); [k.tube([(0, 0, a + (b - a) * i / 6), (0, 0, a + (b - a) * i / 6 + .008)], r + .003, 'leather', n=8) for i in range(1, 6)]
def dagger(k): grip(k, -.07, .06, .014); k.box(0, 0, .06, .03, .10, .016, 'metal'); blade(k, [(.075, .018, -.022), (.22, .016, -.026), (.33, .012, -.016), (.40, -.004, -.005)], .004)
def cleaver(k): grip(k, -.11, .10); k.box(0, -.01, .10, .034, .11, .018, 'metal'); blade(k, [(.118, .018, -.030), (.35, .020, -.045), (.60, .022, -.068), (.72, .010, -.075), (.80, -.045, -.055)], .005); k.tube([(0, 0, -.11), (0, 0, -.135)], .022, 'metal', cap=True); k.box(0, .02, .52, .013, .014, .1, 'rope')
def glaive(k): k.tube([(0, 0, -.95), (0, .004, 0), (0, 0, .95)], .017, 'wood', n=8, cap=True); [k.tube([(0, 0, z), (0, 0, z + .13)], .021, 'leather', n=8) for z in (-.32, .10)]; k.tube([(0, 0, .82), (0, 0, 1.0)], .024, 'metal', n=8); blade(k, [(.98, .014, -.030), (1.14, .030, -.055), (1.32, .020, -.050), (1.52, -.022, -.026)], .006); blade(k, [(1.05, .10, .02), (1.10, .13, .02), (1.13, .15, .03)], .006); k.tube([(0, 0, -.95), (0, 0, -1.02)], .02, 'metal', r1=.004)
def maul(k): k.tube([(0, 0, -.45), (0, 0, .62)], .019, 'wood', n=8, cap=True); k.tube([(0, 0, -.40), (0, 0, -.12)], .023, 'leather', n=8); k.box(0, 0, .56, .11, .27, .12, 'metal'); [k.box(0, y, .55, .125, .03, .14, 'metal') for y in (-.13, .13)]; k.tube([(0, 0, .68), (0, 0, .72)], .03, 'metal', cap=True)
def crossbow(k): k.box(0, 0, -.28, .045, .055, .78, 'wood'); k.box(0, .045, -.30, .04, .09, .16, 'wood'); [k.tube([(0, -.01, .44), (s * .16, -.01, .42), (s * .34, -.01, .31)], .016, 'metal', n=6, r1=.008) for s in (-1, 1)]; [k.tube([(s * .34, -.01, .31), (0, -.035, .10)], .003, 'rope', n=4) for s in (-1, 1)]; k.tube([(0, -.035, .08), (0, -.035, .52)], .006, 'wood', n=5, r1=.004); k.box(0, .05, -.02, .012, .07, .03, 'metal'); k.tube([(-.05, 0, .47), (-.05, 0, .54), (.05, 0, .54), (.05, 0, .47)], .008, 'metal', n=5)
def pick(k): k.tube([(0, 0, -.40), (0, 0, .48)], .018, 'wood', n=8, cap=True); k.tube([(0, .30, .40), (0, .15, .46), (0, 0, .48), (0, -.15, .46), (0, -.30, .39)], .020, 'metal', n=6, r1=.008); k.box(0, 0, .44, .05, .08, .07, 'metal')
def lantern(k): k.tube([(0, 0, 0), (0, 0, -.12)], .006, 'metal', n=5); k.box(0, 0, -.32, .12, .12, .02, 'metal'); k.box(0, 0, -.30, .085, .085, .14, 'glow'); k.box(0, 0, -.16, .13, .13, .025, 'metal'); [k.box(x, y, -.31, .012, .012, .16, 'metal') for x in (-.05, .05) for y in (-.05, .05)]
def sack(k): k.tube([(0, 0, -.22), (0, 0, -.12), (0, .02, .08), (0, 0, .2), (0, 0, .28)], .2, 'cloth', n=12, r1=.10, cap=True); k.tube([(0, 0, .22), (0, 0, .25)], .13, 'rope', n=10)
def bolt(k): k.tube([(0, 0, -.2), (0, 0, .2)], .007, 'wood', n=5, cap=True); k.tube([(0, 0, .2), (0, 0, .26)], .011, 'metal', n=5, r1=.002)
def broom(k): k.tube([(0, 0, -.5), (0, 0, .7)], .014, 'wood', n=6, cap=True); k.tube([(0, 0, -.45), (0, 0, -.85)], .035, 'straw', n=8, r1=.11, cap=True)
for n, f in (('短刃', dagger), ('砍刀', cleaver), ('长柄', glaive), ('重锤', maul), ('弩', crossbow), ('镐', pick), ('提灯', lantern), ('麻包', sack), ('弩箭', bolt), ('扫帚', broom)): go(n, f)
export(sys.argv[1])

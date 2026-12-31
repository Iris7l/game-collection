"""烬山试片：带盖双耳陶罐小人，只用来试柴烧釉面，不进正式资源。"""
import sys, math; sys.path.insert(0, 'tools/art'); out = sys.argv[1]; sys.argv = ['x']
from ceramic_kit import *
reset(); m = Model('sample_jar'); b = m.part('body', (0, 0, .4))
b.add(lathe([(.17, .30), (.27, .34), (.38, .52), (.42, .74), (.38, .96), (.27, 1.08), (.24, 1.13), (.27, 1.17)], segs=26, wobble=.022, ridges=.006, seed=3), MAIN, lambda c: 1. if .80 < c.z < .94 else 0.)
b.add(lathe([(.425, .66), (.445, .69), (.425, .72)], segs=26, sub=1), SECOND)
b.add(lathe([(.30, 1.16), (.31, 1.19), (.24, 1.27), (.10, 1.33), (.04, 1.35), (.05, 1.39), (.065, 1.42), (.03, 1.46), (0, 1.465)], segs=24, sub=2, wobble=.01), SECOND, lambda c: 1. if c.z > 1.335 else 0.)
for s in (1, -1): b.add(tube([(0, s*.33, .98), (.02, s*.52, .97), (.10, s*.56, .80), (.22, s*.50, .66)], [.06, .062, .058, .07], segs=9, sub=3), MAIN)
b.add(xf(lathe([(0, .07), (.16, .06), (.30, .02), (.36, -.03), (.35, -.045), (.2, -.01), (0, .02)], segs=26, sub=2, ridges=.004), (.40, .42, .72), (0, math.pi/2-.15, .35)), SECOND, lambda c: 1. if abs(math.hypot(c.y-.42, c.z-.72)-.17) < .05 else 0.)
for s in (1, -1): b.add(xf(lathe([(.10, 0), (.115, .03), (.09, .12), (.085, .25), (.10, .36)], segs=12), (0, s*.16, 0)), CLAY)
b.add(xf(slab((.16, .05, .05), .01), (.27, 0, 1.22)), IRON); m.clip('idle', 1, lambda t: {}); m.build(); print('tris', m.export(out))

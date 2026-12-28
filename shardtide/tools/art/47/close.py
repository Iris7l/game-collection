"""近景：close.py <id> <az> <elev> [clip t...]；r:<id> 为残基"""
import sys; sys.path.insert(0, 'tools/art/47')
from xt_lib import *
import b_main, b_all
reset(); i, az, el = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ru = i.startswith('r:'); i = i[2:] if ru else i; M = b_main if i == 'main' else b_all.B[i]; m = M.ruin() if ru else M.build(); m.build(); clip = sys.argv[4] if len(sys.argv) > 4 else None; T = [float(x) for x in sys.argv[5:]] or [0]
shot([m], f'tools/art/47/img/close_{"r_" if ru else ""}{i}{"_"+clip if clip else ""}.png', az=az, elev=el, w=1000 if not clip else 400*len(T), h=850 if not clip else 420, samples=24, clip=clip, times=T)

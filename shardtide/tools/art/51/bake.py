"""bake.py [id...]  art/out/ny_*.glb -> game/models/ny_*.rtsm（按建筑处理）。不带参数=13 座建筑与 13 座残址"""
import sys; sys.dont_write_bytecode = True; sys.path.insert(0, 'tools/units')
import bake_units as B
N = ['main', 'house', 'depot', 'barracks', 'works', 'lab', 'tower', 'age2a', 'age2b', 'age3a', 'age3b', 'pool', 'burrow']
for i in sys.argv[1:] or [f'ny_{n}{s}' for n in N for s in ('', '_ruin')]: B.bake('tools/art/out', 'game/models', i, building=True)

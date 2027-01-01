"""高度图重存成不压缩的 PNG：游戏照样读，外层 tar.xz 压得更小。用法 rawpng.py 进 出"""
import numpy as np, struct, sys, zlib
from PIL import Image
a = np.asarray(Image.open(sys.argv[1])); h, w, c = a.shape; b = a.reshape(h, w * c).astype('i2')
L = np.zeros_like(b); L[:, c:] = b[:, :-c]; U = np.zeros_like(b); U[1:] = b[:-1]; C = np.zeros_like(b); C[1:, c:] = b[:-1, :-c]
p = L + U - C; pa, pb, pc = abs(p - L), abs(p - U), abs(p - C); q = np.where((pa <= pb) & (pa <= pc), L, np.where(pb <= pc, U, C))
r = np.empty((h, w * c + 1), 'u1'); r[:, 0] = 4; r[:, 1:] = (b - q) & 255
k = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
open(sys.argv[2], 'wb').write(b'\x89PNG\r\n\x1a\n' + k(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, {2: 4, 1: 0, 3: 2, 4: 6}[c], 0, 0, 0)) + k(b'IDAT', zlib.compress(r.tobytes(), 0)) + k(b'IEND', b''))
assert (np.asarray(Image.open(sys.argv[2])) == a).all()

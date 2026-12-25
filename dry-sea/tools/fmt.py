"""把压在一行里的 GDScript 展开成规范写法。用法 fmt.py 文件..."""
import sys, re
HEAD = ('if', 'elif', 'else', 'for', 'while', 'match', 'func', 'static', 'class')
def lex(s):
    o = []; i = 0; n = len(s)
    m = re.match(r'[ \t]*', s); 
    while i < n:
        c = s[i]
        if c == '\n':
            j = i + 1; k = j
            while k < n and s[k] == '\t': k += 1
            o.append(('nl', k - j)); i = k
        elif c == '#':
            j = s.find('\n', i); j = n if j < 0 else j; o.append(('com', s[i:j])); i = j
        elif c in '"\'':
            if s.startswith(c * 3, i): j = s.index(c * 3, i + 3) + 3
            else:
                j = i + 1
                while s[j] != c: j += 2 if s[j] == '\\' else 1
                j += 1
            o.append(('t', s[i:j])); i = j
        elif c.isalnum() or c == '_':
            j = i
            while j < n and (s[j].isalnum() or s[j] == '_'): j += 1
            o.append(('t', s[i:j])); i = j
        else: o.append(('t', c)); i += 1
    o.append(('nl', 0)); return o
class F:
    def __init__(s, src): s.k = lex(src); s.i = 0; s.out = []; s.cur = ''; s.ind = 0; s.lind = 0; s.src = 0
    def flush(s):
        if s.cur.strip(): s.out.append('\t' * s.lind + s.cur.strip())
        s.cur = ''; s.lind = s.ind
    def first(s, i):
        while s.k[i] == ('t', ' '): i += 1
        return i
    def colon(s, i, word):
        d = 0; seen = word != 'for'
        while True:
            t, v = s.k[i]
            if t == 'nl' and d == 0: return None
            if t == 't':
                if v in '([{': d += 1
                elif v in ')]}': d -= 1
                elif v == 'in' and d == 0: seen = True
                elif v == ':' and d == 0 and seen: return i
                if d < 0: return None
            i += 1
    def simple(s, i, inb, base):
        """从 i 起的匿名函数体是不是单独一条简单语句"""
        i = s.first(i); 
        if s.k[i][1] in HEAD or s.k[i][0] == 'nl': return False
        d = 0
        while True:
            t, v = s.k[i]
            if t == 'nl': return False if inb or s.k[i][1] > base else True
            if t == 't':
                if v in '([{': d += 1
                elif v in ')]}':
                    d -= 1
                    if d < 0: return True
                elif v == ',' and d == 0 and inb: return True
                elif v == ';' and d == 0: return not inb and False
            i += 1
    def body(s, shift, inb, base, sind):
        """处理一串语句，直到所在的匿名函数结束"""
        arms = []; start = True; deep = []
        while s.i < len(s.k):
            s.i = s.first(s.i); t, v = s.k[s.i]
            if t == 'nl':
                if base is not None and not inb and v <= base and s.k[s.i + 1][0] != 'nl': s.flush(); return
                j = s.i + 1
                if j < len(s.k) and s.k[j][0] == 'nl':
                    s.flush(); s.out.append('') if base is None else None; s.i += 1; continue
                s.flush(); s.i += 1; s.src = v; deep = [q for q in deep if q[0] < v]; s.ind = v + shift + sum(q[1] for q in deep); s.lind = s.ind; arms = [a for a in arms if a <= s.ind]; start = True; continue
            if t == 'com':
                if s.cur or start or not s.out: s.cur += ('  ' if s.cur else '') + v
                else: s.out[-1] += '   ' + v
                s.i += 1; continue
            if v == ';': s.i += 1; continue
            if inb and v in ')]},': s.flush(); return
            w = v; arm = start and arms and s.ind == arms[-1]; start = False
            if w in HEAD or arm:
                c = s.colon(s.i, w)
                if c is not None and not (w == 'class' or w == 'static' and s.k[s.first(s.i + 1)][1] == 'var'):
                    if w == 'match' and not arm: arms.append(s.ind + 1)
                    s.stmt(shift, c + 1); s.flush(); q = s.first(s.i)
                    if s.k[q][0] == 'com': s.out[-1] += '   ' + s.k[q][1]; s.i = q + 1; q = s.first(s.i)
                    if s.k[q][0] != 'nl': s.ind += 1; s.lind = s.ind
                    elif s.ind > s.src + shift + sum(x[1] for x in deep): deep.append((s.src, s.ind - s.src - shift - sum(x[1] for x in deep)))
                    continue
            r = s.stmt(shift, None, inb)
            s.flush()
    def stmt(s, shift, stop, inb=False):
        d = 0
        while s.i != stop:
            t, v = s.k[s.i]
            if t == 'nl':
                if d == 0: return
                s.flush(); s.lind = v + shift; s.src = v; s.i += 1; continue
            if t == 'com': 
                if d == 0: return
                s.cur += v; s.i += 1; continue
            if v == ';' and d == 0: return
            if d == 0 and inb and v == ',': return
            if v in ')]}':
                if d == 0 and inb: return
                d -= 1
            elif v in '([{': d += 1
            elif v == 'func' and stop is None and s.k[s.first(s.i + 1)][1] == '(':
                c = s.colon(s.i, 'func'); b = d > 0 or inb
                if c is not None and not s.simple(c + 1, b, s.src):
                    while s.i <= c: s.cur += s.k[s.i][1]; s.i += 1
                    ind = s.ind; q = s.first(s.i); src = s.src
                    if s.k[q][0] == 'com': s.i = q + 1
                    s.flush(); s.ind = ind + 1; s.lind = s.ind; s.body(ind - src, b, src, ind); s.ind = ind; s.lind = ind
                    if not b: return
                    continue
            s.cur += v; s.i += 1
def fmt(src):
    m = re.match(r'\t*', src); f = F(src); f.body(0, False, None, 0); f.flush(); L = f.out; o = []; i = 0
    ind = lambda l: len(l) - len(l.lstrip('\t'))
    while i < len(L):
        l = L[i]; nx = L[i + 1] if i + 1 < len(L) else ''; n2 = L[i + 2] if i + 2 < len(L) else ''
        w = re.match(r'\t*(\w+)', l); nw = re.match(r'\t*(\w+)', nx)
        if l.endswith(':') and nx and ind(nx) == ind(l) + 1 and (not n2 or ind(n2) <= ind(l)) and w and w[1] not in ('match',) and not (nw and nw[1] in HEAD) and '#' not in l + nx and not nx.endswith(('(', '[', '{', ':')) and 'func(' not in l.split('func ')[0] and len(l) + len(nx) < 190 and not n2.strip().startswith((')', ']', '}', ',')) and nx.count('(') == nx.count(')') and nx.count('[') == nx.count(']') and nx.count('{') == nx.count('}'):
            o.append(l + ' ' + nx.strip()); i += 2
        else: o.append(l); i += 1
    return '\n'.join(o).strip('\n') + '\n'
for p in sys.argv[1:]:
    s = open(p).read(); r = fmt(s); a = re.sub(r'[\s;]|', '', s); b = re.sub(r'[\s;]', '', r)
    if sorted(a) != sorted(b): print('不一致', p, len(a), len(b)); continue
    open(p, 'w').write(r)

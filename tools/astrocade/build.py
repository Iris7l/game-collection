"""把各游戏的 source 生成可以直接在网页上玩的版本，输出到 docs/<游戏>。

在仓库根目录运行：python3 tools/astrocade/build.py
source/assets 里有素材文件时使用本地文件，没有时使用 asset_map.json 里的原地址。
"""
import json, re, shutil
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
GAMES = {
    'blast-out': 'BLAST OUT!', 'boom-party': 'BOOM PARTY!', 'gold-rush-party': 'GOLD RUSH PARTY!',
    'merge-my-monster': 'MERGE MY MONSTER!', 'one-last-thing': 'ONE LAST THING!',
    'restore-everything': 'RESTORE EVERYTHING!',
}
WRAP = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>%s</title>
<style>html,body{margin:0;height:100%%;overflow:hidden;background:#14181f}iframe{position:absolute;left:50%%;top:50%%;width:720px;height:1280px;border:0;transform-origin:0 0}</style></head>
<body><iframe id="g" src="game.html" title="%s" allow="autoplay; web-share; clipboard-write"></iframe>
<script>
const g=document.getElementById('g');
function fit(){const s=Math.min(innerWidth/720,innerHeight/1280);g.style.transform='scale('+s+') translate(-50%%,-50%%)';}
addEventListener('resize',fit);fit();g.addEventListener('load',()=>g.contentWindow.focus());
</script></body></html>
'''

def local(name, url):
    return 'assets/' + name + Path(urlparse(url).path).suffix

def build(gid, title):
    src, out = ROOT / gid / 'source', ROOT / 'docs' / gid
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    config = json.loads((src / 'game_config.json').read_text())
    board = config.pop('persistent_storage_config', {}).get('leaderboard', {})
    assets = {}
    for name, a in json.loads((src / 'asset_map.json').read_text()).items():
        a = {k: v for k, v in a.items() if v is not None and k not in ('prompt', 'description', 'compression_suggestion')}
        for key in ('url', 'opus_url'):
            if a.get(key) and (src / local(name, a[key])).exists(): a[key] = local(name, a[key])
        assets[name] = a
    data = {'id': gid, 'config': config, 'ascending': board.get('sort_ascending', False), 'assets': assets}
    (out / 'data.js').write_text('window.__GAME=' + json.dumps(data, ensure_ascii=False) + ';\n')
    for f in src.glob('*.js'): shutil.copy(f, out)
    if (src / 'assets').exists(): shutil.copytree(src / 'assets', out / 'assets')
    shutil.copy(Path(__file__).with_name('lib.js'), out)
    html = (src / 'index.html').read_text()
    module = any(re.search(r'^\s*(import|export)\b', f.read_text(), re.M) for f in src.glob('*.js'))
    tag = '<script%s src="game.js"></script>' % (' type="module"' if module else '')
    html, n = re.subn(r'<script[^>]*src="(?:\./)?game\.js"[^>]*></script>', '', html)
    assert n <= 1
    html = html.replace('</body>', '<script src="data.js"></script><script src="lib.js"></script>' + tag + '</body>')
    assert tag in html, gid
    (out / 'game.html').write_text(html)
    (out / 'index.html').write_text(WRAP % (title, title))

for gid, title in GAMES.items():
    build(gid, title); print(gid)

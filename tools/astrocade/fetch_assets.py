"""把各游戏的图片和声音下载到 <游戏>/source/assets，然后重新运行 build.py。

在仓库根目录运行：python3 tools/astrocade/fetch_assets.py
"""
import json, urllib.request
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parents[2]
for m in sorted(ROOT.glob('*/source/asset_map.json')):
    for name, a in json.loads(m.read_text()).items():
        for key in ('url', 'opus_url'):
            if not a.get(key): continue
            p = m.parent / 'assets' / (name + Path(urlparse(a[key]).path).suffix)
            if p.exists(): continue
            p.parent.mkdir(exist_ok=True)
            with urllib.request.urlopen(a[key], timeout=60) as r: p.write_bytes(r.read())
            print(p.relative_to(ROOT))

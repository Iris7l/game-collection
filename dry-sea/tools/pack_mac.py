"""打 Mac 包：把官方通用模板切成单一架构，再各自导出，体积小一半。用法 pack_mac.py 输出目录"""
import sys, os, struct, zipfile, subprocess
out = os.path.abspath(sys.argv[1]); ONLY = sys.argv[2:]; game = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'game'); T = os.path.expanduser('~/.local/share/godot/export_templates/4.7.2.stable/macos.zip')
CPU = {'arm64': 0x0100000c, 'x86_64': 0x01000007}
os.makedirs(out, exist_ok=True); cfg = os.path.join(game, 'export_presets.cfg'); keep = open(cfg).read()
assert 'architecture="universal"' in keep and 'release=""' in keep, '导出配置不是初始状态，先还原再打包'
subprocess.run(['godot', '--headless', '--path', game, '-s', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'unzip_scn.gd')], capture_output=True, check=True)
def thin(b, arch):
    magic, n = struct.unpack('>II', b[:8]); assert magic == 0xcafebabe
    for i in range(n):
        c, _, off, size, _ = struct.unpack('>5I', b[8 + 20 * i:28 + 20 * i])
        if c == CPU[arch]: return b[off:off + size]
try:
    # 架构一栏仍写通用：写成 arm64 时引擎会把两套贴图都塞进去，大一半。芯片版本由模板切片决定
    for arch in ONLY or CPU:
        t = os.path.join(out, f'tpl_{arch}.zip')
        with zipfile.ZipFile(T) as z, zipfile.ZipFile(t, 'w', zipfile.ZIP_STORED) as w:
            for i in z.infolist():
                if 'debug' in i.filename: continue
                d = z.read(i)
                if 'godot_macos_release' in i.filename: d = thin(d, arch)
                w.writestr(i, d)
        s = keep.replace('custom_template/release=""', f'custom_template/release="{t}"')
        open(cfg, 'w').write(s)
        f = os.path.join(out, 'KuHai-0.1.2-macOS-' + ('AppleSilicon' if arch == 'arm64' else 'Intel') + '.zip')
        r = subprocess.run(['godot', '--headless', '--path', game, '--export-release', 'macOS', f], capture_output=True, text=True)
        print('\n'.join(l for l in (r.stdout + r.stderr).split('\n') if 'ERROR' in l)[:800]); 
        # 转成 tar.xz：仓库单个文件上限 100 MB，zip 超了；保留可执行权限
        import tarfile, io; x = f[:-4] + '.tar.xz'
        with zipfile.ZipFile(f) as z, tarfile.open(x, 'w:xz', preset=6) as w:
            for i in z.infolist():
                d = z.read(i)
                if 'MacOS/' in i.filename: assert struct.unpack('<I', d[4:8])[0] == CPU[arch], '架构不对'
                h = tarfile.TarInfo(i.filename); h.size = len(d); h.mode = i.external_attr >> 16 & 0o777; h.mtime = os.path.getmtime(f); w.addfile(h, io.BytesIO(d))
        print(os.path.basename(x), '%.1f MB' % (os.path.getsize(x) / 1048576))
finally: open(cfg, 'w').write(keep)

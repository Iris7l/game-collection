import glob,subprocess
t=''.join(open(f,encoding='utf8').read() for f in glob.glob('web/js/*.js')+['web/index.html']);open('/tmp/ch.txt','w').write(''.join(sorted(set(c for c in t if ord(c)>126)))+''.join(map(chr,range(32,127))))
for w in(700,900): subprocess.run(['pyftsubset',f'build/node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-{w}-normal.woff2','--text-file=/tmp/ch.txt','--flavor=woff2',f'--output-file=web/font/song{w}.woff2'],check=True)

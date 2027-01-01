cd "$(dirname "$0")/.." || exit 1; mkdir -p .tmp; npx esbuild src/main.js --bundle --minify --format=esm --outfile=public/g.js --log-level=warning || exit 1
mkdir -p public/f; python3 - <<'P'
import re,subprocess,glob
t=''.join(open(f).read() for f in glob.glob('src/*.js')+['public/index.html'])
ch=''.join(sorted(set(c for c in t if ord(c)>126)))+''.join(map(chr,range(32,127)))
open('.tmp/ch.txt','w').write(ch)
b='node_modules/@fontsource/noto-serif-sc/files/noto-serif-sc-chinese-simplified-%s-normal.woff2'
for w,o in((500,'nsc'),(700,'nscb')):subprocess.run(['pyftsubset',b%w,'--text-file=.tmp/ch.txt','--flavor=woff2',f'--output-file=public/f/{o}.woff2'],check=True)
P
cp node_modules/@fontsource/cinzel-decorative/files/cinzel-decorative-latin-400-normal.woff2 public/f/cd.woff2; rm -f public/view.*; ls -la public/f public/g.js

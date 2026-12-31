// 打包网页版：node tools/build.mjs 输出文件夹
import { build } from 'esbuild'; import fs from 'fs'; import zlib from 'zlib'; import path from 'path';
const R = path.resolve(new URL('..', import.meta.url).pathname), out = process.argv[2] || R + '/dist', old = process.argv[3]; fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [R + '/src/main.js'], bundle: true, minify: !process.env.RAW, format: 'esm', outfile: out + '/app.js', logLevel: 'warning', target: 'es2022' });
if (old) { for (const f of fs.readdirSync(old)) if (/\.webp$|\.woff2$/.test(f) && !/^s_bamboo0/.test(f)) fs.copyFileSync(old + '/' + f, out + '/' + f); fs.cpSync(old + '/licenses', out + '/licenses', { recursive: true }); const o = JSON.parse(fs.readFileSync(old + '/models.js', 'utf8').slice(13).replace(/;\s*$/, '')); o.cliff = zlib.gzipSync(fs.readFileSync(R + '/assets/cliff.bin'), { level: 9 }).toString('base64'); fs.writeFileSync(out + '/models.js', 'window.CLIFF=' + JSON.stringify(o)); }
let h = fs.readFileSync(R + '/index.html', 'utf8'); h = h.replace('<script src="app.js"></script>', '<script type="module" src="app.js"></script>'); fs.writeFileSync(out + '/index.html', h);
console.log(fs.readdirSync(out).reduce((a, f) => a + fs.statSync(out + '/' + f).size, 0) / 1e6 | 0, 'MB');

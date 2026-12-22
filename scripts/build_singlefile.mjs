import fs from 'node:fs';
import path from 'node:path';
import { build } from 'vite';

const root = '/home/antigravity/silent60-black-tide';
const outDir = path.join(root, 'dist-single');

await build({
  root,
  base: './',
  logLevel: 'info',
  build: {
    outDir,
    emptyOutDir: true,
    target: 'es2022',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: {
      input: path.join(root, 'src/main.ts'),
      output: {
        format: 'iife',
        name: 'Silent60BlackTide',
        inlineDynamicImports: true,
        entryFileNames: 'bundle.js',
        assetFileNames: 'bundle.[ext]'
      }
    }
  }
});

const jsCode = fs.readFileSync(path.join(outDir, 'bundle.js'), 'utf-8');
const cssPath = path.join(outDir, 'bundle.css');
const cssCode = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf-8') : '';

// Escape closing </script> inside JS string literals if any exist
const safeJs = jsCode.replace(/<\/script>/gi, '<\\/script>');
const safeCss = cssCode.replace(/<\/style>/gi, '<\\/style>');

const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="theme-color" content="#070b0e" />
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%230b1114'/%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23cc8b3c' stroke-width='2.5'/%3E%3Ccircle cx='16' cy='16' r='3.5' fill='%235db396'/%3E%3C/svg%3E" />
  <title>静默六十秒：黑潮 | SILENT 60: BLACK TIDE</title>
  <style>${safeCss}</style>
</head>
<body>
  <div id="app">
    <canvas id="game-canvas" aria-label="3D PS1 Horror Viewport"></canvas>
    <div class="vignette-overlay" aria-hidden="true"></div>
    <main id="ui-root"></main>
  </div>
  <script>${safeJs}</script>
</body>
</html>
`;

const workspaceOut = path.join(root, 'Silent60_BlackTide.html');
fs.writeFileSync(workspaceOut, html, 'utf-8');
console.log(`Built self-contained single-file HTML: ${workspaceOut} (${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB)`);

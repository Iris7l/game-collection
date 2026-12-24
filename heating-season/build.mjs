import {build} from 'esbuild';import fs from 'fs';
const e=process.argv[2]||'main';await build({entryPoints:[`src/${e}.js`],bundle:true,minify:e=='main',format:'iife',outfile:`dist/${e}.js`,target:'es2021',logLevel:'warning'});
if(e!='main')fs.writeFileSync('dist/view.html','<!DOCTYPE html><meta charset=utf8><style>body{margin:0;background:#000}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script src='+e+'.js></script>');

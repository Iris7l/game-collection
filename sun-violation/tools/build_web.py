#!/usr/bin/env python3
# 导出网页版到 ../docs/sun-violation。用法：GODOT=godot程序路径 python3 tools/build_web.py
# 需要 Godot 4.6.3 与对应的导出模板，以及 Pillow
import json, os, re, shutil, subprocess
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
B = ROOT + 'build/web/'; OUT = ROOT + '../docs/sun-violation/'
os.makedirs(B, exist_ok=True); open(ROOT + 'build/.gdignore', 'w').close(); os.makedirs(OUT, exist_ok=True)
godot = os.environ.get('GODOT', 'godot')
subprocess.run([godot, '--headless', '--path', ROOT, '--import'], check=True, stdout=subprocess.DEVNULL)
subprocess.run([godot, '--headless', '--path', ROOT, '--export-release', 'Web', B + 'index.html'], check=True, stdout=subprocess.DEVNULL)
for f in ('index.js', 'index.audio.worklet.js', 'index.audio.position.worklet.js'): shutil.copy(B + f, OUT + f)
shutil.copy(B + 'index.pck', OUT + 'game.bin')
d = open(B + 'index.wasm', 'rb').read(); w = len(d); p = os.path.getsize(B + 'index.pck')
open(OUT + 'engine0.bin', 'wb').write(d[:19000000]); open(OUT + 'engine1.bin', 'wb').write(d[19000000:])
im = Image.open(ROOT + 'assets/art/keyart.webp').convert('RGB'); im.thumbnail((1280, 720)); im.save(OUT + 'cover.jpg', quality=82)
shutil.copy(ROOT + 'CREDITS.txt', OUT + 'CREDITS.txt'); shutil.copytree(ROOT + 'licenses', OUT + 'licenses', dirs_exist_ok=True)
c = json.loads(re.search(r'const GODOT_CONFIG = (\{.*?\});', open(B + 'index.html').read())[1]); c['fileSizes'] = {'index.pck': p, 'index.wasm': w}; c['mainPack'] = 'index.pck'
open(OUT+'index.html','w').write('''<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>太阳违停</title>
<meta name="claude:search" content="太阳违停 Sun Violation：一款美式卡通贴纸风的弹幕飞行射击游戏，用键盘、手柄或触屏操控。玩家驾驶负鼠的破烂飞机躲开满屏子弹，擦弹积攒胆量，装死粉碎弹幕，依次击败五个头目。类似雷电、东方 Project、宇宙巡航机的 bullet hell / shoot 'em up / shmup，带单局配件构筑、永久升级、加时赛与头目连战。">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>html,body{margin:0;height:100%;background:#120a18;overflow:hidden;touch-action:none;overscroll-behavior:none;font-family:"PingFang SC","Microsoft YaHei",sans-serif}
#canvas{display:block;width:100vw;height:100vh;outline:none}
#boot{position:fixed;inset:0;background:#120a18 url(cover.jpg) center/cover;display:flex;align-items:flex-end;justify-content:center;cursor:pointer;-webkit-user-select:none;user-select:none}
#box{margin:0 16px 7vh;padding:16px 26px;background:#fff4d8;border:5px solid #120a18;border-radius:14px;box-shadow:7px 9px 0 #120a18a0;width:min(480px,100%);box-sizing:border-box;color:#120a18;text-align:center}
#t{font-size:22px;font-weight:800}#bar{height:16px;border:4px solid #120a18;border-radius:9px;margin:12px 0 8px;background:#d8ccb4;overflow:hidden}#f{height:100%;width:0;background:#ff7a2a}#s{font-size:14px;color:#5a4a60}
#go{display:none;width:100%;padding:12px;font-size:26px;font-weight:800;font-family:inherit;background:#ff7a2a;border:4px solid #120a18;border-radius:10px;color:#120a18;cursor:pointer}#go:hover,#go:focus-visible{background:#ffd21f}</style></head>
<body><canvas id="canvas" tabindex="0">当前浏览器不支持画布。</canvas>
<div id="boot"><div id="box"><div id="t">正在给飞机加油</div><div id="bar"><div id="f"></div></div><button id="go">点击出发</button><div id="s">首次加载约需下载五十兆，请稍候。</div></div></div>
<script src="index.js"></script><script>{
const cfg='''+json.dumps(c,ensure_ascii=False)+''';
const total='''+str(w+p)+''';let got=0;const $=i=>document.getElementById(i),of=window.fetch.bind(window);
const fail=e=>{$('t').textContent='加载失败';$('s').textContent=String(e&&e.message||e)};
// 引擎文件超过单文件上限，拆成两段，加载时拼回
async function part(u){const r=await of(u);if(!r.ok)throw Error(u+' '+r.status);const d=r.body.getReader(),a=[];for(;;){const{done,value}=await d.read();if(done)break;a.push(value);got+=value.length;$('f').style.width=Math.min(100,got/total*100)+'%'}return a}
const wasm=Promise.all([part('engine0.bin'),part('engine1.bin')]).then(a=>new Blob(a.flat(),{type:'application/wasm'}));
const pck=part('game.bin').then(a=>new Blob(a));
window.fetch=(u,o)=>{const s=String(u&&u.url||u);if(s.endsWith('index.wasm'))return wasm.then(b=>new Response(b,{headers:{'Content-Type':'application/wasm','Content-Length':b.size}}));if(s.endsWith('index.pck'))return pck.then(b=>new Response(b,{headers:{'Content-Length':b.size}}));return of(u,o)};
Promise.all([wasm,pck]).then(()=>{$('t').textContent='准备就绪';$('bar').style.display='none';$('go').style.display='block';$('s').textContent='建议佩戴耳机。键盘、手柄与触屏均可操作。';$('go').focus()}).catch(fail);
$('go').onclick=()=>{$('go').disabled=true;$('go').textContent='正在启动…';const e=new Engine(cfg);e.startGame({args:(window.GARGS||[])}).then(()=>{$('boot').remove();$('canvas').focus()}).catch(fail)};
addEventListener('keydown',e=>{if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)&&!$('boot'))e.preventDefault()});
}</script></body></html>''')

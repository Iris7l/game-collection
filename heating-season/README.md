# 供暖期

第一人称生存恐怖。一九九七年腊月，魏小满上山找烧锅炉的父亲。疗养院停了暖气，病人都冻在各自的房间里。锅炉的蒸汽一次只够供一个区，送到哪里，哪里才有灯，冻住的门才打得开，而那里的病人也会跟着醒过来。

**[网页在线玩](https://iris7l.github.io/game-collection/heating-season/)**，请用电脑浏览器，配键盘和鼠标，建议戴耳机。首次加载约 70 MB，需要支持 WebGL 2。

![游戏画面](screenshots/screens.webp)

## 内容

- 一整座可以自由往返的疗养院：东楼、西楼、二楼、地下暖气沟和冬眠病房
- 调度蒸汽来开路、取暖，也可以停掉暖气，让追来的人重新冻住
- 倒下的人在暖和的地方会再起来，只有煤油能让他们永远躺下
- 三种结局，三档难度；通关后可以选“乱序值班”，物品的位置和醒着的人都会改变
- 进度保存在浏览器里

## 操作

| 操作 | 按键 |
|---|---|
| 走动、跑 | WASD，按住 Shift |
| 互动 | E |
| 攻击、瞄准 | 鼠标左键、右键 |
| 装弹、手电、蹲下 | R、F、C |
| 快速用药 | H |
| 换武器 | 1、2、3 或滚轮 |
| 背包、平面图 | Tab、M |

觉得卡的话，在“设置和按键”里把画质调低一档。

## 文件

- `src/`：游戏代码，文字都在 `src/text.js`
- `textures/`：全部贴图，由 `tools/pack.py` 合并成网页版用的包
- `tools/level.py`、`geo.py`、`bake.py`、`export.py`：关卡布置、建模、光照烘焙（Blender Cycles）和导出
- `tools/play.cjs`、`tools/bot.js`、`tools/t/`：自动试玩和截图
- `concept/`：人物设定图
- `dist`：指向 `../docs/heating-season` 的链接，也就是网页版

重新打包：`npm install`，然后 `npm run build`。改过贴图的话，再运行 `python3 tools/pack.py`。

重新烘焙光照需要下载的原始模型，它们约有 2.4 GB，没有放进来，可以按 `CREDITS.md` 里的链接重新下载。处理素材的脚本路径是制作时的，只供参考。

## 素材

模型、材质和音效来自 Sketchfab、Poly Haven、Freesound 等素材库，人物由 Tripo（AI）生成，音乐和配音由 Astrocade（AI）生成。作者和授权见 [CREDITS.md](CREDITS.md)，字体和引擎的许可见 `licenses/`。

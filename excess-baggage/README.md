# 超重行李

背包构筑游戏。你是夜行列车上的一位旅客，每到一站就在货架上挑选物品，把它们摆进行李箱，再与同车的旅客比试谁的行李更胜一筹。

物品怎么摆放会影响效果：相邻的物品互相加成，两件合适的物品可以合成新的物品，相同的物品可以升星。行李超重会拖慢速度，所以也要留意重量。

**[网页在线玩](https://iris7l.github.io/game-collection/excess-baggage/)**，电脑和手机浏览器都可以，约 15 MB，需要浏览器支持 WebGL 2。

![对战](screenshots/battle.webp)

| 主菜单 | 整理行李 |
|---|---|
| ![主菜单](screenshots/menu.webp) | ![整理行李](screenshots/shop.webp) |

## 内容

- 12 站旅程，三位首领；抵达终点后可以继续驶入远方，直到车票用完
- 6 位旅客，各有专长和随身物品
- 95 件物品，其中 29 件由合成得到；20 枚纪念章，10 种途中事件
- 硬座、软座、硬卧、软卧、包厢五档难度，逐档开放
- 今日车次、图鉴和 16 项成就
- 进度保存在浏览器里

## 操作

| 操作 | 电脑 | 手机 |
|---|---|---|
| 移动、购买、出售 | 拖动物品 | 拖动物品 |
| 旋转 | 拖动时按 R | 点按物品，选择“旋转” |
| 查看说明 | 鼠标停在物品上 | 点按物品 |

## 文件

- `src/data.js`：物品、配方、旅客、纪念章和数值表
- `src/sim.js`：战斗与货架规则，不依赖画面，可以在 Node 里运行
- `src/run.js`：旅程、难度目标、对手选择、事件、存档和成就
- `src/main.js`、`src/gfx.js`、`src/audio.js`、`src/index.html`：界面、三维画面和声音
- `tools/bot2.mjs`：新手、普通、高手三种水平的自动测试员
- `tools/lib.mjs`、`rank.mjs`、`rate.mjs`、`putw.mjs`：生成对手行李，并实测每一份的胜率
- `tools/audit.mjs`：测量每件物品、纪念章和旅客的强度
- `tools/accept.mjs`：完整旅程验收，例如 `node tools/accept.mjs 5 regular 0,1,2`
- 其余 Python 脚本用于制作贴图、界面图片、截图和打包模型，路径是制作时的，只供参考。Tripo 导出的原始模型太大，没有放进来

重新打包：`npm install`，然后 `npm run build`，结果写到 `../docs/excess-baggage`。模型、贴图和声音直接放在 `docs/excess-baggage/a/`。

## 素材

- 物品和角色模型：由 Tripo（AI）生成，再用 Blender 处理；部分设定图由 Z-Image-Turbo（AI）生成
- 音乐和音效：由 [ElevenLabs](https://elevenlabs.io)（AI）免费版生成，**仅限非商业用途**
- 图标：[game-icons.net](https://game-icons.net)，作者 Lorc、Delapouite 等（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)），有改色
- 字体：思源宋体、思源黑体（SIL Open Font License，见 `licenses/`）
- 引擎：three.js（MIT）

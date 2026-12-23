# 窃火

俯视角动作肉鸽。太阳熄灭之后，最后的火种被封存在地底炉城，你要一路打到底，把它带回地面。

冲刺穿过敌人的子弹，就能把子弹偷过来当弹药。偷来的子弹伤害更高，所以最危险的地方也是最值得去的地方。

**[网页在线玩](https://iris7l.github.io/game-collection/fire-thief/)**，电脑和手机浏览器都可以，约 12 MB，需要浏览器支持 WebGL 2。

![战斗](screenshots/battle.webp)

| 主菜单 | 选择祝福 | 首领 |
|---|---|---|
| ![主菜单](screenshots/menu.webp) | ![选择祝福](screenshots/boon.webp) | ![首领](screenshots/boss.webp) |

## 内容

- 三层地牢：沉渠、炉城、无光庭，每层 7 个房间，最后一间是首领
- 5 位首领，前两层各有两位随机出现；12 种敌人，16 种战斗房间
- 3 把近战武器，15 把枪械，枪械与对应神明的祝福会产生共鸣
- 六位神明，57 项祝福，包括双神祝福和传说祝福
- 诅咒契约、无伤挑战、密室、商店、治疗房间
- 局外永久强化；通关后开启誓约，可以自选九种难度条件
- 进度保存在浏览器里

## 操作

| 操作 | 键盘鼠标 |
|---|---|
| 移动 | W A S D 或方向键 |
| 近战攻击 | 鼠标左键或 J |
| 射击 | 鼠标右键或 K |
| 冲刺 | 空格或左 Shift，期间无敌 |
| 奥义 | Q 或 R |
| 互动 | E 或 F |
| 暂停 | Esc 或 P |

也支持手柄和触屏。

## 文件

- `src/data.js`：祝福、枪械、武器、房间和强化的数据
- `src/sim.js`、`src/foes.js`：规则、敌人和首领，不依赖画面，可以在 Node 里运行
- `src/view.js`、`src/char.js`、`src/fx.js`：场景、角色和特效
- `src/main.js`、`src/index.html`：操作和界面
- `src/audio.js`：音效和音乐，由代码合成
- `src/text.js`：对白
- `src/bot.mjs`：机器人试玩，用来调数值，例如 `node src/bot.mjs 10`
- `assets/`：打包前的模型、贴图、动作和界面图片
- `tools/`：打包脚本，以及制作贴图、界面、立绘和骨骼时用过的脚本。Tripo 导出的原始模型太大，没有放进来，所以 `pack.py`、`port.py`、`rig3.py` 只供参考

重新打包：`npm install`，然后 `npm run build`，结果写到 `../docs/fire-thief`。

## 素材

- 角色、场景物件和立绘：由 Tripo（AI）生成模型，再用 Blender 处理。发布到要求说明 AI 内容的平台时需要注明
- 角色动作：Quaternius 的 Universal Animation Library 1、2，KayKit Skeletons（CC0）
- 图标：[game-icons.net](https://game-icons.net)，作者 Lorc、Delapouite 等（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)），有改色
- 字体：思源宋体、思源黑体、马善政毛笔楷书（SIL Open Font License，见 `licenses/`）
- 引擎：three.js（MIT）

# 巷口小馆

3D 餐厅经营。外婆把巷口的小馆托付给你，从腊月十六开到除夕：接单、备料、颠勺、上菜、收盘，趁客人还有耐心，把热菜端到桌上。

**[网页在线玩](https://iris7l.github.io/game-collection/alley-bistro/)**，电脑和手机浏览器都可以，约 25 MB，需要浏览器支持 WebGL 2。手机请横屏。

![营业](screenshots/play.webp)

| 标题 | 除夕 | 雨夜 |
|---|---|---|
| ![标题](screenshots/title.webp) | ![除夕](screenshots/ending.webp) | ![雨夜](screenshots/rain.webp) |

## 内容

- 十五晚的故事，之后可以无限营业
- 13 道菜，用到炒锅、汤锅和蒸笼；炒菜要按时机颠勺，火候正好小费更多
- 每晚打烊后选一道新菜或一个主意，再用挣来的钱添置家当
- 厨房里的东西可以随意换位置，也能请小满来帮忙收桌子
- 每晚最多挣三盏红灯笼，会挂到屋檐下
- 进度保存在浏览器里

## 操作

| 操作 | 键盘 |
|---|---|
| 走动 | W A S D 或方向键 |
| 拿和放 | 空格或 J |
| 干活（切菜、洗碗、颠勺） | E 或 K |
| 快走 | Shift 或 L |
| 暂停 | Esc 或 P |

也支持手柄和触屏。

## 文件

- `project/`：Godot 4.6 工程，用编辑器打开即可运行
  - `scripts/db.gd`：菜品、客人、每晚客流和家当的数据
  - `scripts/main.gd`：规则和场景；`station.gd` 灶台与台面，`actor.gd` 人物，`hud.gd` 界面，`sfx.gd` 声音
  - `scripts/planner.gd`：判断下一步该做什么，新手引导和自动试玩共用
  - `scripts/test.gd`：自动试玩，例如 `godot --headless --path project --fixed-fps 30 -- --test=play:0:3`
- `art_src/`：制作模型、图标、头像和音效的脚本。下载的原始素材和字体没有放进来，重跑这些脚本前要先按 `CREDITS.md` 取回
- `audio_src/`：音乐原文件
- `build.sh`：导出网页版到 `build/site/`，加 `all` 同时导出 Windows 版；需要 Godot 4.6 和对应的导出模板。网页版放在 `../docs/alley-bistro`

## 素材

- 厨房基础件、人物身体和动作：KayKit Restaurant Bits、Adventurers（CC0）
- 菜品、街景、服饰和图标：用 Blender 脚本自制
- 招财猫、睡猫、街树、酱缸、三轮车：由 Tripo（AI）生成，再用 Blender 处理；音乐由 Astrocade（AI）生成。发布到要求说明 AI 内容的平台时需要注明
- 小电驴、红伞、盆景、挂钟、收音机来自 Poly Pizza，雪人来自 Sketchfab，部分为 CC BY，需要署名
- 音效来自 Freesound（CC0），其余由代码合成
- 字体：站酷快乐体、霞鹜文楷、马善政毛笔楷书、得意黑（SIL Open Font License，见 `licenses/`），已裁剪并改名
- 引擎：Godot（MIT）

每一项的作者和链接见 [CREDITS.md](CREDITS.md)。

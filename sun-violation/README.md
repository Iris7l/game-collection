# 太阳违停（Sun Violation）

弹幕飞行射击游戏。停车管理局的机器把一切停着不动的东西都拖走，连太阳也没放过。负鼠飞行员莫西开着破烂飞机上路，要把太阳要回来。

莫西的看家本领是装死：贴着子弹飞过可以攒胆量，攒满一格就能两腿一蹬，让周围的子弹失效，醒来时再把它们化为追踪反击。

**[网页在线玩](https://iris7l.github.io/game-collection/sun-violation/)**，电脑和手机浏览器都可以，首次加载约 55 MB，需要浏览器支持 WebGL 2。

![标题画面](screenshots/title.webp)

| 汉克 | 装死 |
|---|---|
| ![汉克](screenshots/hank.webp) | ![装死](screenshots/play-dead.webp) |
| **斯特林** | **总计时器** |
| ![斯特林](screenshots/sterling.webp) | ![总计时器](screenshots/timer.webp) |

## 内容

- 五关五个头目，头目的每段弹幕都是一条停车“条款”
- 32 种配件，每次停站从三个里选一个
- 三名驾驶员、八项永久改装、三档难度和八种罚单
- 故事、加时赛、头目连战、每日路线四种模式，另有贴纸册
- 进度保存在浏览器里

## 操作

| 操作 | 键盘 | 手机 |
|---|---|---|
| 移动 | 方向键或 WASD | 拖动屏幕 |
| 射击 | 自动 | 自动 |
| 低速飞行 | 按住 Shift | 双指按住 |
| 装死 | 空格 | 右下角按钮 |

## 开发

使用 Godot 4.6.3，用编辑器打开本文件夹即可。

- `scripts/game.gd`：玩家、装死、热度、配件与关卡流程
- `scripts/boss.gd`、`foe.gd`、`waves.gd`、`bullets.gd`：头目、敌人、波次和弹幕
- `scripts/data.gd`：配件、台词等全部文字；改动后需运行 `tools/build_fonts.py` 重新生成字体子集
- `scripts/main.gd`、`hud.gd`：界面与菜单
- `tools/build_web.py`：导出网页版到 `../docs/sun-violation`
- `tools/` 里其余脚本用 Blender 制作模型，路径是制作时的，只供参考
- 设计思路和数值见 [DESIGN.md](DESIGN.md)

## 素材

每一项的作者和链接见 [CREDITS.txt](CREDITS.txt)。

- 场景与道具模型：[Poly Pizza](https://poly.pizza)，CC BY 3.0 或 CC0，已用 Blender 修改
- 主角飞机、敌机和头目：用 Blender 自制
- 音效：Freesound（CC0）与代码合成
- 音乐、立绘、漫画、配件图标和大部分地表贴图：由 Astrocade（AI）生成
- 字体：得意黑、Noto Sans SC、Bangers（SIL Open Font License，见 `licenses/`），均为子集

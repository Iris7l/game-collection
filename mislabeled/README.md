# 贴错标签 (MISLABELED)

规则解谜。你是万物标签局里一张没有写字的空白货签，能做的事只有一件：与面前的物体交换标签。物体贴着什么标签，就具有什么性质，你拿在手里也一样。箱子推不动，是因为它贴着“沉重”；把标签撕下来，箱子变轻了，沉重的就成了你。

离开的时候，手里必须是空的。

**[网页在线玩](https://iris7l.github.io/game-collection/mislabeled/)**，电脑和手机浏览器都可以，约 7 MB，需要浏览器支持 WebGL 2。

![水运码头](screenshots/dock.webp)

| 主菜单 | 活物科 | 锅炉房 |
|---|---|---|
| ![主菜单](screenshots/menu.webp) | ![活物科](screenshots/alive.webp) | ![锅炉房](screenshots/boiler.webp) |

## 内容

- 8 层楼，共 80 关，每层有新的规则和场景；较难的关卡可以跳过
- 提示、逐步演示、不限次数的撤销，走进死局时会提醒
- 夜班：415 道题随机抽取，分轻松、费神、棘手三档，每天另有固定的题目
- 关卡编辑器，可以检查布局能否通关，用代码分享
- 广播喇叭奎尔的中文配音和完整结局
- 进度保存在浏览器里

## 操作

| 操作 | 电脑 | 手机 |
|---|---|---|
| 移动、推动 | 方向键或 WASD | 滑动，或点按目的地 |
| 交换标签 | 空格 | 点按面前的物体，或点“交换”按钮 |
| 撤销 | Z | 点“撤销” |
| 重来 | R | 点“重来” |
| 提示 | H | 点“提示” |

也支持手柄（只用模拟信号测试过）。

## 文件

- `index.html`、`css/`、`js/`、`assets/`、`lib/`：游戏本体，不需要打包，与 `../docs/mislabeled` 内容相同。修改后把这几项复制过去
- `js/engine.js`：全部规则和求解器，不依赖画面，可以在 Node 里运行
- `js/view.js`：三维画面；`js/main.js`：操作、界面、夜班和编辑器；`js/labels.js`：标签图案和说明
- `tools/levels_src.mjs`：主线关卡和台词的原稿，修改后在 `tools/` 里运行 `node build_levels.mjs`，会重新生成 `js/levels.js` 和夜班题库，并验证每一关都有解
- `tools/mine.cpp`、`run.sh`：挖掘关卡的程序，用 `g++ -O3 -std=c++17 -o mine mine.cpp` 编译；`out/` 是挖掘结果
- `tools/models.py`：用 Blender（`pip install bpy`）生成 `assets/kit.glb`
- `tools/fuzz_engine.mjs`：随机试错，检查规则有没有漏洞
- `tools/play.mjs`、`fuzz_view.mjs`、`extra.mjs`、`ui.mjs`：在浏览器里用真实按键测试，需要 Playwright

本地运行要通过网页服务器打开，例如 `python3 -m http.server`，直接双击 `index.html` 无法加载。

## 素材

- 模型：由本项目的 Blender 脚本生成
- 音乐、音效和配音：由 Astrocade（AI）生成，配音用 FFmpeg 处理成广播音色
- 字体：Bowlby One、思源黑体（SIL Open Font License），经 Google Fonts 加载
- 引擎：three.js（MIT）

许可证全文见 `licenses/`。

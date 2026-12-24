# 机关匣

物理沙盒与创造。外公留下一间机关铺子，每封来信对应桌上的一只微缩木匣。读信，用零件拼一台机关，发动，看它把城堡拆成什么样子。

**[网页在线玩](https://iris7l.github.io/game-collection/contraption-box/)**，请用电脑浏览器，配键盘和鼠标。首次加载约 36 MB，需要支持 WebGL 2。

![游戏画面](screenshots/overview.webp)

## 内容

- 战役二十关，分青草、海湾、沙谷、雪夜四章：攻城、渡海、飞行、送货、守屋，最后对付一尊会走路的发条巨人
- 远行：每一站的城堡随机生成，零件有限，过关后从三只木箱里挑一只带走，另有每日固定路线
- 沙盒：四种匣子，建筑、小人、火药桶和巨人随意摆放
- 每一关都有“外公的草图”，可以看演示，也可以照着搭
- 进度保存在浏览器里

## 操作

| 操作 | 按键 |
|---|---|
| 安放、拆下零件 | 鼠标左键、右键 |
| 旋转视角、缩放 | 按住拖动、滚轮 |
| 转向、左右对称、查看零件 | R、M、Q |
| 撤销、重做 | Ctrl+Z、Ctrl+Y |
| 发动、回工作台 | 回车、Tab |
| 驾驶、开炮等 | WASD、F，每个零件的按键都能改 |
| 慢动作、镜头跟随 | 1、2 |

觉得卡的话，在“设置”里把画质调到“流畅”。

## 文件

用 Godot 4.6 打开本目录即可运行，主场景是 `src/main.tscn`。首次打开需要先导入素材，如果画面缺了东西，把 `.godot` 文件夹删掉再打开一次。

- `src/`：游戏代码；关卡和信件在 `src/levels.gd`，零件在 `src/db.gd`
- `assets/`：模型、贴图、声音、字体，来源与授权见 [CREDITS.md](CREDITS.md)
- `tools/`：素材处理脚本，零件与砖块由 `tools/build_kit.py` 在 Blender 里生成
- `tests/run.sh`：用外公的草图自动通关全部关卡；`tests/flow.sh`：全流程测试
- 网页版在 `../docs/contraption-box/`

重新打包：用 Godot 的 Web 预设导出到 `build/web`，再运行 `python3 tools/pack_web.py`，把 `build/site` 里的文件复制到 `../docs/contraption-box/`。

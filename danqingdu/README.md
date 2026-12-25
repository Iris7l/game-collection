# 丹青渡

水墨武侠修仙。世间本是一幅画，颜色正在一日日褪去。您从青崖山出发，仗剑历练，修习功法，渡劫突破，为画中山河寻回颜色。

**[网页在线玩](https://iris7l.github.io/game-collection/danqingdu/)**，建议用电脑，键盘配鼠标，也支持手柄。首次加载约 67 MB，需要支持 WebGL 2 的新版浏览器。

![寒潭玄蛟](screenshots/dragon.webp)

![山门](screenshots/hub.webp)

![赤陶石将军](screenshots/general.webp)

![雪岭九尾](screenshots/fox.webp)

## 内容

- 五个地域、五位首领，每次历练的路线、奇遇和感悟都会改变
- 剑法与五行神通可以自由搭配，先后用不同五行命中同一个敌人，会引出相生相克的变化
- 闪避、招架和架势，看准时机招架可以重创对手
- 炼丹、闭关、洗练功法、渡劫突破；寿元耗尽时，由下一代弟子继续走下去
- 登天梯、同门切磋、三种结局，通关后进入更难的下一周目
- 三档难度，第一场战斗有分步教学，进度保存在浏览器里

## 操作

| 操作 | 按键 |
|---|---|
| 走动 | WASD |
| 出剑、招架 | 鼠标左键、鼠标右键 |
| 身法（闪避） | 空格 |
| 神通 | Q、E、R |
| 绝技 | F |
| 服丹 | C |
| 交谈、使用 | E |
| 行囊、暂歇 | Tab、Esc |

## 文件

- `project/`：Godot 4.7 工程，用编辑器打开 `project.godot` 即可运行和修改。Windows 版可以用其中的导出预设自行导出
- `project/tools/web/webpack.py`：把导出的网页版切成小块，配上加载页。先导出到 `project/build/web`，再在 `project/` 里运行 `python3 tools/web/webpack.py build/web ../../docs/danqingdu`。它会先清空目标文件夹，运行后请把 `CREDITS.md` 和 `licenses/` 放回去
- `project/scripts/auto.gd`、`bot.gd`：自动试玩，例如 `godot --headless --fixed-fps 20 --path . -- auto log runs=12`
- [设计说明](设计说明.md)

在本机玩网页版时，需要通过本地服务器打开，例如在 `docs/danqingdu` 里运行 `python3 -m http.server`。

## 素材

场景模型来自 Sketchfab 和 Quaternius，声音来自 Freesound，插画与配乐用 Astrocade 生成，人物、龙首、大殿和丹炉的形体用 Hunyuan3D 依据设定图生成。作者和许可见 [CREDITS.md](CREDITS.md) 与 `licenses/`。其中 Hunyuan3D 的许可不适用于欧盟、英国与韩国。

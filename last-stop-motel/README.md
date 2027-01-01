# 末路旅馆 (Last Stop Motel)

负鼠莫克西一遇到困难就装死，这次装得太像，被亡故事务局开了死亡证明。日出之前，要在九号公路沿线找齐三位见证人，证明自己真正活过。

单机像素剧情角色扮演游戏，战斗把回合指令、按键时机和弹幕放在一起，类似 Undertale 和 Deltarune。

**[网页在线玩](https://iris7l.github.io/game-collection/last-stop-motel/)**，电脑和手机浏览器都可以，手机建议横屏。不需要独立显卡。

游戏中有闪光和画面震动，开场和设置里都可以选择减弱。

![标题画面](screenshots/title.webp)

| 旅馆 | 指令 |
|---|---|
| ![旅馆](screenshots/motel.webp) | ![指令](screenshots/battle.webp) |

![躲避弹幕](screenshots/dodge.webp)

## 内容

- 按住按键装死，白色弹幕会穿过身体，绿色弹幕专打装死的人
- 四位同伴，出手的按键方式各不相同
- 敌人可以打倒，也可以用谈话了却它们的心事，之后会搬进旅馆住下
- 每个首领都有自己的玩法，另有一个可以不打的隐藏首领
- 演尸体、抓娃娃两个小游戏，以及三个结局

## 操作

| 操作 | 键盘 |
|---|---|
| 移动 | 方向键或 WASD |
| 确认、对话、出手 | Z、空格或回车 |
| 装死 | 按住 X 或 Shift |
| 返回上一级 | X 或 Esc |
| 打开、关闭菜单 | C |

触屏设备会自动显示摇杆和按钮，也支持手柄。

## 存档

存档保存在玩家自己的浏览器里，换浏览器或换设备不会带过去。

## 本地运行

音乐需要通过网页服务器读取。在本文件夹运行 `python3 -m http.server`，再用浏览器打开 `http://localhost:8000`。

## 目录

| 位置 | 内容 |
|---|---|
| `js/core.js` | 引擎：输入、文字、声音、对话框 |
| `js/data.js` | 数值、道具、技能、敌人和弹幕 |
| `js/battle.js` | 战斗 |
| `js/world.js` | 地图、菜单、商店和存档 |
| `js/story.js` | 剧情、人物和结局 |
| `js/mini.js` | 小游戏 |
| `assets` | 切好的图片、音乐和字体 |
| `art_src` | 切图之前的原图 |
| `tools` | 切图、字体裁剪、导出全部文字 |
| `test` | 自动通关和界面检查，需要 Playwright |

修改游戏文字以后，要重新运行 `tools/fonts.py`，否则新用到的字不会显示成像素字体。这个脚本需要先下载 Fusion Pixel Font 的字体包，放到 `out/fp/package`。

`docs/last-stop-motel` 是在线版，内容与本文件夹的游戏文件相同。

## 许可

素材来源见 [CREDITS.md](CREDITS.md)。字体 Fusion Pixel Font 使用 OFL 许可，全文见 `licenses`。

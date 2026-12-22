# BOOM PARTY!

一人对多名电脑机器人，放炸弹清场，活到最后。12 关闯关，每日挑战，三档难度，有角色和炸弹皮肤商店。

**[网页在线玩](https://iris7l.github.io/game-collection/boom-party/)**，竖屏游戏，手机和电脑浏览器都可以。游戏文字是英文。

## 操作

WASD 或方向键移动，空格放炸弹，手机用屏幕按键。

## 目录

| 位置 | 内容 |
|---|---|
| `source` | 从 Astrocade 取回的完整源码，没有改动 |
| `source/asset_map.json` | 素材清单，包含每个素材的地址和生成时用的提示词 |
| `docs/boom-party` | 网页版，由 `tools/astrocade/build.py` 从 `source` 生成 |

## 素材

2 张图片和 5 段声音，由 PT Game Studio 用提示词生成。素材文件目前存放在 Astrocade 的服务器上，游戏运行时从那里读取。运行 `tools/astrocade/fetch_assets.py` 可以下载到本仓库。

## 和 Astrocade 上的区别

存档和最高分保存在玩家自己的浏览器里，排行榜里只有自己的成绩。

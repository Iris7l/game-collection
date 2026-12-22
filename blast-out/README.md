# BLAST OUT!

四个角色在平台上互相射击，把对手轰出场外。15 关，8 张场地，31 种武器，有装备商店和关间升级。

**[网页在线玩](https://iris7l.github.io/game-collection/blast-out/)**，竖屏游戏，手机和电脑浏览器都可以。游戏文字是英文。

## 操作

WASD 或方向键移动，W 跳，空格射击，手机用屏幕摇杆。

## 目录

| 位置 | 内容 |
|---|---|
| `source` | 从 Astrocade 取回的完整源码，没有改动 |
| `source/asset_map.json` | 素材清单，包含每个素材的地址和生成时用的提示词 |
| `docs/blast-out` | 网页版，由 `tools/astrocade/build.py` 从 `source` 生成 |

## 素材

2 段音乐（画面全部用代码绘制），由 PT Game Studio 用提示词生成。素材文件目前存放在 Astrocade 的服务器上，游戏运行时从那里读取。运行 `tools/astrocade/fetch_assets.py` 可以下载到本仓库。

## 和 Astrocade 上的区别

存档和最高分保存在玩家自己的浏览器里，排行榜里只有自己的成绩。

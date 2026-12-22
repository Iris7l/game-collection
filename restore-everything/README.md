# RESTORE EVERYTHING!

接单把旧物件洗净修好，赚钱买工具和装饰工作室。9 件物品，各有适合的工具。

**[网页在线玩](https://iris7l.github.io/game-collection/restore-everything/)**，竖屏游戏，手机和电脑浏览器都可以。游戏文字是英文。

## 操作

选工具后在物件上滑动。

## 目录

| 位置 | 内容 |
|---|---|
| `source` | 从 Astrocade 取回的完整源码，没有改动 |
| `source/asset_map.json` | 素材清单，包含每个素材的地址和生成时用的提示词 |
| `docs/restore-everything` | 网页版，由 `tools/astrocade/build.py` 从 `source` 生成 |

## 素材

45 张图片和 17 段声音，由 PT Game Studio 用提示词生成。素材文件目前存放在 Astrocade 的服务器上，游戏运行时从那里读取。运行 `tools/astrocade/fetch_assets.py` 可以下载到本仓库。

## 和 Astrocade 上的区别

存档和最高分保存在玩家自己的浏览器里，排行榜里只有自己的成绩。

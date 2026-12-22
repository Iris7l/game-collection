# ONE LAST THING!

把最后几样东西摆进抽屉和盒子里。24 关，有收藏册。

**[网页在线玩](https://iris7l.github.io/game-collection/one-last-thing/)**，竖屏游戏，手机和电脑浏览器都可以。游戏文字是英文。

## 操作

拖动摆放，点一下旋转。

## 目录

| 位置 | 内容 |
|---|---|
| `source` | 从 Astrocade 取回的完整源码，没有改动 |
| `source/asset_map.json` | 素材清单，包含每个素材的地址和生成时用的提示词 |
| `docs/one-last-thing` | 网页版，由 `tools/astrocade/build.py` 从 `source` 生成 |

## 素材

40 张图片和 11 段声音，由 PT Game Studio 用提示词生成。素材文件目前存放在 Astrocade 的服务器上，游戏运行时从那里读取。运行 `tools/astrocade/fetch_assets.py` 可以下载到本仓库。

## 和 Astrocade 上的区别

存档和最高分保存在玩家自己的浏览器里，排行榜里只有自己的成绩。

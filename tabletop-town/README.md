# 桌上小镇 (Tabletop Town)

叠卡经营。卡片上站着真的小房子和小人，把居民拖到树林就开始伐木，把风车建在麦田旁边就会自动磨面。攒物资、盖房子、增加人口，坚守十二天，抵挡四次骷髅来袭。

**[网页在线玩](https://iris7l.github.io/game-collection/tabletop-town/)**，电脑和手机浏览器都可以，约 10 MB。

![白天](screenshots/day.webp)

| 主页 | 蓝图 | 骷髅来袭 |
|---|---|---|
| ![主页](screenshots/menu.webp) | ![蓝图](screenshots/book.webp) | ![骷髅来袭](screenshots/raid.webp) |

## 特点

- 产出的物资自动归堆，工地自动取料，不需要反复搬卡
- 建筑自动取用相邻格子的材料，摆放位置决定生产效率
- 战斗直接在桌面上进行，建筑会被摧毁，箭塔的位置很重要
- 新蓝图可以从卡包获得，也可以混合两种材料来发现
- 17 种建筑、15 项法令、3 档难度，通关后有无尽模式

## 操作

| 操作 | 按键 |
|---|---|
| 安排居民、移动卡片 | 拖动，工作中的居民可拖动卡片左上角的头像 |
| 出售 | 拖到「出售」，或点击卡片后点击「出售」 |
| 打开蓝图 | B |
| 取消建造位置 | Esc 或鼠标右键 |
| 暂停、调整速度 | 空格，1 2 3 |

## 文件

- `src/core.js`、`src/data.js`：规则和数值，不依赖画面
- `src/main.js`、`scene.js`、`gfx.js`、`fx.js`、`audio.js`：画面、操作、特效和声音
- `models/`：游戏用到的模型和动作
- `sim.mjs`：机器人试玩，运行 `node sim.mjs`
- `build.sh`：打包成网页，先运行 `npm install` 和 `pip install fonttools brotli`

## 素材

人物、动作和建筑模型来自 [KayKit](https://github.com/KayKit-Game-Assets)（Kay Lousberg，CC0）。卡片和桌面由代码绘制，声音由代码合成。字体为站酷快乐体和思源黑体（SIL OFL 1.1）。

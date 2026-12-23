# 拉一把 (One More Pull)

老虎机自走棋肉鸽。拉动老虎机，三个相同图案连成一线就招募一名角色，布好阵再开战。战斗中继续拉杆，拉出来的是招式。一局十五波，三个首领。

**[网页在线玩](https://iris7l.github.io/game-collection/one-more-pull/)**，电脑和手机浏览器都可以，约 8.6 MB。

![战斗](screenshots/battle.webp)

| 主页 | 备战 | 修理铺 |
|---|---|---|
| ![主页](screenshots/menu.webp) | ![备战](screenshots/prep.webp) | ![修理铺](screenshots/shop.webp) |

## 特点

- 机器里的图案由玩家增减和镀金，概率本身就是构筑
- 没有连线会得到推动次数，可以把转轮推一格，按钮上会显示即将出现的图案
- 同一台机器，备战时招募角色，战斗中施放招式
- 6 个职业、12 种转职、26 个零件、4 台机器、5 档难度，通关后有无尽模式

## 操作

| 操作 | 按键 |
|---|---|
| 拉杆 | 空格，或点击拉杆 |
| 推动转轮 | Q W E 向下，A S D 向上，或点击箭头 |
| 开战 | 回车 |
| 调整站位、合并角色 | 拖动 |
| 切换速度 | F |
| 暂停 | Esc |

## 文件

- `src/core.js`、`src/data.js`：规则和数值，不依赖画面
- `src/main.js`、`gfx.js`、`fx.js`、`audio.js`：画面、操作、特效和声音
- `models/`：游戏用到的模型和动作
- `sim.mjs`、`tools/`：机器人试玩和平衡测试，运行 `node sim.mjs 60`
- `build.sh`：打包成网页，先运行 `npm install` 和 `pip install fonttools brotli`

## 素材

人物、动作和场景模型来自 [KayKit](https://github.com/KayKit-Game-Assets)（Kay Lousberg，CC0）。老虎机和零件模型由代码生成，声音由代码合成。字体为站酷快乐体和思源黑体（SIL OFL 1.1）。

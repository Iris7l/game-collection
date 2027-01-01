# 脱稿 OFF SCRIPT

怪物摔角联盟的每场比赛都有剧本，谁赢谁输早就写好了。直到有一天，几个专门负责挨打的龙套捡到了整个赛季的剧本，对手下一招要打哪里，他们全都知道。

回合制战棋，带肉鸽成长，类似 Into the Breach。

**[网页在线玩](https://iris7l.github.io/game-collection/off-script/)**，电脑和手机浏览器都可以，约 23 MB，需要浏览器支持 WebGL 2。

![火山辣椒节](screenshots/volcano.webp)

| 主菜单 | 冰原杯 |
|---|---|
| ![主菜单](screenshots/title.webp) | ![冰原杯](screenshots/ice.webp) |

## 内容

- 对手的招式会提前显示，并且不会改变方向，可以把他们推下擂台，也可以挪动他们，让招式落在自己人身上
- 回合结束前会完整预演结果，不靠运气取胜
- 八名选手，各有自己的招式、升级路线和终结技，每次选三名上场
- 五座场馆，各有自己的机关和头牌，一路打到冠军之夜
- 桌子、油桶、围绳、破洞和冰面都可以利用
- 观众人气攒够后可以使用终结技，直播信号耗尽则赛季结束
- 道具、训练馆、商店和意外插曲，每个赛季的路线都不一样
- 多个合同难度、今日特别赛、成就和图鉴
- 进度保存在浏览器里，中途退出后可以继续

## 操作

| 操作 | 方式 |
|---|---|
| 选择选手 | 点按选手或头像，也可以按 1、2、3 |
| 移动 | 点按蓝色格子 |
| 选择招式 | 点按下方的招式，也可以按 Q、W、E、R、T |
| 出招 | 点按目标；手机上第一次点按显示预演，再点一次确认 |
| 撤销 | Z，或点按右下角的按钮 |
| 结束回合 | 空格或回车 |
| 取消、暂停 | Esc |

## 本地运行

游戏需要通过网页服务器打开，直接双击 `index.html` 无法运行。在本文件夹里执行：

```bash
python3 -m http.server 8123
```

然后用浏览器打开 `http://localhost:8123`。

## 目录

| 位置 | 内容 |
|---|---|
| `js/data.js`、`js/moves.js`、`js/events.js`、`js/text.js` | 选手、对手、招式、插曲的数值和文字 |
| `js/sim.js`、`js/run.js` | 对局规则和赛季流程，不依赖画面 |
| `js/stage.js`、`js/char.js`、`js/props.js`、`js/playback.js` | 三维场景、角色动作和特效 |
| `js/main.js`、`js/ui.js`、`js/audio.js` | 界面、流程、存档和声音 |
| `a/` | 模型、图片和声音 |
| `tools/test.mjs`、`tools/ev.mjs` | 规则和插曲自检：`node tools/test.mjs` |
| `tools/bot.mjs` | 机器人自动对局，用来检查平衡：`node tools/bot.mjs 局数 水平 合同等级` |

网页版在 [docs/off-script](../docs/off-script/)，修改后需要同步过去。素材来源见 [CREDITS.txt](CREDITS.txt)，three.js 的许可证在 [lib/THREE-LICENSE.txt](lib/THREE-LICENSE.txt)。

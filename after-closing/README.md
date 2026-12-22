# 打烊之后

闭店之后，柜台上的手办苏醒了。

二次元风格的卡牌爬塔游戏，玩法类似《杀戮尖塔》。花见、绯月、灯里三名角色共用一套牌组和一条生命，轮流站到前排作战。

**[网页在线玩](https://iris7l.github.io/silent60-black-tide/after-closing/)**，电脑和手机浏览器都可以，建议用电脑。首次加载约 5 MB，其余模型在后台读取。

![战斗](screenshots/battle.webp)

| 地图 | 事件 |
|---|---|
| ![地图](screenshots/map.webp) | ![事件](screenshots/event.webp) |

## 内容

- 一局 13 层：战斗、精英、商店、事件、宝箱、休息和首领
- 54 张卡牌，15 种敌人，2 名首领，14 件遗物，5 种药水，6 个事件
- 8 级难度，通关后逐级解锁
- 打出卡牌的角色会移动到前排承受攻击，回合结束时位于前排的角色触发自身效果

## 操作

| 操作 | 方式 |
|---|---|
| 出牌 | 拖到敌人身上，或先点卡牌再点敌人 |
| 选牌 | 数字键 |
| 终结技 | Q |
| 结束回合 | E |
| 取消 | Esc 或右键 |

## 本地运行

需要通过本地服务器打开，直接双击 `index.html` 无法读取模型。

```
cd after-closing
python3 -m http.server 8000
```

然后访问 http://localhost:8000

## 目录

| 位置 | 内容 |
|---|---|
| `js/engine.js` | 战斗规则，不依赖画面 |
| `js/data.js` | 卡牌、敌人、遗物、药水数据 |
| `js/battle.js` | 战斗演出和操作 |
| `js/game.js` | 地图、奖励、商店、事件等流程 |
| `js/scenes.js` | 宝箱和事件的 3D 场景 |
| `js/stage.js` | 舞台、灯光、镜头和特效 |
| `js/actor.js`、`js/moves.js` | 角色骨骼和动作 |
| `js/audio.js` | 实时合成的音乐和音效 |
| `tools/balance` | C++ 平衡模拟器、数据表和对账脚本 |
| `tools/assets` | 模型减面、绑骨和插画渲染脚本 |
| `tools/test` | 自动游玩和点击测试 |

`tools` 里的脚本保留了制作时的路径，用来参考，不能直接运行。`docs/after-closing` 是在线版，内容与本文件夹的游戏文件相同。

## 素材与许可

- 角色和道具模型来自 Tripo（社区作品和自行生成），版权归各自作者
- three.js 使用 MIT 许可，思源宋体（Noto Serif SC）使用 OFL 许可，全文见 `licenses`

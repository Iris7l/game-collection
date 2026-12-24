# 炊烟又起

外婆去世以后，留下九封没有寄出的信。收信的人都曾经住在雁回镇，如今镇上的烟囱大半已经冷了。修好一座房子，寄出一封信，第二天早上便会有人回来。

三维的农场与小镇生活游戏，类似《星露谷物语》。

**[网页在线玩](https://iris7l.github.io/game-collection/smoke-rises-again/)**，电脑和手机浏览器都可以，建议用电脑。首次加载约 33 MB，需要支持 WebGL 2。

![标题](screenshots/title.webp)

| 春天的农场 | 丰收宴 |
|---|---|
| ![农场](screenshots/farm.webp) | ![丰收宴](screenshots/festival.webp) |
| **客栈的晚上** | **冬天的镇子** |
| ![客栈](screenshots/inn.webp) | ![冬天](screenshots/winter.webp) |

![矿洞](screenshots/mine.webp)

## 内容

- 四季种植、浇水、施肥和收获，饲养鸡、牛、羊，把收成加工成果酱和酒
- 钓鱼，四十层矿洞，做饭，手艺，家具布置，画馆捐赠
- 十一位街坊各有作息、喜好和三段心事
- 花朝节、河灯夜、丰收宴、团圆夜四个节日
- 修好九座房子，寄出九封信，之后还有最后一封信和结局
- 进度自动保存在浏览器里，有三个存档位，也可以导出存档码

## 操作

| 操作 | 按键 |
|---|---|
| 走动、慢走 | WASD，按住 Shift |
| 动作 | 鼠标左键、E 或空格 |
| 换手上的东西 | 1 到 0，或滚轮 |
| 背包、地图 | Tab、M |
| 转视角、远近 | 右键拖动、Q |
| 菜单 | Esc |

手机上用左边的摇杆和右边的动作键。觉得卡的话，在设置里把画面改成“流畅”。一天的长短也可以在设置里调。

## 本地运行

需要通过本地服务器打开，直接双击 `index.html` 无法读取模型。

```
cd smoke-rises-again
python3 -m http.server 8000
```

然后访问 http://localhost:8000

## 目录

| 位置 | 内容 |
|---|---|
| `src/game.js` | 玩法规则、时间、存档 |
| `src/data.js` | 作物、鱼、物品、配方、修缮和节日数据 |
| `src/text.js` | 信件、对话和心事 |
| `src/world.js`、`src/area.js` | 镇子、农场、室内和矿洞 |
| `src/core.js` | 渲染、材质和后期 |
| `src/chars.js` | 人物和动物 |
| `src/ui.js` | 界面、商店、钓鱼 |
| `src/audio.js` | 音乐和音效 |
| `a/` | 模型、贴图、声音和字体 |
| `tools/assets` | 建模、打包、动作转换和字体裁剪脚本 |
| `tools/test` | 自动试玩脚本 |

`tools` 里的脚本保留了制作时的目录结构，只供参考，不能直接运行。`docs/smoke-rises-again` 是在线版，内容与本文件夹的游戏文件相同。

## 素材

模型、音乐和音效来自 Quaternius、KayKit、Sketchfab、OpenGameArt、Freesound 等素材库；人物由 Tripo（AI）生成，人物原画和物品图标由 Astrocade（AI）生成。作者和许可见 [CREDITS.md](CREDITS.md)。

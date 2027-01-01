# 无人谢幕 (NO FINAL BOW)

横版动作冒险，类似《空洞骑士》和《奥日》。一座歌剧院里的演出始终不肯结束，道具地窖里的替补木偶被叫醒以后，一路打到大舞台，由玩家决定幕布要不要落下。

**[网页在线玩](https://iris7l.github.io/game-collection/no-final-bow/)**，电脑和手机浏览器都可以，约 16 MB。

![与断桅船长交手](screenshots/captain.webp)

| 标题画面 | 冬日芭蕾 | 导演 |
|---|---|---|
| ![标题画面](screenshots/title.webp) | ![冬日芭蕾](screenshots/frost.webp) | ![导演](screenshots/director.webp) |

## 内容

- 7 个区域、37 个相互连通的房间。冲刺、蹬墙、二段跳和吊钩既用于战斗，也用来打开新的去路
- 命中和弹反会积攒掌声，回复体力与施放绝技都消耗掌声，交替使用不同招式攒得更快
- 7 位头目（其中 1 位可选）、23 种敌人、可搭配的饰物和三种结局，通关后开放头目连战
- 三档难度，另有减慢速度、免受伤害和更改按键等选项
- 进度保存在浏览器里，可以在“设置 → 存档码”中导出备份

## 操作

| 操作 | 键盘 |
|---|---|
| 移动、交谈 | 方向键或 WASD，向上键交谈 |
| 跳跃 | 空格或 Z |
| 攻击 | J 或 X |
| 冲刺 | K 或 C |
| 弹反 | L 或 V |
| 鞠躬回复体力 | 按住 U 或 F |
| 返场绝技 | I 或 G |
| 吊钩 | O 或 E |
| 地图、菜单 | M、Esc |

也支持手柄和触屏。

## 文件

- `src/`：源代码，`world.js` 是地图，`text.js` 是文字，`boss.js` 和 `foes.js` 是头目与敌人，`gl.js` 是 WebGL2 渲染
- `public/`：可以直接部署的成品，`docs/no-final-bow` 是在线版，内容相同
- `art_raw/`：裁切前的原图
- `tools/`：打包、裁切素材的脚本，以及路线可达性、房间出入口、头目战和完整流程的测试
- `DESIGN.md`：设计文档

重新打包先运行 `npm install` 和 `pip install fonttools brotli`，再运行 `bash tools/build.sh`。本地游玩需要通过网页服务器打开 `public/`，例如 `python3 -m http.server -d public`。

## 素材

图片、配乐和部分音效由 AI 生成，发布到要求说明 AI 内容的平台时需要注明，其余音效由代码合成。字体是 Noto Serif SC 和 Cinzel Decorative（SIL Open Font License，见 `licenses/`）。

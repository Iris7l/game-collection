# 长明

二维像素沙盒冒险。山谷的夜晚一天比一天长，老守灯人把提灯交给你，请你把散落在外的五枚火种一枚一枚带回塔上。白天砍树、挖矿、盖屋，带着新做的装备往更深处去，唤醒祭坛，击败吞下火种的头目。

**[网页在线玩](https://iris7l.github.io/game-collection/everlit/)**，请用电脑浏览器，配键盘和鼠标。首次加载约 34 MB，需要支持 WebGL 2。

![守灯谷](screenshots/home.webp)

| 冰洞 | 熔心层 | 苔冠史莱姆王 |
|---|---|---|
| ![冰洞](screenshots/ice.webp) | ![熔心层](screenshots/magma.webp) | ![苔冠史莱姆王](screenshots/king.webp) |

| 晶岩巨像 | 食光者 | 背包与制作 |
|---|---|---|
| ![晶岩巨像](screenshots/golem.webp) | ![食光者](screenshots/eater.webp) | ![背包与制作](screenshots/inventory.webp) |

## 内容

- 每次开局随机生成的山谷，从森林、雪原、沙丘一直向下，经过荧菌林和晶窟，到达熔心层
- 六个头目，各有预警、破绽和三个阶段；每带回一枚火种，塔会更亮，下一座祭坛也会醒来
- 八级工具与武器，近战、弓箭、法杖三种打法，还有护甲、饰品和抓钩
- 盖好屋子，会有行商、铁匠、药师等居民搬来住
- 整个世界由动态光照照亮，提灯和火把决定能看见多远
- 通关后可以请求“更长的夜”，头目会带着更强的力量回来
- 进度保存在浏览器里

## 操作

| 操作 | 按键 |
|---|---|
| 走动、跳跃 | A D，空格 |
| 砍树、挖矿、攻击、放置 | 左键 |
| 与人物、箱子、祭坛互动 | 右键或 F |
| 切换物品 | 数字键或滚轮 |
| 背包与制作 | Tab |
| 抓钩、闪避 | E、Shift，需要相应装备 |
| 治疗、魔力、增益药水 | H、J、B |
| 地图、手记、操作说明 | M、L、F1 |

开局有十步引导，可以随时跳过。

## 文件

- `project/`：Godot 4.7 工程，用编辑器打开即可运行
  - `src/data.gd`：物品、配方、怪物和头目的数据
  - `src/world.gd`：世界生成、碰撞、液体和寻路；`game.gd` 主循环、光照与互动；`boss.gd` 头目；`player.gd` 主角；`ui.gd` 界面
  - `test/`：自动测试，例如 `CM_TEST=flow godot --headless --path project`
- `art_src/`：把三维模型渲染成像素图、生成地形和图标的脚本。下载的原始素材没有放进来，重跑前要先按 `CREDITS.md` 取回
- `font_src/`：裁剪前的完整字体
- `web_shell.html`、`build.sh`：导出网页版到 `../docs/everlit`，加 `all` 同时导出 Windows 版

设计思路见 [DESIGN.md](DESIGN.md)。

## 素材

- 人物、骷髅和家具来自 KayKit，图标、界面、特效和音乐来自 OpenGameArt，音效来自 Freesound，均为 CC0
- 大部分怪物、树木和摆件来自 Sketchfab 与 Poly Pizza，部分为 CC BY，需要署名
- 熔心长虫、食光者和长明塔由 Tripo（AI）生成。发布到要求说明 AI 内容的平台时需要注明
- 地形、远景、光照、工具和矿石图标为自制
- 字体：缝合像素字体（SIL Open Font License，见 `licenses/`），已裁剪
- 引擎：Godot（MIT）

每一项的作者和链接见 [CREDITS.md](CREDITS.md)。

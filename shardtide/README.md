# 碎潮 (Shardtide) 1.3.1

陶瓷战士在涨落的潮水里争夺滩涂的 3D 即时战略游戏，在 Mac 上运行，用键盘和鼠标或触控板操作。退潮时露出的滩涂可以通行和采集，涨潮以后又会把两岸隔开，留在低处的人会被淹。受过重伤的士兵修好以后，身上会多一道金线，也变得更结实。

**下载 Mac 版：https://iris7l.github.io/game-collection/shardtide/**

![滩涂上的交战](screenshots/battle.webp)

## 有什么可以玩

- **战役**：两幕共十四关，主要人物有配音。第一关是教学。
- **远征**：连续打七场，活下来的部下会跟着去下一场。
- **遭遇战**：可以一对一，可以和电脑盟友二对二，也可以三家混战，还能选择夜晚、风雨等天气。
- **三个阵营**：汐庭、烬山和泥裔，各有自己的兵种、建筑和打法。

## 用终端下载

GitHub 限制单个文件不超过 100 MB，安装包因此分成三份。上面的下载页会自动合并，也可以在“终端”里运行：

```bash
cd ~/Downloads && curl -fL "https://raw.githubusercontent.com/Iris7l/game-collection/main/shardtide/shardtide-1.3.1-mac.zip.part[1-3]" -o "shardtide.part#1" && cat shardtide.part[1-3] > shardtide-1.3.1-mac.zip && rm shardtide.part[1-3]
```

## 第一次打开

1. 双击解压，把“碎潮”拖进“应用程序”，再双击打开。需要 macOS 11 或更新的系统，Apple 芯片和 Intel 的 Mac 都能运行。
2. 游戏没有经过苹果公证，系统会拦一次。请点“完成”，不要移到废纸篓。
3. 打开“系统设置 → 隐私与安全性”，在页面下方点“仍要打开”。

画面不够流畅时，可以在“设置”里把画质改成“均衡”或“流畅”。

更新时用新的“碎潮”替换“应用程序”里的旧版即可，战役进度会保留。存档在 `~/Library/Application Support/Godot/app_userdata/碎潮/`。

## 操作

| 做什么 | 怎么做 |
| --- | --- |
| 选人 | 左键点选或拖框，双击选中屏幕里的同类 |
| 移动、采集、修理或攻击 | 右键 |
| 排成一排 | 按住右键拖动 |
| 边走边打 | A 加左键 |
| 停止、守在原地、撤退 | S、D、R |
| 选中全部工人、全部军队 | N、M |
| 编队 | Command 加数字，按数字选回 |
| 暂停 | 空格，暂停时也能下令 |
| 移动镜头、缩放 | 双指滑动、捏合 |
| 查看全部操作 | 对局里按 H |

![汐庭的营地](screenshots/base.webp)

## 源码

- `game/`：Godot 4.7.2（.NET 版）工程，包含画面、界面、战役脚本、模型、贴图和声音
- `src/`：对局的内核，用 C# 写成，包含地图生成、寻路、视野、战斗和电脑对手
- `data/`：兵种、建筑和研究的数值
- `tools/`：生成模型、图标、贴图、音效和配乐的脚本，以及 Mac 版重新签名的脚本。脚本里的路径都从 `shardtide/` 这一层算起

需要 Godot 4.7.2 的 .NET 版和 .NET 8 SDK。先在 `game/` 里运行 `dotnet build`，再用 Godot 打开 `game/project.godot`。

用 Godot 4.7.2 直接导出的 Mac 版在 macOS 27 上打不开，导出以后需要再运行 `tools/mac-sign/sign.sh`。

素材来源见 [CREDITS.md](CREDITS.md)。

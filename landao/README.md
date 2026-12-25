# 岚道 (Landao) 1.0.1

写实风格的赛车游戏，在 Mac 上运行，支持键盘和手柄。山路、海岸和小镇连成一条 9.27 公里的环线，可以在白天、黄昏、夜晚和雨天自由驾驶、比赛、买车和改车。

**下载 Mac 版：https://iris7l.github.io/game-collection/landao/**

![黄昏山路](screenshots/dusk.webp)

## 用终端下载
GitHub 限制单个文件不超过 100 MB，安装包因此分成五份。上面的下载页会自动合并，也可以在“终端”里运行：

```bash
cd ~/Downloads && curl -fL "https://raw.githubusercontent.com/Iris7l/game-collection/main/landao/landao-1.0.1-mac.tar.xz.part[1-5]" -o "landao.part#1" && cat landao.part[1-5] > landao-1.0.1-mac.tar.xz && rm landao.part[1-5]
```

## 第一次打开
1. 双击解压，把“岚道”拖进“应用程序”，再双击打开。Apple 芯片和 Intel 的 Mac 都能运行。
2. 游戏没有经过苹果公证，系统会拦一次。打开“系统设置 → 隐私与安全性”，在页面下方点“仍要打开”。
3. 如果提示文件已损坏，在“终端”里运行下面这行，再重新打开：

```bash
xattr -dr com.apple.quarantine /Applications/岚道.app
```

## 更新和卸载
更新时用新的“岚道”替换“应用程序”里的旧版即可，存档会保留。

彻底删除时先退出游戏，把“应用程序”里的“岚道”移到废纸篓，再在访达里按 Shift + Command + G，依次前往下面的位置删除：

- `~/Library/Application Support/Godot/app_userdata/岚道`：存档、设置和幽灵车记录，删除后无法恢复
- `~/Pictures/岚道`：拍照模式存下的照片
- `~/Library/Saved Application State/game.landao.racing.savedState`：系统记录的窗口状态，不一定存在
- `~/Library/Preferences/game.landao.racing.plist`：系统偏好文件，不一定存在

## 按键
| 操作 | 键盘 | 手柄（Xbox / PlayStation） |
| --- | --- | --- |
| 油门、刹车 | W、S 或上下方向键 | RT、LT / R2、L2 |
| 转向 | A、D 或左右方向键 | 左摇杆 |
| 手刹 | 空格 | A / ✕ |
| 升挡、降挡（手动换挡时） | E、Q | B、X / ○、□ |
| 切换视角 | C | RB / R1 |
| 环顾 | | 右摇杆 |
| 回头看 | B | LB / L1 |
| 倒带 | R | Y / △ |
| 快速重开 | 退格键 | 视图键 / 创建键 |
| 车灯 | H | 方向键上 |
| 闪灯挑战 | F | 方向键左 |
| 进入比赛或车库 | 回车 | 方向键下 |
| 地图 | M | 方向键右 |
| 拍照 | P | |
| 暂停 | Esc | 菜单键 / 选项键 |
| 调试面板、录制输入、重放输入 | F3、F5、F6 | |

## 说明
这里只有打包好的游戏。工程里用到的部分素材不允许单独转发，所以没有附上源文件。素材署名见 [CREDITS.md](CREDITS.md)。

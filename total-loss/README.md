# 全损 (TOTAL LOSS) 2.1.0

1980 年代的美国小城里，所有“人”都是人偶。碰撞测试假人登特在第一千次测试前，开着那辆不肯撞墙的车逃了出来，公司把他们登记为“全损”，派人来销毁。

俯视角动作射击，玩法类似《迈阿密热线》：一击就倒，马上重来。在 Mac 上运行，用键盘和鼠标操作，也支持手柄。游戏文字是中文，场景里的招牌是英文。

**下载 Mac 版：https://iris7l.github.io/game-collection/total-loss/**

![开着罗克珊撞进去](screenshots/street.webp)

## 有什么可以玩

- **战役**：七章共 42 关、90 层，沿途有七个头目。第一次打开会先选难度，再进教学关。
- **夜班**：楼层随机。上班前先选流派、身子和随身道具，每过一层再装一件改装，两百多件改装可以凑成套，也可以自己挑路线、逛商店。
- **配乐**：十七首曲子是专门为它写的，打得越凶，曲子越满。
- **武器和脑袋**：五十多种武器，从射钉枪到平底锅都有。换一颗脑袋，打法也会跟着改变。
- **其他**：回放、加急模式、成就、资料室，还有可以自己画楼层的关卡编辑器。

![夜班](screenshots/night.webp)

![空中花园](screenshots/garden.webp)

## 用终端下载

GitHub 限制单个文件不超过 100 MB，安装包因此分成三份。上面的下载页会自动合并，也可以在“终端”里运行：

```bash
cd ~/Downloads && curl -fL "https://raw.githubusercontent.com/Iris7l/game-collection/main/total-loss/total-loss-2.1.0-mac.zip.part[1-3]" -o "totalloss.part#1" && cat totalloss.part[1-3] > total-loss-2.1.0-mac.zip && rm totalloss.part[1-3]
```

合并后的 SHA-256 是 `5144696e7c6429045db9f6c3e11bba732fd7229b37f6f15bd7584602e7ebc960`。

## 第一次打开

1. 双击解压，把 TOTAL LOSS 拖进“应用程序”，再双击打开。需要 macOS 11 或更新的系统，Apple 芯片和 Intel 的 Mac 都能运行。
2. 游戏没有经过苹果公证，系统会拦一次。请点“完成”，不要移到废纸篓。
3. 打开“系统设置 → 隐私与安全性”，在页面下方点“仍要打开”。

更新时用新的 TOTAL LOSS 替换“应用程序”里的旧版即可，旧版的进度可以接着用。

## 操作

| 做什么 | 怎么做 |
| --- | --- |
| 走路 | W A S D |
| 瞄准 | 鼠标 |
| 开枪、挥打、补一脚 | 左键 |
| 捡起来、扔出去 | 右键 |
| 冲撞 | 空格 |
| 放慢时间 | Shift |
| 往远处看 | E 或中键 |
| 马上重来 | R |
| 暂停 | Esc |

键盘按键可以在设置里更改。

## 源码

- `game/`：Godot 4.7.2 工程，包含程序、关卡、模型、贴图、声音和测试
- `tools/`：在 Blender 里生成模型的脚本，合成原创配乐的脚本，以及整理音效的脚本。里面的路径是制作时的，使用前需要改成自己的

用 Godot 4.7.2 打开 `game/project.godot` 就能运行。直接导出的 Mac 版在 macOS 27 上打不开，导出以后需要再运行 [`shardtide/tools/mac-sign/sign.sh`](../shardtide/tools/mac-sign/)。

### 源码里没有放的录音

2.1.0 的一部分音效用了 [Sonniss GDC 2026 Game Audio Bundle](https://gdc.sonniss.com/) 里的录音。它的[许可](https://sonniss.com/gdc-bundle-license/)允许把录音做进游戏，但不允许把声音文件单独公开，改过的也不行，所以这里没有放这些文件。安装包里的声音是完整的。

从源码运行时，缺少的声音会自动跳过，或者只播放原来的几种，不影响玩。涉及的声音名称和原录音可以在 `tools/sfx3.py` 里查到，从 Sonniss 下载录音包以后能用它重新生成。

素材来源和许可见 [CREDITS.md](CREDITS.md)。

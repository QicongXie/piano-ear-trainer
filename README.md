# 🎹 钢琴音感与音准训练器（Piano Ear & Intonation Trainer）

<p align="center">
  <b>简体中文</b> ·
  <a href="README.en.md">English</a>
</p>

用 Salamander Grand Piano 真实钢琴采样练习听音名、辨音分、调音和旋律找错。1.2 版将「偏高偏低」和「是否相同」合并为「音高判断」。打开「包含相同音」，就能练习判断第二个音偏低、相同还是偏高。

## 🌐 在线体验

无需安装，打开即用（GitHub Pages）：

**👉 https://qicongxie.github.io/piano-ear-trainer/**

本说明对应 1.2 版源码。线上站点在发布分支部署完成后才会更新。

## 📸 界面预览

### 练习与模式入口

![听辨练习界面与练耳小游戏菜单](docs/screenshot-desktop-practice.jpg)

## ✨ 练习入口

主栏提供**音感训练、自由弹奏、练耳小游戏、我的记录**。在音感训练首页设置音域（A0 至 C8 之间，默认 C4 至 A6），所有小游戏都遵守这个范围。范围过窄时会提示调整。自由弹奏始终可用全部 88 键。

**音感训练**：听一个音，再点对应琴键。可以选择无参考、半音阶、自然音阶、上下文窗口、主音、标准 A 或音程参考。答错时可提示方向、距离或不提示。支持六层固定或随机力度、薄弱音优先以及累计正确率曲线。

### 练耳小游戏

| 入口 | 玩法 |
|---|---|
| 微分音听辨 | **音高判断**比较第二音与基准音，可选是否包含相同音。**谁更准**按基准、A、B 顺序播放，选更接近基准的音，区分同侧和异侧。 |
| 调准练习 | 滑块每题从中央开始，实际音高随机偏高或偏低 15 至 40 音分。可单听或同时播放两个音听拍频。每步 0.25 音分，微调键每次 1 音分。确认时残差不超过 5 音分算达标。 |
| 音高记忆 | **听音接龙**用最多五个音键复现 3 至 8 音的乐句。**音高排序**将 3 至 5 张卡从低到高排列，可以拖动或选中后点箭头。可用不同琴键，也可在同一琴键上微调。 |
| 音程训练 | **音程挑战**每轮五题，前三题上行，后两题也可能下行。**音程微偏差**可选上行或下行的纯四度、纯五度或纯八度，判断第二音相对目标偏低、准确还是偏高。 |
| 旋律找错 | 听 5 至 12 个音的短句，选择走调的位置或“全准”。**对照找错**先听标准句，**盲听找错**直接听待判断句。可调速度和偏差，提交后查看位置并复听。 |

### 微分音如何计分

一个半音等于 100 音分。音高判断的二选一、三选一和「谁更准」分别记录难度、正确率和连对，可独立重置。听完再选，重听不限，跳过未答题不会扣分或降档。

- **音高判断**默认关闭「包含相同音」，只需判断偏高或偏低。打开后，偏低、相同、偏高各有三分之一的出题概率。例如在 10 音分档，第二个音相对基准音的偏差可能是 −10、0 或 +10 音分。两种玩法都从 50 音分开始，浏览器会记住开关状态。
- **三选一错题**分为方向判反、漏判（有偏差却选了相同）和误报（两音相同却选了偏高或偏低）。
- **谁更准**从 40 音分开始，难度取两个候选音到基准的距离之差（大值减小值）。例如 A 偏低 25 音分、B 偏高 15 音分，答案为 B，难度为 10 音分。
- 首次答错前，答对快速进两档，最多进到 5 音分。随后通常连对两次进一档，进入 4、3、2 音分档分别需连对 3、4、5 次。答错退一档。“历史最小答对值”只表示曾在该难度答对过一次。

### 我的记录

- **六维画像**分别取单音听辨、音高判断、调准练习、听音接龙、音程微偏差、旋律找错的记录。音高判断只取二选一或三选一中一组同条件记录，两者分开统计。调准看达标率，其余看正确率。每项按相同练习条件跨天累计，样本少时先显示实际题数。六项各满 20 题后显示雷达图，各满 40 题后对比最近和此前各 20 题。每题最多计入一个维度。
- **旧版记录**保留原「偏高偏低」的二选一进度。「是否相同」的旧成绩单独归档，不计入三选一或能力画像。
- **历史曲线**可按玩法和条件筛选，区分首听与重听后的成绩。每题只计第一次提交，各玩法保留最近 320 条明细与累计统计。可单独重置某项练习。
- **备份**支持 JSON 导入、导出。导入会替换本地设置和成绩，建议先导出当前记录。旧备份中缺少逐题条件的统计保留在原练习，历史混合成绩只归档。备份缺少听音接龙最佳轮数时，保留本机纪录。

### 🎹 自由弹奏

虚拟 88 键钢琴，支持鼠标、触屏和电脑键盘。电脑键盘直接覆盖连续 34 个半音（默认 C4–A6），不用切换就能跨八度弹和弦。用 `[` / `]` 或页面上的箭头整体移动音域；鼠标和触屏仍可弹全部 88 键。

手机上先打开「自由弹奏」，再转到横屏。支持触控的手机在较矮的横屏下会自动放大琴键；竖屏也可点「放大琴键」。放大后可横滑琴键，或点箭头每次移动一个八度；这只移动画面，不会改变键盘映射的音高。点「退出」返回普通视图，保持当前横屏方向时不会再次自动放大。

钢琴采样按力度层按需加载。如果某个音加载失败，请点重试后继续。

## ⌨️ 键盘快捷键

| 模式 | 按键 |
|---|---|
| 音感训练 | `A` 出题 · `S` 重听 · `D` 播放参考 · `F` 显示答案 |
| 音高判断 · 二选一 | `A` 出题 · `S` 重听 · `D` 偏高 · `F` 偏低 |
| 音高判断 · 三选一 | **`1` 偏低 · `2` 相同 · `3` 偏高**（从左到右）。`A` 出题 · `S` 重听。也可用 `D` 偏高 · `F` 偏低 · `G` 相同 |
| 微分音 · 谁更准 | `A` 出题 · `S` 重听 · `D` 选 A · `F` 选 B |
| 调准练习 | `A` 出题 · `S` 调低 · `D` 调高 · `F` 确认 · `Z` 重听基准音 · `X` 试听调整音 · `C` 两音同时听 |
| 自由弹奏 | 低区白键 `Z X C V B N M , . /`、黑键 `S D G H J L ;`；高区白键 `Q W E R T Y U I O P`、黑键 `2 3 4 6 7 9 0`；`[` / `]` 平移音域 |
| 听音接龙 | `1`–`5` 弹对应音键 |
| 音程挑战 | `1`–`4` 选择答案 |
| 音程微偏差、旋律找错 | `A` 出题 · `S` 重听 · `1`–`9` 按界面顺序选择，更多位置用屏幕按钮 |
| 音高排序 | `A` 出题 · 数字键按当前位置试听、选中 · `←` / `→` 换位 · 点“确认顺序” |

## 🚀 本地部署

### 本地预览静态页面

在仓库根目录运行以下命令，然后打开 [http://127.0.0.1:7860/](http://127.0.0.1:7860/)：

```bash
python3 -m http.server 7860 --bind 127.0.0.1 --directory docs
```

GitHub Pages 使用的就是 `docs/` 里这套前端和 MP3 采样，不需要 Flask 或转换音频。在线站点和本地预览分别保存于各自的浏览器站点；切换地址、端口、浏览器或设备时，请用 JSON 导出／导入搬迁记录。

### 生成单文件离线版

在安装了 Node.js 的电脑上，从仓库根目录运行下列命令。将 `/path` 换成已有的输出目录，不能覆盖 `docs/index.html`。

```bash
node build-docs.js
node scripts/standalone.cjs /path/ear-offline.html
```

生成的 HTML 内嵌了 `docs/samples/` 中的 180 个 MP3 文件（30 个采样音 × 6 层力度）。直接用浏览器打开该文件即可离线练习。页面不包含个人记录，迁移时请另存 JSON。部分浏览器可能限制本地文件的持久存储。

### 使用 Flask 本地运行

需要自定义采样或启动参数时，使用 Flask：

#### 依赖要求

- **Python 3.6+**
- **Flask**：Web 服务框架
- **ffmpeg**：音频格式转换
- **Git LFS**：管理大型采样资源文件

```bash
# Ubuntu / Debian
sudo apt install ffmpeg git-lfs
# macOS
brew install ffmpeg git-lfs
# 初始化 Git LFS（仅首次）
git lfs install
```

#### 快速开始

```bash
# 1. 克隆仓库
git clone git@github.com:QicongXie/piano-ear-trainer.git
cd piano-ear-trainer

# 2. 一键整备（拉取 LFS 采样 → 解压 → 装依赖 → 预处理音频）
bash setup.sh

# 3. 启动服务
bash run.sh
```

服务默认在后台运行。本机浏览器打开 [http://127.0.0.1:7860/](http://127.0.0.1:7860/)；若只供本机访问，可用 `HOST=127.0.0.1 bash run.sh` 启动。

### 配置项（环境变量）

| 环境变量 | 默认值 | 说明 |
|---------|--------|------|
| `HOST` | `0.0.0.0` | 监听地址 |
| `PORT` | `7860` | 监听端口 |
| `DEBUG` | `false` | 调试模式 |
| `AUDIO_FORMAT` | `mp3` | 音频格式（mp3 / wav） |
| `VELOCITY_LAYERS` | `pp p mp mf f ff` | 力度层（空格分隔） |
| `DEFAULT_LOW_NOTE` | `C4` | 默认音域下界 |
| `DEFAULT_HIGH_NOTE` | `A6` | 默认音域上界 |

```bash
# 使用 wav 格式 + 自定义端口
AUDIO_FORMAT=wav PORT=8080 bash run.sh

# 仅使用单力度（节省磁盘空间）
VELOCITY_LAYERS="mf" bash setup.sh && bash run.sh
```

### 停止服务 / 查看日志

```bash
# 停止：把 PID 换成 run.sh 启动时显示的进程号
kill PID
# 日志
tail -f app.log
```

端口已占用时，启动脚本会退出，不会结束占用端口的进程。可尝试 `PORT=7861 bash run.sh`。

## 🛠️ 开发与静态部署

修改 `templates/index.html` 和 `templates/practice/` 内的 HTML、CSS、JS 片段。Flask 用 Jinja 引入片段，静态构建用 `scripts/template.cjs` 展开相同的引入，再写入默认配置和相对采样路径。`docs/index.html` 是生成文件，请从模板改起。

### 构建与测试

```bash
node build-docs.js
node --test tests/*.test.cjs
```

日常构建直接使用仓库中的采样和校准表。若替换了 `docs/samples/` 中的钢琴采样，可在安装 NumPy 和 ffmpeg 后运行以下命令，重新估计各力度层的基频偏差，更新 `templates/practice/calibration.js` 并构建静态页。

```bash
python3 scripts/calibrate.py
node build-docs.js
```

### 可选的 Git 提交钩子

仓库里的 pre-commit 钩子会在暂存的改动涉及 `templates/`、`scripts/template.cjs` 或 `build-docs.js` 时重新生成并暂存静态页。它使用当前工作目录的文件。已有本机钩子时请合并两者的逻辑。

```bash
cp scripts/git-hooks/pre-commit .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
```

### 部署到 GitHub Pages

`docs/` 已包含生成的页面和采样。在仓库 **Settings → Pages → Deploy from a branch** 选择发布分支和 `/docs` 文件夹（原仓库使用 `main`）。无需额外构建；分支发布完成前，线上页面不会反映本地改动。

### 部署到 EdgeOne Pages

由于 `docs/index.html` 已入库为成品，可直接当静态站发布，无需构建环境：

1. EdgeOne 控制台 → **Pages → 导入 Git 仓库**，授权并选择本仓库；
2. 构建配置：**构建命令留空**、**输出目录（根目录）填 `docs`**、框架预设选 **无 / 静态**；
3. 部署完成后用默认域名访问，或绑定自有域名（国内自定义域名需备案）。

> 改动 `templates/` 后务必先在本地生成并提交 `docs/index.html`（装了上面的 pre-commit hook 即自动完成），EdgeOne 会在下次推送后自动重新部署。

## 📁 项目结构

```
piano-ear-trainer/
├── app.py                  # Flask 后端主程序
├── prepare_samples.py      # 钢琴采样预处理脚本
├── build-docs.js           # 从 templates 生成 docs 静态页面的构建脚本
├── run.sh                  # 服务启动脚本（nohup 后台运行）
├── setup.sh                # 一键整备脚本（LFS 拉取 + 解压 + 预处理）
├── scripts/
│   ├── template.cjs        # 展开静态构建与测试共用的模板片段
│   ├── standalone.cjs      # 生成带采样的离线 HTML
│   ├── calibrate.py        # 更新钢琴采样基频校准表
│   └── git-hooks/
│       └── pre-commit      # 提交时自动重建 docs/index.html 的 git hook
├── tests/                  # Node.js 自动化测试
├── templates/
│   ├── index.html          # 主页面与 Flask 模板
│   └── practice/           # 导航、练习、校准和记录等片段
├── docs/                   # GitHub Pages / EdgeOne 静态页面（含采样与截图）
│   ├── index.html          # [生成] 由 build-docs.js 从 templates 生成
│   ├── samples/            # 供静态站使用的音频采样
│   └── screenshot-desktop-practice.jpg         # 练习与模式入口
├── static/
│   └── samples/            # [生成] 本地预处理后的音频采样
├── SalamanderGrandPianoV3+20161209_48khz24bit.tar  # [LFS] 原始采样包
├── README.md               # 中文说明（默认）
├── README.en.md            # 英文说明
├── .gitattributes          # Git LFS 配置
└── .gitignore
```

> 标注 `[LFS]` 的文件由 Git LFS 管理，标注 `[生成]` 的目录由脚本自动生成。

## 🎵 力度分层方案

原始 Salamander 采样包含 16 级力度（v1–v16），本工具映射为 6 个常用力度级别：

| 力度层 | 含义 | 原始力度范围 | 代表力度 |
|--------|------|------------|---------|
| pp | 极弱 (pianissimo) | v1–v3 | v2 |
| p | 弱 (piano) | v4–v6 | v5 |
| mp | 中弱 (mezzo-piano) | v7–v8 | v8 |
| mf | 中强 (mezzo-forte) | v9–v10 | v10 |
| f | 强 (forte) | v11–v13 | v12 |
| ff | 极强 (fortissimo) | v14–v16 | v15 |

## 🎼 采样来源

[Salamander Grand Piano V3](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) — Alexander Holm 录制的免费钢琴采样，48kHz / 24bit 品质。

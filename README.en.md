# 🎹 Piano Ear & Intonation Trainer

<p align="center">
  <a href="README.md">简体中文</a> ·
  <b>English</b>
</p>

Train note recognition, fine pitch discrimination, tuning and melodic intonation with Salamander Grand Piano samples. Version 1.2 brings Higher or Lower and Same or Different together under **音高判断 (Pitch Judgment)**. Enable **包含相同音 (Include matching notes)** to choose lower, same or higher. The interface is in Simplified Chinese.

## 🌐 Live Demo

No installation needed — open and play (static build on GitHub Pages):

**👉 https://qicongxie.github.io/piano-ear-trainer/**

This guide covers the 1.2 source. The live site updates only after deployment from the publishing branch.

## 📸 Screenshots

### Practice and exercise menu

![Ear-training interface and mini-games menu](docs/screenshot-desktop-practice.jpg)

## ✨ Practice in 1.2

Use the top bar for **Ear Training, Free Play, Mini-games and My Records**. Set the range in Ear Training (A0 to C8, default C4 to A6). Games ask you to widen a range that is too narrow. Free Play always offers all 88 keys.

**Ear Training** plays a note for you to identify on the keyboard. Choose no reference, a chromatic or diatonic scale, a context window, the tonic, a standard A or an interval. Wrong answers can show direction, distance or no hint. Choose fixed or random velocity across six layers, focus on weak notes and view cumulative accuracy.

### Mini-games

| Menu | Activities |
|---|---|
| 微分音听辨 · Fine pitch | **Pitch Judgment** asks how the second note compares to the reference. You can include notes of the same pitch. **Which Is Closer?** plays a reference, A and B. Pick the closer note and compare results for candidates on the same or opposite sides of the reference. |
| 调准练习 · Tuning | The slider starts in the middle. The target starts 15 to 40 cents sharp or flat. Play the notes separately or together to hear beats. Adjust in 0.25-cent steps or use the 1-cent buttons. Finish within 5 cents to meet the goal. |
| 音高记忆 · Pitch memory | **Melody Memory** grows from three to eight notes. Reproduce the sequence using up to five keys. **Pitch Sort** asks you to order three to five cards from low to high by dragging or selecting and using arrows. Choose distinct keys or small shifts of one key. |
| 音程训练 · Intervals | **Interval Challenge** has five questions. The first three ascend and the last two may descend. **Interval Intonation** plays an ascending or descending perfect fourth, fifth or octave. Judge the second note relative to its target as flat, in tune or sharp. |
| 旋律找错 · Melody check | Pick the single mistuned note in a phrase of 5 to 12 notes, or choose “全准” if all are in tune. Play a reference first or listen blind. Set speed and deviation, then review the answer and replay. |

### Fine pitch scoring

One semitone equals 100 cents. Two-choice Pitch Judgment, three-choice Pitch Judgment and Which Is Closer each track difficulty, accuracy and streak independently. You can reset each separately. Listen before answering, replay freely and skip an unanswered question without losing a streak or difficulty level.

- **Pitch Judgment** starts with **包含相同音 (Include matching notes)** off. Choose higher or lower. Turn the option on for an equal chance of lower, same and higher. At 10 cents, for example, the second note can be −10, 0 or +10 cents from the reference. Both variants start at 50 cents. Your browser remembers the setting.
- **Three-choice errors** distinguish reversed direction, misses (choosing same when the pitch changed) and false alarms (choosing higher or lower when the pitch stayed the same).
- **Which Is Closer?** starts at 40 cents. Its difficulty is the gap between the two absolute distances from the reference. If A is 25 cents flat and B is 15 cents sharp, B is closer by 10 cents.
- Before your first miss, each correct answer advances two levels down to a limit of 5 cents. After that, two consecutive correct answers usually advance one level. Entering the 4-, 3- and 2-cent levels requires streaks of 3, 4 and 5 respectively. A miss moves you back one level. The smallest correct difference records a single past success.

### My Records

- **Six-axis profile** uses single notes, Pitch Judgment, Tuning, Melody Memory, Interval Intonation and Melody Check. The fine-pitch axis uses one eligible group of two-choice or three-choice results at a time, keeping the two variants separate. The chart shows tuning goal rates and answer accuracy for the other tasks. Sessions accumulate across days under matching conditions. Early results show raw counts. A radar chart appears at 20 questions on every axis. At 40 on each, it compares the latest 20 with the previous 20. Each question contributes to at most one axis.
- **Previous records** from Higher or Lower carry over to two-choice Pitch Judgment. Same or Different results remain in a separate archive and are excluded from three-choice scores and the profile.
- **History** filters by activity and practice conditions. Compare first-listen and replayed answers. Only the first submission counts. Each activity retains its latest 320 detailed entries and cumulative totals. You can reset an activity separately.
- **Backup** exports or imports JSON. Export first as importing replaces local settings and scores. Older scores without individual question details stay with their original exercises. Combined legacy scores remain archived. If the backup omits the Melody Memory best round count, the local record is retained.

### 🎹 Free Play

A virtual 88-key piano playable by mouse, touch, or computer keyboard. The computer keyboard covers 34 consecutive pitches (C4–A6 by default), so you can play chords across octaves without switching. Shift the entire range with `[` / `]` or the on-screen arrows. Mouse and touch can still play all 88 keys.

On a phone, open Free Play and turn it sideways. The keyboard expands automatically on touch devices in shorter landscape layouts; in portrait you can also tap the expand button. Swipe or use the arrows to scroll an octave at a time. Scrolling moves the view without changing the pitch of the computer keyboard mapping. Use Exit to return to the regular view; it stays closed until you rotate again.

Piano samples load on demand by velocity layer. If a sample fails to load, use the retry button before continuing.

## ⌨️ Keyboard Shortcuts

| Mode | Keys |
|---|---|
| Ear Training | `A` new · `S` replay · `D` play reference · `F` reveal answer |
| Pitch Judgment · Two choices | `A` new · `S` replay · `D` higher · `F` lower |
| Pitch Judgment · Three choices | **`1` lower · `2` same · `3` higher** (left to right). `A` new · `S` replay. Alternative keys are `D` higher · `F` lower · `G` same. |
| Fine pitch · Which Is Closer? | `A` new · `S` replay · `D` choose A · `F` choose B |
| Tuning | `A` new · `S` tune down · `D` tune up · `F` confirm · `Z` replay reference · `X` preview adjusted · `C` play both |
| Free Play | Lower range: `Z X C V B N M , . /` (white), `S D G H J L ;` (black). Upper: `Q W E R T Y U I O P` (white), `2 3 4 6 7 9 0` (black). Shift range with `[` / `]`. |
| Melody Memory | `1`–`5` play the corresponding note |
| Interval Challenge | `1`–`4` select an answer |
| Interval Intonation and Melody Check | `A` new · `S` replay · `1`–`9` choose by displayed position. Use on-screen buttons for later positions. |
| Pitch Sort | `A` new · number keys audition and select by current position · `←` / `→` move · press the on-screen confirm button |

## 🚀 Local Setup

### Preview the GitHub Pages build locally

From the repository root, run the following command, then open [http://127.0.0.1:7860/](http://127.0.0.1:7860/):

```bash
python3 -m http.server 7860 --bind 127.0.0.1 --directory docs
```

GitHub Pages serves the same front end and MP3 samples from `docs/`; no Flask or audio conversion is needed. The online and local versions store progress separately. Export and import a JSON backup when switching addresses, ports, browsers, or devices.

### Create a single offline file

With Node.js installed, run these commands from the repository root. Replace `/path` with an existing output directory. Keep the output separate from `docs/index.html`.

```bash
node build-docs.js
node scripts/standalone.cjs /path/ear-offline.html
```

Open the resulting file directly in a browser. It embeds all 180 MP3s from `docs/samples/` (30 sampled notes across six velocity layers). Personal records travel separately via JSON. Some browsers restrict storage for local files.

### Local Flask build

Use the Flask build if you need custom samples or startup settings:

#### Requirements

- **Python 3.6+**
- **Flask** — web framework
- **ffmpeg** — audio conversion
- **Git LFS** — large sample assets

```bash
# Ubuntu / Debian
sudo apt install ffmpeg git-lfs
# macOS
brew install ffmpeg git-lfs
# Initialize Git LFS (first time only)
git lfs install
```

#### Quick Start

```bash
# 1. Clone
git clone git@github.com:QicongXie/piano-ear-trainer.git
cd piano-ear-trainer

# 2. One-step setup (pull LFS samples → extract → install deps → preprocess audio)
bash setup.sh

# 3. Run
bash run.sh
```

The service runs in the background. Open [http://127.0.0.1:7860/](http://127.0.0.1:7860/) in your browser. To limit access to your own computer, start it with `HOST=127.0.0.1 bash run.sh`.

### Configuration (environment variables)

| Variable | Default | Description |
|---------|--------|------|
| `HOST` | `0.0.0.0` | Bind address |
| `PORT` | `7860` | Port |
| `DEBUG` | `false` | Debug mode |
| `AUDIO_FORMAT` | `mp3` | Audio format (mp3 / wav) |
| `VELOCITY_LAYERS` | `pp p mp mf f ff` | Velocity layers (space-separated) |
| `DEFAULT_LOW_NOTE` | `C4` | Default range lower bound |
| `DEFAULT_HIGH_NOTE` | `A6` | Default range upper bound |

```bash
# wav format + custom port
AUDIO_FORMAT=wav PORT=8080 bash run.sh

# single velocity layer (save disk space)
VELOCITY_LAYERS="mf" bash setup.sh && bash run.sh
```

### Stop / Logs

```bash
kill PID         # replace PID with the process ID printed by run.sh
tail -f app.log  # logs
```

If the port is already in use, the script exits without stopping the other process. Try `PORT=7861 bash run.sh` to use a different port.

## 🛠️ Development & Static Deployment

Edit `templates/index.html` and the HTML, CSS and JS fragments in `templates/practice/`. Flask loads them via Jinja. For static builds, `scripts/template.cjs` expands the same includes and the build sets defaults and relative sample paths. Regenerate `docs/index.html` from these sources.

### Build and test

```bash
node build-docs.js
node --test tests/*.test.cjs
```

Regular builds use the checked-in samples and calibration table. If you replace the audio in `docs/samples/`, install NumPy and ffmpeg and optionally remeasure the fundamental pitch offsets per velocity layer. These commands update `templates/practice/calibration.js` and rebuild the static page.

```bash
python3 scripts/calibrate.py
node build-docs.js
```

### Optional Git hook

If staged changes touch `templates/`, `scripts/template.cjs` or `build-docs.js`, the pre-commit hook rebuilds the static page from working-tree files and stages it. If you already use a local hook, merge the two instead of overwriting it.

```bash
cp scripts/git-hooks/pre-commit .git/hooks/pre-commit && chmod +x .git/hooks/pre-commit
```

### Deploy to GitHub Pages

`docs/` already contains the generated page and samples. In **Settings → Pages → Deploy from a branch**, choose the publishing branch and `/docs` folder (the upstream repository uses `main`). GitHub Pages serves the contents of the selected branch’s `/docs` folder without an additional build.

### Deploy to EdgeOne Pages

Since `docs/index.html` is committed as a finished artifact, deploy it as a static site with no build environment:

1. EdgeOne console → **Pages → Import Git repository**, authorize and pick this repo;
2. Build settings: leave the **build command empty**, set the **output/root directory to `docs`**, framework preset **None / Static**;
3. Access via the default domain, or bind your own (custom domains in mainland China require ICP filing).

> After changing `templates/`, regenerate and commit `docs/index.html` first (the pre-commit hook does this automatically); EdgeOne redeploys on the next push.

## 📁 Project Structure

```
piano-ear-trainer/
├── app.py                  # Flask backend
├── prepare_samples.py      # sample preprocessing
├── build-docs.js           # builds the static docs from templates
├── run.sh                  # start script (nohup background)
├── setup.sh                # one-step setup (LFS pull + extract + preprocess)
├── scripts/
│   ├── template.cjs        # expand shared includes for static builds and tests
│   ├── standalone.cjs      # generate an offline HTML file with audio
│   ├── calibrate.py        # refresh piano pitch offsets
│   └── git-hooks/
│       └── pre-commit      # git hook that rebuilds docs/index.html on commit
├── tests/                  # Node.js tests
├── templates/
│   ├── index.html          # main page and Flask template
│   └── practice/           # navigation, game, calibration and history fragments
├── docs/                   # GitHub Pages / EdgeOne static build (samples + screenshots)
│   ├── index.html          # [generated] built from templates by build-docs.js
│   ├── samples/            # audio samples for the static site
│   └── screenshot-desktop-practice.jpg         # Practice and exercise menu
├── static/
│   └── samples/            # [generated] preprocessed samples for local version
├── SalamanderGrandPianoV3+20161209_48khz24bit.tar  # [LFS] raw sample pack
├── README.md               # Chinese docs (default)
├── README.en.md            # English docs
├── .gitattributes          # Git LFS config
└── .gitignore
```

> `[LFS]` files are managed by Git LFS; `[generated]` directories are produced by scripts.

## 🎵 Velocity Layers

The original Salamander pack has 16 velocity levels (v1–v16), mapped here to 6 common layers:

| Layer | Meaning | Original range | Representative |
|--------|------|------------|---------|
| pp | pianissimo | v1–v3 | v2 |
| p | piano | v4–v6 | v5 |
| mp | mezzo-piano | v7–v8 | v8 |
| mf | mezzo-forte | v9–v10 | v10 |
| f | forte | v11–v13 | v12 |
| ff | fortissimo | v14–v16 | v15 |

## 🎼 Sample Source

[Salamander Grand Piano V3](https://freepats.zenvoid.org/Piano/acoustic-grand-piano.html) — free piano samples recorded by Alexander Holm, 48kHz / 24bit.

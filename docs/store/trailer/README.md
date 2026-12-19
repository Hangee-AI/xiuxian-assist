# 《灵墟》1.0 主预告片 + 竖屏短版（W8-B1）

> 2026-12-19 · W8-B1 · 基线 `origin/main@5908541` · 交付分支 `deliver/W8-B1`
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（755 事件 / 约 38.6 万字 / 12 类结局）。
> 素材：W7-B1/B2/B3/B5/B8 与 1.0.0-rc.1 实机截图（W7-F2 / W7-SS）；音乐 W7-C1/C2；音效 W7-C3。
> 无第三方音乐/视频/图片；**未使用任何生成式 AI 视频**（画面均为已有美术图与实机截图的推拉/合成）。

## 1. 成品

| 文件 | 规格 | 时长 | 大小 | SHA-256 |
|---|---|---:|---:|---|
| `lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 56.0s | 30,665,833 B | `9f434015e98197f382a136c0c51f86dc0dc899eadcf5d8e6120dadd918dcf68b` |
| `lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 30.0s | 10,730,444 B | `5a4a4555f6d405367b32289d92968fc31c8c3fd0f9192967a2258a64471bc30e` |
| `cover-16x9.jpg` | 1920×1080（片头 1.6s 帧） | — | 825,318 B | `5453b94b67f95563a21981515a6a7c0ca89b868ec868982d1ddb6aa46057d487` |
| `cover-9x16.jpg` | 1080×1920（片头 1.4s 帧） | — | 724,931 B | `247ba2f7a87a7a572c86be1190615233c1fc51000660ce5cadfc647ead03b7b1` |
| `SHOTLIST-16x9.md` / `.csv` | 镜头表（时间/画面/字幕/音乐） | — | — | 见 `sha256sums.txt` |
| `SHOTLIST-9x16.md` / `.csv` | 镜头表（时间/画面/字幕/音乐） | — | — | 见 `sha256sums.txt` |

- 技术实测（2026-12-19）：`ffprobe` 两片时长 56.000s / 30.000s；`blackdetect=d=0.15:pix_th=0.10` **无黑屏段**；`ebur128` 横版 **−15.4 LUFS / peak −1.6 dBFS**、竖版 **−14.8 LUFS / peak −2.2 dBFS**，无削波。
- 字幕全部烧录（中文）；无旁白（字幕即文案）。横版/竖版均为独立构图，竖版为竖屏画框版式（非横版裁切）。
- 片尾信息：`755 张事件卡 · 约 38.6 万字 · 12 类结局` / `简体中文 · 单人 · 离线 · 12+ · 1.0 正式版` / `AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本`。不写发售日、价格、平台/发行商关系。
- 文件在仓库内（单文件 < 100MB），无需另放 `deliver/W8-B1/` 大文件；构建脚本与源素材清单在 `deliver/W8-B1/`。

## 2. 镜头表

- 16:9（56s，16 镜 / 含 3 组快切）：`SHOTLIST-16x9.md` / `.csv`
  - 0–3.5s 山门主视觉 + 钩子「你只有一辈子。」；3.5–18s 事件卡/因果账/到期回响；18–30s 剑丹符后山 → 雷云 → 渡劫三问 → 剑开天门；30–43s 结局终章/传灯/人物高光；43–51s 过场·云游/后山/命格/图鉴；51–56s 片尾信息 + AI 披露短句。
- 9:16（30s，9 镜）：`SHOTLIST-9x16.md` / `.csv`
  - 0–3s 竖版主视觉 + 钩子；3–17s 山门 CG/事件卡/因果账/到期回响；17–24s 三问 → 剑开天门；24–27s 结局终章；27–30s 片尾信息 + AI 披露短句。

## 3. 每段素材来源与授权状态

| 类别 | 文件 | 来源 / 分支 | 授权状态 |
|---|---|---|---|
| 主视觉 | `public/assets/art/w7/keyart-title-16x9.jpg`、`keyart-title-9x16.jpg` | W7-B1 | 预生成 AI 辅助美术；L-02 `BLOCKED`（见下） |
| 高光 CG | `docs/packaging/W7-gallery/08/11/12/13-*.jpg` | W7-B8（源自 W7-B2 `public/assets/cg/w7-e1/e19/e24/e30.jpg`） | 预生成 AI 辅助美术；L-02 `BLOCKED` |
| 场景/UI/3D 图库 | `docs/packaging/W7-gallery/21/25/28-*.jpg` | W7-B8 | UI 21 为 `BLOCKED`；25/28 纯代码 3D 为 `CLEAR` |
| 事件插画 + 立绘 | `public/assets/cg/w7-e18.jpg`、`w7-e22.jpg` + `public/assets/npc/w7/aheng.png`、`shen.png` | W7-B2 + W7-B3 | 预生成 AI 辅助美术；L-02 `BLOCKED` |
| 1.0-rc.1 实机截图 | `docs/store/img/w7f2-s03/s04/s05/s06/s07/s08/s14-1920x1080.png` | W7-F2（线上 1.0-rc 实拍） | 实机截图；沿用 W7 口径（截图内 AI 美术同上述披露） |
| 1.0-rc.1 结局终章 | `deliver/W8-B1/sources/p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png` | W7-SS（`origin/integration`） | 实机截图 |
| 过场 | `deliver/W8-B1/sources/transition-yujian-1440-1.4s.mp4`（由 W7-B5 `1440-after.mp4` 8.35–9.75s 裁出，1440×900→1920×1080） | W7-B5（`origin/integration`） | 游戏内加载过场 UI（项目自有代码） |
| BGM | `public/assets/voice/bgm/theme-title-01.ogg`（C1）、`bgm-main-01.ogg`、`bgm-tribulation-01.ogg`（C2） | W7-C1 / W7-C2 | 原创程序化合成，L-02 `CLEAR` |
| SFX | `sfx-paper-page/card-flip/seal-stamp/echo/sword-ring/alchemy-done/thunder/ending-bell/yj-slash/codex-open.ogg` | W7-C3 | 原创程序化合成，L-02 `CLEAR` |
| 字体 | Noto Serif CJK SC | 系统/仓库既有 | SIL OFL 1.1 |
| 第三方 | — | 无 | 无第三方音乐/视频/图片 |

**授权如实披露**：W7-B1/B2/B3/B8 的 AI 辅助美术在 `L-02` 台账仍为 `BLOCKED`（平台条款与 Steamworks AI 披露回执待用户/lead 按 R-19-03 闭环）；本片按要求使用 W7 高光 CG 与实机截图，**不宣称这些素材已获商用授权/已清权**，也不含任何第三方 IP 或第三方未授权素材。音效/音乐为项目原创程序化合成（CLEAR）。

## 4. 文件清单

```
docs/store/trailer/
├── lingxu-1.0-trailer-16x9-1080p.mp4
├── lingxu-1.0-trailer-9x16-30s.mp4
├── cover-16x9.jpg
├── cover-9x16.jpg
├── SHOTLIST-16x9.md / .csv
├── SHOTLIST-9x16.md / .csv
├── README.md
└── sha256sums.txt
deliver/W8-B1/
├── build_trailer.py            # 复跑脚本
├── source-manifest.json        # 全部源素材路径/字节/sha256/授权状态
└── sources/
    ├── p20-s18-endingchapter-v1.0.0-rc.1-1920x1080.png
    ├── transition-yujian-1440-1.4s.mp4
    ├── _comp-e18-aheng.jpg     # 脚本派生合成（W7-B2+W7-B3）
    └── _comp-e22-shen.jpg      # 脚本派生合成（W7-B2+W7-B3）
```

## 5. 复跑

```bash
python3 deliver/W8-B1/build_trailer.py
# 需要 /usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc、ffmpeg、Pillow、numpy
# 重新生成 docs/store/trailer/*.mp4 / cover-*.jpg / SHOTLIST-*.md,cs
```

## 6. 待确认（不阻塞本轮交付）

- 片尾版本字样当前为「1.0 正式版」；若 W8-A1 最终版本号/措辞变化，改 `build_trailer.py` 中片尾文案后重跑即可。
- 实机画面取自 1.0-rc.1 实机截图（W7-F2 / W7-SS）；若 1.0.0 正式版要求全部重拍为 1.0.0 截图，需等正式版构建/线上后再补拍替换（待 lead 定）。
- W7 AI 辅助美术 `BLOCKED` 闭环：按 R-19-03 由 W8-D1/D2 出材料、用户完成 Steamworks AI 披露回执与平台条款。

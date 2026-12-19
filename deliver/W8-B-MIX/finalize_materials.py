#!/usr/bin/env python3
"""W8-B-MIX · 生成本轮交付清单、哈希、Press Kit manifest 与 zip。

输出：
- docs/store/trailer/README.md、sha256sums.txt
- press-kit/trailer/README.md、press-kit/trailer/lingxu-trailer-cover-1920x1080.jpg
- press-kit/manifest.json
- press-kit/lingxu-press-kit-1.0.0.zip
- deliver/W8-B-MIX/source-manifest.json
"""
from __future__ import annotations

import hashlib
import json
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TRAILER = ROOT / "docs/store/trailer"
PK = ROOT / "press-kit"
OUT = ROOT / "deliver/W8-B-MIX"
BASE = "origin/deliver/R21-H5@1868dd9fd592f0426326bf8a684eb56c15bf924e"
EVID = "00ead95e31b1b14849807432785a6a7fa1b86c37"


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def file_info(path: Path, rel: str | None = None) -> dict:
    return {
        "path": rel or str(path.relative_to(ROOT)),
        "bytes": path.stat().st_size,
        "sha256": sha256(path),
    }


def main():
    h = TRAILER / "lingxu-1.0-trailer-16x9-1080p.mp4"
    v = TRAILER / "lingxu-1.0-trailer-9x16-30s.mp4"
    c_h = TRAILER / "cover-16x9.jpg"
    c_v = TRAILER / "cover-9x16.jpg"
    for p in [h, v, c_h, c_v]:
        assert p.exists(), p

    hi = file_info(h)
    vi = file_info(v)
    chi = file_info(c_h)
    cvi = file_info(c_v)

    trailer_readme = f"""# 《灵墟》1.0 主预告片 + 竖屏短版（W8-B-MIX · 新旧混排重剪）

> 2026-12-20 · W8-B-MIX · 基线 `{BASE}`（1.0-rc.3 候选树）
> 口径：`docs/handoff/RULINGS_2026-12-19.md` R-19-01（755 事件 / 约 38.6 万字 / 12 类结局 / 单世 129 卡 / 280 世 12/12 / 合并最高 11.43% / 单 seed 最坏 22.5%）。
> 画面：**全部取自 H5 真实构建**（`docs/review/r21/H5/shots/**`，走查证据提交 `{EVID[:7]}`）：标题页（H2 定稿 A）、进场 CG 山门全景、12 场景回旧图、首卡、渡劫、结局。
> 音轨：H4 回旧的 8 首 BGM（本片用 `bgm-1` / `bgm-2` / `battle` / `ending`）+ `intro-amb.mp3`；**未使用** ASSET-VETO 禁用的 W7 `.ogg` 音频。旧 BGM 授权待用户确认，不宣称清权。

## 1. 成品

| 文件 | 规格 | 时长 | 大小 | SHA-256 |
|---|---|---:|---:|---|
| `lingxu-1.0-trailer-16x9-1080p.mp4` | 1920×1080 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 52.0s | {hi['bytes']:,} B | `{hi['sha256']}` |
| `lingxu-1.0-trailer-9x16-30s.mp4` | 1080×1920 / 30fps / H.264 High yuv420p + AAC 192k 48k stereo | 30.0s | {vi['bytes']:,} B | `{vi['sha256']}` |
| `cover-16x9.jpg` | 1920×1080（片头 1.6s 帧） | — | {chi['bytes']:,} B | `{chi['sha256']}` |
| `cover-9x16.jpg` | 1080×1920（片头 1.4s 帧） | — | {cvi['bytes']:,} B | `{cvi['sha256']}` |
| `SHOTLIST-16x9.md` / `.csv` | 13 镜 / 12 场景快切（时间/画面/字幕/音乐） | — | — | 见 `sha256sums.txt` |
| `SHOTLIST-9x16.md` / `.csv` | 10 镜 / 12 场景快切 | — | — | 见 `sha256sums.txt` |

- 字幕全部烧录（中文）；无旁白（字幕即文案）；横 / 竖为独立构图（竖版 16:9 画框版式，非横版裁切）。
- 片尾数字只用 R-19-01；AI 披露短句：`AI 辅助美术（人工筛选/修整）· 程序化音效 · 原创文本`。
- 不写发售日、价格、平台 / 发行商关系；不使用 `*-v3` 作场景背景、不使用 `w7f2-*`、不使用 P20 纸卡 UI、不含云游画面。

## 2. 镜头表

- 16:9（52.0s）：`SHOTLIST-16x9.md` / `.csv`
- 9:16（30.0s）：`SHOTLIST-9x16.md` / `.csv`

## 3. 素材来源（逐项 SHA-256 见 `deliver/W8-B-MIX/source-manifest.json`）

| 类别 | 来源 |
|---|---|
| 标题页 | `docs/review/r21/H5/shots/1920x1080/01-title.png`（H2 定稿 A） |
| 进场 CG / 全景 | `03-intro-a.png`、`04-intro-b.png`、`05-pano.png` |
| 首卡 | `07-first-card.png` |
| 12 场景（回旧图） | `14-map` / `15-gate` / `16-plaza` / `17-library` / `18-forest` / `19-alchemy` / `20-sword` / `21-realm` / `22-tribulation` / `23-fu` / `24-zhen` / `25-shop` |
| 图鉴 | `28-codex.png`、`35-codex-from-ending.png` |
| 渡劫 | `30-trib-question.png`、`31-trib-panel.png`、`33-trib-after.png` |
| 结局 | `34-ending.png` |
| BGM / 环境音 | `public/assets/voice/bgm/{{bgm-1,bgm-2,battle,ending}}.mp3`、`public/assets/voice/intro-amb.mp3` |
| 字体 | Noto Serif CJK SC（SIL OFL 1.1） |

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
deliver/W8-B-MIX/
├── build_trailer.py
└── source-manifest.json
```

## 5. 复跑

```bash
python3 deliver/W8-B-MIX/build_trailer.py
```
（需要系统 Noto Serif CJK、ffmpeg、Pillow、numpy；输出到 `docs/store/trailer/`。）

## 6. 待用户定

- 预告片公开播放链接：**待用户定**（B 站 / YouTube / Steam）。
- 旧 8 首 BGM 授权：**待用户确认**（不宣称已清权）。
- 正式版号 / 发售日 / 价格 / 运营主体 / 发行商：**待用户定**（版本号未改，仍 1.0.0-rc.2）。
"""
    (TRAILER / "README.md").write_text(trailer_readme, encoding="utf-8")

    files = [
        "lingxu-1.0-trailer-16x9-1080p.mp4",
        "lingxu-1.0-trailer-9x16-30s.mp4",
        "cover-16x9.jpg",
        "cover-9x16.jpg",
        "SHOTLIST-16x9.md",
        "SHOTLIST-16x9.csv",
        "SHOTLIST-9x16.md",
        "SHOTLIST-9x16.csv",
        "README.md",
    ]
    sums = []
    for name in files:
        p = TRAILER / name
        sums.append(f"{sha256(p)}  {name}")
    (TRAILER / "sha256sums.txt").write_text("\n".join(sums) + "\n", encoding="utf-8")

    # Press kit cover
    shutil.copyfile(c_h, PK / "trailer/lingxu-trailer-cover-1920x1080.jpg")
    pk_cover = file_info(PK / "trailer/lingxu-trailer-cover-1920x1080.jpg")

    pk_trailer_readme = f"""# 预告片（Trailer）链接与母版（W8-B-MIX）

- 公开播放链接：**待用户定**（上传 B 站 / YouTube / Steam 后回填；未上传前不写虚构链接）
- 横版母版（1920×1080，52.0s / 30fps）：仓库 `docs/store/trailer/lingxu-1.0-trailer-16x9-1080p.mp4`
  - {hi['bytes']:,} B · sha256 `{hi['sha256']}`
- 竖版母版（1080×1920，30.0s / 30fps）：仓库 `docs/store/trailer/lingxu-1.0-trailer-9x16-30s.mp4`
  - {vi['bytes']:,} B · sha256 `{vi['sha256']}`
- 封面帧：`lingxu-trailer-cover-1920x1080.jpg`（{pk_cover['bytes']:,} B · sha256 `{pk_cover['sha256']}`）
- 逐镜表：仓库 `docs/store/trailer/SHOTLIST-16x9.md` / `.csv` 与 `SHOTLIST-9x16.md` / `.csv`
- 备注：画面全部取自 H5 真实构建（标题页 H2 定稿 A / 进场 CG 山门全景 / 12 场景回旧图 / 首卡 / 渡劫 / 结局）；音轨为 H4 回旧 BGM + intro-amb，授权待用户确认。
"""
    (PK / "trailer/README.md").write_text(pk_trailer_readme, encoding="utf-8")

    # Press kit manifest (all files except manifest.json and zip)
    manifest_files = []
    for p in sorted(PK.rglob("*")):
        if not p.is_file():
            continue
        rel = str(p.relative_to(PK))
        if rel in ("manifest.json", "lingxu-press-kit-1.0.0.zip"):
            continue
        manifest_files.append(file_info(p, rel))
    manifest = {
        "name": "灵墟 Press Kit",
        "version": "1.0-candidate-w8-b-mix",
        "generated_at": "2026-12-20",
        "baseline": BASE,
        "screenshot_evidence_commit": EVID,
        "source_of_truth": "docs/handoff/RULINGS_2026-12-19.md R-19-01",
        "placeholders": [
            "发售日：待用户定",
            "价格：待用户定",
            "运营/发行主体：待用户定",
            "联系方式：待用户定",
            "预告片公开链接：待用户定",
        ],
        "files": manifest_files,
    }
    (PK / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    # Zip all 23 files
    zpath = PK / "lingxu-press-kit-1.0.0.zip"
    if zpath.exists():
        zpath.unlink()
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for p in sorted(PK.rglob("*")):
            if not p.is_file():
                continue
            rel = str(p.relative_to(PK))
            if rel == "lingxu-press-kit-1.0.0.zip":
                continue
            z.write(p, rel)
    zinfo = file_info(zpath)

    # Source manifest for B1/B2/B3 evidence
    src_manifest = {
        "task": "W8-B-MIX",
        "baseline": BASE,
        "screenshot_evidence_commit": EVID,
        "title_visual": "public/assets/art/w7/keyart-title-16x9.webp + H2 定稿 A（马善政毛笔楷书，index.html / public/assets/fonts/MaShanZheng-subset.woff2）",
        "scene_rule": "H1 回旧 12 图：gate-v2.jpg / sect-map-hi.jpg / plaza.jpg / pano/{library,forest,alchemy,sword,realm,fu,zhen,shop}.jpg / tribulation.jpg + 结局尾景；*-v3 仅作事件 CG/画廊/商店图候选，不作场景背景",
        "prohibited_avoided": ["P20 米白纸卡 UI", "w7f2-* 旧图", "*-v3 作为场景背景", "W7 .ogg 音频（ASSET-VETO）", "云游画面（J3/J4）"],
        "numbers_source": "docs/handoff/RULINGS_2026-12-19.md R-19-01",
        "audio": [
            {"path": "public/assets/voice/bgm/bgm-1.mp3", "status": "H4 回旧 BGM；授权待用户确认（不宣称清权）", **file_info(ROOT / "public/assets/voice/bgm/bgm-1.mp3")},
            {"path": "public/assets/voice/bgm/bgm-2.mp3", "status": "H4 回旧 BGM；授权待用户确认（不宣称清权）", **file_info(ROOT / "public/assets/voice/bgm/bgm-2.mp3")},
            {"path": "public/assets/voice/bgm/battle.mp3", "status": "H4 回旧 BGM；授权待用户确认（不宣称清权）", **file_info(ROOT / "public/assets/voice/bgm/battle.mp3")},
            {"path": "public/assets/voice/bgm/ending.mp3", "status": "H4 回旧 BGM；授权待用户确认（不宣称清权）", **file_info(ROOT / "public/assets/voice/bgm/ending.mp3")},
            {"path": "public/assets/voice/intro-amb.mp3", "status": "CLEAR project_generated", **file_info(ROOT / "public/assets/voice/intro-amb.mp3")},
        ],
        "h5_sources": [],
        "deliverables": {
            "trailer": [file_info(h), file_info(v), file_info(c_h), file_info(c_v)],
            "press_kit_zip": zinfo,
        },
    }
    used = {
        "01-title.png", "03-intro-a.png", "04-intro-b.png", "05-pano.png",
        "07-first-card.png", "14-map.png", "15-gate.png", "16-plaza.png",
        "17-library.png", "18-forest.png", "19-alchemy.png", "20-sword.png",
        "21-realm.png", "22-tribulation.png", "23-fu.png", "24-zhen.png",
        "25-shop.png", "28-codex.png", "30-trib-question.png", "31-trib-panel.png",
        "33-trib-after.png", "34-ending.png", "35-codex-from-ending.png",
    }
    for name in sorted(used):
        p = ROOT / "docs/review/r21/H5/shots/1920x1080" / name
        src_manifest["h5_sources"].append(file_info(p))
    for name in ["07-first-card.png", "15-gate.png"]:
        p = ROOT / "docs/review/r21/H5/shots/390x844" / name
        src_manifest["h5_sources"].append(file_info(p))
    (OUT / "source-manifest.json").write_text(json.dumps(src_manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print("TRAILER_16x9", hi)
    print("TRAILER_9x16", vi)
    print("PK_ZIP", zinfo)
    print("PK_FILES", len(manifest_files))


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""P-30 交付自检：文件、DRAFT、字数、禁用词、AI 披露、截图/哈希、凭据、边界。"""
from __future__ import annotations

import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / "docs/packaging/P-30-assets/evidence/validation.json"

BANNED = [
    "开放世界", "3A", "次世代", "最", "第一", "唯一", "100%", "顶级",
    "极致", "完美", "绝对", "联机", "多人", "多语言", "全程配音", "已获全部授权",
    "已获商用授权",
]

REQUIRED = [
    "docs/packaging/P-30-store-assets.md",
    "docs/packaging/P-30-store-copy.md",
    "docs/packaging/P-30-one-pager.md",
    "docs/packaging/P-30-assets/scripts/capture_p30_shots.py",
    "docs/packaging/P-30-assets/scripts/validate_p30.py",
    "docs/packaging/P-30-assets/screenshots/capture-manifest.json",
    "docs/handoff/REPORT_P-30.md",
]


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    fails = []
    notes = []

    for rel in REQUIRED:
        if not (ROOT / rel).exists():
            fails.append(f"缺文件：{rel}")

    docs = [
        "docs/packaging/P-30-store-assets.md",
        "docs/packaging/P-30-store-copy.md",
        "docs/packaging/P-30-one-pager.md",
        "docs/handoff/REPORT_P-30.md",
    ]
    for rel in docs:
        p = ROOT / rel
        if p.exists():
            t = p.read_text(encoding="utf-8")
            if "DRAFT" not in t:
                fails.append(f"缺 DRAFT 标记：{rel}")
            for pat in (r"github_pat_[A-Za-z0-9_]+", r"\bghp_[A-Za-z0-9]{20,}", r"x-access-token"):
                if re.search(pat, t):
                    fails.append(f"疑似凭据：{rel}")

    # 禁用词（只扫对外净稿与一页纸）
    for rel in ["docs/packaging/P-30-store-copy.md", "docs/packaging/P-30-one-pager.md"]:
        t = (ROOT / rel).read_text(encoding="utf-8")
        hits = [w for w in BANNED if w in t]
        if hits:
            fails.append(f"禁用词 {rel}: {hits}")
        else:
            notes.append(f"禁用词 0：{rel}")

    # 短描述字数
    copy_text = (ROOT / "docs/packaging/P-30-store-copy.md").read_text(encoding="utf-8")
    sec = copy_text.split("## 2. 短描述", 1)[1].split("## 3.", 1)[0]
    bodies = [ln[2:].strip() for ln in sec.splitlines() if ln.startswith("> ")]
    bodies = [b for b in bodies if b and not b.startswith("**") and len(b) < 120]
    limits = [35, 40, 50]
    if len(bodies) != 3:
        fails.append(f"短描述条数应为 3，实际 {len(bodies)}：{bodies}")
    else:
        lens = []
        for i, b in enumerate(bodies):
            n = len(b)
            lens.append(n)
            if n > limits[i]:
                fails.append(f"短描述 {i + 1} 超限：{n} > {limits[i]}")
        notes.append(f"短描述字数：{lens}")

    # AI 披露逐条与 legal-config.js 对齐
    lc = (ROOT / "src/legal-config.js").read_text(encoding="utf-8")
    m = re.search(r"aiDisclosure:\s*\[(.*?)\]", lc, re.S)
    if not m:
        fails.append("无法从 src/legal-config.js 提取 aiDisclosure")
    else:
        items = re.findall(r"'([^']+)'", m.group(1))
        if len(items) < 6:
            fails.append(f"aiDisclosure 条目异常：{len(items)}")
        for doc_rel in ["docs/packaging/P-30-store-copy.md", "docs/packaging/P-30-store-assets.md"]:
            dt = (ROOT / doc_rel).read_text(encoding="utf-8")
            for it in items:
                if it not in dt:
                    fails.append(f"AI 披露缺项（{doc_rel}）：{it[:30]}…")
        notes.append(f"AI 披露比对 {len(items)} 条")

    # 截图 manifest
    man_path = ROOT / "docs/packaging/P-30-assets/screenshots/capture-manifest.json"
    if man_path.exists():
        man = json.loads(man_path.read_text(encoding="utf-8"))
        shots = man.get("screenshots", [])
        if len(shots) != 12:
            fails.append(f"截图数量应 12，实际 {len(shots)}")
        if not str(man.get("source_commit", "")).startswith("4be3f11"):
            fails.append(f"manifest source_commit 异常：{man.get('source_commit')}")
        dims = {"1440": 0, "390": 0}
        for s in shots:
            p = man_path.parent / s["file"]
            if not p.exists():
                fails.append(f"缺截图：{s['file']}")
                continue
            if p.read_bytes()[:8] != b"\x89PNG\r\n\x1a\n":
                fails.append(f"非 PNG：{s['file']}")
            if sha256(p) != s["sha256"]:
                fails.append(f"sha256 不一致：{s['file']}")
            if s["width"] == 1440 and s["height"] == 900:
                dims["1440"] += 1
            elif s["width"] == 390 and s["height"] == 844:
                dims["390"] += 1
            else:
                fails.append(f"尺寸异常：{s['file']} {s['width']}x{s['height']}")
            if s.get("source_commit") != man.get("source_commit"):
                fails.append(f"截图 commit 不一致：{s['file']}")
        if dims["1440"] != 10 or dims["390"] != 2:
            fails.append(f"尺寸分布异常：{dims}")
        notes.append(f"截图 12：1440×900={dims['1440']} · 390×844={dims['390']}")

    # 文档关键锚点
    main_doc = (ROOT / "docs/packaging/P-30-store-assets.md").read_text(encoding="utf-8")
    for i in range(1, 11):
        if f"SC-{i:02d}" not in main_doc:
            fails.append(f"主文档缺 SC-{i:02d}")
    for k in ["SC-01M", "SC-06M", "4be3f11", "263", "16 张", "一图三程", "Pass-2"]:
        if k not in main_doc:
            fails.append(f"主文档缺锚点：{k}")
    for k in ["**灵墟**", "A 套", "B 套", "## 4. 标签"]:
        if k not in copy_text:
            fails.append(f"文案缺锚点：{k}")
    tags = ["叙事", "剧情丰富", "选择导向", "多结局", "修仙", "角色扮演", "文字冒险", "时间管理",
            "资源管理", "卡牌战斗", "独立", "单人", "水墨", "风格化", "氛围", "重玩价值", "角色培养", "国产"]
    tag_sec = copy_text.split("## 4. 标签", 1)[1].split("## 5.", 1)[0]
    for tag in tags:
        if f"`{tag}`" not in tag_sec:
            fails.append(f"标签缺失：{tag}")

    # 边界：只允许 docs/packaging/P-30* 与 docs/handoff/REPORT_P-30.md（git 工作树）
    import subprocess
    st = subprocess.run(["git", "status", "--porcelain"], cwd=ROOT, capture_output=True, text=True)
    bad = []
    for ln in st.stdout.splitlines():
        path = ln[3:].strip().strip('"')
        if path.startswith("docs/packaging/P-30") or path == "docs/handoff/REPORT_P-30.md":
            continue
        if path in ("docs/packaging/P-30-assets/",):
            continue
        bad.append(path)
    if bad:
        fails.append(f"越界改动：{bad}")
    else:
        notes.append("边界：仅 docs/packaging/P-30* 与 docs/handoff/REPORT_P-30.md")

    res = {"ok": not fails, "fails": fails, "notes": notes}
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(res, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(res, ensure_ascii=False, indent=2))
    return 0 if not fails else 1


if __name__ == "__main__":
    sys.exit(main())

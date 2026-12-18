#!/usr/bin/env python3
"""W7-B8 · 生成 before/after/audit 预览页并截 1440/390 证据截图。

输出：
  docs/review/w7/B8/gallery-before.html
  docs/review/w7/B8/gallery-after.html
  docs/review/w7/B8/audit.html
  docs/review/w7/B8/before-1440x900.png / after-1440x900.png
  docs/review/w7/B8/before-390x844.png / after-390x844.png
  docs/review/w7/B8/audit-1440x900.png / audit-390x844.png
  docs/review/w7/B8/preview-check.json
"""
from __future__ import annotations

import html
import json
import os
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / "docs/review/w7/B8"
DELIVER = ROOT / "deliver/W7-B8"
GALLERY = ROOT / "docs/packaging/W7-gallery"


def esc(s: str) -> str:
    return html.escape(str(s), quote=True)


def rel_from_review(p: str) -> str:
    # p 是仓库相对路径；REVIEW 在 docs/review/w7/B8（相对仓库 4 层）
    return "../../../../" + p.lstrip("/")


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def find_chrome() -> str:
    for c in [os.environ.get("W7_CHROME", ""), "/opt/google/chrome/chrome",
              shutil.which("google-chrome") or "", shutil.which("chromium") or ""]:
        if c and Path(c).exists():
            return c
    raise SystemExit("no chrome")


CSS = """
:root{--ink:#080c12;--paper:#e8e1d2;--gold:#c9a86a;--gold-hi:#f0d79a;--muted:#a9b3b8;--red:#be5242}
*{box-sizing:border-box}
html,body{margin:0;padding:0;background:var(--ink);color:var(--paper);font-family:"Noto Serif CJK SC","Noto Serif SC","Songti SC",serif;-webkit-font-smoothing:antialiased}
body{padding:20px 24px 40px}
header{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;border-bottom:1px solid rgba(201,168,106,.28);padding-bottom:12px;margin-bottom:14px}
h1{margin:0;font-size:24px;letter-spacing:.14em;color:var(--gold-hi);font-weight:600}
.sub{font-size:12px;color:var(--muted);line-height:1.7;margin-top:5px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{border:1px solid rgba(201,168,106,.34);background:rgba(201,168,106,.08);color:var(--gold);padding:4px 9px;border-radius:999px;font-size:11px;letter-spacing:.06em;white-space:nowrap}
.grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.card{background:#0b1117;border:1px solid rgba(201,168,106,.18);border-radius:5px;overflow:hidden;min-width:0}
.card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#04070a}
.card .meta{padding:5px 7px 6px;font-size:10.5px;line-height:1.45;color:#cfc7b4}
.card .meta b{color:var(--gold-hi);font-weight:500;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.card .meta span{display:block;font-size:9.5px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.badge-b{color:#e28f82}.badge-c{color:#8fbfa8}
.vert{margin-top:16px}
.vert h2,.audit h2{font-size:15px;color:var(--gold);letter-spacing:.12em;margin:0 0 8px}
.vgrid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
.vgrid .card img{aspect-ratio:9/16}
table{width:100%;border-collapse:collapse;font-size:11px}
th,td{border-bottom:1px solid rgba(201,168,106,.14);padding:6px 8px;text-align:left;vertical-align:top;line-height:1.55}
th{color:var(--gold);font-weight:500;position:sticky;top:0;background:#0b1117}
td.mono{font-family:ui-monospace,Menlo,monospace;font-size:10px;color:#cfc7b4}
.summary{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-bottom:14px}
.stat{background:#0b1117;border:1px solid rgba(201,168,106,.2);border-radius:5px;padding:10px 12px}
.stat b{display:block;font-size:20px;color:var(--gold-hi);font-weight:500}
.stat span{font-size:11px;color:var(--muted)}
@media (max-width:1100px){.grid,.vgrid{grid-template-columns:repeat(3,minmax(0,1fr))}.summary{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:640px){
 body{padding:12px 12px 28px}
 h1{font-size:18px}
 .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .vgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .summary{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 .card .meta{font-size:9.5px}
 .card .meta span{font-size:8.5px}
 table{font-size:9.5px}
 th,td{padding:4px 5px}
 .hide-m{display:none}
}
"""


def html_page(title: str, subtitle: str, chips: list[str], body: str) -> str:
    chips_html = "".join(f'<span class="chip">{esc(c)}</span>' for c in chips)
    return f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title><style>{CSS}</style></head>
<body>
<header>
  <div><h1>{esc(title)}</h1><div class="sub">{subtitle}</div></div>
  <div class="chips">{chips_html}</div>
</header>
{body}
</body></html>"""


def main() -> None:
    manifest = json.loads((GALLERY / "manifest.json").read_text(encoding="utf-8"))
    b8 = manifest["b8"]
    horizons = b8["horizontal"]
    verticals = b8["vertical"]
    metrics = json.loads((REVIEW / "metrics.json").read_text(encoding="utf-8"))
    audit = json.loads((REVIEW / "consistency-audit.json").read_text(encoding="utf-8"))

    total_jpg = sum(e["jpg_bytes"] for e in horizons)
    total_webp = sum(e["webp_bytes"] for e in horizons)
    new_jpg = sum(e["jpg_bytes"] for e in horizons if e["kind"] != "b1_reuse")
    new_webp = sum(e["webp_bytes"] for e in horizons if e["kind"] != "b1_reuse")
    max_jpg = max(e["jpg_bytes"] for e in horizons)
    max_webp = max(e["webp_bytes"] for e in horizons)

    # ---------- BEFORE ----------
    before_cards = []
    for e in horizons:
        bp = e.get("_before_path") or e["file_jpg"]
        img_url = rel_from_review(bp)
        bm = e["metrics"]["before"]
        cl = "badge-b" if e["clearance"] == "BLOCKED" else "badge-c"
        before_cards.append(
            f'<div class="card"><img src="{esc(img_url)}" alt="{esc(e["title"])}" loading="eager">'
            f'<div class="meta"><b>{esc(e["id"])} · {esc(e["title"])}</b>'
            f'<span>{bm["width"]}×{bm["height"]} · {e.get("source_bytes", e["jpg_bytes"]):,} B · '
            f'lum {bm["mean_lum"]:.3f} · sat {bm["mean_sat"]:.3f}</span>'
            f'<span class="{cl}">{esc(e["clearance"])} · 源：{esc(Path(e["source"]).name)}</span></div></div>'
        )
    before_html = html_page(
        "灵墟 · W7-B8 图库 BEFORE（基线 d769fbb）",
        "基线 `docs/packaging/W7-gallery/` 仅 W7-B1 主视觉 6 组（12 文件）；其余源图分散在 1280×720 / 768×1024 / 1440×900 / 1920×1080 多种尺寸，未统一裁切/压暗。下方按 30 张选图列出处理前原图与实测指标。",
        [f"基线 {b8['baseline']}", "30 张选图 · 未统一处理", f"源尺寸 {sorted(set(f'{e['metrics']['before']['width']}×{e['metrics']['before']['height']}' for e in horizons))}"],
        '<div class="grid">' + "".join(before_cards) + "</div>",
    )
    (REVIEW / "gallery-before.html").write_text(before_html, encoding="utf-8")

    # ---------- AFTER ----------
    after_cards = []
    for e in horizons:
        img_url = rel_from_review(e["file_jpg"])
        am = e["metrics"]["after"]
        d = e.get("deltas") or {}
        cl = "badge-b" if e["clearance"] == "BLOCKED" else "badge-c"
        after_cards.append(
            f'<div class="card"><img src="{esc(img_url)}" alt="{esc(e["title"])}" loading="eager">'
            f'<div class="meta"><b>{esc(e["id"])} · {esc(e["title"])}</b>'
            f'<span>1920×1080 · JPG {e["jpg_bytes"]:,} B / WebP {e["webp_bytes"]:,} B</span>'
            f'<span>lum {am["mean_lum"]:.3f} · contrast {am["contrast_std"]:.3f} · sat {am["mean_sat"]:.3f}</span>'
            f'<span class="{cl}">{esc(e["clearance"])} · {esc(e["category"])}</span></div></div>'
        )
    vcards = []
    for v in verticals:
        img_url = rel_from_review(v["file_jpg"])
        vcards.append(
            f'<div class="card"><img src="{esc(img_url)}" alt="{esc(v["title"])}" loading="eager">'
            f'<div class="meta"><b>{esc(v["id"])} · {esc(v["title"])}</b>'
            f'<span>{v["dimensions"][0]}×{v["dimensions"][1]} · JPG {v["jpg_bytes"]:,} B / WebP {v["webp_bytes"]:,} B</span>'
            f'<span class="badge-b">{esc(v["clearance"])} · 沿用 B1</span></div></div>'
        )
    after_body = (
        f'<div class="summary">'
        f'<div class="stat"><b>30</b><span>横向 1920×1080（27 张新增 + 3 张 B1 复用）</span></div>'
        f'<div class="stat"><b>3</b><span>竖版 1080×1920（沿用 B1，不改不重做）</span></div>'
        f'<div class="stat"><b>{total_jpg:,} B</b><span>30 横图 JPG 合计（新增 27：{new_jpg:,} B）</span></div>'
        f'<div class="stat"><b>{total_webp:,} B</b><span>30 横图 WebP 合计（新增 27：{new_webp:,} B）</span></div>'
        f'<div class="stat"><b>≤{max_jpg:,} B</b><span>JPG 单张最大（上限 400,000 B）</span></div>'
        f'<div class="stat"><b>≤{max_webp:,} B</b><span>WebP 单张最大（上限 220,000 B）</span></div>'
        f'<div class="stat"><b>{b8["clearance_counts"]["BLOCKED"]} / {b8["clearance_counts"]["CLEAR"]}</b><span>BLOCKED / CLEAR（生图 BLOCKED 不伪标 CLEAR）</span></div>'
        f'<div class="stat"><b>0</b><span>改造 src / index / 路由 / 存档 key</span></div>'
        f'</div>'
        '<div class="grid">' + "".join(after_cards) + "</div>"
        '<div class="vert"><h2>竖版 3 张（1080×1920 · 沿用 W7-B1）</h2><div class="vgrid">' + "".join(vcards) + "</div></div>"
    )
    after_html = html_page(
        "灵墟 · W7-B8 对外图库 AFTER（30 横 + 3 竖）",
        "30 张对外图：主视觉 3（B1 复用）+ 场景 4 + CG 6 + 人物 5 + UI 6 + 云游 3 + 后山 3；统一 1920×1080 裁剪/压暗/去饱和/暗角/颗粒。逐张 before/after 指标见 <code>metrics.json</code>。",
        ["W7-B8", "1920×1080 · 30 张", "竖版 3 张", "统一裁剪/压暗", f"JPG ≤{max_jpg:,} B", f"WebP ≤{max_webp:,} B"],
        after_body,
    )
    (REVIEW / "gallery-after.html").write_text(after_html, encoding="utf-8")

    # ---------- AUDIT ----------
    rows_html = []
    for i, r in enumerate(audit["rows"], start=1):
        dims = "×".join(map(str, r.get("dimensions", []))) if r.get("dimensions") else "—"
        if "bytes_total" in r:
            vol = f"{r['bytes_total']:,} B ({r.get('bytes_min')}–{r.get('bytes_max')})"
        elif "bytes" in r:
            vol = f"{r['bytes']:,} B"
        elif "dimension_counts" in r:
            vol = ", ".join(f"{k}×{v}" for k, v in r["dimension_counts"].items())
        else:
            vol = "—"
        if "mean_lum_range" in r:
            tri = f"lum {r['mean_lum_range'][0]:.3f}–{r['mean_lum_range'][1]:.3f}<br>sat {r['mean_sat_range'][0]:.3f}–{r['mean_sat_range'][1]:.3f}"
        elif "mean_lum" in r:
            tri = f"lum {r['mean_lum']:.3f}<br>contrast {r['contrast_std']:.3f} · sat {r['mean_sat']:.3f}"
        else:
            tri = "—"
        rows_html.append(
            f"<tr><td>{i}</td><td>{esc(r.get('category',''))}</td>"
            f"<td class=\"mono\">{esc(r['path'])}</td><td>{r.get('count',1)}</td>"
            f"<td>{esc(dims)}</td><td>{esc(vol)}</td><td>{tri}</td>"
            f"<td>{esc(r['issue'])}</td><td>{esc(r['b8_action'])}（{esc(r['owner'])}）</td></tr>"
        )
    sev = audit["severity_counts"]
    audit_body = (
        f'<div class="summary">'
        f'<div class="stat"><b>{audit["total_rows"]}</b><span>走查条目（按文件/组）</span></div>'
        f'<div class="stat"><b>{sev.get("P0",0)}</b><span>P0 还旧项</span></div>'
        f'<div class="stat"><b>{sev.get("P1",0)}</b><span>P1 不统一项</span></div>'
        f'<div class="stat"><b>{sev.get("P2",0)}</b><span>P2 残留项</span></div>'
        f'</div>'
        '<div class="audit"><div style="overflow-x:auto"><table><thead><tr>'
        '<th>#</th><th>类别</th><th>路径 / 范围</th><th>数量</th><th>尺寸</th><th>体积 / 分布</th><th>指标</th><th>问题</th><th>处置 / 归属</th>'
        '</tr></thead><tbody>' + "".join(rows_html) + "</tbody></table></div></div>"
    )
    audit_html = html_page(
        "灵墟 · W7-B8 视觉一致性走查 · 还旧/不统一清单",
        "逐项实测尺寸 / 体积 / 平均亮度 / 对比度 / 饱和度；完整 JSON 见 <code>consistency-audit.json</code>。B5/B6/B7 远程无分支（ls-remote 核对），仅登记交集风险。",
        [f"P0 {sev.get('P0',0)}", f"P1 {sev.get('P1',0)}", f"P2 {sev.get('P2',0)}", "B1-B4 只读不改", "生图 BLOCKED 不伪标 CLEAR"],
        audit_body,
    )
    (REVIEW / "audit.html").write_text(audit_html, encoding="utf-8")

    # ---------- 截图 ----------
    from playwright.sync_api import sync_playwright

    port = free_port()
    srv = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(ROOT)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)
    checks = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, executable_path=find_chrome(),
                                        args=["--no-sandbox", "--disable-gpu", "--hide-scrollbars"])
            for name, page_file, vp in (
                ("before", "gallery-before.html", (1440, 900)),
                ("after", "gallery-after.html", (1440, 900)),
                ("before", "gallery-before.html", (390, 844)),
                ("after", "gallery-after.html", (390, 844)),
                ("audit", "audit.html", (1440, 900)),
                ("audit", "audit.html", (390, 844)),
            ):
                w, h = vp
                ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
                page = ctx.new_page()
                page.goto(f"http://127.0.0.1:{port}/docs/review/w7/B8/{page_file}", wait_until="load", timeout=60000)
                page.wait_for_function(
                    """() => Array.from(document.images).every((i) => i.complete)""", timeout=30000
                )
                page.wait_for_timeout(350)
                info = page.evaluate(
                    """() => {
                      const imgs = Array.from(document.images);
                      return {
                        images_total: imgs.length,
                        images_loaded: imgs.filter((i) => i.complete && i.naturalWidth > 0).length,
                        scrollWidth: document.documentElement.scrollWidth,
                        innerWidth: window.innerWidth,
                        overflowX: document.documentElement.scrollWidth - window.innerWidth,
                        cards: document.querySelectorAll('.card').length,
                      };
                    }"""
                )
                out = REVIEW / f"{name}-{w}x{h}.png"
                page.screenshot(path=str(out), full_page=False)
                rec = {"page": page_file, "shot": str(out.relative_to(ROOT)), "viewport": [w, h], **info}
                checks.append(rec)
                print(f"shot {out.name} imgs {info['images_loaded']}/{info['images_total']} overflowX={info['overflowX']}", flush=True)
                ctx.close()
            browser.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except Exception:
            srv.kill()

    payload = {"task": "W7-B8", "checks": checks, "pass": all(c["overflowX"] == 0 and c["images_loaded"] == c["images_total"] for c in checks)}
    (REVIEW / "preview-check.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (DELIVER / "preview-check.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("preview check pass =", payload["pass"])


if __name__ == "__main__":
    main()

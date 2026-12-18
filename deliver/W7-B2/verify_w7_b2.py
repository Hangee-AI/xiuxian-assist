#!/usr/bin/env python3
"""W7-B2 · 30 张高光事件插画接入验收（文件门禁 + 事件卡渲染 + ≥8 张截图）

复跑：
  python3 deliver/W7-B2/verify_w7_b2.py

说明：
- E1 的 30 张高光事件数据尚未合入本卡；使用现有美术验收通道
  `scenes.html?cg=<artKey>`（等价于事件卡填写 img/cg 字段）验证 30 张全接入。
- 截图落在 docs/review/w7/B2/screenshots/。
"""
from __future__ import annotations

import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "docs/review/w7/B2"
SHOTS = OUT / "screenshots"
MAX_BYTES = 160_000
SIZE = (1280, 720)
SHOT_KEYS = ["w7-e1", "w7-e7", "w7-e12", "w7-e17", "w7-e20", "w7-e23", "w7-e26", "w7-e30"]


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def find_chrome() -> str | None:
    for c in [
        "/opt/google/chrome/chrome",
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
    ]:
        if c and Path(c).exists():
            return c
    return None


def check_files() -> list[dict]:
    rows = []
    for i in range(1, 31):
        key = f"w7-e{i}"
        r = {"art_key": key}
        ok = True
        for ext in ("jpg", "webp"):
            p = ROOT / "public/assets/cg" / f"{key}.{ext}"
            r[f"{ext}_exists"] = p.exists()
            if not p.exists():
                ok = False
                continue
            b = p.stat().st_size
            r[f"{ext}_bytes"] = b
            r[f"{ext}_under_160k"] = b <= MAX_BYTES
            ok = ok and b <= MAX_BYTES
            if ext == "jpg":
                with Image.open(p) as im:
                    r["dimensions"] = list(im.size)
                    ok = ok and im.size == SIZE and im.format == "JPEG"
            else:
                with Image.open(p) as im:
                    r["webp_dimensions"] = list(im.size)
                    ok = ok and im.size == SIZE and im.format == "WEBP"
            q = OUT / f"{key}.{ext}"
            r[f"review_{ext}_matches"] = q.exists() and q.read_bytes() == p.read_bytes()
            ok = ok and r[f"review_{ext}_matches"]
        r["pass"] = ok
        rows.append(r)
    return rows


def make_site(tmp: Path) -> Path:
    site = tmp / "site"
    site.mkdir(parents=True)
    os.symlink(ROOT / "src", site / "src")
    os.symlink(ROOT / "public/assets", site / "assets")
    os.symlink(ROOT / "package.json", site / "package.json")
    html = (ROOT / "scenes.html").read_text(encoding="utf-8")
    html = html.replace('src="./scenes.js', 'src="./src/scenes.js')
    (site / "scenes.html").write_text(html, encoding="utf-8")
    return site


def main():
    SHOTS.mkdir(parents=True, exist_ok=True)
    report = {"task": "W7-B2", "date": "2026-12-19", "checks": {}, "failures": []}

    # 1) 文件门禁
    rows = check_files()
    file_fail = [r["art_key"] for r in rows if not r["pass"]]
    report["checks"]["files"] = {
        "pass": not file_fail,
        "count_jpg": sum(1 for r in rows if r.get("jpg_exists")),
        "count_webp": sum(1 for r in rows if r.get("webp_exists")),
        "max_jpg_bytes": max(r.get("jpg_bytes", 0) for r in rows),
        "max_webp_bytes": max(r.get("webp_bytes", 0) for r in rows),
        "all_1280x720": all(r.get("dimensions") == list(SIZE) and r.get("webp_dimensions") == list(SIZE) for r in rows),
        "all_review_copies_match": all(r.get("review_jpg_matches") and r.get("review_webp_matches") for r in rows),
        "failed": file_fail,
    }
    if file_fail:
        report["failures"].append(f"files failed: {file_fail}")

    # 2) 浏览器接入验收
    chrome = find_chrome()
    if not chrome:
        report["checks"]["browser"] = {"pass": False, "error": "no chrome binary"}
        report["failures"].append("no chrome binary")
    else:
        port = free_port()
        with tempfile.TemporaryDirectory(prefix="w7b2-site-") as td:
            site = make_site(Path(td))
            srv = subprocess.Popen(
                [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
                cwd=str(site), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            time.sleep(1.0)
            browser_rows = []
            try:
                with sync_playwright() as p:
                    browser = p.chromium.launch(headless=True, executable_path=chrome, args=["--no-sandbox", "--disable-gpu"])
                    page = browser.new_page(viewport={"width": 1440, "height": 900})
                    cg_404 = []
                    page.on("response", lambda r: cg_404.append((r.status, r.url)) if r.status >= 400 and "/assets/cg/" in r.url and "w7-missing" not in r.url else None)
                    page.goto(f"http://127.0.0.1:{port}/scenes.html?cg=w7-e1", wait_until="load", timeout=30000)
                    page.wait_for_timeout(900)
                    try:
                        page.get_by_text("先不选，按常人走").click(timeout=2500)
                        page.wait_for_timeout(400)
                    except Exception:
                        pass

                    def show_card(field: str, key: str):
                        page.evaluate(
                            """([field, key]) => {
                                window.__scene.card({debug:true, [field]: key, kicker:'CG 验收', title:key, body:'',
                                  opts:[{t:'收起', fx:()=>window.__scene.close()}]});
                            }""",
                            [field, key],
                        )

                    # 首张走 ?cg= 初始通道
                    first = page.evaluate(
                        """() => { const i=document.querySelector('.ev-cg'); const w=document.querySelector('.ev-cg-wrap');
                          return {wrap: w?w.getBoundingClientRect().toJSON():null, src: i?i.currentSrc:null,
                                  nw: i?i.naturalWidth:0, nh: i?i.naturalHeight:0}; }"""
                    )
                    browser_rows.append({"art_key": "w7-e1", "via": "?cg=w7-e1", "ok": bool(first["wrap"] and first["nw"] == 1280 and first["src"] and ".webp" in first["src"]), **first})

                    # 其余 29 张通过事件卡 img 字段（覆盖 E1 的 img 接线）
                    for i in range(2, 31):
                        key = f"w7-e{i}"
                        show_card("img", key)
                        ok = False
                        info = {}
                        deadline = time.time() + 5
                        while time.time() < deadline:
                            info = page.evaluate(
                                """() => { const i=document.querySelector('.ev-cg'); const w=document.querySelector('.ev-cg-wrap');
                                  return {src: i?i.currentSrc:null, nw: i?i.naturalWidth:0, nh: i?i.naturalHeight:0,
                                          complete: i?i.complete:false, h: w?w.getBoundingClientRect().height:0,
                                          ww: w?w.getBoundingClientRect().width:0}; }"""
                            )
                            if info["complete"] and info["nw"] == 1280 and info["nh"] == 720:
                                ok = True
                                break
                            page.wait_for_timeout(120)
                        browser_rows.append({"art_key": key, "via": "card.img", "ok": ok and bool(".webp" in info.get("src", "")), **info})

                    # 8 张桌面截图（正式事件卡上部展示）
                    for key in SHOT_KEYS:
                        show_card("img", key)
                        page.wait_for_function(
                            "() => { const i=document.querySelector('.ev-cg'); return i && i.complete && i.naturalWidth===1280; }",
                            timeout=6000,
                        )
                        page.wait_for_timeout(450)
                        page.screenshot(path=str(SHOTS / f"event-card-1440-{key}.jpg"), type="jpeg", quality=88)

                    # 缺图兜底：统一墨迹纹样
                    show_card("img", "w7-missing")
                    page.wait_for_timeout(900)
                    fb = page.evaluate(
                        """() => { const w=document.querySelector('.ev-cg-wrap'); const pic=document.querySelector('.ev-cg-wrap picture');
                          const cs=w?getComputedStyle(w):null;
                          return {wrap: !!w, wrap_h: w?w.getBoundingClientRect().height:0, pic_display: pic?getComputedStyle(pic).display:null,
                                  bg: cs?cs.backgroundImage:null}; }"""
                    )
                    page.screenshot(path=str(SHOTS / "fallback-ink-1440.jpg"), type="jpeg", quality=88)
                    report["checks"]["fallback"] = {
                        "pass": bool(fb["wrap"] and fb["wrap_h"] == 200 and fb["pic_display"] == "none" and fb["bg"] and "gradient" in fb["bg"]),
                        **fb,
                    }

                    # 390 移动端事件卡截图
                    page.set_viewport_size({"width": 390, "height": 844})
                    page.wait_for_timeout(250)
                    show_card("img", "w7-e20")
                    page.wait_for_function(
                        "() => { const i=document.querySelector('.ev-cg'); return i && i.complete && i.naturalWidth===1280; }",
                        timeout=6000,
                    )
                    page.wait_for_timeout(450)
                    page.screenshot(path=str(SHOTS / "event-card-390-w7-e20.jpg"), type="jpeg", quality=88)
                    browser.close()

                bad = [r["art_key"] for r in browser_rows if not r["ok"]]
                report["checks"]["browser"] = {
                    "pass": not bad and not cg_404,
                    "loaded_count": sum(1 for r in browser_rows if r["ok"]),
                    "cg_404": cg_404,
                    "failed": bad,
                    "rows": browser_rows,
                }
                if bad:
                    report["failures"].append(f"browser failed: {bad}")
                if cg_404:
                    report["failures"].append(f"cg 404: {cg_404}")
            finally:
                srv.terminate()

    report["screenshots"] = sorted(p.name for p in SHOTS.glob("*.jpg"))
    report["pass"] = not report["failures"]
    (OUT / "integration-check.json").write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "pass": report["pass"],
        "files": report["checks"]["files"],
        "browser": {k: v for k, v in report["checks"].get("browser", {}).items() if k != "rows"},
        "fallback": report["checks"].get("fallback"),
        "screenshots": report["screenshots"],
        "failures": report["failures"],
    }, ensure_ascii=False, indent=2))
    sys.exit(0 if report["pass"] else 1)


if __name__ == "__main__":
    main()

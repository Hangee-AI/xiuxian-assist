#!/usr/bin/env python3
"""W8-B-MIX · 物料门禁自检（本地静态服务 + Playwright/Chrome）。

检查：
1. docs/store 页面 1440×900 / 390×844：无横向溢出、无 console/page error、图片全部加载、视频就绪、链接 0 404（含隐私/协议页）
2. 旧数字 / 禁用词 / w7f2 / w7ss / -v3 / P20 / 云游 扫描
3. 图片尺寸 / 胶囊尺寸 / press-kit 文件齐全
4. 截图与渲染存 docs/review/w8/B-MIX/
"""
from __future__ import annotations

import functools
import http.server
import json
import re
import socketserver
import subprocess
import sys
import threading
import urllib.parse
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
STORE = ROOT / "docs/store"
EVID = ROOT / "docs/review/w8/B-MIX"
PK = ROOT / "press-kit"

OLD_RE = re.compile(r"717|322,508|322508|32 万|开篇 42|回响链 46|42 \+ 46|117 张|118 张|纯读 65|纯读 64|含决策 81|含决策 79|0\.13%|0\.26%|11/12")
BANNED_RE = re.compile(r"全手绘|零 ?AI|w7f2-|w7ss-|P20|云游|御剑|风回原")


def check_text():
    hits = {}
    files = [STORE / "landing.html", STORE / "privacy.html", STORE / "terms.html"]
    files += [PK / "factsheet/factsheet-zh.md", PK / "README.md", PK / "legal/rights-notes.md", ROOT / "docs/store/trailer/README.md"]
    files += sorted((ROOT / "docs/store/trailer").glob("SHOTLIST-*.md"))
    for f in files:
        if not f.exists():
            continue
        txt = f.read_text(encoding="utf-8")
        txt = re.sub(r"[0-9a-f]{64}", "", txt)
        old = OLD_RE.findall(txt)
        ban = BANNED_RE.findall(txt) if f.suffix == ".html" else []
        if old or ban:
            hits[str(f.relative_to(ROOT))] = {"old": old, "banned": ban}
    return hits


def check_images():
    errors = []
    expect_store = {
        "keyart-title-16x9.jpg": (1920, 1080),
        "keyart-title-16x9.webp": (1920, 1080),
        "h5mix-s01-first-card-1920x1080.png": (1920, 1080),
        "h5mix-s02-map-1920x1080.png": (1920, 1080),
        "h5mix-s03-gate-1920x1080.png": (1920, 1080),
        "h5mix-s04-library-1920x1080.png": (1920, 1080),
        "h5mix-s05-sword-1920x1080.png": (1920, 1080),
        "h5mix-s06-trib-question-1920x1080.png": (1920, 1080),
        "h5mix-s07-trib-after-1920x1080.png": (1920, 1080),
        "h5mix-s08-ending-1920x1080.png": (1920, 1080),
        "h5mix-m01-first-card-390x844.png": (390, 844),
        "h5mix-m02-gate-390x844.png": (390, 844),
    }
    for name, size in expect_store.items():
        p = STORE / "img" / name
        if not p.exists():
            errors.append(f"missing {p}")
            continue
        im = Image.open(p)
        if im.size != size:
            errors.append(f"{name}: {im.size} != {size}")
    for old in STORE.glob("img/w7f2-*"):
        errors.append(f"forbidden old image still present: {old.name}")
    caps = {
        "capsule_main_616x353.png": (616, 353),
        "capsule_header_460x215.png": (460, 215),
        "capsule_hero_1920x620.png": (1920, 620),
    }
    for name, size in caps.items():
        p = STORE / "capsule" / name
        if not p.exists():
            errors.append(f"missing {p}")
            continue
        im = Image.open(p)
        if im.size != size:
            errors.append(f"{name}: {im.size} != {size}")
    pk_imgs = {
        "keyart/lingxu-keyart-16x9-1920x1080.jpg": (1920, 1080),
        "keyart/lingxu-keyart-16x9-1920x1080.webp": (1920, 1080),
        "keyart/lingxu-keyart-1x1-1080x1080.jpg": (1080, 1080),
        "keyart/lingxu-keyart-1x1-1080x1080.webp": (1080, 1080),
        "screenshots/lingxu-screenshot-01-title-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-02-intro-pano-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-03-first-card-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-04-map-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-05-gate-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-06-alchemy-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-07-tribulation-1920x1080.png": (1920, 1080),
        "screenshots/lingxu-screenshot-08-ending-1920x1080.png": (1920, 1080),
        "trailer/lingxu-trailer-cover-1920x1080.jpg": (1920, 1080),
    }
    for name, size in pk_imgs.items():
        p = PK / name
        if not p.exists():
            errors.append(f"missing press-kit {name}")
            continue
        im = Image.open(p)
        if im.size != size:
            errors.append(f"press-kit {name}: {im.size} != {size}")
    return errors


def check_zip():
    import hashlib
    import zipfile
    z = PK / "lingxu-press-kit-1.0.0.zip"
    if not z.exists():
        return {"ok": False, "error": "missing zip"}
    with zipfile.ZipFile(z) as zf:
        names = [n for n in zf.namelist() if not n.endswith("/")]
        bad = zf.testzip()
    h = hashlib.sha256(z.read_bytes()).hexdigest()
    return {"ok": bad is None and len(names) == 23, "files": len(names), "bytes": z.stat().st_size, "sha256": h, "testzip": bad}


def check_links_files():
    """解析 landing/privacy/terms 的本地引用，确认文件均存在。"""
    bad = []
    checked = 0
    for page in [STORE / "landing.html", STORE / "privacy.html", STORE / "terms.html"]:
        txt = page.read_text(encoding="utf-8")
        for attr_url in re.findall(r'(?:href|src)="([^"]+)"', txt):
            if attr_url.startswith(("http://", "https://", "mailto:", "#", "data:")):
                continue
            u = attr_url.split("#")[0].split("?")[0]
            if not u:
                continue
            p = (page.parent / u).resolve()
            checked += 1
            if not p.exists():
                bad.append({"page": page.name, "ref": attr_url, "resolved": str(p.relative_to(ROOT))})
    return checked, bad


def run_browser_checks():
    from playwright.sync_api import sync_playwright

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(STORE))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    base = f"http://127.0.0.1:{port}"
    results = {}
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path="/usr/bin/google-chrome",
                headless=True,
                args=["--no-sandbox", "--disable-background-timer-throttling",
                      "--disable-backgrounding-occluded-windows", "--disable-renderer-backgrounding"],
            )
            for label, vw, vh, mobile in [("1440", 1440, 900, False), ("390", 390, 844, True)]:
                ctx = browser.new_context(viewport={"width": vw, "height": vh}, is_mobile=mobile,
                                          has_touch=mobile, device_scale_factor=1)
                page = ctx.new_page()
                console_errors = []
                page_errors = []
                failed = []
                page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
                page.on("pageerror", lambda e: page_errors.append(str(e)))
                page.on("requestfailed", lambda r: failed.append(r.url))
                page.goto(f"{base}/landing.html", wait_until="load", timeout=60000)
                page.wait_for_function("document.readyState === 'complete'")
                page.wait_for_timeout(1200)
                # 滚动全页触发 lazy 图片加载
                page.evaluate("""async () => {
                  document.documentElement.style.scrollBehavior = 'auto';
                  const step = Math.max(400, Math.floor(window.innerHeight * 0.8));
                  for (let y = 0; y <= document.documentElement.scrollHeight; y += step) {
                    window.scrollTo(0, y);
                    await new Promise(r => setTimeout(r, 180));
                  }
                  await new Promise(r => setTimeout(r, 300));
                  window.scrollTo(0, 0);
                }""")
                page.wait_for_timeout(3500)
                try:
                    page.wait_for_function(
                        "() => [...document.images].every(i => i.complete && i.naturalWidth > 0)",
                        timeout=15000)
                except Exception:
                    pass
                info = page.evaluate("""() => {
                  const imgs = [...document.querySelectorAll('img')];
                  const broken = imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'));
                  const video = document.getElementById('hero-video');
                  const anchors = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href'));
                  const missingAnchors = anchors.filter(h => h.length > 1 && !document.querySelector(h));
                  return {
                    scrollWidth: document.documentElement.scrollWidth,
                    clientWidth: document.documentElement.clientWidth,
                    scrollHeight: document.documentElement.scrollHeight,
                    imgCount: imgs.length,
                    brokenImages: broken,
                    missingAnchors,
                    videoReady: video ? video.readyState : null,
                    videoSrc: video && video.currentSrc ? video.currentSrc : null,
                    title: document.title,
                  };
                }""")
                page.screenshot(path=str(EVID / f"landing-{label}.png"), full_page=True)
                # privacy / terms smoke
                p2 = ctx.new_page()
                perr = []
                p2.on("pageerror", lambda e: perr.append(str(e)))
                p2.goto(f"{base}/privacy.html", wait_until="load", timeout=30000)
                pr = p2.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
                p2.goto(f"{base}/terms.html", wait_until="load", timeout=30000)
                tr = p2.evaluate("() => ({sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth})")
                results[label] = {
                    "viewport": f"{vw}x{vh}",
                    **info,
                    "overflowX": info["scrollWidth"] > info["clientWidth"],
                    "consoleErrors": console_errors,
                    "pageErrors": page_errors,
                    "requestFailed": failed,
                    "privacy": {**pr, "overflowX": pr["sw"] > pr["cw"], "pageErrors": perr},
                    "terms": {**tr, "overflowX": tr["sw"] > tr["cw"]},
                }
                ctx.close()
            browser.close()
    finally:
        httpd.shutdown()
    return results


def main():
    EVID.mkdir(parents=True, exist_ok=True)
    text_hits = check_text()
    img_errors = check_images()
    checked, bad_links = check_links_files()
    zip_info = check_zip()
    browser = run_browser_checks()

    checks = []
    for label, r in browser.items():
        checks.append((f"{label} 无横向溢出", not r["overflowX"]))
        checks.append((f"{label} 图片全部加载", len(r["brokenImages"]) == 0))
        checks.append((f"{label} 无 console/page error", len(r["consoleErrors"]) == 0 and len(r["pageErrors"]) == 0))
        checks.append((f"{label} 无 requestfailed", len(r["requestFailed"]) == 0))
        checks.append((f"{label} 无失效页内锚点", len(r["missingAnchors"]) == 0))
        checks.append((f"{label} 首屏视频就绪", r["videoReady"] is not None and r["videoReady"] >= 2))
        checks.append((f"{label} privacy/terms 无溢出", not r["privacy"]["overflowX"] and not r["terms"]["overflowX"]))
    checks.append(("本地引用 0 404", len(bad_links) == 0))
    checks.append(("旧数字/禁用词 0 命中", len(text_hits) == 0))
    checks.append(("图片尺寸/胶囊尺寸全对", len(img_errors) == 0))
    checks.append(("press-kit zip 23 文件且完整", zip_info["ok"]))

    passed = sum(1 for _, ok in checks if ok)
    total = len(checks)
    summary = {
        "task": "W8-B-MIX",
        "checks": [{"name": n, "ok": ok} for n, ok in checks],
        "summary": {"passed": passed, "total": total, "all_pass": passed == total},
        "browser": browser,
        "local_refs_checked": checked,
        "bad_links": bad_links,
        "text_hits": text_hits,
        "image_errors": img_errors,
        "zip": zip_info,
    }
    (EVID / "validation.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"passed": passed, "total": total, "all_pass": passed == total}, ensure_ascii=False))
    for n, ok in checks:
        print(("PASS" if ok else "FAIL"), n)
    if bad_links:
        print("BAD_LINKS", bad_links)
    if text_hits:
        print("TEXT_HITS", text_hits)
    if img_errors:
        print("IMG_ERRORS", img_errors)
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()

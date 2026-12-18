#!/usr/bin/env python3
"""W7-A4 · 两视口命格翻牌录屏（Playwright + 系统 Chrome，本地 dist）

录：首卡结算后弹出的命格翻牌（发牌 → 翻面 → 墨迹/朱砂落定 → 选牌 → 定下）。
输出：docs/review/w7/A4/videos/fate-flip-1440x900.webm / fate-flip-390x844.webm
"""
import functools
import http.server
import os
import shutil
import socketserver
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / "dist"
OUT = ROOT / "docs" / "review" / "w7" / "A4" / "videos"
OUT.mkdir(parents=True, exist_ok=True)


class Handler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(Handler, directory=str(DIST))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def run(p, port, vw, vh, name):
    tmp = OUT / f"_tmp_{name}"
    shutil.rmtree(tmp, ignore_errors=True)
    tmp.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch(
        executable_path="/opt/google/chrome/chrome",
        headless=True,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars",
              "--autoplay-policy=no-user-gesture-required"],
    )
    ctx = browser.new_context(
        viewport={"width": vw, "height": vh},
        record_video_dir=str(tmp),
        record_video_size={"width": vw, "height": vh},
    )
    page = ctx.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{port}/", wait_until="load")
    page.wait_for_selector("#menu-new", timeout=20000)
    time.sleep(0.6)
    page.click("#menu-new")
    page.wait_for_selector("#first-run:not([hidden])", timeout=12000)
    time.sleep(0.5)
    page.click("[data-fr-gender]")
    page.fill("#fr-name", "阿青")
    time.sleep(0.35)
    page.click("#first-run-go")
    page.wait_for_selector("#panel-root .ev-panel", timeout=8000)
    time.sleep(1.1)
    page.click("#panel-root [data-ev]")
    page.wait_for_selector("#panel-root .lx-card-done", timeout=8000)
    time.sleep(0.7)
    page.click("#ev-next")
    page.wait_for_selector("#fate-pick:not([hidden])", timeout=8000)
    # 发牌 0–0.6s → 翻面 0.54–1.44s → 朱砂落定 ~1.2–2.1s；留到 3.2s 看完整落定。
    time.sleep(3.2)
    page.locator("#fate-pick [data-fate-pick]").nth(1).click()
    time.sleep(0.75)
    page.click("#fate-pick [data-fp-confirm]")
    page.wait_for_selector("#first-run-next:not([hidden])", timeout=5000)
    time.sleep(0.6)
    video = page.video
    ctx.close()
    browser.close()
    src = Path(video.path())
    dst = OUT / f"fate-flip-{name}.webm"
    shutil.move(str(src), str(dst))
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{name}: {dst} ({dst.stat().st_size} bytes) pageerrors={errors}")
    return dst


def main():
    httpd, port = serve()
    try:
        with sync_playwright() as p:
            run(p, port, 1440, 900, "1440x900")
            run(p, port, 390, 844, "390x844")
    finally:
        httpd.shutdown()
        httpd.server_close()


if __name__ == "__main__":
    main()

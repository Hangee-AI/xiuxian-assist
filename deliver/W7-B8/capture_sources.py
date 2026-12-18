#!/usr/bin/env python3
"""W7-B8 · 采集对外图库所需的 1920×1080 实机源图（UI / 云游 / 后山）。

前置：
  npm run build:all        # 生成 dist/（vite + yujian/shijing/backhill 等）
用法：
  python3 deliver/W7-B8/capture_sources.py
输出：
  deliver/W7-B8/sources/ui-*.jpg
  deliver/W7-B8/sources/yujian-*.jpg
  deliver/W7-B8/sources/shijing-*.jpg
  deliver/W7-B8/sources/capture.json
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / "dist"
OUT = ROOT / "deliver/W7-B8/sources"
VIEWPORT = {"width": 1920, "height": 1080}


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def find_chrome() -> str:
    for c in [
        os.environ.get("W7_CHROME", ""),
        "/opt/google/chrome/chrome",
        shutil.which("google-chrome") or "",
        shutil.which("chromium") or "",
    ]:
        if c and Path(c).exists():
            return c
    raise SystemExit("找不到 Chrome/Chromium；可用 W7_CHROME=/path/to/chrome 指定")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(OUT))
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    if not (DIST / "index.html").exists():
        raise SystemExit("dist/index.html 不存在，请先跑 npm run build:all")

    from playwright.sync_api import sync_playwright

    port = free_port()
    srv = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(DIST)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{port}"
    time.sleep(1.0)
    records: list[dict] = []
    errors: list[str] = []

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                headless=True,
                executable_path=find_chrome(),
                args=["--no-sandbox", "--disable-gpu", "--use-gl=swiftshader", "--enable-webgl", "--hide-scrollbars"],
            )
            ctx = browser.new_context(viewport=VIEWPORT, device_scale_factor=1)
            page = ctx.new_page()
            cdp = ctx.new_cdp_session(page)
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)

            def shot(name: str, quality: int = 92) -> None:
                r = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": quality, "captureBeyondViewport": False})
                path = out / f"{name}.jpg"
                path.write_bytes(base64.b64decode(r["data"]))
                info = page.evaluate(
                    """() => ({
                      scrollWidth: document.documentElement.scrollWidth,
                      innerWidth: window.innerWidth,
                      overflowX: document.documentElement.scrollWidth - window.innerWidth,
                      title: document.title,
                    })"""
                )
                records.append({
                    "name": name,
                    "file": str(path.relative_to(ROOT)),
                    "viewport": [VIEWPORT["width"], VIEWPORT["height"]],
                    **info,
                })
                print(f"shot {path.relative_to(ROOT)} overflowX={info['overflowX']} title={info['title']}", flush=True)

            def clean_scene_overlays() -> None:
                page.evaluate(
                    """() => {
                      const fp = document.getElementById('fate-pick');
                      if (fp) fp.setAttribute('hidden', '');
                      document.querySelectorAll('#hour-guide, .hg-card, .hour-tip, .toast, #toast, .guide-tip').forEach((x) => x.remove());
                      const p = document.getElementById('panel-root');
                      if (p) p.style.backdropFilter = 'none';
                    }"""
                )

            # --- 1) 主游戏 UI 6 张 -------------------------------------------------
            page.goto(base + "/index.html", wait_until="load", timeout=60000)
            page.evaluate(
                """() => {
                  localStorage.setItem('lingxu.opened', '1');
                  localStorage.setItem('lingxu.guide.seen', '1');
                  localStorage.setItem('lingxu.guide.v2', JSON.stringify({v:2,skipped:true,done:false,seen:true,step:'',at:Date.now()}));
                  localStorage.setItem('lingxu.hour.v1', JSON.stringify({v:1,done:{actions:1,ledger:1,gift:1,break:1,alchemy:1,yujian:1},introDone:true,earlyClosed:true}));
                  localStorage.setItem('lingxu.settings.v1', JSON.stringify({highContrast:false,reduceMotion:false,textScale:'standard'}));
                }"""
            )

            def goto_scenes(qs: str, wait_ms: int = 1400) -> None:
                page.goto(base + "/scenes.html" + qs, wait_until="load", timeout=90000)
                page.wait_for_function("() => !!(window.__scene && window.__scene.state)", timeout=30000)
                page.wait_for_timeout(wait_ms)
                clean_scene_overlays()

            goto_scenes("?scene=map", 1500)
            clean_scene_overlays()
            page.wait_for_timeout(300)
            shot("ui-map")

            goto_scenes("?panel=fate", 1200)
            shot("ui-fate")

            goto_scenes("?panel=codex", 1200)
            shot("ui-codex")

            # 因果账：注入 4 类账再打开
            goto_scenes("?scene=map", 900)
            page.evaluate(
                """() => {
                  const st = window.__scene.state();
                  const l = st.life;
                  const y = l.year || 16;
                  l.ledger = [
                    {id:'w7_debt',kind:'debt',name:'陈执事借去三枚灵石',amount:1,due:y+4,opened:y-1,note:'说好炼成一炉丹就还。',who:'chen'},
                    {id:'w7_favor',kind:'favor',name:'青梧记下的一盏茶',amount:1,due:y+6,opened:y,note:'溪边遇雨，她分你半盏。',who:'qingwu'},
                    {id:'w7_grudge',kind:'grudge',name:'赵阈没接的那封帖',amount:1,due:y+8,opened:y,note:'山门大比之后，他一直记着。',who:'zhao'},
                    {id:'w7_pact',kind:'pact',name:'与沈三约好同扫剑冢',amount:1,due:y+2,opened:y,note:'落叶时一起去。',who:'shen'},
                  ];
                  l.ledgerDone = {};
                  l.ledgerLost = {};
                  window.__scene.open('ledger');
                }"""
            )
            page.wait_for_timeout(1000)
            clean_scene_overlays()
            shot("ui-ledger")

            # 本事 / 人物面板（带 W7 立绘/图标）
            goto_scenes("?panel=bio", 1200)
            shot("ui-bio")

            # 事件卡：使用 W7-B2 剑冢 CG（不写文件、不改卡池）
            goto_scenes("?scene=map", 900)
            page.evaluate(
                """() => {
                  window.__scene.card({
                    debug: true, img: 'w7-e7', kicker: '名场面 · 剑冢', title: '拔古剑',
                    body: '浅水没过石阶，剑修双手握住古剑，冷光自崖缝落下。',
                    opts: [{t: '收起', fx: () => window.__scene.close()}],
                  });
                }"""
            )
            page.wait_for_function(
                "() => { const i = document.querySelector('.ev-cg'); return i && i.complete && i.naturalWidth === 1280; }",
                timeout=15000,
            )
            page.wait_for_timeout(600)
            clean_scene_overlays()
            shot("ui-event-card")

            # --- 2) 云游 3 张 ------------------------------------------------------
            page.goto(base + "/yujian.html", wait_until="load", timeout=90000)
            page.wait_for_function("() => !!(window.__yujian && window.__yujian.ready)", timeout=60000)
            page.wait_for_timeout(1400)
            for zone in ("gate", "sword", "backhill"):
                page.evaluate("(z) => window.__yujian.teleport(z)", zone)
                page.wait_for_timeout(1800)
                shot(f"yujian-{zone}")

            # --- 3) 后山五景 3 张 --------------------------------------------------
            page.goto(base + "/shijing.html", wait_until="load", timeout=120000)
            page.wait_for_function(
                "() => !!(window.__shijing && window.__shijing.state && window.__shijing.state().ready)",
                timeout=90000,
            )
            page.wait_for_timeout(1800)
            page.evaluate("() => window.__shijing.close && window.__shijing.close()")
            for scene in ("back", "abyss", "grove"):
                page.evaluate("async (s) => { await window.__shijing.go(s); window.__shijing.close && window.__shijing.close(); }", scene)
                page.wait_for_timeout(1800)
                shot(f"shijing-{scene}")

            browser.close()
    finally:
        srv.terminate()
        try:
            srv.wait(timeout=5)
        except Exception:
            srv.kill()

    meta = {
        "task": "W7-B8",
        "source": "deliver/W7-B8/capture_sources.py",
        "viewport": [VIEWPORT["width"], VIEWPORT["height"]],
        "count": len(records),
        "records": records,
        "console_or_page_errors": errors,
    }
    (out / "capture.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {len(records)} sources -> {out.relative_to(ROOT)}")
    if errors:
        print("errors:", errors[:5])


if __name__ == "__main__":
    main()

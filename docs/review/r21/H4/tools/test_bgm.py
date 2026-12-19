#!/usr/bin/env python3
"""R-21 H4 · BGM 旧 8 首浏览器验收（Playwright + Chromium）

验证：主菜单 title / 场景 main / 战斗·渡劫 tribulation / 结局 ending
- 每段能听到对应曲目（url 指向 bgm-1..6 / battle / ending .mp3）
- 切换正确、无叠音（voices 中非 paused 数 <= 2 且 1s 后 <= 1）
- 无爆音（peak <= 1.0）
- 可选录屏（--video-dir）与每段停留秒数（--seconds）
"""
import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r21" / "H4"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=8123)
    ap.add_argument("--seconds", type=float, default=2.0)
    ap.add_argument("--video-dir", default="")
    ap.add_argument("--out", default=str(OUT / "bgm-browser.json"))
    args = ap.parse_args()

    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(args.port), "--bind", "127.0.0.1"],
        cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)
    result = {"task": "R-21 H4", "checks": [], "segments": [], "console_errors": [], "page_errors": [], "requests": []}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path="/opt/google/chrome/chrome",
                headless=True,
                args=["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
            )
            ctx_args = {"viewport": {"width": 1280, "height": 720}}
            if args.video_dir:
                Path(args.video_dir).mkdir(parents=True, exist_ok=True)
                ctx_args["record_video_dir"] = args.video_dir
                ctx_args["record_video_size"] = {"width": 1280, "height": 720}
            context = browser.new_context(**ctx_args)
            page = context.new_page()
            page.on("console", lambda m: result["console_errors"].append(m.text) if m.type == "error" and "favicon" not in m.text else None)
            page.on("pageerror", lambda e: result["page_errors"].append(str(e)))
            page.on("request", lambda r: result["requests"].append(r.url) if "/assets/voice/bgm/" in r.url else None)
            page.goto(f"http://127.0.0.1:{args.port}/docs/review/r21/H4/bgm-test.html", wait_until="load")
            page.wait_for_timeout(800)
            if not page.evaluate("() => !!window.__bgm"):
                raise RuntimeError("bgm-test module did not load: " + json.dumps(result, ensure_ascii=False))

            # 首次手势解锁（标题页 BGM）
            page.click("#unlock")
            page.wait_for_function("() => { const s = window.__bgm.debugState(); return s.playing && s.contextState === 'running'; }", timeout=15000)
            page.wait_for_timeout(1200)

            def snap(label):
                st = page.evaluate("() => window.__bgm.debugState()")
                return {"label": label, "state": st}

            def run_segment(label, action, expect_prefix):
                if action == "ending":
                    page.click("[data-ending]")
                else:
                    page.click(f'[data-scene="{action}"]')
                page.wait_for_timeout(int(args.seconds * 1000))
                st = page.evaluate("() => window.__bgm.debugState()")
                voices = st.get("voices", [])
                active_voices = [v for v in voices if not v.get("paused") and not v.get("ended")]
                url = st.get("url") or ""
                ok_track = expect_prefix in url
                ok_playing = bool(st.get("playing"))
                ok_rms = (st.get("rms") or 0) > 0
                ok_peak = (st.get("peak") or 0) <= 1.0
                ok_voices = len(active_voices) <= 1
                seg = {
                    "label": label, "action": action, "expected_url_contains": expect_prefix,
                    "track": st.get("track"), "url": url, "mode": st.get("mode"), "ending": st.get("ending"),
                    "scene": st.get("scene"), "playing": ok_playing, "rms": st.get("rms"), "peak": st.get("peak"),
                    "level": st.get("level"), "contextState": st.get("contextState"),
                    "active_voices": active_voices, "all_voices": voices,
                    "ok": ok_track and ok_playing and ok_rms and ok_peak and ok_voices,
                    "checks": {"track": ok_track, "playing": ok_playing, "rms": ok_rms, "peak": ok_peak, "no_overlap": ok_voices},
                }
                result["segments"].append(seg)
                return seg

            result["segments"].append(snap("title-unlocked"))
            run_segment("主菜单 title", "title", "bgm-")
            run_segment("场景 main", "main", "bgm-")
            run_segment("战斗/渡劫 tribulation", "tribulation", "battle.mp3")
            run_segment("结局 ending", "ending", "ending.mp3")

            result["ok"] = all(s.get("ok") for s in result["segments"] if "ok" in s) and not result["page_errors"]
            context.close()
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"ok": result.get("ok"), "segments": [
        {"label": s.get("label"), "track": s.get("track"), "url": (s.get("url") or "").split("/")[-1],
         "rms": s.get("rms"), "peak": s.get("peak"), "active": len(s.get("active_voices", [])), "ok": s.get("ok")}
        for s in result["segments"] if "ok" in s
    ], "page_errors": result["page_errors"], "console_errors": result["console_errors"][:5]}, ensure_ascii=False, indent=2))
    sys.exit(0 if result.get("ok") else 1)


if __name__ == "__main__":
    main()

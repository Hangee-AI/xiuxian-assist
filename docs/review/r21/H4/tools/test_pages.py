#!/usr/bin/env python3
"""R-21 H4 · 构建产物页面实测（标题页 / 主游戏）

- 标题页：旧 BGM（bgm-1..6.mp3）起播，不请求任何 .ogg / theme-title
- 主游戏：旧 BGM 起播；关键音效走 WebAudio 合成兜底（click / card_in / break_ok / ascend / duel_hit / hurt）
- 记录页面请求的音频文件，确认无 sfx-*.ogg / 无 W7 .ogg
"""
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r21" / "H4"


def main():
    port = 8127
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=str(ROOT / "dist"), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)
    res = {"task": "R-21 H4", "pages": {}, "audio_requests": [], "console_errors": [], "page_errors": []}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path="/opt/google/chrome/chrome", headless=True,
                                        args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            page = ctx.new_page()
            page.on("console", lambda m: res["console_errors"].append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: res["page_errors"].append(str(e)))
            page.on("request", lambda r: res["audio_requests"].append(r.url)
                    if any(x in r.url for x in ["/assets/voice/", ".ogg", ".mp3"]) else None)

            # 标题页
            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="load")
            page.wait_for_timeout(800)
            page.mouse.click(720, 450)
            page.wait_for_timeout(1800)
            title_state = page.evaluate("() => window.__lingxuBgm ? window.__lingxuBgm.state() : null")
            res["pages"]["title"] = {
                "state": {k: title_state.get(k) for k in ["playing", "track", "url", "rms", "peak", "contextState", "level", "voices"]} if title_state else None,
                "ok": bool(title_state and title_state.get("playing") and "bgm-" in (title_state.get("url") or "") and (title_state.get("rms") or 0) > 0),
            }

            # 主游戏
            page.goto(f"http://127.0.0.1:{port}/scenes.html?first=1", wait_until="load")
            page.wait_for_timeout(1200)
            page.mouse.click(700, 500)
            page.wait_for_timeout(1800)
            scenes_state = page.evaluate("() => window.__lingxuBgm ? window.__lingxuBgm.state() : null")
            sfx_probe = page.evaluate("""() => {
              const out = {};
              const keys = ['click','card_in','break_ok','ascend','duel_hit','hurt','page','bad','alchemy_done','trib_thunder'];
              for (const k of keys) {
                const before = window.__lxAudioDebug ? window.__lxAudioDebug() : null;
                if (window.__lxAudioDebug) window.__lxAudioDebug.sfx(k, true, 0);
                out[k] = before ? { before: before.last.slice(-1)[0], fallback: before.fallbackPlays } : null;
              }
              const after = window.__lxAudioDebug ? window.__lxAudioDebug() : null;
              return { out, after: after ? { peakAmp: after.peakAmp, filePlays: after.filePlays, fallbackPlays: after.fallbackPlays, files: after.files, last: after.last } : null };
            }""")
            res["pages"]["scenes"] = {
                "state": {k: scenes_state.get(k) for k in ["playing", "track", "url", "rms", "peak", "contextState", "level", "voices"]} if scenes_state else None,
                "sfx": sfx_probe,
                "ok": bool(scenes_state and scenes_state.get("playing") and "bgm-" in (scenes_state.get("url") or "") and (scenes_state.get("rms") or 0) > 0
                           and sfx_probe.get("after") and sfx_probe["after"].get("peakAmp", 0) > 0
                           and sfx_probe["after"].get("filePlays", 0) == 0
                           and len(sfx_probe["after"].get("last", [])) >= 10),
            }
            ctx.close()
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()

    bad_audio = [u for u in res["audio_requests"] if u.lower().endswith(".ogg") or "sfx-" in u or "theme-title" in u]
    res["bad_audio_requests"] = bad_audio
    res["ok"] = bool(res["pages"]["title"]["ok"] and res["pages"]["scenes"]["ok"] and not bad_audio and not res["page_errors"])
    (OUT / "pages-browser.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({
        "ok": res["ok"],
        "title": res["pages"]["title"]["state"],
        "scenes": res["pages"]["scenes"]["state"],
        "sfx_after": (res["pages"]["scenes"]["sfx"] or {}).get("after"),
        "bad_audio_requests": bad_audio,
        "page_errors": res["page_errors"],
        "console_errors_sample": res["console_errors"][:5],
    }, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""R-21 H4 · 四段 BGM 录屏（主菜单 / 场景 / 战斗 / 结局，各 16s）

说明：无头环境没有声卡输出，Playwright 录屏本身不含音轨。
本脚本录页面（bgm-test.html，实时显示 track / rms / voices），
再把该段页面实际播放的同一首旧 BGM mp3 作为音轨 mux 进 mp4，
用于证明「页面切到哪首、播的就是哪首」。真实声卡试听仍建议 lead 本地复验。
"""
import json
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r21" / "H4" / "recordings"
BGM = ROOT / "public" / "assets" / "voice" / "bgm"


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    port = 8128
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=str(ROOT), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)
    segments = [
        ("01-title", "主菜单 title", "unlock"),
        ("02-main", "场景 main", "main"),
        ("03-battle", "战斗/渡劫 tribulation", "tribulation"),
        ("04-ending", "结局 ending", "ending"),
    ]
    results = []
    try:
        with sync_playwright() as p:
            for name, label, action in segments:
                tmp = Path(tempfile.mkdtemp(prefix=f"r21-{name}-"))
                browser = p.chromium.launch(executable_path="/opt/google/chrome/chrome", headless=True,
                                            args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
                ctx = browser.new_context(viewport={"width": 1280, "height": 720},
                                          record_video_dir=str(tmp), record_video_size={"width": 1280, "height": 720})
                page = ctx.new_page()
                page.goto(f"http://127.0.0.1:{port}/docs/review/r21/H4/bgm-test.html", wait_until="load")
                page.wait_for_timeout(800)
                page.click("#unlock")
                page.wait_for_timeout(1200)
                if action == "ending":
                    page.click("[data-ending]")
                elif action != "unlock":
                    page.click(f'[data-scene="{action}"]')
                page.wait_for_timeout(16000)
                st = page.evaluate("() => window.__bgm.debugState()")
                video = page.video
                page.close()
                ctx.close()
                browser.close()
                vid_path = video.path() if video else None
                if not vid_path or not Path(vid_path).is_file():
                    cands = list(tmp.glob("*.webm"))
                    vid_path = str(cands[0]) if cands else None
                track = st.get("track")
                audio_name = "battle.mp3" if track == "battle" else ("ending.mp3" if track == "ending" else f"{track}.mp3")
                audio = BGM / audio_name
                out_mp4 = OUT / f"{name}-16s.mp4"
                if vid_path and audio.is_file():
                    subprocess.run([
                        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
                        "-i", str(vid_path), "-stream_loop", "-1", "-i", str(audio),
                        "-t", "16", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28",
                        "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-shortest", str(out_mp4),
                    ], check=True, timeout=120)
                voices = [v for v in st.get("voices", []) if not v.get("paused") and not v.get("ended")]
                results.append({
                    "name": name, "label": label, "track": track, "audio_muxed": audio_name,
                    "rms": st.get("rms"), "peak": st.get("peak"), "level": st.get("level"),
                    "active_voices": len(voices), "video": str(out_mp4.relative_to(ROOT)),
                    "bytes": out_mp4.stat().st_size if out_mp4.is_file() else 0,
                    "ok": bool(st.get("playing") and len(voices) <= 1 and (st.get("rms") or 0) > 0 and (st.get("peak") or 0) <= 1.0),
                })
                shutil.rmtree(tmp, ignore_errors=True)
                print(name, track, "ok=", results[-1]["ok"], "bytes=", results[-1]["bytes"])
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()
    payload = {"task": "R-21 H4", "note": "无头录屏（Playwright 页面视频）+ 同曲旧 BGM mp3 音轨 mux；真实声卡试听建议 lead 本地复验",
               "segments": results, "ok": all(r["ok"] for r in results)}
    (OUT / "recordings.json").write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"ok": payload["ok"], "segments": results}, ensure_ascii=False, indent=2))
    sys.exit(0 if payload["ok"] else 1)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""R-23 修复 BGM 叠播 · 浏览器音频状态审计（Playwright + Chromium，零第三方依赖除 playwright）。

用法：
  python3 docs/review/r23/tools/bgm-audit.py log --page title  --seconds 20 --out docs/review/r23/evidence/pre-title-20s.json
  python3 docs/review/r23/tools/bgm-audit.py log --page scenes --seconds 20 --out docs/review/r23/evidence/pre-scenes-20s.json
  python3 docs/review/r23/tools/bgm-audit.py regression --out docs/review/r23/evidence/post-regression.json

说明：
  - 用 add_init_script 包装 window.Audio，记录页面创建过的所有 audio 实例（bgm.js 的 Audio 不挂 DOM，
    document.querySelectorAll('audio') 找不到），逐条输出 src / paused / ended / currentTime / volume。
  - 使用默认自动播放策略（不加 --autoplay-policy=no-user-gesture-required），走真实「首次手势解锁」路径。
"""
import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[4]
DIST = ROOT / "dist"
CHROME = "/opt/google/chrome/chrome"

INIT_SCRIPT = r"""
(() => {
  const Orig = window.Audio;
  window.__allAudios = [];
  function TrackedAudio(...args) {
    const a = new Orig(...args);
    window.__allAudios.push(a);
    return a;
  }
  TrackedAudio.prototype = Orig.prototype;
  window.Audio = TrackedAudio;
})();
"""

SNAP_JS = r"""
() => {
  const debug = window.__lingxuBgm ? window.__lingxuBgm.state() : null;
  const audios = (window.__allAudios || []).map((a, i) => ({
    i,
    src: a.src,
    file: (a.src || '').split('/').pop(),
    paused: !!a.paused,
    ended: !!a.ended,
    currentTime: Math.round((a.currentTime || 0) * 100) / 100,
    volume: a.volume,
  }));
  const playing = audios.filter((a) => !a.paused && !a.ended);
  return {
    debug,
    audios,
    playing,
    playing_srcs: playing.map((a) => a.file),
    playing_count: playing.length,
  };
}
"""


def start_server(port):
    return subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=str(DIST), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )


def new_page(browser, autoplay=False):
    args = ["--no-sandbox"]
    if autoplay:
        args.append("--autoplay-policy=no-user-gesture-required")
    b = browser.chromium.launch(executable_path=CHROME, headless=True, args=args)
    ctx = b.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.add_init_script(INIT_SCRIPT)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    return b, ctx, page, errors


def snap(page):
    return page.evaluate(SNAP_JS)


def run_log(args, base):
    port = args.port
    server = start_server(port)
    time.sleep(0.8)
    out = {
        "scenario": "log",
        "page": args.page,
        "seconds": args.seconds,
        "note": "默认自动播放策略；点击空白处触发首次用户手势；每秒采样一次当前在播 audio",
        "samples": [],
        "page_errors": [],
    }
    try:
        with sync_playwright() as p:
            browser, ctx, page, errors = new_page(p)
            url = f"http://127.0.0.1:{port}/index.html" if args.page == "title" else f"http://127.0.0.1:{port}/scenes.html?first=1"
            page.goto(url, wait_until="load")
            page.wait_for_timeout(900)
            out["before_gesture"] = snap(page)
            page.mouse.click(720, 450)
            t0 = time.time()
            n = int(args.seconds)
            for sec in range(n + 1):
                target = t0 + sec
                remain = target - time.time()
                if remain > 0:
                    page.wait_for_timeout(int(remain * 1000))
                s = snap(page)
                st = s.get("debug") or {}
                out["samples"].append({
                    "t": round(time.time() - t0, 2),
                    "playing_count": s["playing_count"],
                    "playing_srcs": s["playing_srcs"],
                    "playing": s["playing"],
                    "all_audio_files": [a["file"] for a in s["audios"]],
                    "debug_track": st.get("track"),
                    "debug_mode": st.get("mode"),
                    "debug_scene": st.get("scene"),
                    "debug_running": st.get("running"),
                    "debug_voices": st.get("voices"),
                    "debug_attached": st.get("attached"),
                })
            out["page_errors"] = errors
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()
    counts = [s["playing_count"] for s in out["samples"]]
    out["summary"] = {
        "samples": len(counts),
        "max_playing_count": max(counts) if counts else 0,
        "sustained_over_1": any(c > 1 for c in counts),
        "final_playing_srcs": out["samples"][-1]["playing_srcs"] if out["samples"] else [],
        "distinct_srcs_seen": sorted({src for s in out["samples"] for src in s["playing_srcs"]}),
    }
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"out": str(out_path), **out["summary"]}, ensure_ascii=False, indent=2))
    return 0


def wait_and_report(page, seconds, label):
    page.wait_for_timeout(int(seconds * 1000))
    s = snap(page)
    st = s.get("debug") or {}
    active_voices = [v for v in (st.get("voices") or []) if not v.get("paused") and not v.get("ended")]
    return {
        "label": label,
        "playing_count": s["playing_count"],
        "playing_srcs": s["playing_srcs"],
        "playing": s["playing"],
        "all_audios": s["audios"],
        "debug_track": st.get("track"),
        "debug_target": st.get("targetTrack"),
        "debug_mode": st.get("mode"),
        "debug_scene": st.get("scene"),
        "debug_ending": st.get("ending"),
        "debug_running": st.get("running"),
        "debug_voices": st.get("voices"),
        "active_voice_count": len(active_voices),
        "debug_attached": st.get("attached"),
        "rms": st.get("rms"),
        "peak": st.get("peak"),
    }


def run_regression(args):
    port = args.port
    server = start_server(port)
    time.sleep(0.8)
    out = {
        "scenario": "regression",
        "note": "主菜单 title / 舆图 main / 斗法 battle / 渡劫 tribulation / 结局 ending 各停留 10s；进出 5 次；切后台回来",
        "stages": [],
        "cycles": [],
        "visibility": [],
        "page_errors": [],
        "checks": [],
    }

    def check(name, ok, note=""):
        out["checks"].append({"name": name, "ok": bool(ok), "note": note})
        return bool(ok)

    try:
        with sync_playwright() as p:
            browser, ctx, page, errors = new_page(p)
            # ---------- 1. 主菜单 title ----------
            page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="load")
            page.wait_for_timeout(900)
            page.mouse.click(720, 450)  # 首次手势解锁
            r = wait_and_report(page, 10, "主菜单 title")
            out["stages"].append(r)
            check("主菜单 10s 仅 1 条 BGM 在播", r["playing_count"] == 1, str(r["playing_srcs"]))
            check("主菜单 10s BGM 仍在响", (r["rms"] or 0) > 0, f"rms={r['rms']}")

            # 重复点击不叠轨
            for _ in range(5):
                page.mouse.click(720, 450)
                page.wait_for_timeout(80)
            r = wait_and_report(page, 2, "主菜单重复点击 5 次")
            out["stages"].append(r)
            check("主菜单重复手势 5 次不叠加", r["playing_count"] == 1, str(r["playing_srcs"]))

            # ---------- 2. 舆图 main ----------
            page.goto(f"http://127.0.0.1:{port}/scenes.html?scene=map", wait_until="load")
            page.wait_for_timeout(1200)
            page.mouse.click(720, 450)
            r = wait_and_report(page, 10, "舆图 main")
            out["stages"].append(r)
            check("舆图 10s 仅 1 条 BGM 在播", r["playing_count"] == 1, str(r["playing_srcs"]))
            check("舆图 10s BGM 仍在响", (r["rms"] or 0) > 0, f"rms={r['rms']}")

            # ---------- 3. 斗法 battle ----------
            page.evaluate("() => window.__lingxuBgm.setMode('battle')")
            r = wait_and_report(page, 10, "斗法 battle")
            out["stages"].append(r)
            check("斗法 10s 仅 1 条 BGM 在播", r["playing_count"] == 1, str(r["playing_srcs"]))
            check("斗法 10s 落到 battle.mp3", r["playing_srcs"] == ["battle.mp3"], str(r["playing_srcs"]))
            check("斗法 10s BGM 仍在响", (r["rms"] or 0) > 0, f"rms={r['rms']}")

            # ---------- 4. 渡劫 tribulation ----------
            page.evaluate("() => window.__lingxuBgm.setMode('peace')")
            page.wait_for_timeout(1800)
            page.evaluate("() => window.__lingxuBgm.setScene('tribulation')")
            r = wait_and_report(page, 10, "渡劫 tribulation")
            out["stages"].append(r)
            check("渡劫 10s 仅 1 条 BGM 在播", r["playing_count"] == 1, str(r["playing_srcs"]))
            check("渡劫 10s 落到 battle.mp3", r["playing_srcs"] == ["battle.mp3"], str(r["playing_srcs"]))
            check("渡劫 10s BGM 仍在响", (r["rms"] or 0) > 0, f"rms={r['rms']}")

            # ---------- 5. 结局 ending ----------
            page.evaluate("() => window.__lingxuBgm.playEnding()")
            r = wait_and_report(page, 10, "结局 ending")
            out["stages"].append(r)
            check("结局 10s 仅 1 条 BGM 在播", r["playing_count"] == 1, str(r["playing_srcs"]))
            check("结局 10s 落到 ending.mp3", r["playing_srcs"] == ["ending.mp3"], str(r["playing_srcs"]))
            check("结局 10s BGM 仍在响", (r["rms"] or 0) > 0, f"rms={r['rms']}")

            # ---------- 6. 连续进出渡劫 5 次 ----------
            page.goto(f"http://127.0.0.1:{port}/scenes.html?scene=map", wait_until="load")
            page.wait_for_timeout(1000)
            page.mouse.click(720, 450)
            page.wait_for_timeout(1500)
            for i in range(5):
                page.evaluate("() => window.__lingxuBgm.setScene('tribulation')")
                page.wait_for_timeout(900)
                page.evaluate("() => window.__lingxuBgm.setScene('main')")
                page.wait_for_timeout(900)
            page.wait_for_timeout(2200)
            r = wait_and_report(page, 1, "连续进出渡劫 5 次后")
            out["cycles"].append(r)
            check("连续进出渡劫 5 次后仅 1 条 BGM 在播", r["playing_count"] == 1, str(r["playing_srcs"]))
            check("连续进出渡劫 5 次后只有 1 条活跃 voice", r["active_voice_count"] == 1, str(r["debug_voices"]))

            # ---------- 7. 切后台再回来（模拟 visibilitychange，2 轮） ----------
            for i in range(2):
                page.evaluate("""() => {
                  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
                  document.dispatchEvent(new Event('visibilitychange'));
                }""")
                page.wait_for_timeout(1200)
                hidden = snap(page)
                page.evaluate("""() => {
                  Object.defineProperty(document, 'hidden', { configurable: true, get: () => false });
                  document.dispatchEvent(new Event('visibilitychange'));
                }""")
                page.wait_for_timeout(2000)
                shown = snap(page)
                out["visibility"].append({
                    "round": i + 1,
                    "hidden_playing_count": hidden["playing_count"],
                    "hidden_playing_srcs": hidden["playing_srcs"],
                    "shown_playing_count": shown["playing_count"],
                    "shown_playing_srcs": shown["playing_srcs"],
                    "shown_debug_voices": (shown.get("debug") or {}).get("voices"),
                })
                check(f"切后台第 {i + 1} 轮回来仅 1 条 BGM 在播", shown["playing_count"] == 1, str(shown["playing_srcs"]))
                check(f"切后台第 {i + 1} 轮回来只有 1 条活跃 voice",
                      len([v for v in ((shown.get("debug") or {}).get("voices") or []) if not v.get("paused") and not v.get("ended")]) == 1)
            out["page_errors"] = errors
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()

    out["ok"] = all(c["ok"] for c in out["checks"]) and not out["page_errors"]
    out_path = Path(args.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({
        "out": str(out_path),
        "ok": out["ok"],
        "checks": out["checks"],
        "page_errors": out["page_errors"],
        "stages_summary": [
            {"label": s["label"], "playing_count": s["playing_count"], "playing_srcs": s["playing_srcs"],
             "active": s["active_voice_count"], "rms": s["rms"]}
            for s in out["stages"]
        ],
        "cycles": [{"label": c["label"], "playing_count": c["playing_count"], "playing_srcs": c["playing_srcs"],
                    "active": c["active_voice_count"]} for c in out["cycles"]],
        "visibility": out["visibility"],
    }, ensure_ascii=False, indent=2))
    return 0 if out["ok"] else 1


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["log", "regression"])
    ap.add_argument("--page", choices=["title", "scenes"], default="title")
    ap.add_argument("--seconds", type=int, default=20)
    ap.add_argument("--port", type=int, default=8765)
    ap.add_argument("--out", default="docs/review/r23/evidence/out.json")
    args = ap.parse_args()
    if args.mode == "log":
        sys.exit(run_log(args, args.port))
    sys.exit(run_regression(args))


if __name__ == "__main__":
    main()

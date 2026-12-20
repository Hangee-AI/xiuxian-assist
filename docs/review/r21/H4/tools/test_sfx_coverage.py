#!/usr/bin/env python3
"""R-21 H4 · 关键音效合成兜底覆盖实测（主游戏构建产物）

逐条调用 __lxAudioDebug.sfx(kind, true)，确认每类都有声（peakAmp > 0）且没有请求 sfx-*.ogg。
覆盖：UI / 翻牌 / 破境升级 / 进化(ascend) / 受击 / 战斗 / 死亡 / 结局等。
"""
import json
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r21" / "H4"

KEYS = [
    # UI
    "click", "open", "close", "card_pick", "card_in", "page", "archive", "seal",
    "brush_write", "ledger_settle", "echo", "talk_tick", "codex_open",
    # 升级 / 进化 / 破境
    "good", "ascend", "break_ok", "break_fail", "alchemy_done", "alchemy_boom", "fu_done", "fu_start",
    # 战斗 / 受击 / 死亡
    "duel_hit", "hit", "hurt", "slash", "swing", "block", "dodge", "warn", "charge", "charm", "talisman",
    "heal", "pill", "flee", "victory", "defeat", "down", "break", "perfect", "heart", "thunder", "trib_thunder", "sword_ring",
    # 结局 / 其它
    "ending_bell", "chest", "bad", "coin", "wound", "omen", "bell", "fog",
]


def main():
    port = 8129
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=str(ROOT / "dist"), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    time.sleep(1.0)
    res = {"task": "R-21 H4", "keys": KEYS, "results": [], "audio_requests": [], "errors": []}
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path="/opt/google/chrome/chrome", headless=True,
                                        args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
            page = browser.new_page(viewport={"width": 1440, "height": 900})
            page.on("console", lambda m: res["errors"].append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: res["errors"].append(str(e)))
            page.on("request", lambda r: res["audio_requests"].append(r.url)
                    if "/assets/voice/" in r.url or r.url.lower().endswith(".ogg") else None)
            page.goto(f"http://127.0.0.1:{port}/scenes.html?first=1", wait_until="load")
            page.wait_for_timeout(1200)
            page.mouse.click(700, 500)
            page.wait_for_timeout(800)
            for k in KEYS:
                r = page.evaluate("""async (k) => {
                  if (!window.__lxAudioDebug) return { ok: false, err: 'no debug' };
                  window.__lxAudioDebug.sfx(k, true, 0);
                  await new Promise((r) => setTimeout(r, 90));
                  const d = window.__lxAudioDebug();
                  return { peakAmp: d.peakAmp, filePlays: d.filePlays, lastKind: d.last.slice(-1)[0]?.kind, filesLoaded: d.files.loaded };
                }""", k)
                res["results"].append({"key": k, **r, "ok": bool((r.get("peakAmp") or 0) > 0)})
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()
    bad = [u for u in res["audio_requests"] if u.lower().endswith(".ogg") or "sfx-" in u]
    failed = [r["key"] for r in res["results"] if not r["ok"]]
    res["bad_audio_requests"] = bad
    res["failed_keys"] = failed
    res["ok"] = not failed and not bad
    (OUT / "sfx-coverage.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"ok": res["ok"], "tested": len(res["results"]), "failed": failed,
                      "bad_audio_requests": bad, "errors": res["errors"][:3]}, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)


if __name__ == "__main__":
    main()

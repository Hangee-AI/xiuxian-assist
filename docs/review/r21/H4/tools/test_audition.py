#!/usr/bin/env python3
"""R-21 H4 · 音效试听页本地打开验收（file:// + Chromium）

- 12 条 × 3 候选 = 36 个 <audio> 全部能加载（readyState >= 1, duration > 0）
- 每条可勾选 A/B/C，选择写入 localStorage，可导出 CSV / Markdown / JSON
"""
import json
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r21" / "H4"
PAGE = ROOT / "docs" / "review" / "audio-audition" / "index.html"


def main():
    res = {"task": "R-21 H4", "page": str(PAGE), "items": 0, "audios": 0, "playable": 0, "errors": [], "selection": {}}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path="/opt/google/chrome/chrome", headless=True,
                                    args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        ctx = browser.new_context(accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: res["errors"].append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: res["errors"].append(str(e)))
        page.goto(PAGE.as_uri(), wait_until="load")
        page.wait_for_timeout(1500)
        info = page.evaluate("""() => {
          const items = [...document.querySelectorAll('.item[id^="item-"]')];
          const audios = [...document.querySelectorAll('audio')];
          return {
            items: items.length,
            audios: audios.length,
            radios: document.querySelectorAll('input[type=radio]').length,
            details: audios.map((a) => ({ src: a.getAttribute('src'), ready: a.readyState, dur: a.duration, err: a.error ? a.error.code : null })),
          };
        }""")
        res["items"] = info["items"]
        res["audios"] = info["audios"]
        res["radios"] = info["radios"]
        res["audio_details"] = info["details"]
        res["playable"] = sum(1 for d in info["details"] if d["ready"] >= 1 and d["dur"] and d["dur"] > 0 and not d["err"])
        # 试播第一条，确认 currentTime 推进
        play_ok = page.evaluate("""async () => {
          const a = document.querySelector('audio');
          try { await a.play(); } catch (e) { return { ok: false, err: String(e) }; }
          await new Promise((r) => setTimeout(r, 500));
          const t = a.currentTime;
          a.pause();
          return { ok: t > 0.05, t };
        }""")
        res["first_play"] = play_ok
        # 逐条选 A/B/C（轮换）
        page.evaluate("""() => {
          const items = [...document.querySelectorAll('.item[id^="item-"]')];
          items.forEach((sec, i) => {
            const val = ['A', 'B', 'C'][i % 3];
            const r = sec.querySelector(`input[type=radio][value="${val}"]`);
            if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
          });
        }""")
        page.wait_for_timeout(300)
        res["selection"] = page.evaluate("""() => {
          const saved = JSON.parse(localStorage.getItem('lingxu.audio-audition.choices.v1') || '{}');
          return { savedCount: Object.keys(saved).length, saved, progress: document.getElementById('progress').textContent };
        }""")
        # 导出 CSV
        try:
            with page.expect_download(timeout=5000) as dl:
                page.click("#export-csv")
            path = dl.value.path()
            csv_text = Path(path).read_text(encoding="utf-8")
            res["csv_lines"] = len(csv_text.strip().splitlines())
            res["csv_head"] = csv_text.splitlines()[:3]
            res["csv_download_ok"] = True
        except Exception as e:
            res["csv_download_ok"] = False
            res["csv_error"] = str(e)
        ctx.close()
        browser.close()
    res["ok"] = bool(res["items"] == 12 and res["audios"] == 36 and res["playable"] == 36
                     and play_ok.get("ok") and res["selection"].get("savedCount") == 12
                     and res.get("csv_download_ok") and not res["errors"])
    (OUT / "audition-browser.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({k: res[k] for k in ["ok", "items", "audios", "playable", "first_play", "selection", "csv_download_ok", "errors"]}, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)


if __name__ == "__main__":
    main()

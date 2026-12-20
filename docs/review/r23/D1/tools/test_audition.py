#!/usr/bin/env python3
"""R-23 D1 · 24 类 / 72 条音效试听页实测（file:// + Chromium）

- 24 项 / 72 个 <audio>；逐条真实调用 audio.play()，确认 currentTime 推进（不是只看文件存在）
- 页面无外链 / 无 CDN 请求，离线可用
- 24 项均可单选；写入 localStorage；可导出 CSV / Markdown / JSON
"""
import json
import sys
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
OUT = ROOT / "docs" / "review" / "r23" / "D1"
PAGE = ROOT / "docs" / "review" / "audio-audition" / "index.html"


def main():
    res = {
        "task": "R-23 D1", "page": str(PAGE), "items": 0, "audios": 0,
        "playable": 0, "played": 0, "errors": [], "external_requests": [],
        "selection": {}, "exports": {}, "play_details": [],
    }
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path="/opt/google/chrome/chrome", headless=True,
            args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
        )
        ctx = browser.new_context(accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: res["errors"].append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: res["errors"].append(str(e)))
        page.on("request", lambda r: res["external_requests"].append(r.url)
                if urlparse(r.url).scheme in ("http", "https") else None)
        page.goto(PAGE.as_uri(), wait_until="load")
        page.wait_for_timeout(800)
        info = page.evaluate("""() => {
          const items = [...document.querySelectorAll('section.item[id^="item-"]')];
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
        res["playable"] = sum(1 for d in info["details"] if d["ready"] >= 1 and d["dur"] and d["dur"] > 0 and not d["err"])

        # 逐条真实播放：play() -> 等到 currentTime 前进 -> pause()
        play_details = page.evaluate("""async () => {
          const audios = [...document.querySelectorAll('audio')];
          const out = [];
          for (let i = 0; i < audios.length; i++) {
            const a = audios[i];
            const src = a.getAttribute('src');
            let ok = false, t = 0, err = null, ready = a.readyState, dur = a.duration;
            try {
              a.currentTime = 0;
              await a.play();
              const start = performance.now();
              while (performance.now() - start < 2500) {
                await new Promise((r) => setTimeout(r, 40));
                t = a.currentTime;
                ready = a.readyState;
                dur = a.duration;
                if (t > 0.04 || a.ended) { ok = true; break; }
              }
            } catch (e) {
              err = String(e);
            }
            try { a.pause(); a.currentTime = 0; } catch (e) {}
            out.push({ idx: i + 1, src, ok, t: Number(t.toFixed(3)), ready, dur: dur ? Number(dur.toFixed(3)) : null, err });
          }
          return out;
        }""")
        res["play_details"] = play_details
        res["played"] = sum(1 for d in play_details if d["ok"] and not d["err"])
        res["played_h4"] = sum(1 for d in play_details[:36] if d["ok"] and not d["err"])
        res["played_new"] = sum(1 for d in play_details[36:] if d["ok"] and not d["err"])

        # 24 项全部勾选（按推荐项），验证单选与 localStorage
        page.evaluate("""() => {
          const items = [...document.querySelectorAll('section.item[id^="item-"]')];
          items.forEach((sec) => {
            const id = sec.dataset.item;
            const it = (typeof DATA !== 'undefined') ? DATA.items.find((x) => x.id === id) : null;
            const val = it ? it.recommend : 'A';
            const r = sec.querySelector(`input[type=radio][value="${val}"]`);
            if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
          });
        }""")
        page.wait_for_timeout(300)
        res["selection"] = page.evaluate("""() => {
          const saved = JSON.parse(localStorage.getItem('lingxu.audio-audition.choices.v1') || '{}');
          return { savedCount: Object.keys(saved).length, saved, progress: document.getElementById('progress').textContent };
        }""")

        # 导出 CSV / JSON / Markdown
        for btn, fname, key in [("#export-csv", "choices.csv", "csv"), ("#export-json", "choices.json", "json")]:
            try:
                with page.expect_download(timeout=5000) as dl:
                    page.click(btn)
                path = dl.value.path()
                text = Path(path).read_text(encoding="utf-8")
                (OUT / "exports" / fname).write_text(text, encoding="utf-8")
                res["exports"][key] = {
                    "ok": True, "bytes": len(text.encode("utf-8")),
                    "lines": len(text.strip().splitlines()),
                    "head": text.splitlines()[:3],
                }
            except Exception as e:
                res["exports"][key] = {"ok": False, "error": str(e)}
        md_text = page.evaluate("() => document.getElementById('out').value")
        (OUT / "exports" / "choices-preview.md").write_text(md_text, encoding="utf-8")
        res["exports"]["md_preview"] = {
            "ok": md_text.count("\n") >= 26,
            "lines": len(md_text.strip().splitlines()),
            "head": md_text.splitlines()[:3],
        }
        ctx.close()
        browser.close()
    res["offline_ok"] = len(res["external_requests"]) == 0
    res["ok"] = bool(
        res["items"] == 24 and res["audios"] == 72 and res["playable"] == 72
        and res["played"] == 72 and res["played_h4"] == 36 and res["played_new"] == 36
        and res["selection"].get("savedCount") == 24
        and res["selection"].get("progress", "").startswith("已选 24 / 24")
        and res["exports"].get("csv", {}).get("ok")
        and res["exports"].get("json", {}).get("ok")
        and res["exports"].get("md_preview", {}).get("ok")
        and res["offline_ok"] and not res["errors"]
    )
    (OUT / "audition-browser.json").write_text(json.dumps(res, ensure_ascii=False, indent=2), encoding="utf-8")
    summary = {k: res[k] for k in ["ok", "items", "audios", "playable", "played", "played_h4", "played_new",
                                   "selection", "exports", "offline_ok", "errors"]}
    summary["selection"] = {k: v for k, v in res["selection"].items() if k != "saved"}
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)


if __name__ == "__main__":
    main()

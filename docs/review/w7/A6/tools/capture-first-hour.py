#!/usr/bin/env python3
"""W7-A6 · 首小时惊喜点实机截图 + 录屏（1440×900 / 390×844，本地 dist）

走真实 scenes.html?first=1（清空 localStorage 的干净档）：
  序章 → 身份 → 首卡 → 命格跳过 → 测灵根 → 沙漏年（加速 yearms=1800）
  → 自动接卡/年牌 → 直到 22 岁宗门大比名册。
在真实引导卡出现时截图：
  账本选择（炉边那碗药）/ 人物重逢起（山道上的符）/ 人物重逢收（卖符人回来了）
  / 回响旧事（同一个地方）/ 本世高光（a2e15_*）/ 试炼（宗门大比·第 22 年）。
只读 dist，不改仓库状态；截图/录屏写 docs/review/w7/A6/。
"""
import functools
import http.server
import json
import os
import re
import shutil
import socketserver
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve()
OUT = HERE.parents[1]  # docs/review/w7/A6
ROOT = HERE.parents[5]
DIST = ROOT / "dist"
CHROME = "/opt/google/chrome/chrome"
SHOTS = OUT / "shots"
VIDEOS = OUT / "videos"
SHOTS.mkdir(parents=True, exist_ok=True)
VIDEOS.mkdir(parents=True, exist_ok=True)

# 既有卡片标题（仅用于截图归档；不参与游戏逻辑）
ECHO_TITLES = {
    "来讨债的人", "债主的后人", "后来的结果", "他还在", "他记着", "轮到你了",
    "又梦见", "同一个地方", "没说完的那句", "来处", "这条路", "求的东西",
    "那一夜", "没走的那条路",
}
HIGHLIGHT_TITLES = {
    "名册上那道墨", "锅底最后一勺", "霜冻的钟绳", "门缝外的布鞋",
    "第九百级上的铜钱", "池底的玉扣", "剑脊上两个字", "拓纸上多出的字",
}


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(Quiet, directory=str(DIST))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


def category_of(title, kicker, dsl_title):
    if dsl_title and "宗门大比" in dsl_title:
        return "trial"
    if title == "炉边那碗药":
        return "ledger"
    if title in ("陈执事的算盘", "半块饼"):
        return "reunion"
    if title in ("山道上的符",):
        return "reunion_seed"
    if title == "卖符人回来了":
        return "reunion"
    if title in ECHO_TITLES or kicker.startswith("回响") or kicker.startswith("旧事"):
        return "echo"
    if title in HIGHLIGHT_TITLES:
        return "highlight"
    return None


def run_viewport(p, port, vw, vh, tag):
    tmp_video = VIDEOS / f"_tmp_{tag}"
    shutil.rmtree(tmp_video, ignore_errors=True)
    tmp_video.mkdir(parents=True, exist_ok=True)
    browser = p.chromium.launch(
        executable_path=CHROME, headless=True,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"],
    )
    ctx = browser.new_context(
        viewport={"width": vw, "height": vh},
        device_scale_factor=1,
        record_video_dir=str(tmp_video),
        record_video_size={"width": vw, "height": vh},
    )
    page = ctx.new_page()
    errors = []
    console_errors = []
    bad_responses = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: bad_responses.append((r.status, r.url)) if r.status >= 400 else None)

    url = f"http://127.0.0.1:{port}/scenes.html?first=1&yearms=1800"
    page.goto(url, wait_until="domcontentloaded", timeout=40000)
    try:
        page.wait_for_selector("#lx-pg-skip", timeout=3000)
        page.evaluate("document.getElementById('lx-pg-skip')?.click()")
    except Exception:
        pass

    captured = {}
    seen_titles = []
    t0 = time.time()
    reached = None

    for step in range(1600):
        if time.time() - t0 > 85:
            break
        page.wait_for_timeout(90)
        st = page.evaluate("""() => {
          const q = s => document.querySelector(s);
          const vis = el => !!el && !el.hidden && el.getClientRects().length > 0;
          const fr = q('#first-run');
          const frn = q('#first-run-next');
          const fate = q('#fate-pick');
          const pro = q('#lx-pg-skip');
          const panel = q('#panel-root');
          const card = q('#panel-root.open .lx-card');
          const done = q('#panel-root.open .lx-card-done');
          const yc = q('#panel-root.open .yc-panel');
          const act = q('#act-card');
          const lifeObj = window.__scene?.state?.();
          return {
            age: lifeObj?.life?.year ?? null,
            spirit: !!(lifeObj?.spirit && lifeObj.spirit.purity),
            dslDue: lifeObj?.life?.dsl?.due || 0,
            dslDone: lifeObj?.life?.dsl?.done || 0,
            flags: lifeObj?.life?.flags || {},
            prologue: !!(pro && pro.getClientRects().length),
            firstRun: vis(fr),
            firstRunNext: vis(frn),
            fate: !!(fate && !fate.hidden && fate.getClientRects().length),
            panelOpen: !!panel?.classList.contains('open'),
            pid: panel?.dataset?.pid || '',
            hasRoll: !!q('#roll'),
            card: !!card,
            done: !!done,
            yc: !!yc,
            act: !!act && !act.hidden && act.getClientRects().length > 0,
            title: (q('#panel-root.open .lx-card-title')?.textContent || q('#panel-root.open .ev-title')?.textContent || '').trim(),
            kicker: (q('#panel-root.open .ev-kicker')?.textContent || '').trim(),
            dslTitle: (q('#panel-root.open .panel-title')?.textContent || '').trim(),
            dslGo: !!q('#dsl-go'),
            overflowX: document.documentElement.scrollWidth - window.innerWidth,
          };
        }""")

        if st["prologue"]:
            page.evaluate("document.getElementById('lx-pg-skip')?.click()")
            continue
        if st["firstRun"]:
            page.evaluate("""(() => {
              document.querySelector('[data-fr-gender]')?.click();
              const i = document.getElementById('fr-name');
              if (i && !i.value) { i.value = '阿青'; i.dispatchEvent(new Event('input', { bubbles: true })); }
            })()""")
            page.wait_for_timeout(120)
            page.evaluate("document.getElementById('first-run-go')?.click()")
            continue
        if st["fate"]:
            page.evaluate("document.querySelector('[data-fp-skip]')?.click() || document.querySelector('[data-fp-confirm]')?.click()")
            continue
        if st["firstRunNext"]:
            page.evaluate("document.getElementById('first-run-next-go')?.click()")
            continue
        if st["act"]:
            page.evaluate("""() => { const a = document.getElementById('act-card'); const b = a?.querySelector('button'); if (b) b.click(); else a?.click(); }""")
            continue
        if st["panelOpen"]:
            if st["hasRoll"]:
                page.evaluate("document.getElementById('roll')?.click()")
                page.wait_for_timeout(450)
                continue
            if st["dslGo"]:
                if "trial" not in captured:
                    page.wait_for_timeout(450)
                    fname = f"{tag}-06-trial.png"
                    shot_path = SHOTS / fname
                    page.screenshot(path=str(shot_path))
                    captured["trial"] = {
                        "file": fname, "age": st["age"], "title": st["dslTitle"],
                        "overflowX": st["overflowX"], "dslDue": st["dslDue"],
                        "flags": st["flags"],
                    }
                reached = st["age"]
                break
            if st["done"]:
                page.evaluate("document.getElementById('ev-next')?.click()")
                continue
            if st["yc"]:
                page.evaluate("""() => { const b = document.querySelector('[data-y="seclude"]') || document.querySelector('[data-y]'); b?.click(); }""")
                continue
            if st["card"]:
                title = st["title"]
                kicker = st["kicker"]
                cat = category_of(title, kicker, None)
                if title and title not in seen_titles:
                    seen_titles.append(title)
                if cat and cat not in captured:
                    page.wait_for_timeout(480)
                    idx = {"ledger": 1, "echo": 2, "reunion": 3, "highlight": 4, "reunion_seed": 7}.get(cat, 9)
                    fname = f"{tag}-{idx:02d}-{cat}.png"
                    page.screenshot(path=str(SHOTS / fname))
                    captured[cat] = {
                        "file": fname, "age": st["age"], "title": title, "kicker": kicker,
                        "overflowX": st["overflowX"], "flags": st["flags"],
                    }
                # 选一个不耗年头的可点项；若是账本卡优先选项 0（记账项）
                page.evaluate("""() => {
                  const bs = [...document.querySelectorAll('#panel-root.open [data-ev]')];
                  if (!bs.length) return;
                  const led = bs.find(b => b.classList.contains('ledger-opt'));
                  const light = bs.find(b => !/年/.test(b.innerText));
                  (led || light || bs[0]).click();
                }""")
                continue
            # 其他面板（测灵根后 gate 面板等）收起
            page.evaluate("document.querySelector('#panel-root.open [data-close]')?.click()")
            continue
        if st["age"] and st["age"] >= 24:
            reached = st["age"]
            break

    final_state = page.evaluate("""() => {
      const s = window.__scene?.state?.();
      const l = s?.life || {};
      return {
        age: l.year, spirit: !!(s?.spirit && s.spirit.purity),
        dsl: l.dsl || null, realm: l.realm || 0, flags: l.flags || {},
        seen: Object.keys(l.seen || {}).filter(k => /^(echo_|lg_|e_charm|a2e15_)/.test(k)).slice(0, 30),
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
      };
    }""")
    video = page.video
    ctx.close()
    browser.close()
    src = Path(video.path())
    dst = VIDEOS / f"first-hour-{tag}.webm"
    shutil.move(str(src), str(dst))
    shutil.rmtree(tmp_video, ignore_errors=True)
    KNOWN_404_RE = re.compile(
        r"/(?:assets/video/intro-a-poster\.jpg|assets/hero/hero_face\.png"
        r"|assets/cg/s01_gate\.webp|assets/npc/[A-Za-z0-9_]+\.(?:webp|png))(?:\?.*)?$"
    )
    known_bad = [(s, u) for s, u in bad_responses if not (s == 404 and KNOWN_404_RE.search(u))]
    known404 = sorted({u.split(f":{port}")[-1] for s, u in bad_responses if s == 404 and KNOWN_404_RE.search(u)})
    return {
        "known404": known404,
        "viewport": f"{vw}x{vh}",
        "url": url,
        "reachedAge": reached,
        "captured": captured,
        "allCaptured": all(k in captured for k in ["ledger", "reunion", "echo", "highlight", "trial"]),
        "seenTitles": seen_titles,
        "final": final_state,
        "video": f"videos/{dst.name}",
        "videoBytes": dst.stat().st_size,
        "pageErrors": errors,
        "consoleErrors": console_errors,
        "badResponses": [f"{s} {u}" for s, u in known_bad],
        "overflowOk": all(x.get("overflowX", 0) <= 0 for x in captured.values()) and final_state["overflowX"] <= 0,
    }


def main():
    httpd, port = serve()
    out = {"urlPort": port, "viewports": {}, "pass": 0, "fail": 0}
    try:
        with sync_playwright() as p:
            for vw, vh, tag in [(1440, 900, "1440x900"), (390, 844, "390x844")]:
                r = run_viewport(p, port, vw, vh, tag)
                out["viewports"][tag] = r
                ok = (
                    r["allCaptured"] and r["reachedAge"] is not None and r["reachedAge"] <= 23
                    and not r["pageErrors"] and not r["badResponses"] and r["overflowOk"]
                )
                if ok:
                    out["pass"] += 1
                else:
                    out["fail"] += 1
                print(f"{tag}: allCaptured={r['allCaptured']} reached={r['reachedAge']} "
                      f"errors={len(r['pageErrors'])} bad={len(r['badResponses'])} "
                      f"overflowOk={r['overflowOk']} video={r['videoBytes']}B")
                for k, v in r["captured"].items():
                    print(f"  {k}: age={v['age']} title={v['title']} file={v['file']}")
    finally:
        httpd.shutdown()
        httpd.server_close()
    (OUT / "capture-result.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"PASS {out['pass']} / FAIL {out['fail']}")
    if out["fail"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()

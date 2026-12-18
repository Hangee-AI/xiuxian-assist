#!/usr/bin/env python3
"""W7-A7 · 1920×1080 首小时走查（冷启动 → 22 岁）

- 清空 localStorage 冷启动，从标题页真实点「新开一世」。
- 证据服务器仅把 scenes.html?first=1 302 到 ?first=1&yearms=1200 加速沙漏（不改游戏代码/判定）。
- 截 1920×1080 关键画面 ≥12 张（至少到 22 岁；随机卡链可能多走 1–2 年），统计「文字墙」与首小时 5 类惊喜点首次命中。
输出 docs/review/w7/A7/shots-1920/ + docs/review/w7/A7/scan-1920-result.json
"""
import functools, http.server, json, re, socketserver, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

CHROME = "/opt/google/chrome/chrome"
KNOWN_404_RE = re.compile(
    r"/(?:assets/video/intro-a-poster\.jpg|assets/hero/hero_face\.png|assets/cg/[A-Za-z0-9_]+\.(?:webp|jpg|png)|assets/npc/[A-Za-z0-9_]+\.(?:webp|png))(?:\?.*)?$"
)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        if self.path == "/scenes.html?first=1":
            self.send_response(302)
            self.send_header("Location", "/scenes.html?first=1&yearms=1200")
            self.end_headers()
            return
        super().do_GET()

STATE_JS = """() => {
  const q = s => document.querySelector(s);
  const vis = el => !!el && !el.hidden && el.getClientRects().length > 0;
  const panel = q('#panel-root');
  const guide = q('#hour-guide');
  let save = null;
  try { save = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
  const root = vis(q('#lx-prologue')) ? q('#lx-prologue')
    : vis(q('#first-run')) ? q('#first-run')
    : vis(q('#first-run-next')) ? q('#first-run-next')
    : vis(q('#fate-pick')) ? q('#fate-pick')
    : panel && panel.classList.contains('open') ? panel
    : (guide && !guide.hidden && q('#hour-guide .hg-card')) ? q('#hour-guide .hg-card')
    : document.body;
  const shown = ((root && root.innerText) || '').replace(/\\s+/g, ' ').trim();
  const l = save && save.life ? save.life : {};
  const keys = Object.keys(l.seen || {});
  const ledgerHit = keys.some(k => /^lg_/.test(k)) || !!(l.ledger && l.ledger.length);
  const echoHit = keys.some(k => /^(?:echo_|lg_lg_|fh_echo_)/.test(k));
  const reunionHit = keys.some(k => /^(?:e_(?:charm|fox|beggar|lib_letter)_2|n_chen|n_shen)$/.test(k));
  const highlightHit = keys.some(k => /^a2e15_/.test(k));
  const trialHit = (l.realm || 0) > 0 || !!(l.dsl && (l.dsl.done || l.dsl.due));
  return {
    age: l.year ?? null, origin: l.origin || null,
    spirit: !!(save && save.spirit && save.spirit.purity),
    prologue: vis(q('#lx-prologue')), firstRun: vis(q('#first-run')), firstRunNext: vis(q('#first-run-next')),
    fate: vis(q('#fate-pick')),
    panelOpen: !!panel && panel.classList.contains('open'), pid: panel ? panel.dataset.pid || '' : '',
    card: !!q('#panel-root.open .lx-card'), done: !!q('#panel-root.open .lx-card-done'),
    yc: !!q('#panel-root.open [data-y]'),
    aopt: !!q('#panel-root.open [data-aopt]'), hasRoll: !!q('#roll'),
    act: !!(q('#act-card') && !q('#act-card').hidden && q('#act-card').getClientRects().length > 0),
    guideMode: guide && !guide.hidden ? (guide.dataset.mode || '') : '',
    title: (q('#panel-root.open .lx-card-title')?.innerText || q('#panel-root.open .ev-title')?.innerText || q('#panel-root.open .panel-title')?.innerText || '').trim(),
    kicker: (q('#panel-root.open .ev-kicker')?.innerText || '').trim(),
    chars: [...shown.replace(/\\s+/g, '')].length, shown: shown.slice(0, 240),
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    surprises: { ledger: ledgerHit, echo: echoHit, reunion: reunionHit, highlight: highlightHit, trial: trialHit },
  };
}"""

def main():
    root = Path(__file__).resolve().parents[5]
    dist = root / "dist"
    out = root / "docs/review/w7/A7"
    shots = out / "shots-1920"
    shots.mkdir(parents=True, exist_ok=True)
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(dist)))
    srv.daemon_threads = True
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    result = {"viewport": "1920x1080", "shots": [], "screens": [], "walls": [], "surprisesFirstHit": {},
              "cardsSeen": [], "errors": [], "bad": [], "overflowMax": 0}
    seen_titles = set()
    shot_idx = 0

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"])
        ctx = b.new_context(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page = ctx.new_page()
        page_errors, bads = [], []
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.on("response", lambda r: bads.append((r.status, r.url)) if r.status >= 400 else None)
        t0 = time.time()

        def snap(label, wait=0.0):
            nonlocal shot_idx
            if wait:
                time.sleep(wait)
            shot_idx += 1
            name = f"1920-{shot_idx:02d}-{label}.png"
            page.screenshot(path=str(shots / name))
            result["shots"].append(f"shots-1920/{name}")
            return name

        def record(label, wait=0.0):
            if wait:
                time.sleep(wait)
            st = page.evaluate(STATE_JS)
            result["screens"].append({"label": label, "t": round(time.time() - t0, 2),
                "age": st["age"], "chars": st["chars"], "title": st["title"],
                "kicker": st["kicker"], "root": st["panelOpen"] and "panel" or "other"})
            if st["chars"] > 200:
                result["walls"].append({"label": label, "age": st["age"], "chars": st["chars"],
                    "title": st["title"], "text": st["shown"]})
            if st["title"] and st["title"] not in seen_titles:
                seen_titles.add(st["title"])
                result["cardsSeen"].append({"age": st["age"], "title": st["title"], "kicker": st["kicker"],
                    "chars": st["chars"], "t": round(time.time() - t0, 2)})
            for k, v in st["surprises"].items():
                if v and k not in result["surprisesFirstHit"]:
                    result["surprisesFirstHit"][k] = {"age": st["age"], "title": st["title"], "t": round(time.time() - t0, 2)}
            result["overflowMax"] = max(result["overflowMax"], st["overflowX"])
            return st

        # 标题
        page.goto(f"http://127.0.0.1:{port}/", wait_until="load", timeout=40000)
        page.wait_for_selector("#menu-new", timeout=20000)
        time.sleep(0.9)
        record("title")
        snap("title")
        page.click("#menu-new")
        page.wait_for_selector("#lx-pg-skip", timeout=8000)
        if "yearms=" not in page.url:
            sep = "&" if "?" in page.url else "?"
            page.goto(page.url + sep + "yearms=1200", wait_until="domcontentloaded")
            page.wait_for_selector("#lx-pg-skip", timeout=8000)
        time.sleep(1.8)
        record("prologue")
        snap("prologue")
        page.click("#lx-pg-skip")
        page.wait_for_selector("#first-run:not([hidden])", timeout=12000)
        time.sleep(0.4)
        record("identity"); snap("identity")
        page.click("[data-fr-gender]"); page.fill("#fr-name", "阿青"); time.sleep(0.2); page.click("#first-run-go")
        page.wait_for_selector("#panel-root .ev-panel", timeout=8000)
        time.sleep(0.9)
        record("first-card"); snap("first-card")
        page.evaluate("document.querySelector('#panel-root.open button[data-ev]')?.click()")
        page.wait_for_selector(".lx-card-done", timeout=8000); time.sleep(0.35)
        record("first-settle"); snap("first-settle")
        page.click("#ev-next")
        page.wait_for_selector("#fate-pick:not([hidden])", timeout=8000)
        time.sleep(0.45); record("fate-deal"); snap("fate-deal")
        time.sleep(1.5); record("fate-settled"); snap("fate-settled")
        page.click("[data-fp-confirm]")
        page.wait_for_selector("#first-run-next:not([hidden])", timeout=6000); time.sleep(0.35)
        record("first-run-next"); snap("first-run-next")
        page.click("#first-run-next-go")
        page.wait_for_selector("#roll", timeout=8000); time.sleep(0.5)
        record("spirit-panel"); snap("spirit-panel")
        page.click("#roll"); page.wait_for_selector("#gate-mat", timeout=8000); time.sleep(1.2)
        record("spirit-result"); snap("spirit-result")
        page.evaluate("document.querySelector('#panel-root.open [data-close]')?.click()")
        page.wait_for_selector("#hour-guide:not([hidden])", timeout=4000); time.sleep(0.4)
        record("first-year-guide"); snap("first-year-guide")
        page.evaluate("document.querySelector('#hg-cta')?.click()")
        time.sleep(0.9)

        # 自动推进到 22 岁；关键画面最多 24 张，其余仅记录
        max_shot = 24
        for _ in range(900):
            if time.time() - t0 > 150:
                break
            st = page.evaluate(STATE_JS)
            if st["age"] and st["age"] >= 22 and not st["card"] and not st["yc"] and not st["act"]:
                record("age-22-map"); snap("age-22-map"); break
            if st["act"]:
                page.evaluate("""() => { const a = document.getElementById('act-card'); const b = a?.querySelector('button'); if (b) b.click(); else a?.click(); }""")
                time.sleep(0.6); continue
            if st["done"]:
                page.evaluate("document.querySelector('#ev-next')?.click()"); time.sleep(0.75); continue
            if st["hasRoll"]:
                page.click("#roll"); time.sleep(0.7); continue
            if st["fate"]:
                page.evaluate("document.querySelector('[data-fp-confirm]')?.click()"); time.sleep(0.5); continue
            if st["card"]:
                title = st["title"] or "card"
                key = f"card:{st['age']}:{title}"
                if key not in seen_titles:
                    seen_titles.add(key)
                    result["cardsSeen"].append({"age": st["age"], "title": title, "kicker": st["kicker"],
                        "chars": st["chars"], "t": round(time.time() - t0, 2)})
                    if st["age"] and st["age"] >= 17 and shot_idx < max_shot:
                        time.sleep(0.75)
                        record(f"card-{st['age']}-{title}")
                        snap(f"card-{st['age']}")
                page.evaluate("""() => {
                  const bs = [...document.querySelectorAll('#panel-root.open button[data-ev]')];
                  const safe = bs.find(b => !/斗法|应战|切磋|接下/.test(b.innerText || '')) || bs[bs.length - 1];
                  if (safe) safe.click();
                }""")
                try:
                    page.wait_for_selector(".lx-card-done", timeout=3000)
                    time.sleep(0.3)
                    page.evaluate("document.querySelector('#ev-next')?.click()")
                    time.sleep(0.7)
                except Exception:
                    page.keyboard.press("Escape"); time.sleep(0.6)
                continue
            if st.get("yc"):
                if shot_idx < max_shot and not any(s["label"].startswith("year-choice") for s in result["screens"]):
                    time.sleep(0.8)  # 等 A5「落账」墨幕 620ms 收尽再截
                    record(f"year-choice-{st['age']}")
                    snap(f"year-choice-{st['age']}")
                page.evaluate("document.querySelector('#panel-root.open [data-y]')?.click()")
                time.sleep(0.5); continue
            if st.get("aopt"):
                if shot_idx < max_shot and not any(s["label"].startswith("annual-action") for s in result["screens"]):
                    record(f"annual-action-{st['age']}")
                    snap(f"annual-action-{st['age']}")
                page.evaluate("""() => {
                  const bs = [...document.querySelectorAll('#panel-root.open [data-aopt]')];
                  const safe = bs.find(b => !/斗法|应战|切磋/.test(b.innerText || '')) || bs[0];
                  if (safe) safe.click();
                }""")
                time.sleep(0.6); continue
            if st["guideMode"] in ("intro", "tip", "early3", "next"):
                # 走查只记录引导本身，不点「看因果」/行动，直接收起
                if st["guideMode"] == "intro":
                    on_map = page.evaluate("() => document.body.classList.contains('on-map') || !!document.querySelector('#map-dock')?.getClientRects().length")
                    if not on_map:
                        page.evaluate("document.querySelector('#hg-cta')?.click()"); time.sleep(0.9); continue
                page.evaluate("document.querySelector('#hg-x, #hg-ok')?.click()")
                time.sleep(0.35); continue
            if st["panelOpen"]:
                page.evaluate("document.querySelector('#panel-root.open [data-close]')?.click()")
                time.sleep(0.5); continue
            time.sleep(0.18)

        # 统计
        result["errors"] = page_errors
        known_bad = [(s, u) for s, u in bads if not (s == 404 and KNOWN_404_RE.search(u))]
        result["bad"] = [f"{s} {u}" for s, u in known_bad]
        result["known404"] = sorted({u.split(f":{port}")[-1] for s, u in bads if s == 404 and KNOWN_404_RE.search(u)})
        result["wallCount"] = len(result["walls"])
        result["shotCount"] = len(result["shots"])
        result["finalAge"] = page.evaluate(STATE_JS)["age"]
        ctx.close(); b.close()
    srv.shutdown(); srv.server_close()
    (out / "scan-1920-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"shots={result['shotCount']} walls={result['wallCount']} finalAge={result['finalAge']} "
          f"cards={len(result['cardsSeen'])} errors={len(result['errors'])} bad={len(result['bad'])}")
    print("surprisesFirstHit:", result["surprisesFirstHit"])
    print("shot list:")
    for s in result["shots"]:
        print(" ", s)
    if len(result["shots"]) < 12 or result["bad"] or result["errors"]:
        raise SystemExit(1)

if __name__ == "__main__":
    main()

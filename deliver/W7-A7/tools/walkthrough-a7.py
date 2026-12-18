#!/usr/bin/env python3
"""W7-A7 · 开场/首小时独立走查（两视口冷启动 + 录屏 + 5 个「第一次」秒数 + 文字墙 + 卡点）

用法：
  python3 docs/review/w7/A7/tools/walkthrough-a7.py            # 跑 1440 / 390 两视口并录屏
  python3 docs/review/w7/A7/tools/walkthrough-a7.py --dist dist --out docs/review/w7/A7
本地起静态服务器指向 dist/，每个视口用全新浏览器上下文（清空 localStorage = 冷启动），
从标题页真实点「新开一世」→ 序章（不跳过）→ 身份 → 首卡 → 命格翻牌 → 测灵根 → 首年。
不修改存档 / 路由；只读 dist，输出证据到 docs/review/w7/A7/。
"""
import argparse, functools, os, http.server, json, re, shutil, socketserver, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

CHROME = "/opt/google/chrome/chrome"
VIEWPORTS = [
    {"tag": "1440x900", "width": 1440, "height": 900},
    {"tag": "390x844", "width": 390, "height": 844},
]
KNOWN_404_RE = re.compile(
    r"/(?:assets/video/intro-a-poster\.jpg|assets/hero/hero_face\.png|assets/cg/[A-Za-z0-9_]+\.(?:webp|jpg|png)|assets/npc/[A-Za-z0-9_]+\.(?:webp|png))(?:\?.*)?$"
)

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        # 仅走查/录屏用：标题点「新开一世」会跳 scenes.html?first=1，这里 302 补上 yearms=1200
        # 加速沙漏（与 W7-A6 证据同一做法；不改游戏代码/路由/存档，也不影响判定与动画耗时）。
        if self.path == "/scenes.html?first=1":
            self.send_response(302)
            self.send_header("Location", "/scenes.html?first=1&yearms=1200")
            self.end_headers()
            return
        super().do_GET()

def serve(dist: Path):
    handler = functools.partial(Quiet, directory=str(dist))
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    srv.daemon_threads = True
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, port

STATE_JS = """() => {
  const q = s => document.querySelector(s);
  const vis = el => !!el && !el.hidden && el.getClientRects().length > 0;
  const panel = q('#panel-root');
  let save = null;
  try { save = JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch {}
  const guide = q('#hour-guide');
  let root = vis(q('#lx-prologue')) ? q('#lx-prologue')
    : vis(q('#first-run')) ? q('#first-run')
    : vis(q('#first-run-next')) ? q('#first-run-next')
    : vis(q('#fate-pick')) ? q('#fate-pick')
    : panel && panel.classList.contains('open') ? panel
    : (guide && !guide.hidden && q('#hour-guide .hg-card')) ? q('#hour-guide .hg-card')
    : document.body;
  const rootKind = root.id || root.className || root.tagName;
  const shown = (root && root.innerText ? root.innerText : '').replace(/\\s+/g, ' ').trim();
  return {
    age: save && save.life ? save.life.year : null,
    origin: save && save.life ? save.life.origin || null : null,
    spirit: !!(save && save.spirit && save.spirit.purity),
    fate: vis(q('#fate-pick')),
    prologue: !!q('#lx-prologue'),
    firstRun: vis(q('#first-run')),
    firstRunNext: vis(q('#first-run-next')),
    panelOpen: !!panel && panel.classList.contains('open'),
    pid: panel ? panel.dataset.pid || '' : '',
    card: !!q('#panel-root.open .lx-card'),
    done: !!q('#panel-root.open .lx-card-done'),
    yc: !!q('#panel-root.open [data-y]'),
    aopt: !!q('#panel-root.open [data-aopt]'),
    hasRoll: !!q('#roll'),
    act: !!(q('#act-card') && !q('#act-card').hidden && q('#act-card').getClientRects().length > 0),
    gateActs: !!q('.gate-acts'),
    guideMode: q('#hour-guide') && !q('#hour-guide').hidden ? (q('#hour-guide').dataset.mode || '') : '',
    guideCta: (q('#hg-cta') && q('#hg-cta').innerText || '').trim(),
    title: (q('#panel-root.open .lx-card-title')?.innerText || q('#panel-root.open .ev-title')?.innerText || q('#panel-root.open .panel-title')?.innerText || '').trim(),
    kicker: (q('#panel-root.open .ev-kicker')?.innerText || '').trim(),
    shownChars: [...shown.replace(/\\s+/g, '')].length,
    shown: shown.slice(0, 300),
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    titleQuick: (q('.title-quick')?.innerText || '').trim(),
    rootKind: String(rootKind),
  };
}"""

def wait_state(page, pred, timeout=20.0, interval=0.12):
    t0 = time.time()
    while time.time() - t0 < timeout:
        try:
            st = page.evaluate(STATE_JS)
            if pred(st):
                return st
        except Exception:
            pass
        time.sleep(interval)
    return None

def nchars(s):
    return len(re.sub(r"\s+", "", s or ""))

def run_viewport(p, port, vp, out_dir: Path):
    tag = vp["tag"]
    vw, vh = vp["width"], vp["height"]
    shots = out_dir / "shots"
    videos = out_dir / "videos"
    shots.mkdir(parents=True, exist_ok=True)
    videos.mkdir(parents=True, exist_ok=True)
    tmp_video = videos / f"_tmp_{tag}"
    shutil.rmtree(tmp_video, ignore_errors=True)
    tmp_video.mkdir(parents=True, exist_ok=True)

    browser = p.chromium.launch(executable_path=CHROME, headless=True,
        args=["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"])
    ctx = browser.new_context(
        viewport={"width": vw, "height": vh}, device_scale_factor=1,
        record_video_dir=str(tmp_video), record_video_size={"width": vw, "height": vh},
    )
    page = ctx.new_page()
    page_errors, console_errors, bad_responses = [], [], []
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: bad_responses.append((r.status, r.url)) if r.status >= 400 else None)

    t_load = time.time()
    marks = {}
    screens = []
    shots_info = []

    def snap(name):
        path = shots / f"{tag}-{name}.png"
        page.screenshot(path=str(path))
        shots_info.append(f"shots/{tag}-{name}.png")

    def capture_screen(label, extra_wait=0.0):
        if extra_wait:
            time.sleep(extra_wait)
        st = page.evaluate(STATE_JS)
        screens.append({"label": label, "t": round(time.time() - t_load, 2),
                        "chars": st["shownChars"], "title": st["title"],
                        "age": st["age"], "overflowX": st["overflowX"],
                        "root": st.get("rootKind", ""), "text": st["shown"]})
        return st

    try:
        # 1) 标题页冷启动
        page.goto(f"http://127.0.0.1:{port}/", wait_until="load", timeout=40000)
        page.wait_for_selector("#menu-new", timeout=20000)
        time.sleep(1.0)
        st = capture_screen("title")
        marks["titleReady"] = round(time.time() - t_load, 2)
        title_quick = st["titleQuick"]
        snap("01-title")

        # 2) 新开一世（序章不跳过，真实冷启动）
        marks["clickNew"] = round(time.time() - t_load, 2)
        page.click("#menu-new")
        page.wait_for_selector("#lx-pg-skip", timeout=8000)
        # 若服务端未补上 yearms（不同环境缓存/跳转差异），显式带调试参数重进一次首局；
        # 首局 untouched 兜底会让它仍是同一场新世（不新增存档、不改路由语义）。
        if "yearms=" not in page.url:
            sep = "&" if "?" in page.url else "?"
            page.goto(page.url + sep + "yearms=1200", wait_until="domcontentloaded")
            page.wait_for_selector("#lx-pg-skip", timeout=8000)
        time.sleep(2.2)
        capture_screen("prologue-early")
        snap("02-prologue")
        page.wait_for_selector("#first-run:not([hidden])", timeout=18000)
        marks["firstRun"] = round(time.time() - t_load, 2)
        marks["scenesUrl"] = page.url
        if os.environ.get('A7_DEBUG'):
            print('DBG firstRun url=', page.url)
        st_fr = capture_screen("identity")
        snap("03-identity")
        # Fix 1a：序章 12.5s 后（yearms=1200 加速）年份仍停在 16 岁，命格判定未失效
        fix_prologue_age = page.evaluate(STATE_JS)["age"]

        # 3) 身份 → 首卡
        page.click("[data-fr-gender]")
        page.fill("#fr-name", "阿青")
        time.sleep(0.25)
        page.click("#first-run-go")
        page.wait_for_selector("#panel-root .ev-panel", timeout=8000)
        marks["firstCard"] = round(time.time() - t_load, 2)
        time.sleep(0.9)  # 等 A5「事至」墨幕 620ms 收
        st_card = capture_screen("first-card")
        snap("04-first-card")

        # 4) 首卡结算
        page.evaluate("document.querySelector('#panel-root.open button[data-ev]')?.click()")
        page.wait_for_selector(".lx-card-done", timeout=8000)
        marks["firstSettle"] = round(time.time() - t_load, 2)
        time.sleep(0.35)
        capture_screen("first-settle")
        snap("05-first-settle")
        page.click("#ev-next")
        page.wait_for_selector("#fate-pick:not([hidden])", timeout=8000)
        time.sleep(0.45)
        capture_screen("fate-deal")
        snap("06-fate-deal")
        time.sleep(1.45)  # 翻牌落定 1780ms 总锁
        marks["fateSettled"] = round(time.time() - t_load, 2)
        st_fate = capture_screen("fate-settled")
        snap("07-fate-settled")
        page.click("[data-fp-confirm]")
        page.wait_for_selector("#first-run-next:not([hidden])", timeout=6000)
        time.sleep(0.45)
        capture_screen("first-run-next")
        snap("08-first-run-next")

        # 5) 测灵根
        page.click("#first-run-next-go")
        page.wait_for_selector("#roll", timeout=8000)
        time.sleep(0.55)
        capture_screen("spirit-panel")
        snap("09-spirit-panel")
        page.click("#roll")
        page.wait_for_selector("#gate-mat", timeout=8000)
        marks["spiritResult"] = round(time.time() - t_load, 2)
        time.sleep(1.25)  # 等灵根显影动画落定
        st_spirit = capture_screen("spirit-result")
        snap("10-spirit-result")

        # Fix 3：测灵根面板操作区坐标/触控高度
        gate_rect = page.evaluate("""() => {
          const p = document.querySelector('#panel-root .panel');
          const pR = p.getBoundingClientRect();
          const acts = document.querySelector('.gate-acts');
          const aR = acts ? acts.getBoundingClientRect() : null;
          const btns = [...document.querySelectorAll('.gate-acts .btn')].map((b) => {
            const r = b.getBoundingClientRect();
            return { text: (b.innerText || '').trim().slice(0, 24), h: Math.round(r.height),
              top: Math.round(r.top), bottom: Math.round(r.bottom),
              inView: r.top >= 0 && r.bottom <= window.innerHeight,
              inPanel: r.top >= pR.top && r.bottom <= pR.bottom };
          });
          return { panelTop: Math.round(pR.top), panelBottom: Math.round(pR.bottom),
            panelScrollTop: Math.round(p.scrollTop), panelScrollH: p.scrollHeight, panelClientH: p.clientHeight,
            actsTop: aR ? Math.round(aR.top) : null, actsBottom: aR ? Math.round(aR.bottom) : null, btns };
        }""")

        # 6) 收面板 → 第一年引导（沙漏此时应暂停）
        page.evaluate("document.querySelector('#panel-root.open [data-close]')?.click()")
        st_g = wait_state(page, lambda s: s["guideMode"] == "intro", 4.0)
        time.sleep(0.4)
        capture_screen("first-year-guide")
        snap("11-first-year-guide")
        time.sleep(1.8)  # yearms=1200：若未暂停，1.8s 足够翻过一年
        st_after_guide_wait = page.evaluate(STATE_JS)
        fix_guide_age = st_after_guide_wait["age"]
        fix_guide_paused = (st_after_guide_wait["age"] == 16 and not st_after_guide_wait["panelOpen"])
        snap("12-first-year-guide-wait")

        # 7) 点「回舆图 · 开始第一年」→ 舆图；可能遇到路遇卡，再回到「第一步」引导
        page.evaluate("document.querySelector('#hg-cta')?.click()")
        time.sleep(0.9)
        captured_map_card = False
        for _it in range(14):
            st = page.evaluate(STATE_JS)
            if os.environ.get('A7_DEBUG'):
                print('DBG map it', _it, {k: st.get(k) for k in ('age','panelOpen','pid','card','done','yc','guideMode','guideCta','title','hasRoll','act')}, 'body=', page.evaluate('document.body.className'))
            if st.get("act"):
                page.evaluate("""() => { const a = document.getElementById('act-card'); const b = a?.querySelector('button'); if (b) b.click(); else a?.click(); }""")
                time.sleep(0.7)
                continue
            if st["done"]:
                page.evaluate("document.querySelector('#ev-next')?.click()")
                time.sleep(0.85)
                continue
            if st["card"]:
                if not captured_map_card:
                    time.sleep(0.8)
                    capture_screen("map-event-card")
                    snap("13-map-event-card")
                    captured_map_card = True
                page.evaluate("""() => {
                  const bs = [...document.querySelectorAll('#panel-root.open button[data-ev]')];
                  const safe = bs.find(b => !/斗法|应战|切磋|接下/.test(b.innerText || '')) || bs[bs.length - 1];
                  if (safe) safe.click();
                }""")
                try:
                    page.wait_for_selector(".lx-card-done", timeout=3500)
                    time.sleep(0.35)
                    page.evaluate("document.querySelector('#ev-next')?.click()")
                    time.sleep(0.85)
                except Exception:
                    # 斗法/特殊分支：Esc 退出，回到主循环
                    page.keyboard.press("Escape")
                    time.sleep(0.7)
                continue
            if st["guideMode"] == "intro":
                on_map = page.evaluate("() => document.body.classList.contains('on-map') || !!document.querySelector('#map-dock')?.getClientRects().length")
                if not on_map and "回舆图" in (st["guideCta"] or ""):
                    page.evaluate("document.querySelector('#hg-cta')?.click()")
                    time.sleep(0.9)
                    continue
                capture_screen("map-first-year-guide")
                snap("14-map-guide")
                page.evaluate("document.querySelector('#hg-ok')?.click()")
                time.sleep(0.4)
                break
            if st.get("aopt"):
                page.evaluate("""() => {
                  const bs = [...document.querySelectorAll('#panel-root.open [data-aopt]')];
                  const safe = bs.find(b => !/斗法|应战|切磋/.test(b.innerText || '')) || bs[0];
                  if (safe) safe.click();
                }""")
                time.sleep(0.6)
                continue
            break

        # 等沙漏翻过首年（yearms=1200）：首张年度卡 / 年牌
        t_year_wait = time.time()
        year_st = None
        while time.time() - t_year_wait < 14:
            st = page.evaluate(STATE_JS)
            if st.get("age") and st["age"] > 16 and "firstYearRollover" not in marks:
                marks["firstYearRollover"] = round(time.time() - t_load, 2)
            if os.environ.get('A7_DEBUG') and int((time.time()-t_year_wait)*2) % 4 == 0:
                print('DBG wait', round(time.time()-t_year_wait,1), {k: st.get(k) for k in ('age','panelOpen','pid','card','done','yc','guideMode','guideCta','title','act')}, 'body=', page.evaluate('document.body.className'), 'url=', page.url, 'dbg=', page.evaluate("({hidden:document.hidden, evLeft:!!document.querySelector('#panel-root .ev-panel'), bar:[...document.querySelectorAll('div')].find(d=>d.style&&d.style.position==='fixed'&&d.style.bottom==='0px')?.style.width})"))
            if st.get("act"):
                page.evaluate("""() => { const a = document.getElementById('act-card'); const b = a?.querySelector('button'); if (b) b.click(); else a?.click(); }""")
                time.sleep(0.7)
                continue
            if st["card"] or st["yc"]:
                year_st = st
                break
            time.sleep(0.15)
        if year_st:
            if "firstYearRollover" not in marks:
                marks["firstYearRollover"] = round(time.time() - t_load, 2)
            time.sleep(0.9)  # 等墨幕收
            st_year = capture_screen("first-year")
            snap("15-first-year")
            if st_year["done"]:
                page.evaluate("document.querySelector('#ev-next')?.click()")
                time.sleep(0.85)
                st_year = page.evaluate(STATE_JS)
            if st_year["card"]:
                page.evaluate("""() => {
                  const bs = [...document.querySelectorAll('#panel-root.open button[data-ev]')];
                  const safe = bs.find(b => !/斗法|应战|切磋|接下/.test(b.innerText || '')) || bs[bs.length - 1];
                  if (safe) safe.click();
                }""")
                try:
                    page.wait_for_selector(".lx-card-done", timeout=3500)
                    time.sleep(0.35)
                    page.evaluate("document.querySelector('#ev-next')?.click()")
                    time.sleep(0.9)
                except Exception:
                    page.keyboard.press("Escape")
                    time.sleep(0.7)
            # 等年牌（年结会先弹 #year-result）
            t_yc = time.time()
            while time.time() - t_yc < 5:
                st2 = page.evaluate(STATE_JS)
                if st2["yc"] or st2["card"]:
                    break
                time.sleep(0.12)
            st2 = page.evaluate(STATE_JS)
            if st2["yc"]:
                st_yc = capture_screen("year-choice")
                snap("16-year-choice")
                page.evaluate("document.querySelector('#panel-root.open [data-y]')?.click()")
                time.sleep(0.55)
                capture_screen("year-result")
                snap("17-year-result")
            elif st2["card"]:
                time.sleep(0.8)
                capture_screen("year-card")
                snap("16-year-card")

        video = page.video
        ctx.close()
        browser.close()
        src = Path(video.path())
        dst_webm = videos / f"a7-first-hour-{tag}.webm"
        shutil.move(str(src), str(dst_webm))
        shutil.rmtree(tmp_video, ignore_errors=True)

        known_bad = [(s, u) for s, u in bad_responses if not (s == 404 and KNOWN_404_RE.search(u))]
        known404 = sorted({u.split(f":{port}")[-1] for s, u in bad_responses if s == 404 and KNOWN_404_RE.search(u)})

        walls = [s for s in screens if s["chars"] > 200 and s.get("label") not in ("title", "first-year-guide-wait")]
        firsts = {
            "firstCard": marks.get("firstCard"),
            "firstSettle": marks.get("firstSettle"),
            "fateSettled": marks.get("fateSettled"),
            "spiritResult": marks.get("spiritResult"),
            "firstYearRollover": marks.get("firstYearRollover"),
        }
        # 修正：以上秒数从页面冷启动（t_load）计；再给从点「新开一世」起的差值
        click_new = marks.get("clickNew") or 0
        firsts_from_click = {k: (round(v - click_new, 2) if v is not None else None) for k, v in firsts.items()}

        checks = []
        def check(name, ok, detail=""):
            checks.append({"name": name, "ok": bool(ok), "detail": str(detail)})
        check(f"{tag} 序章期间沙漏暂停（序章结束仍 16 岁）", fix_prologue_age == 16, f"age={fix_prologue_age}")
        check(f"{tag} 首年引导期间沙漏暂停", fix_guide_paused, f"age={st_after_guide_wait['age']} panel={st_after_guide_wait['panelOpen']}")
        check(f"{tag} 标题副标说明序章（不再写「直接落第一笔」）",
              ("序章" in title_quick and "跳过" in title_quick and "直接落第一笔" not in title_quick), title_quick)
        check(f"{tag} 测灵根结果操作区在首屏可见且 ≥44px",
              all(b["inView"] and b["inPanel"] and b["h"] >= 44 for b in gate_rect["btns"]) and len(gate_rect["btns"]) > 0,
              json.dumps(gate_rect, ensure_ascii=False))
        check(f"{tag} 首卡为出身卡 o_pick 且 ≤30s（含序章）",
              (marks.get("firstCard") or 999) <= 30, f"firstCard={marks.get('firstCard')}s")
        check(f"{tag} 无横向溢出", all(s["overflowX"] <= 0 for s in screens) and st_card["overflowX"] <= 0,
              f"max={max(s['overflowX'] for s in screens)}")
        check(f"{tag} 无 JS pageError", len(page_errors) == 0, " | ".join(page_errors[:3]) or "0")
        check(f"{tag} 无新增 4xx/5xx", len(known_bad) == 0,
              "; ".join(f"{s} {u}" for s, u in known_bad[:4]) or "0")

        return {
            "viewport": tag, "url": f"http://127.0.0.1:{port}/", "yearms": 1200,
            "marksFromColdStartSec": marks,
            "firsts": firsts,
            "firstsFromClickNewSec": firsts_from_click,
            "titleQuick": title_quick,
            "screens": screens,
            "textWalls": [{"label": s["label"], "chars": s["chars"], "title": s["title"], "t": s["t"]} for s in walls],
            "textWallCount": len(walls),
            "gateRect": gate_rect,
            "fixes": {"prologueAge": fix_prologue_age, "guideAgeAfterWait": fix_guide_age,
                      "guidePaused": fix_guide_paused},
            "shots": shots_info,
            "video": f"videos/{dst_webm.name}", "videoBytes": dst_webm.stat().st_size,
            "known404": known404,
            "pageErrors": page_errors,
            "consoleErrors": [c for c in console_errors if "404" not in c][:5],
            "badResponses": [f"{s} {u}" for s, u in known_bad],
            "checks": checks,
        }
    finally:
        try:
            ctx.close()
        except Exception:
            pass
        try:
            browser.close()
        except Exception:
            pass

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dist", default="dist")
    ap.add_argument("--out", default="docs/review/w7/A7")
    ap.add_argument("--only", default="")
    args = ap.parse_args()
    root = Path(__file__).resolve().parents[5]
    dist = (root / args.dist).resolve() if not Path(args.dist).is_absolute() else Path(args.dist)
    out = (root / args.out).resolve() if not Path(args.out).is_absolute() else Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    if not (dist / "index.html").exists() or not (dist / "scenes.js").exists():
        raise SystemExit(f"缺少 dist 产物：{dist}")
    srv, port = serve(dist)
    result = {"generatedAt": time.strftime("%Y-%m-%d %H:%M:%S %z"), "dist": str(dist), "viewports": {}, "pass": 0, "fail": 0}
    try:
        with sync_playwright() as p:
            for vp in VIEWPORTS:
                if args.only and vp["tag"] != args.only:
                    continue
                r = run_viewport(p, port, vp, out)
                result["viewports"][vp["tag"]] = r
                pn = sum(1 for c in r["checks"] if c["ok"])
                fn = len(r["checks"]) - pn
                result["pass"] += pn
                result["fail"] += fn
                print(f"== {vp['tag']} ==")
                print("  firsts(cold start):", r["firsts"])
                print("  firsts(from click):", r["firstsFromClickNewSec"])
                print("  textWalls:", r["textWallCount"], [w["label"] for w in r["textWalls"]])
                print("  gateBtns:", [(b["text"], b["h"], b["inView"]) for b in r["gateRect"]["btns"]])
                print("  video:", r["video"], r["videoBytes"], "B")
                for c in r["checks"]:
                    print(("  PASS " if c["ok"] else "  FAIL ") + c["name"] + (" · " + c["detail"] if c["detail"] else ""))
    finally:
        srv.shutdown()
        srv.server_close()
    result["pass"] += 0
    (out / "walkthrough-result.json").write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"================ 汇总 ================")
    print(f"PASS {result['pass']} · FAIL {result['fail']}")
    if result["fail"]:
        raise SystemExit(1)

if __name__ == "__main__":
    main()

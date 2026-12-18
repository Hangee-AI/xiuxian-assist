#!/usr/bin/env python3
"""W7-G3 性能审计测量脚本（只读，不改源码）。

用法:
  python3 docs/review/w7/G3/tools/perf-g3.py --out docs/review/w7/G3/raw/perf-g3.json

测量:
  1) 冷启首屏/云游首帧 (1440x900 / 1920x1080 / 390x844)
  2) 4G 模拟首屏（本地 no-store；raw 与 gzip-aware 两种口径）
  3) 事件卡切换（DOM 渲染 / 下一张卡 / 墨幕结束 / reduceMotion）
  4) 帧率 (2D 事件卡 + 云游 3D；SwiftShader 软渲染)
  5) 桌面内存（Chrome 进程 RSS/PSS 总和 + CDP JS heap）
  6) dist 包体（由 dist-inventory.json 另行统计）
"""
import argparse
import gzip
import http.server
import json
import mimetypes
import os
import re
import shutil
import socketserver
import statistics
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / "dist"
CHROME = "/opt/google/chrome/chrome"

VIEWPORTS = [
    {"id": "1440x900", "width": 1440, "height": 900},
    {"id": "1920x1080", "width": 1920, "height": 1080},
    {"id": "390x844", "width": 390, "height": 844},
]

READY_CONDS = {
    "title": "!!document.getElementById('menu-new') && document.getElementById('menu-continue')?.disabled === true",
    "scenes": "!!window.__scene",
    "yujian": "!!(window.__yujian && window.__yujian.loadMs > 0)",
    "shijing": "!!window.__shijing",
}
TARGET_PATHS = {
    "title": "/",
    "scenes": "/scenes.html",
    "yujian": "/yujian.html",
    "shijing": "/shijing.html",
}

MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".glb": "model/gltf-binary",
    ".gltf": "model/gltf+json",
    ".bin": "application/octet-stream",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".wasm": "application/wasm",
    ".mp4": "video/mp4",
    ".webm": "video/webm",
    ".mp3": "audio/mpeg",
    ".ogg": "audio/ogg",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
}
TEXT_EXT = {".html", ".js", ".mjs", ".css", ".json", ".svg", ".txt"}
GZ_CACHE = {}


class Handler(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):
        pass

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        rel = urllib.parse.unquote(parsed.path)
        if rel in ("", "/"):
            rel = "/index.html"
        abs_path = (DIST / rel.lstrip("/")).resolve()
        try:
            abs_path.relative_to(DIST.resolve())
        except ValueError:
            self.send_response(403)
            self.end_headers()
            return
        if not abs_path.is_file():
            body = b"404"
            self.send_response(404)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(body)
            return
        data = abs_path.read_bytes()
        ext = abs_path.suffix.lower()
        use_gzip = getattr(self.server, "gzip_mode", False) and ext in TEXT_EXT and "gzip" in (
            self.headers.get("Accept-Encoding", "") or ""
        )
        if use_gzip:
            key = str(abs_path)
            body = GZ_CACHE.get(key)
            if body is None:
                body = gzip.compress(data, compresslevel=6)
                GZ_CACHE[key] = body
            self.send_response(200)
            self.send_header("Content-Type", MIME.get(ext, "application/octet-stream"))
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Content-Length", str(len(body)))
        else:
            body = data
            self.send_response(200)
            self.send_header("Content-Type", MIME.get(ext, "application/octet-stream"))
            self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            self.wfile.write(body)
        except (BrokenPipeError, ConnectionResetError):
            pass


class ThreadingServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_server():
    srv = ThreadingServer(("127.0.0.1", 0), Handler)
    srv.gzip_mode = False
    port = srv.server_address[1]
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, f"http://127.0.0.1:{port}"


def med(nums):
    vals = [x for x in nums if x is not None]
    if not vals:
        return None
    return round(statistics.median(vals), 1)


def summarize_runs(runs, fields):
    out = {"runs": len(runs)}
    for f in fields:
        vals = [r.get(f) for r in runs if isinstance(r.get(f), (int, float))]
        out[f] = {
            "median": med(vals),
            "min": min(vals) if vals else None,
            "max": max(vals) if vals else None,
            "raw": vals,
        }
    out["failed"] = sum(int(r.get("failed") or 0) for r in runs)
    errs = []
    for r in runs:
        for e in r.get("errors") or []:
            if e not in errs:
                errs.append(e)
    out["errors"] = errs[:8]
    return out


def launch_browser(pw):
    return pw.chromium.launch(
        executable_path=CHROME,
        headless=True,
        args=[
            "--no-sandbox",
            "--disable-dev-shm-usage",
            "--enable-unsafe-swiftshader",
            "--disable-gpu",
            "--enable-precise-memory-info",
            "--hide-scrollbars",
            "--no-first-run",
            "--no-default-browser-check",
        ],
    )


INIT_JS = """
(() => {
  const cond = () => { try { return %s; } catch (e) { return false; } };
  const t0 = 0;
  window.__g3 = { ready: false, at: 0 };
  const mark = () => {
    if (window.__g3.ready) return true;
    if (cond()) {
      window.__g3.ready = true;
      window.__g3.at = performance.now();
      if (window.__yujian) {
        window.__g3.yujianBuildMs = window.__yujian.buildMs || 0;
        window.__g3.yujianLoadMs = window.__yujian.loadMs || 0;
      }
      return true;
    }
    return false;
  };
  const loop = () => {
    if (mark()) return;
    if (document.readyState === 'loading') requestAnimationFrame(loop);
    else setTimeout(loop, 5);
  };
  requestAnimationFrame(loop);
  setTimeout(loop, 0);
})();
"""


def measure_cold_once(browser, base_url, target, vp, throttle=None):
    ctx = browser.new_context(
        viewport={"width": vp["width"], "height": vp["height"]},
        device_scale_factor=1,
        ignore_https_errors=True,
    )
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append("console:" + m.text) if m.type == "error" else None)
    cdp = ctx.new_cdp_session(page)
    stats = {"requests": 0, "bytes": 0, "failed": 0, "errors": [], "by_req": {}}

    def on_response(e):
        p = e.get("params", e)
        rid = p.get("requestId")
        resp = p.get("response", {})
        stats["requests"] += 1
        stats["by_req"][rid] = {"url": resp.get("url"), "status": resp.get("status"), "bytes": 0}
        if (resp.get("status") or 0) >= 400:
            stats["failed"] += 1
            if len(stats["errors"]) < 5:
                stats["errors"].append(f"{resp.get('status')} {resp.get('url')}")

    def on_finished(e):
        p = e.get("params", e)
        n = p.get("encodedDataLength") or 0
        stats["bytes"] += n
        rec = stats["by_req"].get(p.get("requestId"))
        if rec:
            rec["bytes"] = n

    cdp.on("Network.responseReceived", on_response)
    cdp.on("Network.loadingFinished", on_finished)
    cdp.send("Page.enable")
    cdp.send("Runtime.enable")
    cdp.send("Network.enable")
    cdp.send("Network.setCacheDisabled", {"cacheDisabled": True})
    cdp.send("Network.clearBrowserCache")
    if throttle:
        cdp.send(
            "Network.emulateNetworkConditions",
            {
                "offline": False,
                "latency": throttle["latency_ms"],
                "downloadThroughput": throttle["download_bps"],
                "uploadThroughput": throttle["upload_bps"],
            },
        )
    ctx.add_init_script(INIT_JS % READY_CONDS[target])
    t0 = time.time()
    try:
        page.goto(base_url + TARGET_PATHS[target], wait_until="commit", timeout=30000)
        deadline = time.time() + 45
        ready = False
        while time.time() < deadline:
            try:
                if page.evaluate("!!(window.__g3 && window.__g3.ready)"):
                    ready = True
                    break
            except Exception:
                pass
            time.sleep(0.01)
        time.sleep(0.12)
        detail = page.evaluate(
            """() => {
              const nav = performance.getEntriesByType('navigation')[0] || {};
              const fcp = performance.getEntriesByType('paint').find(p => p.name === 'first-contentful-paint');
              const g = window.__g3 || {};
              const y = window.__yujian || {};
              return {
                interactive: g.ready ? Math.round(g.at) : Math.round(performance.now()),
                fcp: Math.round(fcp?.startTime || 0),
                dcl: Math.round(nav.domContentLoadedEventEnd || 0),
                load: Math.round(nav.loadEventEnd || 0),
                ready: !!g.ready,
                yujianBuildMs: g.yujianBuildMs ?? y.buildMs ?? null,
                yujianLoadMs: g.yujianLoadMs ?? y.loadMs ?? null,
              };
            }"""
        )
        detail.update(
            {
                "requests": stats["requests"],
                "bytes": stats["bytes"],
                "failed": stats["failed"],
                "errors": stats["errors"] + errs[:3],
                "wallMs": round((time.time() - t0) * 1000),
                "resources": list(stats["by_req"].values())[:15],
            }
        )
        return detail
    finally:
        try:
            ctx.close()
        except Exception:
            pass


def section_cold(pw, base_url, out):
    print("[1/5] cold first-screen / yujian first-frame ...", flush=True)
    browser = launch_browser(pw)
    try:
        # 1440 复用 scripts/perf-k14.mjs 的 5 次结果；这里仍测 yujian 首帧与 1920/390 对照
        result = {}
        for vp in VIEWPORTS:
            result[vp["id"]] = {}
            for target in ["title", "scenes", "yujian"]:
                runs_n = 5 if (vp["id"] == "1440x900" and target == "yujian") else (5 if vp["id"] == "1440x900" else 3)
                runs = []
                for i in range(runs_n):
                    try:
                        r = measure_cold_once(browser, base_url, target, vp)
                    except Exception as e:
                        r = {"ready": False, "errors": [str(e)], "failed": 0}
                    runs.append(r)
                    print(f"  {vp['id']} {target} {i+1}/{runs_n}: ready={r.get('ready')} interactive={r.get('interactive')} fcp={r.get('fcp')} load={r.get('load')} yLoad={r.get('yujianLoadMs')} req={r.get('requests')} KB={(r.get('bytes') or 0)//1024} failed={r.get('failed')}", flush=True)
                result[vp["id"]][target] = summarize_runs(
                    runs,
                    ["interactive", "fcp", "dcl", "load", "yujianBuildMs", "yujianLoadMs", "requests", "bytes", "wallMs"],
                )
                result[vp["id"]][target]["rawRuns"] = runs
        out["cold"] = result
    finally:
        browser.close()


def section_throttle(pw, base_url, out):
    print("[2/5] 4G simulation first-screen ...", flush=True)
    srv, srv_port = None, None
    # 使用本地 server 对象切换 gzip；base_url 的 server 由 main 提供
    browser = launch_browser(pw)
    try:
        res = {}
        throttle = {"latency_ms": 20, "download_bps": int(4 * 1024 * 1024 / 8), "upload_bps": int(3 * 1024 * 1024 / 8)}
        for vp in [VIEWPORTS[0]]:
            for target in ["title", "scenes"]:
                res[f"{vp['id']}|{target}|raw"] = summarize_runs(
                    [measure_cold_once(browser, base_url, target, vp, throttle=throttle) for _ in range(3)],
                    ["interactive", "fcp", "dcl", "load", "requests", "bytes", "wallMs"],
                )
                for k, v in res[f"{vp['id']}|{target}|raw"].items():
                    if isinstance(v, dict) and "median" in v:
                        print(f"  4G raw   {vp['id']} {target} {k} median={v['median']}", flush=True)
                res[f"{vp['id']}|{target}|gzip"] = summarize_runs(
                    [measure_cold_once(browser, BASE_URL_GZIP, target, vp, throttle=throttle) for _ in range(3)],
                    ["interactive", "fcp", "dcl", "load", "requests", "bytes", "wallMs"],
                )
                for k, v in res[f"{vp['id']}|{target}|gzip"].items():
                    if isinstance(v, dict) and "median" in v:
                        print(f"  4G gzip  {vp['id']} {target} {k} median={v['median']}", flush=True)
        out["throttle_4g"] = res
    finally:
        browser.close()


def game_prep(page, motion=False):
    settings = json.dumps({"sound": False, "bgm": False, "music": False, "reduceMotion": bool(motion)})
    page.add_init_script(
        "try{localStorage.setItem('lingxu.opened','1');"
        f"localStorage.setItem('lingxu.settings.v1', {json.dumps(settings)});"
        "localStorage.setItem('lingxu.audio.v1', JSON.stringify({muted:true,volume:0}));}catch(e){}"
    )
    page.goto(BASE_URL + "/scenes.html?scene=map", wait_until="load", timeout=30000)
    page.wait_for_function("!!window.__scene", timeout=30000)
    page.wait_for_timeout(900)
    page.evaluate(
        """() => {
          try { const fp=document.getElementById('fate-pick'); if(fp && !fp.hidden){const b=fp.querySelector('[data-fp-skip]'); if(b)b.click(); else fp.hidden=true;} } catch(e){}
          try { const fr=document.getElementById('first-run'); if(fr) fr.hidden=true; document.body.classList.remove('first-run'); } catch(e){}
          try { const ac=document.getElementById('act-card'); if(ac) ac.hidden=true; } catch(e){}
          try { window.__scene && window.__scene.close && window.__scene.close(); } catch(e){}
        }"""
    )
    page.wait_for_timeout(350)


def section_event_switch(pw, out):
    print("[3/5] event-card switch ...", flush=True)
    browser = launch_browser(pw)
    try:
        result = {}
        for vp in VIEWPORTS:
            modes = {"normal": False, "reduceMotion": True}
            result[vp["id"]] = {}
            for mode, motion in modes.items():
                ctx = browser.new_context(viewport={"width": vp["width"], "height": vp["height"]}, device_scale_factor=1)
                page = ctx.new_page()
                errs = []
                page.on("pageerror", lambda e: errs.append(str(e)))
                game_prep(page, motion=motion)
                samples = []
                n_iter = 4 if mode == "normal" else 2
                for i in range(n_iter):
                    taga = f"甲{i}"
                    tagb = f"乙{i}"
                    # sync build cost (includes ink canvas setup on normal)
                    build_ms = page.evaluate(
                        """([a,b]) => {
                          const card = { id: 'g3_card_'+a, kicker: '性能 · 一页', title: '切换测试'+a,
                            body: '性能审计用临时卡：只量渲染与切换耗时，不写存档。',
                            opts: [{ t: '选一', res: '第一选落定。' }, { t: '选二', res: '第二选落定。' }] };
                          const t0 = performance.now();
                          window.__scene.card(card, () => {
                            window.__scene.card({ id: 'g3_card_'+b, kicker: '性能 · 一页', title: '切换测试'+b,
                              body: '性能审计用临时卡：下一张。',
                              opts: [{ t: '继续', res: '落定。' }] });
                          });
                          return +(performance.now() - t0).toFixed(2);
                        }""",
                        [taga, tagb],
                    )
                    page.wait_for_function(
                        "(t) => [...document.querySelectorAll('#panel-root .ev-title')].some(e => e.textContent.includes(t))",
                        arg=taga,
                        timeout=8000,
                    )
                    # wait ink transition & card entered
                    page.wait_for_timeout(850 if not motion else 120)
                    # click option -> result panel render
                    res_ms = page.evaluate(
                        """() => new Promise(resolve => {
                          const t0 = performance.now();
                          let doneAt = null;
                          const check = () => {
                            if (doneAt === null && document.querySelector('#panel-root .lx-card-done')) doneAt = performance.now();
                          };
                          check();
                          const mo = new MutationObserver(check);
                          mo.observe(document.getElementById('panel-root'), { childList: true, subtree: true });
                          const btn = document.querySelector('[data-ev="0"]');
                          if (btn) btn.click();
                          check();
                          setTimeout(() => { mo.disconnect(); resolve(doneAt === null ? null : +(doneAt - t0).toFixed(2)); }, 220);
                        })"""
                    )
                    page.wait_for_timeout(120)
                    # click continue -> next card DOM / ink end
                    nxt = page.evaluate(
                        """(tag) => new Promise(resolve => {
                          const t0 = performance.now();
                          let cardAt = null, inkOffAt = null, inkWasOn = false;
                          const hasNext = () => [...document.querySelectorAll('#panel-root .ev-title')].some(e => e.textContent.includes(tag));
                          const inkOn = () => { const el = document.getElementById('ink-wash'); return !!(el && el.classList.contains('on')); };
                          const tick = () => {
                            if (cardAt === null && hasNext()) cardAt = performance.now();
                            if (inkOn()) inkWasOn = true;
                            if (cardAt !== null && inkOffAt === null && !inkOn()) inkOffAt = performance.now();
                            if (performance.now() - t0 < 2200) requestAnimationFrame(tick);
                            else resolve({
                              nextCardMs: cardAt === null ? null : +(cardAt - t0).toFixed(1),
                              inkEndMs: inkOffAt === null ? null : +(inkOffAt - t0).toFixed(1),
                              inkSeen: inkWasOn,
                            });
                          };
                          const mo = new MutationObserver(() => { if (cardAt === null && hasNext()) cardAt = performance.now(); });
                          mo.observe(document.getElementById('panel-root'), { childList: true, subtree: true });
                          const btn = document.getElementById('ev-next');
                          if (btn) btn.click();
                          tick();
                        })""",
                        tagb,
                    )
                    samples.append({"buildSyncMs": build_ms, "resultRenderMs": res_ms, **nxt})
                    page.evaluate("() => { try { window.__scene.close(); } catch(e){} }")
                    page.wait_for_timeout(250)
                result[vp["id"]][mode] = {"runs": len(samples), "samples": samples, "errors": errs[:5],
                                          "medians": {k: med([s.get(k) for s in samples]) for k in
                                                      ["buildSyncMs", "resultRenderMs", "nextCardMs", "inkEndMs"]}}
                m = result[vp["id"]][mode]["medians"]
                print(f"  {vp['id']} {mode}: build={m['buildSyncMs']}ms result={m['resultRenderMs']}ms nextCard={m['nextCardMs']}ms inkEnd={m['inkEndMs']}ms", flush=True)
                ctx.close()
        out["event_switch"] = result
    finally:
        browser.close()


FPS_JS = """(duration) => new Promise(resolve => {
  const deltas = [];
  let frames = 0, last = 0, t0 = 0;
  const step = (t) => {
    if (!t0) { t0 = t; last = t; requestAnimationFrame(step); return; }
    deltas.push(t - last); last = t; frames++;
    if (t - t0 < duration) { requestAnimationFrame(step); return; }
    const use = deltas.slice(2).sort((a,b) => a-b);
    const sec = (t - t0) / 1000;
    const p99 = use.length ? use[Math.min(use.length - 1, Math.floor(use.length * 0.99))] : null;
    resolve({ fps: +(frames / sec).toFixed(2), frames, sec: +sec.toFixed(2), p99Ms: p99 === null ? null : +p99.toFixed(1) });
  };
  requestAnimationFrame(step);
})"""


def section_fps(pw, out):
    print("[4/5] FPS (SwiftShader) ...", flush=True)
    browser = launch_browser(pw)
    try:
        result = {}
        # 2D event card
        for vp in VIEWPORTS:
            ctx = browser.new_context(viewport={"width": vp["width"], "height": vp["height"]}, device_scale_factor=1)
            page = ctx.new_page()
            game_prep(page)
            page.evaluate(
                """() => window.__scene.card({ id:'g3_fps_card', debug:true, kicker:'性能 · 帧率', title:'事件卡帧率',
                    body:'2D 事件卡帧率采样。', opts:[{t:'继续',res:'好。'}] })"""
            )
            page.wait_for_selector("#panel-root .ev-panel", timeout=8000)
            page.wait_for_timeout(400)
            fps = page.evaluate(FPS_JS, 5000)
            result[vp["id"]] = {"eventCard2d": fps}
            print(f"  2D eventCard {vp['id']}: {fps}", flush=True)
            ctx.close()
        # 3D yujian
        for vp in [VIEWPORTS[0], VIEWPORTS[2]]:
            ctx = browser.new_context(viewport={"width": vp["width"], "height": vp["height"]}, device_scale_factor=1)
            page = ctx.new_page()
            page.goto(BASE_URL + "/yujian.html", wait_until="load", timeout=30000)
            page.wait_for_function("!!(window.__yujian && window.__yujian.loadMs > 0)", timeout=30000)
            page.wait_for_timeout(1000)
            info = page.evaluate(
                """() => {
                  const c = document.querySelector('canvas');
                  const gl = c && (c.getContext('webgl2') || c.getContext('webgl'));
                  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
                  const r = window.__yujian?._renderer;
                  return {
                    canvas: c ? c.width + 'x' + c.height : null,
                    gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown',
                    fpsHud: window.__yujian?.fps ?? null,
                    renderInfo: r ? { calls: r.info.render.calls, triangles: r.info.render.triangles } : null,
                  };
                }"""
            )
            fps = page.evaluate(FPS_JS, 5000)
            result[vp["id"]]["yujian3d"] = {**fps, **info}
            print(f"  3D yujian {vp['id']}: {fps} info={info}", flush=True)
            ctx.close()
        # 3D shijing at 1440 only
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=1)
        page = ctx.new_page()
        page.goto(BASE_URL + "/shijing.html", wait_until="load", timeout=30000)
        page.wait_for_function("!!(window.__shijing && window.__shijing.state && window.__shijing.state().webgl)", timeout=30000)
        page.wait_for_timeout(1200)
        info = page.evaluate(
            """() => {
              const c = document.querySelector('canvas');
              const gl = c && (c.getContext('webgl2') || c.getContext('webgl'));
              const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
              return { canvas: c ? c.width + 'x' + c.height : null,
                       gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown' };
            }"""
        )
        fps = page.evaluate(FPS_JS, 5000)
        result["1440x900"]["shijing3d"] = {**fps, **info}
        print(f"  3D shijing 1440x900: {fps} info={info}", flush=True)
        ctx.close()
        out["fps"] = result
    finally:
        browser.close()


def proc_mem(profile_dir):
    pids = []
    for name in os.listdir("/proc"):
        if not name.isdigit():
            continue
        try:
            cmd = Path(f"/proc/{name}/cmdline").read_bytes().decode("utf-8", "ignore")
        except Exception:
            continue
        if profile_dir in cmd and "chrome" in cmd:
            pids.append(int(name))
    rss_kb = 0
    pss_kb = 0
    detail = []
    for pid in pids:
        r_kb = None
        p_kb = None
        try:
            for line in Path(f"/proc/{pid}/smaps_rollup").read_text().splitlines():
                if line.startswith("Rss:"):
                    r_kb = int(line.split()[1])
                elif line.startswith("Pss:"):
                    p_kb = int(line.split()[1])
        except Exception:
            try:
                for line in Path(f"/proc/{pid}/status").read_text().splitlines():
                    if line.startswith("VmRSS:"):
                        r_kb = int(line.split()[1])
            except Exception:
                pass
        if r_kb:
            rss_kb += r_kb
        if p_kb:
            pss_kb += p_kb
        detail.append({"pid": pid, "rss_mb": round((r_kb or 0) / 1024, 1), "pss_mb": round((p_kb or 0) / 1024, 1)})
    return {"procs": len(pids), "rssMb": round(rss_kb / 1024, 1), "pssMb": round(pss_kb / 1024, 1), "detail": detail}


def section_memory(pw, out):
    print("[5/5] desktop memory (RSS/PSS + JS heap) ...", flush=True)
    result = {}
    for vp in VIEWPORTS:
        profile_dir = tempfile.mkdtemp(prefix=f"lx-g3-mem-{vp['id']}-")
        ctx = None
        try:
            ctx = pw.chromium.launch_persistent_context(
                profile_dir,
                executable_path=CHROME,
                headless=True,
                viewport={"width": vp["width"], "height": vp["height"]},
                args=[
                    "--no-sandbox",
                    "--disable-dev-shm-usage",
                    "--enable-unsafe-swiftshader",
                    "--disable-gpu",
                    "--enable-precise-memory-info",
                    "--hide-scrollbars",
                    "--no-first-run",
                    "--no-default-browser-check",
                ],
            )
            page = ctx.new_page()
            cdp = ctx.new_cdp_session(page)
            cdp.send("Performance.enable")
            cdp.send("Runtime.enable")
            sample = {}

            def snap(label):
                page.wait_for_timeout(600)
                try:
                    cdp.send("HeapProfiler.collectGarbage")
                    cdp.send("HeapProfiler.collectGarbage")
                except Exception:
                    pass
                page.wait_for_timeout(150)
                heap = None
                try:
                    r = cdp.send("Runtime.getHeapUsage")
                    heap = r.get("usedSize")
                except Exception:
                    heap = page.evaluate("performance.memory ? performance.memory.usedJSHeapSize : null")
                pm = proc_mem(profile_dir)
                sample[label] = {
                    "rssMb": pm["rssMb"],
                    "pssMb": pm["pssMb"],
                    "procs": pm["procs"],
                    "jsHeapBytes": heap,
                    "jsHeapMb": round(heap / 1048576, 2) if heap else None,
                    "perfMemoryUsed": page.evaluate("performance.memory ? performance.memory.usedJSHeapSize : null"),
                }
                print(f"  mem {vp['id']} {label}: rss={pm['rssMb']}MB pss={pm['pssMb']}MB procs={pm['procs']} heap={sample[label]['jsHeapMb']}MB", flush=True)

            page.goto(BASE_URL + "/", wait_until="load", timeout=30000)
            page.wait_for_function("!!document.getElementById('menu-new')", timeout=20000)
            snap("title")
            page.goto(BASE_URL + "/scenes.html?scene=map", wait_until="load", timeout=30000)
            page.wait_for_function("!!window.__scene", timeout=30000)
            page.evaluate("() => { try { localStorage.setItem('lingxu.opened','1'); } catch(e){}; try{window.__scene.close();}catch(e){} }")
            snap("scenes_map")
            page.goto(BASE_URL + "/yujian.html", wait_until="load", timeout=30000)
            page.wait_for_function("!!(window.__yujian && window.__yujian.loadMs > 0)", timeout=30000)
            snap("yujian")
            page.goto(BASE_URL + "/shijing.html", wait_until="load", timeout=30000)
            page.wait_for_function("!!window.__shijing", timeout=30000)
            page.wait_for_timeout(500)
            snap("shijing")
            result[vp["id"]] = sample
        finally:
            try:
                if ctx:
                    ctx.close()
            except Exception:
                pass
            try:
                shutil.rmtree(profile_dir, ignore_errors=True)
            except Exception:
                pass
    out["memory"] = result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=str(ROOT / "docs/review/w7/G3/raw/perf-g3.json"))
    ap.add_argument("--sections", default="cold,throttle,event,fps,memory")
    args = ap.parse_args()
    global BASE_URL, BASE_URL_GZIP
    srv, BASE_URL = start_server()
    srv_gz, BASE_URL_GZIP = start_server()
    srv_gz.gzip_mode = True
    out = {
        "generatedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"),
        "base": BASE_URL,
        "browser": CHROME,
        "method": "Playwright Chromium + local dist static server (no-store, cache disabled, fresh context per run); ready time via performance.now() injected at document start",
        "viewports": [v["id"] for v in VIEWPORTS],
    }
    sections = [s.strip() for s in args.sections.split(",") if s.strip()]
    try:
        with sync_playwright() as pw:
            if "cold" in sections:
                section_cold(pw, BASE_URL, out)
            if "throttle" in sections:
                section_throttle(pw, BASE_URL, out)
            if "event" in sections:
                section_event_switch(pw, out)
            if "fps" in sections:
                section_fps(pw, out)
            if "memory" in sections:
                section_memory(pw, out)
    finally:
        srv.shutdown()
        srv_gz.shutdown()
    Path(args.out).parent.mkdir(parents=True, exist_ok=True)
    Path(args.out).write_text(json.dumps(out, ensure_ascii=False, indent=2))
    print("written", args.out)


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
"""W7-F3 landing page 2.0 verification.

Serves docs/store/ over local HTTP, drives headless Chromium (Playwright),
captures 1440/390/1920 evidence, checks layout, assets, video, disclosure
copy, R-18-08 numbers and legacy-number hygiene. Writes JSON + SHA256SUMS.
"""
import functools
import hashlib
import http.server
import json
import re
import socketserver
import subprocess
import threading
from datetime import datetime, timedelta, timezone
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
STORE = ROOT / "docs/store"
EVID = ROOT / "docs/review/w7/F3"
EVID.mkdir(parents=True, exist_ok=True)
CHROME = "/opt/google/chrome/chrome"

LEGACY = [
    ("event_legacy", "68" + "7"),
    ("chars_legacy", "324" + "," + "488"),
    ("event_legacy_prev", "63" + "7"),
    ("chars_legacy_prev", "261" + "," + "185"),
]

REQUIRED = [
    "717", "265", "44", "42 + 46", "244", "190", "322,508",
    "117", "64", "59", "79", "74", "280 世", "11/12", "12/12",
    "88 条 BLOCKED", "0/5", "130 条 CLEAR", "247 条 BLOCKED",
    "预生成", "运行时不调用任何 AI 模型", "不含真人配音", "不涉及对在世艺术家",
]

REQUIRED_SECTIONS = {
    "hero_video": "video#hero-video source[src*='landing-loop-1080p.mp4']",
    "pillars": ".pillar",
    "gallery": ".gallery-grid .shot",
    "steps": ".step",
    "faq": "details.faq",
    "ai_disclosure_footer": "#disclosure .foot-col ul li",
}


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_ai_disclosure() -> list[str]:
    text = (ROOT / "src/legal-config.js").read_text(encoding="utf-8")
    m = re.search(r"aiDisclosure:\s*\[(.*?)\]", text, re.S)
    if not m:
        return []
    return re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(1))


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=str(STORE))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd, port


def run_viewport(browser, url: str, w: int, h: int, name: str, full: bool = True):
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
    page = ctx.new_page()
    console_errors, page_errors, failed = [], [], []
    requests = []
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.on("requestfailed", lambda r: failed.append({"url": r.url, "error": r.failure}))
    page.on("request", lambda r: requests.append(r.url))
    page.goto(url, wait_until="load")
    page.wait_for_timeout(1200)
    # Scroll through page to trigger lazy images / video poster
    height = page.evaluate("document.documentElement.scrollHeight")
    y = 0
    while y < height:
        page.evaluate("y => window.scrollTo(0, y)", y)
        page.wait_for_timeout(120)
        y += max(h // 2, 300)
        height = page.evaluate("document.documentElement.scrollHeight")
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(500)

    metrics = page.evaluate("""() => {
      const imgs = [...document.images].map(i => ({
        src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0,
        w: i.naturalWidth, h: i.naturalHeight
      }));
      const over = [...document.querySelectorAll('body *')].filter(el => {
        if (el.classList.contains('skip')) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && (r.right > window.innerWidth + 1 || r.left < -1);
      }).slice(0, 8).map(el => ({tag: el.tagName, cls: el.className, right: Math.round(el.getBoundingClientRect().right)}));
      const v = document.getElementById('hero-video');
      const btn = document.getElementById('motion-toggle');
      return {
        viewport: {w: window.innerWidth, h: window.innerHeight},
        scrollWidth: document.documentElement.scrollWidth,
        scrollHeight: document.documentElement.scrollHeight,
        overflowElements: over,
        images: imgs,
        brokenImages: imgs.filter(i => !i.ok),
        galleryCount: document.querySelectorAll('.gallery-grid .shot').length,
        galleryImages: [...document.querySelectorAll('.gallery-grid img')].map(i => i.getAttribute('src')),
        pillarCount: document.querySelectorAll('.pillar').length,
        stepCount: document.querySelectorAll('.step').length,
        faqCount: document.querySelectorAll('details.faq').length,
        faqSummaries: [...document.querySelectorAll('details.faq summary')].map(s => s.textContent.trim()),
        video: v ? {
          duration: v.duration, paused: v.paused, muted: v.muted, loop: v.loop,
          playsinline: v.playsInline, readyState: v.readyState,
          poster: v.getAttribute('poster'), src: v.querySelector('source')?.getAttribute('src'),
          display: getComputedStyle(v).display
        } : null,
        motionButton: btn ? {text: btn.textContent.trim(), pressed: btn.getAttribute('aria-pressed')} : null,
        fallbackDisplay: getComputedStyle(document.querySelector('.hero-fallback')).display,
        playHref: document.querySelector('#play a.btn-primary')?.href,
        rootLink: document.querySelector('#play a[href="/"]')?.getAttribute('href'),
        text: document.body.textContent
      };
    }""")

    # Reduce-motion behavior evidence
    if name == "1440":
        rm_ctx = browser.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
        rm_page = rm_ctx.new_page()
        rm_page.goto(url, wait_until="load")
        rm_page.wait_for_timeout(500)
        rm = rm_page.evaluate("""() => {
          const v = document.getElementById('hero-video');
          const f = document.querySelector('.hero-fallback');
          const b = document.getElementById('motion-toggle');
          return {videoDisplay: getComputedStyle(v).display, videoPaused: v.paused,
                  fallbackDisplay: getComputedStyle(f).display,
                  buttonDisplay: b ? getComputedStyle(b).display : null};
        }""")
        rm_ctx.close()
        metrics["reducedMotion"] = rm
        # motion toggle
        page.click("#motion-toggle")
        page.wait_for_timeout(250)
        paused_after = page.evaluate("document.getElementById('hero-video').paused")
        page.click("#motion-toggle")
        page.wait_for_timeout(250)
        resumed_after = page.evaluate("document.getElementById('hero-video').paused")
        metrics["motionToggle"] = {"pausedAfterFirstClick": paused_after, "pausedAfterSecondClick": resumed_after}
        # open FAQ for screenshot
        page.evaluate("document.querySelectorAll('details.faq').forEach(d => d.open = true)")
        page.wait_for_timeout(200)
        page.locator("#faq").scroll_into_view_if_needed()
        page.wait_for_timeout(300)
        page.screenshot(path=str(EVID / "faq-open-1440.png"))
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(200)

    # deterministic hero frame (key art title frame at 0.8s of the loop)
    page.evaluate("""() => {
      const v = document.getElementById('hero-video');
      if (v) { v.pause(); try { v.currentTime = 0.8; } catch (e) {} }
    }""")
    page.wait_for_timeout(350)
    if full:
        page.screenshot(path=str(EVID / f"landing-{w}.png"), full_page=True)
    if name == "1920":
        page.screenshot(path=str(EVID / "hero-1920x1080.png"))

    # Normalize text for checks
    text = metrics.pop("text")
    normalized = re.sub(r"\s+", " ", text)
    old_hits = {}
    for key, token in LEGACY:
        if key.startswith("event"):
            pat = re.compile(r"(?<![0-9A-Za-z])" + re.escape(token) + r"(?![0-9A-Za-z])")
            old_hits[key] = len(pat.findall(text))
        else:
            old_hits[key] = text.count(token)

    missing = [t for t in REQUIRED if t not in normalized]
    ai_lines = load_ai_disclosure()
    ai_missing = [line for line in ai_lines if line not in normalized]

    local_prefix = url.rsplit("/", 1)[0]
    external_requests = [u for u in requests if not (u.startswith(local_prefix) or u.startswith("data:") or u.startswith("blob:"))]

    checks = {
        "scrollWidth_le_viewport": metrics["scrollWidth"] <= metrics["viewport"]["w"],
        "no_overflow_elements": len(metrics["overflowElements"]) == 0,
        "all_images_loaded": len(metrics["brokenImages"]) == 0,
        "gallery_count_8": metrics["galleryCount"] == 8,
        "pillars_count_3": metrics["pillarCount"] == 3,
        "steps_count_3": metrics["stepCount"] == 3,
        "faq_count_6": metrics["faqCount"] == 6,
        "faq_topics": all(any(k in s for s in metrics["faqSummaries"]) for k in ["时长", "结局", "AI", "授权", "配置"]),
        "video_duration_15_20": metrics["video"] and 15 <= (metrics["video"]["duration"] or 0) <= 20,
        "video_muted_loop_playsinline": bool(metrics["video"] and metrics["video"]["muted"] and metrics["video"]["loop"] and metrics["video"]["playsinline"]),
        "no_console_errors": len(console_errors) == 0,
        "no_page_errors": len(page_errors) == 0,
        "no_failed_requests": len(failed) == 0,
        "no_external_requests": len(external_requests) == 0,
        "required_copy_present": len(missing) == 0,
        "ai_disclosure_matches_legal_config": len(ai_lines) > 0 and len(ai_missing) == 0,
        "no_legacy_numbers": sum(old_hits.values()) == 0,
        "play_cta_live_url": (metrics["playHref"] or "").startswith("https://xiuxian1-a10.pages.dev/"),
        "root_route_link": metrics["rootLink"] == "/",
    }
    if name == "1440":
        checks["reduced_motion_shows_fallback"] = (
            metrics["reducedMotion"]["videoDisplay"] == "none"
            and metrics["reducedMotion"]["fallbackDisplay"] == "block"
            and metrics["reducedMotion"]["videoPaused"] is True
        )
        checks["motion_toggle_works"] = (
            metrics["motionToggle"]["pausedAfterFirstClick"] is True
            and metrics["motionToggle"]["pausedAfterSecondClick"] is False
        )

    result = {
        "name": name,
        "checks": checks,
        "console_errors": console_errors,
        "page_errors": page_errors,
        "failed_requests": failed,
        "external_requests": external_requests,
        "missing_copy": missing,
        "ai_disclosure_missing": ai_missing,
        "legacy_hits": old_hits,
        "metrics": metrics,
    }
    ctx.close()
    return result


def main() -> int:
    httpd, port = start_server()
    url = f"http://127.0.0.1:{port}/landing.html"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=CHROME,
                args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"],
            )
            results = []
            results.append(run_viewport(browser, url, 1440, 900, "1440"))
            results.append(run_viewport(browser, url, 390, 844, "390"))
            results.append(run_viewport(browser, url, 1920, 1080, "1920", full=False))
            browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    ffprobe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration,size:stream=codec_name,codec_type,width,height",
         "-of", "json", str(STORE / "media/landing-loop-1080p.mp4")],
        capture_output=True, text=True,
    )
    video_meta = json.loads(ffprobe.stdout or "{}")

    all_checks = {}
    for r in results:
        for k, v in r["checks"].items():
            all_checks[f"{r['name']}.{k}"] = v
    video_streams = video_meta.get("streams", [])
    video_audio_free = not any(s.get("codec_type") == "audio" for s in video_streams)
    all_checks["video.no_audio_stream"] = video_audio_free
    all_checks["video.duration_15_20"] = 15 <= float(video_meta.get("format", {}).get("duration", 0)) <= 20
    passed = sum(1 for v in all_checks.values() if v)
    failed = [k for k, v in all_checks.items() if not v]

    evid_files = []
    for fn in ["landing-1440.png", "landing-390.png", "hero-1920x1080.png", "faq-open-1440.png", "m-hero.png", "m-faq.png"]:
        p = EVID / fn
        evid_files.append({"file": fn, "bytes": p.stat().st_size if p.exists() else None, "sha256": sha256(p) if p.exists() else None})

    report = {
        "task": "W7-F3",
        "title": "落地页 2.0 验证",
        "baseline": "lingxu/integration@d769fbb",
        "generated_at": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
        "page": "docs/store/landing.html",
        "served_url": url,
        "video": {
            "file": "docs/store/media/landing-loop-1080p.mp4",
            "bytes": (STORE / "media/landing-loop-1080p.mp4").stat().st_size,
            "sha256": sha256(STORE / "media/landing-loop-1080p.mp4"),
            "ffprobe": video_meta,
        },
        "viewports": results,
        "evidence_files": evid_files,
        "summary": {"passed": passed, "total": len(all_checks), "failed": failed},
    }
    (EVID / "validation.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")

    # refresh legacy docs/store/evidence copies
    se = STORE / "evidence"
    se.mkdir(exist_ok=True)
    for src, dst in [(EVID / "landing-1440.png", se / "landing-1440.png"), (EVID / "landing-390.png", se / "landing-390.png"), (EVID / "validation.json", se / "validation.json")]:
        if src.exists():
            dst.write_bytes(src.read_bytes())

    # SHA256SUMS for evidence dir
    lines = []
    for p in sorted(EVID.rglob("*")):
        if p.is_file() and p.name != "SHA256SUMS.txt":
            lines.append(f"{sha256(p)}  {p.relative_to(EVID)}")
    (EVID / "SHA256SUMS.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

    print(f"W7-F3 verify: {'PASS' if not failed else 'FAIL'} {passed}/{len(all_checks)}")
    for k in failed:
        print("FAIL:", k)
    print("evidence:", EVID)
    return 0 if not failed else 1


if __name__ == "__main__":
    raise SystemExit(main())

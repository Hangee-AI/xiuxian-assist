#!/usr/bin/env python3
"""W7-B3 实机显示截图（1440 / 390 两档，覆盖 12 人 + 阿蘅 4 表情）

用法（需先启动 vite dev server）：
  npx vite --host 127.0.0.1 --port 5174 --strictPort
  python3 deliver/W7-B3/capture_w7_b3_screens.py --base http://127.0.0.1:5174/.tmp-b3-dev.html

脚本会：
  1) 若根目录没有 .tmp-b3-dev.html，则从 scenes.html 复制并把 ./scenes.js 指到 /src/scenes.js
     （只用于本地 dev 截图；结束后删除该临时文件，不进仓库）。
  2) 用 Playwright 浏览器在 1440×900 / 390×844 打开游戏，写入测试存档（阿蘅 + 12 人已结识），
     逐张打开「人物面板」或「事件卡 · 名场面」并截图。
  3) 写出 docs/review/w7/B3/screens.json，记录每张截图的图片 src / naturalWidth / 无「立绘暂缺」。
"""
from __future__ import annotations

import argparse
import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REVIEW = ROOT / "docs/review/w7/B3"
TMP_HTML = ROOT / ".tmp-b3-dev.html"

# 11 人走人物面板（阿蘅走事件卡/名场面 + 命簿表情切换）
PEOPLE = [
    ("shen", "shen"), ("qingwu", "qingwu"), ("baitang", "baitang"), ("xiao", "xiaoman"),
    ("peiqi", "peiqi"), ("zhouyan", "zhouyan"), ("zhao", "zhaoyu"), ("jiangyi", "jiangyi"),
    ("swordmaid", "swordmaid"), ("lib_clerk", "lib_clerk"), ("zongzhu", "zongzhu"),
]
AHENG_EVENTS = [
    ("aheng", "aheng.png", "阿蘅 · 基础", "她站在山门石阶下，袖口还沾着昨夜的墨。"),
    ("aheng-jing", "aheng-jing.png", "阿蘅 · 静", "风从剑冢那头过来，她没有回头。"),
    ("aheng-xiao", "aheng-xiao.png", "阿蘅 · 笑", "你说了句不算好笑的玩笑，她却真的笑了一下。"),
    ("aheng-shang", "aheng-shang.png", "阿蘅 · 伤", "她把那半截旧剑穗攥紧，指节发白。"),
    ("aheng-jue", "aheng-jue.png", "阿蘅 · 决", "石阶尽头灯火未熄，她抬脚往上走。"),
]


def ensure_dev_html() -> None:
    if TMP_HTML.exists():
        return
    s = (ROOT / "scenes.html").read_text(encoding="utf-8")
    s2 = re.sub(r'<script type="module" src="\./scenes\.js[^"]*"></script>',
                '<script type="module" src="/src/scenes.js"></script>', s, count=1)
    TMP_HTML.write_text(s2, encoding="utf-8")


def setup_page(page, url: str) -> None:
    page.goto(url, wait_until="networkidle", timeout=90000)
    page.wait_for_timeout(900)
    # 新档命格弹窗（若出现直接选默认）
    for name in ("就定这个命格", "先不选，按常人走"):
        try:
            page.get_by_role("button", name=name).click(timeout=900)
            break
        except Exception:
            pass
    page.wait_for_timeout(250)
    page.mouse.click(120, 120)
    page.wait_for_timeout(450)
    page.evaluate("""() => {
      const st = window.__scene.state();
      const l = st.life;
      l.name = '阿蘅';
      l.gender = 'f';
      l.met = l.met || {};
      l.seen = l.seen || {};
      const ids = ['shen','qingwu','baitang','xiao','peiqi','zhouyan','zhao','jiangyi','swordmaid','lib_clerk','zongzhu'];
      for (const id of ids) {
        l.met[id] = 1;
        l.seen[id] = 1;
        l.people = l.people || {};
        l.people[id] = Object.assign({favor: 46, gifts: 0, met: true, joinYear: -1}, l.people[id] || {});
      }
      l.rival = Object.assign({id: 'zhouyan', name: '周砚', met: 1, age: 20, power: 22, bond: 12}, l.rival || {});
      l.seen['zhouyan'] = 1;
      localStorage.setItem('lingxu.save.v1', JSON.stringify(st));
      localStorage.setItem('lingxu.guide.v2', JSON.stringify({v:2, skipped:true, done:true, seen:true, step:'done', at:Date.now()}));
      localStorage.setItem('lingxu.opened', '1');
    }""")
    page.reload(wait_until="networkidle", timeout=90000)
    page.wait_for_timeout(700)
    page.evaluate("""() => {
      document.getElementById('fate-pick')?.setAttribute('hidden', '');
      document.querySelectorAll('.hour-tip,.toast,#toast,.guide-tip,#hour-guide,.hg-card').forEach((x) => x.remove());
    }""")


def clean_overlays(page) -> None:
    page.evaluate("""() => {
      document.querySelectorAll('.hour-tip,.toast,#toast,.guide-tip,#hour-guide,.hg-card').forEach((x) => x.remove());
      const p = document.getElementById('panel-root');
      if (p) p.style.backdropFilter = 'none';
    }""")


def wait_img(page, selector: str = "#panel-root img") -> dict:
    page.wait_for_function(
        """(sel) => { const i = document.querySelector(sel); return !!(i && i.complete && i.naturalWidth > 0); }""",
        arg=selector, timeout=15000,
    )
    return page.evaluate(
        """(sel) => {
          const i = document.querySelector(sel);
          const root = document.getElementById('panel-root') || document.body;
          const r = i.getBoundingClientRect();
          return {
            src: i.currentSrc || i.src,
            naturalWidth: i.naturalWidth,
            naturalHeight: i.naturalHeight,
            displayWidth: Math.round(r.width * 10) / 10,
            displayHeight: Math.round(r.height * 10) / 10,
            className: i.className,
            placeholder: /立绘暂缺/.test(root.innerText || ''),
          };
        }""",
        selector,
    )


def shot(page, out_dir: Path, name: str, meta: dict, records: list) -> None:
    out = out_dir / f"{name}.png"
    page.screenshot(path=str(out), full_page=False)
    rec = {"name": name, "path": str(out.relative_to(ROOT)), **meta}
    records.append(rec)
    print(f"shot {out.relative_to(ROOT)}  src={meta.get('src','')}")


def capture_viewport(browser, url: str, width: int, height: int, records: list) -> None:
    vp = str(width)
    out_dir = REVIEW / "screens" / vp
    out_dir.mkdir(parents=True, exist_ok=True)
    ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1)
    page = ctx.new_page()
    setup_page(page, url)

    # 11 人：人物面板
    for pid, asset_key in PEOPLE:
        page.evaluate("(pid) => window.__scene.open('person', pid)", pid)
        page.wait_for_timeout(450)
        clean_overlays(page)
        info = wait_img(page)
        assert info["src"].endswith(f"/assets/npc/w7/{asset_key}.png"), info
        assert not info["placeholder"], info
        shot(page, out_dir, f"person-{asset_key}", {"viewport": [width, height], "surface": "person-panel", "character": asset_key, **info}, records)

    # 阿蘅基础立绘 + 四表情：事件卡（名场面复用）
    for key, art, title, body in AHENG_EVENTS:
        page.evaluate("() => window.__scene.close()")
        page.wait_for_timeout(120)
        page.evaluate(
            """({art, title, body}) => {
              window.__scene.card({
                debug: true, art, who: '阿蘅', kicker: '名场面 · 阿蘅',
                title, body,
                opts: [{t: '收起', fx: () => window.__scene.close()}],
              });
            }""",
            {"art": art, "title": title, "body": body},
        )
        page.wait_for_timeout(450)
        clean_overlays(page)
        info = wait_img(page, "#panel-root img")
        assert "/assets/npc/w7/" in info["src"], info
        assert not info["placeholder"], info
        shot(page, out_dir, f"eventcard-{key}", {"viewport": [width, height], "surface": "event-card", "character": "aheng", "asset": key, **info}, records)

    # 命簿：阿蘅头像 + 4 表情切换条（默认静）
    page.evaluate("() => window.__scene.close()")
    page.wait_for_timeout(120)
    page.evaluate("() => window.__scene.open('bio')")
    page.wait_for_timeout(500)
    clean_overlays(page)
    info = wait_img(page, ".bh-avatar img")
    assert "/assets/npc/w7/" in info["src"], info
    page.screenshot(path=str(out_dir / "bio-aheng.png"))
    records.append({"name": "bio-aheng", "path": str((out_dir / "bio-aheng.png").relative_to(ROOT)),
                    "viewport": [width, height], "surface": "bio-panel", "character": "aheng", **info})
    print("shot", (out_dir / "bio-aheng.png").relative_to(ROOT))

    # 点击表情切换按钮，确认四表情都可在实机切换
    for expr, key in (("xiao", "aheng-xiao"), ("shang", "aheng-shang"), ("jue", "aheng-jue"), ("jing", "aheng-jing")):
        page.click(f'[data-hero-expr="{expr}"]')
        page.wait_for_timeout(260)
        cur = wait_img(page, ".bh-avatar img")
        assert cur["src"].endswith(f"/assets/npc/w7/{key}.png"), cur
    print(f"expression switch ok @ {width}")

    # 周砚事件卡：验证 b_01.png 共用 art 时按 who 区分，不误用沈三
    page.evaluate("() => window.__scene.close()")
    page.wait_for_timeout(120)
    page.evaluate("""() => {
      window.__scene.card({
        debug: true, art: 'b_01.png', who: '周砚', kicker: '人物 · 周砚',
        title: '剑冢', body: '他握剑的手很稳，像早就等在那里。',
        opts: [{t: '收起', fx: () => window.__scene.close()}],
      });
    }""")
    page.wait_for_timeout(450)
    clean_overlays(page)
    info = wait_img(page, "#panel-root img")
    assert info["src"].endswith("/assets/npc/w7/zhouyan.png"), info
    assert not info["placeholder"], info
    shot(page, out_dir, "eventcard-zhouyan", {"viewport": [width, height], "surface": "event-card", "character": "zhouyan", **info}, records)

    # 人物栏总览：收起面板，展开左栏，展示缩略头像与 12 人名单（1440 可见；390 若折叠则保留页面状态）
    page.evaluate("() => window.__scene.close()")
    page.wait_for_timeout(180)
    page.evaluate("() => { document.body.classList.remove('rail-closed'); document.querySelectorAll('.hour-tip,.toast,#toast').forEach(x=>x.remove()); }")
    page.wait_for_timeout(500)
    clean_overlays(page)
    page.screenshot(path=str(out_dir / "people-overview.png"))
    records.append({"name": "people-overview", "path": str((out_dir / "people-overview.png").relative_to(ROOT)),
                    "viewport": [width, height], "surface": "people-rail"})
    print("shot", (out_dir / "people-overview.png").relative_to(ROOT))

    ctx.close()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="http://127.0.0.1:5174/.tmp-b3-dev.html")
    ap.add_argument("--keep-tmp", action="store_true")
    args = ap.parse_args()
    created_tmp = not TMP_HTML.exists()
    ensure_dev_html()
    from playwright.sync_api import sync_playwright
    records: list[dict] = []
    try:
        with sync_playwright() as p:
            try:
                browser = p.firefox.launch(headless=True)
                browser_name = "firefox"
            except Exception:
                browser = p.chromium.launch(headless=True, args=["--no-sandbox"])
                browser_name = "chromium"
            for w, h in ((1440, 900), (390, 844)):
                capture_viewport(browser, args.base, w, h, records)
            browser.close()
    finally:
        if created_tmp and not args.keep_tmp and TMP_HTML.exists():
            TMP_HTML.unlink()
    out = {
        "task": "W7-B3",
        "browser": browser_name,
        "required_per_viewport": 16,
        "count": len(records),
        "records": records,
    }
    (REVIEW / "screens.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote", (REVIEW / "screens.json").relative_to(ROOT), "records", len(records))


if __name__ == "__main__":
    main()

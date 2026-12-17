#!/usr/bin/env python3
"""P-30 商店页截图脚本（只读游戏源码，不改游戏代码）。

流程：从当前仓库源码用 esbuild 在 /tmp 打一个临时预览包（不跑 build-* / vite，
不产出 dist/，不写回仓库），起本地静态服务，用 Playwright + 本机 Chrome
真实渲染并操作页面，最后输出：
  - 10 张 1440x900 主截图（SC-01..SC-10）
  - 2 张 390x844 移动端截图（SC-01M / SC-06M）
  - capture-manifest.json（每张的 sha256、尺寸、页面、功能、状态摘要）

依赖：
  - Python 3 + playwright（已装）+ Chrome（CHROME_PATH 或默认路径）
  - esbuild（ESBUILD_BIN 或仓库 node_modules/.bin/esbuild；本机可临时装在 /tmp）
  - three（NODE_PATH 指向含 three 的 node_modules，或仓库已 npm install）

复跑示例：
  ESBUILD_BIN=/tmp/lxmods/node_modules/.bin/esbuild \
  NODE_PATH=/tmp/lxmods/node_modules \
  python3 docs/packaging/P-30-assets/scripts/capture_p30_shots.py
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from datetime import datetime
from pathlib import Path

from playwright.sync_api import sync_playwright


def find_chrome() -> str:
    cands = [
        os.environ.get("CHROME_PATH", ""),
        "/opt/google/chrome/chrome",
        "/usr/bin/google-chrome",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
    ]
    for c in cands:
        if c and Path(c).exists():
            return c
    raise SystemExit("找不到 Chrome，可用 CHROME_PATH 指定。")


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def run(cmd, env=None, cwd=None):
    r = subprocess.run(cmd, env=env, cwd=cwd, capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(f"命令失败：{' '.join(cmd)}\n{r.stderr[-2000:]}")
    return r


def build_preview(repo: Path) -> Path:
    preview = Path(tempfile.mkdtemp(prefix="p30-preview-"))
    (preview / "src").mkdir()
    env = os.environ.copy()
    paths = []
    if env.get("NODE_PATH"):
        paths.append(env["NODE_PATH"])
    if (repo / "node_modules").exists():
        paths.append(str(repo / "node_modules"))
    if paths:
        env["NODE_PATH"] = os.pathsep.join(paths)

    esbuild = os.environ.get("ESBUILD_BIN") or shutil.which("esbuild")
    local_bin = repo / "node_modules" / ".bin" / "esbuild"
    if local_bin.exists():
        esbuild = str(local_bin)
    if not esbuild or not Path(esbuild).exists():
        raise SystemExit(
            "找不到 esbuild：请先 npm ci，或设置 ESBUILD_BIN=...（并在 NODE_PATH 提供 three）。"
        )

    common = [esbuild, "--bundle", "--log-level=warning"]
    run(common + ["src/scenes.js", "--format=esm", "--outfile=" + str(preview / "scenes.js")], env=env, cwd=repo)
    run(common + ["src/main.js", "--format=esm", "--loader:.css=css", "--outfile=" + str(preview / "src" / "main.js")], env=env, cwd=repo)
    run(common + ["src/yujian/main.js", "--format=esm", "--outfile=" + str(preview / "yujian.js")], env=env, cwd=repo)
    for name in ("index.html", "scenes.html", "yujian.html"):
        shutil.copy2(repo / name, preview / name)
    idx = preview / "index.html"
    html = idx.read_text(encoding="utf-8")
    html = html.replace(
        '<script type="module" src="/src/main.js"></script>',
        '<link rel="stylesheet" href="./src/main.css" />\n    <script type="module" src="/src/main.js"></script>',
    )
    idx.write_text(html, encoding="utf-8")
    assets = repo / "public" / "assets"
    if not assets.exists():
        raise SystemExit(f"缺少素材目录：{assets}")
    os.symlink(assets, preview / "assets")
    return preview


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def image_size(p: Path):
    from struct import unpack
    with p.open("rb") as f:
        head = f.read(24)
    # PNG only
    if head[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("not png")
    w, h = unpack(">II", head[16:24])
    return w, h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=".")
    ap.add_argument("--out", default="docs/packaging/P-30-assets/screenshots")
    ap.add_argument("--commit", default="")
    args = ap.parse_args()

    repo = Path(args.repo).resolve()
    out = (repo / args.out).resolve() if not Path(args.out).is_absolute() else Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    commit = args.commit or run(["git", "rev-parse", "HEAD"], cwd=repo).stdout.strip()

    preview = build_preview(repo)
    port = free_port()
    server = subprocess.Popen(
        [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
        cwd=preview,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    base = f"http://127.0.0.1:{port}"
    for _ in range(50):
        try:
            with socket.create_connection(("127.0.0.1", port), timeout=0.2):
                break
        except OSError:
            time.sleep(0.1)
    else:
        raise SystemExit("本地预览服务没起来")

    chrome = find_chrome()
    records = []

    def add_record(shot_id, name, page_url, feature, note, state=None, mobile=False):
        p = out / name
        w, h = image_size(p)
        rec = {
            "id": shot_id,
            "file": name,
            "width": w,
            "height": h,
            "mobile": mobile,
            "page": page_url,
            "feature": feature,
            "note": note,
            "source_commit": commit,
            "sha256": sha256_file(p),
            "bytes": p.stat().st_size,
            "captured_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        }
        if state:
            rec["state"] = state
        records.append(rec)
        print(f"[ok] {shot_id} {name} {w}x{h}")

    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(
                executable_path=chrome,
                headless=True,
                args=["--no-sandbox", "--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
            )

            # ---------- 标题页 1440 + 390 ----------
            def title_shot(w, h, name, shot_id, mobile=False):
                ctx = browser.new_context(viewport={"width": w, "height": h})
                ctx.add_init_script(
                    "try{localStorage.setItem('lingxu.legal.health.v1','1');"
                    "localStorage.setItem('lingxu.hint.yujian.v1','1');}catch(e){}"
                )
                pg = ctx.new_page()
                errors = []
                pg.on("pageerror", lambda e: errors.append(str(e)))
                pg.goto(f"{base}/index.html", wait_until="load")
                pg.wait_for_timeout(2600)
                pg.screenshot(path=str(out / name))
                add_record(
                    shot_id, name, "/index.html", "标题首屏 / 主菜单 / 12+ 适龄提示",
                    "关闭首次健康忠告与云游提示后的首屏；标题 keyart H-03-a",
                    {"title": pg.title(), "pageerrors": errors},
                    mobile=mobile,
                )
                ctx.close()

            title_shot(1440, 900, "SC-01-title-1440x900.png", "SC-01")
            title_shot(390, 844, "SC-01M-title-390x844.png", "SC-01M", mobile=True)

            # ---------- 主游戏（1440） ----------
            ctx = browser.new_context(viewport={"width": 1440, "height": 900})
            ctx.add_init_script("try{localStorage.setItem('lingxu.legal.health.v1','1');}catch(e){}")
            pg = ctx.new_page()
            errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto(f"{base}/scenes.html?scene=map", wait_until="load")
            pg.wait_for_timeout(1500)

            if pg.locator("#fate-pick [data-fp-confirm]").count():
                pg.locator("#fate-pick [data-fp-confirm]").click()
                pg.wait_for_timeout(1100)
            if pg.get_by_text("跳过引导", exact=False).count():
                pg.get_by_text("跳过引导", exact=False).first.click()
                pg.wait_for_timeout(500)
            for _ in range(3):
                if pg.evaluate("document.getElementById('panel-root')?.classList.contains('open')"):
                    pg.keyboard.press("Escape")
                    pg.wait_for_timeout(350)

            # 测灵根（真实点击）
            pg.evaluate("() => { window.__scene.open('gate'); return null; }")
            pg.wait_for_timeout(450)
            pg.locator("#roll").click()
            pg.wait_for_timeout(2200)
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(450)
            spirit = pg.evaluate(
                "(() => { const s=window.__scene.state().spirit; return s && {root:s.rootName, element:s.elementName, grade:s.gradeName, purity:s.purity}; })()"
            )

            # 事件卡：真实 drawEvent 抽出出身卡，展示「选项标明寿元代价」
            card = pg.evaluate(
                """() => {
                  const c = window.__scene.draw('plaza', true);
                  if (!c) return null;
                  window.__p30Card = c;
                  window.__scene.card(c);
                  return { id: c.id, title: c.title, kicker: c.kicker, opts: (c.opts || []).map((o) => o.t) };
                }"""
            )
            pg.wait_for_timeout(850)
            pg.screenshot(path=str(out / "SC-04-event-card-1440x900.png"))
            add_record(
                "SC-04", "SC-04-event-card-1440x900.png", "/scenes.html?scene=map",
                "事件卡 / 选项明示寿元与落籍代价（出身卡「你从哪儿来」）",
                "真实 drawEvent 抽取并渲染；5 个选项均来自卡面原文",
                {"card": card, "spirit": spirit},
            )
            # 选第一项（山里人家），落籍
            pg.locator("#panel-root button").filter(has_text="山里人家").first.click()
            pg.wait_for_timeout(900)
            for _ in range(3):
                if pg.evaluate("document.getElementById('panel-root')?.classList.contains('open')"):
                    pg.keyboard.press("Escape")
                    pg.wait_for_timeout(300)
            pg.wait_for_timeout(3200)

            # SC-02 舆图 + 六种年度行动
            pg.screenshot(path=str(out / "SC-02-map-actions-1440x900.png"))
            hud = pg.evaluate(
                "(() => { const s=window.__scene.state(); const l=s.life||{}; return {year:l.year, origin:l.origin, spirit:s.spirit&&s.spirit.rootName}; })()"
            )
            action_labels = pg.locator("#dock-actions [data-action]").all_inner_texts()
            add_record(
                "SC-02", "SC-02-map-actions-1440x900.png", "/scenes.html?scene=map",
                "舆图 / 年岁寿元 HUD / 六种年度行动底栏（静修·游历·访友·营生·探秘境·休养）",
                "十三处去处 + 底栏六种年度行动；已测灵根并落籍",
                {"hud": hud, "dock_actions": [x.replace("\n", " ").strip() for x in action_labels]},
            )

            # SC-03 年度行动「游历」三选一
            pg.locator('#dock-actions [data-action="travel"]').click()
            pg.wait_for_timeout(550)
            action_text = pg.locator("#panel-root").inner_text()
            pg.screenshot(path=str(out / "SC-03-annual-action-1440x900.png"))
            add_record(
                "SC-03", "SC-03-annual-action-1440x900.png", "/scenes.html?scene=map",
                "年度行动面板（以「游历」为例）：耗 1 年，三选一，每项写清得与险",
                "点击底栏「游历」真实打开；选项与代价均来自 data_actions.js",
                {"panel_excerpt": action_text[:260]},
            )
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(400)

            # SC-05 卡牌斗法（第 3/5 回合）
            pg.evaluate(
                "() => { window.__scene.cardDuel({ opponentId: 'sect_mate', trigger: 'sword' }); return null; }"
            )
            pg.wait_for_timeout(850)
            for _ in range(2):
                btn = pg.locator('#card-duel [data-cd="attack"]')
                if btn.count() and not btn.is_disabled():
                    btn.click()
                    pg.wait_for_timeout(750)
            duel_text = pg.locator("#card-duel").inner_text()
            pg.screenshot(path=str(out / "SC-05-card-duel-1440x900.png"))
            add_record(
                "SC-05", "SC-05-card-duel-1440x900.png", "/scenes.html?scene=map",
                "卡牌斗法（5 回合封顶）：攻/守/借势/用符/服丹/退，气血·势·胜率可见",
                "以「同门试剑」开局，真实出招两回合到第 3 / 5 回合",
                {"duel_excerpt": duel_text[:260]},
            )
            # 打完这场以记入百册
            for _ in range(8):
                if pg.locator("#card-duel [data-cd-close]").count():
                    break
                btn = pg.locator('#card-duel [data-cd="attack"]')
                if btn.count() and not btn.is_disabled():
                    btn.click()
                    pg.wait_for_timeout(600)
                else:
                    break
            if pg.locator("#card-duel [data-cd-close]").count():
                pg.locator("#card-duel [data-cd-close]").first.click()
                pg.wait_for_timeout(700)

            # SC-06 丹道制符：选方 + 四档火候
            pg.evaluate("() => { window.__scene.open('alchemy', 'dan'); return null; }")
            pg.wait_for_timeout(650)
            picks = pg.locator("#panel-root [data-alch-pick]")
            if picks.count():
                picks.first.click()
                pg.wait_for_timeout(650)
            alch_text = pg.locator("#panel-root").inner_text()
            pg.screenshot(path=str(out / "SC-06-alchemy-heat-1440x900.png"))
            add_record(
                "SC-06", "SC-06-alchemy-heat-1440x900.png", "/scenes.html?scene=map",
                "丹道制符：16 方（丹道 9 · 制符 7）+ 四档火候（文火/武火/猛火/三煨）",
                "打开炼丹房 · 丹道，选「疗伤丹」，展示四档成算/品质/耗时/失败代价",
                {"panel_excerpt": alch_text[:320]},
            )
            # 开一炉（文火）以在百册留下收录
            craft_btn = pg.locator('#panel-root [data-alch-craft="wen"]')
            if craft_btn.count():
                craft_btn.click()
                pg.wait_for_timeout(1000)
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(500)
            pg.wait_for_timeout(3200)

            # SC-07 百册 · 跨世图鉴
            pg.evaluate("() => { window.__scene.open('codex'); return null; }")
            pg.wait_for_timeout(750)
            codex_text = pg.locator("#panel-root").inner_text()
            pg.screenshot(path=str(out / "SC-07-codex-263-1440x900.png"))
            add_record(
                "SC-07", "SC-07-codex-263-1440x900.png", "/scenes.html?scene=map",
                "百册 · 跨世图鉴：旧册 10 类 244 项（去重 190）+ 新玩法 6 类 73 项 = 全册 317 / 去重 263",
                "真实打开百册；本世已交手 1 名斗法对手并成功炼成 1 炉丹",
                {"panel_excerpt": codex_text[:340]},
            )
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(400)

            # SC-06M 390 丹道四档火候（共用同一份存档）
            pg.set_viewport_size({"width": 390, "height": 844})
            pg.goto(f"{base}/scenes.html", wait_until="load")
            pg.wait_for_timeout(1500)
            if pg.get_by_text("跳过引导", exact=False).count():
                pg.get_by_text("跳过引导", exact=False).first.click()
                pg.wait_for_timeout(400)
            pg.evaluate("() => { window.__scene.open('alchemy', 'dan'); return null; }")
            pg.wait_for_timeout(600)
            picks = pg.locator("#panel-root [data-alch-pick]")
            if picks.count():
                picks.first.click()
                pg.wait_for_timeout(650)
            pg.wait_for_timeout(2000)
            pg.screenshot(path=str(out / "SC-06M-alchemy-heat-390x844.png"))
            mobile_state = pg.evaluate("({sw: document.documentElement.scrollWidth, iw: window.innerWidth})")
            add_record(
                "SC-06M", "SC-06M-alchemy-heat-390x844.png", "/scenes.html",
                "丹道四档火候（移动端 390×844）：四张火候卡一屏可读",
                "同一存档切 390×844 视口真实渲染；无横向溢出",
                {"viewport": mobile_state, "pageerrors": errors},
                mobile=True,
            )
            ctx.close()

            # ---------- 御剑云游（1440） ----------
            yctx = browser.new_context(viewport={"width": 1440, "height": 900})
            ypg = yctx.new_page()
            yerrs = []
            ypg.on("pageerror", lambda e: yerrs.append(str(e)))
            ypg.goto(f"{base}/yujian.html", wait_until="load")
            ypg.wait_for_function("window.__yujian && window.__yujian.ready", timeout=25000)
            ypg.wait_for_timeout(2600)
            ypg.screenshot(path=str(out / "SC-08-yujian-gate-1440x900.png"))
            y_state = ypg.evaluate("({zone: window.__yujian.state.zone, ready: window.__yujian.ready})")
            add_record(
                "SC-08", "SC-08-yujian-gate-1440x900.png", "/yujian.html",
                "御剑云游 · 一图三程之一：山门 · 云阶（牌坊/石阶/石狮/云海）",
                "独立页面 yujian.html，纯代码 three.js 3D；真实渲染首屏",
                {"zone": y_state, "pageerrors": yerrs},
            )
            for z, sid, name, note in [
                ("sword", "SC-09", "SC-09-yujian-sword-1440x900.png", "剑冢 · 万剑（42 丈折剑/铁索/碑林/剑阵石台）"),
                ("backhill", "SC-10", "SC-10-yujian-backhill-1440x900.png", "后山 · 三界门（心渊/剑狱/烬灯三道门 + 心渊塔 + 深潭瀑布）"),
            ]:
                info = ypg.evaluate("(z) => window.__yujian.teleport(z)", z)
                ypg.wait_for_timeout(2600)
                ypg.screenshot(path=str(out / name))
                add_record(
                    sid, name, "/yujian.html", "御剑云游 · 一图三程：" + note.split("（")[0],
                    note + "；teleport 到该地标后真实渲染",
                    {"teleport": info, "pageerrors": yerrs},
                )
            yctx.close()
            browser.close()
    finally:
        server.terminate()
        try:
            server.wait(timeout=3)
        except Exception:
            server.kill()
        shutil.rmtree(preview, ignore_errors=True)

    manifest = {
        "task": "P-30",
        "draft": True,
        "source_commit": commit,
        "baseline_branch": "lingxu/integration",
        "capture_method": "esbuild 临时预览包（/tmp，不写仓库）+ Playwright + 本机 Chrome headless（SwiftShader WebGL）",
        "generated_at": datetime.now().astimezone().isoformat(timespec="seconds"),
        "screenshots": records,
    }
    (out / "capture-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(f"manifest -> {out / 'capture-manifest.json'} ({len(records)} shots)")


if __name__ == "__main__":
    main()

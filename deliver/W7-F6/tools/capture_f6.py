#!/usr/bin/env python3
"""W7-F6 · 5 场景录屏 + 截图（真实 Chromium，1440×900）。

场景：
  01 首卡（标题 → 序章 → 身份 → 出身卡 → 选卡 → 命格 → 去广场）
  02 首账（第 20 年游历 → 首笔因果账「六块灵石」→ 因果面板）
  03 首响（第 35 年到期回响「陈执事把账本翻到那一页」）
  03b 旧事回望（补充证据：旧事回声卡「没说完的那句」）
  04 首破境（第 30 年道行 80 → 破境三选一 → 破境演出 → 出关）
  05 结局（大限/结局页）

说明：02–05 为在真实页面内注入进度状态（year/道行/账目/结局旗标）后，
继续走真实 UI 与真实 life.js 结算；每条录屏 ≤60s。01 为完全从零冷启动。

用法：
    python3 docs/review/w7/F6/tools/capture_f6.py --root /tmp/f6-serve --out docs/review/w7/F6
"""
import argparse, functools, hashlib, http.server, json, shutil, socketserver, subprocess, tempfile, threading, time
from pathlib import Path
from playwright.sync_api import sync_playwright

INJECT = """(cfg) => {
  const s = window.__scene.state();
  const l = s.life;
  Object.assign(l, {
    year: cfg.year, span: cfg.span || 120, origin: 'mountain', gender: '男', name: '青岚',
    realm: cfg.realm || 0, wu: cfg.wu || 0, karma: cfg.karma || 0, lingshi: cfg.lingshi ?? 20,
    run: { key: 'jindan' }, way: 'sword', wayAt: 18, fateSkipped: 1,
    flags: Object.assign({}, l.flags || {}, cfg.flags || {}),
    heartDemonQ: { done: { break: { qid: 'x', optionId: 'a', year: cfg.year }, death: { qid: 'y', optionId: 'a', year: cfg.year } }, skipped: {}, history: [] },
    chronicle: cfg.chronicle || [], ledger: cfg.ledger || [], ledgerDone: {}, ledgerLost: {},
    echoAt: 0, pathEchoAt: 0, echoTopics: {}, seen: cfg.seen || {}, seenYear: {}, seenCount: {},
    bag: Object.assign({ herb: 2, blood: 0, hide: 0, bone: 0, pill: 0, charm: 0, tally: 0, jade: 0, sword: null }, cfg.bag || {}),
  });
  s.merit = cfg.merit ?? 0;
  s.done = cfg.done || {};
  s.spirit = s.spirit || { element: 'wood', elementName: '木', rootName: '木灵根', purity: 70, gradeKey: 'high', gradeName: '上品', traits: [] };
  if (cfg.tribulation) s.tribulation = cfg.tribulation;
  window.__scene.render('map');
  return { year: l.year, dao: (s.merit||0)+(l.wu||0)*4-(l.karma||0)*5, ledger: l.ledger.length };
}"""


def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def ffprobe_duration(p):
    try:
        out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                       '-of', 'default=noprint_wrappers=1:nokey=1', str(p)], text=True).strip()
        return round(float(out), 2)
    except Exception:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default='/tmp/f6-serve')
    ap.add_argument('--out', default='docs/review/w7/F6')
    ap.add_argument('--port', type=int, default=4221)
    args = ap.parse_args()
    out = Path(args.out).resolve()
    shots = out / 'shots'; videos = out / 'videos'
    shots.mkdir(parents=True, exist_ok=True); videos.mkdir(parents=True, exist_ok=True)

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    class Reuse(socketserver.TCPServer):
        allow_reuse_address = True
    httpd = Reuse(('127.0.0.1', args.port), functools.partial(Quiet, directory=str(Path(args.root).resolve())))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    base = f'http://127.0.0.1:{args.port}'
    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/opt/google/chrome/chrome', headless=True,
                                    args=['--no-sandbox', '--disable-dev-shm-usage'])

        def new_rec_page():
            vdir = Path(tempfile.mkdtemp(prefix='f6vid-'))
            ctx = browser.new_context(viewport={'width': 1440, 'height': 900},
                                      record_video_dir=str(vdir),
                                      record_video_size={'width': 1440, 'height': 900})
            page = ctx.new_page()
            errs, bad = [], []
            page.on('pageerror', lambda e: errs.append(str(e)))
            page.on('response', lambda r: bad.append((r.status, r.url)) if r.status >= 400 else None)
            return ctx, page, vdir, errs, bad

        def finish(ctx, page, vdir, name, started, errs, bad, extra=None):
            page.wait_for_timeout(400)
            try:
                vpath = page.video.path()
            except Exception:
                vpath = None
            ctx.close()
            rec = {'name': name, 'duration_sec': round(time.time() - started, 2),
                   'page_errors': errs, 'bad_responses': bad[:20]}
            if extra: rec.update(extra)
            if vpath and Path(vpath).exists():
                webm = videos / f'{name}.webm'
                mp4 = videos / f'{name}.mp4'
                shutil.copyfile(vpath, webm)
                try:
                    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(webm),
                                    '-t', '60', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28',
                                    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', str(mp4)], check=True)
                    rec['video'] = str(mp4.relative_to(out))
                    rec['video_sec'] = ffprobe_duration(mp4)
                    rec['video_bytes'] = mp4.stat().st_size
                    rec['video_sha256'] = sha256(mp4)
                except Exception as e:
                    rec['video'] = str(webm.relative_to(out))
                    rec['video_sec'] = ffprobe_duration(webm)
                    rec['video_bytes'] = webm.stat().st_size
                    rec['video_sha256'] = sha256(webm)
                    rec['ffmpeg_error'] = str(e)
            results.append(rec)
            print(json.dumps(rec, ensure_ascii=False))

        # ---------- 01 首卡 ----------
        ctx, page, vdir, errs, bad = new_rec_page()
        t0 = time.time()
        page.goto(base + '/', wait_until='domcontentloaded'); page.wait_for_timeout(800)
        page.evaluate("localStorage.clear()"); page.reload(wait_until='domcontentloaded'); page.wait_for_timeout(800)
        page.screenshot(path=str(shots / '01-title-1440.png'))
        page.evaluate("document.getElementById('menu-new').click()")
        page.wait_for_url('**/scenes.html?first=1'); page.wait_for_timeout(700)
        page.wait_for_selector('#lx-pg-skip', timeout=6000); page.wait_for_timeout(900)
        page.screenshot(path=str(shots / '01-prologue-1440.png'))
        page.evaluate("document.getElementById('lx-pg-skip').click()"); page.wait_for_timeout(800)
        page.wait_for_selector('#first-run:not([hidden])', timeout=6000); page.wait_for_timeout(300)
        page.screenshot(path=str(shots / '01-identity-1440.png'))
        page.evaluate("document.querySelector('#first-run [data-fr-gender]').click()")
        page.fill('#fr-name', '青岚')
        page.evaluate("document.getElementById('first-run-go').click()")
        page.wait_for_selector('.ev-panel [data-ev]', timeout=6000); page.wait_for_timeout(700)
        page.screenshot(path=str(shots / '01-first-card-1440.png'))
        page.evaluate("document.querySelector('#panel-root [data-ev]').click()"); page.wait_for_timeout(900)
        page.screenshot(path=str(shots / '01-first-card-result-1440.png'))
        page.evaluate("document.getElementById('ev-next').click()")
        page.wait_for_selector('#fate-pick:not([hidden])', timeout=6000); page.wait_for_timeout(2300)
        page.screenshot(path=str(shots / '01-fate-1440.png'))
        page.evaluate("document.querySelector('#fate-pick [data-fp-confirm]').click()")
        page.wait_for_selector('#first-run-next:not([hidden])', timeout=6000); page.wait_for_timeout(500)
        page.screenshot(path=str(shots / '01-first-run-next-1440.png'))
        page.evaluate("document.getElementById('first-run-next-go').click()"); page.wait_for_timeout(2100)
        page.screenshot(path=str(shots / '01-spirit-panel-1440.png'))
        finish(ctx, page, vdir, '01-first-card', t0, errs, bad, {'staging': 'none（全冷启动）'})

        # ---------- 02 首账 ----------
        ctx, page, vdir, errs, bad = new_rec_page()
        t0 = time.time()
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded'); page.wait_for_timeout(900)
        inj = page.evaluate(INJECT, {'year': 20, 'span': 120, 'seen': {}, 'chronicle': []})
        page.wait_for_timeout(500)
        page.evaluate("document.querySelector('#dock-actions [data-action=\"travel\"]').click()"); page.wait_for_timeout(600)
        page.evaluate("document.querySelector('#panel-root [data-aopt]').click()"); page.wait_for_timeout(900)
        page.wait_for_selector('.ev-panel [data-ev]', timeout=6000); page.wait_for_timeout(500)
        page.screenshot(path=str(shots / '02-first-ledger-card-1440.png'))
        page.evaluate("document.querySelector('#panel-root [data-ev]').click()"); page.wait_for_timeout(800)
        page.screenshot(path=str(shots / '02-first-ledger-result-1440.png'))
        page.evaluate("document.getElementById('ev-next').click()"); page.wait_for_timeout(900)
        page.evaluate("document.getElementById('btn-ledger').click()"); page.wait_for_timeout(700)
        page.screenshot(path=str(shots / '02-first-ledger-panel-1440.png'))
        finish(ctx, page, vdir, '02-first-ledger', t0, errs, bad,
               {'staging': f'注入第 20 年（游历→第 21 年触发首账）：{inj}'})

        # ---------- 03 首响（到期回响） ----------
        ctx, page, vdir, errs, bad = new_rec_page()
        t0 = time.time()
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded'); page.wait_for_timeout(900)
        ledger = [{'id': 'lg_med_chen', 'chain': 'med', 'kind': 'pact', 'who': 'chen', 'name': '陈执事',
                   'amount': 1, 'opened': 21, 'due': 30, 'scene': 'map',
                   'note': '欠陈执事一碗药钱，说好炼出一炉丹再还', 'stage': 0, 'shown': 0}]
        inj = page.evaluate(INJECT, {'year': 35, 'span': 120,
                                     'seen': {'o_pick': 1, 'goal_pick': 1, 'w_pick': 1, 'lg_med_open': 1,
                                              'wx_sword_1': 1, 'wx_sword_2': 1, 'wx_sword_3': 1},
                                     'ledger': ledger})
        page.wait_for_timeout(500)
        page.evaluate("document.querySelector('#dock-actions [data-action=\"travel\"]').click()"); page.wait_for_timeout(600)
        page.evaluate("document.querySelector('#panel-root [data-aopt]').click()"); page.wait_for_timeout(900)
        page.wait_for_selector('.ev-panel [data-ev]', timeout=6000); page.wait_for_timeout(500)
        page.screenshot(path=str(shots / '03-first-echo-card-1440.png'))
        page.evaluate("document.querySelector('#panel-root [data-ev]').click()"); page.wait_for_timeout(800)
        page.screenshot(path=str(shots / '03-first-echo-result-1440.png'))
        page.evaluate("document.getElementById('ev-next').click()"); page.wait_for_timeout(800)
        finish(ctx, page, vdir, '03-first-echo', t0, errs, bad,
               {'staging': f'注入第 35 年 + 一条到期账（due=30）：{inj}'})

        # ---------- 03b 旧事回望（补充截图，验证回声优先级修复） ----------
        ctx, page, vdir, errs, bad = new_rec_page()
        t0 = time.time()
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded'); page.wait_for_timeout(900)
        inj = page.evaluate(INJECT, {'year': 31, 'span': 120,
                                     'seen': {'o_pick': 1, 'goal_pick': 1, 'w_pick': 1, 'lg_med_open': 1,
                                              'wx_sword_1': 1, 'wx_sword_2': 1, 'wx_sword_3': 1},
                                     'chronicle': [{'year': 20, 'kind': 'omen', 'text': '旧事一桩'}]})
        page.wait_for_timeout(500)
        page.evaluate("document.querySelector('#dock-actions [data-action=\"travel\"]').click()"); page.wait_for_timeout(600)
        page.evaluate("document.querySelector('#panel-root [data-aopt]').click()"); page.wait_for_timeout(900)
        page.wait_for_selector('.ev-panel [data-ev]', timeout=6000); page.wait_for_timeout(500)
        page.screenshot(path=str(shots / '03b-old-echo-card-1440.png'))
        finish(ctx, page, vdir, '03b-old-echo', t0, errs, bad,
               {'staging': f'注入第 31 年 + 一条 20 岁旧事 omen：{inj}'})

        # ---------- 04 首破境 ----------
        ctx, page, vdir, errs, bad = new_rec_page()
        t0 = time.time()
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded'); page.wait_for_timeout(900)
        inj = page.evaluate(INJECT, {'year': 30, 'span': 140, 'merit': 80,
                                     'seen': {'o_pick': 1, 'goal_pick': 1, 'w_pick': 1, 'lg_med_open': 1}})
        page.wait_for_timeout(500)
        page.evaluate("document.getElementById('btn-break').click()"); page.wait_for_timeout(700)
        page.wait_for_selector('#panel-root [data-break-mode]', timeout=6000); page.wait_for_timeout(400)
        page.screenshot(path=str(shots / '04-breakthrough-options-1440.png'))
        page.evaluate("Math.random = () => 0.01; document.querySelector('#panel-root [data-break-mode]').click()")
        page.wait_for_timeout(700)
        page.screenshot(path=str(shots / '04-breakthrough-cine-1440.png'))
        page.wait_for_selector('#bt-clear', timeout=9000); page.wait_for_timeout(400)
        page.screenshot(path=str(shots / '04-breakthrough-result-1440.png'))
        page.evaluate("document.getElementById('bt-clear').click()"); page.wait_for_timeout(500)
        finish(ctx, page, vdir, '04-first-breakthrough', t0, errs, bad,
               {'staging': f'注入第 30 年 / 道行 80；Math.random=0.01 固定必成演示演出：{inj}'})

        # ---------- 05 结局 ----------
        ctx, page, vdir, errs, bad = new_rec_page()
        t0 = time.time()
        page.goto(base + '/scenes.html?scene=map', wait_until='domcontentloaded'); page.wait_for_timeout(900)
        inj = page.evaluate(INJECT, {'year': 120, 'span': 120, 'merit': 200,
                                     'tribulation': {'ok': True},
                                     'seen': {'o_pick': 1, 'goal_pick': 1, 'w_pick': 1, 'lg_med_open': 1},
                                     'flags': {'resolve': 'up'}})
        page.wait_for_timeout(500)
        page.evaluate("window.__scene.death()"); page.wait_for_timeout(1500)
        page.screenshot(path=str(shots / '05-ending-top-1440.png'))
        page.evaluate("(()=>{const p=document.getElementById('panel-root'); p.scrollTop=p.scrollHeight;})()")
        page.wait_for_timeout(600)
        page.screenshot(path=str(shots / '05-ending-bottom-1440.png'))
        page.wait_for_timeout(800)
        finish(ctx, page, vdir, '05-ending', t0, errs, bad,
               {'staging': f'注入第 120 年 / 渡劫成功旗标 / resolve=up 后调用 window.__scene.death()：{inj}'})

        browser.close()
    httpd.shutdown()
    (out / 'scenarios.json').write_text(json.dumps(results, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()

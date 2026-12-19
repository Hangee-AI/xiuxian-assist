#!/usr/bin/env python3
"""R-21 H5 · J1/J2 合入复走（1920×1080 + 390×844）
J1: scenes → 后山 → 五景 → 观景笺 → 观景录 → 回舆图 → 重进（验存档不丢）
J2: 标题 → 云游 · 风回原 → 飞行 → 落风 → 回主游戏见闻入账（验周上限不双记账）
用法：python3 docs/review/r21/H5/tools/j1j2_walk.py
输出：docs/review/r21/H5/j1j2/{shots,videos}/、j1j2-walk.json
"""
import argparse, copy, json, shutil, subprocess, tempfile, threading, time, http.server, socketserver
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[5]
DIST = ROOT / 'dist'
OUT = ROOT / 'docs/review/r21/H5/j1j2'
SHOTS = OUT / 'shots'
VID = OUT / 'videos'
CHROME = '/opt/google/chrome/chrome'

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map,
        '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
        '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp',
        '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg',
        '.mp4': 'video/mp4', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary'}
    def __init__(self, *a, **kw): super().__init__(*a, directory=str(DIST), **kw)
    def log_message(self, *a): pass

def start_server():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), QuietHandler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'

def probe_dur(path: Path):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'default=nw=1:nk=1', str(path)]).decode().strip())

def finish_mp4(webm: Path, mp4: Path):
    raw = probe_dur(webm)
    speed = 1.0
    # 软件渲染（无 GPU 的 SwiftShader）下五景/3D 开机很慢；超过 60s 时按比例提速到 ~55s（与 J1/J2 交付口径一致，报告注明倍速）。
    if raw > 60.0:
        speed = raw / 55.0
    vf = f'setpts=PTS/{speed:.4f},fps=30' if speed > 1.0 else 'fps=30'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(webm),
                    '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23', '-pix_fmt', 'yuv420p',
                    '-an', str(mp4)], check=True)
    dur = probe_dur(mp4)
    return round(dur, 2), round(raw, 2), round(speed, 2)

def snap(page, path):
    page.screenshot(path=str(path), timeout=120000)

def read_save(page):
    return page.evaluate("() => { try { return JSON.parse(localStorage.getItem('lingxu.save.v1') || 'null'); } catch { return null; } }")

def read_key(page, key):
    return page.evaluate("(k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } }", key)

def dismiss_map_popups(page):
    for _ in range(5):
        state = page.evaluate("""() => ({
          act: !!document.querySelector('#ac-ok') && !!document.querySelector('#act-card') && !document.querySelector('#act-card').hidden,
          panel: !!document.querySelector('#panel-root.open'),
          guide: !!document.querySelector('#hour-guide') && (document.querySelector('#hour-guide').dataset.mode || '') !== 'intro',
        })""")
        if state.get('panel'):
            page.keyboard.press('Escape'); page.wait_for_timeout(250); continue
        if state.get('act'):
            page.click('#ac-ok'); page.wait_for_timeout(300); continue
        if state.get('guide'):
            # 首小时引导若弹出，按「知道了」/ 跳过
            clicked = page.evaluate("""() => { const b=[...document.querySelectorAll('#hour-guide button')].find(x=>/知道|跳过|开始|关闭/.test(x.textContent)); if(b){b.click(); return true;} return false; }""")
            if clicked: page.wait_for_timeout(300); continue
        break

def enter_shijing_from_map(page, log):
    page.click('#btn-more')
    page.wait_for_timeout(350)
    page.click('#btn-shijing')
    page.wait_for_url('**/shijing.html?from=scenes*', timeout=25000)
    page.wait_for_function("!!window.__shijing && window.__shijing.state().ready", timeout=120000)
    page.wait_for_timeout(1200)

def j1_flow(browser, base, width, height, mobile, seed_save, tag):
    shots = SHOTS / tag
    shots.mkdir(parents=True, exist_ok=True)
    res = {'steps': {}, 'errors': [], 'consoleErrors': [], 'httpErrors': []}
    tmp = tempfile.mkdtemp(prefix=f'lx-j1-{tag}-')
    ctx_args = dict(viewport={'width': width, 'height': height}, record_video_dir=tmp,
                    record_video_size={'width': width, 'height': height}, device_scale_factor=1,
                    service_workers='block')
    if mobile: ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    ctx.add_init_script("if(!localStorage.getItem('__j1_seeded')){localStorage.setItem('__j1_seeded','1'); localStorage.setItem('lingxu.save.v1', %s); localStorage.setItem('lingxu.legal.health.v1','1'); localStorage.setItem('lingxu.hint.yujian.v1','1');}" % json.dumps(json.dumps(seed_save)))
    page = ctx.new_page()
    page.on('pageerror', lambda e: res['errors'].append(str(e)))
    page.on('console', lambda m: res['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: res['httpErrors'].append(f'{r.status} {r.url}') if r.status >= 400 else None)
    t0 = time.time()
    def mark(k): res['steps'][k] = round(time.time() - t0, 2)
    try:
        page.goto(base + '/scenes.html?scene=map', wait_until='load')
        page.wait_for_function("!!window.__scene && !!document.querySelector('#btn-more')", timeout=30000)
        page.wait_for_timeout(1200)
        dismiss_map_popups(page)
        snap(page, shots / 'j1-01-scenes-map.png')
        mark('scenes-map')
        enter_shijing_from_map(page, print)
        mark('shijing-back')
        if mobile:
            snap(page, shots / 'j1-02-shijing-back.png')
        st0 = page.evaluate("() => window.__shijing.state()")
        res['initial'] = {k: st0.get(k) for k in ['scene', 'quality', 'merit', 'year', 'dao', 'progress']}
        res['initial']['on'] = page.evaluate("() => window.__shijing.points().filter(p => p.on).length")
        res['initial']['totalPoints'] = page.evaluate("() => window.__shijing.pointIds.length")
        res['initial']['scenes'] = page.evaluate("() => window.__shijing.scenes")

        # 五景切换（真实点击底部切景按钮）
        seen = []
        for sid in ['back', 'abyss', 'grove', 'burn', 'deep']:
            if sid != 'back':
                page.evaluate("(id) => document.querySelector(`.sw[data-id=\"${id}\"]`)?.click()", sid)
            page.wait_for_function("(id) => window.__shijing.state().scene === id", arg=sid, timeout=120000)
            page.wait_for_timeout(700)
            st = page.evaluate("() => { const s=window.__shijing.state(); return {scene:s.scene, on:window.__shijing.points().filter(p=>p.on).length}; }")
            seen.append(st)
            # 1920 软件渲染下单张截图很慢；五景 1920 实机截图已有 J1 分支证据（docs/review/r21/J1/shots/1920），
            # 本轮 390 五景全拍，1920 重点拍路径节点（视频覆盖五景切换）。
            if mobile:
                snap(page, shots / f'j1-03-scene-{sid}.png')
        res['fiveScenes'] = seen
        mark('five-scenes')

        # 回山坳 → 点 sj_back_1 标签（真实点击；远距离会自动走近）
        page.evaluate("document.querySelector('.sw[data-id=\"back\"]')?.click()")
        page.wait_for_function("window.__shijing.state().scene === 'back'", timeout=120000)
        page.wait_for_timeout(700)
        before = page.evaluate("() => { const s=window.__shijing.state(); return {got:s.progress.got, merit:s.merit, year:s.year, dao:s.dao}; }")
        page.evaluate("""() => { const b=document.querySelector('.lp[data-id="sj_back_1"]'); if (b) b.click(); }""")
        try:
            page.wait_for_selector('#card:not([hidden])', timeout=12000)
            open_method = 'click-label'
        except Exception:
            page.evaluate("() => window.__shijing.view({ x: 0, z: -2.5 })")
            page.wait_for_timeout(500)
            page.evaluate("""() => { const b=document.querySelector('.lp[data-id="sj_back_1"]'); if (b) b.click(); }""")
            page.wait_for_selector('#card:not([hidden])', timeout=8000)
            open_method = 'click-label-near'
        page.wait_for_timeout(400)
        card = page.evaluate("""() => ({
          title: document.querySelector('#card-title')?.innerText || '',
          kicker: document.querySelector('#card-kicker')?.innerText || '',
          note: document.querySelector('#card-note')?.innerText || '',
          text: (document.querySelector('#card-text')?.innerText || '').slice(0, 80),
        })""")
        if mobile:
            snap(page, shots / 'j1-04-card.png')
        after_card = page.evaluate("() => { const s=window.__shijing.state(); return {got:s.progress.got, merit:s.merit, year:s.year, dao:s.dao}; }")
        after_card_save = read_save(page)
        mark('card')
        page.evaluate("document.querySelector('#card [data-close=\"card\"].p-btn')?.click()")
        page.wait_for_timeout(350)
        res['card'] = {'method': open_method, 'data': card, 'before': before, 'after': after_card}

        # 观景录
        page.evaluate("document.getElementById('btn-journal')?.click()")
        page.wait_for_selector('#journal:not([hidden])', timeout=20000)
        page.wait_for_timeout(350)
        journal = page.evaluate("""() => ({
          prog: document.querySelector('#j-prog-text')?.innerText || '',
          rows: document.querySelectorAll('#journal .jr').length,
          scenes: document.querySelectorAll('#journal .jb').length,
          firstRow: document.querySelector('#journal .jr')?.innerText || '',
        })""")
        if mobile:
            snap(page, shots / 'j1-05-journal.png')
        res['journal'] = journal
        page.evaluate("document.querySelector('#journal .p-btn[data-close=\"journal\"]')?.click()")
        page.wait_for_timeout(300)
        mark('journal')

        # 回舆图
        page.evaluate("document.getElementById('btn-map')?.click()")
        page.wait_for_url('**/scenes.html?scene=map*', timeout=30000)
        page.wait_for_function("!!window.__scene", timeout=30000)
        page.wait_for_timeout(1000)
        dismiss_map_popups(page)
        save_after = read_save(page)
        res['afterMap'] = {'url': page.url, 'year': save_after['life'].get('year'), 'merit': save_after.get('merit'), 'lingshi': save_after['life'].get('lingshi')}
        if mobile:
            snap(page, shots / 'j1-06-back-map.png')
        mark('back-map')

        # 重进 shijing：验存档不丢
        enter_shijing_from_map(page, print)
        st_re = page.evaluate("() => { const s=window.__shijing.state(); return {scene:s.scene, merit:s.merit, year:s.year, dao:s.dao, got:s.progress.got, total:s.progress.total}; }")
        re_save = read_save(page)
        res['reenter'] = st_re
        res['afterCardSave'] = {
          'obs': (after_card_save.get('life') or {}).get('obs'),
          'merit': after_card_save.get('merit'), 'year': (after_card_save.get('life') or {}).get('year'),
        }
        res['reenterSave'] = {
          'obs': (re_save.get('life') or {}).get('obs'),
          'merit': re_save.get('merit'), 'year': (re_save.get('life') or {}).get('year'),
        }
        res['persisted'] = (
          st_re['got'] == after_card['got']
          and st_re['year'] == after_card['year']
          and (re_save.get('life') or {}).get('obs') == (after_card_save.get('life') or {}).get('obs')
        )
        if mobile:
            snap(page, shots / 'j1-07-reenter.png')
        mark('reenter')

        # 录屏最短 30s（不人为拉太长）
        elapsed = time.time() - t0
        if elapsed < 30.5:
            page.wait_for_timeout(int((30.5 - elapsed) * 1000))
        vid_path = page.video.path()
        ctx.close()
        raw = VID / f'j1-shijing-{tag}.webm'
        shutil.move(vid_path, raw)
        mp4 = VID / f'j1-shijing-{tag}.mp4'
        res['video'] = str(mp4.relative_to(ROOT))
        res['videoDurationSec'], res['videoRawDurationSec'], res['videoSpeed'] = finish_mp4(raw, mp4)
        try: raw.unlink()
        except OSError: pass
        shutil.rmtree(tmp, ignore_errors=True)
    except Exception as e:
        res['error'] = f'{type(e).__name__}: {e}'
        try: page.screenshot(path=str(shots / 'j1-ERROR.png'))
        except Exception: pass
        try: ctx.close()
        except Exception: pass
    return res

def j2_flow(browser, base, width, height, mobile, seed_save, tag):
    shots = SHOTS / tag
    shots.mkdir(parents=True, exist_ok=True)
    res = {'steps': {}, 'errors': [], 'consoleErrors': [], 'httpErrors': []}
    tmp = tempfile.mkdtemp(prefix=f'lx-j2-{tag}-')
    ctx_args = dict(viewport={'width': width, 'height': height}, record_video_dir=tmp,
                    record_video_size={'width': width, 'height': height}, device_scale_factor=1,
                    service_workers='block')
    if mobile: ctx_args.update(is_mobile=True, has_touch=True)
    ctx = browser.new_context(**ctx_args)
    # 预置：命簿存档；本周 petal 已取 20/3/4/1（离周上限 24/4/6/2 只差 4/1/2/1），待领清零。
    # 只在首次导航预置（add_init_script 每次导航都会执行，必须用 marker 防止把落风后的 pending 重置掉）。
    init = """
    if (!localStorage.getItem('__j2_seeded')) {
      localStorage.setItem('__j2_seeded', '1');
      localStorage.setItem('lingxu.save.v1', %s);
      localStorage.setItem('lingxu.legal.health.v1','1');
      localStorage.setItem('lingxu.hint.yujian.v1','1');
      localStorage.removeItem('lingxu.yujian.v1');
      localStorage.removeItem('lingxu.petal.save.v1');
      const wk = Math.floor(Date.now() / (7*24*3600*1000));
      localStorage.setItem('lingxu.petal.reward.v1', JSON.stringify({week:wk, earned:{lingshi:20,wu:3,herb:4,charm:1}, pending:{lingshi:0,wu:0,herb:0,charm:0}, lastRunAt:0}));
    }
    try {
      if (location.pathname.includes('petal3d')) {
        const origHas = URLSearchParams.prototype.has;
        URLSearchParams.prototype.has = function (k) { return k === 'debug' ? true : origHas.call(this, k); };
      }
    } catch (e) {}
    """ % json.dumps(json.dumps(seed_save))
    ctx.add_init_script(init)
    page = ctx.new_page()
    # init script 仅在 petal3d 页把 qs.has('debug') 置真（确定性风物/落风校验），不改真实入口 URL
    page.on('pageerror', lambda e: res['errors'].append(str(e)))
    page.on('console', lambda m: res['consoleErrors'].append(m.text) if m.type == 'error' else None)
    page.on('response', lambda r: res['httpErrors'].append(f'{r.status} {r.url}') if r.status >= 400 else None)
    t0 = time.time()
    def mark(k): res['steps'][k] = round(time.time() - t0, 2)
    try:
        page.goto(base + '/', wait_until='load')
        page.wait_for_function("document.readyState === 'complete' && !!document.getElementById('menu-yujian')", timeout=20000)
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(400)
        snap(page, shots / 'j2-01-title.png')
        mark('title')
        page.click('#menu-yujian')
        page.wait_for_url('**/petal3d.html?from=index*', timeout=20000)
        mark('petal3d-url')
        page.wait_for_function("window.__petalReady === true", timeout=120000)
        page.wait_for_timeout(1200)
        snap(page, shots / 'j2-02-start.png')
        mark('petal-ready')
        res['entryUrl'] = page.url

        # 真点击「御风一趟」（软件渲染下元素持续重绘会让 Playwright 等 stable 超时，改派发真实 click 事件）
        page.evaluate("document.getElementById('btn-start').click()")
        page.wait_for_function("!!window.__petal && window.__petal.state().mode === 'fly'", timeout=60000)
        # 立刻做确定性触发（避免 1920 软件渲染截图耗时导致 90 息走完提前落风、把风物记到空账上）
        page.evaluate("""() => {
          for (const id of ['peak','mound','trib']) window.__petal.realm(id);
          window.__petal.egg('cliff');
          window.__petal.warp(320);
        }""")
        page.wait_for_timeout(1200)
        # 真实键盘借风/抬升一小段
        page.keyboard.down('Space'); page.wait_for_timeout(700); page.keyboard.up('Space')
        page.keyboard.down('ArrowUp'); page.wait_for_timeout(400); page.keyboard.up('ArrowUp')
        page.wait_for_timeout(250)
        if mobile:
            snap(page, shots / 'j2-03-fly.png')
        mark('fly')
        res['beforeFinish'] = page.evaluate("() => { const s=window.__petal.state(); return {mode:s.mode, petals:s.petals, mile:s.mile, eggs:s.eggsFound, realms:s.realms, timeLeft:s.timeLeft}; }")
        # 真按 Q 落风（若 90 息已自动落风则跳过）
        if page.evaluate("window.__petal.state().mode === 'fly'"):
            page.keyboard.press('q')
        page.wait_for_function("window.__petal && window.__petal.state().mode === 'end'", timeout=60000)
        page.wait_for_selector('#scr-end:not(.hidden)', timeout=60000)
        page.wait_for_timeout(700)
        end_ui = page.evaluate("""() => ({
          take: document.querySelector('#end-take')?.innerText || '',
          week: document.querySelector('#end-week')?.innerText || '',
          mile: document.querySelector('#end-mile')?.innerText || '',
          petals: document.querySelector('#end-petals')?.innerText || '',
          eggs: document.querySelector('#end-eggs')?.innerText || '',
          realms: document.querySelector('#end-realms')?.innerText || '',
          homeText: document.querySelector('#btn-home')?.innerText || '',
        })""")
        res['endUi'] = end_ui
        res['rewardAfterLand'] = read_key(page, 'lingxu.petal.reward.v1')
        res['petalSaveAfterLand'] = read_key(page, 'lingxu.petal.save.v1')
        snap(page, shots / 'j2-04-end.png')
        mark('end')

        # 归（from=index → 标题）
        page.evaluate("document.getElementById('btn-home').click()")
        page.wait_for_function("location.pathname.endsWith('/index.html') || location.pathname === '/'", timeout=15000)
        page.wait_for_timeout(500)
        res['homeUrl'] = page.url
        mark('home')

        # 进入主游戏：启动 scenes 领取风回原挂账（见闻入账）
        save_before = read_save(page)
        page.goto(base + '/scenes.html?scene=map', wait_until='load')
        page.wait_for_function("!!window.__scene", timeout=30000)
        page.wait_for_timeout(1600)
        dismiss_map_popups(page)
        save_after = read_save(page)
        reward_after = read_key(page, 'lingxu.petal.reward.v1')
        res['claim'] = {
          'before': {'lingshi': save_before['life'].get('lingshi') or 0,
                     'wu': save_before['life'].get('wu') or 0,
                     'herb': save_before['life'].get('bag', {}).get('herb', 0),
                     'charm': save_before['life'].get('bag', {}).get('charm', 0)},
          'after': {'lingshi': save_after['life'].get('lingshi') or 0,
                    'wu': save_after['life'].get('wu') or 0,
                    'herb': save_after['life'].get('bag', {}).get('herb', 0),
                    'charm': save_after['life'].get('bag', {}).get('charm', 0)},
          'rewardAfterClaim': reward_after,
          'yujianKey': page.evaluate("() => localStorage.getItem('lingxu.yujian.v1')"),
          'chronicleTail': (save_after['life'].get('chronicle') or [])[-4:],
        }
        snap(page, shots / 'j2-06-scenes-claimed.png')
        mark('claim')

        # 刷新主游戏：验不重复领取
        page.reload(wait_until='load')
        page.wait_for_function("!!window.__scene", timeout=30000)
        page.wait_for_timeout(1500)
        save_reload = read_save(page)
        res['afterReload'] = {
          'lingshi': save_reload['life'].get('lingshi') or 0,
          'wu': save_reload['life'].get('wu') or 0,
          'herb': save_reload['life'].get('bag', {}).get('herb', 0),
          'charm': save_reload['life'].get('bag', {}).get('charm', 0),
          'reward': read_key(page, 'lingxu.petal.reward.v1'),
        }
        mark('reload')
        snap(page, shots / 'j2-07-reload-no-double.png')

        elapsed = time.time() - t0
        if elapsed < 30.5:
            page.wait_for_timeout(int((30.5 - elapsed) * 1000))
        vid_path = page.video.path()
        ctx.close()
        raw = VID / f'j2-petal3d-{tag}.webm'
        shutil.move(vid_path, raw)
        mp4 = VID / f'j2-petal3d-{tag}.mp4'
        res['video'] = str(mp4.relative_to(ROOT))
        res['videoDurationSec'], res['videoRawDurationSec'], res['videoSpeed'] = finish_mp4(raw, mp4)
        try: raw.unlink()
        except OSError: pass
        shutil.rmtree(tmp, ignore_errors=True)
    except Exception as e:
        res['error'] = f'{type(e).__name__}: {e}'
        try: page.screenshot(path=str(shots / 'j2-ERROR.png'))
        except Exception: pass
        try: ctx.close()
        except Exception: pass
    return res

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--flow', default='both', choices=['both', 'j1', 'j2'])
    ap.add_argument('--vp', default='both', choices=['both', '1920x1080', '390x844'])
    args = ap.parse_args()
    SHOTS.mkdir(parents=True, exist_ok=True); VID.mkdir(parents=True, exist_ok=True)
    srv, base = start_server()
    print('BASE', base)
    seed = json.loads(Path('/tmp/lxstates/mid.json').read_text())['save']
    seed_j1 = copy.deepcopy(seed)
    # J1 需要“首次观景”路径：清掉种子档里已有的后山观景记录（其余命簿内容保留）
    (seed_j1.get('life') or {}).pop('obs', None)
    out_path = OUT / 'j1j2-walk.json'
    out = json.loads(out_path.read_text()) if out_path.exists() else {'viewports': {}}
    out['base'] = base
    vps = {'1920x1080': (1920, 1080, False), '390x844': (390, 844, True)}
    targets = list(vps.items()) if args.vp == 'both' else [(args.vp, vps[args.vp])]
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for tag, (w, h, mobile) in targets:
            slot = out['viewports'].setdefault(tag, {})
            if args.flow in ('both', 'j1'):
                print('=== J1', tag); j1 = j1_flow(browser, base, w, h, mobile, seed_j1, tag)
                print('  J1 persisted', j1.get('persisted'), 'card', (j1.get('card') or {}).get('data', {}).get('title'), 'video', j1.get('videoDurationSec'), 'speed', j1.get('videoSpeed'), 'err', j1.get('error'), len(j1.get('errors', [])))
                slot['j1'] = j1
            if args.flow in ('both', 'j2'):
                print('=== J2', tag); j2 = j2_flow(browser, base, w, h, mobile, seed, tag)
                print('  J2 claim', j2.get('claim', {}).get('before'), '->', j2.get('claim', {}).get('after'), 'reward', j2.get('rewardAfterLand'), 'video', j2.get('videoDurationSec'), 'speed', j2.get('videoSpeed'), 'err', j2.get('error'), len(j2.get('errors', [])))
                slot['j2'] = j2
            out_path.write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding='utf-8')
        browser.close()
    srv.shutdown()
    print('WROTE', out_path)

if __name__ == '__main__':
    main()
